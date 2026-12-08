
import test from "node:test";
import assert from "node:assert";
import { calculatePrice } from "./price.js";

test("2 kg cake", () => {
  assert.equal(calculatePrice(2500, 2), 5000);
});

test("with extras", () => {
  assert.equal(calculatePrice(2500, 1.5, 300), 4050);
});

test("zero weight fails", () => {
  assert.throws(() => calculatePrice(2500, 0));
});

test("1 kg cake", () => {
  assert.equal(calculatePrice(2500, 1), 2500);
});

test("negative weight fails", () => {
  assert.throws(() => calculatePrice(2500, -2));
});
