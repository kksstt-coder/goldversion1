import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";

const ICONS = {
  Home: (
    <>
      {" "}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z" />
        <path d="M9 21V12h6v9" />
      </svg>{" "}
    </>
  ),
  Markets: (
    <>
      {" "}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="m3 17 6-6 4 4 8-8M15 7h6v6" />
      </svg>{" "}
    </>
  ),
  Vault: (
    <>
      <span className="gv-coin">
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <path d="m20 5 17 8-17 8L3 13Z" fill="currentColor" />
          <path
            d="m3 20 17 8 17-8M3 27l17 8 17-8"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </>
  ),
  Earn: (
    <>
      <svg
        viewBox="0 0 32 32"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M9 12 16 6l5 4 7-7m-6 0h6v6M3 19h5v10H3zM8 21l5-3 7 2c3 1 1 4-1 4h-5m-6 3 10 3 10-6c2-2 0-4-2-3l-6 3" />
      </svg>
    </>
  ),
  Profile: (
    <>
      {" "}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="8" r="4" />
        <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
      </svg>{" "}
    </>
  ),
};

/** Matches the supplied navigation; unassigned destinations only select the button. */
export function GoldVaultNavigation() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [selection, setSelection] = useState<{ page: "Vault" | "Earn"; pathname: string } | null>(
    null,
  );
  const selected = selection?.pathname === pathname ? selection.page : null;
  const links = { Home: "/", Markets: "/market", Profile: "/profile" } as const;

  return (
    <nav className="gv-navigation" aria-label="Main navigation" id="gv-navigation">
      {selected === "Earn" && (
        <p
          role="status"
          className="absolute inset-x-5 bottom-full mb-2 rounded-xl border border-gold-line bg-card px-4 py-3 text-center text-sm text-primary"
        >
          Coming soon
        </p>
      )}
      <svg
        className="gv-surface"
        viewBox="0 0 672 145"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="gv-bar-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--nav-surface-top)" />
            <stop offset="100%" stopColor="var(--nav-surface)" />
          </linearGradient>
          <linearGradient id="gv-bar-edge">
            <stop offset="0%" stopColor="var(--nav-edge-dim)" />
            <stop offset="50%" stopColor="var(--nav-edge)" />
            <stop offset="100%" stopColor="var(--nav-edge-dim)" />
          </linearGradient>
        </defs>
        <path
          d="M0 30 H150 C250 30 278 0 336 0 S422 30 522 30 H672 V145 H0 Z"
          fill="url(#gv-bar-fill)"
        />
        <path
          d="M0 30 H150 C250 30 278 0 336 0 S422 30 522 30 H672"
          fill="none"
          stroke="url(#gv-bar-edge)"
          strokeWidth="3"
        />
      </svg>
      <div className="gv-buttons">
        {(Object.keys(ICONS) as (keyof typeof ICONS)[]).map((page) => {
          if (page === "Vault" || page === "Earn") {
            return (
              <button
                key={page}
                className={`gv-button${page === "Vault" ? " gv-vault-button" : ""}`}
                aria-label={page}
                aria-pressed={selected === page}
                data-page={page}
                type="button"
                onClick={() => setSelection({ page, pathname })}
              >
                {ICONS[page]}
              </button>
            );
          }
          return (
            <Link
              key={page}
              to={links[page]}
              aria-label={page}
              data-page={page}
              className="gv-button"
              activeOptions={{ exact: true }}
              data-selected={!selected && pathname === links[page]}
              onClick={() => setSelection(null)}
            >
              {ICONS[page]}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
