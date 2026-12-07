import { crmHandler } from "../_crm.js";
import { convertLead } from "../../scripts/lib/zoho-crm-read.mjs";

export default crmHandler("POST", async (token, body) => {
  await convertLead(token, body ?? {});
  return { success: true };
});
