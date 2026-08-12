import type { PaymentMethod, Transaction, TransactionType } from "@/types/finance";
import { todayDateString } from "@/lib/validators";

export const TRANSACTION_CATEGORIES: Record<TransactionType, string[]> = {
  income: ["급여", "사업소득", "부수입", "기타수입"],
  expense: ["식비", "주거", "교통", "교육", "쇼핑", "통신", "보험", "의료", "기타"],
  saving: ["예금", "적금", "CMA", "기타"],
  investment: ["국내주식", "해외주식", "ETF", "채권", "기타"],
};

export const PAYMENT_METHODS: PaymentMethod[] = [
  "신용카드",
  "체크카드",
  "현금",
  "계좌이체",
  "기타",
];

export type ChatCreateAction = {
  op: "create";
  type: TransactionType;
  date: string;
  category: string;
  description: string;
  amount: number;
  paymentMethod?: PaymentMethod;
  currentValue?: number;
  memo?: string;
};

export type ChatUpdateAction = {
  op: "update";
  id: string;
  patch: {
    type?: TransactionType;
    date?: string;
    category?: string;
    description?: string;
    amount?: number;
    paymentMethod?: PaymentMethod;
    currentValue?: number | null;
    memo?: string | null;
  };
};

export type ChatDeleteAction = {
  op: "delete";
  id: string;
};

export type ChatAction = ChatCreateAction | ChatUpdateAction | ChatDeleteAction;

export interface ChatModelResponse {
  reply: string;
  actions: ChatAction[];
}

const TYPES: TransactionType[] = ["income", "expense", "saving", "investment"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const n = Number(value.replace(/,/g, "").replace(/원/g, "").trim());
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

function asString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const t = value.trim();
  return t ? t : null;
}

function normalizeDate(value: unknown, fallback: string): string | null {
  const raw = asString(value);
  if (!raw) return fallback;
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  return null;
}

function pickCategory(type: TransactionType, category: string | null): string {
  const list = TRANSACTION_CATEGORIES[type];
  if (category && list.includes(category)) return category;
  return list[list.length - 1];
}

function pickPaymentMethod(value: unknown): PaymentMethod {
  const raw = asString(value);
  if (raw && (PAYMENT_METHODS as string[]).includes(raw)) {
    return raw as PaymentMethod;
  }
  return "기타";
}

function parseCreate(raw: Record<string, unknown>, fallbackDate: string): ChatCreateAction | null {
  const type = asString(raw.type) as TransactionType | null;
  if (!type || !TYPES.includes(type)) return null;

  const amount = asNumber(raw.amount);
  if (amount === null || amount <= 0) return null;

  const date = normalizeDate(raw.date, fallbackDate);
  if (!date) return null;

  const description =
    asString(raw.description) ||
    (type === "income"
      ? "수입"
      : type === "expense"
        ? "지출"
        : type === "saving"
          ? "저축"
          : "투자");

  const category = pickCategory(type, asString(raw.category));
  const memo = asString(raw.memo) || undefined;
  const currentValue = asNumber(raw.currentValue);

  const action: ChatCreateAction = {
    op: "create",
    type,
    date,
    category,
    description,
    amount,
    memo,
  };

  if (type === "expense") {
    action.paymentMethod = pickPaymentMethod(raw.paymentMethod);
  }
  if (type === "investment" && currentValue !== null && currentValue >= 0) {
    action.currentValue = currentValue;
  }

  return action;
}

function parseUpdate(raw: Record<string, unknown>): ChatUpdateAction | null {
  const id = asString(raw.id);
  if (!id) return null;

  const patchRaw = isRecord(raw.patch) ? raw.patch : raw;
  const patch: ChatUpdateAction["patch"] = {};

  const type = asString(patchRaw.type) as TransactionType | null;
  if (type && TYPES.includes(type)) patch.type = type;

  const date = asString(patchRaw.date);
  if (date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
    patch.date = date;
  }

  const category = asString(patchRaw.category);
  if (category) patch.category = category;

  const description = asString(patchRaw.description);
  if (description) patch.description = description;

  const amount = asNumber(patchRaw.amount);
  if (amount !== null) {
    if (amount <= 0) return null;
    patch.amount = amount;
  }

  if (patchRaw.paymentMethod !== undefined) {
    patch.paymentMethod = pickPaymentMethod(patchRaw.paymentMethod);
  }

  if (patchRaw.currentValue === null) {
    patch.currentValue = null;
  } else {
    const currentValue = asNumber(patchRaw.currentValue);
    if (currentValue !== null) {
      if (currentValue < 0) return null;
      patch.currentValue = currentValue;
    }
  }

  if (patchRaw.memo === null) {
    patch.memo = null;
  } else {
    const memo = asString(patchRaw.memo);
    if (memo) patch.memo = memo;
  }

  if (Object.keys(patch).length === 0) return null;
  return { op: "update", id, patch };
}

function parseDelete(raw: Record<string, unknown>): ChatDeleteAction | null {
  const id = asString(raw.id);
  if (!id) return null;
  return { op: "delete", id };
}

function parseAction(raw: unknown, fallbackDate: string): ChatAction | null {
  if (!isRecord(raw)) return null;
  const op = asString(raw.op);
  if (op === "create" || op === "add") return parseCreate(raw, fallbackDate);
  if (op === "update" || op === "edit") return parseUpdate(raw);
  if (op === "delete" || op === "remove") return parseDelete(raw);
  return null;
}

/** Gemini JSON / fence 응답을 reply + actions로 파싱 */
export function parseChatModelResponse(
  text: string,
  fallbackDate = todayDateString()
): ChatModelResponse {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    // JSON이 아니면 전체를 일반 답변으로 취급
    return { reply: text.trim() || "응답이 비어 있습니다.", actions: [] };
  }

  if (!isRecord(parsed)) {
    return { reply: text.trim(), actions: [] };
  }

  const reply =
    asString(parsed.reply) ||
    asString(parsed.message) ||
    asString(parsed.text) ||
    "요청을 처리했습니다.";

  const actionsRaw = Array.isArray(parsed.actions) ? parsed.actions : [];
  const actions = actionsRaw
    .map((item) => parseAction(item, fallbackDate))
    .filter((a): a is ChatAction => a !== null)
    .slice(0, 5);

  return { reply, actions };
}

export function createToPayload(
  action: ChatCreateAction
): Omit<Transaction, "id"> {
  return {
    type: action.type,
    date: action.date,
    category: action.category,
    description: action.description,
    amount: action.amount,
    paymentMethod: action.type === "expense" ? action.paymentMethod : undefined,
    currentValue:
      action.type === "investment" ? action.currentValue : undefined,
    memo: action.memo,
  };
}

export function applyUpdatePatch(
  existing: Transaction,
  patch: ChatUpdateAction["patch"]
): Omit<Transaction, "id"> {
  const type = patch.type ?? existing.type;
  const category =
    patch.category && TRANSACTION_CATEGORIES[type].includes(patch.category)
      ? patch.category
      : patch.category
        ? pickCategory(type, patch.category)
        : existing.type === type
          ? existing.category
          : pickCategory(type, null);

  const next: Omit<Transaction, "id"> = {
    type,
    date: patch.date ?? existing.date,
    category,
    description: patch.description ?? existing.description,
    amount: patch.amount ?? existing.amount,
    memo:
      patch.memo === null
        ? undefined
        : patch.memo !== undefined
          ? patch.memo
          : existing.memo,
  };

  if (type === "expense") {
    next.paymentMethod =
      patch.paymentMethod ?? existing.paymentMethod ?? "기타";
  }

  if (type === "investment") {
    if (patch.currentValue === null) {
      next.currentValue = undefined;
    } else if (patch.currentValue !== undefined) {
      next.currentValue = patch.currentValue;
    } else {
      next.currentValue = existing.currentValue;
    }
  }

  return next;
}

export function summarizeAction(action: ChatAction): string {
  if (action.op === "create") {
    const label =
      action.type === "income"
        ? "수입"
        : action.type === "expense"
          ? "지출"
          : action.type === "saving"
            ? "저축"
            : "투자";
    return `추가: ${label} ${action.amount.toLocaleString("ko-KR")}원 (${action.description})`;
  }
  if (action.op === "update") {
    return `수정: 거래 ${action.id.slice(0, 8)}…`;
  }
  return `삭제: 거래 ${action.id.slice(0, 8)}…`;
}

export function actionSchemaPrompt(): string {
  return `
반드시 아래 JSON만 출력하세요. 설명 문장이나 코드펜스는 넣지 마세요.
{
  "reply": "사용자에게 보여줄 한국어 안내 (무엇을 할지/했는지, 부족한 정보가 있으면 질문)",
  "actions": []
}

actions 항목 (최대 5개). 상담만 하면 빈 배열 []:
- 추가: { "op":"create", "type":"income|expense|saving|investment", "amount":숫자, "category":"허용 카테고리", "description":"내용", "date":"YYYY-MM-DD", "paymentMethod":"지출만", "currentValue":숫자(투자 선택), "memo":"선택" }
- 수정: { "op":"update", "id":"거래ID", "patch":{ 바꿀 필드만 } }
- 삭제: { "op":"delete", "id":"거래ID" }

규칙:
- 수입/지출/저축/투자 기록·수정·삭제 요청이면 actions에 넣으세요. 이미 반영된 것처럼 거짓말하지 말고, reply에는 예정/요청 요약을 쓰세요.
- id는 [거래 목록]에 있는 값만 사용. 대상이 불명확하면 actions=[] 로 두고 reply에서 목록을 물어보세요.
- 금액은 원 단위 숫자. "30만원" → 300000.
- 날짜 미지정 시 오늘 날짜를 쓰세요. 대시보드 선택 월과 맞추세요.
- 카테고리 미지정 시 유형별 기본값: 수입=기타수입, 지출=기타, 저축=기타, 투자=기타.
- 지출 create에는 paymentMethod 필수(모르면 "기타").
- 저축·투자는 생활 지출(expense)로 넣지 마세요.
- 자산/부채 CRUD는 지원하지 않습니다. 거래(수입·지출·저축·투자)만 가능하다고 안내하세요.

허용 카테고리:
- income: ${TRANSACTION_CATEGORIES.income.join(", ")}
- expense: ${TRANSACTION_CATEGORIES.expense.join(", ")}
- saving: ${TRANSACTION_CATEGORIES.saving.join(", ")}
- investment: ${TRANSACTION_CATEGORIES.investment.join(", ")}
결제수단: ${PAYMENT_METHODS.join(", ")}
`.trim();
}
