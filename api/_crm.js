// Shared by the Zoho CRM functions in api/crm/. Files starting with "_" are not routes.
// Same rules as scripts/zoho-report-demo.mjs: a signed-in website admin only.
// Needs these Vercel environment variables: VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY,
// ZOHO_CRM_ORG_ID, ZOHO_CRM_CLIENT_ID, ZOHO_CRM_CLIENT_SECRET, ZOHO_CRM_REFRESH_TOKEN.
import { savedAccessToken } from "../scripts/lib/zoho-crm-read.mjs";

// CRM records are customer data: the database decides who is an admin.
async function adminProblem(authorization) {
  const { VITE_SUPABASE_URL: dbUrl, VITE_SUPABASE_PUBLISHABLE_KEY: dbKey } = process.env;
  const headers = { apikey: dbKey, Authorization: authorization, "Content-Type": "application/json" };
  const who = await fetch(`${dbUrl}/auth/v1/user`, { headers });
  if (!who.ok) return [401, "Please sign in again."];
  const { id } = await who.json();
  const res = await fetch(`${dbUrl}/rest/v1/rpc/has_role`, {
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
  const missing = ["VITE_SUPABASE_URL", "VITE_SUPABASE_PUBLISHABLE_KEY", "ZOHO_CRM_ORG_ID", "ZOHO_CRM_CLIENT_ID",
    "ZOHO_CRM_CLIENT_SECRET", "ZOHO_CRM_REFRESH_TOKEN"].filter((name) => !process.env[name]);
  if (missing.length) {
    console.error(`[zoho] missing settings: ${missing.join(", ")}`);
    return res.status(503).json({ error: "The CRM is not set up on this server yet." });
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
