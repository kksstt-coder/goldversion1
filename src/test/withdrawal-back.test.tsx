import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { AnchorHTMLAttributes } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

const history = vi.hoisted(() => ({ back: vi.fn(), canGoBack: true, fallback: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({
  useRouter: () => ({ history }),
  useCanGoBack: () => history.canGoBack,
  Link: ({ to, replace, onClick, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string; replace?: boolean }) => (
    <a
      href={to}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) history.fallback(to, replace);
        event.preventDefault();
      }}
    />
  ),
}));

import { WithdrawalBackLink } from "@/components/WithdrawalBackLink";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  history.canGoBack = true;
});

describe("Withdrawal Back", () => {
  it("returns through existing history without adding another method page", () => {
    render(<WithdrawalBackLink />);
    fireEvent.click(screen.getByRole("link", { name: "Back" }));
    expect(history.back).toHaveBeenCalledOnce();
    expect(history.fallback).not.toHaveBeenCalled();
  });

  it("opens method selection when entered without a previous page", () => {
    history.canGoBack = false;
    render(<WithdrawalBackLink />);
    fireEvent.click(screen.getByRole("link", { name: "Back" }));
    expect(history.back).not.toHaveBeenCalled();
    expect(history.fallback).toHaveBeenCalledWith("/withdraw", true);
  });
});
