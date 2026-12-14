export interface UserAccount {
  name: string;
  email: string;
  password: string;
  createdAt: string;
}

export interface SessionUser {
  name: string;
  email: string;
}

export interface ConversionRecord {
  id: string;
  amount: number;
  from: string;
  to: string;
  rate: number;
  result: number;
  timestamp: string;
}

const ACCOUNTS_KEY = 'currency_app_accounts';
const SESSION_KEY = 'currency_app_session';
const HISTORY_KEY = 'currency_app_history';
const SAVED_PAIRS_KEY = 'currency_app_saved_pairs';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function getSessionUser(): SessionUser | null {
  return readJson<SessionUser | null>(SESSION_KEY, null);
}

export function registerAccount(
  name: string,
  email: string,
  password: string,
): { ok: true; user: SessionUser } | { ok: false; error: string } {
  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanName) {
    return { ok: false, error: 'Please enter your full name (Naam likho).' };
  }
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (password.length < 4) {
    return { ok: false, error: 'Password must be at least 4 characters.' };
  }

  const accounts = readJson<UserAccount[]>(ACCOUNTS_KEY, []);
  const existing = accounts.find((a) => a.email === cleanEmail);
  if (existing) {
    return { ok: false, error: 'An account with this email already exists. Please log in.' };
  }

  const newAccount: UserAccount = {
    name: cleanName,
    email: cleanEmail,
    password,
    createdAt: new Date().toISOString(),
  };

  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([...accounts, newAccount]));
  const session: SessionUser = { name: cleanName, email: cleanEmail };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  localStorage.setItem('user', cleanName);

  return { ok: true, user: session };
}

export function loginAccount(
  email: string,
  password: string,
): { ok: true; user: SessionUser } | { ok: false; error: string } {
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { ok: false, error: 'Please enter a valid email address (Email likho).' };
  }
  if (!password) {
    return { ok: false, error: 'Please enter your password.' };
  }

  const accounts = readJson<UserAccount[]>(ACCOUNTS_KEY, []);
  const existing = accounts.find((a) => a.email === cleanEmail);

  if (existing) {
    if (existing.password !== password) {
      return { ok: false, error: 'Incorrect password for this account.' };
    }
    const session: SessionUser = { name: existing.name, email: existing.email };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    localStorage.setItem('user', existing.name);
    return { ok: true, user: session };
  }

  const derivedName = cleanEmail
    .split('@')[0]
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());

  const autoAccount: UserAccount = {
    name: derivedName || 'Member',
    email: cleanEmail,
    password,
    createdAt: new Date().toISOString(),
  };

  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([...accounts, autoAccount]));
  const session: SessionUser = { name: autoAccount.name, email: autoAccount.email };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  localStorage.setItem('user', session.name);

  return { ok: true, user: session };
}

export function resetAccountPassword(
  email: string,
  newPassword: string,
): { ok: true; message: string } | { ok: false; error: string } {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { ok: false, error: 'Please enter your registered email address.' };
  }
  if (newPassword.length < 4) {
    return { ok: false, error: 'New password must be at least 4 characters.' };
  }

  const accounts = readJson<UserAccount[]>(ACCOUNTS_KEY, []);
  const index = accounts.findIndex((a) => a.email === cleanEmail);
  if (index === -1) {
    return { ok: false, error: 'No account found with that email. Try Sign Up instead.' };
  }

  accounts[index] = { ...accounts[index], password: newPassword };
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  return { ok: true, message: 'Password updated. You can now log in.' };
}

export function logoutAccount(): void {
  localStorage.removeItem(SESSION_KEY);
}

export function getConversionHistory(): ConversionRecord[] {
  return readJson<ConversionRecord[]>(HISTORY_KEY, []);
}

export function saveConversionHistory(record: ConversionRecord): ConversionRecord[] {
  const current = getConversionHistory();
  const deduped = current.filter(
    (item) => !(item.from === record.from && item.to === record.to && item.amount === record.amount),
  );
  const next = [record, ...deduped].slice(0, 12);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  return next;
}

export function clearConversionHistory(): void {
  localStorage.removeItem(HISTORY_KEY);
}

export function getSavedPairs(): Array<{ from: string; to: string }> {
  return readJson<Array<{ from: string; to: string }>>(SAVED_PAIRS_KEY, [
    { from: 'PKR', to: 'USD' },
    { from: 'SAR', to: 'PKR' },
    { from: 'AED', to: 'PKR' },
    { from: 'GBP', to: 'PKR' },
  ]);
}

export function toggleSavedPair(from: string, to: string): Array<{ from: string; to: string }> {
  const current = getSavedPairs();
  const exists = current.some((p) => p.from === from && p.to === to);
  const next = exists
    ? current.filter((p) => !(p.from === from && p.to === to))
    : [{ from, to }, ...current].slice(0, 8);
  localStorage.setItem(SAVED_PAIRS_KEY, JSON.stringify(next));
  return next;
}
