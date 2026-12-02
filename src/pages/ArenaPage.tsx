import React from 'react';
import { Link } from '../lib/router';
import { ArrowLeft } from 'lucide-react';
import { DialecticalEngine } from '../components/DialecticalEngine';

export const ArenaPage: React.FC = () => {
  return (
    <div className="min-h-[100dvh] lg:h-[100dvh] flex flex-col bg-[#0c0c0b] text-[#f7f6f2] lg:overflow-hidden">
      {/* Slim Architectural Header matching Mocta Landing aesthetic */}
      <header className="h-[52px] shrink-0 border-b border-[#2d2d2a] bg-[#141413] px-4 sm:px-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/"
            aria-label="Mocta home"
            className="text-[20px] font-medium tracking-[-0.03em] leading-none text-[#f7f6f2] hover:opacity-80 transition-opacity py-2"
          >
            Mocta
          </Link>
          <span className="hidden sm:inline-block h-4 w-[1px] bg-[#2d2d2a]" aria-hidden="true" />
          <span className="hidden sm:inline-block text-[13.5px] text-[#a3a29a]">
            Arena
          </span>
        </div>

        <nav aria-label="Primary links" className="flex items-center gap-5 text-[14px]">
          <Link
            to="/engines"
            className="hidden md:inline-flex text-[#a3a29a] hover:text-[#f7f6f2] transition-colors py-1.5"
          >
            Engines
          </Link>
          <Link
            to="/pricing"
            className="hidden md:inline-flex text-[#a3a29a] hover:text-[#f7f6f2] transition-colors py-1.5"
          >
            Pricing
          </Link>
          <Link
            to="/compliance"
            className="hidden sm:inline-flex text-[#a3a29a] hover:text-[#f7f6f2] transition-colors py-1.5"
          >
            Compliance
          </Link>
          <Link
            to="/"
            className="h-[34px] px-3 rounded-lg border border-[#2d2d2a] bg-[#1a1a18] hover:bg-[#242422] text-[#f7f6f2] inline-flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Home</span>
          </Link>
        </nav>
      </header>

      <div className="flex-1 min-h-0 flex flex-col">
        <DialecticalEngine fullPage />
      </div>
    </div>
  );
};
