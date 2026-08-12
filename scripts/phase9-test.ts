import assert from "node:assert/strict";
import {
  calcDashboardSummary,
  calcMonthlySummary,
  calcNetWorth,
  calcSavingInvestmentRate,
  calcTotalAssets,
  calcTotalExpense,
  calcTotalIncome,
  calcTotalInvestment,
  calcTotalLiabilities,
  calcTotalSaving,
} from "../lib/calculations";
import {
  parseAmount,
  validateAssetInput,
  validateLiabilityInput,
  validatePositiveAmount,
  validateTransactionInput,
} from "../lib/validators";
import type { Asset, Liability, Transaction } from "../types/finance";

assert.equal(validatePositiveAmount(null), "금액을 입력해주세요.");
assert.equal(validatePositiveAmount(-1), "올바른 금액을 입력해주세요.");
assert.equal(validatePositiveAmount(0), "올바른 금액을 입력해주세요.");
assert.equal(validatePositiveAmount(1000), null);
assert.equal(parseAmount("1,200,000"), 1200000);

assert.equal(
  validateTransactionInput({
    type: "expense",
    date: "",
    category: "식비",
    description: "테스트",
    amount: "1000",
    paymentMethod: "현금",
  }),
  "필수 정보를 입력해주세요."
);

assert.equal(
  validateAssetInput({ name: "", type: "현금", value: "1000" }),
  "필수 정보를 입력해주세요."
);

assert.equal(
  validateLiabilityInput({ name: "대출", type: "신용대출", balance: "-1" }),
  "올바른 금액을 입력해주세요."
);

const transactions: Transaction[] = [
  {
    id: "1",
    type: "income",
    date: "2026-08-05",
    category: "급여",
    description: "급여",
    amount: 5000000,
  },
  {
    id: "2",
    type: "expense",
    date: "2026-08-06",
    category: "식비",
    description: "생활비",
    amount: 2500000,
    paymentMethod: "신용카드",
  },
  {
    id: "3",
    type: "saving",
    date: "2026-08-07",
    category: "적금",
    description: "적금",
    amount: 500000,
  },
  {
    id: "4",
    type: "investment",
    date: "2026-08-08",
    category: "ETF",
    description: "ETF",
    amount: 1000000,
    currentValue: 1050000,
  },
];

const assets: Asset[] = [
  { id: "a1", name: "예금", type: "예금", value: 10000000 },
  { id: "a2", name: "주식", type: "국내주식", value: 5000000 },
];

const liabilities: Liability[] = [
  { id: "l1", name: "대출", type: "신용대출", balance: 3000000 },
];

assert.equal(calcTotalIncome(transactions), 5000000);
assert.equal(calcTotalExpense(transactions), 2500000);
assert.equal(calcTotalSaving(transactions), 500000);
assert.equal(calcTotalInvestment(transactions), 1000000);
assert.equal(calcTotalAssets(assets), 15000000);
assert.equal(calcTotalLiabilities(liabilities), 3000000);
assert.equal(calcNetWorth(assets, liabilities), 12000000);
assert.ok(Math.abs(calcSavingInvestmentRate(transactions) - 30) < 0.01);

const monthly = calcMonthlySummary(transactions, 2026, 8);
assert.equal(monthly.income, 5000000);
assert.equal(monthly.expense, 2500000);

const afterDelete = transactions.filter((t) => t.id !== "2");
assert.equal(calcTotalExpense(afterDelete), 0);
const summary = calcDashboardSummary(afterDelete, assets, liabilities, 2026, 8);
assert.equal(summary.monthExpense, 0);
assert.equal(summary.netWorth, 12000000);

const moreAssets = [
  ...assets,
  { id: "a3", name: "현금", type: "현금" as const, value: 2000000 },
];
const moreLiabilities = [
  ...liabilities,
  { id: "l2", name: "카드", type: "카드미결제" as const, balance: 500000 },
];
assert.equal(calcNetWorth(moreAssets, moreLiabilities), 13500000);

console.log("Phase 9 logic tests: ALL PASSED");
