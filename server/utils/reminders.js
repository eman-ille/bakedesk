// Decides, in code, which orders need a payment reminder.
// Claude (or a template) only writes the words. It never decides amounts.

const HOURS_BETWEEN_REMINDERS = 20;

export function findDue(orders, now = new Date()) {
  const due = [];

  for (const o of orders) {
    if (o.remindersStopped) continue;

    // Do not nag: skip orders reminded recently
    const hoursSince = o.lastReminderAt
      ? (now - new Date(o.lastReminderAt)) / 36e5
      : Infinity;
    if (hoursSince < HOURS_BETWEEN_REMINDERS) continue;

    const base = {
      orderId: o._id,
      customerName: o.customer?.name || "Customer",
      phone: o.customer?.phone || "",
    };

    if (o.status === "confirmed" && (o.advancePaid || 0) === 0) {
      due.push({ ...base, type: "advance_due", amount: Math.round(o.total * 0.5) });
    }

    if (["ready", "balance_due"].includes(o.status) && o.total - (o.advancePaid || 0) > 0) {
      due.push({ ...base, type: "balance_due", amount: o.total - (o.advancePaid || 0) });
    }
  }

  return due;
}

// Simple message wording. n8n and Claude can replace this later.
export function messageText(type, name, amount) {
  const rs = "Rs " + Number(amount).toLocaleString("en-US");

  if (type === "advance_due") {
    return `Assalam o alaikum ${name}, your cake order is confirmed. Please send the advance of ${rs} so we can start baking. Thank you!`;
  }
  return `Assalam o alaikum ${name}, your cake is ready. The remaining balance is ${rs}. Thank you!`;
}
