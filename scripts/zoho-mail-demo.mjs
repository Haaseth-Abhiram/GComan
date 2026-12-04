#!/usr/bin/env node
// Zoho Mail SMTP demo: signs in and sends one test email. No dependencies.
// Uses the same ZOHO_SMTP_* names as the Supabase edge functions.
//
//   node --env-file=zoho.local scripts/zoho-mail-demo.mjs [recipient]
//
// Without a recipient the mail goes to your own address.
import { sendZohoMail } from "./lib/zoho-smtp.mjs";

const to = process.argv[2] || process.env.ZOHO_SMTP_USER;

try {
  await sendZohoMail({
    to: to || "",
    subject: "Zoho Mail demo",
    text: "This test message was sent through Zoho Mail SMTP.",
    log: console.log,
  });
  console.log(`
Sent to ${to}. Check the inbox (and spam folder).`);
} catch (error) {
  console.error(`
${error.message}`);
  process.exitCode = 1;
}
