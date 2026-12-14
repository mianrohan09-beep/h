import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { CURRENCIES, CURRENCY_LIST, CurrencyMeta } from '../data/currencies';

interface CurrencySelectProps {
  id: string;
  label: string;
  value: string;
  onChange: (code: string) => void;
}

export function CurrencySelect({ id, label, value, onChange }: CurrencySelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selected: CurrencyMeta = CURRENCIES[value] ?? {
    code: value,
    country: value,
    name: '',
    symbol: value,
    label: value,
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CURRENCY_LIST;
    return CURRENCY_LIST.filter(
      (item) =>
        item.code.toLowerCase().includes(q) ||
        item.country.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q),
    );
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      setQuery('');
      requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
    }
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <label htmlFor={id} className="block text-sm font-medium text-[#9cb8a5] mb-1.5">
        {label}
      </label>

      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="w-full min-h-[52px] px-4 py-2.5 rounded-xl bg-[#081710] border border-[#1f3d2b] hover:border-[#2e5a40] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5c518] flex items-center justify-between gap-3 text-left transition-colors duration-150 cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-11 h-8 rounded-lg bg-[#122a1d] border border-[#234733] flex items-center justify-center font-mono text-xs font-semibold text-[#f5c518] shrink-0">
            {selected.code}
          </span>
          <div className="min-w-0">
            <div className="text-sm font-medium text-[#f3f7f4] truncate">
              {selected.country} — {selected.name}
            </div>
            <div className="text-xs text-[#7c9b86] font-mono truncate">
              Symbol {selected.symbol}
            </div>
          </div>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-[#8aa794] shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180 text-[#f5c518]' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={`${label} currency options`}
          className="absolute left-0 right-0 mt-2 z-50 rounded-2xl bg-[#0c1f15] border border-[#264b36] shadow-2xl shadow-black/60 overflow-hidden"
        >
          <div className="p-2.5 border-b border-[#1b3626] flex items-center gap-2 bg-[#08150e]">
            <Search className="w-4 h-4 text-[#7c9b86] shrink-0 ml-1" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search country or code (e.g. PKR, Saudi)..."
              className="w-full bg-transparent text-sm text-[#f3f7f4] placeholder:text-[#63806d] focus:outline-none py-1.5"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery('')}
                className="p-1.5 text-[#7c9b86] hover:text-[#f3f7f4] rounded-lg cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="max-h-64 overflow-y-auto divide-y divide-[#142a1d]">
            {filtered.length === 0 ? (
              <div className="px-4 py-6 text-center text-sm text-[#7c9b86]">
                No currency matched "{query}"
              </div>
            ) : (
              filtered.map((item) => {
                const isSelected = item.code === value;
                return (
                  <button
                    key={item.code}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onChange(item.code);
                      setOpen(false);
                    }}
                    className={`w-full min-h-[44px] px-3.5 py-2.5 flex items-center justify-between gap-3 text-left transition-colors duration-100 cursor-pointer ${
                      isSelected
                        ? 'bg-[#143322] text-[#f5c518]'
                        : 'hover:bg-[#10281b] text-[#e8f0eb]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono text-xs font-semibold w-10 text-[#f5c518] shrink-0">
                        {item.code}
                      </span>
                      <span className="text-sm truncate">
                        {item.country} — {item.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono text-xs text-[#7c9b86]">{item.symbol}</span>
                      {isSelected && <Check className="w-4 h-4 text-[#00c853]" />}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
