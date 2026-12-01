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
  highlightDay: number; // 0 = Mon .. 6 = Sun
  guidePct: number;
}

const tabsData: TabSpec[] = [
  {
    id: 'branding',
    tabLabel: 'Branding',
    heading: 'Fine-arts craft that stands apart',
    paragraph:
      'Original logotypes, manual draftsmanship, and visual systems built to give early startups unmistakable authority.',
    features: [
      { label: 'Drawn Logos', desc: 'Original hand-studied marks.', Icon: PenTool },
      { label: 'Type Systems', desc: 'Readable high-contrast hierarchy.', Icon: Type },
      { label: 'Art Direction', desc: 'Distinctive mood and palette.', Icon: Palette },
      { label: 'Brand Kit', desc: 'Ready-to-ship identity specs.', Icon: BookOpen },
    ],
    chartTag: 'Recall',
    bars: [14, 56, 74, 100, 74, 56, 56],
    highlightDay: 2, // Wed
    guidePct: 60,
  },
  {
    id: 'ux-web',
    tabLabel: 'UX & Web',
    heading: 'Pages shaped for fast decisions',
    paragraph:
      'High-converting websites grounded in behavioral psychology so visitors grasp the offer and act without friction.',
    features: [
      { label: 'Landing Pages', desc: 'Clear conversion funnels.', Icon: Target },
      { label: 'Behavioral UX', desc: 'Zero competing actions.', Icon: Compass },
      { label: 'Fast Builds', desc: 'Lightweight clean code.', Icon: Gauge },
      { label: 'Copy Hierarchy', desc: 'Direct founder positioning.', Icon: Zap },
    ],
    chartTag: 'Conversion',
    bars: [40, 48, 62, 70, 96, 30, 22],
    highlightDay: 4, // Fri
    guidePct: 38,
  },
  {
    id: 'apps',
    tabLabel: 'Apps',
    heading: 'Clean interfaces engineered end to end',
    paragraph:
      'Production dashboards, customer portals, and mobile apps designed for low cognitive load from day one.',
    features: [
      { label: 'Product Flows', desc: 'Streamlined multi-step UX.', Icon: Workflow },
      { label: 'UI Systems', desc: 'Reusable component tokens.', Icon: Layers },
      { label: 'Web & Mobile', desc: 'Responsive cross-screen polish.', Icon: Layout },
      { label: 'Live Telemetry', desc: 'Real usage insights.', Icon: BarChart3 },
    ],
    chartTag: 'Activation',
    bars: [30, 44, 58, 88, 72, 90, 64],
    highlightDay: 3, // Thu
    guidePct: 50,
  },
  {
    id: 'ai-lab',
    tabLabel: 'AI Lab',
    heading: 'Turn recurring bottlenecks into software',
    paragraph:
      'Automated intake flows, custom quote builders, and practical AI tooling born directly inside real client sprints.',
    features: [
      { label: 'Quote Agents', desc: 'Instant automated scoping.', Icon: Bot },
      { label: 'API Pipelines', desc: 'Connected inbox & workflows.', Icon: Cpu },
      { label: 'AI UX Audits', desc: 'Rapid teardown tooling.', Icon: Sparkles },
      { label: 'Weekly Ship', desc: 'Verified live production.', Icon: CheckCircle2 },
    ],
    chartTag: 'Hours saved',
    bars: [52, 92, 66, 60, 78, 36, 44],
    highlightDay: 1, // Tue
    guidePct: 30,
  },
];

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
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

  // Text blur-drop choreography when tab changes
  useEffect(() => {
    if (activeIdx === displayIdx) return;
    setSwapping(true);
    const t = window.setTimeout(() => {
      setDisplayIdx(activeIdx);
      setSwapping(false);
    }, 180);
    return () => window.clearTimeout(t);
  }, [activeIdx, displayIdx]);

  // 4.2s auto-advance progress bar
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

  // Pointer parallax on collage image + 3D tilt on floating chart card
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
      cardRef.current.style.transform = 'perspective(900px) translate3d(0, 0, 0) rotateY(0deg) rotateX(0deg)';
    }
  };

  return (
    <section
      id="features"
      aria-label="Mocta Capabilities"
      className="w-full pt-[clamp(70px,10.4vw,150px)] pb-[clamp(56px,7vw,96px)] bg-[#ffffff] text-[#14161c]"
    >
      <div className="sheet-pad grid grid-cols-1 min-[860px]:grid-cols-[1fr_43.5%] gap-10 min-[860px]:gap-[clamp(32px,4.5vw,76px)] items-stretch">
        {/* Right visual stack comes FIRST below 860px */}
        <div
          ref={visualWrapRef}
          data-reveal
          style={{ ['--rd' as string]: '120ms' }}
          onMouseMove={handleVisualMove}
          onMouseLeave={handleVisualLeave}
          className="order-first min-[860px]:order-last relative w-full min-[860px]:min-h-[clamp(340px,37.5vw,540px)] flex items-end"
        >
          <div className="relative w-full h-full aspect-[5/4] min-[860px]:aspect-auto min-[860px]:min-h-[clamp(340px,37.5vw,540px)] overflow-hidden bg-[#f2f3f5]">
            <img
              ref={imgRef}
              src={SKY_ASSETS.statues}
              width={1400}
              height={1120}
              alt="Classical stone statues framed against daylight clouds and a torn paper edge"
              loading="lazy"
              decoding="async"
              style={{
                transform: 'scale(1.06)',
                transition: 'transform 360ms var(--ease-sky)',
              }}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Floating frosted glass chart card over top-right corner */}
          <div
            ref={cardRef}
            data-ui
            className="glass-chart-frame absolute top-4 right-4 z-10 w-[54%] max-w-[340px] max-[480px]:w-[66%] p-[8px]"
          >
            <div className="bg-[#ffffff] p-4 rounded-[6px] relative">
              <div className="relative h-[132px] flex items-end justify-between gap-2 pt-4">
                {/* Dashed white-on-tint / hairline guide line + blue pill tag */}
                <div
                  className="pointer-events-none absolute left-0 right-0 flex items-center transition-[bottom] duration-700"
                  style={{
                    bottom: `${barTab.guidePct}%`,
                    transitionTimingFunction: 'var(--ease-sky)',
                  }}
                >
                  <span className="bg-[#2b8bf2] text-[#ffffff] text-[11px] font-medium px-2 py-[2px] rounded-full leading-tight shadow-sm whitespace-nowrap z-10">
                    {barTab.chartTag}
                  </span>
                  <span className="flex-1 border-t border-dashed border-[#cfd5df] ml-1.5" />
                </div>

                {barTab.bars.map((val, idx) => {
                  const isActive = idx === barTab.highlightDay;
                  return (
                    <div key={weekdays[idx]} className="flex-1 h-full flex items-end justify-center">
                      <div
                        className={`relative w-full max-w-[18px] rounded-[4px] transition-[height,background-color] duration-[900ms] ${
                          isActive ? 'bg-[#2b8bf2]' : 'bg-[#eceef2]'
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
                            <span className="w-[8px] h-[1.5px] bg-[#ffffff] rounded-full" />
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] text-[#7b7f8a]">
                {weekdays.map((day, idx) => (
                  <span
                    key={day}
                    className={`flex-1 text-center ${
                      idx === barTab.highlightDay ? 'font-semibold text-[#14161c]' : ''
                    }`}
                  >
                    {day}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Left text & interactive tabs column */}
        <div className="flex flex-col justify-between gap-10">
          <div>
            {/* Solid blue tab bar (up to 580px, 52px tall, 6px padding) */}
            <div
              data-reveal
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              className="relative w-full max-w-[580px] h-[52px] bg-[#2b8bf2] p-[6px] grid grid-cols-4 mb-[clamp(32px,4vw,52px)]"
              role="tablist"
              aria-label="Mocta feature pillars"
            >
              {/* Sliding white slab behind active tab */}
              <div
                aria-hidden="true"
                className="absolute top-[6px] bottom-[6px] left-[6px] bg-[#ffffff] transition-transform duration-[550ms]"
                style={{
                  width: 'calc((100% - 12px) / 4)',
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
                    className={`relative z-10 h-full text-[14px] font-medium transition-colors duration-300 flex items-center justify-center ${
                      isSelected ? 'text-[#14161c]' : 'text-[#ffffff] hover:text-[#ffffff]/85'
                    }`}
                  >
                    <span>{tab.tabLabel}</span>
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

            {/* Serif heading & body paragraph with blur-drop transition */}
            <div
              data-reveal
              style={{ ['--rd' as string]: '70ms' }}
              className={`tab-swap-transition ${swapping ? 'tab-swap-out' : 'tab-swap-in'}`}
            >
              <h2 className="font-serif-editorial text-[clamp(34px,3.75vw,54px)] leading-[1.02] tracking-[-0.03em] text-[#14161c] max-w-[8.7em] mb-5">
                {currentTab.heading}
              </h2>
              <p className="text-[17.5px] leading-[1.52] text-[#7b7f8a] max-w-[27.5em]">
                {currentTab.paragraph}
              </p>
            </div>
          </div>

          {/* 2x2 feature items pinned to the bottom of the column */}
          <div
            data-reveal
            style={{ ['--rd' as string]: '140ms' }}
            className={`tab-swap-transition grid grid-cols-2 max-[480px]:grid-cols-1 gap-x-8 gap-y-6 pt-4 ${
              swapping ? 'tab-swap-out' : 'tab-swap-in'
            }`}
          >
            {currentTab.features.map((feat) => {
              const IconComp = feat.Icon;
              return (
                <div key={feat.label} className="flex flex-col gap-1.5">
                  <IconComp className="w-[18px] h-[18px] text-[#2b8bf2] stroke-[1.75]" aria-hidden="true" />
                  <span className="text-[16.5px] font-medium text-[#14161c] leading-tight mt-0.5">
                    {feat.label}
                  </span>
                  <span className="text-[14px] text-[#7b7f8a] leading-snug">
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
