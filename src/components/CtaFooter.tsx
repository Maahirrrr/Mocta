import React, { useEffect, useRef, useState } from 'react';
import { Link } from '../lib/router';
import { motion, useScroll, useTransform } from 'framer-motion';
import { SKY_ASSETS } from '../lib/assets';
import { mountSkyTearCanvas } from '../lib/skyTearShader';
import { WaitlistForm } from './WaitlistForm';

export const CtaFooter: React.FC = () => {
  const footerRef = useRef<HTMLDivElement>(null);
  const nightCanvasRef = useRef<HTMLCanvasElement>(null);
  const [nightReady, setNightReady] = useState(false);
  const [timeStr, setTimeStr] = useState<string>('--:--:--');
  const [isMobile, setIsMobile] = useState<boolean>(false);

  useEffect(() => {
    const canvas = nightCanvasRef.current;
    if (!canvas) return;
    const isSmallScreen = window.matchMedia('(max-width: 767px)').matches;
    return mountSkyTearCanvas(canvas, {
      mode: 'night',
      skyUrl: isSmallScreen ? SKY_ASSETS.skyMobile : SKY_ASSETS.skyFull,
      underUrl: isSmallScreen ? SKY_ASSETS.nightSkyMobile : SKY_ASSETS.nightSky,
      onReady: () => setNightReady(true),
    });
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const syncSize = () => setIsMobile(mq.matches);
    syncSize();
    mq.addEventListener('change', syncSize);
    return () => mq.removeEventListener('change', syncSize);
  }, []);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString('en-IN', {
          hour12: false,
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ['start end', 'end end'],
  });

  const desktopHeight = useTransform(scrollYProgress, [0, 1], ['76px', '32svh']);
  const mobileHeight = useTransform(scrollYProgress, [0, 1], ['52px', '16svh']);
  const logoHeight = isMobile ? mobileHeight : desktopHeight;

  const moctaPath =
    'M0 465.76L91.45 465.76L100.85 120.17L152.84 465.76L230.51 465.76L285 120.17L292.52 465.76L385.85 465.76L358.92 9.24L236.77 9.24L193.55 290.12L149.71 9.24L27.56 9.24M551.22 475C647.05 475 683.38 384.69 683.38 237.50C683.38 91.02 647.05 0 551.22 0C455.38 0 419.05 91.02 419.05 237.50C419.05 384.69 455.38 475 551.22 475M551.22 382.56C525.54 382.56 517.39 339.18 517.39 237.50C517.39 135.82 525.54 92.44 551.22 92.44C576.27 92.44 584.42 135.82 584.42 237.50C584.42 339.18 576.27 382.56 551.22 382.56M851.25 475C904.50 475 947.72 438.74 960.87 350.56L883.20 322.83C878.82 362.65 869.42 382.56 851.25 382.56C825.57 382.56 817.43 339.90 817.43 237.50C817.43 135.82 825.57 92.44 851.25 92.44C868.79 92.44 878.19 112.35 882.57 152.17L960.87 124.44C947.09 36.26 904.50 0 851.25 0C755.42 0 719.09 91.02 719.09 237.50C719.09 383.98 755.42 475 851.25 475M1038.54 465.76L1132.50 465.76L1132.50 99.55L1189.50 99.55L1189.50 9.24L981.54 9.24L981.54 99.55L1038.54 99.55M1180.73 465.76L1273.44 465.76L1286.59 370.47L1361.76 370.47L1374.91 465.76L1472 465.76L1389.94 9.24L1262.79 9.24M1299.12 280.16L1324.80 98.13L1349.86 280.16';

  return (
    <footer
      id="night-band"
      ref={footerRef}
      className="w-full pt-4 pb-[max(32px,env(safe-area-inset-bottom))] text-[#f7f6f2]"
    >
      {/* Sky-to-Night Tear Band (Untouched shader) */}
      <div
        className="relative w-full min-h-[300px] h-[clamp(300px,31vw,460px)] overflow-hidden bg-cover bg-center mb-10"
        style={{ backgroundImage: `url("${SKY_ASSETS.skyPlaceholder}")` }}
      >
        <canvas
          ref={nightCanvasRef}
          aria-label="Interactive daytime sky tearing away to reveal starry night sky"
          className={`block w-full h-full cursor-crosshair touch-pan-y transition-opacity duration-300 ${
            nightReady ? 'opacity-100' : 'opacity-0'
          }`}
        />

        <div className="pointer-events-none absolute inset-0 sheet-pad py-[clamp(22px,3.2vw,44px)] flex flex-col justify-between gap-4 z-10">
          <h2 className="font-serif-editorial text-[clamp(28px,4.4vw,64px)] leading-[0.98] tracking-[-0.03em] text-[#ffffff] drop-shadow-[0_2px_18px_rgba(0,0,0,0.72)]">
            <span className="block overflow-hidden pb-[0.06em] -mb-[0.06em]">
              <span data-line style={{ ['--i' as string]: 0 }}>
                QUESTION EVERY
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.06em] -mb-[0.06em]">
              <span data-line style={{ ['--i' as string]: 1 }}>
                ASSUMPTION.
              </span>
            </span>
          </h2>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <p className="text-[16px] text-[#ffffff] leading-relaxed max-w-[40ch] drop-shadow-[0_1px_8px_rgba(0,0,0,0.5)]">
              Challenge assumptions. Expose blindspots. Make decisions that survive scrutiny.
            </p>

            <Link
              to="/engine"
              className="rounded-lg pointer-events-auto self-start sm:self-end h-[52px] px-[32px] bg-[#171716] border border-[#2d2d2a] hover:bg-[#2b8bf2] hover:border-[#2b8bf2] text-[#f7f6f2] hover:text-[#ffffff] text-[16px] font-medium inline-flex items-center justify-center transition-colors duration-200 whitespace-nowrap"
            >
              Open Live Engine
            </Link>
          </div>
        </div>
      </div>

      {/* Footer Waitlist + Links + Monumental White MOCTA Wordmark */}
      <div className="sheet-pad">
        <div className="rounded-xl mb-10 p-5 md:p-6 border border-[#2d2d2a] bg-[#1a1a18] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="shrink-0 max-w-[30ch]">
            <span className="text-[16px] font-medium text-[#f7f6f2] block mb-1">
              Follow MOCTA’s launch
            </span>
            <span className="text-[14px] text-[#a3a29a]">
              Get notified when hosted Pro models and Blindspot Memory open.
            </span>
          </div>
          <div className="flex-1 max-w-[780px]">
            <WaitlistForm idPrefix="footer-waitlist" />
          </div>
        </div>

        <div className="rounded-xl grid grid-cols-2 md:grid-cols-12 gap-8 pb-10 border-b border-[#2d2d2a] text-[14px]">
          <div className="col-span-1 md:col-span-3 flex flex-col gap-0.5">
            <span className="font-semibold text-[#f7f6f2] mb-1">Product &amp; Guides</span>
            <Link to="/" className="text-[#a3a29a] hover:text-[#f7f6f2] transition-colors min-h-[40px] inline-flex items-center">
              Overview
            </Link>
            <Link to="/engine" className="text-[#a3a29a] hover:text-[#f7f6f2] transition-colors min-h-[40px] inline-flex items-center">
              Live Engine
            </Link>
            <Link to="/pricing" className="text-[#a3a29a] hover:text-[#f7f6f2] transition-colors min-h-[40px] inline-flex items-center">
              Pricing &amp; Roadmap
            </Link>
            <Link to="/brand" className="text-[#a3a29a] hover:text-[#f7f6f2] transition-colors min-h-[40px] inline-flex items-center">
              Brand Kit
            </Link>
            <Link to="/guides/stress-test-startup-idea" className="text-[#a3a29a] hover:text-[#f7f6f2] transition-colors min-h-[40px] inline-flex items-center">
              Startup Stress-Test Guide
            </Link>
            <Link to="/guides/premortem-template" className="text-[#a3a29a] hover:text-[#f7f6f2] transition-colors min-h-[40px] inline-flex items-center">
              Pre-mortem Template
            </Link>
            <Link to="/guides/steelman-argument" className="text-[#a3a29a] hover:text-[#f7f6f2] transition-colors min-h-[40px] inline-flex items-center">
              Steelmanning Guide
            </Link>
          </div>

          <div className="col-span-1 md:col-span-3 flex flex-col gap-0.5">
            <span className="font-semibold text-[#f7f6f2] mb-1">Safety &amp; Legal</span>
            <Link to="/compliance" className="text-[#a3a29a] hover:text-[#f7f6f2] transition-colors min-h-[40px] inline-flex items-center">
              AI Disclosure &amp; Safety
            </Link>
            <Link to="/privacy" className="text-[#a3a29a] hover:text-[#f7f6f2] transition-colors min-h-[40px] inline-flex items-center">
              Privacy Policy (Draft)
            </Link>
            <Link to="/terms" className="text-[#a3a29a] hover:text-[#f7f6f2] transition-colors min-h-[40px] inline-flex items-center">
              Terms of Use (Draft)
            </Link>
            <Link to="/refund" className="text-[#a3a29a] hover:text-[#f7f6f2] transition-colors min-h-[40px] inline-flex items-center">
              Refund Policy (Draft)
            </Link>
            <a
              href="https://github.com/Maahirrrr/Mocta"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#a3a29a] hover:text-[#f7f6f2] transition-colors min-h-[40px] inline-flex items-center"
            >
              GitHub Repository
            </a>
          </div>

          <div className="col-span-2 md:col-span-6 flex flex-col md:items-end justify-between gap-3 text-[#a3a29a]">
            <div className="md:text-right space-y-1">
              <span className="font-semibold text-[#f7f6f2] block">Contact &amp; Grievance</span>
              <div>
                <a
                  href="mailto:hello@mocta.in"
                  className="text-[#f7f6f2] underline underline-offset-4 mr-3 min-h-[36px] inline-flex items-center"
                >
                  hello@mocta.in
                </a>
                <span className="tabular text-[#a3a29a]">{timeStr} IST</span>
              </div>
              <p className="text-[12.5px] text-[#a3a29a]">
                No account, no cookies · Legal/privacy notices in draft review.
              </p>
            </div>
            <p className="md:text-right max-w-[44ch] text-[13px]">
              AI character. Can make mistakes. Not legal, financial, or medical advice. Emergency India helpline: 112 / Tele-MANAS 14416.
            </p>
          </div>
        </div>

        <div className="w-full overflow-hidden select-none pt-8 pb-5">
          <motion.div
            style={{ height: logoHeight }}
            className="w-full flex items-end justify-center overflow-hidden will-change-[height]"
          >
            <div className="relative w-full h-full flex items-end">
              <svg
                className="w-full h-full"
                viewBox="0 0 1472 475"
                preserveAspectRatio="none"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-label="MOCTA"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d={moctaPath}
                  fill="#f7f6f2"
                />
              </svg>

              <div
                aria-hidden="true"
                className="absolute left-[37.4%] bottom-[44%] w-2.5 h-2.5 sm:w-4 sm:h-4 rounded-full bg-[#2b8bf2] pointer-events-none"
              />
            </div>
          </motion.div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[14px] text-[#a3a29a] pt-2">
          <span>&copy; 2026 Mocta (mocta.in) · Built in India</span>
          <span className="flex flex-wrap items-center gap-3">
            <Link to="/brand" className="hover:text-[#f7f6f2] min-h-[44px] inline-flex items-center">Brand</Link>
            <Link to="/compliance" className="hover:text-[#f7f6f2] min-h-[44px] inline-flex items-center">AI Safety</Link>
            <Link to="/privacy" className="hover:text-[#f7f6f2] min-h-[44px] inline-flex items-center">Privacy</Link>
            <Link to="/terms" className="hover:text-[#f7f6f2] min-h-[44px] inline-flex items-center">Terms</Link>
            <Link to="/refund" className="hover:text-[#f7f6f2] min-h-[44px] inline-flex items-center">Refund</Link>
          </span>
        </div>
      </div>
    </footer>
  );
};
