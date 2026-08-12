import type {
  Asset,
  Liability,
  PaymentMethod,
  Transaction,
  TransactionType,
} from "@/types/finance";

export function parseAmount(value: string | number): number | null {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }
  const cleaned = value.replace(/,/g, "").trim();
  if (!cleaned) return null;
  const num = Number(cleaned);
  if (!Number.isFinite(num)) return null;
  return num;
}

export function validatePositiveAmount(amount: number | null): string | null {
  if (amount === null) return "금액을 입력해주세요.";
  if (amount < 0) return "올바른 금액을 입력해주세요.";
  if (amount === 0) return "올바른 금액을 입력해주세요.";
  return null;
}

export interface TransactionInput {
  type: TransactionType;
  date: string;
  category: string;
  description: string;
  amount: string;
  paymentMethod?: PaymentMethod | "";
  currentValue?: string;
  memo?: string;
}

export function validateTransactionInput(
  input: TransactionInput
): string | null {
  if (!input.date || !input.category || !input.description.trim()) {
    return "필수 정보를 입력해주세요.";
  }

  const amount = parseAmount(input.amount);
  const amountError = validatePositiveAmount(amount);
  if (amountError) return amountError;

  if (input.type === "expense" && !input.paymentMethod) {
    return "필수 정보를 입력해주세요.";
  }

  if (input.type === "investment" && input.currentValue) {
    const current = parseAmount(input.currentValue);
    if (current === null || current < 0) {
      return "올바른 금액을 입력해주세요.";
    }
  }

  return null;
}

export function toTransactionPayload(
  input: TransactionInput
): Omit<Transaction, "id"> {
  const amount = parseAmount(input.amount) ?? 0;
  const currentValue =
    input.type === "investment" && input.currentValue
      ? (parseAmount(input.currentValue) ?? undefined)
      : undefined;

  return {
    type: input.type,
    date: input.date,
    category: input.category,
    description: input.description.trim(),
    amount,
    paymentMethod:
      input.type === "expense"
        ? (input.paymentMethod as PaymentMethod)
        : undefined,
    currentValue,
    memo: input.memo?.trim() || undefined,
  };
}

export interface AssetInput {
  name: string;
  type: Asset["type"];
  value: string;
  memo?: string;
}

export function validateAssetInput(input: AssetInput): string | null {
  if (!input.name.trim() || !input.type) {
    return "필수 정보를 입력해주세요.";
  }
  return validatePositiveAmount(parseAmount(input.value));
}

export function toAssetPayload(input: AssetInput): Omit<Asset, "id"> {
  return {
    name: input.name.trim(),
    type: input.type,
    value: parseAmount(input.value) ?? 0,
    memo: input.memo?.trim() || undefined,
  };
}

export interface LiabilityInput {
  name: string;
  type: Liability["type"];
  balance: string;
  memo?: string;
}

export function validateLiabilityInput(input: LiabilityInput): string | null {
  if (!input.name.trim() || !input.type) {
    return "필수 정보를 입력해주세요.";
  }
  const balance = parseAmount(input.balance);
  if (balance === null) return "금액을 입력해주세요.";
  if (balance < 0) return "올바른 금액을 입력해주세요.";
  return null;
}

export function toLiabilityPayload(
  input: LiabilityInput
): Omit<Liability, "id"> {
  return {
    name: input.name.trim(),
    type: input.type,
    balance: parseAmount(input.balance) ?? 0,
    memo: input.memo?.trim() || undefined,
  };
}

export function todayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
