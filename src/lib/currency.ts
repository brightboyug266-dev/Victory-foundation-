export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'AUD' | 'UGX' | 'KES' | 'NGN' | 'INR';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
  rateFromUsd: number;
  decimals: number;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: 'USD', symbol: '$', label: 'USD ($)', rateFromUsd: 1, decimals: 0 },
  EUR: { code: 'EUR', symbol: '€', label: 'EUR (€)', rateFromUsd: 0.92, decimals: 0 },
  GBP: { code: 'GBP', symbol: '£', label: 'GBP (£)', rateFromUsd: 0.79, decimals: 0 },
  CAD: { code: 'CAD', symbol: 'CA$', label: 'CAD (CA$)', rateFromUsd: 1.38, decimals: 0 },
  AUD: { code: 'AUD', symbol: 'A$', label: 'AUD (A$)', rateFromUsd: 1.52, decimals: 0 },
  UGX: { code: 'UGX', symbol: 'UGX ', label: 'UGX', rateFromUsd: 3700, decimals: 0 },
  KES: { code: 'KES', symbol: 'KES ', label: 'KES', rateFromUsd: 129, decimals: 0 },
  NGN: { code: 'NGN', symbol: '₦', label: 'NGN (₦)', rateFromUsd: 1550, decimals: 0 },
  INR: { code: 'INR', symbol: '₹', label: 'INR (₹)', rateFromUsd: 84, decimals: 0 },
};

export const CURRENCY_LIST: CurrencyConfig[] = Object.values(CURRENCIES);

export function formatFromUsd(amountUsd: number, currency: CurrencyCode): string {
  const cfg = CURRENCIES[currency] || CURRENCIES.USD;
  const converted = Math.round(amountUsd * cfg.rateFromUsd);
  return `${cfg.symbol}${converted.toLocaleString('en-US')}`;
}

export function inferWorldRegion(district: string): string {
  const d = district.toLowerCase();
  if (
    d.includes('uganda') ||
    d.includes('wakiso') ||
    d.includes('mukono') ||
    d.includes('jinja') ||
    d.includes('luweero') ||
    d.includes('mbale') ||
    d.includes('gulu') ||
    d.includes('kenya') ||
    d.includes('nairobi') ||
    d.includes('ghana') ||
    d.includes('accra') ||
    d.includes('nigeria') ||
    d.includes('lagos') ||
    d.includes('tanzania') ||
    d.includes('rwanda') ||
    d.includes('africa') ||
    d.includes('ethiopia') ||
    d.includes('malawi') ||
    d.includes('zambia')
  ) {
    return 'Africa';
  }
  if (
    d.includes('india') ||
    d.includes('jaipur') ||
    d.includes('mumbai') ||
    d.includes('delhi') ||
    d.includes('bangladesh') ||
    d.includes('dhaka') ||
    d.includes('nepal') ||
    d.includes('philippines') ||
    d.includes('manila') ||
    d.includes('cebu') ||
    d.includes('cambodia') ||
    d.includes('vietnam') ||
    d.includes('indonesia') ||
    d.includes('pakistan') ||
    d.includes('asia')
  ) {
    return 'Asia';
  }
  if (
    d.includes('peru') ||
    d.includes('lima') ||
    d.includes('cusco') ||
    d.includes('brazil') ||
    d.includes('colombia') ||
    d.includes('mexico') ||
    d.includes('guatemala') ||
    d.includes('honduras') ||
    d.includes('haiti') ||
    d.includes('bolivia') ||
    d.includes('latin') ||
    d.includes('america')
  ) {
    return 'Americas';
  }
  if (
    d.includes('jordan') ||
    d.includes('lebanon') ||
    d.includes('syria') ||
    d.includes('ukraine') ||
    d.includes('poland') ||
    d.includes('romania') ||
    d.includes('europe') ||
    d.includes('middle east')
  ) {
    return 'Europe & Middle East';
  }
  return 'Global';
}

export const WORLD_REGIONS = [
  'All Regions',
  'Africa',
  'Asia',
  'Americas',
  'Europe & Middle East',
] as const;

export type WorldRegionFilter = (typeof WORLD_REGIONS)[number];
