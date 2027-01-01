import { afterEach, describe, expect, it, vi } from "vitest";
import { waitForInitialAssets } from "@/lib/app-ready";

function addImage(attrs: Record<string, string> = {}, complete = false) {
  const img = document.createElement("img");
  for (const [name, value] of Object.entries(attrs)) img.setAttribute(name, value);
  Object.defineProperty(img, "complete", { value: complete });
  document.body.append(img);
  return img;
}

async function isDone(promise: Promise<void>) {
  let done = false;
  void promise.then(() => { done = true; });
  await new Promise((resolve) => setTimeout(resolve, 0));
  return done;
}

afterEach(() => { document.body.replaceChildren(); vi.useRealTimers(); });

describe("initial loading", () => {
  it("adds no delay when everything is already loaded", async () => {
    addImage({}, true);
    expect(await isDone(waitForInitialAssets(document))).toBe(true);
  });

  it("waits for first-screen images to load or fail", async () => {
    const good = addImage(), bad = addImage();
    const ready = waitForInitialAssets(document);
    good.dispatchEvent(new Event("load"));
    expect(await isDone(ready)).toBe(false);
    bad.dispatchEvent(new Event("error"));
    expect(await isDone(ready)).toBe(true);
  });

  it("does not wait for lazy or low-priority images", async () => {
    addImage({ loading: "lazy" });
    addImage({ fetchpriority: "low" });
    expect(await isDone(waitForInitialAssets(document))).toBe(true);
  });

  it("stops waiting when a download stalls", async () => {
    vi.useFakeTimers();
    addImage();
    let done = false;
    void waitForInitialAssets(document, 1000).then(() => { done = true; });
    await vi.advanceTimersByTimeAsync(999);
    expect(done).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(done).toBe(true);
  });
});
