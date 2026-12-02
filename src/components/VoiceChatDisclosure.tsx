import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { PhilosopherProfile } from '../lib/philosophers';
import { PhilosopherAvatar } from './PhilosopherAvatar';

export interface ThinkingParticipant {
  profile: PhilosopherProfile;
  active: boolean;
  statusLine?: string;
}

interface VoiceChatDisclosureProps {
  participants: ThinkingParticipant[];
  isThinking: boolean;
  modelLabel?: string;
  compact?: boolean;
  defaultOpen?: boolean;
}

const DEFAULT_STATUS_HINTS: Record<string, string> = {
  socrates: 'Isolating hidden contradictions…',
  plato: 'Separating Form from hype…',
  aristotle: 'Checking unit economics & Telos…',
  descartes: 'Stripping unproven claims…',
  nietzsche: 'Attacking herd conformity…',
  stoic: 'Auditing downside & control…',
  vedanta: 'Testing Maya vs grounded truth…',
  buddhism: 'Tracing dependent conditions…',
  charvaka: 'Demanding direct empirical proof…',
};

export const VoiceChatDisclosure: React.FC<VoiceChatDisclosureProps> = ({
  participants,
  isThinking,
  modelLabel,
  compact = false,
  defaultOpen = false,
}) => {
  const [expanded, setExpanded] = useState(defaultOpen);

  if (participants.length === 0) return null;

  const activeCount = participants.filter((p) => p.active).length;

  return (
    <div
      className={`border border-[#262623] bg-[#191917] text-[#f7f6f2] transition-colors duration-200 ${
        compact ? 'rounded-xl px-3.5 py-2.5' : 'rounded-2xl px-4 py-3'
      }`}
    >
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="w-full flex items-center justify-between gap-3 text-left focus:outline-none"
      >
        <div className="flex items-center gap-3 min-w-0">
          {/* Overlapping Avatar Stack with isolated pulsing rings */}
          <div className="flex items-center -space-x-2.5 overflow-visible py-0.5 pl-0.5 shrink-0">
            {participants.slice(0, 7).map((item, idx) => (
              <div
                key={item.profile.id}
                style={{ isolation: 'isolate' }}
                className={`relative rounded-full transition-transform duration-300 ${
                  item.active
                    ? 'z-20 scale-105'
                    : 'z-10 scale-95 opacity-70'
                }`}
              >
                {item.active && isThinking && (
                  <span
                    aria-hidden="true"
                    style={{ animationDelay: `${(idx % 3) * 0.35}s` }}
                    className="mocta-avatar-ring pointer-events-none absolute inset-0 rounded-full border-2 border-[#2b8bf2]"
                  />
                )}
                <PhilosopherAvatar
                  id={item.profile.id}
                  name={item.profile.name}
                  size={compact ? 28 : 34}
                  className={
                    item.active
                      ? 'ring-2 ring-[#2b8bf2] ring-offset-1 ring-offset-[#191917]'
                      : 'ring-2 ring-[#191917]'
                  }
                />
                {item.active && isThinking && (
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#2b8bf2] border border-[#191917] flex items-end justify-center gap-[1.5px] p-[2.5px]"
                  >
                    <span
                      style={{ animationDelay: '0s' }}
                      className="mocta-eq-bar w-[1.5px] h-full bg-[#ffffff] rounded-full"
                    />
                    <span
                      style={{ animationDelay: '0.2s' }}
                      className="mocta-eq-bar w-[1.5px] h-full bg-[#ffffff] rounded-full"
                    />
                    <span
                      style={{ animationDelay: '0.4s' }}
                      className="mocta-eq-bar w-[1.5px] h-full bg-[#ffffff] rounded-full"
                    />
                  </span>
                )}
              </div>
            ))}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[13.5px] font-medium text-[#f7f6f2] truncate">
                {isThinking
                  ? `${activeCount} philosopher${activeCount > 1 ? 's' : ''} deliberating…`
                  : `${activeCount} active philosopher${activeCount > 1 ? 's' : ''}`}
              </span>
              {isThinking && (
                <span className="inline-flex items-end gap-[2px] h-3 shrink-0" aria-hidden="true">
                  <span style={{ animationDelay: '0s' }} className="mocta-eq-bar w-[2px] h-full bg-[#2b8bf2] rounded-full" />
                  <span style={{ animationDelay: '0.18s' }} className="mocta-eq-bar w-[2px] h-full bg-[#2b8bf2] rounded-full" />
                  <span style={{ animationDelay: '0.36s' }} className="mocta-eq-bar w-[2px] h-full bg-[#2b8bf2] rounded-full" />
                </span>
              )}
            </div>
            {modelLabel && (
              <p className="text-[12px] text-[#b8b7ae] truncate">
                {isThinking
                  ? `Testing logic via ${modelLabel}`
                  : participants
                      .filter((p) => p.active)
                      .map((p) => p.profile.name)
                      .join(' · ')}
              </p>
            )}
          </div>
        </div>

        <ChevronDown
          className={`w-4 h-4 text-[#b8b7ae] shrink-0 transition-transform duration-200 ${
            expanded ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {expanded && (
        <div className="mt-3 pt-2.5 border-t border-[#262623] grid grid-cols-1 sm:grid-cols-2 gap-2">
          {participants.map((item, idx) => {
            const hint =
              item.statusLine ||
              DEFAULT_STATUS_HINTS[item.profile.id] ||
              item.profile.methodTag;
            return (
              <div
                key={item.profile.id}
                className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border text-[13px] ${
                  item.active
                    ? 'bg-[#20201e] border-[#2b8bf2]/40 text-[#f7f6f2]'
                    : 'bg-[#141413] border-[#262623] text-[#a3a29a] opacity-75'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <PhilosopherAvatar
                    id={item.profile.id}
                    name={item.profile.name}
                    size={26}
                  />
                  <div className="min-w-0">
                    <p className="font-medium leading-tight truncate">
                      {item.profile.name}
                    </p>
                    <p className="text-[11.5px] text-[#b8b7ae] truncate">
                      {item.active ? hint : 'Standby'}
                    </p>
                  </div>
                </div>
                {item.active && (
                  <span
                    className={`inline-flex items-end gap-[2px] h-3 shrink-0 ${
                      isThinking ? '' : 'opacity-55'
                    }`}
                    aria-hidden="true"
                  >
                    <span
                      style={{ animationDelay: `${idx * 0.12}s` }}
                      className={`w-[2px] rounded-full ${
                        isThinking ? 'h-full mocta-eq-bar bg-[#2b8bf2]' : 'bg-[#2b8bf2]/75 h-[6px]'
                      }`}
                    />
                    <span
                      style={{ animationDelay: `${idx * 0.12 + 0.18}s` }}
                      className={`w-[2px] rounded-full ${
                        isThinking ? 'h-full mocta-eq-bar bg-[#2b8bf2]' : 'bg-[#2b8bf2]/75 h-[10px]'
                      }`}
                    />
                    <span
                      style={{ animationDelay: `${idx * 0.12 + 0.36}s` }}
                      className={`w-[2px] rounded-full ${
                        isThinking ? 'h-full mocta-eq-bar bg-[#2b8bf2]' : 'bg-[#2b8bf2]/75 h-[5px]'
                      }`}
                    />
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
