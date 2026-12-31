export function parseCandlePrices(raw: unknown): number[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((row: unknown) => {
    if (!Array.isArray(row) || typeof row[4] !== 'string') return [];
    const price = Number(row[4]);
    return Number.isFinite(price) && price > 0 ? [price] : [];
  });
}
export function parseFirstCandleDate(raw: unknown): number | null {
  if (!Array.isArray(raw) || !Array.isArray(raw[0])) return null;
  const date: unknown = raw[0][0];
  return typeof date === 'number' && Number.isFinite(date) && date > 0 ? date : null;
}
