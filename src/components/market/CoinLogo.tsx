import { useState } from "react";
import { cn } from "@/lib/utils";
import { AppImage } from "@/components/AppImage";
import xaut from "@/assets/coin-xaut.png.asset.json";
import btc from "@/assets/coin-btc.png.asset.json";
import eth from "@/assets/coin-eth.png.asset.json";
import bnb from "@/assets/coin-bnb.png.asset.json";
import sol from "@/assets/coin-sol.png.asset.json";
import xrp from "@/assets/coin-xrp.png.asset.json";
import trx from "@/assets/coin-trx.png.asset.json";
import doge from "@/assets/coin-doge.png.asset.json";
import ada from "@/assets/coin-ada.png.asset.json";
import avax from "@/assets/coin-avax.png.asset.json";
import link from "@/assets/coin-link.png.asset.json";
import dot from "@/assets/coin-dot.png.asset.json";
import ltc from "@/assets/coin-ltc.png.asset.json";
import sui from "@/assets/coin-sui.png.asset.json";
import near from "@/assets/coin-near.png.asset.json";
const LOGOS: Record<string, { url: string }> = { XAUT: xaut, BTC: btc, ETH: eth, BNB: bnb, SOL: sol, XRP: xrp, TRX: trx, DOGE: doge, ADA: ada, AVAX: avax, LINK: link, DOT: dot, LTC: ltc, SUI: sui, NEAR: near };
export function CoinLogo({ coin, className }: { coin: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  const logo = LOGOS[coin];
  return <span className={cn("inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary", className)}>
    {logo && !failed ? <AppImage src={logo.url} alt={`${coin} logo`} width={36} height={36} loading="lazy" decoding="async" className="size-full object-contain" onError={() => setFailed(true)} /> : <span className="text-xs font-bold">{coin.slice(0, 3)}</span>}
  </span>;
}
