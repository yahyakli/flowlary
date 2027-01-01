import { getMobileLocale } from './locale';
import { DeviceEventEmitter } from 'react-native';
import { clearAccessToken, getAccessToken } from './mobile-token';

export const palette = {
  background: '#F4F2E9', ink: '#193329', muted: '#596E62', green: '#245B43',
  deep: '#174632', lime: '#C7E488', white: '#FFFFFF', line: '#DCE2D5',
};

export const categories = [
  'Housing/Rent', 'Food', 'Investments', 'Transport', 'Utilities', 'Health/Gym',
  'Education', 'Entertainment', 'Subscriptions', 'Clothing', 'Personal Care',
  'Phone/Internet', 'Insurance', 'Travel', 'Gifts/Donations', 'Debt Payment',
  'Savings Transfer', 'Miscellaneous/Other',
] as const;
export type Category = typeof categories[number];
export type Snapshot = {
  month: string; totalIncome: number; totalExpenses: number; netBalance: number;
  openingBalance?: number; availableBalance?: number;
  expenseByCategory: Record<string, number>; savingsRate: number;
};
export type Expense = {
  _id: string; description: string; amount: number; category: Category; date: string; attachmentUrl?: string;
};
export type Goal = {
  _id: string; name: string; targetAmount: number; currentSaved: number; deadline: string;
  monthlyContribution?: number; icon?: string; color?: string;
};
export type ExpenseInput = Pick<Expense, 'description' | 'amount' | 'category' | 'date' | 'attachmentUrl'>;
export type Income = { _id: string; source: string; amount: number; date: string; notes?: string };
export const demoIncomes: Income[] = [{ _id: 'demo-income', source: 'Salary', amount: 4200, date: currentMonth() + '-01T12:00:00Z' }];

export const apiBase = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/+$/, '');
export const preview = !apiBase;
export const currency = 'MAD';
export function currencyLabel() {
  return getMobileLocale() === 'ar' ? 'درهم' : 'MAD';
}
export function money(value: number) {
  const locale = getMobileLocale();
  const tag = locale === 'ar' ? 'ar-MA' : locale === 'fr' ? 'fr-MA' : 'en-US';
  if (locale === 'ar') {
    return `${new Intl.NumberFormat(tag, { maximumFractionDigits: 2 }).format(value)} درهم`;
  }
  return new Intl.NumberFormat(tag, { style: 'currency', currency }).format(value);
}
export function parseNumberInput(value: string) {
  const normalized = value.trim().replace(/,/g, '');
  return normalized ? Number(normalized) : Number.NaN;
}
export function formatNumberInput(value: string) {
  const input = value.trim()
    .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/٫/g, '.')
    .replace(/٬/g, ',');
  if (!input) return '';
  const hasDot = input.includes('.');
  const comma = input.lastIndexOf(',');
  const commaTail = comma >= 0 ? input.length - comma - 1 : 0;
  const commaDecimal = !hasDot && comma >= 0 && commaTail > 0 && commaTail <= 2;
  let normalized = commaDecimal
    ? input.slice(0, comma).replace(/,/g, '') + '.' + input.slice(comma + 1)
    : input.replace(/,/g, '');
  normalized = normalized.replace(/[^\d.-]/g, '');
  const negative = normalized.startsWith('-');
  normalized = normalized.replace(/-/g, '');
  const [integerPart = '', ...decimalParts] = normalized.split('.');
  const decimals = decimalParts.join('').slice(0, 2);
  const grouped = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const sign = negative ? '-' : '';
  return decimalParts.length ? `${sign}${grouped}.${decimals}` : `${sign}${grouped}`;
}
export function currentMonth() {
  return new Date().toISOString().slice(0, 7);
}
export function monthLabel(month: string) {
  const locale = getMobileLocale();
  const tag = locale === 'ar' ? 'ar-MA' : locale === 'fr' ? 'fr-MA' : 'en-US';
  return new Date(month + '-01T12:00:00Z').toLocaleDateString(tag, {
    month: 'long', year: 'numeric', timeZone: 'UTC',
  });
}
export function dateLabel(date: string) {
  const locale = getMobileLocale();
  const tag = locale === 'ar' ? 'ar-MA' : locale === 'fr' ? 'fr-MA' : 'en-US';
  return new Date(date).toLocaleDateString(tag, { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
}

/** Update the in-memory preview after an uncategorized debt or goal payment. */
export function previewPayment(snapshot: Snapshot, amount: number): Snapshot {
  const net = snapshot.netBalance - amount;
  return { ...snapshot, totalExpenses: snapshot.totalExpenses + amount, netBalance: net,
    savingsRate: snapshot.totalIncome ? net / snapshot.totalIncome : 0,
    ...(snapshot.availableBalance !== undefined ? { availableBalance: snapshot.availableBalance - amount } : {}) };
}

export async function authenticatedFetch(path: string, init?: RequestInit) {
  if (!apiBase) throw new Error('Set EXPO_PUBLIC_API_URL to connect a backend.');
  const token = await getAccessToken();
  const isFormData = typeof FormData !== 'undefined' && init?.body instanceof FormData;
  const response = await fetch(apiBase + path, {
    ...init, credentials: 'include',
    headers: { ...(!isFormData ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...init?.headers },
  });
  if (response.status === 401) {
    await clearAccessToken();
    DeviceEventEmitter.emit('flowlary:auth-expired');
    throw new Error('Your session ended. Sign in again to continue.');
  }
  return response;
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await authenticatedFetch(path, init);
  if (!response.ok) {
    const payload = await response.json().catch(() => null) as { error?: string; message?: string } | null;
    throw new Error(payload?.error || payload?.message || 'The request could not be completed. Please try again.');
  }
  return response.json() as Promise<T>;
}

export const demoSnapshot: Snapshot = {
  month: currentMonth(), totalIncome: 4200, totalExpenses: 1850, netBalance: 2350,
  expenseByCategory: { 'Housing/Rent': 1100, Food: 380, Transport: 170, Utilities: 200 },
  savingsRate: 2350 / 4200,
};
export const demoExpenses: Expense[] = [
  { _id: 'demo-1', description: 'Groceries', amount: 85, category: 'Food', date: new Date().toISOString() },
  { _id: 'demo-2', description: 'Metro pass', amount: 40, category: 'Transport', date: new Date().toISOString() },
  { _id: 'demo-3', description: 'Electricity', amount: 120, category: 'Utilities', date: new Date().toISOString() },
  { _id: 'demo-4', description: 'Monthly rent', amount: 1100, category: 'Housing/Rent', date: new Date().toISOString() },
  { _id: 'demo-5', description: 'Food shopping', amount: 295, category: 'Food', date: new Date().toISOString() },
  { _id: 'demo-6', description: 'Transport', amount: 130, category: 'Transport', date: new Date().toISOString() },
  { _id: 'demo-7', description: 'Water bill', amount: 80, category: 'Utilities', date: new Date().toISOString() },
];
export const demoGoals: Goal[] = [
  { _id: 'goal-1', name: 'Emergency fund', targetAmount: 6000, currentSaved: 2400, deadline: '' },
  { _id: 'goal-2', name: 'Summer trip', targetAmount: 1800, currentSaved: 650, deadline: '' },
];
