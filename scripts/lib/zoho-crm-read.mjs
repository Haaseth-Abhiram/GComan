// Access to ONE Zoho CRM organisation (India data centre). Everything is read-only
// except what an admin asks for: updateRecord (edit one record) and convertLead.
const ACCOUNTS = "https://accounts.zoho.in";
const API = "https://www.zohoapis.in/crm/v5";

export const CRM_MODULES = {
  Leads: ["Full_Name", "Company", "Email", "Lead_Status"],
  Contacts: ["Full_Name", "Email", "Phone"],
  Deals: ["Deal_Name", "Stage", "Amount"],
};

export async function zohoToken(params) {
  const res = await fetch(`${ACCOUNTS}/oauth/v2/token`, {
    method: "POST",
    body: new URLSearchParams({
      client_id: process.env.ZOHO_CRM_CLIENT_ID,
      client_secret: process.env.ZOHO_CRM_CLIENT_SECRET,
      ...params,
    }),
  });
  const json = await res.json();
  if (json.error || !json.access_token) throw new Error(`Zoho sign-in failed: ${json.error || res.status}`);
  return json;
}

// Zoho limits how often new tokens can be requested, so one is reused.
let cached = null;
export async function savedAccessToken() {
  if (cached && cached.until > Date.now()) return cached.token;
  const json = await zohoToken({ grant_type: "refresh_token", refresh_token: process.env.ZOHO_CRM_REFRESH_TOKEN });
  cached = { token: json.access_token, until: Date.now() + 50 * 60 * 1000 };
  return cached.token;
}

async function getJson(accessToken, path) {
  const res = await fetch(`${API}/${path}`, { headers: { Authorization: `Zoho-oauthtoken ${accessToken}` } });
  if (res.status === 204) return {};
  const json = await res.json();
  if (!res.ok) throw new Error(`Reading ${path.split("?")[0]} failed: ${json.code || res.status}`);
  return json;
}

// Nothing is read or written until the credentials prove to be for the one CRM.
async function onlyOurOrg(accessToken) {
  const orgId = process.env.ZOHO_CRM_ORG_ID;
  const org = (await getJson(accessToken, "org")).org?.[0];
  if (!orgId || String(org?.zgid) !== orgId) {
    throw new Error(`Wrong CRM: these credentials open organisation ${org?.zgid}, not ${orgId}. Nothing was done.`);
  }
  return { ...org, orgId };
}

export const DEAL_STAGES = ["Qualification", "Needs Analysis", "Value Proposition", "Proposal/Price Quote", "Negotiation/Review", "Closed Won", "Closed Lost"];

// The only fields an edit may change. Same lists as EDIT_FIELDS in src/portal/lib/zohoCrm.ts.
const EDITABLE = {
  Leads: ["First_Name", "Last_Name", "Company", "Email", "Phone", "Lead_Status"],
  Contacts: ["First_Name", "Last_Name", "Email", "Phone"],
  Deals: ["Deal_Name", "Stage", "Amount"],
};
const REQUIRED = ["Last_Name", "Company", "Deal_Name", "Stage"];

/** Changes fields on one existing lead, contact or deal. This changes the CRM. */
export async function updateRecord(accessToken, { module, id, changes }) {
  if (!Object.hasOwn(EDITABLE, module) || !/^\d{10,25}$/.test(String(id))) throw new Error("Unknown record.");
  const entries = Object.entries(changes ?? {});
  if (!entries.length) throw new Error("Nothing was changed.");
  const record = {};
  for (const [field, raw] of entries) {
    if (!EDITABLE[module].includes(field)) throw new Error(`${field} cannot be edited.`);
    const value = String(raw ?? "").trim();
    const label = field.replace(/_/g, " ");
    if (!value && REQUIRED.includes(field)) throw new Error(`${label} is required.`);
    if (value.length > 120) throw new Error(`${label} is too long.`);
    if (field === "Email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) throw new Error("Enter a valid email address.");
    if (field === "Stage" && !DEAL_STAGES.includes(value)) throw new Error("Choose a deal stage.");
    if (field === "Amount" && value && !(Number.isFinite(Number(value)) && Number(value) >= 0)) throw new Error("The amount must be a number.");
    record[field] = !value ? null : field === "Amount" ? Number(value) : value;
  }
  await onlyOurOrg(accessToken);

  const res = await fetch(`${API}/${module}/${id}`, {
    method: "PUT",
    headers: { Authorization: `Zoho-oauthtoken ${accessToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({ data: [record] }),
  });
  const json = await res.json().catch(() => ({}));
  const result = json.data?.[0] ?? json;
  if (!res.ok || result.code !== "SUCCESS") {
    if (result.code === "OAUTH_SCOPE_MISMATCH") throw new Error(`Zoho has not given this app permission to edit ${module.toLowerCase()} yet.`);
    throw new Error(`Zoho did not save the change: ${result.message || result.code || res.status}`);
  }
}

/** Converts one lead into a contact, account and deal. This changes the CRM. */
export async function convertLead(accessToken, { leadId, dealName, closingDate, stage, amount }) {
  const name = String(dealName ?? "").trim();
  if (!/^\d{10,25}$/.test(String(leadId))) throw new Error("Unknown lead.");
  if (!name || name.length > 120) throw new Error("The deal name must be 1 to 120 characters.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(closingDate))) throw new Error("Choose the closing date.");
  if (!DEAL_STAGES.includes(stage)) throw new Error("Choose a deal stage.");
  if (amount !== null && !(Number.isFinite(amount) && amount >= 0)) throw new Error("The amount must be a number.");
  await onlyOurOrg(accessToken);

  const deal = { Deal_Name: name, Closing_Date: closingDate, Stage: stage, ...(amount === null ? {} : { Amount: amount }) };
  const res = await fetch(`${API}/Leads/${leadId}/actions/convert`, {
    method: "POST",
    headers: { Authorization: `Zoho-oauthtoken ${accessToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({ data: [{ overwrite: false, notify_lead_owner: false, notify_new_entity_owner: false, Deals: deal }] }),
  });
  const json = await res.json().catch(() => ({}));
  const result = json.data?.[0] ?? json;
  if (!res.ok || result.code !== "SUCCESS") {
    if (result.code === "OAUTH_SCOPE_MISMATCH") throw new Error("Zoho has not given this app permission to convert leads yet.");
    throw new Error(`Zoho did not convert the lead: ${result.message || result.code || res.status}`);
  }
}

export async function readCrm(accessToken, perPage = 10) {
  const get = (path) => getJson(accessToken, path);
  const org = await onlyOurOrg(accessToken);
  const { orgId } = org;

  const modules = {};
  const records = {}; // same order as modules: record id and editable values
  let leads = []; // with record ids, for assigning leads to engineers
  for (const [name, fields] of Object.entries(CRM_MODULES)) {
    const asked = [...new Set([...fields, ...EDITABLE[name]])];
    const { data = [] } = await get(`${name}?fields=${asked.join(",")}&per_page=${perPage}&sort_by=Created_Time&sort_order=desc`);
    if (name === "Leads") {
      leads = data.map((r) => ({
        id: String(r.id), name: String(r.Full_Name ?? ""), company: String(r.Company ?? ""),
        email: String(r.Email ?? ""), phone: String(r.Phone ?? ""), status: String(r.Lead_Status ?? ""),
      }));
    }
    modules[name] = data.map((r) => Object.fromEntries(fields.map((f) => [f, String(r[f] ?? "")])));
    records[name] = data.map((r) => ({ id: String(r.id), values: Object.fromEntries(EDITABLE[name].map((f) => [f, String(r[f] ?? "")])) }));
  }
  return { company: org.company_name, orgId, modules, records, leads };
}
