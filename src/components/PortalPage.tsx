import React, { useCallback, useEffect, useState } from 'react';
import { Download, LogOut, Plus, Trash2 } from 'lucide-react';
import type { User } from 'firebase/auth';
import { FUND_LABELS } from '../data/seedData';
import {
  deleteImpactUpdateAdmin,
  deleteScholarAdmin,
  exportDonationsCsv,
  fetchAllAidRequestsAdmin,
  fetchAllDonationsAdmin,
  fetchAllScholarsAdmin,
  fetchAllUpdatesAdmin,
  fetchAllVolunteersAdmin,
  fetchMyAidRequests,
  fetchMyDonations,
  fetchMyVolunteers,
  saveFoundationMetricsAdmin,
  saveImpactUpdateAdmin,
  saveMobileMoneyConfigAdmin,
  saveScholarAdmin,
  seedStarterFoundationData,
  updateAidRequestStatusAdmin,
  updateDonationStatusAdmin,
  updateVolunteerStatusAdmin,
} from '../services/foundationService';
import type {
  AidRequest,
  AidRequestStatus,
  Donation,
  DonationStatus,
  FoundationMetrics,
  ImpactCategory,
  ImpactStatus,
  ImpactUpdate,
  MobileMoneyAccount,
  MobileMoneyConfig,
  Scholar,
  ScholarCategory,
  UrgencyLevel,
  Volunteer,
  VolunteerStatus,
} from '../types/foundation';

interface PortalPageProps {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  metrics: FoundationMetrics | null;
  mobileMoneyConfig: MobileMoneyConfig | null;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onPublicDataChanged: () => Promise<void>;
  onToast: (message: string) => void;
}

type AdminTab = 'overview' | 'mobile_money' | 'scholars' | 'donations' | 'referrals' | 'volunteers' | 'updates';

const EMPTY_SCHOLAR = {
  id: '' as string,
  caseCode: 'VF-2027-07',
  firstName: '',
  age: '10',
  gradeLevel: 'Primary 4',
  category: 'Primary School' as ScholarCategory,
  district: '',
  termLabel: 'Term 1 · 2027',
  tuitionGoal: '120',
  raisedAmount: '0',
  summary: '',
  needsText: 'Full term tuition ($85)\nDaily school meals ($20)\nBooks & supplies ($15)',
  urgency: 'normal' as UrgencyLevel,
};

const EMPTY_UPDATE = {
  id: '',
  title: '',
  category: 'School Fees' as ImpactCategory,
  dateLabel: 'January 2027',
  summary: '',
  status: 'published' as ImpactStatus,
};

export const PortalPage: React.FC<PortalPageProps> = ({
  user,
  authReady,
  isAdmin,
  metrics,
  mobileMoneyConfig,
  onSignIn,
  onSignOut,
  onPublicDataChanged,
  onToast,
}) => {
  const [adminTab, setAdminTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');

  // Data stores
  const [scholars, setScholars] = useState<Scholar[]>([]);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [aidRequests, setAidRequests] = useState<AidRequest[]>([]);
  const [updates, setUpdates] = useState<ImpactUpdate[]>([]);

  // Form states
  const [showScholarForm, setShowScholarForm] = useState(false);
  const [scholarForm, setScholarForm] = useState(EMPTY_SCHOLAR);
  const [showUpdateForm, setShowUpdateForm] = useState(false);
  const [updateForm, setUpdateForm] = useState(EMPTY_UPDATE);
  const [metricsForm, setMetricsForm] = useState({
    childrenSupported: '0',
    termsFunded: '0',
    monthlyMeals: '0',
    activeSchools: '0',
    totalConfirmedUsd: '0',
  });
  const [momoEnabled, setMomoEnabled] = useState(true);
  const [momoNote, setMomoNote] = useState('After sending, paste your Mobile Money Transaction ID in the donation dialog so we can verify immediately.');
  const [momoAccounts, setMomoAccounts] = useState<MobileMoneyAccount[]>([
    { id: 'momo-1', network: 'MTN MoMo', number: '', accountName: 'Victory Foundation', country: '' },
  ]);

  useEffect(() => {
    if (mobileMoneyConfig) {
      setMomoEnabled(mobileMoneyConfig.enabled);
      setMomoNote(mobileMoneyConfig.defaultNote);
      if (mobileMoneyConfig.accounts.length > 0) {
        setMomoAccounts(mobileMoneyConfig.accounts);
      }
    }
  }, [mobileMoneyConfig]);

  useEffect(() => {
    if (metrics) {
      setMetricsForm({
        childrenSupported: String(metrics.childrenSupported),
        termsFunded: String(metrics.termsFunded),
        monthlyMeals: String(metrics.monthlyMeals),
        activeSchools: String(metrics.activeSchools),
        totalConfirmedUsd: String(metrics.totalConfirmedUsd),
      });
    }
  }, [metrics]);

  const loadPortalData = useCallback(async () => {
    if (!authReady || !user) return;
    setLoading(true);
    setError('');
    try {
      if (isAdmin) {
        const [s, d, v, a, u] = await Promise.all([
          fetchAllScholarsAdmin(),
          fetchAllDonationsAdmin(),
          fetchAllVolunteersAdmin(),
          fetchAllAidRequestsAdmin(),
          fetchAllUpdatesAdmin(),
        ]);
        setScholars(s);
        setDonations(d);
        setVolunteers(v);
        setAidRequests(a);
        setUpdates(u);
      } else {
        const [d, v, a] = await Promise.all([
          fetchMyDonations(user.uid),
          fetchMyVolunteers(user.uid),
          fetchMyAidRequests(user.uid),
        ]);
        setDonations(d);
        setVolunteers(v);
        setAidRequests(a);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load portal records.');
    } finally {
      setLoading(false);
    }
  }, [authReady, user, isAdmin]);

  useEffect(() => {
    void loadPortalData();
  }, [loadPortalData]);

  const handleSeed = async () => {
    setBusyId('seed');
    setError('');
    try {
      await seedStarterFoundationData();
      await Promise.all([loadPortalData(), onPublicDataChanged()]);
      onToast('Starter scholars, impact updates, and metrics published.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load starter data.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveScholar = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyId('scholar-form');
    setError('');
    try {
      await saveScholarAdmin({
        id: scholarForm.id || undefined,
        caseCode: scholarForm.caseCode,
        firstName: scholarForm.firstName,
        age: Number(scholarForm.age),
        gradeLevel: scholarForm.gradeLevel,
        category: scholarForm.category,
        district: scholarForm.district,
        termLabel: scholarForm.termLabel,
        tuitionGoal: Number(scholarForm.tuitionGoal),
        raisedAmount: Number(scholarForm.raisedAmount),
        summary: scholarForm.summary,
        needs: scholarForm.needsText.split('\n').map((l) => l.trim()).filter(Boolean),
        urgency: scholarForm.urgency,
      });
      setShowScholarForm(false);
      setScholarForm(EMPTY_SCHOLAR);
      await Promise.all([loadPortalData(), onPublicDataChanged()]);
      onToast('Scholar profile saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save scholar profile.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteScholar = async (id: string) => {
    setBusyId(id);
    setError('');
    try {
      await deleteScholarAdmin(id);
      await Promise.all([loadPortalData(), onPublicDataChanged()]);
      onToast('Scholar profile removed.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to remove scholar.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDonationStatus = async (donation: Donation, status: DonationStatus) => {
    setBusyId(donation.id);
    setError('');
    try {
      await updateDonationStatusAdmin(donation, status);
      await Promise.all([loadPortalData(), onPublicDataChanged()]);
      onToast(`Pledge ${donation.referenceCode} updated to ${status}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update donation status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleVolunteerStatus = async (id: string, status: VolunteerStatus) => {
    setBusyId(id);
    try {
      await updateVolunteerStatusAdmin(id, status);
      await loadPortalData();
      onToast('Volunteer status updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update volunteer status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleAidStatus = async (id: string, status: AidRequestStatus) => {
    setBusyId(id);
    try {
      await updateAidRequestStatusAdmin(id, status);
      await loadPortalData();
      onToast('Referral status updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update referral status.');
    } finally {
      setBusyId(null);
    }
  };

  const convertReferralToScholar = (req: AidRequest) => {
    const nextNum = String(scholars.length + 1).padStart(2, '0');
    setScholarForm({
      id: '',
      caseCode: `VF-2027-${nextNum}`,
      firstName: req.childFirstName,
      age: String(req.childAge),
      gradeLevel: req.gradeLevel,
      category: req.category,
      district: req.district,
      termLabel: 'Term 1 · 2027',
      tuitionGoal: String(req.estimatedFee),
      raisedAmount: '0',
      summary: req.story.slice(0, 580),
      needsText: `School tuition & exam fees ($${req.estimatedFee})\nLearning materials & uniforms`,
      urgency: req.urgency,
    });
    setAdminTab('scholars');
    setShowScholarForm(true);
  };

  const handleSaveUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyId('update-form');
    setError('');
    try {
      await saveImpactUpdateAdmin({
        id: updateForm.id || undefined,
        title: updateForm.title,
        category: updateForm.category,
        dateLabel: updateForm.dateLabel,
        summary: updateForm.summary,
        status: updateForm.status,
      });
      setShowUpdateForm(false);
      setUpdateForm(EMPTY_UPDATE);
      await Promise.all([loadPortalData(), onPublicDataChanged()]);
      onToast('Field update saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save update.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveMetrics = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyId('metrics');
    setError('');
    try {
      await saveFoundationMetricsAdmin({
        childrenSupported: Number(metricsForm.childrenSupported),
        termsFunded: Number(metricsForm.termsFunded),
        monthlyMeals: Number(metricsForm.monthlyMeals),
        activeSchools: Number(metricsForm.activeSchools),
        totalConfirmedUsd: Number(metricsForm.totalConfirmedUsd),
      });
      await onPublicDataChanged();
      onToast('Public impact metrics updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update metrics.');
    } finally {
      setBusyId(null);
    }
  };

  /* -------------------- AUTH GATE -------------------- */
  if (!authReady) {
    return (
      <main className="min-h-[70vh] bg-[#F8F7F4] flex items-center justify-center p-6">
        <p className="text-sm text-zinc-500">Checking session...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-[75vh] bg-[#F8F7F4] flex items-center justify-center px-6 py-16">
        <div className="max-w-md w-full bg-white border border-[#E4E1DA] p-8 md:p-10 text-center">
          <p className="text-xs font-medium uppercase tracking-widest text-zinc-500 mb-3">
            Victory Foundation
          </p>
          <h1 className="font-serif text-2xl md:text-3xl font-semibold text-zinc-900 mb-3">
            Founder &amp; Donor Portal
          </h1>
          <p className="text-sm text-zinc-600 leading-relaxed mb-8">
            Sign in with Google to view your personal pledge receipts, volunteer
            applications, and child referrals—or manage Victory Foundation operations
            if you are an authorized administrator.
          </p>
          <button
            type="button"
            onClick={() => void onSignIn()}
            className="w-full py-3 px-5 bg-[#14532D] text-white text-sm font-medium hover:bg-[#0F3F22] transition-colors cursor-pointer"
          >
            Sign In with Google
          </button>
        </div>
      </main>
    );
  }

  /* -------------------- DONOR / SUPPORTER VIEW -------------------- */
  if (!isAdmin) {
    return (
      <main className="bg-[#F8F7F4] min-h-[75vh] py-12 lg:py-16">
        <div className="max-w-5xl mx-auto px-6 lg:px-10 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E4E1DA]">
            <div>
              <p className="text-xs text-zinc-500 mb-1">Supporter Portal &middot; {user.email}</p>
              <h1 className="font-serif text-3xl font-semibold text-zinc-900">
                My Giving &amp; Submissions
              </h1>
            </div>
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-[#E4E1DA] text-xs font-medium text-zinc-700 hover:bg-[#EFECE6] cursor-pointer w-fit"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800">{error}</div>
          )}

          {/* My Donations */}
          <section className="bg-white border border-[#E4E1DA] p-6">
            <h2 className="font-serif text-xl font-semibold text-zinc-900 mb-4">
              My School-Fee Pledges ({donations.length})
            </h2>
            {loading ? (
              <p className="text-sm text-zinc-500">Loading your records...</p>
            ) : donations.length === 0 ? (
              <p className="text-sm text-zinc-600">You have not recorded any pledges yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#E4E1DA] text-xs text-zinc-500">
                    <tr>
                      <th className="py-2.5 pr-4 font-medium">Reference</th>
                      <th className="py-2.5 pr-4 font-medium">Fund / Scholar</th>
                      <th className="py-2.5 pr-4 font-medium text-right">Amount</th>
                      <th className="py-2.5 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E1DA]">
                    {donations.map((d) => (
                      <tr key={d.id}>
                        <td className="py-3 pr-4 font-mono tabular-nums text-xs text-zinc-900">{d.referenceCode}</td>
                        <td className="py-3 pr-4 text-zinc-700">
                          {d.scholarLabel || FUND_LABELS[d.fund] || d.fund}
                        </td>
                        <td className="py-3 pr-4 font-mono tabular-nums text-right text-zinc-900">
                          ${d.amount.toLocaleString()}
                        </td>
                        <td className="py-3 text-xs capitalize text-zinc-700">{d.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* My Volunteer Signups */}
          <section className="bg-white border border-[#E4E1DA] p-6">
            <h2 className="font-serif text-xl font-semibold text-zinc-900 mb-4">
              My Volunteer Applications ({volunteers.length})
            </h2>
            {volunteers.length === 0 ? (
              <p className="text-sm text-zinc-600">No volunteer registrations submitted.</p>
            ) : (
              <div className="divide-y divide-[#E4E1DA]">
                {volunteers.map((v) => (
                  <div key={v.id} className="py-3 flex flex-wrap justify-between gap-2 text-sm">
                    <div>
                      <p className="font-medium text-zinc-900">{v.skillsArea}</p>
                      <p className="text-xs text-zinc-500">{v.location} &middot; {v.availability}</p>
                    </div>
                    <span className="text-xs capitalize text-zinc-700">{v.status}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* My Aid Requests */}
          <section className="bg-white border border-[#E4E1DA] p-6">
            <h2 className="font-serif text-xl font-semibold text-zinc-900 mb-4">
              My Submitted Child Referrals ({aidRequests.length})
            </h2>
            {aidRequests.length === 0 ? (
              <p className="text-sm text-zinc-600">No child referrals submitted.</p>
            ) : (
              <div className="divide-y divide-[#E4E1DA]">
                {aidRequests.map((r) => (
                  <div key={r.id} className="py-3 flex flex-wrap justify-between gap-2 text-sm">
                    <div>
                      <p className="font-medium text-zinc-900">{r.childFirstName}, Age {r.childAge}</p>
                      <p className="text-xs text-zinc-500">
                        {r.gradeLevel} &middot; {r.district} &middot; Est. ${r.estimatedFee}
                      </p>
                    </div>
                    <span className="text-xs capitalize text-zinc-700">{r.status.replace('_', ' ')}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    );
  }

  /* -------------------- FOUNDER / ADMIN CONSOLE -------------------- */
  const totalConfirmed = donations
    .filter((d) => d.status === 'confirmed' || d.status === 'disbursed')
    .reduce((sum, d) => sum + d.amount, 0);
  const totalPledged = donations
    .filter((d) => d.status === 'pledged')
    .reduce((sum, d) => sum + d.amount, 0);
  const pendingReferrals = aidRequests.filter((a) => a.status === 'pending').length;

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'mobile_money', label: 'Mobile Money' },
    { id: 'scholars', label: `Scholars (${scholars.length})` },
    { id: 'donations', label: `Donations (${donations.length})` },
    { id: 'referrals', label: `Referrals (${aidRequests.length})` },
    { id: 'volunteers', label: `Volunteers (${volunteers.length})` },
    { id: 'updates', label: `Updates (${updates.length})` },
  ];

  const handleSaveMobileMoney = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyId('momo');
    setError('');
    try {
      await saveMobileMoneyConfigAdmin({
        enabled: momoEnabled,
        accounts: momoAccounts,
        defaultNote: momoNote,
      });
      await onPublicDataChanged();
      onToast('Direct Mobile Money receiving details saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save Mobile Money settings.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <main className="bg-[#F8F7F4] min-h-[80vh] py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E4E1DA] mb-6">
          <div>
            <p className="text-xs text-zinc-500 mb-1">
              Founder Administration &middot; {user.email}
            </p>
            <h1 className="font-serif text-3xl font-semibold text-zinc-900">
              Victory Foundation Portal
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {scholars.length === 0 && (
              <button
                type="button"
                disabled={busyId === 'seed'}
                onClick={() => void handleSeed()}
                className="px-4 py-2 bg-[#14532D] text-white text-xs font-medium hover:bg-[#0F3F22] disabled:opacity-50 cursor-pointer"
              >
                {busyId === 'seed' ? 'Loading Starter Data...' : 'Load Starter Data'}
              </button>
            )}
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-[#E4E1DA] text-xs font-medium text-zinc-700 hover:bg-[#EFECE6] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1 bg-white border border-[#E4E1DA] p-1 mb-8">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setAdminTab(t.id)}
              className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                adminTab === t.id
                  ? 'bg-[#14532D] text-white'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 px-4 py-3 mb-6 text-sm text-red-800">{error}</div>
        )}

        {/* TAB: OVERVIEW & METRICS */}
        {adminTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-[#E4E1DA] divide-y lg:divide-y-0 lg:divide-x divide-[#E4E1DA]">
              <div className="p-6">
                <p className="font-mono tabular-nums text-2xl font-medium text-zinc-900">
                  ${totalConfirmed.toLocaleString()}
                </p>
                <p className="text-xs text-zinc-500 mt-1">Confirmed / Disbursed Gifts</p>
              </div>
              <div className="p-6">
                <p className="font-mono tabular-nums text-2xl font-medium text-zinc-900">
                  ${totalPledged.toLocaleString()}
                </p>
                <p className="text-xs text-zinc-500 mt-1">Pending Pledges</p>
              </div>
              <div className="p-6">
                <p className="font-mono tabular-nums text-2xl font-medium text-zinc-900">
                  {pendingReferrals}
                </p>
                <p className="text-xs text-zinc-500 mt-1">Referrals Awaiting Review</p>
              </div>
              <div className="p-6">
                <p className="font-mono tabular-nums text-2xl font-medium text-zinc-900">
                  {volunteers.length}
                </p>
                <p className="text-xs text-zinc-500 mt-1">Registered Volunteers</p>
              </div>
            </div>

            <form onSubmit={handleSaveMetrics} className="bg-white border border-[#E4E1DA] p-6 md:p-8 space-y-5">
              <div>
                <h2 className="font-serif text-xl font-semibold text-zinc-900">
                  Public Homepage Impact Counters
                </h2>
                <p className="text-xs text-zinc-500 mt-1">
                  Update the verified numbers displayed in the ribbon beneath the homepage hero.
                </p>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                <div>
                  <label htmlFor="m-children" className="block text-xs font-medium text-zinc-700 mb-1">
                    Children Supported
                  </label>
                  <input
                    id="m-children"
                    type="number"
                    min={0}
                    value={metricsForm.childrenSupported}
                    onChange={(e) => setMetricsForm({ ...metricsForm, childrenSupported: e.target.value })}
                    className="w-full px-3 py-2 border border-[#E4E1DA] font-mono tabular-nums text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="m-terms" className="block text-xs font-medium text-zinc-700 mb-1">
                    Terms Funded
                  </label>
                  <input
                    id="m-terms"
                    type="number"
                    min={0}
                    value={metricsForm.termsFunded}
                    onChange={(e) => setMetricsForm({ ...metricsForm, termsFunded: e.target.value })}
                    className="w-full px-3 py-2 border border-[#E4E1DA] font-mono tabular-nums text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="m-meals" className="block text-xs font-medium text-zinc-700 mb-1">
                    Monthly Meals
                  </label>
                  <input
                    id="m-meals"
                    type="number"
                    min={0}
                    value={metricsForm.monthlyMeals}
                    onChange={(e) => setMetricsForm({ ...metricsForm, monthlyMeals: e.target.value })}
                    className="w-full px-3 py-2 border border-[#E4E1DA] font-mono tabular-nums text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="m-schools" className="block text-xs font-medium text-zinc-700 mb-1">
                    Partner Schools
                  </label>
                  <input
                    id="m-schools"
                    type="number"
                    min={0}
                    value={metricsForm.activeSchools}
                    onChange={(e) => setMetricsForm({ ...metricsForm, activeSchools: e.target.value })}
                    className="w-full px-3 py-2 border border-[#E4E1DA] font-mono tabular-nums text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="m-usd" className="block text-xs font-medium text-zinc-700 mb-1">
                    Total Confirmed ($)
                  </label>
                  <input
                    id="m-usd"
                    type="number"
                    min={0}
                    step="0.01"
                    value={metricsForm.totalConfirmedUsd}
                    onChange={(e) => setMetricsForm({ ...metricsForm, totalConfirmedUsd: e.target.value })}
                    className="w-full px-3 py-2 border border-[#E4E1DA] font-mono tabular-nums text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busyId === 'metrics'}
                className="px-5 py-2.5 bg-[#14532D] text-white text-sm font-medium hover:bg-[#0F3F22] disabled:opacity-50 cursor-pointer"
              >
                {busyId === 'metrics' ? 'Saving...' : 'Save Impact Counters'}
              </button>
            </form>
          </div>
        )}

        {/* TAB: MOBILE MONEY DIRECT CONFIG */}
        {adminTab === 'mobile_money' && (
          <form onSubmit={handleSaveMobileMoney} className="bg-white border border-[#E4E1DA] p-6 md:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E4E1DA]">
              <div>
                <h2 className="font-serif text-xl font-semibold text-zinc-900">
                  Direct Mobile Money Receiving Accounts
                </h2>
                <p className="text-xs text-zinc-500 mt-1">
                  Enter your real MTN MoMo, Airtel Money, M-Pesa, or Merchant Till numbers. Donors see these exact numbers inside the Donate dialog with one-click copy.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-800 shrink-0 cursor-pointer">
                <input
                  type="checkbox"
                  checked={momoEnabled}
                  onChange={(e) => setMomoEnabled(e.target.checked)}
                  className="w-4 h-4 accent-[#14532D]"
                />
                <span>Show to donors</span>
              </label>
            </div>

            <div className="space-y-4">
              {momoAccounts.map((acc, idx) => (
                <div
                  key={acc.id}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 p-4 bg-[#F8F7F4] border border-[#E4E1DA] items-end"
                >
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1">
                      Network
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={40}
                      placeholder="MTN MoMo / Airtel / M-Pesa"
                      value={acc.network}
                      onChange={(e) => {
                        const next = [...momoAccounts];
                        next[idx] = { ...acc, network: e.target.value };
                        setMomoAccounts(next);
                      }}
                      className="w-full px-3 py-2 bg-white border border-[#E4E1DA] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1">
                      Number / Merchant Code
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={40}
                      placeholder="+256 7XX XXXXXX or Till"
                      value={acc.number}
                      onChange={(e) => {
                        const next = [...momoAccounts];
                        next[idx] = { ...acc, number: e.target.value };
                        setMomoAccounts(next);
                      }}
                      className="w-full px-3 py-2 bg-white border border-[#E4E1DA] text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1">
                      Registered Name
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      placeholder="Account holder name"
                      value={acc.accountName}
                      onChange={(e) => {
                        const next = [...momoAccounts];
                        next[idx] = { ...acc, accountName: e.target.value };
                        setMomoAccounts(next);
                      }}
                      className="w-full px-3 py-2 bg-white border border-[#E4E1DA] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1">
                      Country (Optional)
                    </label>
                    <input
                      type="text"
                      maxLength={40}
                      placeholder="Uganda / Kenya / Ghana"
                      value={acc.country}
                      onChange={(e) => {
                        const next = [...momoAccounts];
                        next[idx] = { ...acc, country: e.target.value };
                        setMomoAccounts(next);
                      }}
                      className="w-full px-3 py-2 bg-white border border-[#E4E1DA] text-sm"
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={momoAccounts.length <= 1}
                      onClick={() => setMomoAccounts(momoAccounts.filter((a) => a.id !== acc.id))}
                      className="px-3 py-2 border border-[#E4E1DA] bg-white text-xs text-zinc-600 hover:text-red-700 disabled:opacity-40 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}

              {momoAccounts.length < 8 && (
                <button
                  type="button"
                  onClick={() =>
                    setMomoAccounts([
                      ...momoAccounts,
                      {
                        id: `momo-${Date.now()}`,
                        network: 'Airtel Money',
                        number: '',
                        accountName: 'Victory Foundation',
                        country: '',
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#E4E1DA] text-xs font-medium text-zinc-800 hover:bg-[#EFECE6] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Another Mobile Money Number</span>
                </button>
              )}
            </div>

            <div>
              <label htmlFor="momo-default-note" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Transfer Instructions Shown to Donors
              </label>
              <textarea
                id="momo-default-note"
                rows={2}
                maxLength={400}
                value={momoNote}
                onChange={(e) => setMomoNote(e.target.value)}
                className="w-full px-3 py-2 border border-[#E4E1DA] text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={busyId === 'momo'}
              className="px-6 py-2.5 bg-[#14532D] text-white text-sm font-medium hover:bg-[#0F3F22] disabled:opacity-50 cursor-pointer"
            >
              {busyId === 'momo' ? 'Saving...' : 'Save Mobile Money Details'}
            </button>
          </form>
        )}

        {/* TAB: SCHOLARS */}
        {adminTab === 'scholars' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-zinc-600">
                Publish anonymized school-fee profiles (first names only, no phone or address).
              </p>
              <button
                type="button"
                onClick={() => {
                  setScholarForm({
                    ...EMPTY_SCHOLAR,
                    caseCode: `VF-2027-${String(scholars.length + 1).padStart(2, '0')}`,
                  });
                  setShowScholarForm(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#14532D] text-white text-xs font-medium hover:bg-[#0F3F22] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Scholar</span>
              </button>
            </div>

            {showScholarForm && (
              <form onSubmit={handleSaveScholar} className="bg-white border border-[#E4E1DA] p-6 space-y-4">
                <h2 className="font-serif text-lg font-semibold text-zinc-900">
                  {scholarForm.id ? 'Edit Scholar Profile' : 'New Scholar Profile'}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <input
                    required
                    placeholder="Case Code (VF-2027-01)"
                    value={scholarForm.caseCode}
                    onChange={(e) => setScholarForm({ ...scholarForm, caseCode: e.target.value })}
                    className="px-3 py-2 border border-[#E4E1DA] text-sm font-mono"
                  />
                  <input
                    required
                    placeholder="First Name Only"
                    value={scholarForm.firstName}
                    onChange={(e) => setScholarForm({ ...scholarForm, firstName: e.target.value })}
                    className="px-3 py-2 border border-[#E4E1DA] text-sm"
                  />
                  <input
                    required
                    type="number"
                    min={3}
                    max={24}
                    placeholder="Age"
                    value={scholarForm.age}
                    onChange={(e) => setScholarForm({ ...scholarForm, age: e.target.value })}
                    className="px-3 py-2 border border-[#E4E1DA] text-sm font-mono"
                  />
                  <input
                    required
                    placeholder="Grade (e.g. Grade 5, Primary 4)"
                    value={scholarForm.gradeLevel}
                    onChange={(e) => setScholarForm({ ...scholarForm, gradeLevel: e.target.value })}
                    className="px-3 py-2 border border-[#E4E1DA] text-sm"
                  />
                  <select
                    value={scholarForm.category}
                    onChange={(e) => setScholarForm({ ...scholarForm, category: e.target.value as ScholarCategory })}
                    className="px-3 py-2 bg-white border border-[#E4E1DA] text-sm"
                  >
                    <option value="Primary School">Primary School</option>
                    <option value="Secondary School">Secondary School</option>
                    <option value="Vocational">Vocational</option>
                    <option value="Supplies & Care">Supplies &amp; Care</option>
                  </select>
                  <input
                    required
                    placeholder="City, Country (e.g. Nairobi, Kenya)"
                    value={scholarForm.district}
                    onChange={(e) => setScholarForm({ ...scholarForm, district: e.target.value })}
                    className="px-3 py-2 border border-[#E4E1DA] text-sm"
                  />
                  <input
                    required
                    type="number"
                    min={1}
                    placeholder="Tuition Goal (USD)"
                    value={scholarForm.tuitionGoal}
                    onChange={(e) => setScholarForm({ ...scholarForm, tuitionGoal: e.target.value })}
                    className="px-3 py-2 border border-[#E4E1DA] text-sm font-mono"
                  />
                  <input
                    required
                    type="number"
                    min={0}
                    placeholder="Raised So Far (USD)"
                    value={scholarForm.raisedAmount}
                    onChange={(e) => setScholarForm({ ...scholarForm, raisedAmount: e.target.value })}
                    className="px-3 py-2 border border-[#E4E1DA] text-sm font-mono"
                  />
                  <input
                    required
                    placeholder="Term Label (Term 1 · 2027)"
                    value={scholarForm.termLabel}
                    onChange={(e) => setScholarForm({ ...scholarForm, termLabel: e.target.value })}
                    className="px-3 py-2 border border-[#E4E1DA] text-sm"
                  />
                  <select
                    value={scholarForm.urgency}
                    onChange={(e) => setScholarForm({ ...scholarForm, urgency: e.target.value as UrgencyLevel })}
                    className="px-3 py-2 bg-white border border-[#E4E1DA] text-sm"
                  >
                    <option value="normal">Standard Urgency</option>
                    <option value="priority">Priority Need</option>
                  </select>
                </div>
                <textarea
                  required
                  minLength={10}
                  maxLength={600}
                  rows={3}
                  placeholder="Anonymized story & educational goals..."
                  value={scholarForm.summary}
                  onChange={(e) => setScholarForm({ ...scholarForm, summary: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E4E1DA] text-sm"
                />
                <textarea
                  rows={3}
                  placeholder="One need item per line (e.g. Full term tuition ($85))"
                  value={scholarForm.needsText}
                  onChange={(e) => setScholarForm({ ...scholarForm, needsText: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E4E1DA] text-sm"
                />
                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={busyId === 'scholar-form'}
                    className="px-5 py-2 bg-[#14532D] text-white text-sm font-medium hover:bg-[#0F3F22] cursor-pointer"
                  >
                    Save Scholar
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowScholarForm(false)}
                    className="px-4 py-2 border border-[#E4E1DA] text-sm text-zinc-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="bg-white border border-[#E4E1DA] overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E4E1DA] text-xs text-zinc-500">
                  <tr>
                    <th className="py-3 px-4 font-medium">Case</th>
                    <th className="py-3 px-4 font-medium">Student</th>
                    <th className="py-3 px-4 font-medium">Category</th>
                    <th className="py-3 px-4 font-medium text-right">Funding</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                    <th className="py-3 px-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E1DA]">
                  {scholars.map((s) => (
                    <tr key={s.id}>
                      <td className="py-3 px-4 font-mono tabular-nums text-xs">{s.caseCode}</td>
                      <td className="py-3 px-4">
                        <span className="font-medium text-zinc-900">{s.firstName}, {s.age}</span>
                        <span className="block text-xs text-zinc-500">{s.gradeLevel} &middot; {s.district}</span>
                      </td>
                      <td className="py-3 px-4 text-xs text-zinc-600">{s.category}</td>
                      <td className="py-3 px-4 font-mono tabular-nums text-right text-xs">
                        ${s.raisedAmount.toLocaleString()} / ${s.tuitionGoal.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-xs capitalize text-zinc-700">{s.status.replace('_', ' ')}</td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setScholarForm({
                              id: s.id,
                              caseCode: s.caseCode,
                              firstName: s.firstName,
                              age: String(s.age),
                              gradeLevel: s.gradeLevel,
                              category: s.category,
                              district: s.district,
                              termLabel: s.termLabel,
                              tuitionGoal: String(s.tuitionGoal),
                              raisedAmount: String(s.raisedAmount),
                              summary: s.summary,
                              needsText: s.needs.join('\n'),
                              urgency: s.urgency,
                            });
                            setShowScholarForm(true);
                          }}
                          className="text-xs font-medium text-[#14532D] hover:underline mr-3 cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${s.firstName}`}
                          disabled={busyId === s.id}
                          onClick={() => void handleDeleteScholar(s.id)}
                          className="text-zinc-400 hover:text-red-700 cursor-pointer align-middle"
                        >
                          <Trash2 className="w-4 h-4 inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {scholars.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-8 px-4 text-center text-sm text-zinc-500">
                        No scholars yet. Click &ldquo;Add Scholar&rdquo; or &ldquo;Load Starter Data&rdquo;.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: DONATIONS */}
        {adminTab === 'donations' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-zinc-600">
                Confirming a pledge atomically updates the scholar&apos;s raised tuition balance and total confirmed USD.
              </p>
              {donations.length > 0 && (
                <button
                  type="button"
                  onClick={() => exportDonationsCsv(donations)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-[#E4E1DA] text-xs font-medium text-zinc-800 hover:bg-[#EFECE6] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              )}
            </div>

            <div className="bg-white border border-[#E4E1DA] overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E4E1DA] text-xs text-zinc-500">
                  <tr>
                    <th className="py-3 px-4 font-medium">Reference</th>
                    <th className="py-3 px-4 font-medium">Donor</th>
                    <th className="py-3 px-4 font-medium">Designation</th>
                    <th className="py-3 px-4 font-medium text-right">Amount</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E1DA]">
                  {donations.map((d) => (
                    <tr key={d.id}>
                      <td className="py-3 px-4">
                        <span className="font-mono tabular-nums text-xs text-zinc-900 block">{d.referenceCode}</span>
                        {d.dedicationNote && d.dedicationNote.includes('MoMo TxID:') && (
                          <span className="font-mono text-[11px] text-[#14532D] block mt-0.5 break-all">
                            {d.dedicationNote.split('|')[0].trim()}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-medium text-zinc-900">{d.donorName}</span>
                        <span className="block text-xs text-zinc-500">{d.donorEmail}</span>
                      </td>
                      <td className="py-3 px-4 text-xs text-zinc-600">
                        {d.scholarLabel || FUND_LABELS[d.fund] || d.fund}
                        <span className="block text-zinc-400">
                          {d.frequency === 'monthly' ? 'Monthly' : 'One-time'}
                          {d.paymentMethod === 'mobile_money' ? ' · Mobile Money' : ''}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-right text-sm font-medium text-zinc-900">
                        ${d.amount.toLocaleString()}
                      </td>
                      <td className="py-3 px-4">
                        <select
                          aria-label={`Status for ${d.referenceCode}`}
                          disabled={busyId === d.id}
                          value={d.status}
                          onChange={(e) => void handleDonationStatus(d, e.target.value as DonationStatus)}
                          className="px-2.5 py-1.5 bg-white border border-[#E4E1DA] text-xs text-zinc-800 focus:outline-none focus:border-[#14532D]"
                        >
                          <option value="pledged">Pledged</option>
                          <option value="confirmed">Confirmed (Counts Toward Goal)</option>
                          <option value="disbursed">Disbursed to School</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                  {donations.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 px-4 text-center text-sm text-zinc-500">
                        No donor pledges recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: REFERRALS / AID REQUESTS */}
        {adminTab === 'referrals' && (
          <div className="bg-white border border-[#E4E1DA] divide-y divide-[#E4E1DA]">
            {aidRequests.length === 0 ? (
              <p className="p-8 text-center text-sm text-zinc-500">
                No child referrals or school-fee requests submitted yet.
              </p>
            ) : (
              aidRequests.map((r) => (
                <div key={r.id} className="p-6 flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                  <div className="space-y-1.5 max-w-2xl">
                    <p className="text-xs text-zinc-500">
                      {r.category} &middot; {r.district} &middot; Est. <span className="font-mono tabular-nums">${r.estimatedFee}</span>
                      {r.urgency === 'priority' ? ' · Priority' : ''}
                    </p>
                    <h3 className="font-serif text-lg font-semibold text-zinc-900">
                      {r.childFirstName}, Age {r.childAge} ({r.gradeLevel})
                    </h3>
                    <p className="text-xs text-zinc-600">
                      School: {r.schoolName} &middot; Referred by {r.submitterName} ({r.relationship}, {r.submitterPhone}, {r.submitterEmail})
                    </p>
                    <p className="text-sm text-zinc-700 leading-relaxed pt-1">{r.story}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <select
                      aria-label={`Status for referral ${r.childFirstName}`}
                      value={r.status}
                      disabled={busyId === r.id}
                      onChange={(e) => void handleAidStatus(r.id, e.target.value as AidRequestStatus)}
                      className="px-3 py-2 bg-white border border-[#E4E1DA] text-xs"
                    >
                      <option value="pending">Pending</option>
                      <option value="under_review">Under Review</option>
                      <option value="approved">Approved</option>
                      <option value="declined">Declined</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => convertReferralToScholar(r)}
                      className="px-3.5 py-2 bg-[#14532D] text-white text-xs font-medium hover:bg-[#0F3F22] cursor-pointer whitespace-nowrap"
                    >
                      Publish as Scholar
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB: VOLUNTEERS */}
        {adminTab === 'volunteers' && (
          <div className="bg-white border border-[#E4E1DA] overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E4E1DA] text-xs text-zinc-500">
                <tr>
                  <th className="py-3 px-4 font-medium">Applicant</th>
                  <th className="py-3 px-4 font-medium">Skills Area</th>
                  <th className="py-3 px-4 font-medium">Location &amp; Availability</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E1DA]">
                {volunteers.map((v) => (
                  <tr key={v.id}>
                    <td className="py-3 px-4">
                      <span className="font-medium text-zinc-900">{v.fullName}</span>
                      <span className="block text-xs text-zinc-500">{v.email} &middot; {v.phone}</span>
                    </td>
                    <td className="py-3 px-4 text-xs text-zinc-700">{v.skillsArea}</td>
                    <td className="py-3 px-4 text-xs text-zinc-600">
                      {v.location} &middot; {v.availability}
                      {v.message && <span className="block text-zinc-500 mt-0.5">{v.message}</span>}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        aria-label={`Volunteer status for ${v.fullName}`}
                        value={v.status}
                        disabled={busyId === v.id}
                        onChange={(e) => void handleVolunteerStatus(v.id, e.target.value as VolunteerStatus)}
                        className="px-2.5 py-1.5 bg-white border border-[#E4E1DA] text-xs"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="active">Active</option>
                        <option value="archived">Archived</option>
                      </select>
                    </td>
                  </tr>
                ))}
                {volunteers.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-8 px-4 text-center text-sm text-zinc-500">
                      No volunteer sign-ups yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB: IMPACT UPDATES */}
        {adminTab === 'updates' && (
          <div className="space-y-6">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setUpdateForm(EMPTY_UPDATE);
                  setShowUpdateForm(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#14532D] text-white text-xs font-medium hover:bg-[#0F3F22] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>New Field Update</span>
              </button>
            </div>

            {showUpdateForm && (
              <form onSubmit={handleSaveUpdate} className="bg-white border border-[#E4E1DA] p-6 space-y-4">
                <h2 className="font-serif text-lg font-semibold text-zinc-900">
                  {updateForm.id ? 'Edit Field Update' : 'Publish Field Update'}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input
                    required
                    minLength={4}
                    maxLength={120}
                    placeholder="Headline"
                    value={updateForm.title}
                    onChange={(e) => setUpdateForm({ ...updateForm, title: e.target.value })}
                    className="sm:col-span-2 px-3 py-2 border border-[#E4E1DA] text-sm"
                  />
                  <input
                    required
                    maxLength={40}
                    placeholder="Date (e.g. January 2027)"
                    value={updateForm.dateLabel}
                    onChange={(e) => setUpdateForm({ ...updateForm, dateLabel: e.target.value })}
                    className="px-3 py-2 border border-[#E4E1DA] text-sm"
                  />
                  <select
                    value={updateForm.category}
                    onChange={(e) => setUpdateForm({ ...updateForm, category: e.target.value as ImpactCategory })}
                    className="px-3 py-2 bg-white border border-[#E4E1DA] text-sm"
                  >
                    <option value="School Fees">School Fees</option>
                    <option value="Orphan Care">Orphan Care</option>
                    <option value="Meals & Books">Meals &amp; Books</option>
                    <option value="Foundation Report">Foundation Report</option>
                  </select>
                  <select
                    value={updateForm.status}
                    onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value as ImpactStatus })}
                    className="px-3 py-2 bg-white border border-[#E4E1DA] text-sm"
                  >
                    <option value="published">Published (Public)</option>
                    <option value="draft">Draft (Admin Only)</option>
                  </select>
                </div>
                <textarea
                  required
                  minLength={10}
                  maxLength={800}
                  rows={3}
                  placeholder="Write a brief report summarizing what was accomplished..."
                  value={updateForm.summary}
                  onChange={(e) => setUpdateForm({ ...updateForm, summary: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E4E1DA] text-sm"
                />
                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={busyId === 'update-form'}
                    className="px-5 py-2 bg-[#14532D] text-white text-sm font-medium cursor-pointer"
                  >
                    Save Update
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowUpdateForm(false)}
                    className="px-4 py-2 border border-[#E4E1DA] text-sm text-zinc-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="bg-white border border-[#E4E1DA] divide-y divide-[#E4E1DA]">
              {updates.map((u) => (
                <div key={u.id} className="p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-zinc-500 mb-1">
                      {u.category} &middot; {u.dateLabel} &middot; <span className="capitalize">{u.status}</span>
                    </p>
                    <h3 className="font-serif text-lg font-semibold text-zinc-900 mb-1">{u.title}</h3>
                    <p className="text-sm text-zinc-600">{u.summary}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setUpdateForm({
                          id: u.id,
                          title: u.title,
                          category: u.category,
                          dateLabel: u.dateLabel,
                          summary: u.summary,
                          status: u.status,
                        });
                        setShowUpdateForm(true);
                      }}
                      className="text-xs font-medium text-[#14532D] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete update ${u.title}`}
                      onClick={() => {
                        void deleteImpactUpdateAdmin(u.id).then(async () => {
                          await Promise.all([loadPortalData(), onPublicDataChanged()]);
                          onToast('Field update deleted.');
                        });
                      }}
                      className="text-zinc-400 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {updates.length === 0 && (
                <p className="p-8 text-center text-sm text-zinc-500">No field updates created yet.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
};
