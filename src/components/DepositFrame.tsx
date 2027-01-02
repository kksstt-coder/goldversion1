import type { ReactNode } from "react";
import { Link, useCanGoBack, useRouter } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";

export function DepositFrame({ children }: { children: ReactNode }) {
  return (
    <AppShell bare>
      <div className="deposit-theme">
        {children}
      </div>
    </AppShell>
  );
}

export function DepositBack({
  children,
  className,
  method = false,
  fallback = method ? "/" : "/deposit",
}: {
  children: ReactNode;
  className: string;
  method?: boolean;
  /** Where Back goes when the page was opened directly. */
  fallback?: "/" | "/deposit" | "/profile";
}) {
  const router = useRouter();
  const canGoBack = useCanGoBack();
  return (
    <Link
      to={fallback}
      replace
      aria-label="Back"
      className={className}
      onClick={(event) => {
        if (
          canGoBack &&
          event.button === 0 &&
          !event.metaKey &&
          !event.ctrlKey &&
          !event.shiftKey &&
          !event.altKey
        ) {
          event.preventDefault();
          router.history.back();
        }
      }}
    >
      {children}
    </Link>
  );
}
