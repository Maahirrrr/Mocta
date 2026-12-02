import React, { useEffect, useRef, useState } from 'react';
import { Link } from '../lib/router';
import { SKY_ASSETS } from '../lib/assets';
import { mountSkyTearCanvas } from '../lib/skyTearShader';

export const Hero: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [canvasReady, setCanvasReady] = useState(false);
  const [hintHidden, setHintHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const isSmallScreen = window.matchMedia('(max-width: 767px)').matches;
    return mountSkyTearCanvas(canvas, {
      mode: 'hero',
      skyUrl: isSmallScreen ? SKY_ASSETS.skyMobile : SKY_ASSETS.skyFull,
      underUrl: isSmallScreen ? SKY_ASSETS.paintingMobile : SKY_ASSETS.painting,
      handUrl: SKY_ASSETS.hand,
      onFirstMove: () => setHintHidden(true),
      onReady: () => setCanvasReady(true),
    });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const routeLinks = [
    { label: 'Overview', to: '/' },
    { label: '5 Reasoning Engines', to: '/engines' },
    { label: 'Live Dialectical Arena', to: '/engine' },
    { label: 'Plans & Roadmap', to: '/pricing' },
    { label: 'EU & India AI Compliance', to: '/compliance' },
  ];

  return (
    <section
      id="home"
      className="relative w-full mocta-hero-stage overflow-hidden bg-cover bg-center"
      style={{ backgroundImage: `url("${SKY_ASSETS.skyPlaceholder}")` }}
    >
      <canvas
        ref={canvasRef}
        aria-label="Interactive torn paper sky revealing classical eye oil painting behind"
        className={`block w-full h-full cursor-crosshair touch-pan-y transition-opacity duration-300 ${
          canvasReady ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Top floating Nav */}
      <header className="absolute top-[max(14px,env(safe-area-inset-top))] left-[max(14px,env(safe-area-inset-left))] right-[max(14px,env(safe-area-inset-right))] z-30 flex items-center justify-between gap-2 sm:gap-3 pointer-events-none">
        <div className="relative pointer-events-auto">
          <div className="w-[min(344px,54vw)] max-[859px]:w-[min(220px,50vw)] max-[639px]:w-[min(176px,48vw)] h-[52px] max-[859px]:h-[48px] bg-[#171716] border border-[#2d2d2a] flex items-center justify-between pl-[14px] sm:pl-[18px] pr-[3px]">
            <Link
              to="/"
              aria-label="Mocta home"
              className="inline-flex items-center gap-2 sm:gap-2.5 text-[22px] max-[639px]:text-[19px] font-medium tracking-[-0.03em] leading-none text-[#f7f6f2] hover:opacity-80 transition-opacity duration-200 min-h-[44px]"
            >
              <img
                src={`${import.meta.env.BASE_URL}brand/mocta-logo-cream-128.png`}
                alt=""
                width={28}
                height={28}
                className="w-[28px] h-[28px] max-[639px]:w-[24px] max-[639px]:h-[24px] shrink-0 object-cover"
              />
              <span>Mocta</span>
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              className="sky-menu-btn w-[46px] h-[46px] max-[859px]:w-[44px] max-[859px]:h-[44px] bg-[#2b8bf2] hover:bg-[#1f78dc] transition-colors duration-200 flex flex-col items-center justify-center gap-[5px] shrink-0"
            >
              <span className="line-top block w-[18px] h-[1.5px] bg-[#ffffff]" />
              <span className="line-bot block w-[18px] h-[1.5px] bg-[#ffffff]" />
            </button>
          </div>

          {menuOpen && (
            <nav
              aria-label="Full site navigation"
              data-lenis-prevent
              className="absolute left-0 top-[calc(100%+6px)] w-[min(344px,92vw)] max-h-[calc(100svh-84px)] overflow-y-auto bg-[#171716] border border-[#2d2d2a] p-3 sm:p-4 flex flex-col gap-1 z-40 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.65)]"
            >
              {routeLinks.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMenuOpen(false)}
                  className="px-3 py-2.5 min-h-[44px] text-[15px] font-medium text-[#f7f6f2] hover:bg-[#20201e] hover:text-[#2b8bf2] transition-colors duration-150 flex items-center justify-between"
                >
                  <span>{item.label}</span>
                  <span className="text-[#a3a29a] text-[14px]">-&gt;</span>
                </Link>
              ))}
              <div className="mt-2 pt-2.5 border-t border-[#2d2d2a] flex flex-wrap items-center justify-between gap-2 px-3 text-[14px] text-[#a3a29a]">
                <Link to="/privacy" onClick={() => setMenuOpen(false)} className="hover:text-[#f7f6f2] min-h-[44px] inline-flex items-center">
                  Privacy
                </Link>
                <Link to="/terms" onClick={() => setMenuOpen(false)} className="hover:text-[#f7f6f2] min-h-[44px] inline-flex items-center">
                  Terms
                </Link>
                <a href="mailto:hello@mocta.in" className="hover:text-[#f7f6f2] min-h-[44px] inline-flex items-center">
                  hello@mocta.in
                </a>
              </div>
            </nav>
          )}
        </div>

        {/* Right: Quick navigation + Test a Thesis CTA */}
        <div className="flex items-center gap-6 pointer-events-auto">
          <Link
            to="/engines"
            className="max-[859px]:hidden text-[15.5px] font-medium text-[#ffffff] drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)] hover:opacity-80 transition-opacity duration-200 py-2"
          >
            Engines
          </Link>
          <Link
            to="/compliance"
            className="max-[859px]:hidden text-[15.5px] font-medium text-[#ffffff] drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)] hover:opacity-80 transition-opacity duration-200 py-2"
          >
            AI Compliance
          </Link>
          <a
            href="#engine"
            className="h-[52px] max-[859px]:h-[48px] px-[24px] max-[639px]:px-[14px] bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] text-[15px] font-medium inline-flex items-center justify-center transition-colors duration-200 whitespace-nowrap"
          >
            <span className="hidden sm:inline">Stress-test thinking</span>
            <span className="sm:hidden">Test Thesis</span>
          </a>
        </div>
      </header>

      <div
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-[18px] left-1/2 -translate-x-1/2 z-20 whitespace-nowrap text-[14px] uppercase tracking-[0.12em] font-medium text-[#ffffff] drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)] transition-opacity duration-500 ${
          hintHidden ? 'opacity-0' : 'opacity-90'
        }`}
      >
        <span className="hidden [@media(pointer:coarse)]:inline">Touch to tear the sky</span>
        <span className="[@media(pointer:coarse)]:hidden">Move to tear the sky</span>
      </div>
    </section>
  );
};
