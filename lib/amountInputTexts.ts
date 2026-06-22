import { amountInputMatchesValue, formatNumberInput } from "@/lib/format";
import type { RecordInput } from "@/types";

export const amountFieldKeys = [
  "electricity",
  "internet",
  "dailyGoods",
  "subscriptions",
  "water",
  "eneFarm",
  "fixedAssetAnnual",
] as const;

export type AmountFieldKey = (typeof amountFieldKeys)[number];
export type AmountInputTexts = Record<AmountFieldKey, string>;

export function createAmountInputTexts(input: RecordInput): AmountInputTexts {
  return Object.fromEntries(
    amountFieldKeys.map((key) => [key, formatNumberInput(input[key])]),
  ) as AmountInputTexts;
}

export function mergeAmountInputTexts(
  input: RecordInput,
  previousTexts: AmountInputTexts,
): AmountInputTexts {
  return Object.fromEntries(
    amountFieldKeys.map((key) => [
      key,
      amountInputMatchesValue(previousTexts[key], input[key])
        ? previousTexts[key]
        : formatNumberInput(input[key]),
    ]),
  ) as AmountInputTexts;
}
