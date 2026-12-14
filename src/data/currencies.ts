export interface CurrencyMeta {
  code: string;
  country: string;
  name: string;
  symbol: string;
  label: string;
}

export const CURRENCIES: Record<string, CurrencyMeta> = {
  PKR: { code: 'PKR', country: 'Pakistan', name: 'Rupee', symbol: '₨', label: 'Pakistan - Rupee' },
  USD: { code: 'USD', country: 'USA', name: 'Dollar', symbol: '$', label: 'USA - Dollar' },
  EUR: { code: 'EUR', country: 'Europe', name: 'Euro', symbol: '€', label: 'Europe - Euro' },
  GBP: { code: 'GBP', country: 'UK', name: 'Pound', symbol: '£', label: 'UK - Pound' },
  SAR: { code: 'SAR', country: 'Saudi Arabia', name: 'Riyal', symbol: '﷼', label: 'Saudi - Riyal' },
  AED: { code: 'AED', country: 'UAE', name: 'Dirham', symbol: 'د.إ', label: 'UAE - Dirham' },
  INR: { code: 'INR', country: 'India', name: 'Rupee', symbol: '₹', label: 'India - Rupee' },
  AUD: { code: 'AUD', country: 'Australia', name: 'Dollar', symbol: 'A$', label: 'Australia - Dollar' },
  CAD: { code: 'CAD', country: 'Canada', name: 'Dollar', symbol: 'C$', label: 'Canada - Dollar' },
  CNY: { code: 'CNY', country: 'China', name: 'Yuan', symbol: '¥', label: 'China - Yuan' },
  JPY: { code: 'JPY', country: 'Japan', name: 'Yen', symbol: '¥', label: 'Japan - Yen' },
  KRW: { code: 'KRW', country: 'Korea', name: 'Won', symbol: '₩', label: 'Korea - Won' },
  RUB: { code: 'RUB', country: 'Russia', name: 'Ruble', symbol: '₽', label: 'Russia - Ruble' },
  TRY: { code: 'TRY', country: 'Turkey', name: 'Lira', symbol: '₺', label: 'Turkey - Lira' },
  KWD: { code: 'KWD', country: 'Kuwait', name: 'Dinar', symbol: 'د.ك', label: 'Kuwait - Dinar' },
  QAR: { code: 'QAR', country: 'Qatar', name: 'Riyal', symbol: '﷼', label: 'Qatar - Riyal' },
  OMR: { code: 'OMR', country: 'Oman', name: 'Rial', symbol: '﷼', label: 'Oman - Rial' },
  BHD: { code: 'BHD', country: 'Bahrain', name: 'Dinar', symbol: '.د.ب', label: 'Bahrain - Dinar' },
  JOD: { code: 'JOD', country: 'Jordan', name: 'Dinar', symbol: 'د.ا', label: 'Jordan - Dinar' },
  EGP: { code: 'EGP', country: 'Egypt', name: 'Pound', symbol: 'E£', label: 'Egypt - Pound' },
  IQD: { code: 'IQD', country: 'Iraq', name: 'Dinar', symbol: 'ع.د', label: 'Iraq - Dinar' },
  AFN: { code: 'AFN', country: 'Afghanistan', name: 'Afghani', symbol: '؋', label: 'Afghanistan - Afghani' },
  BDT: { code: 'BDT', country: 'Bangladesh', name: 'Taka', symbol: '৳', label: 'Bangladesh - Taka' },
  NPR: { code: 'NPR', country: 'Nepal', name: 'Rupee', symbol: '₨', label: 'Nepal - Rupee' },
  LKR: { code: 'LKR', country: 'Sri Lanka', name: 'Rupee', symbol: '₨', label: 'Sri Lanka - Rupee' },
  MYR: { code: 'MYR', country: 'Malaysia', name: 'Ringgit', symbol: 'RM', label: 'Malaysia - Ringgit' },
  SGD: { code: 'SGD', country: 'Singapore', name: 'Dollar', symbol: 'S$', label: 'Singapore - Dollar' },
  THB: { code: 'THB', country: 'Thailand', name: 'Baht', symbol: '฿', label: 'Thailand - Baht' },
  IDR: { code: 'IDR', country: 'Indonesia', name: 'Rupiah', symbol: 'Rp', label: 'Indonesia - Rupiah' },
  PHP: { code: 'PHP', country: 'Philippines', name: 'Peso', symbol: '₱', label: 'Philippines - Peso' },
  VND: { code: 'VND', country: 'Vietnam', name: 'Dong', symbol: '₫', label: 'Vietnam - Dong' },
  NZD: { code: 'NZD', country: 'New Zealand', name: 'Dollar', symbol: 'NZ$', label: 'New Zealand - Dollar' },
  CHF: { code: 'CHF', country: 'Switzerland', name: 'Franc', symbol: 'CHF', label: 'Switzerland - Franc' },
  SEK: { code: 'SEK', country: 'Sweden', name: 'Krona', symbol: 'kr', label: 'Sweden - Krona' },
  NOK: { code: 'NOK', country: 'Norway', name: 'Krone', symbol: 'kr', label: 'Norway - Krone' },
  DKK: { code: 'DKK', country: 'Denmark', name: 'Krone', symbol: 'kr', label: 'Denmark - Krone' },
  PLN: { code: 'PLN', country: 'Poland', name: 'Zloty', symbol: 'zł', label: 'Poland - Zloty' },
  ILS: { code: 'ILS', country: 'Israel', name: 'Shekel', symbol: '₪', label: 'Israel - Shekel' },
  ZAR: { code: 'ZAR', country: 'South Africa', name: 'Rand', symbol: 'R', label: 'South Africa - Rand' },
  NGN: { code: 'NGN', country: 'Nigeria', name: 'Naira', symbol: '₦', label: 'Nigeria - Naira' },
  KES: { code: 'KES', country: 'Kenya', name: 'Shilling', symbol: 'KSh', label: 'Kenya - Shilling' },
  MAD: { code: 'MAD', country: 'Morocco', name: 'Dirham', symbol: 'د.م.', label: 'Morocco - Dirham' },
  UAH: { code: 'UAH', country: 'Ukraine', name: 'Hryvnia', symbol: '₴', label: 'Ukraine - Hryvnia' },
  BRL: { code: 'BRL', country: 'Brazil', name: 'Real', symbol: 'R$', label: 'Brazil - Real' },
  MXN: { code: 'MXN', country: 'Mexico', name: 'Peso', symbol: 'Mex$', label: 'Mexico - Peso' },
  ARS: { code: 'ARS', country: 'Argentina', name: 'Peso', symbol: '$', label: 'Argentina - Peso' },
  HKD: { code: 'HKD', country: 'Hong Kong', name: 'Dollar', symbol: 'HK$', label: 'Hong Kong - Dollar' },
  TWD: { code: 'TWD', country: 'Taiwan', name: 'Dollar', symbol: 'NT$', label: 'Taiwan - Dollar' },
};

export const CURRENCY_LIST: CurrencyMeta[] = Object.values(CURRENCIES);

export const POPULAR_CODES = ['USD', 'EUR', 'GBP', 'SAR', 'AED', 'PKR', 'INR', 'CAD', 'AUD', 'CNY'];

export const POPULAR_PAIRS: Array<{ from: string; to: string }> = [
  { from: 'PKR', to: 'USD' },
  { from: 'USD', to: 'PKR' },
  { from: 'SAR', to: 'PKR' },
  { from: 'AED', to: 'PKR' },
  { from: 'GBP', to: 'PKR' },
  { from: 'EUR', to: 'USD' },
];
