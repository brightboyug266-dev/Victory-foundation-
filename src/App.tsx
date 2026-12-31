import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { DonateModal } from './components/DonateModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { GetInvolvedPage } from './components/GetInvolvedPage';
import { HomePage } from './components/HomePage';
import { Navbar } from './components/Navbar';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PortalPage } from './components/PortalPage';
import { ScholarDetailModal } from './components/ScholarDetailModal';
import { ScholarsPage } from './components/ScholarsPage';
import type { CurrencyCode } from './lib/currency';
import { auth, googleProvider } from './lib/firebase';
import {
  checkIsAdmin,
  fetchFoundationMetrics,
  fetchMobileMoneyConfig,
  fetchPublicScholars,
  fetchPublishedUpdates,
} from './services/foundationService';
import type {
  FoundationMetrics,
  ImpactUpdate,
  MobileMoneyConfig,
  PageRoute,
  Scholar,
} from './types/foundation';

const CURRENCY_STORAGE_KEY = 'vf_display_currency';

export default function App() {
  const [route, setRoute] = useState<PageRoute>('home');
  const [currency, setCurrency] = useState<CurrencyCode>(() => {
    try {
      const saved = window.localStorage.getItem(CURRENCY_STORAGE_KEY) as CurrencyCode | null;
      return saved || 'USD';
    } catch {
      return 'USD';
    }
  });
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const [scholars, setScholars] = useState<Scholar[]>([]);
  const [updates, setUpdates] = useState<ImpactUpdate[]>([]);
  const [metrics, setMetrics] = useState<FoundationMetrics | null>(null);
  const [mobileMoneyConfig, setMobileMoneyConfig] = useState<MobileMoneyConfig | null>(null);
  const [publicLoading, setPublicLoading] = useState(true);

  const [donateOpen, setDonateOpen] = useState(false);
  const [donateScholar, setDonateScholar] = useState<Scholar | null>(null);
  const [detailScholar, setDetailScholar] = useState<Scholar | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const handleCurrencyChange = useCallback((next: CurrencyCode) => {
    setCurrency(next);
    try {
      window.localStorage.setItem(CURRENCY_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 4000);
  }, []);

  const loadPublicData = useCallback(async () => {
    setPublicLoading(true);
    try {
      const [s, u, m, momo] = await Promise.all([
        fetchPublicScholars(),
        fetchPublishedUpdates(),
        fetchFoundationMetrics(),
        fetchMobileMoneyConfig(),
      ]);
      setScholars(s);
      setUpdates(u);
      setMetrics(m);
      setMobileMoneyConfig(momo);
    } catch (error) {
      console.error('Unable to load public foundation data:', error);
    } finally {
      setPublicLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPublicData();
  }, [loadPublicData]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        const adminStatus = await checkIsAdmin(
          nextUser.uid,
          nextUser.email,
          nextUser.emailVerified,
        );
        setIsAdmin(adminStatus);
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in successfully.');
    } catch (error) {
      console.error('Sign-in cancelled or failed:', error);
      showToast('Sign-in was cancelled.');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    showToast('Signed out.');
  };

  const handleNavigate = (nextRoute: PageRoute, sectionId?: string) => {
    setRoute(nextRoute);
    if (sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const openDonateModal = (scholar?: Scholar | null) => {
    setDonateScholar(scholar || null);
    setDonateOpen(true);
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-white text-zinc-900">
        <Navbar
          activeRoute={route}
          onNavigate={handleNavigate}
          onDonateClick={() => openDonateModal(null)}
        />

        <div className="flex-1">
          {route === 'home' && (
            <HomePage
              scholars={scholars}
              updates={updates}
              metrics={metrics}
              currency={currency}
              onCurrencyChange={handleCurrencyChange}
              loading={publicLoading}
              onNavigate={handleNavigate}
              onDonateClick={openDonateModal}
              onViewScholar={setDetailScholar}
            />
          )}

          {route === 'scholars' && (
            <ScholarsPage
              scholars={scholars}
              currency={currency}
              onCurrencyChange={handleCurrencyChange}
              loading={publicLoading}
              onViewScholar={setDetailScholar}
              onSponsor={(s) => openDonateModal(s)}
            />
          )}

          {route === 'involved' && (
            <GetInvolvedPage
              user={user}
              onSignIn={handleSignIn}
              onToast={showToast}
            />
          )}

          {route === 'portal' && (
            <PortalPage
              user={user}
              authReady={authReady}
              isAdmin={isAdmin}
              metrics={metrics}
              mobileMoneyConfig={mobileMoneyConfig}
              onSignIn={handleSignIn}
              onSignOut={handleSignOut}
              onPublicDataChanged={loadPublicData}
              onToast={showToast}
            />
          )}
        </div>

        <Footer
          currency={currency}
          onCurrencyChange={handleCurrencyChange}
          onNavigate={handleNavigate}
          onDonateClick={() => openDonateModal(null)}
        />

        <ScholarDetailModal
          scholar={detailScholar}
          currency={currency}
          onClose={() => setDetailScholar(null)}
          onSponsor={(s) => openDonateModal(s)}
        />

        <DonateModal
          isOpen={donateOpen}
          onClose={() => setDonateOpen(false)}
          user={user}
          currency={currency}
          onCurrencyChange={handleCurrencyChange}
          onSignIn={handleSignIn}
          scholars={scholars}
          mobileMoneyConfig={mobileMoneyConfig}
          preselectedScholar={donateScholar}
          onSuccess={(refCode) => {
            showToast(`Pledge ${refCode} recorded. View anytime in Portal.`);
          }}
        />

        <OfflineIndicator />

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-6 right-6 z-50 bg-zinc-900 text-white text-sm px-5 py-3 shadow-lg max-w-sm"
          >
            {toast}
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
