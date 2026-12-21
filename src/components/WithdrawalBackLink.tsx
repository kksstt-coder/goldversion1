import { Link, useCanGoBack, useRouter } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";

export function WithdrawalBackLink() {
  const router = useRouter();
  const canGoBack = useCanGoBack();

  return (
    <Link
      to="/withdraw"
      replace
      aria-label="Back"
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
      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#0d1440]"
    >
      <ChevronLeft className="h-6 w-6" strokeWidth={2.5} />
    </Link>
  );
}
