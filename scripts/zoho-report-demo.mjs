#!/usr/bin/env node
// Local demo: "Send by email" on a submitted daily report in the employee portal
// sends it through Zoho Mail. Replies go to the employee. The database in .env is
// only read. Optional setting in zoho.local: ZOHO_FROM_NAME (default GCOMAN).
//
//   node --env-file=.env --env-file=zoho.local --env-file=zoho-crm.local scripts/zoho-report-demo.mjs
//
// With zoho-crm.local, website admins also see the CRM (/admin/zoho-crm), can
// edit leads, contacts and deals, and can convert a lead into a deal.
//
// Then open http://localhost:8080/portal/reports
import http from "node:http";
import { spawn } from "node:child_process";
import { sendZohoMail } from "./lib/zoho-smtp.mjs";
import { convertLead, readCrm, savedAccessToken, updateRecord } from "./lib/zoho-crm-read.mjs";

const API_PORT = 54329;
const SITE = "http://localhost:8080";
const { VITE_SUPABASE_URL: dbUrl, VITE_SUPABASE_PUBLISHABLE_KEY: dbKey, ZOHO_SMTP_USER, ZOHO_SMTP_PASSWORD } = process.env;
const fromName = process.env.ZOHO_FROM_NAME || "GCOMAN";
const EMAIL = /^[^\s<>,;"@]+@[^\s<>,;"@]+\.[^\s<>,;"@]+$/;

if (!dbUrl || !dbKey || !ZOHO_SMTP_USER || !ZOHO_SMTP_PASSWORD) {
  console.error("Missing settings. Run with both --env-file=.env and --env-file=zoho.local.");
  process.exit(1);
}

async function signedInUser(authorization) {
  const res = await fetch(`${dbUrl}/auth/v1/user`, { headers: { apikey: dbKey, Authorization: authorization } });
  if (!res.ok) throw new Error("Please sign in again.");
  return res.json();
}

const crmOn = Boolean(process.env.ZOHO_CRM_REFRESH_TOKEN);

// CRM records are customer data: website admins only, checked by the database.
async function isAdmin(authorization, userId) {
  const res = await fetch(`${dbUrl}/rest/v1/rpc/has_role`, {
    method: "POST",
    headers: { apikey: dbKey, Authorization: authorization, "Content-Type": "application/json" },
    body: JSON.stringify({ _user_id: userId, _role: "admin" }),
  });
  return res.ok && (await res.json()) === true;
}

// Read the report back as the signed-in employee, so the email can only ever
// contain a report that person really saved.
async function readReport(authorization, date) {
  const res = await fetch(`${dbUrl}/rest/v1/rpc/report_get`, {
    method: "POST",
    headers: { apikey: dbKey, Authorization: authorization, "Content-Type": "application/json" },
    body: JSON.stringify({ _date: date }),
  });
  if (!res.ok) throw new Error(`Could not read the report (${res.status}).`);
  const { report } = await res.json();
  if (!report) throw new Error("Save or submit the report first.");
  return report;
}

function emailText(r) {
  const who = r.employee;
  return [
    `Employee: ${who.full_name} (${who.employee_code})`,
    `Department: ${who.department || "Not set"}`,
    `Date: ${r.report_date}`,
    `Status: ${r.status}`,
    `Submitted to: ${r.submitted_to || "Administrator"}`,
    "",
    "Work done:",
    r.summary || "-",
    ...(r.items?.length ? ["", "Projects:", ...r.items.map((i) => `- ${i.name} (${Number(i.hours) || 0} h): ${i.work || "-"}`)] : []),
    "",
    "Pending work or blockers:",
    r.pending || "-",
  ].join("\n");
}

const server = http.createServer(async (req, res) => {
  const reply = (status, body) => {
    res.writeHead(status, {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": SITE,
      "Access-Control-Allow-Headers": "authorization, content-type",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    });
    res.end(JSON.stringify(body));
  };
  if (req.method === "OPTIONS") return reply(200, {});
  const route = `${req.method} ${req.url}`;
  const crmRoute = ["GET /crm", "POST /crm/convert", "POST /crm/update"].includes(route);
  if (route !== "POST /report-mail" && !(crmOn && crmRoute)) return reply(404, { error: "Not found." });
  if (req.headers.origin !== SITE) return reply(403, { error: "Origin not allowed." });

  try {
    const authorization = req.headers.authorization || "";
    const user = await signedInUser(authorization);

    if (crmRoute && !(await isAdmin(authorization, user.id))) return reply(403, { error: "Only admins can use the CRM." });
    if (route === "GET /crm") return reply(200, await readCrm(await savedAccessToken(), 50));

    let raw = "";
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 3000) return reply(413, { error: "Request too large." });
    }
    if (route === "POST /crm/convert") {
      await convertLead(await savedAccessToken(), JSON.parse(raw));
      console.log("[zoho] one lead converted to a deal");
      return reply(200, { success: true });
    }
    if (route === "POST /crm/update") {
      await updateRecord(await savedAccessToken(), JSON.parse(raw));
      console.log("[zoho] one CRM record updated");
      return reply(200, { success: true });
    }
    const { date, to } = JSON.parse(raw);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return reply(400, { error: "Invalid date." });
    if (!Array.isArray(to) || to.length > 10 || !to.every((e) => typeof e === "string" && EMAIL.test(e))) {
      return reply(400, { error: "Send to at most 10 valid email addresses." });
    }
    const report = await readReport(authorization, date);
    // No recipients (the automatic mail on submit) means the Zoho mailbox only.
    const mailbox = process.env.ZOHO_NOTIFY_TO || ZOHO_SMTP_USER;
    await sendZohoMail({
      to: to.length ? to : [mailbox],
      // A copy for the Zoho mailbox, showing who the report was sent to.
      bcc: mailbox,
      fromName,
      replyTo: user.email,
      subject: `Daily report: ${report.employee.full_name}, ${report.report_date}`,
      text: emailText(report),
    });
    console.log(`[zoho] daily report for ${date} emailed to ${to.length || 1} recipient(s)`);
    reply(200, { success: true });
  } catch (error) {
    console.error(`[zoho] ${error.message}`);
    reply(500, { error: error.message });
  }
});

server.listen(API_PORT, "localhost", () => {
  // Keep the Zoho settings out of the website process.
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("ZOHO_")));
  env.VITE_REPORT_MAIL_URL = `http://localhost:${API_PORT}`;
  if (crmOn) env.VITE_ZOHO_CRM_URL = `http://localhost:${API_PORT}/crm`;
  const site = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "--port", "8080", "--strictPort"], {
    env,
    stdio: "inherit",
  });
  site.on("exit", (code) => process.exit(code ?? 0));
  console.log(`[zoho] daily report demo: ${SITE}/portal/reports`);
});
