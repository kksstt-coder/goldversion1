import { describe, expect, it } from "vitest";
import {
  getImTokenStoreUrl,
  IMTOKEN_APP_STORE_URL,
  IMTOKEN_DOWNLOAD_URL,
  IMTOKEN_PLAY_STORE_URL,
  isTronMainnet,
  TRON_MAINNET_CHAIN_ID,
} from "@/lib/tron-network";

describe("TRON Mainnet only", () => {
  it("accepts TRON Mainnet", () => {
    expect(isTronMainnet({ networkType: "Mainnet", chainId: TRON_MAINNET_CHAIN_ID })).toBe(true);
  });
  it("rejects test networks such as Nile", () => {
    expect(isTronMainnet({ networkType: "Nile", chainId: "0xcd8690dc" })).toBe(false);
  });
  it("rejects when the network is unknown", () => {
    expect(isTronMainnet(null)).toBe(false);
  });
});

describe("imToken store download link by platform", () => {
  it("directs iPhone Safari to the Apple App Store", () => {
    const ua = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1";
    expect(getImTokenStoreUrl(ua)).toBe(IMTOKEN_APP_STORE_URL);
  });

  it("directs iPadOS desktop-mode Safari to the Apple App Store", () => {
    const ua = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15";
    expect(getImTokenStoreUrl(ua, 5)).toBe(IMTOKEN_APP_STORE_URL);
  });

  it("directs Android Chrome to imToken on Google Play Store", () => {
    const ua = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36";
    expect(getImTokenStoreUrl(ua)).toBe(IMTOKEN_PLAY_STORE_URL);
  });

  it("falls back to token.im download on desktop browsers", () => {
    const ua = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";
    expect(getImTokenStoreUrl(ua, 0)).toBe(IMTOKEN_DOWNLOAD_URL);
  });
});
