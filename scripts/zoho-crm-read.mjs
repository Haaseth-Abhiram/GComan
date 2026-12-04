#!/usr/bin/env node
// Reads Leads, Contacts and Deals from ONE Zoho CRM (India).
// It refuses to read if the credentials belong to any other organisation.
//
//   node --env-file=zoho-crm.local scripts/zoho-crm-read.mjs
//
// First run: set ZOHO_CRM_CLIENT_ID, ZOHO_CRM_CLIENT_SECRET and ZOHO_CRM_GRANT_CODE
// (Self Client code from https://api-console.zoho.in) with these scopes:
//   ZohoCRM.org.READ,ZohoCRM.modules.leads.READ,ZohoCRM.modules.contacts.READ,ZohoCRM.modules.deals.READ
// Editing and converting in the admin panel also need:
//   ZohoCRM.modules.leads.UPDATE,ZohoCRM.modules.contacts.UPDATE,ZohoCRM.modules.deals.UPDATE,
//   ZohoCRM.modules.leads.CREATE,ZohoCRM.modules.contacts.CREATE,ZohoCRM.modules.deals.CREATE,ZohoCRM.modules.accounts.CREATE
// The refresh token is saved back into zoho-crm.local and never printed.
import { readFileSync, writeFileSync } from "node:fs";
import { readCrm, savedAccessToken, zohoToken } from "./lib/zoho-crm-read.mjs";

const SETTINGS = "zoho-crm.local";
const {
  ZOHO_CRM_ORG_ID: orgId,
  ZOHO_CRM_CLIENT_ID: clientId,
  ZOHO_CRM_CLIENT_SECRET: clientSecret,
  ZOHO_CRM_GRANT_CODE: grantCode,
  ZOHO_CRM_REFRESH_TOKEN: savedToken,
} = process.env;

async function accessToken() {
  // A new code (for example with more permissions) replaces the saved access.
  if (!grantCode && savedToken) return savedAccessToken();
  if (!grantCode) throw new Error(`Add ZOHO_CRM_GRANT_CODE to ${SETTINGS}.`);
  const json = await zohoToken({ grant_type: "authorization_code", code: grantCode });
  if (!json.refresh_token) throw new Error("Zoho did not return a refresh token. Generate a new code.");
  const kept = readFileSync(SETTINGS, "utf8")
    .split(/\r?\n/)
    .filter((l) => l && !/^ZOHO_CRM_(GRANT_CODE|REFRESH_TOKEN)=/.test(l));
  writeFileSync(SETTINGS, [...kept, `ZOHO_CRM_REFRESH_TOKEN=${json.refresh_token}`, ""].join("\n"));
  console.log(`Access saved in ${SETTINGS}.`);
  return json.access_token;
}

try {
  if (!orgId || !clientId || !clientSecret) {
    throw new Error(`Set ZOHO_CRM_ORG_ID, ZOHO_CRM_CLIENT_ID and ZOHO_CRM_CLIENT_SECRET in ${SETTINGS}.`);
  }
  const { company, modules } = await readCrm(await accessToken());
  console.log(`Connected to ${company} (${orgId})`);
  for (const [name, rows] of Object.entries(modules)) {
    console.log(`\n${name} (first ${rows.length})`);
    if (rows.length) console.table(rows);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
