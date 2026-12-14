export interface ExchangeRateResponse {
  result: string;
  base_code: string;
  time_last_update_utc: string;
  time_next_update_utc: string;
  rates: Record<string, number>;
}

interface CacheEntry {
  data: ExchangeRateResponse;
  fetchedAt: number;
}

const CACHE_TTL_MS = 5 * 60 * 1000;
const rateCache = new Map<string, CacheEntry>();

export async function fetchExchangeRates(
  baseCurrency: string,
  forceRefresh = false,
): Promise<ExchangeRateResponse> {
  const code = baseCurrency.toUpperCase();
  const cached = rateCache.get(code);

  if (!forceRefresh && cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return cached.data;
  }

  const response = await fetch(`https://open.er-api.com/v6/latest/${encodeURIComponent(code)}`);
  if (!response.ok) {
    throw new Error(`Unable to fetch live exchange rates (${response.status}).`);
  }

  const data = (await response.json()) as ExchangeRateResponse;
  if (data.result !== 'success' || !data.rates) {
    throw new Error('Exchange rate service returned an unexpected response.');
  }

  rateCache.set(code, { data, fetchedAt: Date.now() });
  return data;
}

export function formatCurrencyValue(value: number, fractionDigits = 2): string {
  if (!Number.isFinite(value)) return '0.00';
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}

export function formatUnitRate(rate: number): string {
  if (!Number.isFinite(rate)) return '0';
  if (rate >= 100) return rate.toFixed(2);
  if (rate >= 1) return rate.toFixed(4);
  if (rate >= 0.01) return rate.toFixed(4);
  return rate.toFixed(6);
}
