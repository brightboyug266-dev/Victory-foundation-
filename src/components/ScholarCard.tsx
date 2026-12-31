import React from 'react';
import { formatFromUsd, inferWorldRegion, type CurrencyCode } from '../lib/currency';
import type { Scholar } from '../types/foundation';

interface ScholarCardProps {
  scholar: Scholar;
  currency: CurrencyCode;
  onViewDetails: (scholar: Scholar) => void;
  onSponsor: (scholar: Scholar) => void;
}

const STATUS_LABELS: Record<Scholar['status'], string> = {
  open: 'Open Need',
  partially_funded: 'Partially Funded',
  funded: 'Term Funded',
};

export const ScholarCard: React.FC<ScholarCardProps> = ({
  scholar,
  currency,
  onViewDetails,
  onSponsor,
}) => {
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
    <article className="bg-white border border-[#E4E1DA] flex flex-col justify-between p-6 transition-colors hover:border-zinc-400">
      <div>
        {/* Clean unboxed typographic metadata row (zero pills) */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500 mb-3">
          <span className="font-mono tabular-nums text-zinc-700">{scholar.caseCode}</span>
          <span aria-hidden="true">&middot;</span>
          <span>{region}</span>
          <span aria-hidden="true">&middot;</span>
          <span className={scholar.urgency === 'priority' && !isFunded ? 'text-[#854D0E] font-medium' : ''}>
            {isFunded ? 'Funded' : scholar.urgency === 'priority' ? 'Priority Need' : scholar.category}
          </span>
        </div>

        <h3 className="font-serif text-xl font-semibold text-zinc-900 mb-1">
          {scholar.firstName}, {scholar.age}
        </h3>
        <p className="text-xs text-zinc-500 mb-4">
          {scholar.gradeLevel} &middot; {scholar.district}
        </p>

        <p className="text-sm text-zinc-600 leading-relaxed line-clamp-3 mb-6">
          {scholar.summary}
        </p>
      </div>

      <div>
        {/* Tuition progress bar */}
        <div className="pt-4 border-t border-[#E4E1DA] mb-5">
          <div className="flex items-baseline justify-between text-sm mb-2">
            <span className="font-mono tabular-nums font-medium text-zinc-900">
              {formatFromUsd(scholar.raisedAmount, currency)}
              <span className="text-zinc-500 font-normal">
                {' '}of {formatFromUsd(scholar.tuitionGoal, currency)}
              </span>
            </span>
            <span className="font-mono tabular-nums text-xs text-zinc-600">
              {pct}%
            </span>
          </div>
          <div
            className="w-full h-1.5 bg-[#EFECE6] overflow-hidden"
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${scholar.firstName} tuition funding progress`}
          >
            <div
              className={`h-full transition-all duration-300 ${
                isFunded ? 'bg-[#14532D]' : 'bg-[#14532D]/85'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-zinc-500 mt-2">
            <span>{STATUS_LABELS[scholar.status]}</span>
            <span className="font-mono tabular-nums">
              {isFunded ? 'Goal reached' : `${formatFromUsd(remaining, currency)} remaining`}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onSponsor(scholar)}
            className={`flex-1 py-2.5 px-4 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              isFunded
                ? 'bg-[#F8F7F4] text-zinc-800 border border-[#E4E1DA] hover:bg-[#EFECE6]'
                : 'bg-[#14532D] text-white hover:bg-[#0F3F22]'
            }`}
          >
            {isFunded ? 'Support Meals & Books' : 'Sponsor Fees'}
          </button>
          <button
            type="button"
            onClick={() => onViewDetails(scholar)}
            className="py-2.5 px-3.5 text-sm font-medium text-zinc-700 border border-[#E4E1DA] hover:border-zinc-400 hover:text-zinc-900 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            Details
          </button>
        </div>
      </div>
    </article>
  );
};
