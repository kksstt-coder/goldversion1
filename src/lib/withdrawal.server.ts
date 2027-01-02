import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { isSignedByTronWallet, isTronChecksumValid } from "./tron-signature";
import {
  DEFAULT_TERMS,
  validateWithdrawalAddress,
  WITHDRAWAL_NETWORKS,
  withdrawalFee,
  withdrawalMessage,
  withdrawalOrderId,
  withdrawalReceive,
  type WithdrawalNetwork,
  type WithdrawalOptions,
  type WithdrawalRequest,
  type WithdrawalTerms,
} from "./withdrawal";

export type WithdrawalResult = { ok: true; orderId: string } | { ok: false; message: string };

const fail = (message: string): WithdrawalResult => ({ ok: false, message });
const TRY_AGAIN = "Could not submit your withdrawal. Please try again.";

const ORDER_ERRORS: Record<string, string> = {
  INSUFFICIENT_BALANCE: "Insufficient balance.",
  DAILY_LIMIT: "Daily withdrawal limit reached.",
  DAILY_COUNT: "Daily withdrawal count reached. Please try again tomorrow.",
  KYC_REQUIRED: "Please complete KYC verification before withdrawing.",
  SIGNATURE_REQUIRED: "This account needs a wallet signature to withdraw. Please update imToken.",
  NO_ACCOUNT: "Account not found. Please reconnect your wallet.",
};

const isNetwork = (value: string): value is WithdrawalNetwork =>
  (WITHDRAWAL_NETWORKS as readonly string[]).includes(value);

const feeType = (value: unknown): WithdrawalTerms["feeType"] =>
  value === "percent" ? "percent" : "fixed";

/** The admin panel keeps its limits as typed text; "" means none is set. */
const numberOrNull = (value: unknown): number | null => {
  if (typeof value !== "string" && typeof value !== "number") return null;
  if (String(value).trim() === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

/** What the admin panel's Withdrawal Setting allows; the original 2 USD fee until it is filled in. */
async function readSettings() {
  const [networks, settings] = await Promise.all([
    supabaseAdmin.from("withdrawal_networks").select("*").order("sort_order").order("id"),
    supabaseAdmin.from("app_settings").select("value").eq("key", "withdrawal").maybeSingle(),
  ]);
  const error = networks.error ?? settings.error;
  if (error) throw new Error(error.message);

  const value = settings.data?.value;
  const general = value && typeof value === "object" && !Array.isArray(value) ? value : {};

  const options: WithdrawalOptions = {
    networks:
      general["cryptoEnabled"] === false
        ? []
        : networks.data?.length
          ? networks.data.flatMap((row) =>
              row.active && isNetwork(row.name)
                ? [
                    {
                      network: row.name,
                      feeType: feeType(row.feeType),
                      fee: row.fee,
                      min: row.min,
                      max: row.max,
                    },
                  ]
                : [],
            )
          : WITHDRAWAL_NETWORKS.map((network) => ({ network, ...DEFAULT_TERMS })),
    banking:
      general["bankingEnabled"] === false
        ? null
        : {
            feeType: feeType(general["bankingFeeType"]),
            fee: numberOrNull(general["bankingFee"]) ?? DEFAULT_TERMS.fee,
            min: numberOrNull(general["bankingMin"]),
            max: numberOrNull(general["bankingMax"]),
          },
  };
  return {
    options,
    dailyLimit: numberOrNull(general["dailyLimit"]),
    dailyCount: numberOrNull(general["dailyCount"]),
  };
}

export async function readWithdrawalOptions(): Promise<WithdrawalOptions> {
  return (await readSettings()).options;
}

/**
 * Records a pending withdrawal and holds its amount, only for an account with an approved KYC.
 * An address is public, so an order without the wallet's signature is flagged for the admin.
 */
export async function createWithdrawal(
  request: WithdrawalRequest,
  signature: string | null,
): Promise<WithdrawalResult> {
  try {
    if (
      signature !== null &&
      !isSignedByTronWallet(withdrawalMessage(request), signature, request.walletAddress)
    )
      return fail("The wallet signature could not be verified. Please try again.");

    const { options, dailyLimit, dailyCount } = await readSettings();
    const to = request.destination;
    const terms =
      to.method === "crypto"
        ? options.networks.find((item) => item.network === to.network)
        : options.banking;
    if (!terms) return fail("This withdrawal method is not available right now.");
    if (withdrawalFee(request.amount, terms) !== request.fee)
      return fail("The fee has changed. Please refresh and check it again.");
    if (terms.min !== null && request.amount < terms.min)
      return fail(`Minimum withdrawal is ${terms.min} USD.`);
    if (terms.max !== null && request.amount > terms.max)
      return fail(`Maximum withdrawal is ${terms.max} USD.`);
    if (withdrawalReceive(request.amount, terms) <= 0)
      return fail("Amount must be higher than the fee.");
    if (to.method === "crypto") {
      const invalid = validateWithdrawalAddress(to.network, to.address);
      if (invalid) return fail(invalid);
      if (to.network === "TRC20" && !isTronChecksumValid(to.address))
        return fail("Please enter a valid TRC20 wallet address.");
    }

    const { data, error } = await supabaseAdmin.rpc("submit_withdrawal_order", {
      p_wallet_address: request.walletAddress,
      p_order_id: withdrawalOrderId(request.requestId),
      p_method: to.method,
      p_amount: request.amount,
      p_fee: request.fee,
      p_signed: signature !== null,
      ...(to.method === "crypto"
        ? { p_network: to.network, p_to_address: to.address }
        : {
            p_bank_name: to.bankName,
            p_account_holder: to.accountHolder,
            p_account_number: to.accountNumber,
          }),
      ...(dailyLimit === null ? {} : { p_daily_limit: dailyLimit }),
      ...(dailyCount === null ? {} : { p_daily_count: dailyCount }),
    });
    if (error) {
      console.error("[Withdrawal] Order was refused:", error.message);
      return fail(ORDER_ERRORS[error.message] ?? TRY_AGAIN);
    }
    return { ok: true, orderId: data };
  } catch (error) {
    console.error("[Withdrawal] Order failed:", error);
    return fail(TRY_AGAIN);
  }
}
