<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->


## Project rules
- Wallet: TRON via `@tronweb3/tronwallet-adapter-imtoken` only, wrapped in `src/lib/use-imtoken-wallet.ts`; no WalletConnect/Reown/QR. Why: product requires imToken's native injected wallet.
- The adapter SDK is loaded with dynamic `import()` inside effects/handlers, never statically from a route. Why: it reads `window` and would break SSR.
- Adapter is created with `openUrlWhenWalletNotFound: false` and `openAppWithDeeplink: false`; the UI shows its own "open in imToken" guidance. Why: avoid surprise redirects on click.
- Network rules (Mainnet-only check) live in browser-safe `src/lib/tron-network.ts` with tests in `src/test/`. Why: testable without the SDK.
- Single dark theme: brand palette tokens in `src/styles.css` `:root`, `<html class="dark">`. Why: brand is navy/gold only.
- Wallet state is one `WalletProvider` in `__root.tsx`, read with `useWallet()` from `src/lib/wallet-context.tsx`; never call `useImTokenWallet` in a page. Why: one adapter instance must survive page changes.
- Every page renders inside `AppShell`, which shows the connect screen instead of the page (and hides navigation) until the wallet is connected. Why: nothing is usable without a wallet.

- Live quotes use one public, fixed-symbol Binance server function and shared Query cache; never forward wallet data or fabricate unavailable quotes. Why: preserve privacy and consistent figures across pages.
- Trade's price is a TradingView Single Quote embed, not the quote server function. Why: it streams all listed markets.
- TradingView embeds are created only in effects and recreated per symbol/interval/style with Volume hidden. Why: SSR safety and functional external controls without touching the order window.

- Home, Market and Trade derive their selected Binance symbols from `src/lib/crypto-markets.ts`; streaming updates write into the shared quote Query cache. Why: all three screens must offer the same coins and consistent live values.
- App images are real files in `src/assets/`, imported directly (`@/assets/name.webp`); never `.asset.json` CDN pointers. Why: the owner wants the GitHub repository to contain every asset.
- Accounts are keyed by wallet address through the service-role `connect_wallet_account` function, with no Supabase session; an unsigned address may read only display identity, balance, order lists and KYC status. Why: the same wallet must reach its account on any device, and an address proves no ownership.
- Trade money moves only through the service-role `start_trade_order` / `settle_trade_order` SQL functions, called from `src/lib/trade.functions.ts`; the browser never writes `wallet_ledger`. Why: the balance check, the stake cut and the order row must be one atomic transaction so two taps cannot spend the same balance.
- Trade profit is worked out server-side from `rateFor` in `src/lib/trade-order.ts`, the same table the order window shows. Why: one source of truth for the rates, so the window can never display a profit the account was not credited.
- Deposits write only pending rows to the shared `deposit_orders` table and private `deposit-proofs` bucket from `src/lib/deposit.server.ts`; the separate admin project approves them and owns the receiving accounts. Banking rows store `amount`/`coin` in bank currency and `usd_amount` in USDT. Why: both apps share one database, and an unsigned wallet must never credit itself.
- Withdrawals go only through the service-role `submit_withdrawal_order` SQL function, which requires an approved `kyc_submissions` row and holds the amount in `wallet_ledger`; `admin_order_action` releases the hold on approve or reject. Why: one balance must never be spent twice, and the admin project calls the same functions.
- KYC and withdrawal requests carry a TRON message signature checked in `src/lib/tron-signature.ts`; an unsigned request is flagged for the admin and refused when the account's KYC was signed. Why: an address is public and proves no ownership, but some Android imToken versions cannot sign.
