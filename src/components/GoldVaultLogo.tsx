import { AppImage } from "@/components/AppImage";
import logo from "@/assets/goldvault-logo.webp";

/** Brand logo (mark and wordmark in one image); public/favicon.png is its chart mark. */
export function GoldVaultLogo() {
  return (
    <AppImage
      src={logo}
      alt="GoldVault Exchange"
      width={553}
      height={132}
      fetchPriority="high"
      decoding="async"
      className="h-10 w-auto max-w-full object-contain object-left sm:h-11"
    />
  );
}
