// Accepts Pakistani mobile numbers written the usual ways and returns them as
// 923001234567 (the form WhatsApp needs). Returns null if it is not a real number.
//   0300 1234567, 0300-1234567, +92 300 1234567, 923001234567, 3001234567
export function cleanPkMobile(input) {
  const raw = String(input ?? "").trim();
  if (!raw || /[^\d\s\-().+]/.test(raw)) return null; // letters or odd symbols
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("0092")) d = d.slice(2);
  else if (d.startsWith("0")) d = "92" + d.slice(1);
  else if (d.length === 10 && d.startsWith("3")) d = "92" + d;
  return /^923\d{9}$/.test(d) ? d : null;
}

export const PHONE_ERROR = "Enter a valid mobile number, like 0300 1234567";
