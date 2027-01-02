import { useId, useState } from "react";
import { AppImage } from "@/components/AppImage";
import type { DepositBank } from "@/lib/deposit";

export function BankIcon({ className }: { className?: string }) {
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

function AyaLogo({ className = "size-[37px]" }: { className?: string }) {
  const clipId = `aya-${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 40 40" className={`${className} shrink-0`} aria-hidden="true">
      <defs>
        <clipPath id={clipId}>
          <circle cx="20" cy="20" r="20" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect width="40" height="40" fill="#c8102e" />
        <path d="M-2 34 L20 12 L42 34 L42 42 L-2 42 Z" fill="#fff" />
        <path d="M0 40 L20 19 L40 40 Z" fill="#5b9bea" />
        <path d="M14 11 q3 -4 7 -2 q5 -3 7 2 q-1 6 -7 6 q-6 2 -7 -6 Z" fill="#fff" />
      </g>
    </svg>
  );
}

export function BankLogo({ bank, className }: { bank: DepositBank; className: string }) {
  const [failedLogo, setFailedLogo] = useState<string | null>(null);
  const failed = failedLogo === bank.logo;

  if (bank.logo && !failed) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ${className}`}
      >
        <AppImage
          src={bank.logo}
          alt={`${bank.bank} logo`}
          width={40}
          height={40}
          loading="lazy"
          decoding="async"
          className="size-full object-contain"
          onError={() => setFailedLogo(bank.logo)}
        />
      </span>
    );
  }
  if (bank.bank === "AYA Bank") return <AyaLogo className={className} />;
  return <BankIcon className={`${className} shrink-0 text-gold`} />;
}
