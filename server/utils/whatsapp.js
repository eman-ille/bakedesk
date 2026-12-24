// Talks to WAHA, the service that holds the WhatsApp connection.

const base = () => (process.env.WAHA_URL || "http://localhost:3001").replace(/\/$/, "");
const session = () => process.env.WAHA_SESSION || "default";

async function waha(path, body) {
  let res;
  try {
    res = await fetch(base() + path, {
      method: body ? "POST" : "GET",
      headers: { "Content-Type": "application/json", "X-Api-Key": process.env.WAHA_API_KEY || "" },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    throw new Error("Cannot reach WhatsApp (WAHA). Is Docker running?");
  }
  if (res.status === 401) throw new Error("WAHA rejected the key. Check WAHA_API_KEY in server/.env");
  if (!res.ok) throw new Error(`WhatsApp (WAHA) returned error ${res.status}`);
  return res.json();
}

// 0300-1234567, +92 300 1234567 and 923001234567 all become 923001234567
export function normalisePhone(phone) {
  let d = String(phone || "").replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("0")) d = "92" + d.slice(1);
  else if (d.length === 10 && d.startsWith("3")) d = "92" + d;
  return d.length >= 11 && d.length <= 15 ? d : null;
}

export async function sendWhatsApp(phone, text) {
  const number = normalisePhone(phone);
  if (!number) throw new Error("This order has no valid phone number");

  const check = await waha(`/api/contacts/check-exists?phone=${number}&session=${session()}`);
  if (!check.numberExists) throw new Error("This number is not on WhatsApp");

  await waha("/api/sendText", { session: session(), chatId: check.chatId, text });
}

export const sendToChat = (chatId, text) =>
  waha("/api/sendText", { session: session(), chatId, text });

// WhatsApp sometimes hides the number behind an "@lid" id, so look it up
export async function phoneFromChat(chatId) {
  if (!chatId.endsWith("@lid")) return chatId.split("@")[0];
  const found = await waha(`/api/${session()}/lids/${encodeURIComponent(chatId)}`);
  return found.pn ? found.pn.split("@")[0] : null;
}
