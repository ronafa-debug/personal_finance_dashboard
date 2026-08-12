import type { Asset, Liability, Transaction } from "@/types/finance";
import {
  calcAssetBreakdown,
  calcExpenseByCategory,
  calcMonthlySummary,
  calcNetWorth,
  calcTotalLiabilities,
  filterByMonth,
} from "@/lib/calculations";
import { formatWon, formatYearMonth } from "@/lib/format";
import { todayDateString } from "@/lib/validators";
import { actionSchemaPrompt } from "@/lib/gemini/chatActions";

export type ChatMode = "general" | "expense_analysis";

export interface ChatTransactionRef {
  id: string;
  type: Transaction["type"];
  date: string;
  category: string;
  description: string;
  amount: number;
  paymentMethod?: string;
}

export interface FinanceChatContext {
  year: number;
  month: number;
  today: string;
  isGuest?: boolean;
  monthly: {
    income: number;
    expense: number;
    saving: number;
    investment: number;
    savingInvestmentRate: number;
  };
  expenseCategories: { category: string; amount: number; percentage: number }[];
  recentExpenses: {
    date: string;
    category: string;
    description: string;
    amount: number;
  }[];
  /** 수정·삭제 대상 식별용 (선택 월 + 최근 전체) */
  transactions: ChatTransactionRef[];
  assets: {
    total: number;
    breakdown: {
      cashAndDeposit: number;
      investment: number;
      realEstate: number;
      other: number;
    };
    netWorth: number;
    totalLiabilities: number;
  };
}

function toRef(t: Transaction): ChatTransactionRef {
  return {
    id: t.id,
    type: t.type,
    date: t.date,
    category: t.category,
    description: t.description,
    amount: t.amount,
    paymentMethod: t.paymentMethod,
  };
}

export function buildFinanceChatContext(
  transactions: Transaction[],
  assets: Asset[],
  liabilities: Liability[],
  year: number,
  month: number,
  isGuest = false
): FinanceChatContext {
  const monthlyTx = filterByMonth(transactions, year, month);
  const monthly = calcMonthlySummary(transactions, year, month);
  const expenseCategories = calcExpenseByCategory(monthlyTx);
  const breakdown = calcAssetBreakdown(assets);
  const totalLiabilities = calcTotalLiabilities(liabilities);

  const recentExpenses = monthlyTx
    .filter((t) => t.type === "expense")
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 15)
    .map((t) => ({
      date: t.date,
      category: t.category,
      description: t.description,
      amount: t.amount,
    }));

  const monthRefs = [...monthlyTx]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 40)
    .map(toRef);

  const monthIds = new Set(monthRefs.map((t) => t.id));
  const extraRecent = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((t) => !monthIds.has(t.id))
    .slice(0, 15)
    .map(toRef);

  return {
    year,
    month,
    today: todayDateString(),
    isGuest,
    monthly: {
      income: monthly.income,
      expense: monthly.expense,
      saving: monthly.saving,
      investment: monthly.investment,
      savingInvestmentRate: monthly.savingInvestmentRate,
    },
    expenseCategories: expenseCategories.map((c) => ({
      category: c.category,
      amount: c.amount,
      percentage: Number(c.percentage.toFixed(1)),
    })),
    recentExpenses,
    transactions: [...monthRefs, ...extraRecent],
    assets: {
      total: breakdown.total,
      breakdown: {
        cashAndDeposit: breakdown.cashAndDeposit,
        investment: breakdown.investment,
        realEstate: breakdown.realEstate,
        other: breakdown.other,
      },
      netWorth: calcNetWorth(assets, liabilities),
      totalLiabilities,
    },
  };
}

export function formatFinanceContextForPrompt(ctx: FinanceChatContext): string {
  const monthLabel = formatYearMonth(ctx.year, ctx.month);
  const categories =
    ctx.expenseCategories.length === 0
      ? "- (해당 월 지출 없음)"
      : ctx.expenseCategories
          .map(
            (c) =>
              `- ${c.category}: ${formatWon(c.amount)} (${c.percentage}%)`
          )
          .join("\n");

  const expenses =
    ctx.recentExpenses.length === 0
      ? "- (없음)"
      : ctx.recentExpenses
          .map(
            (e) =>
              `- ${e.date} | ${e.category} | ${e.description} | ${formatWon(e.amount)}`
          )
          .join("\n");

  const txList =
    ctx.transactions.length === 0
      ? "- (기록 없음)"
      : ctx.transactions
          .map(
            (t) =>
              `- id=${t.id} | ${t.type} | ${t.date} | ${t.category} | ${t.description} | ${formatWon(t.amount)}${
                t.paymentMethod ? ` | ${t.paymentMethod}` : ""
              }`
          )
          .join("\n");

  return `
[사용자 재무 요약 — ${monthLabel}]
오늘 날짜: ${ctx.today}
대시보드 선택 연월: ${ctx.year}-${String(ctx.month).padStart(2, "0")}
모드: ${ctx.isGuest ? "체험(게스트)" : "로그인 계정"}

월간 요약
- 수입: ${formatWon(ctx.monthly.income)}
- 지출(생활비): ${formatWon(ctx.monthly.expense)}
- 저축: ${formatWon(ctx.monthly.saving)}
- 투자: ${formatWon(ctx.monthly.investment)}
- 저축+투자율: ${ctx.monthly.savingInvestmentRate.toFixed(1)}%

카테고리별 지출
${categories}

최근 지출 내역 (최대 15건)
${expenses}

[거래 목록 — 수정·삭제 시 id 사용]
${txList}

자산/부채
- 총자산: ${formatWon(ctx.assets.total)}
- 현금·예금: ${formatWon(ctx.assets.breakdown.cashAndDeposit)}
- 투자자산: ${formatWon(ctx.assets.breakdown.investment)}
- 부동산: ${formatWon(ctx.assets.breakdown.realEstate)}
- 기타: ${formatWon(ctx.assets.breakdown.other)}
- 총부채: ${formatWon(ctx.assets.totalLiabilities)}
- 순자산: ${formatWon(ctx.assets.netWorth)}
`.trim();
}

export function getSystemPrompt(mode: ChatMode): string {
  const common = `
당신은 Personal Finance Dashboard의 한국어 재무 코치입니다.
- 저축·투자는 생활 지출과 구분해서 설명하세요.
- 금액을 언급할 때는 원화 기준, 구체적이고 실행 가능한 조언을 주세요.
- 제공된 사용자 데이터에 없는 사실을 지어내지 마세요.
- 의료·법률·투자 수익을 보장하는 조언은 하지 마세요.
- reply는 간결한 문단과 불릿을 사용하세요.
- 사용자가 가계부 기록 추가·수정·삭제를 요청하면 actions에 반영하세요.

${actionSchemaPrompt()}
`.trim();

  if (mode === "expense_analysis") {
    return `${common}

현재 모드는 [지출 분석]입니다.
카테고리 비중, 과다 지출 가능 영역, 절약 아이디어, 다음 달 예산을 중심으로 분석하세요.
데이터가 거의 없으면 기록을 더 남기도록 안내하세요.
분석 중에도 기록 추가·수정·삭제 요청이 오면 actions를 채우세요.`;
  }

  return `${common}

현재 모드는 [일반 상담]입니다.
가계부·저축·투자·예산 질문에 답하고, 기록 CRUD 요청은 actions로 처리하세요.`;
}
