import { useEffect, useMemo, useState } from 'react';
import { RefreshCw, Search } from 'lucide-react';
import { CURRENCY_LIST } from '../data/currencies';
import {
  ExchangeRateResponse,
  fetchExchangeRates,
  formatCurrencyValue,
  formatUnitRate,
} from '../services/exchangeApi';
import { CurrencySelect } from './CurrencySelect';

interface MarketRatesViewProps {
  baseCurrency: string;
  onBaseChange: (code: string) => void;
  onSelectPair: (from: string, to: string) => void;
}

export function MarketRatesView({
  baseCurrency,
  onBaseChange,
  onSelectPair,
}: MarketRatesViewProps) {
  const [query, setQuery] = useState('');
  const [unitAmount, setUnitAmount] = useState('1');
  const [rateData, setRateData] = useState<ExchangeRateResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async (force = false) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchExchangeRates(baseCurrency, force);
      setRateData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch market rates.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load(false);
  }, [baseCurrency]);

  const multiplier = Number.parseFloat(unitAmount);
  const safeMultiplier = Number.isFinite(multiplier) && multiplier > 0 ? multiplier : 1;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CURRENCY_LIST.filter((c) => c.code !== baseCurrency).filter((c) => {
      if (!q) return true;
      return (
        c.code.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q)
      );
    });
  }, [baseCurrency, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#f3f7f4]">
            All 48 Market Rates
          </h1>
          <p className="text-sm text-[#8aa794] mt-1">
            Compare every supported country against {baseCurrency}. Click any currency to convert.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void load(true)}
          disabled={loading}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0d1f16] border border-[#224330] hover:border-[#346448] text-sm font-medium text-[#d4e5da] flex items-center gap-2 cursor-pointer self-start sm:self-auto whitespace-nowrap shrink-0"
        >
          <RefreshCw className={`w-4 h-4 text-[#00c853] ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filter & Base Controls */}
      <div className="rounded-2xl bg-[#0d1f16] border border-[#224330] p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <div className="md:col-span-4">
          <CurrencySelect
            id="marketBaseSelect"
            label="Base Currency"
            value={baseCurrency}
            onChange={onBaseChange}
          />
        </div>

        <div className="md:col-span-3">
          <label htmlFor="marketUnitInput" className="block text-sm font-medium text-[#9cb8a5] mb-1.5">
            Reference Amount
          </label>
          <input
            id="marketUnitInput"
            type="number"
            min="1"
            step="any"
            value={unitAmount}
            onChange={(e) => setUnitAmount(e.target.value)}
            className="w-full min-h-[52px] px-4 py-2.5 rounded-xl bg-[#081710] border border-[#1f3d2b] font-mono tabular-nums text-base text-[#f3f7f4] focus:outline-none focus:border-[#f5c518]"
          />
        </div>

        <div className="md:col-span-5">
          <label htmlFor="marketSearch" className="block text-sm font-medium text-[#9cb8a5] mb-1.5">
            Filter Countries
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-[#7c9b86] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="marketSearch"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Pakistan, Dollar, EUR, Riyal..."
              className="w-full min-h-[52px] pl-10 pr-4 py-2.5 rounded-xl bg-[#081710] border border-[#1f3d2b] text-sm text-[#f3f7f4] placeholder:text-[#5d7a67] focus:outline-none focus:border-[#f5c518]"
            />
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-red-950/60 border border-red-500/40 text-sm text-red-200"
        >
          {error}
        </div>
      )}

      {/* Data Table */}
      <div className="rounded-2xl bg-[#0d1f16] border border-[#224330] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#193324] text-xs font-medium text-[#8aa794] bg-[#0a1911]">
                <th className="py-3.5 px-5">Code</th>
                <th className="py-3.5 px-4">Country & Currency</th>
                <th className="py-3.5 px-4 text-right">1 {baseCurrency} Rate</th>
                <th className="py-3.5 px-5 text-right">
                  {formatCurrencyValue(safeMultiplier, 0)} {baseCurrency} Value
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#152c1f] text-sm">
              {loading && !rateData ? (
                Array.from({ length: 8 }).map((_, idx) => (
                  <tr key={idx}>
                    <td colSpan={4} className="py-4 px-5">
                      <div className="h-4 w-full rounded bg-[#142d1e] animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-10 px-5 text-center text-[#7c9b86]">
                    No currencies match "{query}".
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const rate = rateData?.rates?.[item.code];
                  return (
                    <tr
                      key={item.code}
                      onClick={() => onSelectPair(baseCurrency, item.code)}
                      className="hover:bg-[#122b1d] transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-5 font-mono font-semibold text-[#f5c518] whitespace-nowrap">
                        {item.code}
                      </td>
                      <td className="py-3.5 px-4 text-[#e9f2ec]">
                        {item.country} — {item.name}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#a8c2b1] whitespace-nowrap">
                        {rate !== undefined ? formatUnitRate(rate) : '—'}
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono tabular-nums font-semibold text-[#f3f7f4] whitespace-nowrap">
                        {rate !== undefined
                          ? `${formatCurrencyValue(safeMultiplier * rate)} ${item.code}`
                          : '—'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
