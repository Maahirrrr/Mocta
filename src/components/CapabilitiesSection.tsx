import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

interface BehaviorAudit {
  steps: string;
  clarity: string;
  targets: string;
  payload: string;
  note: string;
}

const auditModes: Record<'mocta' | 'standard', BehaviorAudit> = {
  mocta: {
    steps: '2 steps',
    clarity: '0.9s',
    targets: '1 action',
    payload: '134 KB',
    note: 'Clear visual order and one unambiguous path to inquire.',
  },
  standard: {
    steps: '6 steps',
    clarity: '4.8s',
    targets: '11 links',
    payload: '2.4 MB',
    note: 'Buried offers and competing buttons stall visitors early.',
  },
};

export const CapabilitiesSection: React.FC = () => {
  const [mode, setMode] = useState<'mocta' | 'standard'>('mocta');
  const active = auditModes[mode];

  return (
    <section
      id="capabilities"
      aria-labelledby="capabilities-heading"
      className="w-full py-[clamp(56px,7vw,96px)] bg-[#ffffff] text-[#14161c] border-t border-[#e6e7ea]"
    >
      <div className="sheet-pad">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Behavioral UX + 5-day Sprint Cadence */}
          <div data-reveal className="lg:col-span-6 flex flex-col gap-6">
            <h2
              id="capabilities-heading"
              className="font-serif-editorial text-[clamp(34px,3.75vw,54px)] leading-[1.02] tracking-[-0.03em] text-[#14161c] max-w-[13ch]"
            >
              Psychology meets engineering
            </h2>
            <p className="text-[17px] text-[#7b7f8a] leading-relaxed max-w-[44ch]">
              Every client sprint diagnoses where buyers hesitate first—then turns recurring bottlenecks into reusable AI software.
            </p>

            <div className="border-t border-[#e6e7ea] mt-2">
              <div className="py-4 border-b border-[#e6e7ea] flex items-baseline justify-between gap-4">
                <div>
                  <span className="text-[15.5px] font-medium text-[#14161c] block">
                    Monday–Tuesday
                  </span>
                  <span className="text-[14px] text-[#7b7f8a]">
                    Behavioral friction audit &amp; hand-drawn layout studies
                  </span>
                </div>
                <span className="text-[13.5px] text-[#2b8bf2] font-medium tabular shrink-0">
                  Days 1–2
                </span>
              </div>
              <div className="py-4 border-b border-[#e6e7ea] flex items-baseline justify-between gap-4">
                <div>
                  <span className="text-[15.5px] font-medium text-[#14161c] block">
                    Wednesday–Thursday
                  </span>
                  <span className="text-[14px] text-[#7b7f8a]">
                    Production code, motion choreography &amp; AI workflows
                  </span>
                </div>
                <span className="text-[13.5px] text-[#2b8bf2] font-medium tabular shrink-0">
                  Days 3–4
                </span>
              </div>
              <div className="py-4 border-b border-[#e6e7ea] flex items-baseline justify-between gap-4">
                <div>
                  <span className="text-[15.5px] font-medium text-[#14161c] block">
                    Friday
                  </span>
                  <span className="text-[14px] text-[#7b7f8a]">
                    Cross-device audit &amp; domain launch
                  </span>
                </div>
                <span className="text-[13.5px] text-[#2b8bf2] font-medium tabular shrink-0">
                  Day 5
                </span>
              </div>
            </div>
          </div>

          {/* Right: Interactive UX Comparison Panel */}
          <div data-reveal style={{ ['--rd' as string]: '90ms' }} className="lg:col-span-6">
            <div data-ui className="border border-[#e6e7ea] bg-[#ffffff] p-6 md:p-8 flex flex-col gap-6">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#e6e7ea]">
                <span className="text-[15px] font-medium text-[#14161c]">
                  Behavioral UX Teardown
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
                    onClick={() => setMode('standard')}
                    className={`px-3.5 py-1.5 text-[13.5px] font-medium transition-colors duration-150 ${
                      mode === 'standard'
                        ? 'bg-[#2b8bf2] text-[#ffffff]'
                        : 'text-[#7b7f8a] hover:text-[#14161c]'
                    }`}
                  >
                    Standard
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-x-6 gap-y-6 py-1">
                <div>
                  <p className="text-[13.5px] text-[#7b7f8a] mb-1">Steps to Action</p>
                  <p className="font-serif-editorial text-[clamp(30px,3vw,42px)] leading-none text-[#14161c] tabular">
                    {active.steps}
                  </p>
                </div>
                <div>
                  <p className="text-[13.5px] text-[#7b7f8a] mb-1">First Clarity</p>
                  <p className="font-serif-editorial text-[clamp(30px,3vw,42px)] leading-none text-[#14161c] tabular">
                    {active.clarity}
                  </p>
                </div>
                <div>
                  <p className="text-[13.5px] text-[#7b7f8a] mb-1">Competing Focus</p>
                  <p className="font-serif-editorial text-[clamp(30px,3vw,42px)] leading-none text-[#14161c] tabular">
                    {active.targets}
                  </p>
                </div>
                <div>
                  <p className="text-[13.5px] text-[#7b7f8a] mb-1">Page Weight</p>
                  <p className="font-serif-editorial text-[clamp(30px,3vw,42px)] leading-none text-[#14161c] tabular">
                    {active.payload}
                  </p>
                </div>
              </div>

              <p className="text-[14.5px] text-[#7b7f8a] leading-relaxed border-t border-[#e6e7ea] pt-4">
                {active.note}
              </p>

              <a
                href="#pricing"
                className="bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] py-3.5 px-5 text-[14.5px] font-medium inline-flex items-center justify-between transition-colors duration-150"
              >
                <span>Audit your UX</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
