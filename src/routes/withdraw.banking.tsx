import { AppShell } from "@/components/AppShell";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { WithdrawalBackLink } from "@/components/WithdrawalBackLink";
import { useState, type FormEvent, type ReactNode } from "react";
import {
  Calculator,
  CircleDollarSign,
  CreditCard,
  Grid3x3,
  Headset,
  Info,
  Landmark,
  Send,
  ShieldCheck,
  User,
  Wallet,
} from "lucide-react";

import { AppImage } from "@/components/AppImage";
import { useWalletBalance, WalletBalance } from "@/components/WalletBalance";
import bankAsset from "@/assets/withdraw-bank.webp";
import frameAsset from "@/assets/notifications-background.webp";
import { useWithdrawal } from "@/lib/use-withdrawal";
import { withdrawalOptionsQuery } from "@/lib/withdrawal-query";
import {
  DEFAULT_TERMS,
  validateWithdrawalAmount,
  withdrawalFee,
  withdrawalReceive,
} from "@/lib/withdrawal";

export const Route = createFileRoute("/withdraw/banking")({
  head: () => ({
    meta: [
      { title: "Banking Withdrawal" },
      {
        name: "description",
        content: "Enter your bank details and amount to withdraw funds to your bank account.",
      },
      { property: "og:title", content: "Banking Withdrawal" },
      {
        property: "og:description",
        content: "Enter your bank details and amount to withdraw funds to your bank account.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(withdrawalOptionsQuery()),
  errorComponent: () => (
    <AppShell>
      <p>Withdrawal details could not load. Please refresh.</p>
    </AppShell>
  ),
  component: BankingWithdrawal,
});

const GOLD = "var(--gold)";

const formatUsd = (value: number) =>
  value.toLocaleString("en-US", { maximumFractionDigits: 2 });

function BankingWithdrawal() {
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [amount, setAmount] = useState("");
  const { balance } = useWalletBalance();
  const { data: options } = useSuspenseQuery(withdrawalOptionsQuery());
  const terms = options.banking;
  const { submit, isPending, checkKyc } = useWithdrawal(() => {
    setBankName("");
    setAccountNumber("");
    setAccountName("");
    setAmount("");
  });

  const amountValue = amount === "" ? 0 : Number(amount);
  const fee = withdrawalFee(amountValue, terms ?? DEFAULT_TERMS);
  const receive = withdrawalReceive(amountValue, terms ?? DEFAULT_TERMS);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (isPending || !checkKyc()) return;
    if (!terms) {
      toast.error("Banking withdrawal is not available right now.");
      return;
    }
    if (balance === undefined) {
      toast.error("Your balance is still loading. Please try again.");
      return;
    }
    const error = !bankName.trim()
      ? "Please enter your bank name."
      : !/^\d{4,30}$/.test(accountNumber)
        ? "Please enter a valid bank account number."
        : !accountName.trim()
          ? "Please enter the account holder name."
          : validateWithdrawalAmount(amountValue, terms, balance);
    if (error) {
      toast.error(error);
      return;
    }
    submit({
      amount: amountValue,
      fee,
      destination: {
        method: "banking",
        bankName: bankName.trim(),
        accountNumber,
        accountHolder: accountName.trim(),
      },
    });
  };

  return (
    <AppShell bare>
      <div className="deposit-theme flex min-h-dvh justify-center bg-navy-deep">
        <main className="relative flex min-h-dvh w-full max-w-[430px] flex-col bg-background text-foreground">
          <AppImage
            src={frameAsset}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-fill"
          />

          <div className="relative flex flex-1 flex-col px-[15px] pb-[26px]">
            <header className="grid h-[50px] grid-cols-[30px_minmax(0,1fr)_30px] items-center pt-[6px]">
              <WithdrawalBackLink />
              <h1 className="truncate text-center text-[17px] font-bold leading-none">
                Banking Withdrawal
              </h1>
              <button
                type="button"
                aria-label="Support"
                className="dp-header-control"
              >
                <Headset className="size-[17px]" strokeWidth={2} />
              </button>
            </header>

            {/* Balance */}
            <section className="dp-glow-card mt-[10px] grid min-h-[82px] grid-cols-[auto_1px_minmax(0,1fr)] items-center gap-3 rounded-[18px] px-3 py-2">
              <AppImage
                src={bankAsset}
                alt=""
                width={1536}
                height={1024}
                className="h-auto w-[78px]"
              />
              <span className="h-[52px] w-px" style={{ backgroundColor: GOLD }} />
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-[12.5px] text-muted-foreground">
                  <Wallet className="h-4 w-4 shrink-0" style={{ color: GOLD }} />
                  <span className="truncate">Available Balance</span>
                </p>
                <p className="mt-1 truncate text-[23px] font-semibold leading-none">
                  <WalletBalance /> <span className="text-[18px]">USD</span>
                </p>
              </div>
            </section>

            {/* Form */}
            <form className="mt-[11px] flex flex-col" onSubmit={onSubmit} noValidate>
              <section
                className="dp-glow-card-gold rounded-[18px]"
              >
                <div className="flex items-center gap-3 rounded-t-[16px] dp-field-surface px-3 py-[10px]">
                  <span
                    className="dp-gold-surface flex size-7 shrink-0 items-center justify-center rounded-full"
                  >
                    <Info className="h-[18px] w-[18px] text-on-gold" strokeWidth={2.5} />
                  </span>
                  <p className="min-w-0 text-[12.5px] leading-[1.3]">
                    Please enter your bank details carefully.
                    <br />
                    <span className="text-foreground/85">Make sure the information is correct.</span>
                  </p>
                </div>

                <div className="flex flex-col gap-[10px] px-[10px] pb-[11px] pt-[10px]">
                  <Field
                    id="bank-name"
                    label="Bank Name"
                    placeholder="Enter your bank name"
                    value={bankName}
                    onChange={setBankName}
                    labelIcon={<Landmark className="h-6 w-6" />}
                    trailing={<Landmark className="h-5 w-5 text-muted-foreground" />}
                  />
                  <Field
                    id="account-number"
                    label="Bank Account Number"
                    placeholder="Enter your bank account number"
                    value={accountNumber}
                    onChange={(v) => setAccountNumber(v.replace(/\D/g, ""))}
                    inputMode="numeric"
                    labelIcon={<CreditCard className="h-6 w-6" />}
                    trailing={<Grid3x3 className="h-5 w-5 text-muted-foreground" />}
                  />
                  <Field
                    id="account-name"
                    label="Bank Account Name"
                    placeholder="Enter account holder name"
                    value={accountName}
                    onChange={setAccountName}
                    labelIcon={<User className="h-6 w-6" />}
                    trailing={<User className="h-5 w-5 text-muted-foreground" />}
                  />
                  <Field
                    id="amount"
                    label="Withdrawal Amount"
                    placeholder="Enter amount"
                    value={amount}
                    onChange={(v) => setAmount(v.replace(/\D/g, "").replace(/^0+(?=\d)/, ""))}
                    inputMode="numeric"
                    labelIcon={<CircleDollarSign className="h-6 w-6" />}
                    trailing={
                      <button
                        type="button"
                        disabled={balance === undefined}
                        onClick={() => setAmount(String(Math.floor(balance ?? 0)))}
                        className="-mr-2.5 flex h-8 items-center rounded-full border-[1.5px] px-3.5 text-[15px] font-semibold"
                        style={{ borderColor: GOLD, color: GOLD }}
                      >
                        MAX
                      </button>
                    }
                  />
                </div>
              </section>

              {/* Fee summary */}
              <section
                className="dp-glow-card mt-[11px] grid min-h-[64px] grid-cols-[minmax(0,1fr)_1px_minmax(0,1fr)] items-center gap-2 rounded-[18px] px-2.5 py-2"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full dp-field-surface">
                    <Calculator className="h-5 w-5" style={{ color: GOLD }} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] leading-[1.3] text-muted-foreground">Transaction Fee</p>
                    <p className="truncate text-[15px] font-medium" style={{ color: GOLD }}>
                      {formatUsd(fee)} USD
                    </p>
                  </div>
                </div>
                <span className="h-9 w-px" style={{ backgroundColor: GOLD }} />
                <div className="flex min-w-0 items-center gap-2">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full dp-field-surface">
                    <Wallet className="h-5 w-5 text-trade-up" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] leading-[1.3] text-muted-foreground">You Will Receive</p>
                    <p
                      data-testid="receive-amount"
                      className="truncate text-[15px] font-semibold text-trade-up"
                    >
                      {formatUsd(receive)} USD
                    </p>
                  </div>
                </div>
              </section>

              <button
                type="submit"
                disabled={isPending}
                className="dp-gold-surface mx-[3px] mt-[12px] flex h-[44px] items-center justify-center gap-2 rounded-full text-[14px] font-bold text-on-gold"
              >
                <Send className="h-5 w-5" strokeWidth={2.5} />
                {isPending ? "Submitting…" : "Confirm Withdrawal"}
              </button>

              <div className="mx-auto mt-[10px] flex w-full items-center justify-center gap-2 px-2 py-1">
                <ShieldCheck className="h-6 w-6 shrink-0" style={{ color: GOLD }} />
                <p className="min-w-0 text-[10px] leading-[1.4] text-foreground/90">
                  Your withdrawal request will be processed within{" "}
                  <span style={{ color: GOLD }}>1 – 24 hours</span>.
                </p>
              </div>
            </form>
          </div>
        </main>
      </div>
    </AppShell>
  );
}

function Field({
  id,
  label,
  placeholder,
  value,
  onChange,
  labelIcon,
  trailing,
  inputMode,
}: {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  labelIcon: ReactNode;
  trailing: ReactNode;
  inputMode?: "numeric";
}) {
  return (
    <div>
      <label htmlFor={id} className="flex items-center gap-3 pl-1 text-[13.5px] font-medium">
        <span className="shrink-0" style={{ color: GOLD }}>
          {labelIcon}
        </span>
        <span className="min-w-0 truncate">
          {label} <span className="text-destructive">*</span>
        </span>
      </label>
      <div className="mt-1.5 grid h-[40px] grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-[10px] border border-border dp-field-surface px-[10px] focus-within:border-gold">
        <input
          id={id}
          type="text"
          {...(inputMode ? { inputMode } : {})}
          value={value}
          maxLength={100}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete="off"
          className="h-full w-full min-w-0 bg-transparent text-[16px] text-foreground outline-hidden placeholder:text-muted-foreground"
        />
        {trailing}
      </div>
    </div>
  );
}
