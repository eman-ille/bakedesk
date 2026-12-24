// The WhatsApp bot's replies. The wording is fixed and prices come from the menu,
// so the AI never writes anything the customer sees.
import { sendToChat } from "./whatsapp.js";
import { formatTime } from "./assistant.js";

export const botOn = () => process.env.BOT_ENABLED === "true";

const rs = (n) => "Rs " + Number(n).toLocaleString("en-US");

export function menuText(menu) {
  const lines = menu.map((m) =>
    `• ${m.name}: ${rs(m.basePricePerKg)} per kg` +
    (m.flavours?.length ? ` (${m.flavours.join(", ")})` : ""));
  return `Our menu:\n${lines.join("\n")}\n\nTo order, send the cake, weight, date, time and address.`;
}

export const askText = (read, menu) =>
  !read.cake
    ? `Which cake would you like, and how many kg?\n\n${menuText(menu)}`
    : `How many kg of ${read.cake} would you like?`;

export function draftText(draft) {
  const item = draft.items[0];
  const missing = [!draft.deliveryTime && "delivery date and time", !draft.address && "address"].filter(Boolean);
  const when = draft.deliveryTime
    ? `\nDelivery: ${new Date(draft.deliveryTime).toLocaleDateString("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "short" })}, ${formatTime(draft.deliveryTime)}`
    : "";
  return `We noted your order:\n${item.name}, ${item.weightKg} kg\nPrice: ${rs(draft.total)}${when}` +
    (draft.address ? `\nAddress: ${draft.address}` : "") +
    (missing.length
      ? `\n\nPlease send your ${missing.join(" and ")}.`
      : "\n\nIt is waiting for the bakery's approval.");
}

const sent = new Map(); // chat -> times of recent replies

// Never lets a WhatsApp problem stop an order from being saved
export async function reply(chatId, text) {
  if (!botOn()) return;
  const times = (sent.get(chatId) || []).filter((t) => Date.now() - t < 36e5);
  if (times.length >= 10) return; // stops endless chats with another auto-reply
  sent.set(chatId, [...times, Date.now()]);
  try {
    await sendToChat(chatId, text);
  } catch (err) {
    console.error("Bot reply failed:", err.message);
  }
}
