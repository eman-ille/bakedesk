import test from "node:test";
import assert from "node:assert";
import { findDue, messageText } from "./reminders.js";

const now = new Date("2026-12-14T10:00:00Z");
const base = { _id: "1", customer: { name: "Ali" }, total: 5000, advancePaid: 0 };

test("unpaid confirmed order needs a 50% advance", () => {
  const due = findDue([{ ...base, status: "confirmed" }], now);
  assert.equal(due.length, 1);
  assert.equal(due[0].type, "advance_due");
  assert.equal(due[0].amount, 2500);
});

test("confirmed order with an advance needs nothing", () => {
  assert.equal(findDue([{ ...base, status: "confirmed", advancePaid: 2500 }], now).length, 0);
});

test("ready order asks for the remaining balance", () => {
  const due = findDue([{ ...base, status: "ready", advancePaid: 2000 }], now);
  assert.equal(due[0].type, "balance_due");
  assert.equal(due[0].amount, 3000);
});

test("fully paid ready order needs nothing", () => {
  assert.equal(findDue([{ ...base, status: "ready", advancePaid: 5000 }], now).length, 0);
});

test("recent reminder is skipped, old one is not", () => {
  const recent = new Date("2026-12-14T00:00:00Z");
  const old = new Date("2026-12-12T10:00:00Z");
  assert.equal(findDue([{ ...base, status: "confirmed", lastReminderAt: recent }], now).length, 0);
  assert.equal(findDue([{ ...base, status: "confirmed", lastReminderAt: old }], now).length, 1);
});

test("stopped reminders and drafts are ignored", () => {
  assert.equal(findDue([{ ...base, status: "confirmed", remindersStopped: true }], now).length, 0);
  assert.equal(findDue([{ ...base, status: "draft" }], now).length, 0);
});

test("message text has the right name and amount", () => {
  assert.match(messageText("advance_due", "Ali", 2500), /Ali.*Rs 2,500/);
});
