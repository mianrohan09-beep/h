import { FormEvent, useEffect, useState } from 'react';
import { ArrowRight, Eye, EyeOff, TrendingUp } from 'lucide-react';
import { CURRENCIES } from '../data/currencies';
import { fetchExchangeRates, formatUnitRate } from '../services/exchangeApi';
import {
  loginAccount,
  registerAccount,
  resetAccountPassword,
  SessionUser,
} from '../services/authStorage';

export type AuthMode = 'login' | 'signup' | 'forgot';

interface AuthViewProps {
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
  onAuthenticated: (user: SessionUser) => void;
}

const PREVIEW_TARGETS = ['USD', 'SAR', 'AED', 'GBP', 'EUR'];

export function AuthView({ mode, onModeChange, onAuthenticated }: AuthViewProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [previewRates, setPreviewRates] = useState<Record<string, number> | null>(null);
  const [previewLoading, setPreviewLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setPreviewLoading(true);
    fetchExchangeRates('PKR')
      .then((res) => {
        if (active) {
          setPreviewRates(res.rates);
          setPreviewLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setPreviewLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const switchMode = (next: AuthMode) => {
    setError(null);
    setNotice(null);
    onModeChange(next);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (mode === 'login') {
      const result = loginAccount(email, password);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      onAuthenticated(result.user);
      return;
    }

    if (mode === 'signup') {
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      const result = registerAccount(name, email, password);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      onAuthenticated(result.user);
      return;
    }

    const result = resetAccountPassword(email, password);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setNotice(result.message);
    setPassword('');
    onModeChange('login');
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left column: Brand story + live PKR corridor preview */}
        <section className="lg:col-span-6 space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#00c853] to-[#f5c518] flex items-center justify-center shadow-lg shadow-[#00c853]/20">
            <TrendingUp className="w-8 h-8 text-[#041009]" strokeWidth={2.25} />
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#f3f7f4] text-balance leading-tight">
              Check live currency rates with zero friction.
            </h1>
            <p className="text-base sm:text-lg text-[#9ebaa7] max-w-xl leading-relaxed">
              {mode === 'signup'
                ? 'Free account banao, 1 minute me — convert PKR, USD, SAR, AED, EUR, and 43 more global currencies.'
                : 'Login karke apni currency check karo — real mid-market exchange rates updated directly from global FX feeds.'}
            </p>
          </div>

          {/* Live market snapshot table */}
          <div className="rounded-2xl bg-[#0d1f16] border border-[#1d3a29] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#193324] flex items-center justify-between gap-4">
              <span className="text-sm font-semibold text-[#e8f1eb]">
                Live Reference Snapshot
              </span>
              <span className="text-xs font-mono text-[#88a893]">Base: 1,000 PKR</span>
            </div>

            <div className="divide-y divide-[#162d1f]">
              {previewLoading ? (
                PREVIEW_TARGETS.map((code) => (
                  <div key={code} className="px-5 py-3 flex items-center justify-between">
                    <div className="h-4 w-32 rounded bg-[#183324] animate-pulse" />
                    <div className="h-4 w-20 rounded bg-[#183324] animate-pulse" />
                  </div>
                ))
              ) : previewRates ? (
                PREVIEW_TARGETS.map((code) => {
                  const rate = previewRates[code] ?? 0;
                  const meta = CURRENCIES[code];
                  return (
                    <div
                      key={code}
                      className="px-5 py-3 flex items-center justify-between gap-4 text-sm"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-mono text-xs font-semibold text-[#f5c518] w-9 shrink-0">
                          {code}
                        </span>
                        <span className="text-[#cde0d3] truncate">
                          {meta?.country} · {meta?.name}
                        </span>
                      </div>
                      <div className="font-mono tabular-nums text-[#f3f7f4] font-medium shrink-0">
                        {formatUnitRate(rate * 1000)} {code}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="px-5 py-4 text-sm text-[#8aa794]">
                  Live preview unavailable offline. Sign in to connect when ready.
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Right column: Login / Signup / Forgot Password form */}
        <section className="lg:col-span-6 w-full max-w-md mx-auto lg:max-w-none">
          <div className="rounded-2xl bg-[#0d1f16] border border-[#224330] p-6 sm:p-8 shadow-xl shadow-black/30">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-[#f3f7f4]">
                {mode === 'login' && 'Welcome Back'}
                {mode === 'signup' && 'Create Account'}
                {mode === 'forgot' && 'Reset Password'}
              </h2>
              <p className="text-sm text-[#8aa794] mt-1">
                {mode === 'login' && 'Login karke apni currency check karo'}
                {mode === 'signup' && 'Free account banao, 1 minute me'}
                {mode === 'forgot' && 'Enter your email and choose a new password'}
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 px-4 py-3 rounded-xl bg-red-950/60 border border-red-500/40 text-sm text-red-200"
              >
                {error}
              </div>
            )}

            {notice && (
              <div
                role="status"
                className="mb-5 px-4 py-3 rounded-xl bg-emerald-950/60 border border-[#00c853]/40 text-sm text-emerald-200"
              >
                {notice}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <label htmlFor="suName" className="block text-sm font-medium text-[#b3cbbd] mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="suName"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Muhammad Rohan"
                    className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#081710] border border-[#224330] text-[#f3f7f4] placeholder:text-[#5d7a67] focus:outline-none focus:border-[#f5c518] transition-colors"
                  />
                </div>
              )}

              <div>
                <label htmlFor="authEmail" className="block text-sm font-medium text-[#b3cbbd] mb-1.5">
                  Email Address
                </label>
                <input
                  id="authEmail"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#081710] border border-[#224330] text-[#f3f7f4] placeholder:text-[#5d7a67] focus:outline-none focus:border-[#f5c518] transition-colors"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="authPass" className="block text-sm font-medium text-[#b3cbbd]">
                    {mode === 'forgot' ? 'New Password' : 'Password'}
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="text-xs font-medium text-[#f5c518] hover:underline py-1 cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="authPass"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full min-h-[48px] pl-4 pr-12 py-3 rounded-xl bg-[#081710] border border-[#224330] text-[#f3f7f4] placeholder:text-[#5d7a67] focus:outline-none focus:border-[#f5c518] transition-colors"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-[#8aa794] hover:text-[#f3f7f4] rounded-lg cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {mode === 'signup' && (
                <div>
                  <label
                    htmlFor="suConfirm"
                    className="block text-sm font-medium text-[#b3cbbd] mb-1.5"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="suConfirm"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm password"
                    className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#081710] border border-[#224330] text-[#f3f7f4] placeholder:text-[#5d7a67] focus:outline-none focus:border-[#f5c518] transition-colors"
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full min-h-[48px] px-6 py-3 mt-2 rounded-xl bg-gradient-to-r from-[#00c853] to-[#f5c518] hover:brightness-105 active:scale-[0.99] text-[#041009] font-semibold text-base flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer whitespace-nowrap"
              >
                <span>
                  {mode === 'login' && 'Login'}
                  {mode === 'signup' && 'Create Account'}
                  {mode === 'forgot' && 'Update Password'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-[#193324] text-center text-sm text-[#9cb8a5]">
              {mode === 'login' && (
                <p>
                  Account nahi hai?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className="font-semibold text-[#f5c518] hover:underline cursor-pointer"
                  >
                    Sign Up
                  </button>
                </p>
              )}
              {mode === 'signup' && (
                <p>
                  Pehle se account hai?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="font-semibold text-[#f5c518] hover:underline cursor-pointer"
                  >
                    Login
                  </button>
                </p>
              )}
              {mode === 'forgot' && (
                <p>
                  Remembered your password?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="font-semibold text-[#f5c518] hover:underline cursor-pointer"
                  >
                    Back to Login
                  </button>
                </p>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
