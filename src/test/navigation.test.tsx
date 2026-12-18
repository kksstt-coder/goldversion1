import { fireEvent, render, screen, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

vi.mock("@tanstack/react-router", () => ({
  useRouterState: () => "/",
  Link: ({
    children,
    to,
    activeOptions: _options,
    ...props
  }: {
    children: ReactNode;
    to: string;
    activeOptions: unknown;
  }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));

import { GoldVaultNavigation } from "@/components/GoldVaultNavigation";

afterEach(cleanup);

describe("Unassigned navigation", () => {
  it("shows Coming soon when Earn is selected", () => {
    render(<GoldVaultNavigation />);
    expect(screen.queryByRole("status")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /^Earn$/ }));
    expect(screen.getByRole("status").textContent).toBe("Coming soon");
  });

  it("leaves Vault without a destination or message", () => {
    render(<GoldVaultNavigation />);
    fireEvent.click(screen.getByRole("button", { name: /^Earn$/ }));
    const vault = screen.getByRole("button", { name: /^Vault$/ });
    fireEvent.click(vault);
    expect(vault.getAttribute("href")).toBeNull();
    expect(screen.queryByRole("status")).toBeNull();
  });
});
