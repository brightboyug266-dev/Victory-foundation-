import React, { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { FOUNDATION_IMAGES, PROGRAM_PILLARS } from '../data/seedData';
import { CURRENCY_LIST, type CurrencyCode } from '../lib/currency';
import type {
  FoundationMetrics,
  ImpactUpdate,
  PageRoute,
  Scholar,
  ScholarCategory,
} from '../types/foundation';
import { SafeImage } from './SafeImage';
import { ScholarCard } from './ScholarCard';

interface HomePageProps {
  scholars: Scholar[];
  updates: ImpactUpdate[];
  metrics: FoundationMetrics | null;
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  loading: boolean;
  onNavigate: (route: PageRoute, sectionId?: string) => void;
  onDonateClick: (scholar?: Scholar | null) => void;
  onViewScholar: (scholar: Scholar) => void;
}

const FILTER_CATEGORIES: Array<'All' | ScholarCategory> = [
  'All',
  'Primary School',
  'Secondary School',
  'Vocational',
  'Supplies & Care',
];

const GLOBAL_CHAPTERS = [
  {
    region: 'Sub-Saharan Africa',
    countries: 'Uganda · Kenya · Ghana',
    focus: 'Primary & secondary school fees, warm lunches, and family-based orphan care.',
  },
  {
    region: 'South & Southeast Asia',
    countries: 'India · Philippines',
    focus: 'Textbooks, exam preparation, solar study lamps, and community school grants.',
  },
  {
    region: 'Latin America',
    countries: 'Peru · Expanding Partners',
    focus: 'Vocational skills training, tools, uniforms, and secondary completion support.',
  },
  {
    region: 'Global Supporter Network',
    countries: 'Remote Worldwide',
    focus: 'Cross-border tuition sponsorship, online tutoring, and donor accountability.',
  },
];

export const HomePage: React.FC<HomePageProps> = ({
  scholars,
  updates,
  metrics,
  currency,
  onCurrencyChange,
  loading,
  onNavigate,
  onDonateClick,
  onViewScholar,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'All' | ScholarCategory>('All');

  const featuredScholars = useMemo(() => {
    const filtered =
      categoryFilter === 'All'
        ? scholars
        : scholars.filter((s) => s.category === categoryFilter);
    return filtered.slice(0, 6);
  }, [scholars, categoryFilter]);

  const kpiItems = [
    {
      label: 'Children Supported',
      value: metrics ? metrics.childrenSupported.toLocaleString() : scholars.length.toString(),
      detail: 'Across partner countries worldwide',
    },
    {
      label: 'School Terms Funded',
      value: metrics ? metrics.termsFunded.toLocaleString() : '—',
      detail: 'Direct-to-bursar tuition settlements',
    },
    {
      label: 'Warm Meals Monthly',
      value: metrics ? metrics.monthlyMeals.toLocaleString() : '—',
      detail: 'Daily lunches in community schools',
    },
    {
      label: 'Partner Schools',
      value: metrics ? metrics.activeSchools.toLocaleString() : '—',
      detail: 'Africa, Asia, Americas & growing',
    },
  ];

  return (
    <main>
      {/* HERO SPLIT (items-stretch for balanced heights) */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 pt-10 pb-12 lg:pt-14 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Editorial Copy Column */}
            <div className="lg:col-span-5 flex flex-col justify-center">
              <p className="text-xs font-medium uppercase tracking-widest text-zinc-500 mb-4">
                Worldwide Orphan Care &middot; School Fees &middot; Relief
              </p>
              <h1 className="font-serif text-[clamp(2.25rem,3.8vw,3.5rem)] font-semibold leading-[1.08] tracking-tight text-zinc-900 mb-5">
                Every child anywhere deserves a classroom.
              </h1>
              <p className="text-base text-zinc-600 leading-relaxed max-w-prose mb-8">
                Victory Foundation connects generous supporters around the world directly
                with orphaned and vulnerable students—paying school fees, funding daily
                meals and books, and strengthening caregiving families across continents.
              </p>

              <div className="flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={() => onDonateClick(null)}
                  className="px-6 py-3 bg-[#14532D] text-white text-sm font-medium hover:bg-[#0F3F22] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Sponsor School Fees
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('scholars')}
                  className="inline-flex items-center gap-2 text-sm font-medium text-zinc-800 hover:text-[#14532D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Browse Global Scholars</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Dominant Visual Anchor */}
            <div className="lg:col-span-7">
              <figure className="h-full flex flex-col">
                <div className="overflow-hidden bg-[#EFECE6] aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[400px]">
                  <SafeImage
                    src={FOUNDATION_IMAGES.heroClassroom}
                    alt="Smiling students wearing green school uniforms reading notebooks together in a sunlit brick classroom"
                    className="w-full h-full object-cover"
                    fallbackLabel="Victory Foundation partner classroom"
                  />
                </div>
                <figcaption className="text-xs font-serif italic text-zinc-500 mt-2.5">
                  Fig. 1 &mdash; Morning reading session at a Victory Foundation global partner school.
                </figcaption>
              </figure>
            </div>
          </div>

          {/* Full-width 4-column Institutional KPI Strip beneath hero split */}
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 border-t border-b border-[#E4E1DA] divide-y lg:divide-y-0 lg:divide-x divide-[#E4E1DA]">
            {kpiItems.map((item) => (
              <div key={item.label} className="py-6 lg:px-6 first:lg:pl-0 last:lg:pr-0">
                <p className="font-mono tabular-nums text-3xl font-medium text-zinc-900 mb-1">
                  {item.value}
                </p>
                <p className="text-sm font-medium text-zinc-800">{item.label}</p>
                <p className="text-xs text-zinc-500 mt-0.5">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* THREE CORE PROGRAMS */}
      <section id="programs" className="bg-[#F8F7F4] border-b border-[#E4E1DA] scroll-mt-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-20">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-medium uppercase tracking-widest text-zinc-500 mb-2">
              Global Programs
            </p>
            <h2 className="font-serif text-3xl lg:text-4xl font-semibold text-zinc-900 mb-3">
              Practical care across borders and communities
            </h2>
            <p className="text-sm text-zinc-600 leading-relaxed">
              Wherever children face barriers to school, our model removes tuition,
              nutrition, and household obstacles with full transparency.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {PROGRAM_PILLARS.map((pillar) => (
              <article key={pillar.index} className="flex flex-col">
                <div className="aspect-[4/3] overflow-hidden bg-[#EFECE6] mb-5">
                  <SafeImage
                    src={pillar.image}
                    alt={pillar.imageAlt}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                    fallbackLabel={pillar.title}
                  />
                </div>
                <p className="text-xs text-zinc-500 mb-1.5">
                  <span className="font-mono tabular-nums text-zinc-700">{pillar.index}.</span>{' '}
                  {pillar.subtitle}
                </p>
                <h3 className="font-serif text-xl font-semibold text-zinc-900 mb-2">
                  {pillar.title}
                </h3>
                <p className="text-sm text-zinc-600 leading-relaxed mb-4 flex-1">
                  {pillar.description}
                </p>
                <p className="text-xs font-medium text-[#14532D] pt-3 border-t border-[#E4E1DA]">
                  {pillar.metric}
                </p>
              </article>
            ))}
          </div>

          {/* Global Regions Ribbon */}
          <div className="mt-16 pt-12 border-t border-[#D8D3C9]">
            <p className="text-xs font-medium uppercase tracking-widest text-zinc-500 mb-6">
              Worldwide Reach &amp; Partner Regions
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {GLOBAL_CHAPTERS.map((ch) => (
                <div key={ch.region}>
                  <h3 className="font-serif text-lg font-semibold text-zinc-900 mb-1">
                    {ch.region}
                  </h3>
                  <p className="text-xs text-[#14532D] font-medium mb-2">{ch.countries}</p>
                  <p className="text-xs text-zinc-600 leading-relaxed">{ch.focus}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ACTIVE SCHOLARS / SCHOOL-FEE CASES */}
      <section className="bg-white border-b border-[#E4E1DA]">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-20">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-medium uppercase tracking-widest text-zinc-500 mb-2">
                Worldwide Term Directory
              </p>
              <h2 className="font-serif text-3xl lg:text-4xl font-semibold text-zinc-900 mb-2">
                Students awaiting school-fee support
              </h2>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Every student profile is anonymized to protect child privacy. View tuition
                goals in your preferred currency below.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <label htmlFor="home-currency" className="text-xs text-zinc-500">
                  Currency
                </label>
                <select
                  id="home-currency"
                  value={currency}
                  onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
                  className="px-2.5 py-1.5 bg-[#F8F7F4] border border-[#E4E1DA] text-xs font-medium text-zinc-800 focus:outline-none focus:border-[#14532D]"
                >
                  {CURRENCY_LIST.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('scholars')}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#14532D] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>View All ({scholars.length})</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Interactive category filter bar */}
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F8F7F4] border border-[#E4E1DA] w-fit mb-8">
            {FILTER_CATEGORIES.map((cat) => {
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-72 bg-[#F8F7F4] border border-[#E4E1DA] animate-pulse" />
              ))}
            </div>
          ) : featuredScholars.length === 0 ? (
            <div className="bg-[#F8F7F4] border border-[#E4E1DA] p-10 text-center">
              <h3 className="font-serif text-xl font-semibold text-zinc-900 mb-2">
                {scholars.length === 0
                  ? 'No scholar profiles published yet'
                  : `No students currently listed under ${categoryFilter}`}
              </h3>
              <p className="text-sm text-zinc-600 max-w-md mx-auto mb-5">
                {scholars.length === 0
                  ? 'Open the Founder Portal to publish your first student profile or load starter cases.'
                  : 'Try another category filter or browse the complete directory.'}
              </p>
              {scholars.length === 0 ? (
                <button
                  type="button"
                  onClick={() => onNavigate('portal')}
                  className="px-5 py-2.5 bg-[#14532D] text-white text-sm font-medium hover:bg-[#0F3F22] cursor-pointer"
                >
                  Open Founder Portal
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setCategoryFilter('All')}
                  className="px-5 py-2.5 bg-white border border-[#E4E1DA] text-zinc-800 text-sm font-medium hover:bg-[#EFECE6] cursor-pointer"
                >
                  Show All Categories
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredScholars.map((scholar) => (
                <ScholarCard
                  key={scholar.id}
                  scholar={scholar}
                  currency={currency}
                  onViewDetails={onViewScholar}
                  onSponsor={(s) => onDonateClick(s)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* EDITORIAL FOUNDER LETTER & IMPACT (70/30 Asymmetric Canvas) */}
      <section id="impact" className="bg-[#F8F7F4] border-b border-[#E4E1DA] scroll-mt-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Main Editorial Letter (70%) */}
            <div className="lg:col-span-7">
              <p className="text-xs font-medium uppercase tracking-widest text-zinc-500 mb-3">
                Stewardship &amp; Accountability
              </p>
              <h2 className="font-serif text-3xl lg:text-4xl font-semibold text-zinc-900 mb-6">
                Global generosity backed by local accountability
              </h2>
              <p className="text-base text-zinc-700 leading-[1.8] max-w-prose mb-5 first-letter:text-5xl first-letter:font-serif first-letter:font-semibold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-[#14532D]">
                When a child loses a parent—whether in Kampala, Nairobi, Jaipur, Cebu, or
                Cusco—school fees are often the first casualty. Victory Foundation unites
                global supporters with trusted local coordinators to settle tuition directly
                with partner schools and care for the whole child.
              </p>
              <p className="text-base text-zinc-700 leading-[1.8] max-w-prose mb-8">
                Every pledge submitted from anywhere in the world generates a unique
                tracking reference. Once confirmed, funds are recorded directly against the
                student&apos;s term balance in canonical USD so international audits and
                family receipts stay clear and dependable.
              </p>

              {/* Attributable Pull Quote */}
              <blockquote className="py-6 border-t border-b border-[#D8D3C9] mb-10">
                <p className="font-serif italic text-xl lg:text-2xl text-zinc-800 leading-snug mb-3">
                  &ldquo;When term fees are cleared before the bell rings, our students
                  walk into class with confidence and stay through final exams.&rdquo;
                </p>
                <footer className="text-xs text-zinc-600">
                  Mary Nakato &mdash; Head Teacher, Partner School Network
                </footer>
              </blockquote>

              {/* Published Field Dispatches */}
              <div>
                <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-4">
                  Global Field Dispatches
                </h3>
                {updates.length === 0 ? (
                  <p className="text-sm text-zinc-600">
                    Field reports and term summaries will appear here once published from the Founder Portal.
                  </p>
                ) : (
                  <div className="divide-y divide-[#D8D3C9] border-t border-b border-[#D8D3C9]">
                    {updates.slice(0, 3).map((update) => (
                      <article key={update.id} className="py-5">
                        <p className="text-xs text-zinc-500 mb-1">
                          <span>{update.category}</span>
                          {' · '}
                          <span>{update.dateLabel}</span>
                        </p>
                        <h4 className="font-serif text-lg font-semibold text-zinc-900 mb-1.5">
                          {update.title}
                        </h4>
                        <p className="text-sm text-zinc-600 leading-relaxed">
                          {update.summary}
                        </p>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Margin Portrait & Notes (30%) */}
            <aside className="lg:col-span-5 space-y-6">
              <figure>
                <div className="aspect-[3/4] overflow-hidden bg-[#EFECE6]">
                  <SafeImage
                    src={FOUNDATION_IMAGES.storyPortrait}
                    alt="Confident secondary school student carrying biology and geography textbooks along a sunlit walkway"
                    className="w-full h-full object-cover object-top"
                    fallbackLabel="Secondary scholarship student"
                  />
                </div>
                <figcaption className="text-xs font-serif italic text-zinc-500 mt-2.5">
                  Fig. 2 &mdash; Sponsored secondary students receive tuition, textbooks, and exam support through graduation.
                </figcaption>
              </figure>

              <div className="bg-white border border-[#E4E1DA] p-6">
                <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-3">
                  Cross-Border Giving Steps
                </h3>
                <ol className="space-y-3 text-sm text-zinc-700">
                  <li className="flex gap-3">
                    <span className="font-mono tabular-nums text-xs text-zinc-500 pt-0.5">01</span>
                    <span>Pledge in your currency with a unique <span className="font-mono text-xs">VFD-</span> reference code.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-mono tabular-nums text-xs text-zinc-500 pt-0.5">02</span>
                    <span>Send via SWIFT/IBAN wire, mobile money, Wise, or direct school bursar transfer.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-mono tabular-nums text-xs text-zinc-500 pt-0.5">03</span>
                    <span>Scholar balance updates automatically and your receipt is archived in the Portal.</span>
                  </li>
                </ol>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* GET INVOLVED CALLOUT */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-20">
          <div className="bg-[#14532D] text-white p-8 md:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <h2 className="font-serif text-2xl md:text-3xl font-semibold text-white mb-3">
                Join our global community of sponsors and volunteers
              </h2>
              <p className="text-sm text-white/85 leading-relaxed">
                Teachers, guardians, and partner organizations worldwide can submit a
                private referral. Volunteers can serve on-site or remotely from any time zone.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('involved')}
                className="px-5 py-3 bg-white text-[#14532D] text-sm font-medium hover:bg-[#F8F7F4] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Volunteer or Refer a Child
              </button>
              <button
                type="button"
                onClick={() => onDonateClick(null)}
                className="px-5 py-3 border border-white/40 text-white text-sm font-medium hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Make a Pledge
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
