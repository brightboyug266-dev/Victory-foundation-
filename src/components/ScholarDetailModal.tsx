import React from 'react';
import { X, Check } from 'lucide-react';
import { formatFromUsd, inferWorldRegion, type CurrencyCode } from '../lib/currency';
import type { Scholar } from '../types/foundation';

interface ScholarDetailModalProps {
  scholar: Scholar | null;
  currency: CurrencyCode;
  onClose: () => void;
  onSponsor: (scholar: Scholar) => void;
}

export const ScholarDetailModal: React.FC<ScholarDetailModalProps> = ({
  scholar,
  currency,
  onClose,
  onSponsor,
}) => {
  if (!scholar) return null;

  const pct = Math.min(
    100,
    scholar.tuitionGoal > 0
      ? Math.round((scholar.raisedAmount / scholar.tuitionGoal) * 100)
      : 0,
  );
  const remaining = Math.max(0, scholar.tuitionGoal - scholar.raisedAmount);
  const isFunded = scholar.status === 'funded' || remaining === 0;
  const region = inferWorldRegion(scholar.district);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scholar-detail-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-[#E4E1DA] max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#E4E1DA]">
          <div>
            <p className="text-xs text-zinc-500 mb-1.5">
              <span className="font-mono tabular-nums text-zinc-700">{scholar.caseCode}</span>
              {' · '}
              <span>{region}</span>
              {' · '}
              <span>{scholar.termLabel}</span>
            </p>
            <h2
              id="scholar-detail-title"
              className="font-serif text-2xl md:text-3xl font-semibold text-zinc-900"
            >
              {scholar.firstName}, Age {scholar.age}
            </h2>
            <p className="text-sm text-zinc-600 mt-1">
              {scholar.gradeLevel} &middot; {scholar.district}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close scholar profile"
            className="p-2 text-zinc-500 hover:text-zinc-900 hover:bg-[#F8F7F4] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-6 space-y-6">
          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
              Student Background
            </h3>
            <p className="text-sm text-zinc-700 leading-relaxed">{scholar.summary}</p>
          </div>

          {/* Tuition Progress */}
          <div className="bg-[#F8F7F4] border border-[#E4E1DA] p-5">
            <div className="flex items-baseline justify-between mb-2">
              <span className="font-mono tabular-nums text-lg font-medium text-zinc-900">
                {formatFromUsd(scholar.raisedAmount, currency)} raised
              </span>
              <span className="font-mono tabular-nums text-sm text-zinc-600">
                Goal: {formatFromUsd(scholar.tuitionGoal, currency)}
              </span>
            </div>
            <div className="w-full h-2 bg-[#E4E1DA] overflow-hidden mb-2">
              <div
                className="h-full bg-[#14532D] transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="text-xs text-zinc-600 font-mono tabular-nums">
              {isFunded
                ? '100% funded for this term. Additional gifts support meals, books, or next term.'
                : `${formatFromUsd(remaining, currency)} still needed (${pct}% complete)${currency !== 'USD' ? ` · approx. $${remaining} USD` : ''}`}
            </p>
          </div>

          {/* Breakdown of Needs */}
          {scholar.needs.length > 0 && (
            <div>
              <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-3">
                What This Support Covers
              </h3>
              <ul className="divide-y divide-[#E4E1DA] border-t border-b border-[#E4E1DA]">
                {scholar.needs.map((need, idx) => (
                  <li key={idx} className="flex items-center gap-3 py-3 text-sm text-zinc-800">
                    <Check className="w-4 h-4 text-[#14532D] shrink-0" />
                    <span>{need}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <p className="text-xs text-zinc-500 leading-relaxed">
            Privacy notice: To protect minors, Victory Foundation publishes first names,
            ages, and general school districts only. Full receipts and bursar details are
            shared privately with verified sponsors.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-5 border-t border-[#E4E1DA]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-sm font-medium text-zinc-700 border border-[#E4E1DA] hover:bg-[#F8F7F4] cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onSponsor(scholar);
            }}
            className="px-6 py-2.5 bg-[#14532D] text-white text-sm font-medium hover:bg-[#0F3F22] transition-colors cursor-pointer"
          >
            {isFunded ? 'Give to General Fund' : `Sponsor ${scholar.firstName}'s Fees`}
          </button>
        </div>
      </div>
    </div>
  );
};
