import { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import {
  depositStatus,
  withdrawalStatus,
  type DepositRecord,
  type WithdrawalRecord,
} from "./wallet-activity";

const balanceRow = z.object({ balance: z.number() });

async function findProfileId(walletAddress: string): Promise<number | null> {
  const { data, error } = await supabaseAdmin
    .from("profiles")
    .select("id")
    .eq("wallet_address", walletAddress)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data?.id ?? null;
}

/** The same ledger total the admin panel shows for this account. */
export async function readWalletBalance(walletAddress: string): Promise<number> {
  const profileId = await findProfileId(walletAddress);
  if (profileId === null) return 0;
  const { data, error } = await supabaseAdmin
    .from("admin_user_rows")
    .select("row_data")
    .eq("id", profileId)
    .single();
  if (error) throw new Error(error.message);
  return balanceRow.parse(data.row_data).balance;
}

export async function readDepositRecords(walletAddress: string): Promise<DepositRecord[]> {
  const profileId = await findProfileId(walletAddress);
  if (profileId === null) return [];
  const { data, error } = await supabaseAdmin
    .from("deposit_orders")
    .select("orderId, method, coin, network, bankName, usd_amount, status, submittedAt")
    .eq("profile_id", profileId)
    .order("submittedAt", { ascending: false })
    .limit(100);
  if (error) throw new Error(error.message);
  // Expiry uses the server's clock, so a wrong phone clock cannot change it.
  const now = Date.now();
  return data.map((row) => ({
    orderId: row.orderId,
    method: row.method === "banking" ? "Banking" : "Crypto",
    source: row.method === "banking" ? row.bankName : `${row.coin} · ${row.network}`,
    usdAmount: row.usd_amount,
    submittedAt: row.submittedAt,
    status: depositStatus(row.status, row.submittedAt, now),
  }));
}

export async function readWithdrawalRecords(walletAddress: string): Promise<WithdrawalRecord[]> {
  const profileId = await findProfileId(walletAddress);
  if (profileId === null) return [];
  const { data, error } = await supabaseAdmin
    .from("withdrawal_orders")
    .select("orderId, method, coin, network, bankName, amount, status, requestedAt")
    .eq("profile_id", profileId)
    .order("requestedAt", { ascending: false })
    .limit(100);
  if (error) throw new Error(error.message);
  return data.map((row) => ({
    orderId: row.orderId,
    method: row.method === "banking" ? "Banking" : "Crypto",
    source: row.method === "banking" ? row.bankName : `${row.coin} · ${row.network}`,
    usdAmount: row.amount,
    submittedAt: row.requestedAt,
    status: withdrawalStatus(row.status),
  }));
}
