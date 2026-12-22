import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { AnchorHTMLAttributes } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

const history = vi.hoisted(() => ({ back: vi.fn(), canGoBack: true, fallback: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({
  useRouter: () => ({ history }),
  useCanGoBack: () => history.canGoBack,
  Link: ({
    to,
    replace,
    onClick,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string; replace?: boolean }) => (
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

vi.mock("@/components/AppShell", () => ({ AppShell: () => null }));

import { DepositBack } from "@/components/DepositFrame";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  history.canGoBack = true;
});

describe("Deposit Back", () => {
  it("returns through existing history without adding another method page", () => {
    render(<DepositBack className="">Back</DepositBack>);
    fireEvent.click(screen.getByRole("link", { name: "Back" }));
    expect(history.back).toHaveBeenCalledOnce();
    expect(history.fallback).not.toHaveBeenCalled();
  });

  it("opens method selection when entered without a previous page", () => {
    history.canGoBack = false;
    render(<DepositBack className="">Back</DepositBack>);
    fireEvent.click(screen.getByRole("link", { name: "Back" }));
    expect(history.back).not.toHaveBeenCalled();
    expect(history.fallback).toHaveBeenCalledWith("/deposit", true);
  });
  it("returns to Home when method selection is opened directly", () => {
    history.canGoBack = false;
    render(
      <DepositBack method className="">
        Back
      </DepositBack>,
    );
    fireEvent.click(screen.getByRole("link", { name: "Back" }));
    expect(history.fallback).toHaveBeenCalledWith("/", true);
  });
});
