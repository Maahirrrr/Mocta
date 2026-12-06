import React, { useState, useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { ArrowLeft } from 'lucide-react';
import { Link, useLocation } from '../lib/router';

const NAV_ITEMS = [
  { label: 'Overview', to: '/' },
  { label: '5 Engines', to: '/engines' },
  { label: 'Live Engine', to: '/engine' },
  { label: 'Pricing & Roadmap', to: '/pricing' },
  { label: 'Brand Kit', to: '/brand' },
  { label: 'AI Safety', to: '/compliance' },
];

export const SubPageNav: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const isNative = Capacitor.isNativePlatform();

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (isNative) {
    const pageTitle =
      pathname === '/engines'
        ? 'Philosophers'
        : pathname === '/compliance'
        ? 'Safety & Privacy'
        : pathname === '/pricing'
        ? 'Quota & Info'
        : 'Mocta';
    return (
      <header className="sticky top-0 z-40 w-full bg-[#141413] border-b border-[#2d2d2a] pt-[env(safe-area-inset-top)]">
        <div className="h-14 px-3 flex items-center justify-between gap-2">
          <Link
            to="/engine"
            className="h-10 px-3 rounded-lg hover:bg-[#1e1e1c] text-[#f7f6f2] text-[14px] font-medium inline-flex items-center gap-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-[#2b8bf2]" />
            <span>Back to Chat</span>
          </Link>
          <span className="text-[14px] font-medium text-[#a3a29a] pr-2">{pageTitle}</span>
        </div>
      </header>
    );
  }

  return (
    <header className="rounded-lg sticky top-0 z-40 w-full bg-[#171716]/95 backdrop-blur-md border-b border-[#2d2d2a] pt-[max(12px,env(safe-area-inset-top))] pb-3 pl-[max(14px,env(safe-area-inset-left))] pr-[max(14px,env(safe-area-inset-right))] flex items-center justify-between gap-3">
      <div className="relative">
        <div className="rounded-lg w-[min(280px,54vw)] h-[48px] bg-[#1a1a18] border border-[#2d2d2a] flex items-center justify-between pl-[14px] pr-[3px]">
          <Link
            to="/"
            aria-label="Mocta home"
            className="inline-flex items-center text-[20px] font-medium tracking-[-0.03em] leading-none text-[#f7f6f2] hover:opacity-80 transition-opacity min-h-[44px]"
          >
            <span>Mocta</span>
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="rounded-lg sky-menu-btn w-[44px] h-[44px] bg-[#2b8bf2] hover:bg-[#1f78dc] transition-colors flex flex-col items-center justify-center gap-[5px] shrink-0"
          >
            <span className="line-top block w-[16px] h-[1.5px] bg-[#ffffff]" />
            <span className="line-bot block w-[16px] h-[1.5px] bg-[#ffffff]" />
          </button>
        </div>

        {menuOpen && (
          <nav
            aria-label="Site navigation"
            data-lenis-prevent
            className="rounded-lg absolute left-0 top-[calc(100%+6px)] w-[min(344px,92vw)] max-h-[calc(100svh-80px)] overflow-y-auto bg-[#171716] border border-[#2d2d2a] p-3 flex flex-col gap-1 z-50 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.6)]"
          >
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`px-3 py-2.5 min-h-[44px] text-[15px] font-medium transition-colors flex items-center justify-between ${
                  pathname === item.to
                    ? 'bg-[#1a1a18] text-[#2b8bf2]'
                    : 'text-[#f7f6f2] hover:bg-[#1a1a18]'
                }`}
              >
                <span>{item.label}</span>
                <span className="text-[#a3a29a] text-[14px]">-&gt;</span>
              </Link>
            ))}
            <div className="rounded-lg mt-2 pt-2 border-t border-[#2d2d2a] flex items-center gap-4 px-3 text-[14px] text-[#a3a29a]">
              <Link to="/privacy" className="hover:text-[#f7f6f2] min-h-[44px] inline-flex items-center">
                Privacy
              </Link>
              <Link to="/terms" className="hover:text-[#f7f6f2] min-h-[44px] inline-flex items-center">
                Terms
              </Link>
            </div>
          </nav>
        )}
      </div>

      <nav aria-label="Primary pages" className="hidden lg:flex items-center gap-7 text-[15px]">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className={`transition-colors py-2 ${
              pathname === item.to
                ? 'text-[#f7f6f2] font-medium'
                : 'text-[#a3a29a] hover:text-[#f7f6f2]'
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <Link
        to="/engine"
        className="rounded-lg h-[46px] px-[20px] max-[640px]:px-[14px] bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] text-[15px] font-medium inline-flex items-center justify-center transition-colors whitespace-nowrap shrink-0"
      >
        Test a Thesis
      </Link>
    </header>
  );
};
