import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeftRight,
  Download,
  Upload,
  type LucideIcon,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ProfileCard } from "@/components/ProfileCard";
import { ProfileMenu } from "@/components/ProfileMenu";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile — GoldVault Exchange" },
      {
        name: "description",
        content:
          "Your GoldVault Exchange account: wallet, balance, deposits, withdrawals and settings.",
      },
      { property: "og:title", content: "Profile — GoldVault Exchange" },
      {
        property: "og:description",
        content:
          "Your GoldVault Exchange account: wallet, balance, deposits, withdrawals and settings.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProfilePage,
});

const ACTIONS: { label: string; icon: LucideIcon; primary?: true; to?: "/withdraw" | "/deposit" }[] = [
  { label: "Deposit", icon: Download, primary: true, to: "/deposit" },
  { label: "Withdraw", icon: Upload, to: "/withdraw" },
  { label: "Transfer", icon: ArrowLeftRight },
];

// Layout only for now: the buttons and rows have no actions yet.
function ProfilePage() {
  return (
    <AppShell>
      <div className="-mx-1.5 -my-3 space-y-3.5">
        <ProfileCard />

        <div className="grid grid-cols-3 gap-2.5">
          {ACTIONS.map(({ label, icon: Icon, primary, to }) => {
            const className = `flex h-12 min-w-0 items-center justify-center gap-1.5 rounded-xl border border-primary/60 px-2 text-sm font-bold transition-transform active:scale-[0.97] ${
              primary
                ? "bg-gold-gradient text-primary-foreground shadow-gold"
                : "bg-panel-gradient text-foreground"
            }`;
            const body = (
              <>
                <Icon
                  className={`size-[1.15rem] shrink-0 ${primary ? "" : "text-primary"}`}
                  aria-hidden="true"
                />
                <span className="truncate">{label}</span>
              </>
            );
            return to ? (
              <Link key={label} to={to} className={className}>
                {body}
              </Link>
            ) : (
              <button key={label} type="button" className={className}>
                {body}
              </button>
            );
          })}
        </div>

        <ProfileMenu />
      </div>
    </AppShell>
  );
}
