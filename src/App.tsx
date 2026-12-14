/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { ArrowLeftRight, Bookmark, Globe } from 'lucide-react';
import { AuthMode, AuthView } from './components/AuthView';
import { ConverterView } from './components/ConverterView';
import { MarketRatesView } from './components/MarketRatesView';
import { SavedPairsView } from './components/SavedPairsView';
import {
  clearConversionHistory,
  ConversionRecord,
  getConversionHistory,
  getSavedPairs,
  getSessionUser,
  logoutAccount,
  saveConversionHistory,
  SessionUser,
  toggleSavedPair,
} from './services/authStorage';

type AppTab = 'converter' | 'rates' | 'saved';

export default function App() {
  const [user, setUser] = useState<SessionUser | null>(() => getSessionUser());
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [activeTab, setActiveTab] = useState<AppTab>('converter');

  const [amount, setAmount] = useState('100');
  const [fromCurrency, setFromCurrency] = useState('PKR');
  const [toCurrency, setToCurrency] = useState('USD');

  const [history, setHistory] = useState<ConversionRecord[]>(() => getConversionHistory());
  const [savedPairs, setSavedPairs] = useState<Array<{ from: string; to: string }>>(() =>
    getSavedPairs(),
  );

  const handleLogout = () => {
    logoutAccount();
    setUser(null);
    setAuthMode('login');
  };

  const handleRecordConversion = (record: ConversionRecord) => {
    setHistory(saveConversionHistory(record));
  };

  const handleClearHistory = () => {
    clearConversionHistory();
    setHistory([]);
  };

  const handleToggleSavedPair = (from: string, to: string) => {
    setSavedPairs(toggleSavedPair(from, to));
  };

  const handleSelectPair = (from: string, to: string) => {
    setFromCurrency(from);
    setToCurrency(to);
    setActiveTab('converter');
  };

  return (
    <div className="min-h-screen bg-[#06110c] text-[#f3f7f4] flex flex-col">
      {/* Three-Zone Top Bar */}
      <header className="border-b border-[#193324] bg-[#06110c]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              if (user) {
                setActiveTab('converter');
              } else {
                setAuthMode('login');
              }
            }}
            className="text-lg font-bold tracking-tight text-[#f3f7f4] font-display whitespace-nowrap shrink-0 cursor-pointer"
          >
            Currency App
          </button>

          {/* Zone 2: Single-line Navigation Links */}
          {user ? (
            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-7 text-sm font-medium"
            >
              <button
                type="button"
                onClick={() => setActiveTab('converter')}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'converter'
                    ? 'border-[#f5c518] text-[#f3f7f4]'
                    : 'border-transparent text-[#8aa794] hover:text-[#f3f7f4]'
                }`}
              >
                Converter
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('rates')}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'rates'
                    ? 'border-[#f5c518] text-[#f3f7f4]'
                    : 'border-transparent text-[#8aa794] hover:text-[#f3f7f4]'
                }`}
              >
                Market Rates
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('saved')}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'saved'
                    ? 'border-[#f5c518] text-[#f3f7f4]'
                    : 'border-transparent text-[#8aa794] hover:text-[#f3f7f4]'
                }`}
              >
                Saved Pairs
              </button>
            </nav>
          ) : (
            <div className="hidden md:block" />
          )}

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-[#2a4a37] hover:border-red-400/60 text-xs font-semibold text-[#f3f7f4] hover:text-red-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Logout
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-r from-[#00c853] to-[#f5c518] text-[#041009] text-xs font-bold transition-all hover:brightness-105 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {authMode === 'login' ? 'Sign Up' : 'Login'}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      {!user ? (
        <div className="flex-1">
          <AuthView
            mode={authMode}
            onModeChange={setAuthMode}
            onAuthenticated={(signedInUser) => {
              setUser(signedInUser);
              setActiveTab('converter');
            }}
          />
        </div>
      ) : (
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 pb-24 md:pb-12">
          {activeTab === 'converter' && (
            <ConverterView
              user={user}
              amount={amount}
              fromCurrency={fromCurrency}
              toCurrency={toCurrency}
              onAmountChange={setAmount}
              onFromChange={setFromCurrency}
              onToChange={setToCurrency}
              history={history}
              onRecordConversion={handleRecordConversion}
              onClearHistory={handleClearHistory}
              savedPairs={savedPairs}
              onToggleSavedPair={handleToggleSavedPair}
            />
          )}

          {activeTab === 'rates' && (
            <MarketRatesView
              baseCurrency={fromCurrency}
              onBaseChange={setFromCurrency}
              onSelectPair={handleSelectPair}
            />
          )}

          {activeTab === 'saved' && (
            <SavedPairsView
              pairs={savedPairs}
              onRemovePair={handleToggleSavedPair}
              onOpenPair={handleSelectPair}
            />
          )}
        </main>
      )}

      {/* Mobile Bottom Tab Bar (only when signed in, <= 15% mobile height) */}
      {user && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-[#081710]/95 backdrop-blur-md border-t border-[#1d3a29] grid grid-cols-3 items-center"
        >
          <button
            type="button"
            onClick={() => setActiveTab('converter')}
            className={`h-full flex flex-col items-center justify-center gap-1 text-[11px] font-medium cursor-pointer ${
              activeTab === 'converter' ? 'text-[#f5c518]' : 'text-[#8aa794]'
            }`}
          >
            <ArrowLeftRight className="w-5 h-5" />
            <span>Converter</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('rates')}
            className={`h-full flex flex-col items-center justify-center gap-1 text-[11px] font-medium cursor-pointer ${
              activeTab === 'rates' ? 'text-[#f5c518]' : 'text-[#8aa794]'
            }`}
          >
            <Globe className="w-5 h-5" />
            <span>Market Rates</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('saved')}
            className={`h-full flex flex-col items-center justify-center gap-1 text-[11px] font-medium cursor-pointer ${
              activeTab === 'saved' ? 'text-[#f5c518]' : 'text-[#8aa794]'
            }`}
          >
            <Bookmark className="w-5 h-5" />
            <span>Saved Pairs</span>
          </button>
        </nav>
      )}
    </div>
  );
}
