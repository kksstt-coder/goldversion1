import { AppShell } from "@/components/AppShell";
import { createFileRoute } from "@tanstack/react-router";
import { WithdrawalBackLink } from "@/components/WithdrawalBackLink";
import { useState, type ReactNode } from "react";
import {
  Calculator,
  CircleDollarSign,
  Headset,
  Info,
  Network as NetworkIcon,
  QrCode,
  Send,
  ShieldCheck,
  Wallet,
} from "lucide-react";

import { AppImage } from "@/components/AppImage";
import { useWalletBalance, WalletBalance } from "@/components/WalletBalance";
import walletAsset from "@/assets/withdraw-wallet.webp";
import frameAsset from "@/assets/withdraw-frame.webp";
import trc20Asset from "@/assets/withdraw-usdt-trc20.png";
import erc20Asset from "@/assets/withdraw-usdt-erc20.png";
import bep20Asset from "@/assets/withdraw-usdt-bep20.png";
import { QrScanner } from "@/components/QrScanner";
import { extractWalletAddress } from "@/lib/wallet-qr";

export const Route = createFileRoute("/withdraw/crypto")({
  head: () => ({
    meta: [
      { title: "Crypto Withdrawal" },
      {
        name: "description",
        content:
          "Choose a network, enter your wallet address and amount to withdraw funds to your crypto wallet.",
      },
      { property: "og:title", content: "Crypto Withdrawal" },
      {
        property: "og:description",
        content:
          "Choose a network, enter your wallet address and amount to withdraw funds to your crypto wallet.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CryptoWithdrawal,
});

const GOLD = "var(--gold)";
const FEE = 2;

const NETWORKS = ["TRC20", "ERC20", "BEP20"] as const;
type Network = (typeof NETWORKS)[number];

const NETWORK_LOGOS: Record<Network, string> = {
  TRC20: trc20Asset,
  ERC20: erc20Asset,
  BEP20: bep20Asset,
};

const formatUsd = (value: number) => value.toLocaleString("en-US");

function CryptoWithdrawal() {
  const [network, setNetwork] = useState<Network>("TRC20");
  const [address, setAddress] = useState("");
  const [amount, setAmount] = useState("");
  const { balance } = useWalletBalance();
  const [scanning, setScanning] = useState(false);

  const amountValue = amount === "" ? 0 : Number(amount);
  const receive = Math.max(0, amountValue - FEE);

  return (
    <AppShell bare>
      <div className="deposit-theme flex min-h-dvh justify-center bg-navy-deep">
        <main className="relative flex min-h-dvh w-full max-w-[430px] flex-col overflow-hidden bg-background text-foreground">
          <AppImage
            src={frameAsset}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-fill"
          />

          <div className="relative flex flex-1 flex-col px-[14px] pb-10">
            <header className="grid grid-cols-[40px_minmax(0,1fr)_40px] items-center px-1 pt-3">
              <WithdrawalBackLink />
              <h1 className="truncate text-center text-[18px] font-semibold leading-none">
                Crypto Withdrawal
              </h1>
              <button
                type="button"
                aria-label="Support"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-border dp-field-surface"
              >
                <Headset className="h-[22px] w-[22px]" strokeWidth={2} />
              </button>
            </header>

            {/* Balance */}
            <section className="mt-3 grid h-[82px] grid-cols-[auto_1px_minmax(0,1fr)] items-center gap-4 rounded-[22px] border border-border dp-field-surface px-5">
              <AppImage
                src={walletAsset}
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
            <form className="mt-4 flex flex-col" onSubmit={(e) => e.preventDefault()} noValidate>
              <section
                className="overflow-hidden rounded-[22px] border-[1.5px] dp-glow-card"
                style={{ borderColor: GOLD }}
              >
                <div className="flex items-center gap-3.5 rounded-b-[18px] bg-secondary px-4 py-3">
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                    style={{ backgroundColor: GOLD }}
                  >
                    <Info className="h-[18px] w-[18px] text-on-gold" strokeWidth={2.5} />
                  </span>
                  <p className="min-w-0 text-[12.5px] leading-[1.3]">
                    Please enter your wallet address carefully.
                    <br />
                    <span className="text-foreground/85">Make sure the network is correct.</span>
                  </p>
                </div>

                <div className="flex flex-col gap-3 px-3 pb-3.5 pt-3">
                  <div>
                    <p
                      id="network-label"
                      className="flex items-center gap-3 pl-1 text-[13.5px] font-medium"
                    >
                      <NetworkIcon className="h-6 w-6 shrink-0" style={{ color: GOLD }} />
                      <span className="min-w-0 truncate">
                        Network <span className="text-destructive">*</span>
                      </span>
                    </p>
                    <div
                      role="radiogroup"
                      aria-labelledby="network-label"
                      className="mt-1.5 grid grid-cols-3 gap-2"
                    >
                      {NETWORKS.map((n) => {
                        const selected = network === n;
                        return (
                          <button
                            key={n}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            onClick={() => setNetwork(n)}
                            className="flex h-[42px] min-w-0 items-center justify-center gap-1.5 rounded-2xl border dp-field-surface text-[16px] font-medium"
                            style={{
                              borderColor: selected ? GOLD : "var(--border)",
                              color: selected ? GOLD : "var(--foreground)",
                            }}
                          >
                            <AppImage
                              src={NETWORK_LOGOS[n]}
                              alt=""
                              width={144}
                              height={144}
                              className="h-6 w-6 shrink-0"
                            />
                            {n}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <Field
                    id="wallet-address"
                    label="Wallet Address"
                    placeholder="Enter your wallet address"
                    value={address}
                    onChange={(v) => setAddress(v.trim())}
                    labelIcon={<Wallet className="h-6 w-6" />}
                    trailing={
                      <button
                        type="button"
                        onClick={() => setScanning(true)}
                        aria-label="Scan QR code"
                        className="-mr-2 flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground"
                      >
                        <QrCode className="h-5 w-5" />
                      </button>
                    }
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
                className="mt-2 grid h-[64px] grid-cols-[minmax(0,1fr)_1px_minmax(0,1fr)] items-center gap-2 rounded-[22px] border-[1.5px] dp-field-surface px-2.5"
                style={{ borderColor: GOLD }}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary">
                    <Calculator className="h-5 w-5" style={{ color: GOLD }} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] text-muted-foreground">Transaction Fee</p>
                    <p className="truncate text-[15px] font-medium" style={{ color: GOLD }}>
                      {formatUsd(FEE)} USD
                    </p>
                  </div>
                </div>
                <span className="h-9 w-px" style={{ backgroundColor: GOLD }} />
                <div className="flex min-w-0 items-center gap-2">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary">
                    <Wallet className="h-5 w-5 text-trade-up" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] text-muted-foreground">You Will Receive</p>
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
                className="dp-gold-surface mt-5 flex h-[52px] w-full items-center justify-center gap-3 rounded-full text-[17px] font-semibold text-on-gold"
                style={{ backgroundColor: GOLD }}
              >
                <Send className="h-5 w-5" strokeWidth={2.5} />
                Confirm Withdrawal
              </button>

              <div className="mx-auto mt-3 flex w-[90%] items-center gap-3 rounded-xl border border-border dp-field-surface px-4 py-2">
                <ShieldCheck className="h-6 w-6 shrink-0" style={{ color: GOLD }} />
                <p className="min-w-0 text-[12px] leading-[1.3] text-muted-foreground">
                  Your withdrawal request will be processed within{" "}
                  <span style={{ color: GOLD }}>1 – 24 hours</span>.
                </p>
              </div>
            </form>
          </div>
        </main>
        {scanning ? (
          <QrScanner
            onClose={() => setScanning(false)}
            onResult={(text) => {
              setAddress(extractWalletAddress(text));
              setScanning(false);
            }}
          />
        ) : null}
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
      <div className="mt-1.5 grid h-[42px] grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-2xl border border-border dp-field-surface px-3.5">
        <input
          id={id}
          type="text"
          {...(inputMode ? { inputMode } : {})}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete="off"
          className="h-full w-full min-w-0 bg-transparent text-[15px] text-foreground outline-hidden placeholder:text-muted-foreground"
        />
        {trailing}
      </div>
    </div>
  );
}
