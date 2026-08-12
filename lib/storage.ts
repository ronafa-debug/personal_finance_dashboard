import type { Asset, Liability, Transaction } from "@/types/finance";
import {
  mockAssets,
  mockLiabilities,
  mockNetWorthHistory,
  mockTransactions,
} from "@/lib/mockData";

export interface NetWorthPoint {
  year: number;
  month: number;
  value: number;
}

export interface FinanceStore {
  transactions: Transaction[];
  assets: Asset[];
  liabilities: Liability[];
  netWorthHistory: NetWorthPoint[];
}

export const GUEST_COOKIE = "finance_guest";

const KEYS = {
  transactions: "guest_finance_transactions",
  assets: "guest_finance_assets",
  liabilities: "guest_finance_liabilities",
  netWorthHistory: "guest_finance_net_worth_history",
  seeded: "guest_finance_seeded_v1",
} as const;

function canUseStorage() {
  return typeof window !== "undefined" && typeof localStorage !== "undefined";
}

function readJson<T>(key: string, fallback: T): T {
  if (!canUseStorage()) return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  if (!canUseStorage()) return;
  localStorage.setItem(key, JSON.stringify(value));
}

function saveGuestStore(store: FinanceStore) {
  writeJson(KEYS.transactions, store.transactions);
  writeJson(KEYS.assets, store.assets);
  writeJson(KEYS.liabilities, store.liabilities);
  writeJson(KEYS.netWorthHistory, store.netWorthHistory);
}

/** 체험 모드: 최초 진입 시 Mock 예시 데이터를 넣고, 이후에는 로컬 값을 유지 */
export function loadGuestStore(): FinanceStore {
  if (!canUseStorage()) {
    return {
      transactions: mockTransactions,
      assets: mockAssets,
      liabilities: mockLiabilities,
      netWorthHistory: mockNetWorthHistory,
    };
  }

  const seeded = localStorage.getItem(KEYS.seeded);
  if (!seeded) {
    const initial: FinanceStore = {
      transactions: mockTransactions,
      assets: mockAssets,
      liabilities: mockLiabilities,
      netWorthHistory: mockNetWorthHistory,
    };
    saveGuestStore(initial);
    localStorage.setItem(KEYS.seeded, "1");
    return initial;
  }

  return {
    transactions: readJson<Transaction[]>(KEYS.transactions, []),
    assets: readJson<Asset[]>(KEYS.assets, []),
    liabilities: readJson<Liability[]>(KEYS.liabilities, []),
    netWorthHistory: readJson<NetWorthPoint[]>(KEYS.netWorthHistory, []),
  };
}

export function saveGuestTransactions(transactions: Transaction[]) {
  writeJson(KEYS.transactions, transactions);
}

export function saveGuestAssets(assets: Asset[]) {
  writeJson(KEYS.assets, assets);
}

export function saveGuestLiabilities(liabilities: Liability[]) {
  writeJson(KEYS.liabilities, liabilities);
}

export function saveGuestNetWorthHistory(history: NetWorthPoint[]) {
  writeJson(KEYS.netWorthHistory, history);
}

export function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function setGuestCookie(enabled: boolean) {
  if (typeof document === "undefined") return;
  if (enabled) {
    document.cookie = `${GUEST_COOKIE}=1; path=/; max-age=${60 * 60 * 24 * 30}; SameSite=Lax`;
  } else {
    document.cookie = `${GUEST_COOKIE}=; path=/; max-age=0; SameSite=Lax`;
  }
}

export function readGuestCookieClient() {
  if (typeof document === "undefined") return false;
  return document.cookie
    .split(";")
    .some((part) => part.trim().startsWith(`${GUEST_COOKIE}=1`));
}
