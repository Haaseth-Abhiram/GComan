import { crmHandler } from "../_crm.js";
import { readCrm } from "../../scripts/lib/zoho-crm-read.mjs";

export default crmHandler("GET", (token) => readCrm(token, 50));
