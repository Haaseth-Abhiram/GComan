import { crmHandler } from "../_crm.js";
import { updateRecord } from "../../scripts/lib/zoho-crm-read.mjs";

export default crmHandler("POST", async (token, body) => {
  await updateRecord(token, body ?? {});
  return { success: true };
});
