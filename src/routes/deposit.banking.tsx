import { DepositFrame, DepositBack } from "@/components/DepositFrame";
import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { Check, ChevronLeft, CloudUpload, Copy, Headset, Send, ShieldCheck } from "lucide-react";
import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { AppImage } from "@/components/AppImage";
import bgUrl from "@/assets/notifications-background.webp";
import slipUrl from "@/assets/payment-slip.webp";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { mmkAmount, parseAmount, usdtToMmk, validateLimits, validateSlip } from "@/lib/deposit";
import { depositOptionsQuery } from "@/lib/deposit-query";
import { submitBankingDeposit } from "@/lib/deposit.functions";
import { useWallet } from "@/lib/wallet-context";

export const Route = createFileRoute("/deposit/banking")({
  head: () => ({
    meta: [
      { title: "Banking Deposit — Send money from your bank" },
      {
        name: "description",
        content:
          "Deposit by bank transfer: select your bank, send to our account, enter the amount and upload your payment slip.",
      },
      { property: "og:title", content: "Banking Deposit — Send money from your bank" },
      {
        property: "og:description",
        content:
          "Deposit by bank transfer: select your bank, send to our account, enter the amount and upload your payment slip.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(depositOptionsQuery()),
  errorComponent: () => (
    <DepositFrame>
      <p>Deposit details could not load. Please refresh.</p>
    </DepositFrame>
  ),
  component: DepositPage,
});

function StepCard({
  step,
  title,
  subtitle,
  gold,
  children,
}: {
  step: number;
  title: string;
  subtitle: string;
  gold?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      className={`${gold ? "dp-glow-card-gold" : "dp-glow-card"} rounded-[18px] px-[10px] pt-[10px] pb-[11px]`}
    >
      <div className="flex items-center gap-[11px]">
        <span className="dp-gold-surface flex size-[24px] shrink-0 items-center justify-center rounded-full text-[15px] font-bold text-foreground [text-shadow:0_1px_1px_var(--gold-deep)]">
          {step}
        </span>
        <div className="min-w-0">
          <h2 className="text-[12.5px] leading-[1.25] font-semibold text-foreground">{title}</h2>
          <p className="text-[8.5px] leading-[1.4] text-foreground/85">{subtitle}</p>
        </div>
      </div>
      <div className="mt-[9px]">{children}</div>
    </section>
  );
}

function BankIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 28" className={className} fill="currentColor" aria-hidden="true">
      <path d="M16 0 L31 8.5 V11 H1 V8.5 Z" />
      <rect x="4" y="12.5" width="4" height="10" rx="0.6" />
      <rect x="11" y="12.5" width="4" height="10" rx="0.6" />
      <rect x="17" y="12.5" width="4" height="10" rx="0.6" />
      <rect x="24" y="12.5" width="4" height="10" rx="0.6" />
      <rect x="1" y="24" width="30" height="4" rx="0.8" />
    </svg>
  );
}

function CoinStack({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 26" className={className} aria-hidden="true">
      {[19, 14, 9, 4].map((y) => (
        <g key={y}>
          <path d={`M2 ${y} v3 a10 3.4 0 0 0 20 0 v-3 Z`} fill="var(--gold-deep)" />
          <ellipse
            cx="12"
            cy={y}
            rx="10"
            ry="3.4"
            fill="var(--gold)"
            stroke="var(--gold-light)"
            strokeWidth="0.6"
          />
        </g>
      ))}
    </svg>
  );
}

function AyaLogo() {
  return (
    <svg viewBox="0 0 40 40" className="size-[37px] shrink-0" aria-hidden="true">
      <defs>
        <clipPath id="aya-clip">
          <circle cx="20" cy="20" r="20" />
        </clipPath>
      </defs>
      <g clipPath="url(#aya-clip)">
        <rect width="40" height="40" fill="#c8102e" />
        <path d="M-2 34 L20 12 L42 34 L42 42 L-2 42 Z" fill="#fff" />
        <path d="M0 40 L20 19 L40 40 Z" fill="#5b9bea" />
        <path d="M14 11 q3 -4 7 -2 q5 -3 7 2 q-1 6 -7 6 q-6 2 -7 -6 Z" fill="#fff" />
      </g>
    </svg>
  );
}

function DepositPage() {
  const { data: options } = useSuspenseQuery(depositOptionsQuery());
  const { address: walletAddress } = useWallet();
  const submitOrder = useServerFn(submitBankingDeposit);
  const [bank, setBank] = useState("");
  const [amount, setAmount] = useState("");
  const [slip, setSlip] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // One id per filled-in form, so pressing Submit again after a lost reply adds no second order.
  const request = useRef({ form: "", id: "" });

  const account = options.banks.find((b) => b.id === bank) ?? null;
  const mmk = usdtToMmk(amount, account?.rate);

  const submit = useMutation({
    mutationFn: submitOrder,
    onSuccess: (result) => {
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      toast.success(`Deposit order ${result.orderId} submitted. Waiting for confirmation.`);
      request.current = { form: "", id: "" };
      setBank("");
      setAmount("");
      setSlip(null);
      if (fileRef.current) fileRef.current.value = "";
    },
    onError: () => toast.error("Could not submit your deposit. Please try again."),
  });

  const copyAccount = async () => {
    try {
      await navigator.clipboard.writeText((account?.number ?? "").replace(/\s/g, ""));
      toast.success("Account number copied");
    } catch {
      toast.error("Could not copy. Please copy it manually.");
    }
  };

  const copyMmk = async () => {
    if (!mmk) return;
    try {
      await navigator.clipboard.writeText(mmk.replace(/,/g, ""));
      toast.success("Amount copied");
    } catch {
      toast.error("Could not copy. Please copy it manually.");
    }
  };

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const error = validateSlip(file);
    if (error) {
      toast.error(error);
      e.target.value = "";
      return;
    }
    setSlip(file);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (submit.isPending) return;
    if (options.banks.length === 0 || !walletAddress) {
      toast.error("Banking deposit is not available right now.");
      return;
    }
    if (!account) {
      toast.error("Please select your bank.");
      return;
    }
    const value = parseAmount(amount);
    if (value === null) {
      toast.error("Please enter a valid amount.");
      return;
    }
    const limit = validateLimits(mmkAmount(value, account.rate), account, "MMK");
    if (limit) {
      toast.error(limit);
      return;
    }
    if (!slip) {
      toast.error("Please upload your payment slip.");
      return;
    }

    const form = [walletAddress, account.id, value, slip.name, slip.size, slip.lastModified].join(
      "|",
    );
    if (request.current.form !== form) request.current = { form, id: crypto.randomUUID() };
    const data = new FormData();
    data.set("walletAddress", walletAddress);
    data.set("requestId", request.current.id);
    data.set("bankId", account.id);
    data.set("accountNumber", account.number);
    data.set("rate", String(account.rate));
    data.set("amount", amount);
    data.set("slip", slip);
    submit.mutate({ data });
  };

  return (
    <DepositFrame>
      <main className="min-h-screen bg-navy-deep">
        <div
          className="relative mx-auto min-h-screen w-full max-w-[430px] bg-background bg-cover bg-center px-[15px] pb-[26px]"
          style={{ backgroundImage: `url(${bgUrl})`, backgroundSize: "100% 100%" }}
        >
          {/* Top bar */}
          <header className="relative mb-[4px] flex h-[50px] items-center justify-center pt-[6px]">
            <DepositBack
              aria-label="Back"
              className="absolute left-0 top-[11px] flex size-[30px] items-center justify-center rounded-full border-[1.5px] border-brand-blue bg-navy-deep/60 text-foreground"
            >
              <ChevronLeft className="size-[19px]" strokeWidth={2.5} />
            </DepositBack>
            <h1 className="text-[17px] font-bold text-foreground">Deposit</h1>
            <button
              type="button"
              aria-label="Support"
              onClick={() => toast("Support will be with you shortly.")}
              className="absolute right-0 top-[11px] flex size-[30px] items-center justify-center rounded-full border-[1.5px] border-brand-blue bg-navy-deep/60 text-foreground"
            >
              <Headset className="size-[17px]" strokeWidth={2} />
            </button>
          </header>

          {/* Title */}
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-[14px]">
              <BankIcon className="h-[28px] w-[32px] text-gold drop-shadow-[0_0_6px_var(--gold-deep)]" />
              <p className="text-[25px] leading-[1.25] font-bold tracking-[-0.01em] text-foreground">
                Banking <span className="dp-gold-text">Deposit</span>
              </p>
            </div>
            <p className="mt-[3px] text-[12px] text-foreground/90">
              Send money from your bank account to our bank.
            </p>
            <div className="relative mt-[9px] mb-[12px] flex h-[10px] w-[86%] items-center justify-center">
              <span className="dp-gold-divider h-px w-full" />
              <span className="absolute size-[8px] rotate-45 bg-gold shadow-[0_0_6px_var(--gold)]" />
            </div>
          </div>

          <form onSubmit={onSubmit} className="flex flex-col gap-[11px]">
            <StepCard step={1} title="Select Bank" subtitle="Choose your bank for deposit." gold>
              <Select value={bank} onValueChange={setBank}>
                <SelectTrigger
                  aria-label="Select Bank"
                  className="dp-field-surface h-[40px] rounded-[10px] border-[1.5px] border-gold px-[16px] text-[11.5px] text-foreground shadow-[0_0_8px_-2px_var(--gold)] data-[placeholder]:text-muted-foreground [&>span]:!flex [&>span]:items-center [&>svg]:size-[16px] [&>svg]:text-foreground [&>svg]:opacity-100"
                >
                  <span className="flex items-center gap-[14px]">
                    <BankIcon className="h-[17px] w-[19px] shrink-0 text-gold" />
                    <SelectValue placeholder="Select Bank" />
                  </span>
                </SelectTrigger>
                <SelectContent className="deposit-theme border-brand-blue">
                  {options.banks.map((b) => (
                    <SelectItem key={b.id} value={b.id}>
                      {b.bank}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </StepCard>

            <StepCard
              step={2}
              title="Account Details"
              subtitle="Use the following bank account to make your deposit."
            >
              {account ? (
                <div className="dp-field-surface flex h-[66px] items-center rounded-[11px] border border-border pr-[5px] pl-[10px]">
                  {account.bank === "AYA Bank" ? (
                    <AyaLogo />
                  ) : (
                    <BankIcon className="size-[37px] shrink-0 text-gold" />
                  )}
                  <div className="ml-[10px] shrink-0 text-center">
                    <p className="text-[14.5px] leading-[1.2] font-semibold text-foreground">
                      {account.bank}
                    </p>
                    <p className="mt-[3px] text-[6.5px] text-foreground">{account.tagline}</p>
                  </div>
                  <span className="mx-[10px] h-[44px] w-[1.5px] shrink-0 bg-gold" />
                  <div className="min-w-0 flex-1 whitespace-nowrap">
                    <p className="text-[7.5px] leading-[1.3] text-foreground/80">Account Name</p>
                    <p className="text-[9px] leading-[1.4] font-semibold text-foreground">
                      {account.name}
                    </p>
                    <p className="text-[7.5px] leading-[1.3] text-foreground/80">Account Number</p>
                    <p className="text-[9.5px] leading-[1.4] font-semibold text-foreground">
                      {account.number}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={copyAccount}
                    className="dp-blue-btn flex h-[27px] shrink-0 items-center gap-[6px] rounded-[8px] border border-brand-blue px-[8px] text-[9.5px] font-semibold text-foreground"
                  >
                    <Copy className="size-[12px]" strokeWidth={2.4} />
                    Copy
                  </button>
                </div>
              ) : (
                <div className="dp-field-surface flex h-[66px] items-center rounded-[11px] border border-border px-[12px]">
                  <p className="text-[9.5px] leading-[1.4] text-muted-foreground">
                    Please select your bank first to see the account details.
                  </p>
                </div>
              )}
            </StepCard>

            <StepCard
              step={3}
              title="Deposit Amount"
              subtitle="Enter the amount you want to deposit."
            >
              <div className="dp-field-surface flex h-[40px] items-center rounded-[10px] border border-border focus-within:border-gold">
                <CoinStack className="ml-[16px] h-[20px] w-[18px] shrink-0" />
                <input
                  inputMode="decimal"
                  aria-label="Deposit amount in USDT"
                  placeholder="Enter Amount (USDT)"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value.replace(/[^\d.,]/g, ""))}
                  className="h-full min-w-0 flex-1 bg-transparent px-[15px] text-[11.5px] text-foreground outline-hidden placeholder:text-muted-foreground"
                />
                <span className="flex h-full w-[46px] shrink-0 items-center justify-center border-l border-border text-[11px] font-medium text-foreground">
                  USDT
                </span>
              </div>
              {mmk && (
                <div className="dp-field-surface mt-[8px] flex min-h-[44px] items-center justify-between gap-[10px] rounded-[10px] border border-border py-[6px] pr-[6px] pl-[12px]">
                  <div className="min-w-0 flex-1">
                    <p className="text-[8px] leading-[1.3] text-foreground/80">
                      Amount to transfer
                    </p>
                    <p className="truncate text-[12px] leading-[1.35] font-semibold text-gold">
                      {mmk} MMK
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Copy amount to transfer"
                    onClick={copyMmk}
                    className="dp-blue-btn flex h-[27px] shrink-0 items-center gap-[6px] rounded-[8px] border border-brand-blue px-[8px] text-[9.5px] font-semibold text-foreground"
                  >
                    <Copy className="size-[12px]" strokeWidth={2.4} />
                    Copy
                  </button>
                </div>
              )}
            </StepCard>

            <StepCard
              step={4}
              title="Upload Payment Proof"
              subtitle="Please upload your bank transfer slip."
              gold
            >
              <div className="flex items-center">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png"
                  aria-label="Payment slip"
                  className="sr-only"
                  onChange={onFile}
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="ml-[3px] flex h-[64px] min-w-0 flex-1 items-center justify-center gap-[11px] rounded-[10px] border border-dashed border-gold px-2 text-left"
                >
                  {slip ? (
                    <Check className="size-[30px] shrink-0 text-gold" strokeWidth={2.2} />
                  ) : (
                    <CloudUpload className="size-[36px] shrink-0 text-gold" strokeWidth={1.7} />
                  )}
                  <span className="min-w-0">
                    <span className="block truncate text-[10.5px] font-semibold text-foreground">
                      {slip ? slip.name : "Click to Upload"}
                    </span>
                    <span className="mt-[3px] block text-[7.5px] text-foreground/90">
                      {slip ? "Tap to change file" : "JPG, PNG (Max 5MB)"}
                    </span>
                  </span>
                </button>
                <AppImage
                  loading="lazy"
                  src={slipUrl}
                  alt=""
                  width={1536}
                  height={1024}
                  className="-my-[14px] -mr-[14px] -ml-[2px] h-[88px] w-[132px] shrink-0 object-contain"
                />
              </div>
              <div className="dp-field-surface mt-[9px] flex h-[24px] items-center gap-[8px] rounded-full border border-border px-[8px]">
                <span className="flex size-[13px] shrink-0 items-center justify-center rounded-full bg-gold text-[9px] leading-none font-extrabold text-on-gold">
                  !
                </span>
                <p className="truncate text-[7.6px] text-gold">
                  Make sure the payment slip clearly shows the amount, date and your name.
                </p>
              </div>
            </StepCard>

            <button
              type="submit"
              disabled={submit.isPending}
              className="dp-gold-surface mx-[3px] mt-[1px] flex h-[44px] items-center justify-center gap-[8px] rounded-full text-[14px] font-bold text-on-gold transition-transform active:scale-[0.98]"
            >
              <Send className="size-[18px] fill-on-gold" strokeWidth={2} />
              {submit.isPending ? "Submitting…" : "Submit Order"}
            </button>

            <p className="mt-[4px] flex items-center justify-center gap-[5px] text-[8px] text-foreground/90">
              <ShieldCheck className="size-[13px] fill-gold text-on-gold" strokeWidth={2} />
              After submitting, our team will manually confirm your deposit.
            </p>
          </form>
        </div>
      </main>
    </DepositFrame>
  );
}
