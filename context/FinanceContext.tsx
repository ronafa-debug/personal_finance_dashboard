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
import {
  createId,
  loadGuestStore,
  saveGuestAssets,
  saveGuestLiabilities,
  saveGuestNetWorthHistory,
  saveGuestTransactions,
  type NetWorthPoint,
} from "@/lib/storage";
import { createClient } from "@/lib/supabase/client";
import {
  deleteAssetRow,
  deleteLiabilityRow,
  deleteTransactionRow,
  fetchFinanceData,
  insertAsset,
  insertLiability,
  insertTransaction,
  updateAssetRow,
  updateLiabilityRow,
  updateTransactionRow,
  upsertNetWorthPoint,
} from "@/lib/supabase/finance";
import { useAuth } from "@/context/AuthContext";

interface FinanceContextValue {
  ready: boolean;
  error: string | null;
  isGuest: boolean;
  transactions: Transaction[];
  assets: Asset[];
  liabilities: Liability[];
  netWorthHistory: NetWorthPoint[];
  selectedYear: number;
  selectedMonth: number;
  setSelectedMonth: (year: number, month: number) => void;
  shiftMonth: (delta: number) => void;
  addTransaction: (data: Omit<Transaction, "id">) => Promise<void>;
  updateTransaction: (
    id: string,
    data: Omit<Transaction, "id">
  ) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  addAsset: (data: Omit<Asset, "id">) => Promise<void>;
  updateAsset: (id: string, data: Omit<Asset, "id">) => Promise<void>;
  deleteAsset: (id: string) => Promise<void>;
  addLiability: (data: Omit<Liability, "id">) => Promise<void>;
  updateLiability: (id: string, data: Omit<Liability, "id">) => Promise<void>;
  deleteLiability: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

function currentYearMonth() {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() + 1 };
}

function mergeNetWorthHistory(
  history: NetWorthPoint[],
  point: NetWorthPoint
): NetWorthPoint[] {
  const next = [...history];
  const idx = next.findIndex(
    (h) => h.year === point.year && h.month === point.month
  );
  if (idx >= 0) next[idx] = point;
  else next.push(point);
  return next.sort((a, b) =>
    a.year === b.year ? a.month - b.month : a.year - b.year
  );
}

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const { user, ready: authReady, configured, isGuest } = useAuth();
  const initialMonth = currentYearMonth();
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [liabilities, setLiabilities] = useState<Liability[]>([]);
  const [netWorthHistory, setNetWorthHistory] = useState<NetWorthPoint[]>([]);
  const [selectedYear, setSelectedYear] = useState(initialMonth.year);
  const [selectedMonth, setSelectedMonthState] = useState(initialMonth.month);

  const refresh = useCallback(async () => {
    setError(null);

    if (isGuest) {
      const store = loadGuestStore();
      setTransactions(store.transactions);
      setAssets(store.assets);
      setLiabilities(store.liabilities);
      setNetWorthHistory(store.netWorthHistory);
      setReady(true);
      return;
    }

    if (!configured || !user) {
      setTransactions([]);
      setAssets([]);
      setLiabilities([]);
      setNetWorthHistory([]);
      setReady(true);
      return;
    }

    const supabase = createClient();
    try {
      // 신규 계정은 Mock 시드 없이 빈 상태로 시작
      const data = await fetchFinanceData(supabase, user.id);
      setTransactions(data.transactions);
      setAssets(data.assets);
      setLiabilities(data.liabilities);
      setNetWorthHistory(data.netWorthHistory);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "데이터를 불러오지 못했습니다.";
      setError(message);
    } finally {
      setReady(true);
    }
  }, [configured, user, isGuest]);

  useEffect(() => {
    if (!authReady) return;
    setReady(false);
    void refresh();
  }, [authReady, refresh]);

  const syncNetWorth = useCallback(
    async (nextAssets: Asset[], nextLiabilities: Liability[]) => {
      const { year, month } = currentYearMonth();
      const value = calcNetWorth(nextAssets, nextLiabilities);

      if (isGuest) {
        setNetWorthHistory((prev) => {
          const next = mergeNetWorthHistory(prev, { year, month, value });
          saveGuestNetWorthHistory(next);
          return next;
        });
        return;
      }

      if (!user) return;
      const supabase = createClient();
      const point = await upsertNetWorthPoint(
        supabase,
        user.id,
        year,
        month,
        value
      );
      setNetWorthHistory((prev) => mergeNetWorthHistory(prev, point));
    },
    [user, isGuest]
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

  const requireAccess = useCallback(() => {
    if (!user && !isGuest) {
      throw new Error("로그인이 필요합니다.");
    }
  }, [user, isGuest]);

  const addTransaction = useCallback(
    async (data: Omit<Transaction, "id">) => {
      requireAccess();
      if (isGuest) {
        const row = { ...data, id: createId("tx") };
        setTransactions((prev) => {
          const next = [row, ...prev];
          saveGuestTransactions(next);
          return next;
        });
        return;
      }
      const supabase = createClient();
      const row = await insertTransaction(supabase, user!.id, data);
      setTransactions((prev) => [row, ...prev]);
    },
    [requireAccess, isGuest, user]
  );

  const updateTransaction = useCallback(
    async (id: string, data: Omit<Transaction, "id">) => {
      requireAccess();
      if (isGuest) {
        setTransactions((prev) => {
          const next = prev.map((t) => (t.id === id ? { ...data, id } : t));
          saveGuestTransactions(next);
          return next;
        });
        return;
      }
      const supabase = createClient();
      const row = await updateTransactionRow(supabase, user!.id, id, data);
      setTransactions((prev) => prev.map((t) => (t.id === id ? row : t)));
    },
    [requireAccess, isGuest, user]
  );

  const deleteTransaction = useCallback(
    async (id: string) => {
      requireAccess();
      if (isGuest) {
        setTransactions((prev) => {
          const next = prev.filter((t) => t.id !== id);
          saveGuestTransactions(next);
          return next;
        });
        return;
      }
      const supabase = createClient();
      await deleteTransactionRow(supabase, user!.id, id);
      setTransactions((prev) => prev.filter((t) => t.id !== id));
    },
    [requireAccess, isGuest, user]
  );

  const addAsset = useCallback(
    async (data: Omit<Asset, "id">) => {
      requireAccess();
      if (isGuest) {
        const row = { ...data, id: createId("asset") };
        setAssets((prev) => {
          const next = [...prev, row];
          saveGuestAssets(next);
          void syncNetWorth(next, liabilities);
          return next;
        });
        return;
      }
      const supabase = createClient();
      const row = await insertAsset(supabase, user!.id, data);
      setAssets((prev) => {
        const next = [...prev, row];
        void syncNetWorth(next, liabilities);
        return next;
      });
    },
    [requireAccess, isGuest, user, liabilities, syncNetWorth]
  );

  const updateAsset = useCallback(
    async (id: string, data: Omit<Asset, "id">) => {
      requireAccess();
      if (isGuest) {
        setAssets((prev) => {
          const next = prev.map((a) => (a.id === id ? { ...data, id } : a));
          saveGuestAssets(next);
          void syncNetWorth(next, liabilities);
          return next;
        });
        return;
      }
      const supabase = createClient();
      const row = await updateAssetRow(supabase, user!.id, id, data);
      setAssets((prev) => {
        const next = prev.map((a) => (a.id === id ? row : a));
        void syncNetWorth(next, liabilities);
        return next;
      });
    },
    [requireAccess, isGuest, user, liabilities, syncNetWorth]
  );

  const deleteAsset = useCallback(
    async (id: string) => {
      requireAccess();
      if (isGuest) {
        setAssets((prev) => {
          const next = prev.filter((a) => a.id !== id);
          saveGuestAssets(next);
          void syncNetWorth(next, liabilities);
          return next;
        });
        return;
      }
      const supabase = createClient();
      await deleteAssetRow(supabase, user!.id, id);
      setAssets((prev) => {
        const next = prev.filter((a) => a.id !== id);
        void syncNetWorth(next, liabilities);
        return next;
      });
    },
    [requireAccess, isGuest, user, liabilities, syncNetWorth]
  );

  const addLiability = useCallback(
    async (data: Omit<Liability, "id">) => {
      requireAccess();
      if (isGuest) {
        const row = { ...data, id: createId("liability") };
        setLiabilities((prev) => {
          const next = [...prev, row];
          saveGuestLiabilities(next);
          void syncNetWorth(assets, next);
          return next;
        });
        return;
      }
      const supabase = createClient();
      const row = await insertLiability(supabase, user!.id, data);
      setLiabilities((prev) => {
        const next = [...prev, row];
        void syncNetWorth(assets, next);
        return next;
      });
    },
    [requireAccess, isGuest, user, assets, syncNetWorth]
  );

  const updateLiability = useCallback(
    async (id: string, data: Omit<Liability, "id">) => {
      requireAccess();
      if (isGuest) {
        setLiabilities((prev) => {
          const next = prev.map((l) => (l.id === id ? { ...data, id } : l));
          saveGuestLiabilities(next);
          void syncNetWorth(assets, next);
          return next;
        });
        return;
      }
      const supabase = createClient();
      const row = await updateLiabilityRow(supabase, user!.id, id, data);
      setLiabilities((prev) => {
        const next = prev.map((l) => (l.id === id ? row : l));
        void syncNetWorth(assets, next);
        return next;
      });
    },
    [requireAccess, isGuest, user, assets, syncNetWorth]
  );

  const deleteLiability = useCallback(
    async (id: string) => {
      requireAccess();
      if (isGuest) {
        setLiabilities((prev) => {
          const next = prev.filter((l) => l.id !== id);
          saveGuestLiabilities(next);
          void syncNetWorth(assets, next);
          return next;
        });
        return;
      }
      const supabase = createClient();
      await deleteLiabilityRow(supabase, user!.id, id);
      setLiabilities((prev) => {
        const next = prev.filter((l) => l.id !== id);
        void syncNetWorth(assets, next);
        return next;
      });
    },
    [requireAccess, isGuest, user, assets, syncNetWorth]
  );

  const value = useMemo(
    () => ({
      ready,
      error,
      isGuest,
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
      refresh,
    }),
    [
      ready,
      error,
      isGuest,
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
      refresh,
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
