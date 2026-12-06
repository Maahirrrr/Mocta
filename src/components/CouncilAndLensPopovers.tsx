import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Plus, Search, Trash2, X } from 'lucide-react';
import { LensId } from '../lib/dialectics';
import { PhilosopherId, PhilosopherProfile } from '../lib/philosophers';
import { PhilosopherAvatar } from './PhilosopherAvatar';

export const LENS_OPTIONS: { id: LensId; label: string; desc: string }[] = [
  {
    id: 'first-principles',
    label: 'First-Principles',
    desc: 'Break claims down to fundamental axioms and causal dependencies.',
  },
  {
    id: 'steelman',
    label: 'Steelman',
    desc: 'Build the strongest possible domain-expert counterargument.',
  },
  {
    id: 'behavioral',
    label: 'Behavioral',
    desc: 'Flag systematic bias, sunk-cost traps, and avoidance patterns.',
  },
  {
    id: 'premortem',
    label: 'Pre-mortem',
    desc: 'Imagine it is six months ahead and the idea failed. Work backwards to why.',
  },
  {
    id: 'stoic',
    label: 'Stoic',
    desc: 'Separate internal agency from external noise; audit downside.',
  },
  {
    id: 'vedanta',
    label: 'Vedanta',
    desc: 'Distinguish ego attachment to outcome from grounded duty.',
  },
  {
    id: 'charvaka',
    label: 'Charvaka',
    desc: 'Reject pitch stories; demand direct sensory and cash proof.',
  },
];

interface PersonaPopoverProps {
  open: boolean;
  onClose: () => void;
  mode: 'single' | 'council';
  agent: PhilosopherId;
  councilAgents: PhilosopherId[];
  allPhilosophers: PhilosopherProfile[];
  onSelectSingle: (id: PhilosopherId) => void;
  onToggleCouncilAgent: (id: PhilosopherId) => void;
  onSelectAllCouncil: () => void;
  onClearCouncil: () => void;
  onDeleteCustom: (id: PhilosopherId) => void;
  onOpenAddCharacter: () => void;
  onSwitchMode?: (mode: 'single' | 'council') => void;
}

export const PersonaPopover: React.FC<PersonaPopoverProps> = ({
  open,
  onClose,
  mode,
  agent,
  councilAgents,
  allPhilosophers,
  onSelectSingle,
  onToggleCouncilAgent,
  onSelectAllCouncil,
  onClearCouncil,
  onDeleteCustom,
  onOpenAddCharacter,
  onSwitchMode,
}) => {
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"all" | "western" | "indian" | "custom">("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allPhilosophers.filter((p) => {
      const matchesTab = activeTab === "all" || p.tradition === activeTab;
      if (!matchesTab) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.methodTag.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q)
      );
    });
  }, [allPhilosophers, query, activeTab]);

  const tabs: { id: typeof activeTab; label: string }[] = [
    { id: "all", label: "All" },
    { id: "western", label: "Western" },
    { id: "indian", label: "Indian" },
    { id: "custom", label: "Custom" },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 pt-[max(12px,env(safe-area-inset-top))]"
          role="dialog"
          aria-modal="true"
          aria-label="Select philosophical personas"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ y: 40, opacity: 0, scale: 0.985 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 36, opacity: 0, scale: 0.985 }}
            transition={{ type: "spring", stiffness: 420, damping: 36 }}
            className="w-full sm:max-w-[760px] h-[88dvh] sm:h-[540px] max-h-[92dvh] flex flex-col sm:flex-row overflow-hidden rounded-t-3xl sm:rounded-2xl bg-[#171716] border-t sm:border border-[#2d2d2a] text-[#f7f6f2] shadow-2xl pb-[env(safe-area-inset-bottom)] sm:pb-0"
          >
            {/* Mobile Drag Handle */}
            <div className="sm:hidden flex justify-center pt-2.5 pb-1 bg-[#141413] shrink-0">
              <div className="w-10 h-1 rounded-full bg-[#383834]" aria-hidden="true" />
            </div>

            {/* Desktop Left Navigation */}
            <aside className="hidden sm:flex sm:w-52 shrink-0 border-r border-[#2d2d2a] bg-[#141413] p-3 flex-col gap-2">
              <div className="relative">
                <Search
                  className="w-3.5 h-3.5 text-[#a3a29a] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search personas"
                  className="w-full h-8 pl-8 pr-2.5 rounded-lg bg-[#1d1d1b] border border-[#2d2d2a] text-[12.5px] text-[#f7f6f2] placeholder:text-[#a3a29a]/70 focus:outline-none focus:border-[#2b8bf2]"
                />
              </div>

              <div className="text-[11px] font-medium text-[#a3a29a] px-2 pt-1">Traditions</div>

              <nav className="flex flex-col gap-1 flex-1">
                {tabs.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full px-2.5 py-2 rounded-lg text-[13px] text-left whitespace-nowrap transition-colors ${
                        isActive
                          ? "bg-[#262624] text-[#f7f6f2] font-medium"
                          : "text-[#a3a29a] hover:text-[#f7f6f2] hover:bg-[#1e1e1c]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </nav>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAddCharacter();
                }}
                className="w-full h-9 px-2.5 rounded-lg border border-[#2d2d2a] bg-[#1a1a18] hover:bg-[#242422] text-[12.5px] font-medium text-[#f7f6f2] inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Plus className="w-3.5 h-3.5 text-[#2b8bf2]" />
                <span>Create custom</span>
              </button>
            </aside>

            {/* Main Content */}
            <div className="flex-1 min-w-0 min-h-0 flex flex-col">
              {/* Header */}
              <div className="px-4 sm:px-6 pt-2 pb-2.5 sm:py-4 flex items-center justify-between gap-2 shrink-0 bg-[#141413] sm:bg-transparent">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-[16px] font-semibold text-[#f7f6f2] truncate">
                      {mode === "council"
                        ? `Council (${councilAgents.length}/6)`
                        : "Select Philosopher"}
                    </h3>
                  </div>
                  <p className="text-[12px] sm:text-[12.5px] text-[#a3a29a] mt-0.5 truncate">
                    {mode === "council"
                      ? "Multi-voice debate panel"
                      : "Single-voice critique"}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {onSwitchMode && (
                    <div className="inline-flex items-center rounded-xl bg-[#1a1a18] border border-[#2d2d2a] p-0.5 text-[11.5px]">
                      {(["single", "council"] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => onSwitchMode(m)}
                          className={`px-2 py-1 rounded-lg transition-colors ${
                            mode === m
                              ? "bg-[#2b8bf2] text-white font-medium"
                              : "text-[#a3a29a] hover:text-[#f7f6f2]"
                          }`}
                        >
                          {m === "single" ? "1-on-1" : "Council"}
                        </button>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAddCharacter();
                    }}
                    className="sm:hidden h-9 px-2.5 rounded-xl border border-[#2d2d2a] bg-[#1d1d1b] hover:bg-[#242422] text-[12px] font-medium text-[#f7f6f2] inline-flex items-center gap-1 transition-colors active:scale-95"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#2b8bf2]" />
                    <span>New</span>
                  </button>

                  {mode === "council" && (
                    <div className="hidden sm:flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={onSelectAllCouncil}
                        className="h-8 px-2.5 rounded-lg border border-[#2d2d2a] bg-[#1a1a18] hover:bg-[#242422] text-[12px] text-[#f7f6f2] transition-colors"
                      >
                        Select all
                      </button>
                      <button
                        type="button"
                        onClick={onClearCouncil}
                        className="h-8 px-2.5 rounded-lg border border-[#2d2d2a] bg-[#1a1a18] hover:bg-[#242422] text-[12px] text-[#a3a29a] hover:text-[#f7f6f2] transition-colors"
                      >
                        Reset
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close persona selector"
                    className="w-9 h-9 sm:w-8 sm:h-8 rounded-xl sm:rounded-lg inline-flex items-center justify-center text-[#a3a29a] hover:text-[#f7f6f2] hover:bg-[#20201e] transition-colors active:scale-95"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Mobile Compact Search + Tradition Tabs + Council Quick Controls */}
              <div className="sm:hidden px-4 pb-3 space-y-2.5 border-b border-[#2d2d2a] bg-[#141413] shrink-0">
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Search
                      className="w-3.5 h-3.5 text-[#a3a29a] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search voices or methods…"
                      className="w-full h-9 pl-8 pr-3 rounded-xl bg-[#1d1d1b] border border-[#2d2d2a] text-[13px] text-[#f7f6f2] placeholder:text-[#a3a29a]/70 focus:outline-none focus:border-[#2b8bf2]"
                    />
                  </div>
                  {mode === "council" && (
                    <>
                      <button
                        type="button"
                        onClick={onSelectAllCouncil}
                        className="h-9 px-2.5 rounded-xl border border-[#2d2d2a] bg-[#1d1d1b] text-[12px] font-medium text-[#f7f6f2] active:scale-95 shrink-0"
                      >
                        All
                      </button>
                      <button
                        type="button"
                        onClick={onClearCouncil}
                        className="h-9 px-2.5 rounded-xl border border-[#2d2d2a] bg-[#1d1d1b] text-[12px] text-[#a3a29a] active:scale-95 shrink-0"
                      >
                        Reset
                      </button>
                    </>
                  )}
                </div>

                <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#1a1a18] border border-[#2d2d2a]">
                  {tabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`relative py-1.5 rounded-lg text-[12.5px] text-center transition-colors ${
                          isActive
                            ? "text-[#f7f6f2] font-medium"
                            : "text-[#a3a29a] hover:text-[#f7f6f2]"
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="persona-mobile-tab-bg"
                            transition={{ type: "spring", stiffness: 420, damping: 34 }}
                            className="absolute inset-0 rounded-lg bg-[#262624]"
                            aria-hidden="true"
                          />
                        )}
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Scrollable Philosopher List */}
              <div className="flex-1 min-h-0 overflow-y-auto px-4 py-3 sm:px-6 sm:pt-0 sm:pb-6" data-lenis-prevent>
                {filtered.length === 0 ? (
                  <div className="rounded-2xl sm:rounded-xl border border-[#2d2d2a] bg-[#1a1a18] p-6 text-center text-[13px] text-[#a3a29a]">
                    No personas found.
                  </div>
                ) : (
                  <div className="rounded-2xl sm:rounded-xl border border-[#2d2d2a] bg-[#1a1a18] divide-y divide-[#2d2d2a]">
                    {filtered.map((p) => {
                      const isSelected =
                        mode === "council" ? councilAgents.includes(p.id) : agent === p.id;
                      return (
                        <div
                          key={p.id}
                          onClick={() => {
                            if (mode === "council") {
                              onToggleCouncilAgent(p.id);
                            } else {
                              onSelectSingle(p.id);
                              onClose();
                            }
                          }}
                          className={`px-3.5 sm:px-4 py-3 flex items-center justify-between gap-3 cursor-pointer transition-colors active:bg-[#242422] ${
                            isSelected
                              ? "bg-[#2b8bf2]/10 border-l-2 border-l-[#2b8bf2]"
                              : "hover:bg-[#222220]"
                          }`}
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <PhilosopherAvatar
                              id={p.id}
                              name={p.name}
                              size={36}
                              className="mt-0.5 shrink-0"
                            />
                            <div className="min-w-0">
                              <span className="block text-[14px] font-medium text-[#f7f6f2] leading-snug truncate">
                                {p.name}
                              </span>
                              <span className="block text-[11.5px] text-[#2b8bf2] truncate mt-0.5">
                                {p.methodTag}
                              </span>
                              <p className="text-[12px] text-[#a3a29a] leading-snug mt-1 line-clamp-2">
                                {p.summary}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {p.tradition === "custom" && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onDeleteCustom(p.id);
                                }}
                                aria-label={`Delete ${p.name}`}
                                className="w-8 h-8 rounded-lg text-[#a3a29a] hover:text-[#FFD0B8] inline-flex items-center justify-center"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {mode === "council" ? (
                              <span
                                aria-hidden="true"
                                className={`w-5 h-5 rounded-md border inline-flex items-center justify-center transition-colors ${
                                  isSelected
                                    ? "bg-[#2b8bf2] border-[#2b8bf2] text-[#ffffff]"
                                    : "border-[#383834] bg-[#111110] text-transparent"
                                }`}
                              >
                                <Check className="w-3 h-3" />
                              </span>
                            ) : (
                              isSelected && (
                                <span
                                  aria-label="Selected"
                                  className="w-5 h-5 rounded-full bg-[#2b8bf2] text-[#ffffff] inline-flex items-center justify-center"
                                >
                                  <Check className="w-3 h-3" />
                                </span>
                              )
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface LensPopoverProps {
  open: boolean;
  onClose: () => void;
  activeLens: LensId;
  onSelectLens: (lens: LensId) => void;
}

export const LensPopover: React.FC<LensPopoverProps> = ({
  open,
  onClose,
  activeLens,
  onSelectLens,
}) => {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Select analytical lens"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 36, opacity: 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 36 }}
            className="w-full sm:max-w-[440px] rounded-t-3xl sm:rounded-2xl overflow-hidden bg-[#171716] border-t sm:border border-[#2d2d2a] text-[#f7f6f2] shadow-2xl"
          >
            <div className="sm:hidden flex justify-center pt-2.5 pb-1">
              <div className="w-10 h-1 rounded-full bg-[#383834]" aria-hidden="true" />
            </div>
            <div className="px-4 py-3 border-b border-[#2d2d2a] flex items-center justify-between">
              <h3 className="text-[15.5px] font-semibold">Philosophical Lens</h3>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close lens selector"
                className="w-9 h-9 sm:w-8 sm:h-8 rounded-xl sm:rounded-lg inline-flex items-center justify-center border border-[#2d2d2a] bg-[#20201e] text-[#a3a29a] hover:text-[#f7f6f2]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="divide-y divide-[#242422] max-h-[65dvh] overflow-y-auto" data-lenis-prevent>
              {LENS_OPTIONS.map((item) => {
                const active = activeLens === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectLens(item.id);
                      onClose();
                    }}
                    className={`w-full px-4 py-3.5 text-left flex items-start justify-between gap-3 transition-colors active:bg-[#242422] ${
                      active
                        ? 'bg-[#20201e] border-l-2 border-l-[#2b8bf2]'
                        : 'hover:bg-[#1b1b19]'
                    }`}
                  >
                    <div>
                      <p className="text-[14px] font-medium text-[#f7f6f2]">{item.label}</p>
                      <p className="text-[12.5px] text-[#a3a29a] mt-0.5 leading-snug">
                        {item.desc}
                      </p>
                    </div>
                    {active && <Check className="w-4 h-4 text-[#2b8bf2] shrink-0 mt-0.5" />}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
