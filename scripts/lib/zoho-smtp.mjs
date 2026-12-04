// Minimal Zoho Mail SMTP sender (TLS, no dependencies) for the local demos.
import tls from "node:tls";

const b64 = (s) => Buffer.from(s, "utf8").toString("base64");
const wrap = (s) => s.replace(/.{76}/g, "$&\r\n");

export async function sendZohoMail({ to, subject, text, replyTo, fromName, bcc, log = () => {} }) {
  const recipients = [to].flat();
  // Bcc addresses get the mail but are not named in its headers.
  const envelope = [...new Set([...recipients, ...(bcc ? [bcc] : [])])];
  const {
    ZOHO_SMTP_HOST: host = "smtppro.zoho.com",
    ZOHO_SMTP_PORT: port = "465",
    ZOHO_SMTP_USER: user,
    ZOHO_SMTP_PASSWORD: password,
  } = process.env;
  if (!user || !password) throw new Error("Set ZOHO_SMTP_USER and ZOHO_SMTP_PASSWORD in zoho.local.");
  if ([user, ...envelope, replyTo || ""].some((a) => /[\r\n<>,]/.test(a))) throw new Error("Invalid email address.");

  const message = [
    `From: ${fromName ? `=?utf-8?B?${b64(fromName.slice(0, 80))}?= ` : ""}<${user}>`,
    `To: ${recipients.map((r) => `<${r}>`).join(",\r\n ")}`,
    ...(replyTo ? [`Reply-To: <${replyTo}>`] : []),
    `Subject: =?utf-8?B?${b64(subject.slice(0, 150))}?=`,
    `Date: ${new Date().toUTCString()}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=utf-8",
    "Content-Transfer-Encoding: base64",
    "",
    wrap(b64(text)),
  ].join("\r\n");

  const socket = tls.connect({ host, port: Number(port), servername: host });
  socket.setTimeout(20000, () => socket.destroy(new Error("Timed out talking to " + host)));

  // One SMTP reply may span several lines; the last one has a space after the code.
  let buffer = "";
  let waiting = null;
  let failure = null;
  function pump() {
    const match = buffer.match(/^(?:\d{3}-.*\r\n)*(\d{3}) .*\r\n/);
    if (!match || !waiting) return;
    buffer = buffer.slice(match[0].length);
    const { resolve } = waiting;
    waiting = null;
    resolve({ code: Number(match[1]), text: match[0].trim() });
  }
  function fail(error) {
    failure = error;
    waiting?.reject(error);
    waiting = null;
  }
  socket.on("data", (d) => { buffer += d; pump(); });
  socket.on("error", fail);
  socket.on("close", () => fail(new Error("Server closed the connection")));

  const reply = () => new Promise((resolve, reject) => {
    if (failure) return reject(failure);
    waiting = { resolve, reject };
    pump();
  });

  async function step(label, line, expected) {
    if (line !== null) socket.write(line + "\r\n");
    const { code, text: answer } = await reply();
    if (code !== expected) throw new Error(`${label} failed: ${answer}`);
    log(`ok  ${label}`);
  }

  try {
    await step(`connect ${host}:${port}`, null, 220);
    await step("hello", "EHLO localhost", 250);
    await step("start login", "AUTH LOGIN", 334);
    await step("username", b64(user), 334);
    await step("password", b64(password), 235);
    await step("sender", `MAIL FROM:<${user}>`, 250);
    for (const r of envelope) await step("recipient", `RCPT TO:<${r}>`, 250);
    await step("data", "DATA", 354);
    await step("send", `${message}\r\n.`, 250);
    socket.end("QUIT\r\n");
  } catch (error) {
    socket.destroy();
    throw error;
  }
}
