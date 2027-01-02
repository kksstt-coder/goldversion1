import { createFileRoute, Link, useCanGoBack, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useWallet } from "@/lib/wallet-context";
import {
  formatUsdt,
  type DepositRecord,
  type DepositStatus,
  type WithdrawalRecord,
} from "@/lib/wallet-activity";
import { depositRecordsQuery, withdrawalRecordsQuery } from "@/lib/wallet-activity-query";

export const Route = createFileRoute("/orders")({
  head: () => ({
    meta: [
      { title: "My Orders — GoldVault Exchange" },
      {
        name: "description",
        content: "Your GoldVault deposit and withdrawal orders and their current status.",
      },
      { property: "og:title", content: "My Orders — GoldVault Exchange" },
      {
        property: "og:description",
        content: "Your GoldVault deposit and withdrawal orders and their current status.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OrdersPage,
});

const STATUS_STYLE: Record<DepositStatus, string> = {
  Pending: "border-primary/60 bg-primary/15 text-primary",
  Successful: "border-success bg-success/30 text-foreground",
  Failed: "border-destructive/60 bg-destructive/15 text-destructive",
  Expired: "border-border bg-muted text-muted-foreground",
};

const submittedTime = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function OrdersPage() {
  const { address } = useWallet();
  const router = useRouter();
  const canGoBack = useCanGoBack();
  const deposits = useQuery(depositRecordsQuery(address));
  const withdrawals = useQuery(withdrawalRecordsQuery(address));

  return (
    <AppShell>
      <div className="-mx-1.5 -my-3 space-y-4">
        <div className="flex items-center gap-3">
          <Link
            to="/profile"
            replace
            aria-label="Back"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-gold-line bg-panel-gradient text-primary"
            onClick={(event) => {
              if (!canGoBack || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
                return;
              event.preventDefault();
              router.history.back();
            }}
          >
            <ChevronLeft className="size-5" aria-hidden="true" />
          </Link>
          <h1 className="truncate text-xl font-extrabold">My Orders</h1>
        </div>

        <OrderSection id="deposit-orders" title="Deposit" query={deposits} />
        <OrderSection id="withdrawal-orders" title="Withdrawal" query={withdrawals} />
      </div>
    </AppShell>
  );
}

function OrderSection({
  id,
  title,
  query: { data: orders, isError, refetch },
}: {
  id: string;
  title: "Deposit" | "Withdrawal";
  query: {
    data: (DepositRecord | WithdrawalRecord)[] | undefined;
    isError: boolean;
    refetch: () => unknown;
  };
}) {
  return (
    <section aria-labelledby={id} className="space-y-3">
      <h2 id={id} className="text-base font-bold text-primary">
        {title}
      </h2>
      {orders ? (
        orders.length > 0 ? (
          <ul className="space-y-3">
            {orders.map((order) => (
              <OrderRow key={order.orderId} kind={title} order={order} />
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border border-gold-line bg-panel-gradient px-4 py-8 text-center text-sm text-muted-foreground">
            No {title.toLowerCase()} orders yet
          </p>
        )
      ) : isError ? (
        <div className="rounded-2xl border border-gold-line bg-panel-gradient px-4 py-6 text-center text-sm text-muted-foreground">
          <p>Orders could not be loaded.</p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-3 h-10 rounded-xl bg-gold-gradient px-5 font-bold text-primary-foreground"
          >
            Try again
          </button>
        </div>
      ) : (
        <div
          role="status"
          aria-label={`Loading ${title.toLowerCase()} orders`}
          className="space-y-3"
        >
          {[0, 1, 2].map((row) => (
            <div
              key={row}
              className="h-[6.6rem] animate-pulse rounded-2xl border border-gold-line bg-panel-gradient motion-reduce:animate-none"
            />
          ))}
        </div>
      )}
    </section>
  );
}

function OrderRow({
  kind,
  order,
}: {
  kind: "Deposit" | "Withdrawal";
  order: DepositRecord | WithdrawalRecord;
}) {
  return (
    <li className="rounded-2xl border border-gold-line bg-panel-gradient p-3.5">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-bold">
            {order.method} {kind}
          </p>
          <p className="truncate text-xs text-muted-foreground">{order.source}</p>
        </div>
        <span
          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLE[order.status]}`}
        >
          {order.status}
        </span>
      </div>
      <p className="mt-1.5 text-lg leading-tight font-extrabold break-words text-primary">
        {formatUsdt(order.usdAmount)} USDT
      </p>
      <div className="mt-1.5 flex flex-wrap justify-between gap-x-3 text-[11px] text-muted-foreground">
        <span>{order.orderId}</span>
        <time dateTime={order.submittedAt}>
          {submittedTime.format(new Date(order.submittedAt))}
        </time>
      </div>
    </li>
  );
}
