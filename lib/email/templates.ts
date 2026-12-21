import { formatINR } from "../format";
import { ORDER_STATUS_META, type Order, type OrderEvent, type OrderStatus } from "../types";
import { EMAIL_LOGO_CID } from "./logo-data";

export const SUPPORT_EMAIL = process.env.SUPPORT_EMAIL || "support@prahamya.com";

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001").replace(/\/+$/, "");
}

function esc(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function money(value: unknown): string {
  return formatINR(Number(value) || 0);
}

function fmtDate(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
}

function fmtDateTime(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "—";
  return `${d.toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" })} IST`;
}

function firstName(name: string | undefined | null): string {
  const clean = String(name ?? "").trim();
  return clean ? clean.split(/\s+/)[0] : "Friend";
}

export interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

const COLORS = {
  wine: "#4b0f20",
  wineDeep: "#260810",
  gold: "#c19a4b",
  goldLight: "#e6cc92",
  cream: "#f7f1e7",
  ivory: "#fffdf9",
  ink: "#2a1d1d",
  muted: "#7d6c6a",
  border: "#e9dfd0",
};

function button(url: string, label: string, variant: "wine" | "gold" = "wine"): string {
  const bg = variant === "gold" ? COLORS.gold : COLORS.wine;
  const fg = variant === "gold" ? "#260810" : "#f7ecd8";
  return `
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:26px 0 6px;">
    <tr>
      <td align="center" bgcolor="${bg}" style="border-radius:2px;">
        <a href="${esc(url)}" target="_blank" style="display:inline-block;padding:15px 30px;font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:${fg};text-decoration:none;">${esc(label)}</a>
      </td>
    </tr>
  </table>`;
}

function layout(opts: {
  preheader: string;
  eyebrow?: string;
  title: string;
  intro?: string;
  body: string;
  footnote?: string;
}): string {
  const site = getSiteUrl();
  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="x-apple-disable-message-reformatting" />
  <title>${esc(opts.title)}</title>
</head>
<body style="margin:0;padding:0;background-color:${COLORS.cream};-webkit-text-size-adjust:100%;">
  <div style="display:none;font-size:1px;color:${COLORS.cream};line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;">${esc(opts.preheader)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${COLORS.cream};padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px;background-color:${COLORS.ivory};border:1px solid ${COLORS.border};border-radius:4px;overflow:hidden;">
          <!-- Header: full logo embedded as inline CID image (132×88 keeps the complete 3:2 mark visible) -->
          <tr>
            <td align="center" bgcolor="${COLORS.wineDeep}" style="padding:24px 24px 20px;background:linear-gradient(135deg,#1d050b 0%,#2a0812 55%,#1d050b 100%);">
              <img src="cid:${EMAIL_LOGO_CID}" width="150" height="100" alt="Prahamya — Authentrix Sarees" style="display:block;width:150px;height:100px;max-width:150px;border:0;outline:none;text-decoration:none;object-fit:contain;margin:0 auto;" />
            </td>
          </tr>
          <tr><td style="height:3px;background-color:${COLORS.gold};line-height:3px;font-size:0;">&nbsp;</td></tr>
          <!-- Body -->
          <tr>
            <td style="padding:34px 34px 28px;">
              ${opts.eyebrow ? `<p style="margin:0 0 10px;font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:bold;letter-spacing:2.4px;text-transform:uppercase;color:#9a7b43;">${esc(opts.eyebrow)}</p>` : ""}
              <h1 style="margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;font-size:32px;line-height:1.14;font-weight:normal;color:${COLORS.wine};">${opts.title}</h1>
              ${opts.intro ? `<p style="margin:0 0 16px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.75;color:#55443f;">${opts.intro}</p>` : ""}
              <div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.75;color:#55443f;">
                ${opts.body}
              </div>
              ${opts.footnote ? `<p style="margin:24px 0 0;padding-top:18px;border-top:1px solid ${COLORS.border};font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.7;color:${COLORS.muted};">${opts.footnote}</p>` : ""}
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td align="center" style="padding:22px 28px 26px;background-color:#f3eade;border-top:1px solid ${COLORS.border};">
              <p style="margin:0 0 6px;font-family:Georgia,'Times New Roman',serif;font-size:16px;font-style:italic;color:${COLORS.wine};">Woven with devotion. Draped with love.</p>
              <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.7;color:${COLORS.muted};">
                Prahamya · Authentrix Sarees · <a href="${esc(site)}" style="color:${COLORS.wine};text-decoration:underline;">Visit the boutique</a><br />
                Questions? Simply reply to this email — our concierge is happy to help.
              </p>
            </td>
          </tr>
        </table>
        <p style="margin:14px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:10px;line-height:1.6;color:#9b8a85;">
          You are receiving this email because of your Prahamya account or an order placed with us.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function panel(inner: string, tone: "warm" | "green" | "plain" = "warm"): string {
  const bg = tone === "green" ? "#f1f7f3" : tone === "plain" ? "#fbf8f2" : "#fbf4e8";
  const border = tone === "green" ? "#cfe3d5" : "#ead9b8";
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:16px 0;">
    <tr><td style="background-color:${bg};border:1px solid ${border};border-radius:3px;padding:18px 20px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.75;color:#4a3a38;">${inner}</td></tr>
  </table>`;
}

/* ───────────────────────── Account emails ───────────────────────── */

export function verificationEmail({ name, url, expiresHours = 24 }: { name: string; url: string; expiresHours?: number }): EmailTemplate {
  const subject = "Verify your email to join Prahamya";
  const html = layout({
    preheader: "One click to confirm your email and open the doors to handwoven heirlooms.",
    eyebrow: "Welcome to the circle",
    title: `Namaste ${esc(firstName(name))}, let's confirm your email.`,
    intro: "Thank you for creating your Prahamya account. Please verify your email address so we can keep your orders, wishlist and tracking updates safe.",
    body: `
      ${button(url, "Verify My Email")}
      <p style="margin:12px 0 0;font-size:13px;color:${COLORS.muted};">Or paste this secure link into your browser:</p>
      <p style="margin:6px 0 0;font-size:12px;line-height:1.6;word-break:break-all;"><a href="${esc(url)}" style="color:${COLORS.wine};">${esc(url)}</a></p>
      ${panel(`This link is valid for <strong>${expiresHours} hours</strong> and can be used only once.`, "warm")}
      <p style="margin:0;font-size:13px;color:${COLORS.muted};">If you didn't create an account, you can safely ignore this email — no account will be activated without this verification.</p>
    `,
    footnote: "For your security, never forward this email. Prahamya will never ask for your password by email.",
  });
  const text = `Namaste ${firstName(name)},

Thank you for creating your Prahamya account. Please verify your email address to activate it:

${url}

This link is valid for ${expiresHours} hours and can be used only once.
If you didn't create an account, you can safely ignore this email.

Woven with devotion,
Prahamya · Authentrix Sarees`;
  return { subject, html, text };
}

export function welcomeEmail({ name }: { name: string }): EmailTemplate {
  const site = getSiteUrl();
  const subject = "Welcome to Prahamya — your journey into handwoven heirlooms begins";
  const html = layout({
    preheader: "Your email is verified. Explore handpicked sarees direct from the loom.",
    eyebrow: "You're in",
    title: `Welcome to the Prahamya circle, ${esc(firstName(name))}.`,
    intro: "Your email is verified and your account is now active. We're delighted to have you with us.",
    body: `
      <p style="margin:0 0 12px;">Here is what you can look forward to:</p>
      <ul style="margin:0 0 10px;padding-left:20px;">
        <li style="margin-bottom:6px;">Handpicked Kanjivarams, Banarasis and handlooms, sourced directly from master weavers</li>
        <li style="margin-bottom:6px;">Live order tracking from our atelier to your doorstep</li>
        <li style="margin-bottom:6px;">Complimentary styling consultations with our saree experts</li>
      </ul>
      ${button(`${site}/shop`, "Explore the Collection", "gold")}
    `,
    footnote: "Keep this email handy — you can also reach our concierge by simply replying to it.",
  });
  const text = `Welcome to Prahamya, ${firstName(name)}!

Your email is verified and your account is active. Explore handpicked sarees direct from the loom: ${site}/shop

Woven with devotion,
Prahamya · Authentrix Sarees`;
  return { subject, html, text };
}

export function passwordResetEmail({ name, url, expiresMinutes = 60 }: { name: string; url: string; expiresMinutes?: number }): EmailTemplate {
  const subject = "Reset your Prahamya password";
  const html = layout({
    preheader: "We received a request to reset your password. This link expires in 60 minutes.",
    eyebrow: "Password reset",
    title: `Let's get you back into your account, ${esc(firstName(name))}.`,
    intro: "We received a request to reset the password for your Prahamya account. Click the button below to choose a new password.",
    body: `
      ${button(url, "Choose a New Password")}
      <p style="margin:12px 0 0;font-size:13px;color:${COLORS.muted};">Or paste this secure link into your browser:</p>
      <p style="margin:6px 0 0;font-size:12px;line-height:1.6;word-break:break-all;"><a href="${esc(url)}" style="color:${COLORS.wine};">${esc(url)}</a></p>
      ${panel(`This link is valid for <strong>${expiresMinutes} minutes</strong> and can be used only once. After resetting, you can sign in with your new password.`, "warm")}
      <p style="margin:0;font-size:13px;color:${COLORS.muted};">If you didn't request a password reset, you can safely ignore this email — your password will not change.</p>
    `,
    footnote: "For your security, never share this link with anyone. Prahamya will never ask for your password by email.",
  });
  const text = `Namaste ${firstName(name)},

We received a request to reset your Prahamya password. Choose a new password here:

${url}

This link is valid for ${expiresMinutes} minutes and can be used only once.
If you didn't request this, you can safely ignore this email — your password will not change.

Prahamya · Authentrix Sarees`;
  return { subject, html, text };
}

export function passwordChangedEmail({ name }: { name: string }): EmailTemplate {
  const subject = "Your Prahamya password was changed";
  const html = layout({
    preheader: "Your password has been updated successfully.",
    eyebrow: "Account security",
    title: `Your password has been updated, ${esc(firstName(name))}.`,
    intro: "This is a quick confirmation that the password for your Prahamya account was changed successfully. You can now sign in with your new password.",
    body: `
      ${panel(`<strong>Didn't make this change?</strong> Reset your password immediately using “Forgot password?” on the sign-in page and write to us at <a href="mailto:${SUPPORT_EMAIL}" style="color:${COLORS.wine};">${SUPPORT_EMAIL}</a>.`, "warm")}
      ${button(`${getSiteUrl()}/account`, "Sign In to Your Account")}
    `,
    footnote: "For your security, all other password reset links have been deactivated.",
  });
  const text = `Namaste ${firstName(name)},

The password for your Prahamya account was changed successfully. You can now sign in with your new password.

If you didn't make this change, reset your password immediately using "Forgot password?" on the sign-in page.

Prahamya · Authentrix Sarees`;
  return { subject, html, text };
}

export function signinCodeEmail({ name, code, expiresMinutes = 10 }: { name: string; code: string; expiresMinutes?: number }): EmailTemplate {
  const subject = `${code} is your Prahamya sign-in code`;
  const html = layout({
    preheader: `Your one-time Prahamya sign-in code is ${code}. It expires in ${expiresMinutes} minutes.`,
    eyebrow: "One-time sign-in code",
    title: `Here's your sign-in code, ${esc(firstName(name))}.`,
    intro: "Use the code below to sign in to your Prahamya account. No password needed.",
    body: `
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:18px 0;">
        <tr>
          <td align="center" bgcolor="#fbf4e8" style="border:1px dashed ${COLORS.gold};border-radius:4px;padding:22px 12px;">
            <span style="font-family:'Courier New',Courier,monospace;font-size:38px;font-weight:bold;letter-spacing:12px;color:${COLORS.wine};">${esc(code)}</span>
          </td>
        </tr>
      </table>
      ${panel(`This code is valid for <strong>${expiresMinutes} minutes</strong> and can be used only once. For your security, never share it with anyone.`, "warm")}
      <p style="margin:0;font-size:13px;color:${COLORS.muted};">If you didn't request this code, you can safely ignore this email — your account stays secure. Too many wrong attempts will lock this code automatically.</p>
    `,
    footnote: "Prahamya will never call or message you asking for this code.",
  });
  const text = `Namaste ${firstName(name)},

Your Prahamya sign-in code is: ${code}

This code is valid for ${expiresMinutes} minutes and can be used only once.
If you didn't request it, you can safely ignore this email.

Prahamya · Authentrix Sarees`;
  return { subject, html, text };
}

export function signinAlertEmail({ name, time, device }: { name: string; time: string; device: string }): EmailTemplate {
  const subject = "New sign-in to your Prahamya account";
  const html = layout({
    preheader: `A new sign-in to your account was recorded on ${time}.`,
    eyebrow: "Account security",
    title: `New sign-in to your account, ${esc(firstName(name))}.`,
    intro: "Your Prahamya account was just accessed with your password. If this was you, no action is needed.",
    body: `
      ${panel(`<strong>When:</strong> ${esc(time)}<br /><strong>Device / browser:</strong> ${esc(device)}`, "plain")}
      <p style="margin:0;font-size:13px;color:${COLORS.muted};">If this wasn't you, please reset your password right away using “Forgot password?” on the sign-in page and write to us at <a href="mailto:${SUPPORT_EMAIL}" style="color:${COLORS.wine};">${SUPPORT_EMAIL}</a>.</p>
      ${button(`${getSiteUrl()}/account`, "Go to My Account")}
    `,
    footnote: "You receive this alert because email sign-in alerts are enabled for your account.",
  });
  const text = `Namaste ${firstName(name)},

A new sign-in to your Prahamya account was recorded.

When: ${time}
Device / browser: ${device}

If this wasn't you, reset your password immediately using "Forgot password?" on the sign-in page.

Prahamya · Authentrix Sarees`;
  return { subject, html, text };
}

/* ───────────────────────── Order emails ───────────────────────── */

function paymentLine(order: Order): string {
  if (order.payment_method === "cod") return "Cash on Delivery (pay by cash or UPI when your parcel arrives)";
  if (order.payment_status === "paid") return "Paid online";
  return "Online payment — our concierge will share a secure payment link on WhatsApp / email shortly";
}

function itemsTable(order: Order): string {
  const rows = (order.items ?? [])
    .map(
      (it) => `<tr>
        <td style="padding:10px 0;border-bottom:1px solid ${COLORS.border};font-family:Arial,Helvetica,sans-serif;font-size:13.5px;line-height:1.5;color:${COLORS.ink};">${esc(it.name)}<br /><span style="font-size:11.5px;color:${COLORS.muted};">Qty ${Number(it.quantity)} × ${money(it.price)}</span></td>
        <td align="right" valign="top" style="padding:10px 0;border-bottom:1px solid ${COLORS.border};font-family:Arial,Helvetica,sans-serif;font-size:13.5px;font-weight:bold;color:${COLORS.ink};white-space:nowrap;">${money(it.line_total)}</td>
      </tr>`,
    )
    .join("");
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:8px 0 4px;">
    <tr>
      <td style="padding:0 0 6px;font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:bold;letter-spacing:1.8px;text-transform:uppercase;color:#9a7b43;border-bottom:1px solid ${COLORS.border};">Your weave${(order.items ?? []).length > 1 ? "s" : ""}</td>
      <td align="right" style="padding:0 0 6px;font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:bold;letter-spacing:1.8px;text-transform:uppercase;color:#9a7b43;border-bottom:1px solid ${COLORS.border};">Amount</td>
    </tr>
    ${rows}
  </table>`;
}

function totalsBlock(order: Order): string {
  const line = (label: string, value: string, strong = false, color = "#4a3a38") =>
    `<tr><td style="padding:3px 0;font-family:Arial,Helvetica,sans-serif;font-size:13.5px;color:${strong ? COLORS.wine : "#6c5a56"};${strong ? "font-weight:bold;" : ""}">${label}</td><td align="right" style="padding:3px 0;font-family:Arial,Helvetica,sans-serif;font-size:${strong ? "17px" : "13.5px"};color:${color};${strong ? "font-weight:bold;" : ""}">${value}</td></tr>`;
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-top:12px;">
    ${line("Subtotal", money(order.subtotal))}
    ${order.discount > 0 ? line(`Discount${order.coupon_code ? ` (${esc(order.coupon_code)})` : ""}`, `− ${money(order.discount)}`, false, "#1f4d3e") : ""}
    ${line("Shipping", order.shipping > 0 ? money(order.shipping) : "Complimentary")}
    <tr><td colspan="2" style="padding-top:8px;border-top:1px solid ${COLORS.border};font-size:0;line-height:0;">&nbsp;</td></tr>
    ${line("Total", money(order.total), true)}
  </table>`;
}

function addressBlock(order: Order): string {
  const a = order.shipping_address;
  return `${esc(a.line1)}${a.line2 ? `, ${esc(a.line2)}` : ""}<br />${esc(a.city)}, ${esc(a.state)} — ${esc(a.pincode)}<br />${esc(a.country ?? "India")}`;
}

export function orderPlacedCustomerEmail({ order, trackUrl }: { order: Order; trackUrl: string }): EmailTemplate {
  const subject = `Order ${order.order_number} confirmed — thank you, ${firstName(order.customer_name)}`;
  const payNote =
    order.payment_method === "cod"
      ? "Please keep the exact amount (or UPI) ready at delivery. You can also pay by UPI to our delivery partner."
      : order.payment_status === "paid"
        ? "Your payment has been received. Thank you!"
        : "Our concierge will share a secure payment link on WhatsApp / email shortly to confirm your order.";
  const html = layout({
    preheader: `Your order ${order.order_number} is confirmed. Track it live as it is hand-finished and shipped.`,
    eyebrow: "Order confirmed",
    title: `Thank you, ${esc(firstName(order.customer_name))}. Your weave is reserved.`,
    intro: `We're honoured to be part of your moment. Order <strong>${esc(order.order_number)}</strong> has been received and is now in the caring hands of our atelier in Chennai.`,
    body: `
      ${itemsTable(order)}
      ${totalsBlock(order)}
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-top:20px;">
        <tr>
          <td valign="top" width="50%" style="padding-right:12px;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.7;color:#55443f;">
            <span style="display:block;margin-bottom:4px;font-size:10px;font-weight:bold;letter-spacing:1.6px;text-transform:uppercase;color:#9a7b43;">Delivering to</span>
            <strong style="color:${COLORS.ink};">${esc(order.customer_name)}</strong><br />${addressBlock(order)}
          </td>
          <td valign="top" width="50%" style="padding-left:12px;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.7;color:#55443f;">
            <span style="display:block;margin-bottom:4px;font-size:10px;font-weight:bold;letter-spacing:1.6px;text-transform:uppercase;color:#9a7b43;">Payment</span>
            ${esc(paymentLine(order))}
            <br /><span style="color:${COLORS.muted};">Order placed ${fmtDateTime(order.created_at)}</span>
          </td>
        </tr>
      </table>
      ${panel(payNote, "warm")}
      ${button(trackUrl, "Track Your Order Live")}
      <p style="margin:10px 0 0;font-size:12.5px;color:${COLORS.muted};">Bookmark your tracking page for live updates: every step — from artisan finishing to out-for-delivery — appears there automatically. Need help? Just reply to this email or message us on WhatsApp.</p>
    `,
    footnote: `Order reference: <strong>${esc(order.order_number)}</strong>. Please quote this in any communication with us.`,
  });
  const itemsText = (order.items ?? []).map((it) => `- ${it.name} × ${it.quantity}: ${money(it.line_total)}`).join("\n");
  const text = `Namaste ${firstName(order.customer_name)},

Thank you for your order. Your weave is reserved!

Order: ${order.order_number}
Placed: ${fmtDateTime(order.created_at)}

${itemsText}
Subtotal: ${money(order.subtotal)}${order.discount > 0 ? `\nDiscount: -${money(order.discount)}` : ""}
Shipping: ${order.shipping > 0 ? money(order.shipping) : "Complimentary"}
Total: ${money(order.total)}
Payment: ${paymentLine(order)}

${payNote}

Track your order live: ${trackUrl}

Delivering to:
${order.customer_name}
${order.shipping_address.line1}${order.shipping_address.line2 ? ", " + order.shipping_address.line2 : ""}
${order.shipping_address.city}, ${order.shipping_address.state} - ${order.shipping_address.pincode}

Woven with devotion,
Prahamya · Authentrix Sarees`;
  return { subject, html, text };
}

export function orderPlacedAdminEmail({ order, adminUrl }: { order: Order; adminUrl: string }): EmailTemplate {
  const subject = `New order ${order.order_number} · ${money(order.total)} · ${order.customer_name}`;
  const html = layout({
    preheader: `New order from ${order.customer_name} — ${money(order.total)}.`,
    eyebrow: "New order received",
    title: `${esc(order.customer_name)} just placed an order.`,
    intro: `Order <strong>${esc(order.order_number)}</strong> · ${money(order.total)} · ${order.payment_method === "cod" ? "Cash on Delivery" : `Online (${esc(order.payment_status)})`}. Open the console to confirm and begin artisan finishing.`,
    body: `
      ${itemsTable(order)}
      ${totalsBlock(order)}
      ${panel(`<strong>Customer:</strong> ${esc(order.customer_name)} · ${esc(order.customer_email)} · ${esc(order.customer_phone)}<br /><strong>Ship to:</strong> ${addressBlock(order)}<br /><strong>Notes:</strong> ${esc(order.notes || "—")}`, "plain")}
      ${button(adminUrl, "Open Order in Admin Console")}
      <p style="margin:10px 0 0;font-size:12.5px;color:${COLORS.muted};">Confirm the order and update its status from the console — the customer receives tracking updates automatically.</p>
    `,
    footnote: "You are receiving this because you are on the Prahamya order desk.",
  });
  const text = `New order ${order.order_number} from ${order.customer_name} (${order.customer_email}, ${order.customer_phone})

Total: ${money(order.total)}
Payment: ${order.payment_method === "cod" ? "COD" : `Online (${order.payment_status})`}
Items: ${(order.items ?? []).map((i) => `${i.name} x${i.quantity}`).join(", ")}

Manage in admin: ${adminUrl}`;
  return { subject, html, text };
}

export function orderStatusCustomerEmail({
  order,
  status,
  event,
  trackUrl,
}: {
  order: Order;
  status: OrderStatus;
  event?: OrderEvent | null;
  trackUrl: string;
}): EmailTemplate {
  const meta = ORDER_STATUS_META[status] ?? ORDER_STATUS_META.placed;
  const message = event?.description || meta.description;
  const subject =
    status === "cancelled"
      ? `Your Prahamya order ${order.order_number} has been cancelled`
      : status === "delivered"
        ? `Delivered — your Prahamya order ${order.order_number} has arrived`
        : `Update on your Prahamya order ${order.order_number}: ${meta.label}`;
  const headline =
    status === "cancelled"
      ? `Your order has been cancelled, ${esc(firstName(order.customer_name))}.`
      : status === "delivered"
        ? `It's here, ${esc(firstName(order.customer_name))}.`
        : status === "shipped"
          ? `Your weave is on its way, ${esc(firstName(order.customer_name))}.`
          : status === "out_for_delivery"
            ? `Arriving today, ${esc(firstName(order.customer_name))}.`
            : `${esc(meta.label)}, ${esc(firstName(order.customer_name))}.`;
  const intro =
    status === "cancelled"
      ? `Order <strong>${esc(order.order_number)}</strong> has been cancelled. If you had already paid online, your refund will be processed within 5–7 working days.`
      : `A new update has been added to order <strong>${esc(order.order_number)}</strong>.`;

  // Journey so far (most recent last, keep it compact)
  const events = order.events ?? [];
  const journey =
    events.length > 0
      ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-top:18px;">
          <tr><td style="padding:0 0 8px;font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:bold;letter-spacing:1.8px;text-transform:uppercase;color:#9a7b43;border-bottom:1px solid ${COLORS.border};">Journey so far</td></tr>
          ${events
            .slice(-7)
            .map(
              (ev) => `<tr><td style="padding:9px 0;border-bottom:1px solid #f1e8db;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.6;color:#4a3a38;">
                <strong style="color:${COLORS.wine};">${esc(ev.title)}</strong><br />
                <span style="font-size:12px;color:${COLORS.muted};">${esc(fmtDateTime(ev.created_at))}${ev.location ? ` · ${esc(ev.location)}` : ""}</span>
              </td></tr>`,
            )
            .join("")}
        </table>`
      : "";

  const footerNote =
    status === "cancelled"
      ? "If you have any questions about this cancellation or your refund, simply reply to this email — we're here to help."
      : status === "delivered"
        ? "We hope these six yards become part of your happiest memories. If anything isn't perfect, reply to this email within 7 days and our concierge will make it right."
        : "No action is needed from your side. We'll keep you updated at every step, and your live tracking page is always up to date.";

  const html = layout({
    preheader: `${meta.label}: ${message}`,
    eyebrow: "Order update",
    title: headline,
    intro,
    body: `
      ${panel(`<span style="display:block;margin-bottom:4px;font-size:10px;font-weight:bold;letter-spacing:1.8px;text-transform:uppercase;color:#9a7b43;">Current status</span>
        <span style="font-family:Georgia,'Times New Roman',serif;font-size:25px;line-height:1.2;color:${COLORS.wine};">${esc(meta.label)}</span>
        <p style="margin:10px 0 0;font-size:14px;line-height:1.75;color:#4a3a38;">${esc(message)}</p>
        ${event?.location ? `<p style="margin:8px 0 0;font-size:12px;color:${COLORS.muted};">Location: ${esc(event.location)} · ${esc(fmtDateTime(event.created_at))}</p>` : ""}`, status === "cancelled" ? "warm" : "green")}
      ${journey}
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-top:18px;">
        <tr>
          <td valign="top" width="50%" style="padding-right:12px;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.7;color:#55443f;">
            <span style="display:block;margin-bottom:4px;font-size:10px;font-weight:bold;letter-spacing:1.6px;text-transform:uppercase;color:#9a7b43;">Order</span>
            <strong style="color:${COLORS.ink};">${esc(order.order_number)}</strong><br />Placed ${esc(fmtDate(order.created_at))}<br />Total ${money(order.total)}
          </td>
          <td valign="top" width="50%" style="padding-left:12px;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.7;color:#55443f;">
            <span style="display:block;margin-bottom:4px;font-size:10px;font-weight:bold;letter-spacing:1.6px;text-transform:uppercase;color:#9a7b43;">Delivering to</span>
            ${esc(order.customer_name)}<br />${addressBlock(order)}
          </td>
        </tr>
      </table>
      ${button(trackUrl, "View Live Tracking")}
      <p style="margin:10px 0 0;font-size:12.5px;color:${COLORS.muted};">${footerNote}</p>
    `,
    footnote: `Order reference: <strong>${esc(order.order_number)}</strong>. Your tracking page updates in real time.`,
  });
  const text = `Namaste ${firstName(order.customer_name)},

${meta.label}: ${message}

Order: ${order.order_number}
Total: ${money(order.total)}

View live tracking: ${trackUrl}

${footerNote}

Woven with devotion,
Prahamya · Authentrix Sarees`;
  return { subject, html, text };
}
