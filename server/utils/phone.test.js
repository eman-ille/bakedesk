import test from "node:test";
import assert from "node:assert/strict";
import { cleanPkMobile } from "./phone.js";

test("accepts usual Pakistani mobile formats", () => {
  for (const n of ["03001234567", "0300 1234567", "0300-1234567", "+92 300 1234567",
    "+923001234567", "923001234567", "3001234567", "0092 300 1234567", "(0300) 123 4567"]) {
    assert.equal(cleanPkMobile(n), "923001234567", n);
  }
});

test("rejects junk", () => {
  for (const n of ["", "   ", "12 34", "1234", "abc", "0300 12345", "0300123456789",
    "02112345678", "03001234567x", "+1 202 555 0143", "923001234", null, undefined]) {
    assert.equal(cleanPkMobile(n), null, String(n));
  }
});
