/** Images the first screen needs: everything except lazy and low-priority ones. */
function firstScreenImages(doc: Document): HTMLImageElement[] {
  return [...doc.images].filter(
    (img) => img.getAttribute("loading") !== "lazy" && img.getAttribute("fetchpriority") !== "low",
  );
}

function settled(img: HTMLImageElement): Promise<void> {
  if (img.complete) return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => resolve();
    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", done, { once: true });
  });
}

/**
 * Resolves as soon as the first screen's images and web fonts have finished (loaded or failed).
 * maxWait only ends a stalled download; it never prolongs a fast one.
 */
export async function waitForInitialAssets(doc: Document, maxWait = 10_000): Promise<void> {
  const fonts = doc.fonts ? doc.fonts.ready.catch(() => undefined) : Promise.resolve();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const stalled = new Promise<void>((resolve) => {
    timer = setTimeout(resolve, maxWait);
  });
  await Promise.race([Promise.all([fonts, ...firstScreenImages(doc).map(settled)]), stalled]);
  clearTimeout(timer);
}
