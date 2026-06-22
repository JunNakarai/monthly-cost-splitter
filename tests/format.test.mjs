import assert from "node:assert/strict";
import test from "node:test";
import jiti from "./helpers/ts.mjs";

const {
  amountInputMatchesValue,
  parseAmountInput,
} = jiti("@/lib/format");

test("parseAmountInput accepts a plain amount", () => {
  assert.deepEqual(parseAmountInput("150"), {
    kind: "valid",
    value: 150,
  });
});

test("parseAmountInput evaluates arithmetic expressions", () => {
  assert.deepEqual(parseAmountInput("150+100"), {
    kind: "valid",
    value: 250,
  });
  assert.deepEqual(parseAmountInput("(1,000 + 500) / 3"), {
    kind: "valid",
    value: 500,
  });
});

test("parseAmountInput rejects incomplete or unsafe expressions", () => {
  assert.equal(parseAmountInput("150+").kind, "invalid");
  assert.equal(parseAmountInput("100 / 0").kind, "invalid");
  assert.equal(parseAmountInput("alert(1)").kind, "invalid");
});

test("parseAmountInput treats blank input as empty", () => {
  assert.deepEqual(parseAmountInput("  "), {
    kind: "empty",
    value: null,
  });
});

test("amountInputMatchesValue keeps an expression when its value matches", () => {
  assert.equal(amountInputMatchesValue("150+100", 250), true);
  assert.equal(amountInputMatchesValue("150+1", 151), true);
  assert.equal(amountInputMatchesValue("150+", 150), false);
  assert.equal(amountInputMatchesValue("", null), true);
});
