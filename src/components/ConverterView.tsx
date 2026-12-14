import { useCallback, useEffect, useState } from 'react';
import {
  ArrowUpDown,
  Bookmark,
  Check,
  Copy,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { CURRENCIES, POPULAR_CODES, POPULAR_PAIRS } from '../data/currencies';
import {
  ConversionRecord,
  SessionUser,
} from '../services/authStorage';
import {
  ExchangeRateResponse,
  fetchExchangeRates,
  formatCurrencyValue,
  formatUnitRate,
} from '../services/exchangeApi';
import { CurrencySelect } from './CurrencySelect';

interface ConverterViewProps {
  user: SessionUser;
  amount: string;
  fromCurrency: string;
  toCurrency: string;
  onAmountChange: (val: string) => void;
  onFromChange: (code: string) => void;
  onToChange: (code: string) => void;
  history: ConversionRecord[];
  onRecordConversion: (record: ConversionRecord) => void;
  onClearHistory: () => void;
  savedPairs: Array<{ from: string; to: string }>;
  onToggleSavedPair: (from: string, to: string) => void;
}

const PRESET_AMOUNTS = ['100', '1000', '5000', '25000'];

export function ConverterView({
  user,
  amount,
  fromCurrency,
  toCurrency,
  onAmountChange,
  onFromChange,
  onToChange,
  history,
  onRecordConversion,
  onClearHistory,
  savedPairs,
  onToggleSavedPair,
}: ConverterViewProps) {
  const [rateData, setRateData] = useState<ExchangeRateResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [swapSpin, setSwapSpin] = useState(false);

  const loadRates = useCallback(
    async (base: string, force = false) => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchExchangeRates(base, force);
        setRateData(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to connect to live exchange rates. Please check your connection.',
        );
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    void loadRates(fromCurrency);
  }, [fromCurrency, loadRates]);

  const numericAmount = Number.parseFloat(amount);
  const validAmount = Number.isFinite(numericAmount) && numericAmount >= 0 ? numericAmount : 0;
  const activeRate = rateData?.rates?.[toCurrency] ?? null;
  const convertedTotal = activeRate !== null ? validAmount * activeRate : null;
  const inverseRate = activeRate && activeRate > 0 ? 1 / activeRate : null;

  const isPairSaved = savedPairs.some(
    (p) => p.from === fromCurrency && p.to === toCurrency,
  );

  const handleSwap = () => {
    setSwapSpin(true);
    setTimeout(() => setSwapSpin(false), 180);
    const prevFrom = fromCurrency;
    const prevTo = toCurrency;
    onFromChange(prevTo);
    onToChange(prevFrom);
  };

  const handleConvertSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeRate === null || convertedTotal === null) {
      void loadRates(fromCurrency, true);
      return;
    }
    onRecordConversion({
      id: `${Date.now()}_${fromCurrency}_${toCurrency}`,
      amount: validAmount,
      from: fromCurrency,
      to: toCurrency,
      rate: activeRate,
      result: convertedTotal,
      timestamp: new Date().toISOString(),
    });
  };

  const handleCopyResult = async () => {
    if (convertedTotal === null) return;
    const text = `${formatCurrencyValue(validAmount)} ${fromCurrency} = ${formatCurrencyValue(
      convertedTotal,
    )} ${toCurrency}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in restricted browser contexts; silently ignore.
    }
  };

  const popularTargets = POPULAR_CODES.filter((code) => code !== fromCurrency).slice(0, 7);

  return (
    <div className="space-y-8">
      {/* Page Greeting & Unboxed Metadata */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#f3f7f4]">
            Welcome, {user.name}
          </h1>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#8aa794] mt-1">
            <span>48 Global Currencies</span>
            <span aria-hidden="true">·</span>
            <span>Mid-Market Live Rates</span>
            {rateData?.time_last_update_utc && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-xs">
                  Updated {rateData.time_last_update_utc.replace(' +0000', ' UTC')}
                </span>
              </>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => void loadRates(fromCurrency, true)}
          disabled={loading}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0d1f16] border border-[#224330] hover:border-[#346448] text-sm font-medium text-[#d4e5da] flex items-center justify-center gap-2 transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap shrink-0 disabled:opacity-60"
        >
          <RefreshCw className={`w-4 h-4 text-[#00c853] ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Rate</span>
        </button>
      </div>

      {/* Main 12-column responsive grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left: Primary Converter Card */}
        <section className="lg:col-span-7 rounded-2xl bg-[#0d1f16] border border-[#224330] p-5 sm:p-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-[#f3f7f4]">Currency Converter</h2>
            <button
              type="button"
              onClick={() => onToggleSavedPair(fromCurrency, toCurrency)}
              className={`min-h-[40px] px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isPairSaved
                  ? 'bg-[#f5c518]/15 border-[#f5c518]/50 text-[#f5c518]'
                  : 'bg-[#081710] border-[#1f3d2b] text-[#9ebaa7] hover:text-[#f3f7f4]'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isPairSaved ? 'fill-[#f5c518]' : ''}`} />
              <span>{isPairSaved ? 'Saved Pair' : 'Save Pair'}</span>
            </button>
          </div>

          <form onSubmit={handleConvertSubmit} className="space-y-5">
            {/* Amount field + Quick presets */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label htmlFor="amountInput" className="text-sm font-medium text-[#9cb8a5]">
                  Amount
                </label>
                <span className="text-xs font-mono text-[#7c9b86]">
                  {CURRENCIES[fromCurrency]?.name ?? fromCurrency}
                </span>
              </div>

              <div className="relative">
                <input
                  id="amountInput"
                  type="number"
                  step="any"
                  min="0"
                  value={amount}
                  onChange={(e) => onAmountChange(e.target.value)}
                  placeholder="100"
                  className="w-full min-h-[60px] pl-4 pr-20 py-3 rounded-xl bg-[#081710] border border-[#224330] text-2xl sm:text-3xl font-mono font-semibold tabular-nums text-[#f3f7f4] focus:outline-none focus:border-[#f5c518] transition-colors"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 font-mono text-sm font-semibold text-[#f5c518]">
                  {fromCurrency}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2 mt-2.5">
                {PRESET_AMOUNTS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onAmountChange(preset)}
                    className={`min-h-[40px] px-2 py-1.5 rounded-lg font-mono text-xs font-medium tabular-nums border transition-colors cursor-pointer ${
                      amount === preset
                        ? 'bg-[#173a27] border-[#00c853] text-[#f3f7f4]'
                        : 'bg-[#081710] border-[#1c3827] text-[#8aa794] hover:text-[#f3f7f4] hover:border-[#2c543c]'
                    }`}
                  >
                    {Number(preset).toLocaleString('en-US')}
                  </button>
                ))}
              </div>
            </div>

            {/* From -> Swap -> To */}
            <div className="space-y-3">
              <CurrencySelect
                id="fromCurrency"
                label="From"
                value={fromCurrency}
                onChange={onFromChange}
              />

              <div className="flex items-center justify-center py-0.5">
                <button
                  type="button"
                  aria-label="Swap currencies"
                  onClick={handleSwap}
                  className="min-h-[44px] min-w-[44px] px-4 rounded-full bg-[#132f20] border border-[#275139] hover:border-[#f5c518] text-[#f5c518] flex items-center justify-center gap-2 text-xs font-medium transition-all duration-150 cursor-pointer"
                >
                  <ArrowUpDown
                    className={`w-4 h-4 transition-transform duration-150 ${
                      swapSpin ? 'rotate-180' : ''
                    }`}
                  />
                  <span>Swap</span>
                </button>
              </div>

              <CurrencySelect
                id="toCurrency"
                label="To"
                value={toCurrency}
                onChange={onToChange}
              />
            </div>

            {/* Primary CTA */}
            <button
              type="submit"
              disabled={loading && activeRate === null}
              className="w-full min-h-[50px] px-6 py-3 rounded-xl bg-gradient-to-r from-[#00c853] to-[#f5c518] hover:brightness-105 active:scale-[0.99] text-[#041009] font-bold text-base transition-all duration-150 cursor-pointer disabled:opacity-60"
            >
              Convert & Save to History
            </button>
          </form>

          {/* Error state */}
          {error && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-red-950/60 border border-red-500/40 flex items-center justify-between gap-3 text-sm text-red-200"
            >
              <span>{error}</span>
              <button
                type="button"
                onClick={() => void loadRates(fromCurrency, true)}
                className="px-3 py-1.5 rounded-lg bg-red-900/60 hover:bg-red-800/70 text-xs font-semibold shrink-0 cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {/* Live Conversion Output */}
          <div className="rounded-2xl bg-gradient-to-br from-[#00c853] to-[#f5c518] p-5 sm:p-6 text-[#041009]">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="text-xs font-semibold tracking-wide uppercase opacity-80">
                  Converted Amount
                </div>
                {loading && convertedTotal === null ? (
                  <div className="h-9 w-48 rounded-lg bg-black/15 animate-pulse mt-1" />
                ) : convertedTotal !== null ? (
                  <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums mt-1 break-words">
                    {formatCurrencyValue(validAmount)} {fromCurrency} ={' '}
                    {formatCurrencyValue(convertedTotal)} {toCurrency}
                  </div>
                ) : (
                  <div className="text-lg font-semibold mt-1">Rate unavailable</div>
                )}
              </div>

              <button
                type="button"
                onClick={() => void handleCopyResult()}
                disabled={convertedTotal === null}
                aria-label="Copy conversion result"
                className="min-h-[44px] min-w-[44px] px-3 rounded-xl bg-black/15 hover:bg-black/25 text-[#041009] flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer shrink-0 disabled:opacity-40"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            {activeRate !== null && (
              <div className="mt-4 pt-3.5 border-t border-black/15 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-mono tabular-nums font-medium">
                <span>
                  1 {fromCurrency} = {formatUnitRate(activeRate)} {toCurrency}
                </span>
                {inverseRate !== null && (
                  <span>
                    1 {toCurrency} = {formatUnitRate(inverseRate)} {fromCurrency}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Quick corridor shortcuts */}
          <div>
            <div className="text-xs font-medium text-[#8aa794] mb-2">Quick Corridors</div>
            <div className="flex flex-wrap gap-2">
              {POPULAR_PAIRS.map((pair) => {
                const active = pair.from === fromCurrency && pair.to === toCurrency;
                return (
                  <button
                    key={`${pair.from}_${pair.to}`}
                    type="button"
                    onClick={() => {
                      onFromChange(pair.from);
                      onToChange(pair.to);
                    }}
                    className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-mono font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#163624] border-[#00c853] text-[#f5c518]'
                        : 'bg-[#081710] border-[#1c3827] text-[#b4ccb9] hover:border-[#2e5a40] hover:text-[#f3f7f4]'
                    }`}
                  >
                    {pair.from} → {pair.to}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right: Popular Live Rates & Recent History */}
        <aside className="lg:col-span-5 space-y-6">
          {/* Live Rates Against Current Base */}
          <div className="rounded-2xl bg-[#0d1f16] border border-[#224330] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#193324] flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-[#f3f7f4]">
                  {fromCurrency} Exchange Board
                </h3>
                <p className="text-xs text-[#8aa794]">Click any row to set target currency</p>
              </div>
              <span className="font-mono text-xs text-[#f5c518] tabular-nums">
                {formatCurrencyValue(validAmount)} {fromCurrency}
              </span>
            </div>

            <div className="divide-y divide-[#152c1f]">
              {loading && !rateData
                ? popularTargets.map((code) => (
                    <div key={code} className="px-5 py-3.5 flex items-center justify-between">
                      <div className="h-4 w-32 rounded bg-[#163122] animate-pulse" />
                      <div className="h-4 w-20 rounded bg-[#163122] animate-pulse" />
                    </div>
                  ))
                : popularTargets.map((code) => {
                    const rate = rateData?.rates?.[code];
                    const meta = CURRENCIES[code];
                    const active = code === toCurrency;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => onToChange(code)}
                        className={`w-full min-h-[52px] px-5 py-3 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                          active ? 'bg-[#143322]' : 'hover:bg-[#10271a]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="font-mono text-xs font-semibold text-[#f5c518] w-9 shrink-0">
                            {code}
                          </span>
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-[#e9f2ec] truncate">
                              {meta?.country ?? code}
                            </div>
                            <div className="text-xs text-[#7c9b86] truncate">
                              1 {fromCurrency} = {rate ? formatUnitRate(rate) : '—'} {code}
                            </div>
                          </div>
                        </div>
                        <div className="font-mono text-sm font-semibold tabular-nums text-[#f3f7f4] shrink-0">
                          {rate !== undefined ? formatCurrencyValue(validAmount * rate) : '—'}
                        </div>
                      </button>
                    );
                  })}
            </div>
          </div>

          {/* Recent Conversions */}
          <div className="rounded-2xl bg-[#0d1f16] border border-[#224330] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#193324] flex items-center justify-between gap-3">
              <h3 className="text-base font-semibold text-[#f3f7f4]">Recent Conversions</h3>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="min-h-[36px] px-2.5 py-1 rounded-lg text-xs text-[#8aa794] hover:text-red-300 hover:bg-red-950/40 flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-[#7c9b86]">
                Click "Convert & Save to History" to keep a quick log of your conversions.
              </div>
            ) : (
              <div className="divide-y divide-[#152c1f] max-h-72 overflow-y-auto">
                {history.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onAmountChange(String(item.amount));
                      onFromChange(item.from);
                      onToChange(item.to);
                    }}
                    className="w-full min-h-[52px] px-5 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#10271a] transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="font-mono text-sm font-medium tabular-nums text-[#e9f2ec] truncate">
                        {formatCurrencyValue(item.amount)} {item.from} →{' '}
                        {formatCurrencyValue(item.result)} {item.to}
                      </div>
                      <div className="text-xs text-[#7c9b86] font-mono tabular-nums">
                        1 {item.from} = {formatUnitRate(item.rate)} {item.to}
                      </div>
                    </div>
                    <span className="text-xs text-[#f5c518] font-medium shrink-0">Load</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
