import React from 'react';
import { SKY_ASSETS } from '../lib/assets';

interface BrandWordmark {
  id: string;
  render: () => React.ReactNode;
}

const wordmarks: BrandWordmark[] = [
  {
    id: 'orbita',
    render: () => (
      <span className="inline-flex items-center gap-2 font-light text-[18px] tracking-[-0.02em]">
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <circle cx="9" cy="9" r="7" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="9" cy="9" r="2.2" fill="currentColor" />
        </svg>
        <span>Orbita</span>
      </span>
    ),
  },
  {
    id: 'quillhub',
    render: () => (
      <span className="inline-flex items-center gap-2 font-semibold text-[18px] tracking-[-0.025em]">
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <circle cx="9" cy="9" r="7" stroke="currentColor" strokeWidth="1.6" />
          <path d="M9 4.5L11.2 9L9 13.5L6.8 9L9 4.5Z" fill="currentColor" />
        </svg>
        <span>Quillhub</span>
      </span>
    ),
  },
  {
    id: 'bascule',
    render: () => (
      <span className="inline-flex items-center gap-2 font-medium text-[18px] tracking-[-0.02em]">
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <circle cx="9" cy="9" r="7" stroke="currentColor" strokeWidth="1.5" />
          <path d="M5 11.5L12.5 6.5" stroke="currentColor" strokeWidth="1.6" />
        </svg>
        <span>Bascule</span>
      </span>
    ),
  },
  {
    id: 'tessera',
    render: () => (
      <span className="font-serif-editorial text-[23px] tracking-[-0.02em] leading-none">
        tessera
      </span>
    ),
  },
  {
    id: 'monorow',
    render: () => (
      <span className="text-[14px] font-semibold uppercase tracking-[0.06em]">
        MONOROW
      </span>
    ),
  },
  {
    id: 'interlock',
    render: () => (
      <span className="inline-flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.18em]">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <rect x="1" y="2" width="1.6" height="10" fill="currentColor" />
          <rect x="4" y="2" width="1" height="10" fill="currentColor" />
          <rect x="6.5" y="2" width="2.2" height="10" fill="currentColor" />
          <rect x="10.2" y="2" width="1" height="10" fill="currentColor" />
          <rect x="12.2" y="2" width="1" height="10" fill="currentColor" />
        </svg>
        <span>INTERLOCK</span>
      </span>
    ),
  },
  {
    id: 'clove',
    render: () => (
      <span className="inline-flex items-center gap-2 font-medium text-[18px] tracking-[-0.02em]">
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <rect x="2.5" y="6" width="7" height="6" rx="3" stroke="currentColor" strokeWidth="1.4" />
          <rect x="8.5" y="6" width="7" height="6" rx="3" stroke="currentColor" strokeWidth="1.4" />
        </svg>
        <span>clove</span>
      </span>
    ),
  },
];

const avatarQuadrants = ['0% 0%', '100% 0%', '0% 100%', '100% 100%'];

export const IntroSection: React.FC = () => {
  return (
    <section
      id="overview"
      aria-labelledby="intro-headline"
      className="w-full pt-[clamp(44px,6vw,78px)] bg-[#ffffff] text-[#14161c]"
    >
      <div className="sheet-pad flex flex-col items-center">
        {/* Centered proof row with fading hairlines */}
        <div className="w-full max-w-[740px] flex items-center justify-center gap-4 mb-[clamp(26px,3.2vw,42px)]">
          <div
            aria-hidden="true"
            className="flex-1 h-[1px]"
            style={{ background: 'linear-gradient(to left, #e6e7ea, transparent)' }}
          />
          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center -space-x-1.5">
              {avatarQuadrants.map((pos, idx) => (
                <span
                  key={pos}
                  data-avatar
                  style={{
                    ['--i' as string]: idx,
                    backgroundImage: `url("${SKY_ASSETS.avatarSheet}")`,
                    backgroundSize: '200% 200%',
                    backgroundPosition: pos,
                  }}
                  className="w-[22px] h-[22px] rounded-full ring-2 ring-[#ffffff] inline-block bg-[#e6e7ea] shrink-0"
                  aria-hidden="true"
                />
              ))}
            </div>
            <span className="h-[14px] w-[1px] bg-[#e6e7ea]" aria-hidden="true" />
            <span className="text-[17px] max-[640px]:text-[15px] text-[#7b7f8a] leading-none">
              Trusted by founders &amp; clear thinkers
            </span>
          </div>
          <div
            aria-hidden="true"
            className="flex-1 h-[1px]"
            style={{ background: 'linear-gradient(to right, #e6e7ea, transparent)' }}
          />
        </div>

        {/* Heroic 2-line Serif Display Headline */}
        <h1
          id="intro-headline"
          className="font-serif-editorial text-[clamp(40px,4.7vw,68px)] leading-[0.92] tracking-[-0.045em] text-[#14161c] text-center mb-[clamp(40px,5.2vw,72px)]"
        >
          <span className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
            <span data-line style={{ ['--i' as string]: 0 }}>
              AI that refuses
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
            <span data-line style={{ ['--i' as string]: 1 }}>
              to agree with you
            </span>
          </span>
        </h1>
      </div>

      {/* Full-bleed endless marquee strip between hairlines */}
      <div className="sky-marquee-wrap w-full border-y border-[#e6e7ea] overflow-hidden">
        <div className="sky-marquee-track flex w-max">
          {[0, 1, 2].map((copy) => (
            <div key={copy} className="flex shrink-0" aria-hidden={copy > 0}>
              {wordmarks.map((mark) => (
                <div
                  key={`${copy}-${mark.id}`}
                  className="w-[224.5px] max-[859px]:w-[170px] h-[67px] border-r border-[#e6e7ea] flex items-center justify-center text-[#7b7f8a] hover:text-[#14161c] hover:bg-[#f6f7f9] transition-colors duration-200 shrink-0 select-none"
                >
                  {mark.render()}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
