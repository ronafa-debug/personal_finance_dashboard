import type { Asset, AssetType, Liability, Transaction } from "@/types/finance";

const CASH_TYPES: AssetType[] = ["현금", "예금", "적금"];
const INVESTMENT_TYPES: AssetType[] = [
  "국내주식",
  "해외주식",
  "ETF",
  "채권",
];
const REAL_ESTATE_TYPES: AssetType[] = ["부동산"];
const OTHER_TYPES: AssetType[] = ["자동차", "기타"];

function sumByType(transactions: Transaction[], type: Transaction["type"]) {
  return transactions
    .filter((t) => t.type === type)
    .reduce((sum, t) => sum + t.amount, 0);
}

function isInMonth(date: string, year: number, month: number) {
  const [y, m] = date.split("-").map(Number);
  return y === year && m === month;
}

export function filterByMonth(
  transactions: Transaction[],
  year: number,
  month: number
): Transaction[] {
  return transactions.filter((t) => isInMonth(t.date, year, month));
}

/** 총수입 = 모든 수입의 합계 */
export function calcTotalIncome(transactions: Transaction[]): number {
  return sumByType(transactions, "income");
}

/** 총지출 = 생활비 등 실제 지출의 합계 (저축·투자 제외) */
export function calcTotalExpense(transactions: Transaction[]): number {
  return sumByType(transactions, "expense");
}

/** 총저축 = 저축 거래의 합계 */
export function calcTotalSaving(transactions: Transaction[]): number {
  return sumByType(transactions, "saving");
}

/** 총투자 = 투자 거래의 합계 (투자금액 기준) */
export function calcTotalInvestment(transactions: Transaction[]): number {
  return sumByType(transactions, "investment");
}

/** 총자산 = 보유 자산의 현재가치 합계 */
export function calcTotalAssets(assets: Asset[]): number {
  return assets.reduce((sum, a) => sum + a.value, 0);
}

/** 총부채 = 모든 부채 잔액의 합계 */
export function calcTotalLiabilities(liabilities: Liability[]): number {
  return liabilities.reduce((sum, l) => sum + l.balance, 0);
}

/** 순자산 = 총자산 - 총부채 */
export function calcNetWorth(assets: Asset[], liabilities: Liability[]): number {
  return calcTotalAssets(assets) - calcTotalLiabilities(liabilities);
}

/**
 * 저축+투자율 = (저축 + 투자) ÷ 수입 × 100
 * 수입이 0이면 0을 반환한다.
 */
export function calcSavingInvestmentRate(
  transactions: Transaction[]
): number {
  const income = calcTotalIncome(transactions);
  if (income <= 0) return 0;
  const saving = calcTotalSaving(transactions);
  const investment = calcTotalInvestment(transactions);
  return ((saving + investment) / income) * 100;
}

export interface MonthlySummaryResult {
  year: number;
  month: number;
  income: number;
  expense: number;
  saving: number;
  investment: number;
  savingInvestmentRate: number;
}

export function calcMonthlySummary(
  transactions: Transaction[],
  year: number,
  month: number
): MonthlySummaryResult {
  const monthly = filterByMonth(transactions, year, month);
  return {
    year,
    month,
    income: calcTotalIncome(monthly),
    expense: calcTotalExpense(monthly),
    saving: calcTotalSaving(monthly),
    investment: calcTotalInvestment(monthly),
    savingInvestmentRate: calcSavingInvestmentRate(monthly),
  };
}

export interface AssetBreakdown {
  cashAndDeposit: number;
  investment: number;
  realEstate: number;
  other: number;
  total: number;
}

export function calcAssetBreakdown(assets: Asset[]): AssetBreakdown {
  const cashAndDeposit = assets
    .filter((a) => CASH_TYPES.includes(a.type))
    .reduce((sum, a) => sum + a.value, 0);
  const investment = assets
    .filter((a) => INVESTMENT_TYPES.includes(a.type))
    .reduce((sum, a) => sum + a.value, 0);
  const realEstate = assets
    .filter((a) => REAL_ESTATE_TYPES.includes(a.type))
    .reduce((sum, a) => sum + a.value, 0);
  const other = assets
    .filter((a) => OTHER_TYPES.includes(a.type))
    .reduce((sum, a) => sum + a.value, 0);

  return {
    cashAndDeposit,
    investment,
    realEstate,
    other,
    total: cashAndDeposit + investment + realEstate + other,
  };
}

export interface ExpenseCategoryShare {
  category: string;
  amount: number;
  percentage: number;
}

/** 카테고리별 지출 금액 및 비중 */
export function calcExpenseByCategory(
  transactions: Transaction[]
): ExpenseCategoryShare[] {
  const expenses = transactions.filter((t) => t.type === "expense");
  const total = expenses.reduce((sum, t) => sum + t.amount, 0);
  const map = new Map<string, number>();

  for (const t of expenses) {
    map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
  }

  return [...map.entries()]
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: total > 0 ? (amount / total) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);
}

export interface MonthlyIncomeExpense {
  year: number;
  month: number;
  income: number;
  expense: number;
}

/** 최근 N개월 수입/지출 (현재 월 포함, 과거 방향) */
export function calcMonthlyIncomeExpenseSeries(
  transactions: Transaction[],
  year: number,
  month: number,
  months = 6
): MonthlyIncomeExpense[] {
  const result: MonthlyIncomeExpense[] = [];
  let y = year;
  let m = month;

  for (let i = 0; i < months; i++) {
    const monthly = filterByMonth(transactions, y, m);
    result.unshift({
      year: y,
      month: m,
      income: calcTotalIncome(monthly),
      expense: calcTotalExpense(monthly),
    });
    m -= 1;
    if (m < 1) {
      m = 12;
      y -= 1;
    }
  }

  return result;
}

export interface DashboardSummary {
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
  monthIncome: number;
  monthExpense: number;
}

export function calcDashboardSummary(
  transactions: Transaction[],
  assets: Asset[],
  liabilities: Liability[],
  year: number,
  month: number
): DashboardSummary {
  const monthly = calcMonthlySummary(transactions, year, month);
  const totalAssets = calcTotalAssets(assets);
  const totalLiabilities = calcTotalLiabilities(liabilities);

  return {
    totalAssets,
    totalLiabilities,
    netWorth: totalAssets - totalLiabilities,
    monthIncome: monthly.income,
    monthExpense: monthly.expense,
  };
}
