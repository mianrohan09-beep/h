import { useEffect, useState } from 'react';
import { ArrowRight, BookmarkMinus, RefreshCw } from 'lucide-react';
import { CURRENCIES } from '../data/currencies';
import { fetchExchangeRates, formatCurrencyValue, formatUnitRate } from '../services/exchangeApi';

interface SavedPairsViewProps {
  pairs: Array<{ from: string; to: string }>;
  onRemovePair: (from: string, to: string) => void;
  onOpenPair: (from: string, to: string) => void;
}

export function SavedPairsView({ pairs, onRemovePair, onOpenPair }: SavedPairsViewProps) {
  const [ratesByBase, setRatesByBase] = useState<Record<string, Record<string, number>>>({});
  const [loading, setLoading] = useState(false);
  const [multiplier, setMultiplier] = useState<number>(100);

  const loadAll = async (force = false) => {
    const uniqueBases = Array.from(new Set(pairs.map((p) => p.from)));
    if (uniqueBases.length === 0) return;

    setLoading(true);
    try {
      const results = await Promise.all(
        uniqueBases.map(async (base) => {
          const data = await fetchExchangeRates(base, force);
          return [base, data.rates] as const;
        }),
      );
      const next: Record<string, Record<string, number>> = {};
      for (const [base, rates] of results) {
        next[base] = rates;
      }
      setRatesByBase(next);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll(false);
  }, [pairs]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#f3f7f4]">
            Saved Currency Pairs
          </h1>
          <p className="text-sm text-[#8aa794] mt-1">
            Monitor your pinned corridors side by side with live mid-market pricing.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0d1f16] border border-[#224330]">
            {[1, 100, 1000].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setMultiplier(val)}
                className={`min-h-[36px] px-3 py-1 rounded-lg font-mono text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  multiplier === val
                    ? 'bg-[#173a27] text-[#f5c518]'
                    : 'text-[#8aa794] hover:text-[#f3f7f4]'
                }`}
              >
                {val.toLocaleString('en-US')}x
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => void loadAll(true)}
            disabled={loading}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0d1f16] border border-[#224330] hover:border-[#346448] text-sm font-medium text-[#d4e5da] flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-4 h-4 text-[#00c853] ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {pairs.length === 0 ? (
        <div className="rounded-2xl bg-[#0d1f16] border border-[#224330] p-10 text-center space-y-3">
          <p className="text-base font-medium text-[#f3f7f4]">No saved pairs yet</p>
          <p className="text-sm text-[#8aa794] max-w-md mx-auto">
            Use the "Save Pair" button in the converter to pin currency pairs you track often.
          </p>
          <button
            type="button"
            onClick={() => onOpenPair('PKR', 'USD')}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00c853] to-[#f5c518] text-[#041009] text-sm font-semibold cursor-pointer"
          >
            Open Converter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {pairs.map((pair) => {
            const rate = ratesByBase[pair.from]?.[pair.to];
            const fromMeta = CURRENCIES[pair.from];
            const toMeta = CURRENCIES[pair.to];

            return (
              <div
                key={`${pair.from}_${pair.to}`}
                className="rounded-2xl bg-[#0d1f16] border border-[#224330] p-5 flex flex-col justify-between gap-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-mono text-lg font-bold text-[#f5c518]">
                      {pair.from} / {pair.to}
                    </div>
                    <div className="text-xs text-[#8aa794] mt-0.5">
                      {fromMeta?.country ?? pair.from} to {toMeta?.country ?? pair.to}
                    </div>
                  </div>

                  <button
                    type="button"
                    aria-label={`Remove ${pair.from} to ${pair.to}`}
                    onClick={() => onRemovePair(pair.from, pair.to)}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#8aa794] hover:text-red-300 hover:bg-red-950/40 transition-colors cursor-pointer"
                  >
                    <BookmarkMinus className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-1">
                  <div className="text-2xl font-bold font-mono tabular-nums text-[#f3f7f4]">
                    {rate !== undefined
                      ? `${formatCurrencyValue(multiplier * rate)} ${pair.to}`
                      : 'Loading...'}
                  </div>
                  <div className="text-xs font-mono tabular-nums text-[#8aa794]">
                    {formatCurrencyValue(multiplier, 0)} {pair.from} · 1 {pair.from} ={' '}
                    {rate !== undefined ? formatUnitRate(rate) : '—'} {pair.to}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenPair(pair.from, pair.to)}
                  className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-[#081710] border border-[#224330] hover:border-[#00c853] text-sm font-medium text-[#e9f2ec] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Convert {pair.from} to {pair.to}</span>
                  <ArrowRight className="w-4 h-4 text-[#00c853]" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
