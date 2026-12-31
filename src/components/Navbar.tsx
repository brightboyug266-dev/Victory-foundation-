import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { PageRoute } from '../types/foundation';
import { PWAInstallButton } from './PWAInstallButton';

interface NavbarProps {
  activeRoute: PageRoute;
  onNavigate: (route: PageRoute, sectionId?: string) => void;
  onDonateClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeRoute,
  onNavigate,
  onDonateClick,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinkClass = (isActive: boolean) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer pb-0.5 ${
      isActive
        ? 'text-zinc-900 border-b border-[#14532D]'
        : 'text-zinc-600 hover:text-zinc-900 border-b border-transparent hover:border-zinc-300'
    }`;

  const handleLink = (route: PageRoute, sectionId?: string) => {
    setMobileOpen(false);
    onNavigate(route, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E4E1DA]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleLink('home')}
          className="font-serif text-xl font-semibold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#14532D] focus-visible:outline-offset-4"
        >
          Victory Foundation
        </button>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7"
        >
          <button
            type="button"
            onClick={() => handleLink('home', 'programs')}
            className={navLinkClass(false)}
          >
            Programs
          </button>
          <button
            type="button"
            onClick={() => handleLink('scholars')}
            className={navLinkClass(activeRoute === 'scholars')}
          >
            Scholars
          </button>
          <button
            type="button"
            onClick={() => handleLink('home', 'impact')}
            className={navLinkClass(false)}
          >
            Impact
          </button>
          <button
            type="button"
            onClick={() => handleLink('involved')}
            className={navLinkClass(activeRoute === 'involved')}
          >
            Get Involved
          </button>
          <button
            type="button"
            onClick={() => handleLink('portal')}
            className={navLinkClass(activeRoute === 'portal')}
          >
            Portal
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onDonateClick}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2 bg-[#14532D] text-white text-sm font-medium whitespace-nowrap shrink-0 hover:bg-[#0F3F22] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#14532D] focus-visible:outline-offset-2"
          >
            Donate Now
          </button>
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 text-zinc-800 hover:bg-[#F8F7F4] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-[#E4E1DA] px-6 py-4 space-y-1">
          <button
            type="button"
            onClick={() => handleLink('home', 'programs')}
            className="block w-full text-left py-2.5 text-sm font-medium text-zinc-700 hover:text-zinc-900"
          >
            Programs
          </button>
          <button
            type="button"
            onClick={() => handleLink('scholars')}
            className="block w-full text-left py-2.5 text-sm font-medium text-zinc-700 hover:text-zinc-900"
          >
            Scholars
          </button>
          <button
            type="button"
            onClick={() => handleLink('home', 'impact')}
            className="block w-full text-left py-2.5 text-sm font-medium text-zinc-700 hover:text-zinc-900"
          >
            Impact
          </button>
          <button
            type="button"
            onClick={() => handleLink('involved')}
            className="block w-full text-left py-2.5 text-sm font-medium text-zinc-700 hover:text-zinc-900"
          >
            Get Involved
          </button>
          <button
            type="button"
            onClick={() => handleLink('portal')}
            className="block w-full text-left py-2.5 text-sm font-medium text-zinc-700 hover:text-zinc-900"
          >
            Portal
          </button>
          <div className="pt-3 border-t border-[#E4E1DA] space-y-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onDonateClick();
              }}
              className="w-full py-2.5 px-4 bg-[#14532D] text-white text-sm font-medium hover:bg-[#0F3F22]"
            >
              Donate Now
            </button>
            <PWAInstallButton className="w-full py-2.5" label="Install on Phone" />
          </div>
        </div>
      )}
    </header>
  );
};
