import "server-only";
import {
  getSiteUrl,
  orderPlacedAdminEmail,
  orderPlacedCustomerEmail,
  orderStatusCustomerEmail,
  passwordChangedEmail,
  welcomeEmail,
} from "./templates";
import { sendEmail } from "./mailer";
import type { Order, OrderEvent, OrderStatus } from "../types";

function cleanEmail(email: string | undefined | null): string {
  return String(email ?? "").trim();
}

export async function sendWelcomeNotification(to: string, name: string) {
  if (!cleanEmail(to)) return;
  const tpl = welcomeEmail({ name });
  await sendEmail({ to: cleanEmail(to), ...tpl });
}

export async function sendPasswordChangedNotification(to: string, name: string) {
  if (!cleanEmail(to)) return;
  const tpl = passwordChangedEmail({ name });
  await sendEmail({ to: cleanEmail(to), ...tpl });
}

/**
 * Sends the order confirmation to the customer and a new-order alert to the
 * store admin. Failures are logged and never affect the placed order.
 */
export async function sendOrderPlacedNotifications(order: Order, trackingToken: string) {
  const site = getSiteUrl();
  const trackUrl = `${site}/orders/${encodeURIComponent(order.order_number)}?token=${encodeURIComponent(trackingToken)}`;
  const adminEmail = cleanEmail(process.env.ADMIN_NOTIFY_EMAIL || process.env.ADMIN_EMAIL || process.env.EMAIL_HOST_USER);

  const jobs: Array<Promise<unknown>> = [];

  if (cleanEmail(order.customer_email)) {
    const tpl = orderPlacedCustomerEmail({ order, trackUrl });
    jobs.push(sendEmail({ to: cleanEmail(order.customer_email), ...tpl }));
  }

  if (adminEmail && adminEmail.toLowerCase() !== cleanEmail(order.customer_email).toLowerCase()) {
    const tpl = orderPlacedAdminEmail({
      order,
      adminUrl: `${site}/admin/orders?order=${encodeURIComponent(order.order_number)}`,
    });
    jobs.push(sendEmail({ to: adminEmail, ...tpl }));
  }

  const results = await Promise.allSettled(jobs);
  for (const r of results) {
    if (r.status === "rejected") console.error("[order email] placement notification failed:", r.reason);
  }
}

/**
 * Sends the customer a shipping/order-status update email whenever the admin
 * changes the order status (confirmed, finishing, shipped, delivered, cancelled…).
 */
export async function sendOrderStatusNotification(
  order: Order,
  status: OrderStatus,
  event?: OrderEvent | null,
) {
  const to = cleanEmail(order.customer_email);
  if (!to) return;
  const token = order.tracking_token;
  const trackUrl = token
    ? `${getSiteUrl()}/orders/${encodeURIComponent(order.order_number)}?token=${encodeURIComponent(token)}`
    : `${getSiteUrl()}/track`;
  const tpl = orderStatusCustomerEmail({ order, status, event: event ?? null, trackUrl });
  await sendEmail({ to, ...tpl });
}
