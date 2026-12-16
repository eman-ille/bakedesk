import test from "node:test";
import assert from "node:assert/strict";
import { answerWithRules, summariseOrder } from "./assistant.js";

const facts = {
  tomorrowDate: "2026-12-16", tomorrowKg: 4.5, maxKg: 20,
  today: [], draftCount: 2,
  tomorrow: [{ customer: "Ayesha", items: ["Chocolate 2kg"], time: "11:00 am" }],
  unpaid: [{ customer: "Omar", total: 5000, balance: 2500, status: "ready" }],
  lowStock: [{ name: "Butter", stock: 100, unit: "g", lowStockLevel: 500 }],
};

test("unpaid question lists balance", () => {
  const a = answerWithRules("Who has not paid?", facts);
  assert.match(a, /Omar/); assert.match(a, /2,500/);
});
test("stock question lists low items", () => {
  assert.match(answerWithRules("what is running low", facts), /Butter/);
});
test("tomorrow question lists orders", () => {
  assert.match(answerWithRules("What do I bake tomorrow?", facts), /Ayesha/);
});
test("drafts question gives count", () => {
  assert.match(answerWithRules("anything to approve?", facts), /2 order/);
});
test("empty today", () => {
  assert.match(answerWithRules("what is due today", facts), /No orders/);
});
test("unknown question gives help", () => {
  assert.match(answerWithRules("hello", facts), /I can answer/);
});
test("summary hides phone and address", () => {
  const s = summariseOrder({ customer: { name: "A", phone: "0300" }, address: "x street",
    items: [{ name: "Vanilla", weightKg: 1 }], total: 3000, advancePaid: 1000, status: "confirmed" });
  assert.equal(s.balance, 2000);
  assert.equal(JSON.stringify(s).includes("0300"), false);
  assert.equal(JSON.stringify(s).includes("street"), false);
});
