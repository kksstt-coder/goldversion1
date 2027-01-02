import { AppShell } from "@/components/AppShell";
import { createFileRoute, Link, useCanGoBack, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { Bitcoin, Check, ChevronLeft, ChevronRight, Headset } from "lucide-react";

import { AppImage } from "@/components/AppImage";
import walletAsset from "@/assets/withdraw-wallet.webp";
import bankAsset from "@/assets/withdraw-bank.webp";
import frameAsset from "@/assets/withdraw-frame.webp";

export const Route = createFileRoute("/withdraw/")({
  head: () => ({
    meta: [
      { title: "Withdrawal — Choose Withdrawal Method" },
      {
        name: "description",
        content: "Select how you want to withdraw your funds: bank account or crypto wallet.",
      },
      { property: "og:title", content: "Withdrawal — Choose Withdrawal Method" },
      {
        property: "og:description",
        content: "Select how you want to withdraw your funds: bank account or crypto wallet.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

type Method = "banking" | "crypto";

function Index() {
  const router = useRouter();
  const canGoBack = useCanGoBack();
  const [method, setMethod] = useState<Method>("banking");

  return (
    <AppShell bare>
      <div className="deposit-theme flex min-h-dvh justify-center bg-navy-deep">
        <main className="relative flex h-dvh min-h-[560px] w-full max-w-[430px] flex-col overflow-hidden bg-background text-foreground">
          <AppImage
            src={frameAsset}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-fill"
          />

          <div className="relative flex min-h-0 flex-1 flex-col px-[15px] pb-6">
            <header className="grid grid-cols-[44px_minmax(0,1fr)_44px] items-center gap-3 pt-4">
              <button
                type="button"
                aria-label="Back"
                onClick={() => {
                  if (canGoBack) router.history.back();
                  else void router.navigate({ to: "/", replace: true });
                }}
                className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border dp-field-surface"
              >
                <ChevronLeft className="h-6 w-6" strokeWidth={2.5} />
              </button>
              <h1 className="truncate text-center text-2xl font-semibold">
                Withdrawal
              </h1>
              <button
                type="button"
                aria-label="Support"
                className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border dp-field-surface"
              >
                <Headset className="size-6" strokeWidth={2} />
              </button>
            </header>

            <AppImage
              src={walletAsset}
              alt="Wallet with a gold coin"
              width={1536}
              height={1024}
              loading="eager"
              fetchPriority="high"
              className="mx-auto mt-3 max-h-[clamp(120px,28dvh,220px)] min-h-0 w-full flex-1 object-contain"
            />

            <h2 className="mt-3 text-center text-2xl font-semibold">
              Choose Withdrawal Method
            </h2>
            <p className="mt-1 text-center text-base text-muted-foreground">
              Select how you want to withdraw your funds
            </p>

            <div
              role="radiogroup"
              aria-label="Withdrawal method"
              className="mt-5 flex flex-col gap-3"
            >
              <MethodCard
                selected={method === "banking"}
                onSelect={() => setMethod("banking")}
                title="Banking"
                subtitle="Withdraw to your bank account"
                icon={
                  <AppImage
                    src={bankAsset}
                    alt=""
                    width={1536}
                    height={1024}
                    className="size-14 shrink-0 object-contain"
                  />
                }
              />
              <MethodCard
                selected={method === "crypto"}
                onSelect={() => setMethod("crypto")}
                title="Crypto"
                subtitle="Withdraw to your crypto wallet"
                icon={
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-bitcoin">
                    <Bitcoin className="h-8 w-8 text-foreground" strokeWidth={2.5} />
                  </span>
                }
              />
            </div>

            <Link
              to={method === "banking" ? "/withdraw/banking" : "/withdraw/crypto"}
              className="dp-gold-surface mt-6 flex h-[52px] w-full shrink-0 items-center justify-center gap-3 rounded-full text-[19px] font-semibold text-on-gold"
            >
              Continue
              <ChevronRight className="h-6 w-6" strokeWidth={2.5} />
            </Link>
          </div>
        </main>
      </div>
    </AppShell>
  );
}

function MethodCard({
  selected,
  onSelect,
  title,
  subtitle,
  icon,
}: {
  selected: boolean;
  onSelect: () => void;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-[18px] px-4 py-3 text-left ${selected ? "dp-glow-card-gold" : "dp-glow-card"}`}
    >
      <span className="flex size-14 shrink-0 items-center justify-center">{icon}</span>
      <span className="min-w-0">
        <span className="block truncate text-[20px] font-semibold leading-tight">{title}</span>
        <span className="mt-1 block text-sm leading-[1.3] text-muted-foreground">{subtitle}</span>
      </span>
      {selected ? (
        <span
          className="dp-gold-surface flex size-8 shrink-0 items-center justify-center rounded-full"
        >
          <Check className="size-5 text-on-gold" strokeWidth={3.5} />
        </span>
      ) : (
        <span className="size-8 shrink-0 rounded-full border-2 border-muted-foreground" />
      )}
    </button>
  );
}
