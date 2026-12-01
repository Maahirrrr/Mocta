import React, { useEffect, useRef, useState } from 'react';
import {
  Compass,
  Layers,
  Sparkles,
  Target,
  Zap,
  Layout,
  Gauge,
  CheckCircle2,
  Cpu,
  Workflow,
  BarChart3,
  Bot,
  PenTool,
  Type,
  Palette,
  BookOpen,
} from 'lucide-react';
import { SKY_ASSETS } from '../lib/assets';

interface FeatureItem {
  label: string;
  desc: string;
  Icon: React.ComponentType<{ className?: string }>;
}

interface TabSpec {
  id: string;
  tabLabel: string;
  heading: string;
  paragraph: string;
  features: [FeatureItem, FeatureItem, FeatureItem, FeatureItem];
  chartTag: string;
  bars: number[];
  highlightDay: number;
  guidePct: number;
}

const tabsData: TabSpec[] = [
  {
    id: 'first-principles',
    tabLabel: 'First-Principles',
    heading: 'Break every thesis down to axioms',
    paragraph:
      'Strips narrative polish away to isolate the load-bearing assumptions that must hold true or collapse.',
    features: [
      { label: 'Premise Mining', desc: 'Surface hidden dependencies.', Icon: PenTool },
      { label: 'Root Causality', desc: 'Separate symptoms from causes.', Icon: Target },
      { label: 'Survival Tests', desc: 'Confirm when logic actually holds.', Icon: CheckCircle2 },
      { label: 'Constraint Audit', desc: 'Challenge artificial bottlenecks.', Icon: Layers },
    ],
    chartTag: 'Premise Check',
    bars: [22, 58, 76, 98, 70, 52, 48],
    highlightDay: 3,
    guidePct: 60,
  },
  {
    id: 'steelman',
    tabLabel: 'Steelman',
    heading: 'Face the strongest opposing case',
    paragraph:
      'Never wastes time refuting weak strawman arguments. Builds the sharpest possible case against your bet.',
    features: [
      { label: 'Strongest Rival', desc: 'Construct elite skeptic critiques.', Icon: Compass },
      { label: 'Downside Stress', desc: 'Test failure modes early.', Icon: Gauge },
      { label: 'Investor View', desc: 'Anticipate real objections.', Icon: BarChart3 },
      { label: 'No Softballs', desc: 'Honest intellectual resistance.', Icon: Zap },
    ],
    chartTag: 'Counter Case',
    bars: [42, 52, 64, 74, 96, 36, 28],
    highlightDay: 4,
    guidePct: 40,
  },
  {
    id: 'behavioral',
    tabLabel: 'Psychology',
    heading: 'Spot patterns disguised as conviction',
    paragraph:
      'Flags possible confirmation bias, sunk-cost traps, and avoidance clearly as observed reasoning patterns—never clinical diagnoses.',
    features: [
      { label: 'Bias Signals', desc: 'Name systematic distortions.', Icon: Workflow },
      { label: 'Non-Clinical', desc: 'Observed patterns, never diagnoses.', Icon: BookOpen },
      { label: 'Sunk-Cost Check', desc: 'Separate past time from future odds.', Icon: Palette },
      { label: 'Anti-Resetopt', desc: 'Consent-gated cross-session recall.', Icon: Sparkles },
    ],
    chartTag: 'Pattern Signal',
    bars: [30, 48, 86, 68, 74, 58, 44],
    highlightDay: 2,
    guidePct: 50,
  },
  {
    id: 'dialectics',
    tabLabel: 'Dialectics',
    heading: 'Inspect definitions and evidence quality',
    paragraph:
      'Exposes conceptual leaps, unsupported assertions, and contradictions across your thesis and counter-claims.',
    features: [
      { label: 'Logical Flaws', desc: 'Spot non-sequitur conclusions.', Icon: Type },
      { label: 'Evidence Gaps', desc: 'Mark unsupported factual leaps.', Icon: Layout },
      { label: 'Definition Guard', desc: 'Keep core terms consistent.', Icon: Compass },
      { label: 'Open Inquiry', desc: 'Clarify what remains uncertain.', Icon: CheckCircle2 },
    ],
    chartTag: 'Dialectics',
    bars: [50, 92, 66, 62, 78, 40, 46],
    highlightDay: 1,
    guidePct: 35,
  },
  {
    id: 'handoff',
    tabLabel: 'AI Handoff',
    heading: 'Export portable rigor to any AI model',
    paragraph:
      'End Convo turns the entire debate into an 8-section structured brief for ChatGPT, Claude, Gemini, or coding agents with anti-sycophancy rules.',
    features: [
      { label: 'Portable Brief', desc: 'Copy markdown or download .MD.', Icon: Bot },
      { label: 'No Lock-In', desc: 'Take context into any tool.', Icon: Cpu },
      { label: 'Anti-Flattery', desc: 'Prompt keeps next AI critical.', Icon: Target },
      { label: 'Art. 50 Tagged', desc: 'Clear AI provenance header.', Icon: Sparkles },
    ],
    chartTag: 'Handoff',
    bars: [38, 62, 70, 84, 94, 72, 64],
    highlightDay: 4,
    guidePct: 48,
  },
];

const stageLabels = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7'];
const AUTO_ADVANCE_MS = 4200;

export const FeaturesSection: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [displayIdx, setDisplayIdx] = useState(0);
  const [swapping, setSwapping] = useState(false);
  const [autoEnabled, setAutoEnabled] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);

  const visualWrapRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const currentTab = tabsData[displayIdx];
  const barTab = tabsData[activeIdx];

  useEffect(() => {
    if (activeIdx === displayIdx) return;
    setSwapping(true);
    const t = window.setTimeout(() => {
      setDisplayIdx(activeIdx);
      setSwapping(false);
    }, 110);
    return () => window.clearTimeout(t);
  }, [activeIdx, displayIdx]);

  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!autoEnabled || isPaused || calm) return;

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      const dt = now - lastTs;
      lastTs = now;
      elapsed += dt;
      const pct = Math.min(1, elapsed / AUTO_ADVANCE_MS);
      setProgress(pct);
      if (pct >= 1) {
        elapsed = 0;
        setProgress(0);
        setActiveIdx((prev) => (prev + 1) % tabsData.length);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [activeIdx, autoEnabled, isPaused]);

  const handleSelectTab = (idx: number) => {
    setAutoEnabled(false);
    setProgress(0);
    setActiveIdx(idx);
  };

  const handleVisualMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const wrap = visualWrapRef.current;
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;

    if (imgRef.current) {
      imgRef.current.style.transform = `scale(1.06) translate3d(${-nx * 10}px, ${-ny * 10}px, 0)`;
    }
    if (cardRef.current) {
      cardRef.current.style.transform = `perspective(900px) translate3d(${nx * 14}px, ${ny * 14}px, 0) rotateY(${nx * 5}deg) rotateX(${-ny * 5}deg)`;
    }
  };

  const handleVisualLeave = () => {
    if (imgRef.current) {
      imgRef.current.style.transform = 'scale(1.06) translate3d(0, 0, 0)';
    }
    if (cardRef.current) {
      cardRef.current.style.transform =
        'perspective(900px) translate3d(0, 0, 0) rotateY(0deg) rotateX(0deg)';
    }
  };

  return (
    <section
      id="features"
      aria-label="Five Dialectical Engines"
      className="w-full py-[clamp(64px,8vw,120px)] text-[#f7f6f2] border-t border-[#2d2d2a]"
    >
      <div className="sheet-pad grid grid-cols-1 min-[860px]:grid-cols-[1fr_43.5%] gap-10 min-[860px]:gap-[clamp(32px,4.5vw,76px)] items-stretch">
        {/* Classical sculpture collage + illustrative engine profile card */}
        <div
          ref={visualWrapRef}
          data-reveal
          style={{ ['--rd' as string]: '100ms' }}
          onMouseMove={handleVisualMove}
          onMouseLeave={handleVisualLeave}
          className="order-first min-[860px]:order-last relative w-full min-[860px]:min-h-[clamp(340px,37.5vw,540px)] flex items-end"
        >
          <div className="relative w-full h-full aspect-[5/4] min-[860px]:aspect-auto min-[860px]:min-h-[clamp(340px,37.5vw,540px)] overflow-hidden bg-[#111110] border border-[#2d2d2a]">
            <img
              ref={imgRef}
              src={SKY_ASSETS.statues}
              width={1400}
              height={1120}
              alt="Classical stone sculptures against daylight sky and a torn paper edge"
              loading="lazy"
              decoding="async"
              style={{
                transform: 'scale(1.06)',
                transition: 'transform 360ms var(--ease-sky)',
              }}
              className="w-full h-full object-cover brightness-[0.88] contrast-[1.06]"
            />
          </div>

          <div
            ref={cardRef}
            data-ui
            className="glass-chart-frame absolute top-4 right-4 z-10 w-[56%] max-w-[340px] max-[480px]:w-[68%] p-[8px]"
          >
            <div className="bg-[#171716] border border-[#2d2d2a] p-4 rounded-[6px] relative">
              <div className="flex items-center justify-between text-[11px] text-[#a3a29a] mb-1">
                <span>Illustrative model passes</span>
                <span>Not live metrics</span>
              </div>
              <div className="relative h-[126px] flex items-end justify-between gap-2 pt-4">
                <div
                  className="pointer-events-none absolute left-0 right-0 flex items-center transition-[bottom] duration-700"
                  style={{
                    bottom: `${barTab.guidePct}%`,
                    transitionTimingFunction: 'var(--ease-sky)',
                  }}
                >
                  <span className="bg-[#2b8bf2] text-[#ffffff] text-[11px] font-medium px-2 py-[2px] rounded-full leading-tight whitespace-nowrap z-10">
                    {barTab.chartTag}
                  </span>
                  <span className="flex-1 border-t border-dashed border-[#444440] ml-1.5" />
                </div>

                {barTab.bars.map((val, idx) => {
                  const isActive = idx === barTab.highlightDay;
                  return (
                    <div key={stageLabels[idx]} className="flex-1 h-full flex items-end justify-center">
                      <div
                        className={`relative w-full max-w-[18px] rounded-[4px] transition-[height,background-color] duration-[900ms] ${
                          isActive ? 'bg-[#2b8bf2]' : 'bg-[#2d2d2a]'
                        }`}
                        style={{
                          height: `${val}%`,
                          transitionDelay: `${idx * 45}ms`,
                          transitionTimingFunction: 'var(--ease-sky)',
                        }}
                      >
                        {isActive && (
                          <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 flex flex-col items-center gap-[2px]">
                            <span className="w-[3px] h-[3px] rounded-full bg-[#2b8bf2]" />
                            <span className="w-[8px] h-[1.5px] bg-[#f7f6f2] rounded-full" />
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] text-[#a3a29a]">
                {stageLabels.map((lbl, idx) => (
                  <span
                    key={lbl}
                    className={`flex-1 text-center ${
                      idx === barTab.highlightDay ? 'font-semibold text-[#f7f6f2]' : ''
                    }`}
                  >
                    {lbl}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Left: Five-Engine Tab Bar + Text + 2x2 Feature Matrix */}
        <div className="flex flex-col justify-between gap-10">
          <div>
            <div
              data-reveal
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              className="relative w-full max-w-[640px] h-[52px] bg-[#2b8bf2] p-[6px] grid grid-cols-5 mb-[clamp(28px,3.6vw,48px)]"
              role="tablist"
              aria-label="Five MOCTA reasoning engines"
            >
              <div
                aria-hidden="true"
                className="absolute top-[6px] bottom-[6px] left-[6px] bg-[#171716] transition-transform duration-[550ms]"
                style={{
                  width: 'calc((100% - 12px) / 5)',
                  transform: `translateX(${activeIdx * 100}%)`,
                  transitionTimingFunction: 'var(--ease-sky)',
                }}
              />

              {tabsData.map((tab, idx) => {
                const isSelected = activeIdx === idx;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleSelectTab(idx)}
                    className={`relative z-10 h-full text-[13px] max-[520px]:text-[11px] font-medium transition-colors duration-100 flex items-center justify-center px-1 text-center ${
                      isSelected ? 'text-[#f7f6f2]' : 'text-[#ffffff] hover:text-[#ffffff]/85'
                    }`}
                  >
                    <span className="truncate">{tab.tabLabel}</span>
                    {isSelected && autoEnabled && (
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-[4px] left-0 h-[2px] bg-[#ffffff]"
                        style={{ width: `${progress * 100}%` }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div
              data-reveal
              style={{ ['--rd' as string]: '60ms' }}
              className={`tab-swap-transition ${swapping ? 'tab-swap-out' : 'tab-swap-in'}`}
            >
              <h2 className="font-serif-editorial text-[clamp(34px,3.75vw,54px)] leading-[1.02] tracking-[-0.03em] text-[#f7f6f2] max-w-[10.5em] mb-5">
                {currentTab.heading}
              </h2>
              <p className="text-[17.5px] leading-[1.52] text-[#a3a29a] max-w-[29em]">
                {currentTab.paragraph}
              </p>
            </div>
          </div>

          <div
            data-reveal
            style={{ ['--rd' as string]: '120ms' }}
            className={`tab-swap-transition grid grid-cols-2 max-[480px]:grid-cols-1 gap-x-8 gap-y-6 pt-4 ${
              swapping ? 'tab-swap-out' : 'tab-swap-in'
            }`}
          >
            {currentTab.features.map((feat) => {
              const IconComp = feat.Icon;
              return (
                <div key={feat.label} className="flex flex-col gap-1.5">
                  <IconComp className="w-[18px] h-[18px] text-[#2b8bf2] stroke-[1.75]" aria-hidden="true" />
                  <span className="text-[16.5px] font-medium text-[#f7f6f2] leading-tight mt-0.5">
                    {feat.label}
                  </span>
                  <span className="text-[14px] text-[#a3a29a] leading-snug">
                    {feat.desc}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
