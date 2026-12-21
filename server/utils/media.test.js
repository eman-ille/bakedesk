import test from "node:test";
import assert from "node:assert/strict";
import { buildDraftEmail, sendEmail } from "./email.js";
import { signParams } from "./cloudinary.js";

test("draft email has customer, cakes, total and approvals link", () => {
  const m = buildDraftEmail({
    customer: { name: "Ayesha <b>", phone: "0300111" }, address: "House 5",
    items: [{ name: "Chocolate", weightKg: 2, flavour: "Dark" }],
    total: 5000, deliveryTime: "2026-12-25T10:00:00Z",
  }, "http://localhost:5173/");
  assert.match(m.text, /Chocolate 2 kg \(Dark\)/);
  assert.match(m.text, /Rs 5,000/);
  assert.match(m.text, /localhost:5173\/approvals/);
  assert.ok(!m.html.includes("Ayesha <b>") && m.html.includes("Ayesha &lt;b&gt;"), "html is escaped");
  assert.ok(!m.text.includes("0300111") && !m.text.includes("House 5"), "no phone or address");
});

test("sendEmail does nothing without keys", async () => {
  delete process.env.BREVO_API_KEY;
  assert.equal(await sendEmail({ to: "a@b.c", subject: "x", text: "x", html: "x" }), false);
});

test("cloudinary signature is sorted sha1 of params + secret", () => {
  // Checked with sha1sum on the same string
  const sig = signParams({ timestamp: 1315060510, public_id: "sample", eager: "w_400,h_300,c_pad|w_260,h_200,c_crop" },
    "abcd");
  assert.equal(sig, "7e775a49f317e77d8f0af0fb11891b6e6edf21c0");
});
