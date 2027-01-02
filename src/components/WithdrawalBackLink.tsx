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
      className="dp-header-control"
    >
      <ChevronLeft className="size-[19px]" strokeWidth={2.5} />
    </Link>
  );
}
