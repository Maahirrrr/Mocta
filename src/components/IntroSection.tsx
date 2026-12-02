import React from 'react';
import { Link } from '../lib/router';

const pillars = [
  'First-Principles',
  'Steelman Engine',
  'Behavioral Audit',
  'Stoic · Vedanta · Charvaka',
  'Live Blindspot Sheet',
  'End Convo Prompt Brief',
  'Open Source on GitHub',
];

export const IntroSection: React.FC = () => {
  return (
    <section
      id="overview"
      aria-labelledby="intro-headline"
      className="w-full pt-[clamp(48px,6vw,84px)] text-[#f7f6f2]"
    >
      <div className="sheet-pad flex flex-col items-center">
        <h1
          id="intro-headline"
          className="font-serif-editorial text-[clamp(24px,4.5vw,66px)] leading-[0.98] tracking-[-0.04em] text-[#f7f6f2] text-center mb-6 max-w-full"
        >
          <span className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
            <span data-line style={{ ['--i' as string]: 0 }}>
              Your ideas don’t need a supporter.
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
            <span data-line style={{ ['--i' as string]: 1 }}>
              They need an opponent.
            </span>
          </span>
        </h1>

        <p className="text-[17px] max-[640px]:text-[15.5px] text-[#a3a29a] text-center max-w-[46ch] mb-[clamp(36px,4.8vw,64px)]">
          Built in India · Open source on{' '}
          <a
            href="https://github.com/Maahirrrr/Mocta"
            target="_blank"
            rel="noreferrer"
            className="text-[#f7f6f2] underline underline-offset-4 hover:text-[#2b8bf2] transition-colors inline-flex items-center min-h-[44px]"
          >
            GitHub
          </a>
          {' · '}
          <Link to="/compliance" className="text-[#2b8bf2] hover:underline inline-flex items-center min-h-[44px]">
            AI Transparency
          </Link>
        </p>
      </div>

      <div className="rounded-lg sky-marquee-wrap w-full border-y border-[#2d2d2a] overflow-hidden bg-[#171716]">
        <div className="sky-marquee-track flex w-max">
          {[0, 1, 2].map((copy) => (
            <div key={copy} className="flex shrink-0" aria-hidden={copy > 0}>
              {pillars.map((title) => (
                <div
                  key={`${copy}-${title}`}
                  className="rounded-lg w-[244px] max-[859px]:w-[186px] max-[639px]:w-[164px] h-[64px] max-[639px]:h-[56px] border-r border-[#2d2d2a] flex items-center justify-center px-3 sm:px-4 text-[14.5px] max-[639px]:text-[14px] font-medium text-[#a3a29a] hover:text-[#f7f6f2] hover:bg-[#1a1a18] transition-colors duration-200 shrink-0 select-none text-center"
                >
                  {title}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
