import React from 'react';
import { Link } from '../lib/router';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { DialecticalEngine } from '../components/DialecticalEngine';

export const ArenaPage: React.FC = () => {
  return (
    <div className="min-h-[100dvh] lg:h-[100dvh] flex flex-col bg-[#111110] text-[#f7f6f2] lg:overflow-hidden">
      {/* Slim Fullscreen App Top Bar */}
      <header className="h-[54px] shrink-0 border-b border-[#2d2d2a] bg-[#171716] px-3 sm:px-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/"
            aria-label="Mocta home"
            className="inline-flex items-center gap-2 text-[19px] font-medium tracking-[-0.03em] text-[#f7f6f2] hover:opacity-80 transition-opacity min-h-[40px]"
          >
            <span>Mocta</span>
          </Link>
          <span className="hidden sm:inline-block h-4 w-[1px] bg-[#2d2d2a]" aria-hidden="true" />
          <span className="hidden sm:inline-block text-[13px] text-[#a3a29a] truncate">
            Dialectical Arena · Unfiltered Philosophy Workspace
          </span>
        </div>

        <nav aria-label="Workspace top links" className="flex items-center gap-2 sm:gap-4 text-[13.5px]">
          <Link
            to="/engines"
            className="hidden md:inline-flex text-[#a3a29a] hover:text-[#f7f6f2] transition-colors py-1.5"
          >
            9 Philosophers
          </Link>
          <Link
            to="/pricing"
            className="hidden md:inline-flex text-[#a3a29a] hover:text-[#f7f6f2] transition-colors py-1.5"
          >
            Plans
          </Link>
          <Link
            to="/compliance"
            className="hidden sm:inline-flex items-center gap-1 text-[#a3a29a] hover:text-[#f7f6f2] transition-colors py-1.5"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#2b8bf2]" aria-hidden="true" />
            <span>Compliance</span>
          </Link>
          <Link
            to="/"
            className="min-h-[36px] px-3 border border-[#2d2d2a] bg-[#20201e] hover:bg-[#2a2a27] text-[#f7f6f2] inline-flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Home</span>
          </Link>
        </nav>
      </header>

      {/* Dedicated Full-Height Chatbot Canvas */}
      <div className="flex-1 min-h-0 flex flex-col">
        <DialecticalEngine fullPage />
      </div>
    </div>
  );
};
