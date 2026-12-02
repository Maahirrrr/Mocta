import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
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
  socrates: 'Exposing contradictions…',
  plato: 'Testing Form vs shadow…',
  aristotle: 'Checking economics & Telos…',
  descartes: 'Isolating bedrock proof…',
  nietzsche: 'Testing creator vs herd…',
  stoic: 'Auditing downside…',
  vedanta: 'Separating Maya vs truth…',
  buddhism: 'Tracing dependencies…',
  charvaka: 'Demanding direct proof…',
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

  const activeList = participants.filter((p) => p.active);

  return (
    <div
      className={`rounded-lg border border-[#2d2d2a] bg-[#1a1a18] text-[#f7f6f2] ${
        compact ? 'px-3 py-2' : 'px-3.5 py-2.5'
      }`}
    >
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="w-full flex items-center justify-between gap-3 text-left focus:outline-none"
      >
        <div className="flex items-center gap-3 min-w-0">
          {/* Overlapping Avatar Stack with isolated sonar pulse rings */}
          <div className="flex items-center -space-x-2 overflow-visible py-0.5 pl-0.5 shrink-0">
            {participants.slice(0, 7).map((item, idx) => (
              <div
                key={item.profile.id}
                style={{ isolation: 'isolate' }}
                className={`relative rounded-full transition-transform duration-300 ${
                  item.active ? 'z-20 scale-105' : 'z-10 scale-95 opacity-65'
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
                  size={compact ? 26 : 32}
                  className={
                    item.active
                      ? 'ring-2 ring-[#2b8bf2] ring-offset-1 ring-offset-[#1a1a18]'
                      : 'ring-2 ring-[#1a1a18]'
                  }
                />
                {item.active && isThinking && (
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#2b8bf2] border border-[#1a1a18] flex items-end justify-center gap-[1px] p-[2px]"
                  >
                    <span style={{ animationDelay: '0s' }} className="mocta-eq-bar w-[1.5px] h-full bg-[#ffffff]" />
                    <span style={{ animationDelay: '0.2s' }} className="mocta-eq-bar w-[1.5px] h-full bg-[#ffffff]" />
                    <span style={{ animationDelay: '0.4s' }} className="mocta-eq-bar w-[1.5px] h-full bg-[#ffffff]" />
                  </span>
                )}
              </div>
            ))}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[13.5px] font-medium text-[#f7f6f2] truncate">
                {isThinking
                  ? `${activeList.length} deliberating…`
                  : activeList.map((p) => p.profile.name).join(' · ')}
              </span>
              {isThinking && (
                <span className="inline-flex items-end gap-[2px] h-3 shrink-0" aria-hidden="true">
                  <span style={{ animationDelay: '0s' }} className="mocta-eq-bar w-[2px] h-full bg-[#2b8bf2]" />
                  <span style={{ animationDelay: '0.18s' }} className="mocta-eq-bar w-[2px] h-full bg-[#2b8bf2]" />
                  <span style={{ animationDelay: '0.36s' }} className="mocta-eq-bar w-[2px] h-full bg-[#2b8bf2]" />
                </span>
              )}
            </div>
            {modelLabel && isThinking && (
              <p className="text-[12px] text-[#a3a29a] truncate">{modelLabel}</p>
            )}
          </div>
        </div>

        <ChevronDown
          className={`w-4 h-4 text-[#a3a29a] shrink-0 transition-transform duration-200 ${
            expanded ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-2.5 pt-2.5 border-t border-[#2d2d2a] grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {participants.map((item, idx) => {
                const hint =
                  item.statusLine ||
                  DEFAULT_STATUS_HINTS[item.profile.id] ||
                  item.profile.methodTag;
                return (
                  <div
                    key={item.profile.id}
                    className={`rounded-lg flex items-center justify-between gap-2 px-2.5 py-2 text-[13px] transition-colors ${
                      item.active
                        ? 'bg-[#222220] text-[#f7f6f2]'
                        : 'bg-transparent text-[#a3a29a] opacity-65'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <PhilosopherAvatar
                        id={item.profile.id}
                        name={item.profile.name}
                        size={24}
                      />
                      <div className="min-w-0">
                        <p className="font-medium leading-tight truncate">{item.profile.name}</p>
                        <p className="text-[11.5px] text-[#a3a29a] truncate">
                          {item.active ? hint : 'Standby'}
                        </p>
                      </div>
                    </div>
                    {item.active && (
                      <span className="inline-flex items-end gap-[2px] h-3 shrink-0" aria-hidden="true">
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
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
