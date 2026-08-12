import type { SupabaseClient } from "@supabase/supabase-js";
import type { Asset, Liability, PaymentMethod, Transaction } from "@/types/finance";
import type { NetWorthPoint } from "@/lib/storage";

type DbClient = SupabaseClient;

interface TransactionRow {
  id: string;
  type: Transaction["type"];
  date: string;
  category: string;
  description: string;
  amount: number | string;
  payment_method: string | null;
  current_value: number | string | null;
  memo: string | null;
}

interface AssetRow {
  id: string;
  name: string;
  type: Asset["type"];
  value: number | string;
  memo: string | null;
}

interface LiabilityRow {
  id: string;
  name: string;
  type: Liability["type"];
  balance: number | string;
  memo: string | null;
}

interface NetWorthRow {
  year: number;
  month: number;
  value: number | string;
}

function num(value: number | string | null | undefined): number {
  if (value == null) return 0;
  return typeof value === "number" ? value : Number(value);
}

export function mapTransaction(row: TransactionRow): Transaction {
  return {
    id: row.id,
    type: row.type,
    date: row.date,
    category: row.category,
    description: row.description,
    amount: num(row.amount),
    paymentMethod: (row.payment_method as PaymentMethod) || undefined,
    currentValue:
      row.current_value == null ? undefined : num(row.current_value),
    memo: row.memo || undefined,
  };
}

export function mapAsset(row: AssetRow): Asset {
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    value: num(row.value),
    memo: row.memo || undefined,
  };
}

export function mapLiability(row: LiabilityRow): Liability {
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    balance: num(row.balance),
    memo: row.memo || undefined,
  };
}

export function mapNetWorth(row: NetWorthRow): NetWorthPoint {
  return {
    year: row.year,
    month: row.month,
    value: num(row.value),
  };
}

export async function fetchFinanceData(client: DbClient, userId: string) {
  const [txRes, assetRes, liabilityRes, historyRes] = await Promise.all([
    client
      .from("transactions")
      .select("*")
      .eq("user_id", userId)
      .order("date", { ascending: false }),
    client.from("assets").select("*").eq("user_id", userId).order("created_at"),
    client
      .from("liabilities")
      .select("*")
      .eq("user_id", userId)
      .order("created_at"),
    client
      .from("net_worth_history")
      .select("year, month, value")
      .eq("user_id", userId)
      .order("year")
      .order("month"),
  ]);

  if (txRes.error) throw txRes.error;
  if (assetRes.error) throw assetRes.error;
  if (liabilityRes.error) throw liabilityRes.error;
  if (historyRes.error) throw historyRes.error;

  return {
    transactions: (txRes.data as TransactionRow[]).map(mapTransaction),
    assets: (assetRes.data as AssetRow[]).map(mapAsset),
    liabilities: (liabilityRes.data as LiabilityRow[]).map(mapLiability),
    netWorthHistory: (historyRes.data as NetWorthRow[]).map(mapNetWorth),
  };
}

export async function insertTransaction(
  client: DbClient,
  userId: string,
  data: Omit<Transaction, "id">
) {
  const { data: row, error } = await client
    .from("transactions")
    .insert({
      user_id: userId,
      type: data.type,
      date: data.date,
      category: data.category,
      description: data.description,
      amount: data.amount,
      payment_method: data.paymentMethod ?? null,
      current_value: data.currentValue ?? null,
      memo: data.memo ?? null,
    })
    .select("*")
    .single();

  if (error) throw error;
  return mapTransaction(row as TransactionRow);
}

export async function updateTransactionRow(
  client: DbClient,
  userId: string,
  id: string,
  data: Omit<Transaction, "id">
) {
  const { data: row, error } = await client
    .from("transactions")
    .update({
      type: data.type,
      date: data.date,
      category: data.category,
      description: data.description,
      amount: data.amount,
      payment_method: data.paymentMethod ?? null,
      current_value: data.currentValue ?? null,
      memo: data.memo ?? null,
    })
    .eq("id", id)
    .eq("user_id", userId)
    .select("*")
    .single();

  if (error) throw error;
  return mapTransaction(row as TransactionRow);
}

export async function deleteTransactionRow(
  client: DbClient,
  userId: string,
  id: string
) {
  const { error } = await client
    .from("transactions")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);
  if (error) throw error;
}

export async function insertAsset(
  client: DbClient,
  userId: string,
  data: Omit<Asset, "id">
) {
  const { data: row, error } = await client
    .from("assets")
    .insert({
      user_id: userId,
      name: data.name,
      type: data.type,
      value: data.value,
      memo: data.memo ?? null,
    })
    .select("*")
    .single();

  if (error) throw error;
  return mapAsset(row as AssetRow);
}

export async function updateAssetRow(
  client: DbClient,
  userId: string,
  id: string,
  data: Omit<Asset, "id">
) {
  const { data: row, error } = await client
    .from("assets")
    .update({
      name: data.name,
      type: data.type,
      value: data.value,
      memo: data.memo ?? null,
    })
    .eq("id", id)
    .eq("user_id", userId)
    .select("*")
    .single();

  if (error) throw error;
  return mapAsset(row as AssetRow);
}

export async function deleteAssetRow(
  client: DbClient,
  userId: string,
  id: string
) {
  const { error } = await client
    .from("assets")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);
  if (error) throw error;
}

export async function insertLiability(
  client: DbClient,
  userId: string,
  data: Omit<Liability, "id">
) {
  const { data: row, error } = await client
    .from("liabilities")
    .insert({
      user_id: userId,
      name: data.name,
      type: data.type,
      balance: data.balance,
      memo: data.memo ?? null,
    })
    .select("*")
    .single();

  if (error) throw error;
  return mapLiability(row as LiabilityRow);
}

export async function updateLiabilityRow(
  client: DbClient,
  userId: string,
  id: string,
  data: Omit<Liability, "id">
) {
  const { data: row, error } = await client
    .from("liabilities")
    .update({
      name: data.name,
      type: data.type,
      balance: data.balance,
      memo: data.memo ?? null,
    })
    .eq("id", id)
    .eq("user_id", userId)
    .select("*")
    .single();

  if (error) throw error;
  return mapLiability(row as LiabilityRow);
}

export async function deleteLiabilityRow(
  client: DbClient,
  userId: string,
  id: string
) {
  const { error } = await client
    .from("liabilities")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);
  if (error) throw error;
}

export async function upsertNetWorthPoint(
  client: DbClient,
  userId: string,
  year: number,
  month: number,
  value: number
) {
  const { data: row, error } = await client
    .from("net_worth_history")
    .upsert(
      { user_id: userId, year, month, value },
      { onConflict: "user_id,year,month" }
    )
    .select("year, month, value")
    .single();

  if (error) throw error;
  return mapNetWorth(row as NetWorthRow);
}
