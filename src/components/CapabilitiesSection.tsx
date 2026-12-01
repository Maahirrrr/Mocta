import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

interface CritiqueContrast {
  sycophancy: string;
  counters: string;
  assumptions: string;
  handoff: string;
  note: string;
}

const compareModes: Record<'mocta' | 'yesman', CritiqueContrast> = {
  mocta: {
    sycophancy: '0%',
    counters: '3 sharp',
    assumptions: 'Exposed',
    handoff: 'Full Brief',
    note: 'Interrogates weak premises, spots cognitive traps, and compiles clean portable prompts on End Convo.',
  },
  yesman: {
    sycophancy: 'High',
    counters: 'Soft',
    assumptions: 'Ignored',
    handoff: 'Chat Log',
    note: 'Validates your favorite conclusion eagerly and leaves you copying messy unverified walls of text.',
  },
};

export const CapabilitiesSection: React.FC = () => {
  const [mode, setMode] = useState<'mocta' | 'yesman'>('mocta');
  const active = compareModes[mode];

  return (
    <section
      id="capabilities"
      aria-labelledby="capabilities-heading"
      className="w-full py-[clamp(56px,7vw,96px)] bg-[#ffffff] text-[#14161c] border-t border-[#e6e7ea]"
    >
      <div className="sheet-pad">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: 3-Step Philosophical Method */}
          <div data-reveal className="lg:col-span-6 flex flex-col gap-6">
            <h2
              id="capabilities-heading"
              className="font-serif-editorial text-[clamp(34px,3.75vw,54px)] leading-[1.02] tracking-[-0.03em] text-[#14161c] max-w-[13ch]"
            >
              Friction before execution
            </h2>
            <p className="text-[17px] text-[#7b7f8a] leading-relaxed max-w-[44ch]">
              Great execution on a flawed premise only wastes time faster. Tear down the thinking first—then carry verified clarity into your build AI.
            </p>

            <div className="border-t border-[#e6e7ea] mt-2">
              <div className="py-4 border-b border-[#e6e7ea] flex items-baseline justify-between gap-4">
                <div>
                  <span className="text-[15.5px] font-medium text-[#14161c] block">
                    State your raw claim
                  </span>
                  <span className="text-[14px] text-[#7b7f8a]">
                    Drop a startup bet, product thesis, or life decision
                  </span>
                </div>
                <span className="text-[13.5px] text-[#2b8bf2] font-medium tabular shrink-0">
                  Phase 1
                </span>
              </div>
              <div className="py-4 border-b border-[#e6e7ea] flex items-baseline justify-between gap-4">
                <div>
                  <span className="text-[15.5px] font-medium text-[#14161c] block">
                    Survive cross-examination
                  </span>
                  <span className="text-[14px] text-[#7b7f8a]">
                    Defend assumptions under First-Principles, Steelman &amp; Behavioral lenses
                  </span>
                </div>
                <span className="text-[13.5px] text-[#2b8bf2] font-medium tabular shrink-0">
                  Phase 2
                </span>
              </div>
              <div className="py-4 border-b border-[#e6e7ea] flex items-baseline justify-between gap-4">
                <div>
                  <span className="text-[15.5px] font-medium text-[#14161c] block">
                    End Convo -&gt; Portable AI Prompt
                  </span>
                  <span className="text-[14px] text-[#7b7f8a]">
                    Generate a structured anti-sycophancy handoff brief for any model
                  </span>
                </div>
                <span className="text-[13.5px] text-[#2b8bf2] font-medium tabular shrink-0">
                  Phase 3
                </span>
              </div>
            </div>
          </div>

          {/* Right: Mocta vs Standard Yes-Man AI Toggle */}
          <div data-reveal style={{ ['--rd' as string]: '90ms' }} className="lg:col-span-6">
            <div data-ui className="border border-[#e6e7ea] bg-[#ffffff] p-6 md:p-8 flex flex-col gap-6">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#e6e7ea]">
                <span className="text-[15px] font-medium text-[#14161c]">
                  Dialectical Contrast
                </span>
                <div className="flex items-center bg-[#f4f5f7] p-1">
                  <button
                    type="button"
                    onClick={() => setMode('mocta')}
                    className={`px-3.5 py-1.5 text-[13.5px] font-medium transition-colors duration-150 ${
                      mode === 'mocta'
                        ? 'bg-[#2b8bf2] text-[#ffffff]'
                        : 'text-[#7b7f8a] hover:text-[#14161c]'
                    }`}
                  >
                    Mocta
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('yesman')}
                    className={`px-3.5 py-1.5 text-[13.5px] font-medium transition-colors duration-150 ${
                      mode === 'yesman'
                        ? 'bg-[#2b8bf2] text-[#ffffff]'
                        : 'text-[#7b7f8a] hover:text-[#14161c]'
                    }`}
                  >
                    Yes-Man AI
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-x-6 gap-y-6 py-1">
                <div>
                  <p className="text-[13.5px] text-[#7b7f8a] mb-1">AI Sycophancy</p>
                  <p className="font-serif-editorial text-[clamp(30px,3vw,42px)] leading-none text-[#14161c] tabular">
                    {active.sycophancy}
                  </p>
                </div>
                <div>
                  <p className="text-[13.5px] text-[#7b7f8a] mb-1">Counter-Cases</p>
                  <p className="font-serif-editorial text-[clamp(30px,3vw,42px)] leading-none text-[#14161c] tabular">
                    {active.counters}
                  </p>
                </div>
                <div>
                  <p className="text-[13.5px] text-[#7b7f8a] mb-1">Premise Audit</p>
                  <p className="font-serif-editorial text-[clamp(30px,3vw,42px)] leading-none text-[#14161c] tabular">
                    {active.assumptions}
                  </p>
                </div>
                <div>
                  <p className="text-[13.5px] text-[#7b7f8a] mb-1">Prompt Export</p>
                  <p className="font-serif-editorial text-[clamp(30px,3vw,42px)] leading-none text-[#14161c] tabular">
                    {active.handoff}
                  </p>
                </div>
              </div>

              <p className="text-[14.5px] text-[#7b7f8a] leading-relaxed border-t border-[#e6e7ea] pt-4">
                {active.note}
              </p>

              <a
                href="#engine"
                className="bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] py-3.5 px-5 text-[14.5px] font-medium inline-flex items-center justify-between transition-colors duration-150"
              >
                <span>Test a belief now</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
