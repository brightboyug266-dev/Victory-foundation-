import React, { useEffect, useState } from 'react';
import { Check, CheckCircle2, Copy, Smartphone, X } from 'lucide-react';
import type { User } from 'firebase/auth';
import { FUND_LABELS, PAYMENT_METHOD_LABELS } from '../data/seedData';
import { CURRENCY_LIST, formatFromUsd, type CurrencyCode } from '../lib/currency';
import { createDonationPledge } from '../services/foundationService';
import type {
  DonationFrequency,
  DonationFund,
  MobileMoneyConfig,
  PaymentMethod,
  Scholar,
} from '../types/foundation';

interface DonateModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onSignIn: () => Promise<void>;
  scholars: Scholar[];
  mobileMoneyConfig: MobileMoneyConfig | null;
  preselectedScholar: Scholar | null;
  onSuccess: (refCode: string) => void;
}

const PRESET_AMOUNTS = [
  { amount: 25, label: 'Books & Uniform' },
  { amount: 60, label: 'Meals & Supplies' },
  { amount: 120, label: 'Primary Term Fees' },
  { amount: 240, label: 'Secondary Term' },
];

export const DonateModal: React.FC<DonateModalProps> = ({
  isOpen,
  onClose,
  user,
  currency,
  onCurrencyChange,
  onSignIn,
  scholars,
  mobileMoneyConfig,
  preselectedScholar,
  onSuccess,
}) => {
  const [frequency, setFrequency] = useState<DonationFrequency>('one_time');
  const [fund, setFund] = useState<DonationFund>('scholar_fees');
  const [selectedScholarId, setSelectedScholarId] = useState<string>('');
  const [amount, setAmount] = useState<string>('120');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('mobile_money');
  const [momoTxId, setMomoTxId] = useState<string>('');
  const [donorName, setDonorName] = useState<string>('');
  const [donorEmail, setDonorEmail] = useState<string>('');
  const [dedicationNote, setDedicationNote] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<{
    referenceCode: string;
    amountUsd: number;
    fundLabel: string;
    scholarLabel: string;
    paymentMethod: PaymentMethod;
    paymentMethodLabel: string;
    txId: string;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setReceipt(null);
    setMomoTxId('');
    setPaymentMethod('mobile_money');
    if (user) {
      setDonorName((prev) => prev || user.displayName || '');
      setDonorEmail((prev) => prev || user.email || '');
    }
    if (preselectedScholar) {
      const rem = Math.max(0, preselectedScholar.tuitionGoal - preselectedScholar.raisedAmount);
      setFund(rem > 0 ? 'scholar_fees' : 'meals_books');
      setSelectedScholarId(preselectedScholar.id);
      setAmount(rem > 0 ? String(rem) : '50');
    } else {
      setFund('scholar_fees');
      setSelectedScholarId('');
      setAmount('120');
    }
  }, [isOpen, preselectedScholar, user]);

  if (!isOpen) return null;

  const selectedScholar = scholars.find((s) => s.id === selectedScholarId) || null;
  const numericAmount = Number(amount) || 0;
  const activeAccounts =
    mobileMoneyConfig && mobileMoneyConfig.enabled
      ? mobileMoneyConfig.accounts
      : [];

  const handleCopy = (value: string, key: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      void navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!user) {
      setError('Please sign in with Google below to securely record your pledge.');
      return;
    }

    if (!Number.isFinite(numericAmount) || numericAmount < 1 || numericAmount > 100000) {
      setError('Please enter a pledge amount between $1 and $100,000 USD.');
      return;
    }

    setSubmitting(true);
    try {
      const scholarLabel = selectedScholar
        ? `${selectedScholar.caseCode} · ${selectedScholar.firstName}`
        : '';
      const trimmedTx = momoTxId.trim();
      const trimmedNote = dedicationNote.trim();
      const combinedNote =
        paymentMethod === 'mobile_money' && trimmedTx
          ? `MoMo TxID: ${trimmedTx}${trimmedNote ? ` | ${trimmedNote}` : ''}`
          : trimmedNote;

      const result = await createDonationPledge({
        donorName,
        donorEmail,
        amount: numericAmount,
        frequency,
        fund,
        paymentMethod,
        scholarId: fund === 'scholar_fees' && selectedScholar ? selectedScholar.id : '',
        scholarLabel: fund === 'scholar_fees' ? scholarLabel : '',
        dedicationNote: combinedNote.slice(0, 400),
      });

      setReceipt({
        referenceCode: result.referenceCode,
        amountUsd: numericAmount,
        fundLabel: FUND_LABELS[fund] || fund,
        scholarLabel: fund === 'scholar_fees' && scholarLabel ? scholarLabel : 'Where needed most worldwide',
        paymentMethod,
        paymentMethodLabel: PAYMENT_METHOD_LABELS[paymentMethod] || paymentMethod,
        txId: trimmedTx,
      });
      onSuccess(result.referenceCode);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to record pledge right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderMobileMoneyAccounts = (referenceToShow?: string) => {
    if (activeAccounts.length === 0) {
      return (
        <div className="bg-[#F8F7F4] border border-[#E4E1DA] p-4 text-xs text-zinc-600 leading-relaxed">
          <p className="font-medium text-zinc-800 mb-1">Direct Mobile Money Setup Pending</p>
          <p>
            The foundation&apos;s Mobile Money receiving number has not been published yet.
            Record your pledge below and our team will contact you with verified transfer details.
          </p>
        </div>
      );
    }

    return (
      <div className="bg-[#F8F7F4] border border-[#14532D]/30 p-4 space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#14532D]">
          <Smartphone className="w-4 h-4 shrink-0" />
          <span>Send Directly via Mobile Money</span>
        </div>

        <div className="divide-y divide-[#E4E1DA] border-t border-b border-[#E4E1DA] bg-white">
          {activeAccounts.map((acc) => (
            <div key={acc.id} className="p-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-zinc-900">
                  {acc.network}
                  {acc.country ? ` · ${acc.country}` : ''}
                </p>
                <p className="font-mono tabular-nums text-sm font-medium text-zinc-900 mt-0.5 truncate">
                  {acc.number}
                </p>
                <p className="text-[11px] text-zinc-500 truncate">
                  Account Name: {acc.accountName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(acc.number, acc.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F8F7F4] border border-[#E4E1DA] text-xs font-medium text-zinc-800 hover:bg-[#EFECE6] shrink-0 cursor-pointer"
              >
                {copiedKey === acc.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#14532D]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          ))}
        </div>

        {referenceToShow && (
          <div className="flex items-center justify-between gap-3 bg-white border border-[#E4E1DA] px-3 py-2 text-xs">
            <span className="text-zinc-600">
              Use reference: <strong className="font-mono tabular-nums text-zinc-900">{referenceToShow}</strong>
            </span>
            <button
              type="button"
              onClick={() => handleCopy(referenceToShow, 'ref-code')}
              className="text-[#14532D] font-medium hover:underline cursor-pointer whitespace-nowrap"
            >
              {copiedKey === 'ref-code' ? 'Copied!' : 'Copy Reference'}
            </button>
          </div>
        )}

        {mobileMoneyConfig?.defaultNote && (
          <p className="text-xs text-zinc-600 leading-relaxed">
            {mobileMoneyConfig.defaultNote}
          </p>
        )}
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="donate-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-[#E4E1DA] max-w-xl w-full max-h-[92vh] overflow-y-auto p-6 md:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#E4E1DA]">
          <div>
            <p className="text-xs font-medium text-zinc-500 mb-1">
              Victory Foundation Worldwide &middot; Direct Transfer &amp; Pledge
            </p>
            <h2
              id="donate-modal-title"
              className="font-serif text-2xl font-semibold text-zinc-900"
            >
              {receipt ? 'Transfer Recorded' : 'Sponsor via Mobile Money Direct'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close donation dialog"
            className="p-2 text-zinc-500 hover:text-zinc-900 hover:bg-[#F8F7F4] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {receipt ? (
          <div className="py-6 space-y-5">
            <div className="flex items-start gap-3 bg-[#F8F7F4] border border-[#E4E1DA] p-5">
              <CheckCircle2 className="w-5 h-5 text-[#14532D] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-zinc-900">
                  {receipt.txId
                    ? 'Thank you — your Mobile Money transfer ID is logged for verification.'
                    : 'Your pledge reference is ready. Complete your Mobile Money transfer using the details below.'}
                </p>
                <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
                  Once our team verifies the incoming transfer, the student&apos;s tuition
                  balance updates automatically and your receipt is archived in your Portal.
                </p>
              </div>
            </div>

            {receipt.paymentMethod === 'mobile_money' && renderMobileMoneyAccounts(receipt.referenceCode)}

            <dl className="divide-y divide-[#E4E1DA] border-t border-b border-[#E4E1DA] text-sm">
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-zinc-500">Reference Code</dt>
                <dd className="font-mono tabular-nums font-medium text-zinc-900">
                  {receipt.referenceCode}
                </dd>
              </div>
              {receipt.txId && (
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-zinc-500">Mobile Money TxID</dt>
                  <dd className="font-mono tabular-nums font-medium text-[#14532D]">
                    {receipt.txId}
                  </dd>
                </div>
              )}
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-zinc-500">Amount</dt>
                <dd className="font-mono tabular-nums font-medium text-zinc-900 text-right">
                  ${receipt.amountUsd.toLocaleString()} USD
                  {currency !== 'USD' && (
                    <span className="block text-xs text-zinc-500 font-normal">
                      Approx. {formatFromUsd(receipt.amountUsd, currency)} ({currency})
                    </span>
                  )}
                </dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-zinc-500">Recipient</dt>
                <dd className="text-zinc-900 text-right">{receipt.scholarLabel}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-zinc-500">Channel</dt>
                <dd className="text-zinc-900 text-right">{receipt.paymentMethodLabel}</dd>
              </div>
            </dl>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2.5 text-sm font-medium text-zinc-700 border border-[#E4E1DA] hover:bg-[#F8F7F4] cursor-pointer"
              >
                Print Summary
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 bg-[#14532D] text-white text-sm font-medium hover:bg-[#0F3F22] cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="py-5 space-y-5">
            {/* Frequency & display currency */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 grid grid-cols-2 bg-[#F8F7F4] p-1 border border-[#E4E1DA]">
                <button
                  type="button"
                  onClick={() => setFrequency('one_time')}
                  className={`py-2 text-xs font-medium transition-colors cursor-pointer ${
                    frequency === 'one_time'
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  One-Time Gift
                </button>
                <button
                  type="button"
                  onClick={() => setFrequency('monthly')}
                  className={`py-2 text-xs font-medium transition-colors cursor-pointer ${
                    frequency === 'monthly'
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  Monthly Pledge
                </button>
              </div>
              <select
                aria-label="Preview currency"
                value={currency}
                onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
                className="px-3 py-2 bg-[#F8F7F4] border border-[#E4E1DA] text-xs font-medium text-zinc-800 focus:outline-none focus:border-[#14532D]"
              >
                {CURRENCY_LIST.map((c) => (
                  <option key={c.code} value={c.code}>
                    Preview: {c.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Payment Channel */}
            <div>
              <label htmlFor="method-select" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Transfer Channel
              </label>
              <select
                id="method-select"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full px-3 py-2.5 bg-white border border-[#E4E1DA] text-sm text-zinc-900 focus:outline-none focus:border-[#14532D]"
              >
                {Object.entries(PAYMENT_METHOD_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            {/* Live Direct Mobile Money Transfer Details */}
            {paymentMethod === 'mobile_money' && renderMobileMoneyAccounts()}

            {/* Fund selection */}
            <div>
              <label htmlFor="fund-select" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Designate Your Gift
              </label>
              <select
                id="fund-select"
                value={fund}
                onChange={(e) => setFund(e.target.value as DonationFund)}
                className="w-full px-3 py-2.5 bg-white border border-[#E4E1DA] text-sm text-zinc-900 focus:outline-none focus:border-[#14532D]"
              >
                {Object.entries(FUND_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            {fund === 'scholar_fees' && scholars.length > 0 && (
              <div>
                <label htmlFor="scholar-select" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Choose Scholar Worldwide (Optional)
                </label>
                <select
                  id="scholar-select"
                  value={selectedScholarId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setSelectedScholarId(id);
                    const match = scholars.find((s) => s.id === id);
                    if (match) {
                      const rem = Math.max(0, match.tuitionGoal - match.raisedAmount);
                      if (rem > 0) setAmount(String(rem));
                    }
                  }}
                  className="w-full px-3 py-2.5 bg-white border border-[#E4E1DA] text-sm text-zinc-900 focus:outline-none focus:border-[#14532D]"
                >
                  <option value="">Assign to highest-need student worldwide</option>
                  {scholars.map((s) => {
                    const rem = Math.max(0, s.tuitionGoal - s.raisedAmount);
                    return (
                      <option key={s.id} value={s.id}>
                        {s.caseCode} — {s.firstName} ({s.district}, {formatFromUsd(rem, currency)} left)
                      </option>
                    );
                  })}
                </select>
              </div>
            )}

            {/* Amount Presets */}
            <div>
              <div className="flex items-baseline justify-between mb-2">
                <span className="text-xs font-medium text-zinc-700">
                  Amount (Recorded in USD)
                </span>
                {currency !== 'USD' && numericAmount > 0 && (
                  <span className="text-xs font-mono tabular-nums text-zinc-500">
                    &asymp; {formatFromUsd(numericAmount, currency)}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
                {PRESET_AMOUNTS.map((item) => {
                  const active = amount === String(item.amount);
                  return (
                    <button
                      key={item.amount}
                      type="button"
                      onClick={() => setAmount(String(item.amount))}
                      className={`p-2.5 border text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#14532D] bg-[#14532D]/5 text-zinc-900'
                          : 'border-[#E4E1DA] bg-white text-zinc-700 hover:border-zinc-400'
                      }`}
                    >
                      <span className="block font-mono tabular-nums text-sm font-semibold">
                        {formatFromUsd(item.amount, currency)}
                      </span>
                      <span className="block text-[11px] text-zinc-500 truncate">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
              <input
                type="number"
                min={1}
                max={100000}
                step="1"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount in USD"
                className="w-full px-3 py-2.5 bg-white border border-[#E4E1DA] text-sm font-mono tabular-nums text-zinc-900 focus:outline-none focus:border-[#14532D]"
              />
            </div>

            {/* Optional Transaction ID for donors who already sent Mobile Money */}
            {paymentMethod === 'mobile_money' && (
              <div>
                <label htmlFor="momo-txid" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Mobile Money Transaction ID (Optional — if already sent)
                </label>
                <input
                  id="momo-txid"
                  type="text"
                  maxLength={80}
                  value={momoTxId}
                  onChange={(e) => setMomoTxId(e.target.value)}
                  placeholder="e.g., MP241231.1234.A12345 or SMS confirmation ID"
                  className="w-full px-3 py-2.5 bg-white border border-[#E4E1DA] text-sm font-mono text-zinc-900 focus:outline-none focus:border-[#14532D]"
                />
              </div>
            )}

            {/* Donor Info */}
            {!user ? (
              <div className="bg-[#F8F7F4] border border-[#E4E1DA] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-zinc-600 leading-relaxed">
                  Sign in with Google to save your transfer record and track confirmation receipts.
                </p>
                <button
                  type="button"
                  onClick={() => void onSignIn()}
                  className="px-4 py-2 bg-zinc-900 text-white text-xs font-medium whitespace-nowrap shrink-0 hover:bg-zinc-800 cursor-pointer"
                >
                  Sign In with Google
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="donor-name" className="block text-xs font-medium text-zinc-700 mb-1.5">
                    Your Full Name
                  </label>
                  <input
                    id="donor-name"
                    type="text"
                    required
                    maxLength={100}
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    className="w-full px-3 py-2.5 bg-white border border-[#E4E1DA] text-sm text-zinc-900 focus:outline-none focus:border-[#14532D]"
                  />
                </div>
                <div>
                  <label htmlFor="donor-email" className="block text-xs font-medium text-zinc-700 mb-1.5">
                    Email for Receipt
                  </label>
                  <input
                    id="donor-email"
                    type="email"
                    required
                    maxLength={120}
                    value={donorEmail}
                    onChange={(e) => setDonorEmail(e.target.value)}
                    className="w-full px-3 py-2.5 bg-white border border-[#E4E1DA] text-sm text-zinc-900 focus:outline-none focus:border-[#14532D]"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="dedication-note" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Country or Dedication Note (Optional)
              </label>
              <textarea
                id="dedication-note"
                rows={2}
                maxLength={280}
                value={dedicationNote}
                onChange={(e) => setDedicationNote(e.target.value)}
                placeholder="Share your country or a brief note for the student..."
                className="w-full px-3 py-2 bg-white border border-[#E4E1DA] text-sm text-zinc-900 focus:outline-none focus:border-[#14532D] resize-none"
              />
            </div>

            {error && (
              <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 px-3 py-2">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E4E1DA]">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-sm font-medium text-zinc-700 border border-[#E4E1DA] hover:bg-[#F8F7F4] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || !user}
                className="px-6 py-2.5 bg-[#14532D] text-white text-sm font-medium hover:bg-[#0F3F22] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                {submitting
                  ? 'Saving...'
                  : momoTxId.trim() && paymentMethod === 'mobile_money'
                    ? 'Submit Transfer Confirmation'
                    : 'Record Pledge & View Details'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
