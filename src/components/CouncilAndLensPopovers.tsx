import React, { useMemo, useState } from 'react';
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

  if (!open) return null;

  const tabs: { id: typeof activeTab; label: string }[] = [
    { id: "all", label: "All" },
    { id: "western", label: "Western" },
    { id: "indian", label: "Indian" },
    { id: "custom", label: "Custom" },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-3 pt-[max(12px,env(safe-area-inset-top))] pb-[max(12px,env(safe-area-inset-bottom))] sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Select philosophical personas"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[760px] h-[85vh] sm:h-[540px] max-h-[88vh] flex flex-col sm:flex-row overflow-hidden rounded-2xl bg-[#171716] border border-[#2d2d2a] text-[#f7f6f2] shadow-2xl">
        {/* Left Navigation */}
        <aside className="w-full sm:w-52 shrink-0 border-b sm:border-b-0 sm:border-r border-[#2d2d2a] bg-[#141413] p-3 flex flex-col gap-2">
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

          <nav className="flex flex-row sm:flex-col gap-1 overflow-x-auto sm:overflow-visible sm:flex-1 pb-1 sm:pb-0">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`shrink-0 sm:w-full px-2.5 py-1.5 sm:py-2 rounded-lg text-[13px] text-left whitespace-nowrap transition-colors ${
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

        {/* Right Content */}
        <div className="flex-1 min-w-0 flex flex-col">
          <div className="px-6 py-4 flex items-start justify-between gap-3 shrink-0">
            <div>
              <h3 className="text-[16px] font-semibold text-[#f7f6f2]">
                {mode === "council"
                  ? `Council · ${councilAgents.length} selected`
                  : "Select Philosopher"}
              </h3>
              <p className="text-[12.5px] text-[#a3a29a] mt-0.5">
                {mode === "council" ? "Up to 6 active voices." : "1-on-1 interlocutor."}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              {mode === "council" && (
                <>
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
                </>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close persona selector"
                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#a3a29a] hover:text-[#f7f6f2] hover:bg-[#20201e]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto px-6 pb-6" data-lenis-prevent>
            {filtered.length === 0 ? (
              <div className="rounded-xl border border-[#2d2d2a] bg-[#1a1a18] p-6 text-center text-[13px] text-[#a3a29a]">
                No personas found.
              </div>
            ) : (
              <div className="rounded-xl border border-[#2d2d2a] bg-[#1a1a18] divide-y divide-[#2d2d2a]">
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
                      className={`px-4 py-3 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                        isSelected ? "bg-[#2b8bf2]/8" : "hover:bg-[#222220]"
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <PhilosopherAvatar
                          id={p.id}
                          name={p.name}
                          size={32}
                          className="mt-0.5 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[13.5px] font-medium text-[#f7f6f2]">
                              {p.name}
                            </span>
                            <span className="text-[11.5px] text-[#2b8bf2]">
                              {p.methodTag}
                            </span>
                          </div>
                          <p className="text-[12px] text-[#a3a29a] leading-snug mt-0.5 line-clamp-2">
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
                            className="w-7 h-7 rounded-lg text-[#a3a29a] hover:text-[#FFD0B8] inline-flex items-center justify-center"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <span
                          aria-hidden="true"
                          className={`w-5 h-5 rounded-md border inline-flex items-center justify-center transition-colors ${
                            isSelected
                              ? "bg-[#2b8bf2] border-[#2b8bf2] text-[#ffffff]"
                              : "border-[#2d2d2a] bg-[#111110] text-transparent"
                          }`}
                        >
                          <Check className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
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
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Select analytical lens"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-[440px] bg-[#171716] border border-[#2d2d2a] text-[#f7f6f2]">
        <div className="px-4 py-3 border-b border-[#2d2d2a] flex items-center justify-between">
          <h3 className="text-[15px] font-semibold">Philosophical Lens</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lens selector"
            className="w-8 h-8 inline-flex items-center justify-center border border-[#2d2d2a] bg-[#20201e] text-[#a3a29a] hover:text-[#f7f6f2]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="divide-y divide-[#242422]">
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
                className={`w-full px-4 py-3 text-left flex items-start justify-between gap-3 transition-colors ${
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
      </div>
    </div>
  );
};
