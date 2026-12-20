import { render, screen, cleanup } from "@testing-library/react";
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

describe("Bottom navigation destinations", () => {
  it("opens the Earn page from the Earn control", () => {
    render(<GoldVaultNavigation />);
    expect(screen.getByRole("link", { name: /^Earn$/ }).getAttribute("href")).toBe("/earn");
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("opens Trade from the central Vault control", () => {
    render(<GoldVaultNavigation />);
    expect(screen.getByRole("link", { name: /^Vault$/ }).getAttribute("href")).toBe("/trade");
  });
});
