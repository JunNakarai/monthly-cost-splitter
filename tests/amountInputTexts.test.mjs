import assert from "node:assert/strict";
import test from "node:test";
import jiti from "./helpers/ts.mjs";

const {
  createAmountInputTexts,
  mergeAmountInputTexts,
} = jiti("@/lib/amountInputTexts");

function input(overrides = {}) {
  return {
    month: "2026-06",
    electricity: null,
    gas: null,
    internet: null,
    dailyGoods: null,
    subscriptions: null,
    water: null,
    eneFarm: null,
    fixedAssetAnnual: null,
    utilityShare: 0.5,
    waterShare: 0.5,
    waterSplitMonths: 2,
    eneFarmShare: 0.5,
    eneFarmSplitMonths: 2,
    fixedAssetShare: 1 / 3,
    note: "",
    ...overrides,
  };
}

test("createAmountInputTexts formats stored amounts for display", () => {
  assert.deepEqual(createAmountInputTexts(input({ dailyGoods: 250 })), {
    electricity: "",
    internet: "",
    dailyGoods: "250",
    subscriptions: "",
    water: "",
    eneFarm: "",
    fixedAssetAnnual: "",
  });
});

test("mergeAmountInputTexts preserves an editing formula after autosave", () => {
  const previousTexts = createAmountInputTexts(input());
  previousTexts.dailyGoods = "150+1";

  assert.equal(
    mergeAmountInputTexts(input({ dailyGoods: 151 }), previousTexts).dailyGoods,
    "150+1",
  );
});

test("mergeAmountInputTexts replaces stale formulas when stored value differs", () => {
  const previousTexts = createAmountInputTexts(input());
  previousTexts.dailyGoods = "150+1";

  assert.equal(
    mergeAmountInputTexts(input({ dailyGoods: 250 }), previousTexts).dailyGoods,
    "250",
  );
});
