import React from 'react';
import { CURRENCY_LIST, type CurrencyCode } from '../lib/currency';
import type { PageRoute } from '../types/foundation';
import { PWAInstallButton } from './PWAInstallButton';

interface FooterProps {
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onNavigate: (route: PageRoute, sectionId?: string) => void;
  onDonateClick: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  currency,
  onCurrencyChange,
  onNavigate,
  onDonateClick,
}) => {
  return (
    <footer className="bg-[#F8F7F4] border-t border-[#E4E1DA]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#E4E1DA]">
          <div className="md:col-span-5">
            <h2 className="font-serif text-xl font-semibold text-zinc-900 mb-3">
              Victory Foundation
            </h2>
            <p className="text-sm text-zinc-600 leading-relaxed max-w-sm">
              A worldwide foundation dedicated to paying school fees, supporting orphaned
              children, supplying daily meals and learning materials, and partnering with
              local schools across continents.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-3">
              Foundation
            </h3>
            <ul className="space-y-2.5 text-sm text-zinc-700">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'programs')}
                  className="hover:text-[#14532D] transition-colors cursor-pointer"
                >
                  Global Programs
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('scholars')}
                  className="hover:text-[#14532D] transition-colors cursor-pointer"
                >
                  Worldwide Scholars
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'impact')}
                  className="hover:text-[#14532D] transition-colors cursor-pointer"
                >
                  Mission &amp; Accountability
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('involved')}
                  className="hover:text-[#14532D] transition-colors cursor-pointer"
                >
                  Volunteer &amp; Refer a Child
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-3">
              Worldwide Giving
            </h3>
            <p className="text-sm text-zinc-600 leading-relaxed mb-4">
              Supporters can pledge from any country via bank wire, digital wallets, or
              direct school bursar transfers with full receipt tracking.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onDonateClick}
                className="px-4 py-2 bg-[#14532D] text-white text-sm font-medium hover:bg-[#0F3F22] transition-colors cursor-pointer"
              >
                Sponsor School Fees
              </button>
              <button
                type="button"
                onClick={() => onNavigate('portal')}
                className="text-sm font-medium text-zinc-700 hover:text-[#14532D] underline underline-offset-4 cursor-pointer"
              >
                Founder &amp; Donor Portal
              </button>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-zinc-500">
          <p>
            &copy; {new Date().getFullYear()} Victory Foundation Worldwide. Child privacy protected (first names only).
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <PWAInstallButton label="Install App" />
            <div className="flex items-center gap-2">
              <label htmlFor="footer-currency" className="text-zinc-500">
                Display currency:
              </label>
              <select
                id="footer-currency"
                value={currency}
                onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
                className="px-2 py-1 bg-white border border-[#E4E1DA] text-xs text-zinc-800 focus:outline-none focus:border-[#14532D]"
              >
                {CURRENCY_LIST.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
