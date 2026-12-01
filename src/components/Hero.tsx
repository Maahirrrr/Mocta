import React, { useEffect, useRef, useState } from 'react';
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

  const navLinks = [
    { label: 'Capabilities', href: '#features' },
    { label: 'Services', href: '#services' },
    { label: 'Process & UX', href: '#capabilities' },
    { label: 'Scope & Pricing', href: '#pricing' },
  ];

  return (
    <section
      id="home"
      className="relative w-full h-[clamp(440px,46.6vw,calc(100svh-12px))] overflow-hidden bg-cover bg-center"
      style={{ backgroundImage: `url("${SKY_ASSETS.skyPlaceholder}")` }}
    >
      <canvas
        ref={canvasRef}
        aria-label="Interactive torn paper sky revealing oil painting behind"
        className={`block w-full h-full cursor-crosshair touch-none transition-opacity duration-300 ${
          canvasReady ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Top floating Sky Tear Nav bar */}
      <header className="absolute top-[16px] left-[14px] right-[14px] z-30 flex items-center justify-between gap-4 pointer-events-none">
        {/* Left: white rectangular wordmark box + flush-right blue menu button */}
        <div className="relative pointer-events-auto">
          <div className="w-[min(344px,56vw)] max-[859px]:w-[min(220px,54vw)] h-[52px] max-[859px]:h-[46px] bg-[#ffffff] flex items-center justify-between pl-[18px] pr-[3px]">
            <a
              href="#home"
              className="text-[22px] font-medium tracking-[-0.03em] leading-none text-[#14161c] hover:opacity-75 transition-opacity duration-200"
            >
              Mocta
            </a>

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
              aria-label="Primary sections"
              className="absolute left-0 top-[calc(100%+6px)] w-[min(344px,82vw)] bg-[#ffffff] border border-[#e6e7ea] p-4 flex flex-col gap-1 z-40 shadow-[0_18px_40px_-14px_rgba(20,22,28,0.22)]"
            >
              {navLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="px-3 py-2.5 text-[15px] font-medium text-[#14161c] hover:bg-[#f6f7f9] hover:text-[#2b8bf2] transition-colors duration-150 flex items-center justify-between"
                >
                  <span>{item.label}</span>
                  <span className="text-[#7b7f8a] text-xs">-&gt;</span>
                </a>
              ))}
              <a
                href="mailto:hello@mocta.design"
                className="mt-2 pt-3 border-t border-[#e6e7ea] px-3 py-1.5 text-[13px] text-[#7b7f8a] hover:text-[#14161c]"
              >
                hello@mocta.design
              </a>
            </nav>
          )}
        </div>

        {/* Right: Services link + Contact CTA */}
        <div className="flex items-center gap-7 pointer-events-auto">
          <a
            href="#services"
            className="max-[859px]:hidden text-[16px] font-medium text-[#ffffff] drop-shadow-[0_1px_6px_rgba(0,0,0,0.28)] hover:opacity-80 transition-opacity duration-200"
          >
            Services
          </a>
          <a
            href="#pricing"
            className="h-[52px] max-[859px]:h-[46px] px-[32px] max-[859px]:px-[20px] bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] text-[16px] font-medium inline-flex items-center justify-center transition-colors duration-200 whitespace-nowrap"
          >
            Book a call
          </a>
        </div>
      </header>

      {/* Bottom centered hint */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-[18px] left-1/2 -translate-x-1/2 z-20 text-[11px] uppercase tracking-[0.14em] font-medium text-[#ffffff] drop-shadow-[0_1px_4px_rgba(0,0,0,0.45)] transition-opacity duration-500 ${
          hintHidden ? 'opacity-0' : 'opacity-90'
        }`}
      >
        Move to tear the sky
      </div>
    </section>
  );
};
