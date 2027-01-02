import { useState } from "react";
import { cn } from "@/lib/utils";
import { AppImage } from "@/components/AppImage";
import xaut from "@/assets/coin-xaut.png";
import btc from "@/assets/coin-btc.png";
import eth from "@/assets/coin-eth.png";
import bnb from "@/assets/coin-bnb.png";
import sol from "@/assets/coin-sol.png";
import xrp from "@/assets/coin-xrp.png";
import trx from "@/assets/coin-trx.png";
import doge from "@/assets/coin-doge.png";
import ada from "@/assets/coin-ada.png";
import avax from "@/assets/coin-avax.png";
import link from "@/assets/coin-link.png";
import dot from "@/assets/coin-dot.png";
import ltc from "@/assets/coin-ltc.png";
import sui from "@/assets/coin-sui.png";
import near from "@/assets/coin-near.png";
const LOGOS: Record<string, string> = { XAUT: xaut, BTC: btc, ETH: eth, BNB: bnb, SOL: sol, XRP: xrp, TRX: trx, DOGE: doge, ADA: ada, AVAX: avax, LINK: link, DOT: dot, LTC: ltc, SUI: sui, NEAR: near };
export function CoinLogo({ coin, className }: { coin: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  const logo = LOGOS[coin];
  return <span className={cn("inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary", className)}>
    {logo && !failed ? <AppImage src={logo} alt={`${coin} logo`} width={36} height={36} loading="lazy" decoding="async" className="size-full object-contain" onError={() => setFailed(true)} /> : <span className="text-xs font-bold">{coin.slice(0, 3)}</span>}
  </span>;
}
