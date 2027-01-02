import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useWalletAccount } from "@/lib/use-wallet-account";

const connect = vi.hoisted(() => vi.fn());
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => connect }));
vi.mock("@/lib/wallet-account.functions", () => ({ connectWalletAccount: vi.fn() }));

const walletA = `T${"A".repeat(33)}`;
const walletB = `T${"B".repeat(33)}`;
const account = (walletAddress: string, username: string) => ({
  walletAddress,
  username,
  registeredAt: "2027-01-02T00:00:00Z",
});

describe("one account per wallet address", () => {
  beforeEach(() => {
    connect.mockReset();
  });

  it("keeps the connected wallet's account when an earlier wallet answers late", async () => {
    let answerA: (value: unknown) => void = () => {};
    connect.mockImplementation(({ data }: { data: { walletAddress: string } }) =>
      data.walletAddress === walletA
        ? new Promise((resolve) => (answerA = resolve))
        : Promise.resolve(account(walletB, "GV000002BB")),
    );
    const client = new QueryClient();
    const { result, rerender } = renderHook(
      ({ address }) => useWalletAccount("connected", address),
      {
        initialProps: { address: walletA },
        wrapper: ({ children }: { children: ReactNode }) => (
          <QueryClientProvider client={client}>{children}</QueryClientProvider>
        ),
      },
    );
    await waitFor(() => expect(connect).toHaveBeenCalledTimes(1));
    rerender({ address: walletB });
    await waitFor(() => expect(result.current.profile?.username).toBe("GV000002BB"));
    await act(async () => answerA(account(walletA, "GV000001AA")));
    expect(result.current.profile?.username).toBe("GV000002BB");
  });
});
