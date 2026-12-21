import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { EMAIL_LOGO_BASE64, EMAIL_LOGO_CID } from "./logo-data";

export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}

export interface SendEmailResult {
  ok: boolean;
  id?: string;
  skipped?: boolean;
  error?: string;
}

export function isEmailConfigured(): boolean {
  return Boolean(process.env.EMAIL_HOST && process.env.EMAIL_HOST_USER && process.env.EMAIL_HOST_PASSWORD);
}

let cachedTransporter: Transporter | null = null;

function getTransporter(): Transporter {
  if (cachedTransporter) return cachedTransporter;
  const host = process.env.EMAIL_HOST!;
  const port = Number(process.env.EMAIL_PORT || 587);
  cachedTransporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    requireTLS: process.env.EMAIL_USE_TLS !== "false" && port !== 465,
    auth: {
      user: process.env.EMAIL_HOST_USER!,
      pass: process.env.EMAIL_HOST_PASSWORD!,
    },
    // Production servers should keep strict TLS. Only relax it when explicitly
    // set (e.g. a local machine with an antivirus mail shield re-signing certs).
    tls: {
      servername: host,
      rejectUnauthorized: process.env.EMAIL_TLS_REJECT_UNAUTHORIZED !== "false",
    },
    connectionTimeout: 15000,
    greetingTimeout: 10000,
    socketTimeout: 25000,
  });
  return cachedTransporter;
}

/**
 * Sends a transactional email over SMTP. Never throws — callers decide whether
 * a failed send should fail the surrounding request or just be logged.
 */
export async function sendEmail(input: SendEmailInput): Promise<SendEmailResult> {
  if (!isEmailConfigured()) {
    console.warn(`[email] SMTP not configured — skipped "${input.subject}" to ${input.to}`);
    return { ok: false, skipped: true, error: "Email service is not configured." };
  }
  const from = process.env.EMAIL_FROM || process.env.EMAIL_HOST_USER!;
  try {
    const info = await getTransporter().sendMail({
      from,
      to: input.to,
      subject: input.subject,
      html: input.html,
      text: input.text,
      replyTo: input.replyTo || process.env.ADMIN_NOTIFY_EMAIL || process.env.EMAIL_HOST_USER,
      // Inline full-colour logo (CID) so the complete brand mark shows in every email
      // without relying on external image hosting or risking a cropped hotlink.
      attachments: [
        {
          filename: "prahamya-logo.webp",
          content: Buffer.from(EMAIL_LOGO_BASE64, "base64"),
          contentType: "image/webp",
          cid: EMAIL_LOGO_CID,
          contentDisposition: "inline",
        },
      ],
    });
    console.log(`[email] sent "${input.subject}" → ${input.to} (${info.messageId})`);
    return { ok: true, id: info.messageId };
  } catch (err) {
    const message = (err as Error)?.message || "Unknown SMTP error";
    console.error(`[email] failed "${input.subject}" → ${input.to}: ${message}`);
    return { ok: false, error: message };
  }
}
