import type { Asset, Liability, Transaction } from "@/types/finance";
import {
  mockAssets,
  mockLiabilities,
  mockNetWorthHistory,
  mockTransactions,
} from "@/lib/mockData";

const KEYS = {
  transactions: "finance_transactions",
  assets: "finance_assets",
  liabilities: "finance_liabilities",
  netWorthHistory: "finance_net_worth_history",
  seeded: "finance_seeded_v1",
} as const;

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

/** 최초 방문 시 Mock Data로 시드. 이후에는 LocalStorage 값을 유지한다. */
export function loadFinanceStore(): FinanceStore {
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
    saveFinanceStore(initial);
    localStorage.setItem(KEYS.seeded, "1");
    return initial;
  }

  return {
    transactions: readJson<Transaction[]>(KEYS.transactions, mockTransactions),
    assets: readJson<Asset[]>(KEYS.assets, mockAssets),
    liabilities: readJson<Liability[]>(KEYS.liabilities, mockLiabilities),
    netWorthHistory: readJson<NetWorthPoint[]>(
      KEYS.netWorthHistory,
      mockNetWorthHistory
    ),
  };
}

export function saveFinanceStore(store: FinanceStore) {
  writeJson(KEYS.transactions, store.transactions);
  writeJson(KEYS.assets, store.assets);
  writeJson(KEYS.liabilities, store.liabilities);
  writeJson(KEYS.netWorthHistory, store.netWorthHistory);
}

export function saveTransactions(transactions: Transaction[]) {
  writeJson(KEYS.transactions, transactions);
}

export function saveAssets(assets: Asset[]) {
  writeJson(KEYS.assets, assets);
}

export function saveLiabilities(liabilities: Liability[]) {
  writeJson(KEYS.liabilities, liabilities);
}

export function saveNetWorthHistory(history: NetWorthPoint[]) {
  writeJson(KEYS.netWorthHistory, history);
}

export function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
