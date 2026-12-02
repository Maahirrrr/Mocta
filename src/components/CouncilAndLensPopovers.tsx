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
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allPhilosophers;
    return allPhilosophers.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.methodTag.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q)
    );
  }, [allPhilosophers, query]);

  const groups: { title: string; items: PhilosopherProfile[] }[] = useMemo(() => {
    const western = filtered.filter((p) => p.tradition === 'western');
    const indian = filtered.filter((p) => p.tradition === 'indian');
    const custom = filtered.filter((p) => p.tradition === 'custom');
    const res: { title: string; items: PhilosopherProfile[] }[] = [];
    if (western.length) res.push({ title: 'Western', items: western });
    if (indian.length) res.push({ title: 'Indian', items: indian });
    if (custom.length) res.push({ title: 'Custom', items: custom });
    return res;
  }, [filtered]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Select philosophical personas"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-[540px] max-h-[84vh] flex flex-col bg-[#171716] border border-[#2d2d2a] text-[#f7f6f2]">
        <div className="px-4 py-3 border-b border-[#2d2d2a] flex items-center justify-between gap-3 shrink-0">
          <div>
            <h3 className="text-[15px] font-semibold">
              {mode === 'council'
                ? `Council · ${councilAgents.length} selected`
                : 'Select 1-on-1 Philosopher'}
            </h3>
          </div>
          <div className="flex items-center gap-1.5">
            {mode === 'council' && (
              <>
                <button
                  type="button"
                  onClick={onSelectAllCouncil}
                  className="px-2.5 py-1 border border-[#2d2d2a] bg-[#20201e] hover:border-[#f7f6f2]/40 text-[12px] text-[#f7f6f2]"
                >
                  Select all
                </button>
                <button
                  type="button"
                  onClick={onClearCouncil}
                  className="px-2.5 py-1 border border-[#2d2d2a] bg-[#171716] hover:bg-[#20201e] text-[12px] text-[#a3a29a]"
                >
                  Reset
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close persona selector"
              className="w-8 h-8 inline-flex items-center justify-center border border-[#2d2d2a] bg-[#20201e] text-[#a3a29a] hover:text-[#f7f6f2]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="px-4 py-2.5 border-b border-[#2d2d2a] flex items-center gap-2 shrink-0 bg-[#141413]">
          <div className="relative flex-1">
            <Search
              className="w-3.5 h-3.5 text-[#a3a29a] absolute left-2.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Western, Indian, or custom personas…"
              aria-label="Search personas"
              className="w-full h-[36px] bg-[#111110] border border-[#2d2d2a] pl-8 pr-3 text-[13.5px] text-[#f7f6f2] placeholder:text-[#a3a29a] focus:outline-none focus:border-[#2b8bf2]"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenAddCharacter();
            }}
            className="h-[36px] px-3 border border-[#2d2d2a] bg-[#20201e] hover:border-[#2b8bf2] text-[13px] font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 text-[#2b8bf2]" />
            <span>Create custom</span>
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-[#242422]" data-lenis-prevent>
          {groups.map((grp) => (
            <div key={grp.title}>
              <div className="px-4 py-2 bg-[#141413] text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#a3a29a] border-b border-[#242422]">
                {grp.title}
              </div>
              <div className="divide-y divide-[#242422]">
                {grp.items.map((p) => {
                  const isSelected =
                    mode === 'council'
                      ? councilAgents.includes(p.id)
                      : agent === p.id;
                  return (
                    <div
                      key={p.id}
                      className={`px-4 py-2.5 flex items-center justify-between gap-3 transition-colors ${
                        isSelected ? 'bg-[#20201e]' : 'hover:bg-[#1a1a18]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (mode === 'council') {
                            onToggleCouncilAgent(p.id);
                          } else {
                            onSelectSingle(p.id);
                            onClose();
                          }
                        }}
                        className="flex-1 min-w-0 text-left flex items-start gap-3 focus:outline-none"
                      >
                        <PhilosopherAvatar id={p.id} name={p.name} size={32} className="mt-0.5" />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[14px] font-medium text-[#f7f6f2]">
                              {p.name}
                            </span>
                            <span className="text-[12px] text-[#2b8bf2]">{p.methodTag}</span>
                          </div>
                          <p className="text-[12.5px] text-[#a3a29a] leading-snug line-clamp-2 mt-0.5">
                            {p.summary}
                          </p>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {p.tradition === 'custom' && (
                          <button
                            type="button"
                            onClick={() => onDeleteCustom(p.id)}
                            aria-label={`Delete ${p.name}`}
                            className="w-8 h-8 border border-[#2d2d2a] bg-[#171716] text-[#a3a29a] hover:text-[#d9603a] inline-flex items-center justify-center"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            if (mode === 'council') {
                              onToggleCouncilAgent(p.id);
                            } else {
                              onSelectSingle(p.id);
                              onClose();
                            }
                          }}
                          aria-label={isSelected ? `${p.name} active` : `Select ${p.name}`}
                          className={`w-7 h-7 border inline-flex items-center justify-center transition-colors ${
                            isSelected
                              ? 'bg-[#2b8bf2] border-[#2b8bf2] text-[#ffffff]'
                              : 'border-[#2d2d2a] bg-[#111110] text-transparent'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="px-4 py-3 border-t border-[#2d2d2a] bg-[#141413] flex items-center justify-between gap-2 shrink-0">
          <span className="text-[12px] text-[#a3a29a]">
            {mode === 'council' ? 'Up to 6 active voices' : 'Single interlocutor mode'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[36px] px-4 bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] text-[13.5px] font-medium"
          >
            Done
          </button>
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
      className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center sm:p-4"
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
