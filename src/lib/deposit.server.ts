import { supabaseAdmin } from "@/integrations/supabase/client.server";
import {
  bankRate,
  DEPOSIT_NETWORKS,
  normalizeTxId,
  SAMPLE_BANKS,
  SAMPLE_WALLETS,
  transferAmount,
  validateLimits,
  validateSlip,
  type DepositNetwork,
  type DepositOptions,
} from "./deposit";
import { imageType } from "./image-type";

export type DepositResult = { ok: true; orderId: string } | { ok: false; message: string };

const fail = (message: string): DepositResult => ({ ok: false, message });
const TRY_AGAIN = "Could not submit your deposit. Please try again.";
const CHANGED = "Deposit details have changed. Please refresh and check them again.";

const isDepositNetwork = (value: string): value is DepositNetwork =>
  (DEPOSIT_NETWORKS as readonly string[]).includes(value);

/** What the admin panel has switched on; the samples stand in only while its lists are empty. */
export async function readDepositOptions(): Promise<DepositOptions> {
  const [banks, wallets, settings] = await Promise.all([
    supabaseAdmin.from("deposit_banks").select("*").order("sort_order").order("id"),
    supabaseAdmin
      .from("deposit_wallets")
      .select("*")
      .eq("coin", "USDT")
      .order("sort_order")
      .order("id"),
    supabaseAdmin.from("app_settings").select("value").eq("key", "deposit").maybeSingle(),
  ]);
  if (banks.error || wallets.error || settings.error) {
    const error = banks.error ?? wallets.error ?? settings.error;
    console.error("[Deposit] Could not read deposit settings:", error?.message);
    throw new Error("Deposit details could not be loaded.");
  }

  const value = settings.data?.value;
  const general = value && typeof value === "object" && !Array.isArray(value) ? value : {};

  return {
    banks:
      general["bankingEnabled"] === false
        ? []
        : banks.data.length === 0
          ? SAMPLE_BANKS
          : banks.data.flatMap((row) => {
              const currency = row.currency.trim().toUpperCase();
              const rate = bankRate(currency, row.exchange_rate);
              if (!row.active || !currency || rate === null) return [];
              return [
                {
                  id: String(row.id),
                  bank: row.bankName,
                  tagline: row.tagline,
                  name: row.accountName,
                  number: row.accountNumber.replace(/(.{4})(?=.)/g, "$1 "),
                  country: row.country,
                  currency,
                  rate,
                  rounding: row.rounding,
                  min: row.min,
                  max: row.max,
                },
              ];
            }),
    wallets:
      general["cryptoEnabled"] === false
        ? []
        : wallets.data.length === 0
          ? SAMPLE_WALLETS
          : wallets.data.flatMap((row) =>
              row.active && isDepositNetwork(row.network)
                ? [{ network: row.network, address: row.address, min: row.min, max: row.max }]
                : [],
            ),
  };
}

async function findProfileId(walletAddress: string): Promise<number | null> {
  const { data, error } = await supabaseAdmin
    .from("profiles")
    .select("id")
    .eq("wallet_address", walletAddress)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data?.id ?? null;
}

function newOrderId(): string {
  const day = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `DP${day}${crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase()}`;
}

export async function createCryptoDeposit(input: {
  walletAddress: string;
  network: DepositNetwork;
  address: string;
  amount: number;
  txId: string;
}): Promise<DepositResult> {
  try {
    const txid = normalizeTxId(input.network, input.txId);
    if (!txid) return fail("Please enter a valid Transaction ID (TxID).");
    const wallet = (await readDepositOptions()).wallets.find((w) => w.network === input.network);
    if (!wallet || wallet.address !== input.address) return fail(CHANGED);
    const limit = validateLimits(input.amount, wallet, "USDT");
    if (limit) return fail(limit);
    const profileId = await findProfileId(input.walletAddress);
    if (profileId === null) return fail("Account not found. Please reconnect your wallet.");

    const orderId = newOrderId();
    const { error } = await supabaseAdmin.from("deposit_orders").insert({
      profile_id: profileId,
      orderId,
      method: "crypto",
      coin: "USDT",
      network: wallet.network,
      amount: input.amount,
      usd_amount: input.amount,
      txid,
      toAddress: wallet.address,
    });
    if (error?.code === "23505") return fail("This Transaction ID was already submitted.");
    if (error) throw new Error(error.message);
    return { ok: true, orderId };
  } catch (error) {
    console.error("[Deposit] Crypto order failed:", error);
    return fail(TRY_AGAIN);
  }
}

export async function createBankingDeposit(input: {
  walletAddress: string;
  requestId: string;
  bankId: string;
  accountNumber: string;
  currency: string;
  rate: number;
  amount: number;
  slip: File;
}): Promise<DepositResult> {
  try {
    const bytes = new Uint8Array(await input.slip.arrayBuffer());
    const type = imageType(bytes);
    const slipError = validateSlip({ type: type ?? "", size: bytes.byteLength });
    if (!type || slipError) return fail(slipError ?? TRY_AGAIN);

    const bank = (await readDepositOptions()).banks.find((b) => b.id === input.bankId);
    if (
      !bank ||
      bank.number !== input.accountNumber ||
      bank.currency !== input.currency ||
      bank.rate !== input.rate
    )
      return fail(CHANGED);
    const local = transferAmount(input.amount, bank);
    const limit = validateLimits(local, bank, bank.currency);
    if (limit) return fail(limit);
    const profileId = await findProfileId(input.walletAddress);
    if (profileId === null) return fail("Account not found. Please reconnect your wallet.");

    // The path comes from the request, so sending the same form again finds the first order.
    const path = `wallet/${profileId}/${input.requestId}.${type === "image/png" ? "png" : "jpg"}`;
    const findOrder = async () => {
      const { data, error } = await supabaseAdmin
        .from("deposit_orders")
        .select("orderId")
        .eq("proof_path", path)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data?.orderId ?? null;
    };
    const existing = await findOrder();
    if (existing) return { ok: true, orderId: existing };

    const upload = await supabaseAdmin.storage
      .from("deposit-proofs")
      .upload(path, bytes, { contentType: type, upsert: true });
    if (upload.error) throw new Error(upload.error.message);

    const orderId = newOrderId();
    // The admin panel reads banking orders in the bank's currency; usd_amount is what gets credited.
    const { error } = await supabaseAdmin.from("deposit_orders").insert({
      profile_id: profileId,
      orderId,
      method: "banking",
      coin: bank.currency,
      amount: local,
      usd_amount: input.amount,
      local_currency: bank.currency,
      local_amount: local,
      country: bank.country,
      exchange_rate: bank.rate,
      bankName: bank.bank,
      toAddress: bank.number.replace(/\s/g, ""),
      proof_path: path,
    });
    if (error?.code === "23505") {
      const first = await findOrder();
      if (first) return { ok: true, orderId: first };
    }
    if (error) throw new Error(error.message);
    return { ok: true, orderId };
  } catch (error) {
    console.error("[Deposit] Banking order failed:", error);
    return fail(TRY_AGAIN);
  }
}
