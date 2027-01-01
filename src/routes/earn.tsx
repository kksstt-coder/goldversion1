import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  ChevronRight,
  Gem,
  Gift,
  Headset,
  Lock,
  ShieldCheck,
  Star,
  Wallet,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { AppImage } from "@/components/AppImage";
import heroArt from "@/assets/earn-growth-coins.webp.asset.json";
import diamondArt from "@/assets/earn-plan-diamond.webp.asset.json";
import goldArt from "@/assets/earn-plan-gold.webp.asset.json";
import royalArt from "@/assets/earn-plan-royal.webp.asset.json";
import giftArt from "@/assets/earn-reward-gift.webp.asset.json";

export const Route = createFileRoute("/earn")({
  head: () => ({
    meta: [
      { title: "Earn — GoldVault Exchange" },
      {
        name: "description",
        content:
          "GoldVault Exchange investment plans and portfolio overview. Invest smart today, for a better tomorrow.",
      },
      { property: "og:title", content: "Earn — GoldVault Exchange" },
      { property: "og:description", content: "Invest smart today, for a better tomorrow." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EarnPage,
});

type Plan = {
  name: string;
  dailyReturn: string;
  duration: string;
  minInvestment: string;
  image: string;
  popular?: true;
};

const plans: Plan[] = [
  {
    name: "Royal Plan",
    dailyReturn: "2.0%",
    duration: "30 Days",
    minInvestment: "$50",
    image: royalArt.url,
    popular: true,
  },
  {
    name: "Diamond Plan",
    dailyReturn: "1.8%",
    duration: "45 Days",
    minInvestment: "$100",
    image: diamondArt.url,
  },
  {
    name: "Gold Plan",
    dailyReturn: "1.5%",
    duration: "60 Days",
    minInvestment: "$200",
    image: goldArt.url,
  },
];

const features: { icon: LucideIcon; label: string }[] = [
  { icon: Zap, label: "Instant Activation" },
  { icon: Lock, label: "Top-Level Security" },
  { icon: Headset, label: "24/7 Support" },
  { icon: Gift, label: "Exclusive Rewards" },
];

// Layout only, as in the imported design: sample figures, and the buttons have no actions yet.
function EarnPage() {
  return (
    <AppShell compact>
      <div className="-mx-1.5 flex flex-col gap-2.5">
        <Hero />
        <Portfolio />
        <Plans />
        <WhyChoose />
      </div>
    </AppShell>
  );
}

function Hero() {
  return (
    <section className="earn-panel relative flex min-h-[132px] overflow-hidden rounded-3xl">
      <AppImage
        src={heroArt.url}
        alt="Gold coins, a rising chart and a growing seedling"
        width={1200}
        height={675}
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-cover object-right"
      />
      <div className="absolute inset-0 bg-linear-to-r from-background/90 via-background/40 to-transparent" />
      <div className="relative flex w-full flex-col justify-center px-4 py-3">
        <h1 className="text-[19px] leading-[1.15] font-semibold tracking-tight">
          Your Financial
          <span className="earn-gold-text block font-extrabold">Growth Partner</span>
        </h1>
        <p className="mt-1 text-[11px] leading-tight text-foreground/90">
          Invest smart today,
          <br />
          for a better tomorrow.
        </p>
        <button
          type="button"
          className="earn-gold-button mt-2 inline-flex w-fit items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-transform hover:scale-[1.03]"
        >
          Start Investing
          <ChevronRight className="size-3.5" strokeWidth={2.5} />
        </button>
      </div>
    </section>
  );
}

function Portfolio() {
  return (
    <section className="earn-panel rounded-3xl px-3 py-2.5" aria-labelledby="earn-portfolio">
      <div className="flex items-center justify-between gap-3">
        <h2 id="earn-portfolio" className="flex min-w-0 items-center gap-2 text-sm font-semibold">
          <BarChart3 className="size-4 shrink-0 text-primary" strokeWidth={3} />
          <span className="truncate">Portfolio Overview</span>
        </h2>
        <button
          type="button"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 text-[10px] font-medium text-primary"
        >
          View Details
          <ArrowRight className="size-3.5" />
        </button>
      </div>

      <div className="mt-2 grid grid-cols-3 divide-x divide-border">
        <div className="min-w-0 pr-2">
          <p className="text-[10px] text-muted-foreground">Total Investment</p>
          <p className="text-[15px] leading-tight font-bold tracking-tight">$1,250.00</p>
          <div className="flex items-end justify-between gap-1">
            <Change value="+12.5%" />
            <svg viewBox="0 0 60 30" className="h-4 w-9 text-success" aria-hidden="true">
              <path
                d="M0 28 10 20l7 4 9-10 7 5 9-11 6 4 12-11v29H0z"
                fill="currentColor"
                fillOpacity="0.3"
              />
              <path
                d="M0 28 10 20l7 4 9-10 7 5 9-11 6 4 12-11"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              />
            </svg>
          </div>
        </div>
        <div className="min-w-0 px-2">
          <p className="text-[10px] text-muted-foreground">Total Earnings</p>
          <p className="text-[15px] leading-tight font-bold tracking-tight text-success">+$125.00</p>
          <Change value="+10.0%" />
        </div>
        <div className="flex min-w-0 flex-col justify-center pl-2">
          <p className="flex items-center gap-1 text-[10px] whitespace-nowrap text-foreground/90">
            <Wallet className="size-3 shrink-0 text-primary" />
            Available Balance
          </p>
          <p className="text-[15px] leading-tight font-bold tracking-tight text-primary">$1,375.00</p>
        </div>
      </div>
    </section>
  );
}

function Change({ value }: { value: string }) {
  return (
    <p className="flex items-center gap-0.5 text-[10px] font-medium text-success">
      <ArrowUpRight className="size-3" />
      {value}
    </p>
  );
}

function Plans() {
  return (
    <section className="flex flex-col gap-2" aria-labelledby="earn-plans">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <Gem className="size-7 shrink-0 text-primary" strokeWidth={1.75} />
          <div className="min-w-0">
            <h2 id="earn-plans" className="truncate text-sm leading-tight font-semibold">
              Investment Plans
            </h2>
            <p className="truncate text-[10px] leading-tight text-foreground/85">
              Choose the plan that fits your goals.
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center rounded-full border border-gold-line text-[10px] font-medium">
          <button type="button" className="earn-gold-button rounded-full px-2.5 py-1 font-semibold">
            Popular
          </button>
          <button type="button" className="inline-flex items-center gap-1 px-2 py-1">
            All Plans
            <ArrowRight className="size-3.5 text-primary" />
          </button>
        </div>
      </div>

      {plans.map((plan) => (
        <PlanCard key={plan.name} plan={plan} />
      ))}
    </section>
  );
}

function PlanCard({ plan }: { plan: Plan }) {
  return (
    <article className="earn-panel relative grid grid-cols-[27%_minmax(0,1fr)_auto] items-stretch overflow-hidden rounded-2xl">
      <div className="relative min-h-[84px]">
        <AppImage
          src={plan.image}
          alt=""
          width={480}
          height={480}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
        {plan.popular ? (
          <span className="earn-gold-button absolute top-0 left-0 flex items-center gap-1 rounded-br-2xl px-2 py-1 text-[9px] font-semibold whitespace-nowrap">
            <Star className="size-2.5 fill-current" />
            Most Popular
          </span>
        ) : null}
      </div>

      <div className="flex min-w-0 flex-col justify-center px-3 py-2">
        <h3 className="truncate text-[13px] leading-tight font-semibold">{plan.name}</h3>
        <div className="flex items-baseline gap-1.5">
          <p className="text-[10px] leading-tight text-foreground/85">Daily Return</p>
          <p className="text-sm leading-tight font-bold text-primary">{plan.dailyReturn}</p>
        </div>
        <div className="mt-1 grid grid-cols-2 divide-x divide-border border-t border-border pt-1">
          <div className="pr-1.5">
            <p className="text-[9px] leading-tight text-muted-foreground">Duration</p>
            <p className="text-[11px] leading-tight font-medium whitespace-nowrap">{plan.duration}</p>
          </div>
          <div className="pl-1.5">
            <p className="text-[9px] leading-tight tracking-tighter whitespace-nowrap text-muted-foreground">
              Min. Investment
            </p>
            <p className="text-[11px] leading-tight font-semibold text-primary">{plan.minInvestment}</p>
          </div>
        </div>
      </div>

      <div className="flex items-center border-l border-border px-2">
        <button
          type="button"
          aria-label={`Invest now in ${plan.name}`}
          className={`inline-flex items-center gap-0.5 rounded-full px-2 py-1.5 text-[11px] font-semibold whitespace-nowrap transition-transform hover:scale-[1.04] ${
            plan.popular ? "earn-gold-button" : "border border-primary text-primary"
          }`}
        >
          Invest Now
          <ChevronRight className="size-3.5" strokeWidth={2.5} />
        </button>
      </div>
    </article>
  );
}

function WhyChoose() {
  return (
    <section className="earn-panel relative overflow-hidden rounded-3xl">
      <AppImage
        src={giftArt.url}
        alt=""
        width={1000}
        height={563}
        loading="lazy"
        className="absolute inset-y-0 right-0 h-full w-3/5 object-cover object-[78%_center]"
      />
      <div className="absolute inset-0 bg-linear-to-r from-ink via-ink/70 via-55% to-transparent" />
      <div className="relative px-3 py-2.5">
        <h2 className="flex items-center gap-1.5 text-xs font-semibold text-primary">
          <ShieldCheck className="size-4 shrink-0" />
          Why Choose GoldVault Exchange?
        </h2>
        <ul className="mt-2 grid w-[68%] grid-cols-4 divide-x divide-border">
          {features.map(({ icon: Icon, label }) => (
            <li key={label} className="flex flex-col items-center gap-0.5 px-1 text-center">
              <Icon className="size-3.5 text-primary" />
              <span className="text-[9px] leading-tight">{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
