import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import {
  CURRENCY_LIST,
  formatFromUsd,
  inferWorldRegion,
  WORLD_REGIONS,
  type CurrencyCode,
  type WorldRegionFilter,
} from '../lib/currency';
import type { Scholar, ScholarCategory } from '../types/foundation';
import { ScholarCard } from './ScholarCard';

interface ScholarsPageProps {
  scholars: Scholar[];
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  loading: boolean;
  onViewScholar: (scholar: Scholar) => void;
  onSponsor: (scholar: Scholar) => void;
}

const CATEGORIES: Array<'All' | ScholarCategory> = [
  'All',
  'Primary School',
  'Secondary School',
  'Vocational',
  'Supplies & Care',
];

export const ScholarsPage: React.FC<ScholarsPageProps> = ({
  scholars,
  currency,
  onCurrencyChange,
  loading,
  onViewScholar,
  onSponsor,
}) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | ScholarCategory>('All');
  const [regionFilter, setRegionFilter] = useState<WorldRegionFilter>('All Regions');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'funded'>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scholars.filter((s) => {
      if (category !== 'All' && s.category !== category) return false;
      if (regionFilter !== 'All Regions' && inferWorldRegion(s.district) !== regionFilter) {
        return false;
      }
      if (statusFilter === 'open' && s.status === 'funded') return false;
      if (statusFilter === 'funded' && s.status !== 'funded') return false;
      if (!q) return true;
      return (
        s.firstName.toLowerCase().includes(q) ||
        s.caseCode.toLowerCase().includes(q) ||
        s.district.toLowerCase().includes(q) ||
        s.gradeLevel.toLowerCase().includes(q)
      );
    });
  }, [scholars, search, category, regionFilter, statusFilter]);

  const totals = useMemo(() => {
    const goal = scholars.reduce((sum, s) => sum + s.tuitionGoal, 0);
    const raised = scholars.reduce((sum, s) => sum + s.raisedAmount, 0);
    const openCount = scholars.filter((s) => s.status !== 'funded').length;
    return { goal, raised, gap: Math.max(0, goal - raised), openCount };
  }, [scholars]);

  return (
    <main className="bg-[#F8F7F4] min-h-[75vh] py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-widest text-zinc-500 mb-2">
              Worldwide Sponsorship Directory
            </p>
            <h1 className="font-serif text-3xl lg:text-4xl font-semibold text-zinc-900 mb-3">
              Support a student&apos;s school fees anywhere
            </h1>
            <p className="text-sm text-zinc-600 leading-relaxed">
              Filter by world region, education level, or funding status. Profiles use
              first names, cities, and countries only to protect child privacy.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <label htmlFor="dir-currency" className="text-xs text-zinc-500">
              Currency
            </label>
            <select
              id="dir-currency"
              value={currency}
              onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
              className="px-3 py-2 bg-white border border-[#E4E1DA] text-xs font-medium text-zinc-800 focus:outline-none focus:border-[#14532D]"
            >
              {CURRENCY_LIST.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Summary Strip */}
        <div className="bg-white border border-[#E4E1DA] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#E4E1DA] mb-8">
          <div className="p-5">
            <p className="font-mono tabular-nums text-2xl font-medium text-zinc-900">
              {totals.openCount}
            </p>
            <p className="text-xs text-zinc-500 mt-1">Open Tuition Needs</p>
          </div>
          <div className="p-5">
            <p className="font-mono tabular-nums text-2xl font-medium text-zinc-900">
              {formatFromUsd(totals.raised, currency)}
            </p>
            <p className="text-xs text-zinc-500 mt-1">Raised Toward Term Fees</p>
          </div>
          <div className="p-5">
            <p className="font-mono tabular-nums text-2xl font-medium text-zinc-900">
              {formatFromUsd(totals.gap, currency)}
            </p>
            <p className="text-xs text-zinc-500 mt-1">Remaining Gap</p>
          </div>
          <div className="p-5">
            <p className="font-mono tabular-nums text-2xl font-medium text-zinc-900">
              {formatFromUsd(totals.goal, currency)}
            </p>
            <p className="text-xs text-zinc-500 mt-1">Total Active Goals</p>
          </div>
        </div>

        {/* Filters & Search Toolbar */}
        <div className="space-y-3 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-[#E4E1DA]">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    category === cat
                      ? 'bg-[#14532D] text-white'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <select
                aria-label="Filter by world region"
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value as WorldRegionFilter)}
                className="px-3 py-2 bg-white border border-[#E4E1DA] text-xs font-medium text-zinc-800 focus:outline-none focus:border-[#14532D]"
              >
                {WORLD_REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by funding status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | 'open' | 'funded')}
                className="px-3 py-2 bg-white border border-[#E4E1DA] text-xs font-medium text-zinc-800 focus:outline-none focus:border-[#14532D]"
              >
                <option value="all">All Statuses</option>
                <option value="open">Open &amp; Partial Needs</option>
                <option value="funded">Fully Funded</option>
              </select>

              <div className="relative">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search country, name, code..."
                  className="w-full sm:w-60 pl-9 pr-3 py-2 bg-white border border-[#E4E1DA] text-sm text-zinc-900 focus:outline-none focus:border-[#14532D]"
                />
              </div>
            </div>
          </div>
          {currency !== 'USD' && (
            <p className="text-xs text-zinc-500">
              Amounts shown as approximate {currency} equivalents; official pledges and receipts are recorded canonically in USD.
            </p>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-72 bg-white border border-[#E4E1DA] animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-[#E4E1DA] p-12 text-center">
            <h2 className="font-serif text-xl font-semibold text-zinc-900 mb-2">
              No matching student profiles
            </h2>
            <p className="text-sm text-zinc-600 mb-5">
              Adjust your search terms or reset the filters to view all published cases worldwide.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('All');
                setRegionFilter('All Regions');
                setStatusFilter('all');
              }}
              className="px-4 py-2 bg-[#14532D] text-white text-sm font-medium hover:bg-[#0F3F22] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((scholar) => (
              <ScholarCard
                key={scholar.id}
                scholar={scholar}
                currency={currency}
                onViewDetails={onViewScholar}
                onSponsor={onSponsor}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
};
