import React from 'react';
import { Link } from '../lib/router';
import { ArrowUpRight } from 'lucide-react';
import { classificationLabel } from '../lib/dialectics';
import { useEngineSession } from '../lib/engineContext';

export const CapabilitiesSection: React.FC = () => {
  const { turns, snapshot } = useEngineSession();

  const liveTurns = turns.filter((t) => !t.isSample && t.role === 'user').length;
  const totalDisplayedTurns = turns.filter((t) => t.role === 'user').length;
  const hasRealSession = liveTurns > 0;

  return (
    <section
      id="capabilities"
      aria-labelledby="capabilities-heading"
      className="rounded-lg w-full py-[clamp(56px,7vw,96px)] text-[#f7f6f2] border-t border-[#2d2d2a]"
    >
      <div className="sheet-pad">
        <div className="grid grid-cols-1 min-[860px]:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Strict 3-Class Critique Taxonomy */}
          <div data-reveal className="min-[860px]:col-span-6 flex flex-col gap-6">
            <h2
              id="capabilities-heading"
              className="font-serif-editorial text-[clamp(30px,3.6vw,52px)] leading-[1.02] tracking-[-0.03em] text-[#f7f6f2] max-w-[16ch]"
            >
              Rigorous checks, zero false alarms
            </h2>
            <p className="text-[17px] text-[#a3a29a] leading-relaxed max-w-[46ch]">
              MOCTA refuses to label every disagreement a bias—and refuses to force debate when your evidence genuinely holds.
            </p>

            <div className="rounded-lg border-t border-[#2d2d2a] mt-1">
              <div className="rounded-lg py-4 border-b border-[#2d2d2a] flex items-baseline justify-between gap-4">
                <div>
                  <span className="text-[15.5px] font-medium text-[#f7f6f2] block">
                    Logical flaw
                  </span>
                  <span className="text-[14.5px] text-[#a3a29a]">
                    An argument’s conclusion does not follow cleanly from its premises.
                  </span>
                </div>
                <span className="text-[14px] text-[#2b8bf2] font-medium shrink-0">Class 01</span>
              </div>

              <div className="rounded-lg py-4 border-b border-[#2d2d2a] flex items-baseline justify-between gap-4">
                <div>
                  <span className="text-[15.5px] font-medium text-[#f7f6f2] block">
                    Evidence gap
                  </span>
                  <span className="text-[14.5px] text-[#a3a29a]">
                    A factual claim has not yet been supported with verifiable observation.
                  </span>
                </div>
                <span className="text-[14px] text-[#2b8bf2] font-medium shrink-0">Class 02</span>
              </div>

              <div className="rounded-lg py-4 border-b border-[#2d2d2a] flex items-baseline justify-between gap-4">
                <div>
                  <span className="text-[15.5px] font-medium text-[#f7f6f2] block">
                    Cognitive bias (observed pattern)
                  </span>
                  <span className="text-[14.5px] text-[#a3a29a]">
                    A possible reasoning distortion—never presented as a psychological diagnosis.
                  </span>
                </div>
                <span className="text-[14px] text-[#2b8bf2] font-medium shrink-0">Class 03</span>
              </div>

              <div className="rounded-lg py-4 border-b border-[#2d2d2a] flex items-baseline justify-between gap-4">
                <div>
                  <span className="text-[15.5px] font-medium text-[#f7f6f2] block">
                    “Your thesis survived this examination.”
                  </span>
                  <span className="text-[14.5px] text-[#a3a29a]">
                    Returned explicitly when concrete evidence and falsification boundaries hold.
                  </span>
                </div>
                <span className="text-[14px] text-[#b4e7c6] font-medium shrink-0">Verified Pass</span>
              </div>
            </div>
          </div>

          {/* Right: Live Session Metrics Computed Directly from Active Chat */}
          <div data-reveal style={{ ['--rd' as string]: '90ms' }} className="min-[860px]:col-span-6">
            <div data-ui className="rounded-xl border border-[#2d2d2a] bg-[#1a1a18] p-6 md:p-8 flex flex-col gap-6">
              <div className="rounded-lg flex items-center justify-between gap-4 pb-4 border-b border-[#2d2d2a]">
                <span className="text-[15px] font-medium text-[#f7f6f2]">
                  Active Session Telemetry
                </span>
                <span className="text-[14px] font-medium text-[#2b8bf2]">
                  {hasRealSession ? 'Live Session' : 'Sample Seed Data'}
                </span>
              </div>

              <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-x-6 gap-y-6 py-1">
                <div>
                  <p className="text-[14px] text-[#a3a29a] mb-1">User Turns</p>
                  <p className="font-serif-editorial text-[clamp(28px,3vw,40px)] leading-none text-[#f7f6f2] tabular">
                    {totalDisplayedTurns}
                  </p>
                </div>
                <div>
                  <p className="text-[14px] text-[#a3a29a] mb-1">Assumptions Flagged</p>
                  <p className="font-serif-editorial text-[clamp(28px,3vw,40px)] leading-none text-[#f7f6f2] tabular">
                    {snapshot.loadBearingAssumptions.length}
                  </p>
                </div>
                <div>
                  <p className="text-[14px] text-[#a3a29a] mb-1">48h Validation Test</p>
                  <p className="font-serif-editorial text-[clamp(24px,2.4vw,32px)] leading-none text-[#f7f6f2]">
                    {snapshot.falsificationTest48h ? 'Generated' : 'Pending'}
                  </p>
                </div>
                <div>
                  <p className="text-[14px] text-[#a3a29a] mb-1">Current Verdict</p>
                  <p className="font-serif-editorial text-[clamp(24px,2.4vw,32px)] leading-none text-[#f7f6f2]">
                    {classificationLabel(snapshot.classification)}
                  </p>
                </div>
              </div>

              <p className="rounded-lg text-[14.5px] text-[#a3a29a] leading-relaxed border-t border-[#2d2d2a] pt-4">
                Computed directly from the active conversation in the workspace above—never static mock percentages.
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  to="/engine"
                  className="rounded-lg flex-1 min-h-[48px] bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] py-3 px-5 text-[15px] font-medium inline-flex items-center justify-between transition-colors duration-150"
                >
                  <span>Open Arena</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/engines"
                  className="rounded-lg min-h-[48px] border border-[#2d2d2a] bg-[#171716] hover:bg-[#282825] text-[#f7f6f2] py-3 px-5 text-[15px] font-medium inline-flex items-center justify-center transition-colors"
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
