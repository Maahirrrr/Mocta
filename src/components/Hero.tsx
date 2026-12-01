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
    return mountSkyTearCanvas(canvas, {
      mode: 'hero',
      skyUrl: SKY_ASSETS.skyFull,
      underUrl: SKY_ASSETS.painting,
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
      className="relative w-full h-[clamp(440px,46.6vw,calc(100svh-12px))] overflow-hidden bg-cover bg-center"
      style={{ backgroundImage: `url("${SKY_ASSETS.skyPlaceholder}")` }}
    >
      <canvas
        ref={canvasRef}
        aria-label="Interactive torn paper sky revealing classical eye oil painting behind"
        className={`block w-full h-full cursor-crosshair touch-none transition-opacity duration-300 ${
          canvasReady ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Top floating Nav */}
      <header className="absolute top-[16px] left-[14px] right-[14px] z-30 flex items-center justify-between gap-3 pointer-events-none">
        <div className="relative pointer-events-auto">
          <div className="w-[min(344px,56vw)] max-[859px]:w-[min(220px,50vw)] max-[639px]:w-[min(176px,46vw)] h-[52px] max-[859px]:h-[46px] bg-[#171716] border border-[#2d2d2a] flex items-center justify-between pl-[18px] max-[639px]:pl-[14px] pr-[3px]">
            <Link
              to="/"
              className="text-[22px] max-[639px]:text-[19px] font-medium tracking-[-0.03em] leading-none text-[#f7f6f2] hover:opacity-80 transition-opacity duration-200"
            >
              Mocta
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              className="sky-menu-btn w-[46px] h-[46px] max-[859px]:w-[40px] max-[859px]:h-[40px] bg-[#2b8bf2] hover:bg-[#1f78dc] transition-colors duration-200 flex flex-col items-center justify-center gap-[5px] shrink-0"
            >
              <span className="line-top block w-[18px] h-[1.5px] bg-[#ffffff]" />
              <span className="line-bot block w-[18px] h-[1.5px] bg-[#ffffff]" />
            </button>
          </div>

          {menuOpen && (
            <nav
              aria-label="Full site navigation"
              className="absolute left-0 top-[calc(100%+6px)] w-[min(344px,82vw)] bg-[#171716] border border-[#2d2d2a] p-4 flex flex-col gap-1 z-40 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.65)]"
            >
              {routeLinks.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMenuOpen(false)}
                  className="px-3 py-2 text-[14.5px] font-medium text-[#f7f6f2] hover:bg-[#20201e] hover:text-[#2b8bf2] transition-colors duration-150 flex items-center justify-between"
                >
                  <span>{item.label}</span>
                  <span className="text-[#a3a29a] text-xs">-&gt;</span>
                </Link>
              ))}
              <div className="mt-2 pt-2.5 border-t border-[#2d2d2a] flex items-center justify-between px-3 text-[13px] text-[#a3a29a]">
                <Link to="/privacy" onClick={() => setMenuOpen(false)} className="hover:text-[#f7f6f2]">
                  Privacy
                </Link>
                <Link to="/terms" onClick={() => setMenuOpen(false)} className="hover:text-[#f7f6f2]">
                  Terms
                </Link>
                <a href="mailto:hello@mocta.design" className="hover:text-[#f7f6f2]">
                  hello@mocta.design
                </a>
              </div>
            </nav>
          )}
        </div>

        {/* Right: Quick navigation + Test a Thesis CTA */}
        <div className="flex items-center gap-6 pointer-events-auto">
          <Link
            to="/engines"
            className="max-[859px]:hidden text-[15.5px] font-medium text-[#ffffff] drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)] hover:opacity-80 transition-opacity duration-200"
          >
            Engines
          </Link>
          <Link
            to="/compliance"
            className="max-[859px]:hidden text-[15.5px] font-medium text-[#ffffff] drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)] hover:opacity-80 transition-opacity duration-200"
          >
            AI Compliance
          </Link>
          <a
            href="#engine"
            className="h-[52px] max-[859px]:h-[46px] px-[28px] max-[639px]:px-[16px] bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] text-[15px] font-medium inline-flex items-center justify-center transition-colors duration-200 whitespace-nowrap"
          >
            <span className="hidden sm:inline">Stress-test thinking</span>
            <span className="sm:hidden">Test Thesis</span>
          </a>
        </div>
      </header>

      <div
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-[18px] left-1/2 -translate-x-1/2 z-20 text-[11px] uppercase tracking-[0.14em] font-medium text-[#ffffff] drop-shadow-[0_1px_4px_rgba(0,0,0,0.55)] transition-opacity duration-500 ${
          hintHidden ? 'opacity-0' : 'opacity-90'
        }`}
      >
        Move to tear the sky
      </div>
    </section>
  );
};
