import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { AppImage } from "@/components/AppImage";
import type { KycStatus } from "@/lib/kyc";
import { kycStatusQuery } from "@/lib/kyc-query";
import { useWallet } from "@/lib/wallet-context";
import kycBg from "@/assets/kyc-card-background.webp";

const GOLD = "url(#profile-menu-gold)";
const CUTOUT = "var(--navy-deep)";

const outline = {
  fill: "none",
  stroke: GOLD,
  strokeWidth: 2.4,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const MENU: { title: string; icon: ReactNode; to?: "/orders" }[] = [
  {
    title: "My Orders",
    to: "/orders",
    icon: (
      <g {...outline}>
        <rect x="4" y="4" width="24" height="24" rx="3.5" />
        <path d="M9.5 11h13M9.5 16h13M9.5 21h13" />
      </g>
    ),
  },
  {
    title: "My Rewards",
    icon: (
      <>
        <path
          {...outline}
          d="M16 9.5C14 4 9 2.5 8.5 6c-.3 2.5 3.5 3.5 7.5 3.500ZM16 9.500C18 4 23 2.5 23.5 6c.3 2.5-3.5 3.5-7.5 3.500Z"
        />
        <path
          fill={GOLD}
          d="M4 10h10.700v6H3a1 1 0 0 1-1-1v-3a2 2 0 0 1 2-2ZM17.3 10H28a2 2 0 0 1 2 2v3a1 1 0 0 1-1 1H17.300ZM4.5 17.500h10.200V29H6.500a2 2 0 0 1-2-2ZM17.3 17.500h10.200V27a2 2 0 0 1-2 2h-8.200Z"
        />
      </>
    ),
  },
  {
    title: "Security Center",
    icon: (
      <>
        <path {...outline} d="M16 2.500c3.5 2.7 7.5 4 12 4.200V15c0 7-4.5 11.8-12 14.500C8.5 26.8 4 22 4 15V6.700c4.5-.2 8.5-1.5 12-4.200Z" />
        <path {...outline} strokeWidth={2} d="M12.8 14.500v-2.300a3.2 3.2 0 0 1 6.4 0v2.3" />
        <rect x="10.8" y="14" width="10.4" height="8" rx="1.6" fill={GOLD} />
        <path d="M16 17v2.2" stroke={CUTOUT} strokeWidth="1.8" strokeLinecap="round" />
      </>
    ),
  },
  {
    title: "Customer Support",
    icon: (
      <>
        <path {...outline} strokeWidth={2.8} d="M5.5 16v-2a10.5 10.5 0 0 1 21 0v2M26.5 22c0 3-2.5 5-6 5.3" />
        <rect x="2" y="14.5" width="6.5" height="10" rx="2.8" fill={GOLD} />
        <rect x="23.5" y="14.5" width="6.5" height="10" rx="2.8" fill={GOLD} />
        <rect x="12" y="25" width="10" height="4.8" rx="2.2" fill={GOLD} />
      </>
    ),
  },
  {
    title: "Notifications",
    icon: (
      <>
        <circle cx="16" cy="4.3" r="1.9" {...outline} strokeWidth={1.8} />
        <path
          fill={GOLD}
          d="M16 5.500c5.5 0 9 4 9 9.5 0 4.5 1.2 6.5 3.3 8.3 1 .9.5 2.2-.8 2.200h-23c-1.3 0-1.8-1.3-.8-2.200C5.8 21.5 7 19.5 7 15c0-5.5 3.5-9.5 9-9.500ZM12.5 27h7a3.5 3.5 0 0 1-7 0Z"
        />
      </>
    ),
  },
  {
    title: "Language",
    icon: (
      <g {...outline}>
        <circle cx="16" cy="16" r="12.5" />
        <path d="M3.5 16h25M16 3.500c7 7.5 7 17.5 0 25M16 3.500c-7 7.5-7 17.5 0 25" />
      </g>
    ),
  },
];

const KYC_LABEL: Record<KycStatus, string> = {
  none: "Verify Now",
  pending: "In Review",
  approved: "Verified",
  rejected: "Verify Again",
};

/** KYC card and account rows on Profile. Only KYC and My Orders are linked so far. */
export function ProfileMenu() {
  const { address } = useWallet();
  const { data: kyc = "none" } = useQuery(kycStatusQuery(address));
  return (
    <div className="space-y-3">
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <linearGradient id="profile-menu-gold" gradientUnits="userSpaceOnUse" x1="0" y1="2" x2="0" y2="30">
            <stop offset="0" stopColor="var(--gold-light)" />
            <stop offset="0.55" stopColor="var(--gold)" />
            <stop offset="1" stopColor="var(--gold-deep)" />
          </linearGradient>
        </defs>
      </svg>

      <section
        aria-label="KYC Verification"
        className="relative isolate grid aspect-[1200/243] grid-cols-[minmax(0,1fr)_auto] items-center gap-1.5 overflow-hidden rounded-[4.6%/22.8%] bg-ink pr-[3.2%] pl-[24%] shadow-[0_0_14px_-2px_var(--gold-line)]"
      >
        <AppImage
          src={kycBg}
          alt=""
          width={1200}
          height={243}
          decoding="async"
          className="absolute inset-0 -z-10 size-full"
        />
        <div className="min-w-0">
          <h2 className="text-[0.95rem] leading-tight font-bold whitespace-nowrap italic min-[390px]:text-lg">
            <span className="font-extrabold text-primary">KYC</span> Verification
          </h2>
          <p className="mt-0.5 text-[10px] leading-tight text-balance min-[390px]:text-[11px]">
            Verify your identity to unlock all features
          </p>
        </div>
        <Link
          to="/kyc"
          className="relative inline-flex h-8 items-center gap-0.5 rounded-full bg-gold-gradient pr-1.5 pl-2.5 text-[11px] font-bold whitespace-nowrap text-primary-foreground shadow-gold transition-transform after:absolute after:-inset-2 active:scale-[0.97] min-[390px]:h-9 min-[390px]:pr-2 min-[390px]:pl-3 min-[390px]:text-xs"
        >
          {KYC_LABEL[kyc]}
          <ChevronRight className="size-3.5 shrink-0" strokeWidth={3} aria-hidden="true" />
        </Link>
      </section>

      <ul className="space-y-3">
        {MENU.map(({ title, icon, to }) => {
          const className =
            "grid h-[3.9rem] w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-6 rounded-[1.35rem] border border-primary/65 bg-panel-gradient pr-5 pl-5 text-left transition-colors active:border-primary";
          const body = (
            <>
              <svg viewBox="0 0 32 32" className="size-9 shrink-0" aria-hidden="true">
                {icon}
              </svg>
              <span className="truncate text-lg font-semibold">{title}</span>
              <ChevronRight className="size-6 shrink-0 text-foreground" strokeWidth={2.75} aria-hidden="true" />
            </>
          );
          return (
            <li key={title}>
              {to ? (
                <Link to={to} className={className}>
                  {body}
                </Link>
              ) : (
                <button type="button" className={className}>
                  {body}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
