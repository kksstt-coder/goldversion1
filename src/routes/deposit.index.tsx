import { DepositFrame, DepositBack } from "@/components/DepositFrame";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Bitcoin, Check, ChevronLeft, ChevronRight, Headset } from "lucide-react";
import { useState } from "react";

import { AppImage } from "@/components/AppImage";
import bankUrlAsset from "@/assets/withdraw-bank.webp.asset.json";
const bankUrl = bankUrlAsset.url;
import walletUrlAsset from "@/assets/deposit-wallet.webp.asset.json";
const walletUrl = walletUrlAsset.url;
import wavesUrlAsset from "@/assets/withdraw-frame.webp.asset.json";
const wavesUrl = wavesUrlAsset.url;

export const Route = createFileRoute("/deposit/")({
  head: () => ({
    meta: [
      { title: "Deposit — Choose Deposit Method" },
      {
        name: "description",
        content: "Select how you want to deposit funds: cryptocurrency or bank transfer.",
      },
      { property: "og:title", content: "Deposit — Choose Deposit Method" },
      {
        property: "og:description",
        content: "Select how you want to deposit funds: cryptocurrency or bank transfer.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DepositPage,
});

type Method = "crypto" | "banking";

const methods = [
  {
    id: "crypto",
    title: "Crypto",
    description: "Deposit via cryptocurrency",
    image: null,
  },
  {
    id: "banking",
    title: "Banking",
    description: "Deposit via bank transfer",
    image: bankUrl,
  },
] satisfies ReadonlyArray<{ id: Method; image: string | null } & Record<string, unknown>>;

const continueClass =
  "dp-gold-surface relative mt-6 flex h-[52px] w-full shrink-0 items-center justify-center gap-3 rounded-full text-[19px] font-semibold text-on-gold";

function DepositPage() {
  const [selected, setSelected] = useState<Method>("crypto");

  return (
    <DepositFrame>
      <div className="bg-background">
        <main className="relative mx-auto flex h-dvh min-h-[560px] w-full max-w-[430px] flex-col overflow-hidden bg-background px-[15px] pb-6 pt-4 text-foreground">
          <AppImage
            src={wavesUrl}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full select-none"
          />

          <header className="relative grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
            <DepositBack
              method
              aria-label="Back"
              className="dp-field-surface flex size-11 shrink-0 items-center justify-center rounded-full border border-border"
            >
              <ChevronLeft className="size-6" strokeWidth={2.5} />
            </DepositBack>
            <h1 className="truncate text-center text-2xl font-semibold">Deposit</h1>
            <button
              type="button"
              aria-label="Support"
              className="dp-field-surface flex size-11 shrink-0 items-center justify-center rounded-full border border-border"
            >
              <Headset className="size-6" />
            </button>
          </header>

          <AppImage
            src={walletUrl}
            alt="Wallet with a coin and a deposit arrow"
            width={1230}
            height={1278}
            loading="eager"
            fetchPriority="high"
            className="relative mx-auto mt-3 max-h-[clamp(120px,28dvh,220px)] min-h-0 w-full flex-1 object-contain"
          />

          <div className="relative mt-3 text-center">
            <h2 className="text-2xl font-semibold">Choose Deposit Method</h2>
            <p className="mt-1 text-base text-muted-foreground">
              Select how you want to deposit funds
            </p>
          </div>

          <div role="radiogroup" aria-label="Deposit method" className="relative mt-5 space-y-3">
            {methods.map(({ id, title, description, image }) => {
              const active = selected === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setSelected(id)}
                  className={`grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-[18px] px-4 py-3 text-left ${
                    active ? "dp-glow-card-gold" : "dp-glow-card"
                  }`}
                >
                  {image ? (
                    <AppImage src={image} alt="" className="size-14 shrink-0 object-contain" />
                  ) : (
                    <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-bitcoin text-foreground">
                      <Bitcoin className="size-8" strokeWidth={2.5} />
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="block truncate text-xl font-semibold">{title}</span>
                    <span className="mt-1 block truncate text-sm text-muted-foreground">
                      {description}
                    </span>
                  </span>
                  {active ? (
                    <span className="dp-gold-surface flex size-8 shrink-0 items-center justify-center rounded-full text-on-gold">
                      <Check className="size-5" strokeWidth={3.5} />
                    </span>
                  ) : (
                    <span className="size-8 shrink-0 rounded-full border-2 border-muted-foreground" />
                  )}
                </button>
              );
            })}
          </div>

          <Link
            to={selected === "crypto" ? "/deposit/crypto" : "/deposit/banking"}
            className={continueClass}
          >
            Continue
            <ChevronRight className="size-6" strokeWidth={3} />
          </Link>
        </main>
      </div>
    </DepositFrame>
  );
}
