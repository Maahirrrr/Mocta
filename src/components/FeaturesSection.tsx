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
  },
  {
    id: 'behavioral',
    tabLabel: 'Behavioral',
    heading: 'Spot patterns disguised as conviction',
    paragraph:
      'Flags possible confirmation bias, sunk-cost traps, and avoidance clearly as observed reasoning patterns—never clinical diagnoses.',
    features: [
      { label: 'Bias Signals', desc: 'Name systematic distortions.', Icon: Workflow },
      { label: 'Non-Clinical', desc: 'Observed patterns, never diagnoses.', Icon: BookOpen },
      { label: 'Sunk-Cost Check', desc: 'Separate past time from future odds.', Icon: Palette },
      { label: 'Anti-Reset Memory', desc: 'Consent-gated cross-session recall.', Icon: Sparkles },
    ],
  },
  {
    id: 'indian-traditions',
    tabLabel: 'Philosophy',
    heading: 'Test dilemmas through timeless traditions',
    paragraph:
      'Interrogate strategy and conviction through Stoic control, Vedanta / Gita duty-vs-attachment, and Charvaka empirical skepticism.',
    features: [
      { label: 'Stoic Control', desc: 'Separate agency from external noise.', Icon: Type },
      { label: 'Vedanta / Gita', desc: 'Distinguish duty from outcome attachment.', Icon: Layout },
      { label: 'Charvaka Proof', desc: 'Demand direct observable evidence.', Icon: Compass },
      { label: 'Open Inquiry', desc: 'Clarify what remains uncertain.', Icon: CheckCircle2 },
    ],
  },
  {
    id: 'handoff',
    tabLabel: 'AI Handoff',
    heading: 'Export portable rigor to any AI model',
    paragraph:
      'End Convo turns the entire debate into a structured brief for ChatGPT, Claude, Gemini, or coding agents with anti-sycophancy rules.',
    features: [
      { label: 'Portable Brief', desc: 'Copy markdown or download .MD.', Icon: Bot },
      { label: 'No Lock-In', desc: 'Take context into any tool.', Icon: Cpu },
      { label: 'Anti-Flattery', desc: 'Prompt keeps next AI critical.', Icon: Target },
      { label: 'Art. 50 Tagged', desc: 'Clear AI provenance header.', Icon: Sparkles },
    ],
  },
];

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

  const currentTab = tabsData[displayIdx];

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
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const wrap = visualWrapRef.current;
    if (!wrap || !imgRef.current) return;
    const rect = wrap.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    imgRef.current.style.transform = `scale(1.06) translate3d(${-nx * 10}px, ${-ny * 10}px, 0)`;
  };

  const handleVisualLeave = () => {
    if (imgRef.current) {
      imgRef.current.style.transform = 'scale(1.06) translate3d(0, 0, 0)';
    }
  };

  return (
    <section
      id="features"
      aria-label="Mocta Reasoning Lenses"
      className="rounded-lg w-full py-[clamp(64px,8vw,120px)] text-[#f7f6f2] border-t border-[#2d2d2a]"
    >
      <div className="sheet-pad grid grid-cols-1 min-[860px]:grid-cols-[1fr_43.5%] gap-10 min-[860px]:gap-[clamp(32px,4.5vw,76px)] items-stretch">
        {/* Clean Classical Sculpture Collage (no fake overlay bars) */}
        <div
          ref={visualWrapRef}
          data-reveal
          style={{ ['--rd' as string]: '100ms' }}
          onMouseMove={handleVisualMove}
          onMouseLeave={handleVisualLeave}
          className="order-first min-[860px]:order-last relative w-full min-[860px]:min-h-[clamp(340px,37.5vw,540px)] flex items-end"
        >
          <div className="rounded-lg relative w-full h-full aspect-[5/4] min-[860px]:aspect-auto min-[860px]:min-h-[clamp(340px,37.5vw,540px)] overflow-hidden bg-[#111110] border border-[#2d2d2a]">
            <img
              ref={imgRef}
              src={SKY_ASSETS.statues}
              srcSet={`${SKY_ASSETS.statuesMobile} 800w, ${SKY_ASSETS.statues} 1400w`}
              sizes="(max-width: 859px) 100vw, 44vw"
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
        </div>

        {/* Left: Interactive Tab Bar + Text + 2x2 Feature Matrix */}
        <div className="flex flex-col justify-between gap-10">
          <div>
            <div
              data-reveal
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              data-lenis-prevent
              className="rounded-xl relative w-full max-w-[640px] sm:h-[48px] bg-[#141413] border border-[#2d2d2a] p-1 flex sm:grid sm:grid-cols-5 gap-1 sm:gap-0 overflow-x-auto snap-x snap-mandatory mb-[clamp(28px,3.6vw,48px)]"
              role="tablist"
              aria-label="MOCTA reasoning frameworks"
            >
              <div
                aria-hidden="true"
                className="hidden sm:block absolute top-1 bottom-1 left-1 rounded-lg bg-[#2b8bf2] transition-transform duration-[420ms]"
                style={{
                  width: 'calc((100% - 8px) / 5)',
                  transform: `translateX(${activeIdx * 100}%)`,
                  transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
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
                    className={`relative z-10 min-h-[44px] sm:h-full shrink-0 snap-start px-3.5 sm:px-1 text-[14px] font-medium transition-colors duration-100 flex items-center justify-center text-center ${
                      isSelected
                        ? 'text-[#f7f6f2] max-sm:bg-[#171716]'
                        : 'text-[#ffffff] hover:text-[#ffffff]/85'
                    }`}
                  >
                    <span className="whitespace-nowrap sm:truncate">{tab.tabLabel}</span>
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

            <div data-reveal style={{ ['--rd' as string]: '60ms' }}>
              <div className={`tab-swap-transition ${swapping ? 'tab-swap-out' : 'tab-swap-in'}`}>
                <h2 className="font-serif-editorial text-[clamp(34px,3.75vw,54px)] leading-[1.02] tracking-[-0.03em] text-[#f7f6f2] max-w-[10.5em] mb-5">
                  {currentTab.heading}
                </h2>
                <p className="text-[17.5px] leading-[1.52] text-[#a3a29a] max-w-[29em]">
                  {currentTab.paragraph}
                </p>
              </div>
            </div>
          </div>

          <div data-reveal style={{ ['--rd' as string]: '120ms' }}>
            <div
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
      </div>
    </section>
  );
};
