import { createContext, useContext, type ReactNode } from "react";
import { useImTokenWallet } from "./use-imtoken-wallet";
import { useWalletAccount } from "./use-wallet-account";

type Wallet = ReturnType<typeof useImTokenWallet> & ReturnType<typeof useWalletAccount>;

const WalletContext = createContext<Wallet | null>(null);

/** One wallet connection shared by every page, so moving between pages keeps it. */
export function WalletProvider({ children }: { children: ReactNode }) {
  const wallet = useImTokenWallet();
  const account = useWalletAccount(wallet.status, wallet.address);
  return (
    <WalletContext.Provider value={{ ...wallet, ...account }}>{children}</WalletContext.Provider>
  );
}

export function useWallet(): Wallet {
  const wallet = useContext(WalletContext);
  if (!wallet) throw new Error("useWallet must be used inside WalletProvider");
  return wallet;
}
