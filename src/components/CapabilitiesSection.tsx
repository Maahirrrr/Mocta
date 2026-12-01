import React, { useState } from 'react';
import { Link } from '../lib/router';
import { ArrowUpRight } from 'lucide-react';

interface ArchContrast {
  primaryGoal: string;
  classification: string;
  whenThesisStrong: string;
  outputTransfer: string;
  note: string;
}

const compareModes: Record<'mocta' | 'yesman', ArchContrast> = {
  mocta: {
    primaryGoal: 'Test Truth',
    classification: '3 Types',
    whenThesisStrong: 'Confirms Pass',
    outputTransfer: 'Portable Brief',
    note: 'Separates Logical Flaws, Evidence Gaps, and Observed Cognitive Patterns—and genuinely confirms when a defense survives.',
  },
  yesman: {
    primaryGoal: 'Agree Fast',
    classification: 'Unstructured',
    whenThesisStrong: 'Blanket Praise',
    outputTransfer: 'Locked Thread',
    note: 'Treats every prompt like an order to please, hides unexamined risk, and leaves context trapped inside one vendor history.',
  },
};

export const CapabilitiesSection: React.FC = () => {
  const [mode, setMode] = useState<'mocta' | 'yesman'>('mocta');
  const active = compareModes[mode];

  return (
    <section
      id="capabilities"
      aria-labelledby="capabilities-heading"
      className="w-full py-[clamp(56px,7vw,96px)] text-[#f7f6f2] border-t border-[#2d2d2a]"
    >
      <div className="sheet-pad">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Strict 3-Class Critique Taxonomy */}
          <div data-reveal className="lg:col-span-6 flex flex-col gap-6">
            <h2
              id="capabilities-heading"
              className="font-serif-editorial text-[clamp(30px,3.6vw,52px)] leading-[1.02] tracking-[-0.03em] text-[#f7f6f2] max-w-[16ch]"
            >
              Rigorous checks, zero false alarms
            </h2>
            <p className="text-[17px] text-[#a3a29a] leading-relaxed max-w-[46ch]">
              MOCTA refuses to label every disagreement a bias—and refuses to force debate when your evidence genuinely holds.
            </p>

            <div className="border-t border-[#2d2d2a] mt-1">
              <div className="py-4 border-b border-[#2d2d2a] flex items-baseline justify-between gap-4">
                <div>
                  <span className="text-[15.5px] font-medium text-[#f7f6f2] block">
                    Logical flaw
                  </span>
                  <span className="text-[14px] text-[#a3a29a]">
                    An argument’s conclusion does not follow cleanly from its premises.
                  </span>
                </div>
                <span className="text-[12.5px] text-[#2b8bf2] font-medium shrink-0">Class 01</span>
              </div>

              <div className="py-4 border-b border-[#2d2d2a] flex items-baseline justify-between gap-4">
                <div>
                  <span className="text-[15.5px] font-medium text-[#f7f6f2] block">
                    Evidence gap
                  </span>
                  <span className="text-[14px] text-[#a3a29a]">
                    A factual claim has not yet been supported with verifiable observation.
                  </span>
                </div>
                <span className="text-[12.5px] text-[#2b8bf2] font-medium shrink-0">Class 02</span>
              </div>

              <div className="py-4 border-b border-[#2d2d2a] flex items-baseline justify-between gap-4">
                <div>
                  <span className="text-[15.5px] font-medium text-[#f7f6f2] block">
                    Cognitive bias (observed pattern)
                  </span>
                  <span className="text-[14px] text-[#a3a29a]">
                    A possible reasoning distortion—never presented as a psychological diagnosis.
                  </span>
                </div>
                <span className="text-[12.5px] text-[#2b8bf2] font-medium shrink-0">Class 03</span>
              </div>

              <div className="py-4 border-b border-[#2d2d2a] flex items-baseline justify-between gap-4">
                <div>
                  <span className="text-[15.5px] font-medium text-[#f7f6f2] block">
                    “Your thesis survived this examination.”
                  </span>
                  <span className="text-[14px] text-[#a3a29a]">
                    Returned explicitly when concrete evidence and falsification boundaries hold.
                  </span>
                </div>
                <span className="text-[12.5px] text-[#b4e7c6] font-medium shrink-0">Verified Pass</span>
              </div>
            </div>
          </div>

          {/* Right: Qualitative Design Contrast */}
          <div data-reveal style={{ ['--rd' as string]: '90ms' }} className="lg:col-span-6">
            <div data-ui className="border border-[#2d2d2a] bg-[#20201e] p-6 md:p-8 flex flex-col gap-6">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#2d2d2a]">
                <span className="text-[15px] font-medium text-[#f7f6f2]">
                  Design Contrast
                </span>
                <div className="flex items-center bg-[#171716] p-1 border border-[#2d2d2a]">
                  <button
                    type="button"
                    onClick={() => setMode('mocta')}
                    className={`px-3.5 py-1.5 text-[13.5px] font-medium transition-colors duration-150 ${
                      mode === 'mocta'
                        ? 'bg-[#2b8bf2] text-[#ffffff]'
                        : 'text-[#a3a29a] hover:text-[#f7f6f2]'
                    }`}
                  >
                    MOCTA
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('yesman')}
                    className={`px-3.5 py-1.5 text-[13.5px] font-medium transition-colors duration-150 ${
                      mode === 'yesman'
                        ? 'bg-[#2b8bf2] text-[#ffffff]'
                        : 'text-[#a3a29a] hover:text-[#f7f6f2]'
                    }`}
                  >
                    Agreeable AI
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-x-6 gap-y-6 py-1">
                <div>
                  <p className="text-[13.5px] text-[#a3a29a] mb-1">Optimization Goal</p>
                  <p className="font-serif-editorial text-[clamp(26px,2.8vw,36px)] leading-none text-[#f7f6f2]">
                    {active.primaryGoal}
                  </p>
                </div>
                <div>
                  <p className="text-[13.5px] text-[#a3a29a] mb-1">Critique Discipline</p>
                  <p className="font-serif-editorial text-[clamp(26px,2.8vw,36px)] leading-none text-[#f7f6f2]">
                    {active.classification}
                  </p>
                </div>
                <div>
                  <p className="text-[13.5px] text-[#a3a29a] mb-1">Strong Thesis Outcome</p>
                  <p className="font-serif-editorial text-[clamp(26px,2.8vw,36px)] leading-none text-[#f7f6f2]">
                    {active.whenThesisStrong}
                  </p>
                </div>
                <div>
                  <p className="text-[13.5px] text-[#a3a29a] mb-1">Handoff Format</p>
                  <p className="font-serif-editorial text-[clamp(26px,2.8vw,36px)] leading-none text-[#f7f6f2]">
                    {active.outputTransfer}
                  </p>
                </div>
              </div>

              <p className="text-[14.5px] text-[#a3a29a] leading-relaxed border-t border-[#2d2d2a] pt-4">
                {active.note}
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href="#engine"
                  className="flex-1 bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] py-3.5 px-5 text-[14.5px] font-medium inline-flex items-center justify-between transition-colors duration-150"
                >
                  <span>Open Arena</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <Link
                  to="/engines"
                  className="border border-[#2d2d2a] bg-[#171716] hover:bg-[#282825] text-[#f7f6f2] py-3.5 px-5 text-[14.5px] font-medium inline-flex items-center justify-center transition-colors"
                >
                  Architecture Docs
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
