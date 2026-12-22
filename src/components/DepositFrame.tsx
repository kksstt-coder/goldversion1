import type { ReactNode } from "react";
import { Link, useCanGoBack, useRouter } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { Toaster } from "@/components/ui/sonner";

export function DepositFrame({ children }: { children: ReactNode }) {
  return (
    <AppShell bare>
      <div className="deposit-theme">
        {children}
        <Toaster position="top-center" theme="dark" />
      </div>
    </AppShell>
  );
}

export function DepositBack({
  children,
  className,
  method = false,
}: {
  children: ReactNode;
  className: string;
  method?: boolean;
}) {
  const router = useRouter();
  const canGoBack = useCanGoBack();
  return (
    <Link
      to={method ? "/" : "/deposit"}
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
