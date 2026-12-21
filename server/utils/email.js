// Sends emails through Brevo. If the keys are missing, it quietly does nothing,
// so the app keeps working without email.

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Builds the "new draft order" email. No phone number or address is included.
export function buildDraftEmail(order, clientUrl = "http://localhost:5173") {
  const items = (order.items || [])
    .map((i) => `${i.name} ${i.weightKg} kg${i.flavour ? " (" + i.flavour + ")" : ""}`);
  const when = order.deliveryTime
    ? new Date(order.deliveryTime).toLocaleString("en-GB", {
        dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Karachi",
      })
    : "not set";
  const link = `${clientUrl.replace(/\/$/, "")}/approvals`;
  const name = order.customer?.name || "a customer";
  const total = Number(order.total || 0).toLocaleString("en-US");

  const text =
    `New order waiting for your approval\n\nCustomer: ${name}\n` +
    `Cakes: ${items.join(", ")}\nTotal: Rs ${total}\nDelivery: ${when}\n\nApprove it here: ${link}`;

  const html =
    `<div style="font-family:Arial,sans-serif;color:#3d1f30">` +
    `<h2 style="color:#c2326f">New order waiting for your approval</h2>` +
    `<p><b>Customer:</b> ${esc(name)}<br><b>Cakes:</b> ${esc(items.join(", "))}<br>` +
    `<b>Total:</b> Rs ${esc(total)}<br><b>Delivery:</b> ${esc(when)}</p>` +
    `<p><a href="${esc(link)}" style="background:#c2326f;color:#fff;padding:10px 18px;` +
    `border-radius:8px;text-decoration:none">Review and approve</a></p></div>`;

  return { subject: `New order from ${name} needs approval`, text, html };
}

export async function sendEmail({ to, subject, text, html }) {
  const key = process.env.BREVO_API_KEY;
  const from = process.env.BREVO_SENDER_EMAIL;
  if (!key || !from || !to) return false;

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": key, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { name: "BakeDesk", email: from },
      to: [{ email: to }],
      subject,
      textContent: text,
      htmlContent: html,
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`Brevo returned ${res.status}`);
  return true;
}

// Tells the owner a draft is waiting. Never throws, so an email problem
// can never stop an order from being saved.
export async function notifyOwnerOfDraft(order) {
  try {
    const mail = buildDraftEmail(order, process.env.CLIENT_URL);
    await sendEmail({ to: process.env.OWNER_EMAIL, ...mail });
  } catch (err) {
    console.error("Owner email failed:", err.message);
  }
}
