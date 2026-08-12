"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Asset, Liability, Transaction } from "@/types/finance";
import { calcNetWorth } from "@/lib/calculations";
import { mockCurrentMonth } from "@/lib/mockData";
import {
  createId,
  loadFinanceStore,
  saveAssets,
  saveLiabilities,
  saveNetWorthHistory,
  saveTransactions,
  type NetWorthPoint,
} from "@/lib/storage";

interface FinanceContextValue {
  ready: boolean;
  transactions: Transaction[];
  assets: Asset[];
  liabilities: Liability[];
  netWorthHistory: NetWorthPoint[];
  selectedYear: number;
  selectedMonth: number;
  setSelectedMonth: (year: number, month: number) => void;
  shiftMonth: (delta: number) => void;
  addTransaction: (data: Omit<Transaction, "id">) => void;
  updateTransaction: (id: string, data: Omit<Transaction, "id">) => void;
  deleteTransaction: (id: string) => void;
  addAsset: (data: Omit<Asset, "id">) => void;
  updateAsset: (id: string, data: Omit<Asset, "id">) => void;
  deleteAsset: (id: string) => void;
  addLiability: (data: Omit<Liability, "id">) => void;
  updateLiability: (id: string, data: Omit<Liability, "id">) => void;
  deleteLiability: (id: string) => void;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

function upsertNetWorthHistory(
  history: NetWorthPoint[],
  year: number,
  month: number,
  value: number
): NetWorthPoint[] {
  const next = [...history];
  const idx = next.findIndex((h) => h.year === year && h.month === month);
  if (idx >= 0) {
    next[idx] = { year, month, value };
  } else {
    next.push({ year, month, value });
  }
  return next.sort((a, b) =>
    a.year === b.year ? a.month - b.month : a.year - b.year
  );
}

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [liabilities, setLiabilities] = useState<Liability[]>([]);
  const [netWorthHistory, setNetWorthHistory] = useState<NetWorthPoint[]>([]);
  const [selectedYear, setSelectedYear] = useState(mockCurrentMonth.year);
  const [selectedMonth, setSelectedMonthState] = useState(mockCurrentMonth.month);

  useEffect(() => {
    const store = loadFinanceStore();
    setTransactions(store.transactions);
    setAssets(store.assets);
    setLiabilities(store.liabilities);
    setNetWorthHistory(store.netWorthHistory);
    setReady(true);
  }, []);

  const syncNetWorth = useCallback(
    (nextAssets: Asset[], nextLiabilities: Liability[]) => {
      const now = new Date();
      const year = now.getFullYear();
      const month = now.getMonth() + 1;
      const value = calcNetWorth(nextAssets, nextLiabilities);
      setNetWorthHistory((prev) => {
        const next = upsertNetWorthHistory(prev, year, month, value);
        saveNetWorthHistory(next);
        return next;
      });
    },
    []
  );

  const setSelectedMonth = useCallback((year: number, month: number) => {
    setSelectedYear(year);
    setSelectedMonthState(month);
  }, []);

  const shiftMonth = useCallback(
    (delta: number) => {
      let y = selectedYear;
      let m = selectedMonth + delta;
      while (m < 1) {
        m += 12;
        y -= 1;
      }
      while (m > 12) {
        m -= 12;
        y += 1;
      }
      setSelectedYear(y);
      setSelectedMonthState(m);
    },
    [selectedYear, selectedMonth]
  );

  const addTransaction = useCallback((data: Omit<Transaction, "id">) => {
    setTransactions((prev) => {
      const next = [{ ...data, id: createId("tx") }, ...prev];
      saveTransactions(next);
      return next;
    });
  }, []);

  const updateTransaction = useCallback(
    (id: string, data: Omit<Transaction, "id">) => {
      setTransactions((prev) => {
        const next = prev.map((t) => (t.id === id ? { ...data, id } : t));
        saveTransactions(next);
        return next;
      });
    },
    []
  );

  const deleteTransaction = useCallback((id: string) => {
    setTransactions((prev) => {
      const next = prev.filter((t) => t.id !== id);
      saveTransactions(next);
      return next;
    });
  }, []);

  const addAsset = useCallback(
    (data: Omit<Asset, "id">) => {
      setAssets((prev) => {
        const next = [...prev, { ...data, id: createId("asset") }];
        saveAssets(next);
        syncNetWorth(next, liabilities);
        return next;
      });
    },
    [liabilities, syncNetWorth]
  );

  const updateAsset = useCallback(
    (id: string, data: Omit<Asset, "id">) => {
      setAssets((prev) => {
        const next = prev.map((a) => (a.id === id ? { ...data, id } : a));
        saveAssets(next);
        syncNetWorth(next, liabilities);
        return next;
      });
    },
    [liabilities, syncNetWorth]
  );

  const deleteAsset = useCallback(
    (id: string) => {
      setAssets((prev) => {
        const next = prev.filter((a) => a.id !== id);
        saveAssets(next);
        syncNetWorth(next, liabilities);
        return next;
      });
    },
    [liabilities, syncNetWorth]
  );

  const addLiability = useCallback(
    (data: Omit<Liability, "id">) => {
      setLiabilities((prev) => {
        const next = [...prev, { ...data, id: createId("liability") }];
        saveLiabilities(next);
        syncNetWorth(assets, next);
        return next;
      });
    },
    [assets, syncNetWorth]
  );

  const updateLiability = useCallback(
    (id: string, data: Omit<Liability, "id">) => {
      setLiabilities((prev) => {
        const next = prev.map((l) => (l.id === id ? { ...data, id } : l));
        saveLiabilities(next);
        syncNetWorth(assets, next);
        return next;
      });
    },
    [assets, syncNetWorth]
  );

  const deleteLiability = useCallback(
    (id: string) => {
      setLiabilities((prev) => {
        const next = prev.filter((l) => l.id !== id);
        saveLiabilities(next);
        syncNetWorth(assets, next);
        return next;
      });
    },
    [assets, syncNetWorth]
  );

  const value = useMemo(
    () => ({
      ready,
      transactions,
      assets,
      liabilities,
      netWorthHistory,
      selectedYear,
      selectedMonth,
      setSelectedMonth,
      shiftMonth,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addAsset,
      updateAsset,
      deleteAsset,
      addLiability,
      updateLiability,
      deleteLiability,
    }),
    [
      ready,
      transactions,
      assets,
      liabilities,
      netWorthHistory,
      selectedYear,
      selectedMonth,
      setSelectedMonth,
      shiftMonth,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addAsset,
      updateAsset,
      deleteAsset,
      addLiability,
      updateLiability,
      deleteLiability,
    ]
  );

  return (
    <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
  );
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) {
    throw new Error("useFinance must be used within FinanceProvider");
  }
  return ctx;
}
