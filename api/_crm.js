// Shared by the Zoho CRM functions in api/crm/. Files starting with "_" are not routes.
// Same rules as scripts/zoho-report-demo.mjs: a signed-in website admin only.
// Needs these Vercel environment variables: ZOHO_CRM_ORG_ID, ZOHO_CRM_CLIENT_ID, ZOHO_CRM_CLIENT_SECRET, ZOHO_CRM_REFRESH_TOKEN.
import { savedAccessToken } from "../scripts/lib/zoho-crm-read.mjs";

// Public values, the same as in vercel.json (which only applies while building).
const DB_URL = process.env.VITE_SUPABASE_URL || "https://dugllvupvcfdpddktrbt.supabase.co";
const DB_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_VhD7gF1F6dOG0VNcJmrdwQ_rBEbkb-O";

// CRM records are customer data: the database decides who is an admin.
async function adminProblem(authorization) {
  const headers = { apikey: DB_KEY, Authorization: authorization, "Content-Type": "application/json" };
  const who = await fetch(`${DB_URL}/auth/v1/user`, { headers });
  if (!who.ok) return [401, "Please sign in again."];
  const { id } = await who.json();
  const res = await fetch(`${DB_URL}/rest/v1/rpc/has_role`, {
    method: "POST",
    headers,
    body: JSON.stringify({ _user_id: id, _role: "admin" }),
  });
  return res.ok && (await res.json()) === true ? null : [403, "Only admins can use the CRM."];
}

export const crmHandler = (method, run) => async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== method) return res.status(405).json({ error: "Method not allowed." });
  const authorization = req.headers.authorization;
  if (!authorization) return res.status(401).json({ error: "Please sign in again." });
  const missing = ["ZOHO_CRM_ORG_ID", "ZOHO_CRM_CLIENT_ID",
    "ZOHO_CRM_CLIENT_SECRET", "ZOHO_CRM_REFRESH_TOKEN"].filter((name) => !process.env[name]);
  if (missing.length) {
    console.error(`[zoho] missing settings: ${missing.join(", ")}`);
    return res.status(503).json({ error: `The CRM is not set up yet. Missing in Vercel: ${missing.join(", ")}` });
  }
  try {
    const problem = await adminProblem(authorization);
    if (problem) return res.status(problem[0]).json({ error: problem[1] });
    return res.status(200).json(await run(await savedAccessToken(), req.body));
  } catch (error) {
    console.error(`[zoho] ${error.message}`);
    return res.status(500).json({ error: error.message });
  }
};
