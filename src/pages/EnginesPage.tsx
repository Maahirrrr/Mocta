import React from 'react';
import { Link } from '../lib/router';
import { ArrowUpRight } from 'lucide-react';
import { SubPageNav } from '../components/SubPageNav';

const FIVE_ENGINES = [
  {
    num: '01',
    name: 'First-Principles Engine',
    summary:
      'Breaks an argument down into its underlying axioms and asks what single load-bearing assumption must stay true for the entire plan not to collapse.',
    output: 'Isolates hidden premises & dependency chains.',
  },
  {
    num: '02',
    name: 'Steelman Engine',
    summary:
      'Constructs the strongest plausible counter-argument an informed skeptic, short-seller, or customer would raise—rather than knocking down a weak strawman.',
    output: 'Generates sharpest counter-cases pending defense.',
  },
  {
    num: '03',
    name: 'Behavioral Psychology Engine',
    summary:
      'Identifies possible systematic reasoning distortions such as confirmation bias, sunk-cost attachment, or binary framing. Framed strictly as observed reasoning patterns—never clinical diagnosis.',
    output: 'Flags possible bias patterns with neutral framing.',
  },
  {
    num: '04',
    name: 'Dialectics Engine',
    summary:
      'Tests internal consistency, definitional clarity, is-ought leaps, and the factual rigor of supporting observations.',
    output: 'Separates Logical Flaws from Evidence Gaps.',
  },
  {
    num: '05',
    name: 'AI Handoff Engine',
    summary:
      'Compiles the full transcript, exposed assumptions, missing proof, and validation experiments into a Markdown brief engineered to prevent downstream AI sycophancy.',
    output: 'Zero vendor lock-in across ChatGPT, Claude, Gemini, or IDEs.',
  },
];

export const EnginesPage: React.FC = () => {
  return (
    <>
      <SubPageNav />
      <div className="sheet-pad py-[clamp(48px,6vw,88px)] text-[#f7f6f2]">
        <div className="max-w-[780px] mb-12">
          <p className="text-[14px] text-[#2b8bf2] font-medium mb-3">
            SYSTEM ARCHITECTURE · FIVE ENGINES
          </p>
          <h1 className="font-serif-editorial text-[clamp(32px,4.5vw,60px)] leading-[0.98] tracking-[-0.03em] mb-5">
            Five engines built around one standard: examine before executing
          </h1>
          <p className="text-[17px] text-[#a3a29a] leading-relaxed max-w-[65ch]">
            MOCTA does not optimize for giving fast reassuring answers. It is organized around separating truth-seeking critique into transparent, inspectable passes.
          </p>
        </div>

        {/* 5 Engines Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
          {FIVE_ENGINES.map((eng) => (
            <div
              key={eng.num}
              className="rounded-xl border border-[#2d2d2a] bg-[#1a1a18] p-6 flex flex-col justify-between gap-4"
            >
              <div>
                <span className="text-[14px] text-[#2b8bf2] font-medium tabular block mb-2">
                  ENGINE {eng.num}
                </span>
                <h2 className="font-serif-editorial text-[28px] leading-tight text-[#f7f6f2] mb-3">
                  {eng.name}
                </h2>
                <p className="text-[15.5px] text-[#a3a29a] leading-relaxed">
                  {eng.summary}
                </p>
              </div>
              <p className="rounded-lg text-[14px] text-[#f7f6f2] pt-3 border-t border-[#2d2d2a]">
                {eng.output}
              </p>
            </div>
          ))}
        </div>

        {/* Three Strict Classifications */}
        <div className="rounded-xl border border-[#2d2d2a] bg-[#171716] p-6 md:p-8 mb-16">
          <h2 className="font-serif-editorial text-[clamp(26px,3.2vw,32px)] text-[#f7f6f2] mb-2">
            Three strict critique classifications
          </h2>
          <p className="text-[15.5px] text-[#a3a29a] mb-6 max-w-[58ch]">
            A rigorous opponent never cries “cognitive bias” at every disagreement. Every finding is labeled cleanly—or MOCTA confirms that your defense survived.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-[#2d2d2a] bg-[#1a1a18] p-5">
              <span className="text-[14px] text-[#2b8bf2] font-medium block mb-1">01 · Reasoning</span>
              <h3 className="text-[17px] font-medium text-[#f7f6f2] mb-2">Logical flaw</h3>
              <p className="text-[14px] text-[#a3a29a]">
                An argument does not follow validly from its stated premises.
              </p>
            </div>
            <div className="rounded-xl border border-[#2d2d2a] bg-[#1a1a18] p-5">
              <span className="text-[14px] text-[#2b8bf2] font-medium block mb-1">02 · Factual Proof</span>
              <h3 className="text-[17px] font-medium text-[#f7f6f2] mb-2">Evidence gap</h3>
              <p className="text-[14px] text-[#a3a29a]">
                An empirical assertion lacks primary evidence or validation tests.
              </p>
            </div>
            <div className="rounded-xl border border-[#2d2d2a] bg-[#1a1a18] p-5">
              <span className="text-[14px] text-[#2b8bf2] font-medium block mb-1">03 · Pattern Check</span>
              <h3 className="text-[17px] font-medium text-[#f7f6f2] mb-2">Cognitive bias</h3>
              <p className="text-[14px] text-[#a3a29a]">
                A possible systematic distortion observed in argument framing (non-clinical).
              </p>
            </div>
            <div className="rounded-xl border border-[#2f6e49] bg-[#1a2920] p-5">
              <span className="text-[14px] text-[#b4e7c6] font-medium block mb-1">04 · Strong Defense</span>
              <h3 className="text-[17px] font-medium text-[#f7f6f2] mb-2">Thesis survived</h3>
              <p className="text-[14px] text-[#d5e9dd]">
                Explicit confirmation when evidence and falsification boundaries hold, stating only remaining uncertainty.
              </p>
            </div>
          </div>
        </div>

        {/* Product Scope Strategy */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          <div className="rounded-xl border border-[#2b8bf2]/60 bg-[#1a1a18] p-6 flex flex-col justify-between gap-4">
            <div>
              <span className="text-[14px] text-[#2b8bf2] font-medium block mb-2">
                INITIAL FOCUS · LAUNCH WEDGE
              </span>
              <h2 className="font-serif-editorial text-[clamp(26px,3vw,30px)] text-[#f7f6f2] mb-3">
                MOCTA as a Founder Thinking Engine
              </h2>
              <p className="text-[15px] text-[#a3a29a] leading-relaxed">
                Starts with founders stress-testing startup assumptions, pricing models, investor pitches, and product bets—where flawed premises are expensive and willingness to pay is direct.
              </p>
            </div>
            <Link
              to="/engine"
              className="rounded-lg self-start min-h-[44px] bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] px-5 py-2.5 text-[14.5px] font-medium inline-flex items-center gap-2 transition-colors"
            >
              <span>Test a Founder Thesis</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="rounded-xl border border-[#2d2d2a] bg-[#1a1a18] p-6 flex flex-col justify-between gap-4">
            <div>
              <span className="text-[14px] text-[#a3a29a] font-medium block mb-2">
                LONG-TERM HORIZON
              </span>
              <h2 className="font-serif-editorial text-[clamp(26px,3vw,30px)] text-[#f7f6f2] mb-3">
                MOCTA as a Universal Thinking Engine
              </h2>
              <p className="text-[15px] text-[#a3a29a] leading-relaxed">
                Built on general epistemology and formal dialectics so the exact same reasoning core challenges career decisions, investing memos, research claims, and personal philosophy.
              </p>
            </div>
            <Link
              to="/pricing"
              className="rounded-lg self-start min-h-[44px] inline-flex items-center border border-[#2d2d2a] hover:border-[#2b8bf2] text-[#f7f6f2] px-5 py-2.5 text-[14.5px] font-medium transition-colors"
            >
              Read Development Roadmap -&gt;
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};
