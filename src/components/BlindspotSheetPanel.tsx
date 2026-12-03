import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  PanelRightClose,
  ShieldCheck,
} from 'lucide-react';
import {
  ChatTurn,
  classificationLabel,
  CritiqueSnapshot,
  MemoryPattern,
  PromptStyle,
} from '../lib/dialectics';
import { SKY_ASSETS } from '../lib/assets';

interface BlindspotSheetPanelProps {
  convoEnded: boolean;
  setConvoEnded: (val: boolean) => void;
  snapshot: CritiqueSnapshot;
  verifiedAssumptions: Record<string, boolean>;
  onToggleAssumption: (item: string) => void;
  onInvestigatePrompt: (prompt: string) => void;
  turns: ChatTurn[];
  loading: boolean;
  memoryOn: boolean;
  storedPatterns: MemoryPattern[];
  promptStyle: PromptStyle;
  setPromptStyle: (style: PromptStyle) => void;
  compiledPrompt: string;
  promptWordCount: number;
  copied: boolean;
  onEndConvo: () => void;
  onCopyPrompt: () => void;
  onDownloadBrief: () => void;
  onNewChat: () => void;
  onCollapse?: () => void;
}

export const BlindspotSheetPanel: React.FC<BlindspotSheetPanelProps> = ({
  convoEnded,
  setConvoEnded,
  snapshot,
  verifiedAssumptions,
  onToggleAssumption,
  onInvestigatePrompt,
  turns,
  loading,
  memoryOn,
  storedPatterns,
  promptStyle,
  setPromptStyle,
  compiledPrompt,
  promptWordCount,
  copied,
  onEndConvo,
  onCopyPrompt,
  onDownloadBrief,
  onNewChat,
  onCollapse,
}) => {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    assumptions: true,
    blindspots: true,
    contradictions: true,
    gaps: true,
    experiment: true,
  });

  const toggleSec = (key: string) =>
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));

  const userTurnCount = turns.filter((t) => t.role === 'user').length;

  if (convoEnded) {
    return (
      <div className="p-4 sm:p-5 flex flex-col justify-between h-full gap-4 bg-[var(--bg)]">
        <div className="flex flex-col gap-3 flex-1 min-h-0">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
            <div>
              <span className="font-serif-editorial text-[20px] leading-none text-[var(--text)] block">
                Portable Brief
              </span>
              <span className="text-[12px] text-[var(--text-muted)] tabular mt-1 block">
                {promptWordCount} words · Ready for any AI
              </span>
            </div>
            <button
              type="button"
              onClick={() => setConvoEnded(false)}
              className="text-[13px] text-[var(--accent)] hover:underline shrink-0 min-h-[34px] px-2"
            >
              Back
            </button>
          </div>

          <div className="grid grid-cols-3 border border-[var(--border)] bg-[var(--surface-deep)]">
            {(
              [
                { id: 'execution', label: 'Execution' },
                { id: 'strategy', label: 'Strategy' },
                { id: 'adversarial', label: 'Critique' },
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setPromptStyle(s.id)}
                className={`min-h-[34px] py-1 px-2 text-[12.5px] font-medium whitespace-nowrap transition-colors ${
                  promptStyle === s.id
                    ? 'bg-[var(--accent)] text-[#ffffff]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <textarea
            id="mocta-portable-prompt"
            readOnly
            data-lenis-prevent
            value={compiledPrompt}
            aria-label="Generated portable intelligence handoff brief"
            className="arena-scroll w-full flex-1 min-h-[160px] p-3 border border-[var(--border)] bg-[var(--surface-deep)] text-[13px] leading-relaxed text-[var(--text)] font-mono resize-none overflow-x-auto focus:outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onCopyPrompt}
            className="flex-1 min-h-[40px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#ffffff] py-2 px-3 text-[13.5px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Copy Brief</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onDownloadBrief}
            className="min-h-[40px] border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)] text-[var(--text)] py-2 px-3 text-[13.5px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>.MD</span>
          </button>

          <button
            type="button"
            onClick={onNewChat}
            className="min-h-[40px] border border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)] py-2 px-3 text-[13.5px] font-medium transition-colors"
          >
            New
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col justify-between h-full bg-[var(--bg)]">
      {/* Panel Header */}
      <div className="px-4 py-3 border-b border-[var(--border)] flex items-center justify-between gap-2 shrink-0">
        <span className="font-serif-editorial text-[20px] leading-none text-[var(--text)] truncate">
          Blindspot Sheet
        </span>

        {onCollapse && (
          <>
            <button
              type="button"
              onClick={onCollapse}
              aria-label="Back to chat"
              className="xl:hidden h-9 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] text-[13px] font-medium inline-flex items-center gap-1.5 shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#2b8bf2]" />
              <span>Chat</span>
            </button>
            <button
              type="button"
              onClick={onCollapse}
              title="Collapse Blindspot Sheet"
              aria-label="Collapse Blindspot Sheet"
              className="hidden xl:inline-flex w-7 h-7 border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)] items-center justify-center shrink-0"
            >
              <PanelRightClose className="w-3.5 h-3.5" />
            </button>
          </>
        )}
      </div>

      {/* Scrollable Telemetry + Hairline Sections */}
      <div className="arena-scroll flex-1 min-h-0 overflow-y-auto divide-y divide-[var(--border)]" data-lenis-prevent>
        {/* 2x2 Active Session Telemetry Grid (matching CapabilitiesSection) */}
        <div className="px-4 py-3.5 bg-[var(--surface)] grid grid-cols-2 gap-x-4 gap-y-3">
          <div>
            <p className="text-[11.5px] text-[var(--text-muted)] mb-0.5">User Turns</p>
            <p className="font-serif-editorial text-[24px] leading-none text-[var(--text)] tabular">
              {userTurnCount}
            </p>
          </div>
          <div>
            <p className="text-[11.5px] text-[var(--text-muted)] mb-0.5">Assumptions</p>
            <p className="font-serif-editorial text-[24px] leading-none text-[var(--text)] tabular">
              {snapshot.loadBearingAssumptions.length}
            </p>
          </div>
          <div>
            <p className="text-[11.5px] text-[var(--text-muted)] mb-0.5">48h Test</p>
            <p className="font-serif-editorial text-[19px] leading-none text-[var(--text)]">
              {snapshot.falsificationTest48h ? 'Generated' : 'Pending'}
            </p>
          </div>
          <div>
            <p className="text-[11.5px] text-[var(--text-muted)] mb-0.5">Verdict</p>
            <p className="font-serif-editorial text-[19px] leading-none text-[var(--accent)]">
              {classificationLabel(snapshot.classification)}
            </p>
          </div>
        </div>

        {memoryOn && storedPatterns.length > 0 && (
          <div className="px-4 py-3 bg-[var(--surface)] border-l-2 border-l-[var(--accent)]">
            <div className="flex items-center gap-1.5 text-[12px] text-[var(--accent)] font-medium mb-0.5">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Recurring Pattern ({storedPatterns[0].occurrences}×)</span>
            </div>
            <p className="text-[13px] text-[var(--text)]">{storedPatterns[0].theme}</p>
          </div>
        )}

        {/* Blindspot */}
        <div className="px-4 py-3">
          <button
            type="button"
            onClick={() => toggleSec('blindspots')}
            className="w-full flex items-center justify-between text-left py-0.5"
          >
            <span className="text-[12px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
              Blindspot
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-[var(--text-muted)] transition-transform ${
                openSections.blindspots ? 'rotate-180' : ''
              }`}
            />
          </button>
          {openSections.blindspots && (
            <div className="mt-2 space-y-1">
              <p className="text-[14px] font-medium text-[var(--text)] leading-snug">
                {snapshot.cognitiveTrap}
              </p>
              <p className="text-[12.5px] text-[var(--text-muted)] leading-snug">
                {snapshot.classificationMeaning}
              </p>
            </div>
          )}
        </div>

        {/* Core Assumptions */}
        <div className="px-4 py-3">
          <button
            type="button"
            onClick={() => toggleSec('assumptions')}
            className="w-full flex items-center justify-between text-left py-0.5"
          >
            <span className="text-[12px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
              Core Assumptions ({snapshot.loadBearingAssumptions.length})
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-[var(--text-muted)] transition-transform ${
                openSections.assumptions ? 'rotate-180' : ''
              }`}
            />
          </button>
          {openSections.assumptions && (
            <div className="mt-2 space-y-2">
              {snapshot.loadBearingAssumptions.length > 0 ? (
                snapshot.loadBearingAssumptions.map((item, i) => {
                  const supported = Boolean(verifiedAssumptions[item]);
                  return (
                    <div
                      key={i}
                      className="flex items-start justify-between gap-2 pl-2.5 border-l border-[var(--border)]"
                    >
                      <span className="text-[13px] text-[var(--text)] leading-snug">
                        {item}
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleAssumption(item)}
                        title={supported ? 'Mark unverified' : 'Mark supported'}
                        className={`px-1.5 py-0.5 text-[11px] border shrink-0 transition-colors ${
                          supported
                            ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--text)]'
                            : 'border-[var(--border)] bg-transparent text-[var(--text-muted)] hover:text-[var(--text)]'
                        }`}
                      >
                        {supported ? 'Supported' : 'Unverified'}
                      </button>
                    </div>
                  );
                })
              ) : (
                <p className="text-[12.5px] text-[var(--text-muted)]">
                  Submit a claim to isolate load-bearing assumptions.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Contradictions */}
        <div className="px-4 py-3">
          <button
            type="button"
            onClick={() => toggleSec('contradictions')}
            className="w-full flex items-center justify-between text-left py-0.5"
          >
            <span className="text-[12px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
              Contradictions ({snapshot.unansweredCounters.length})
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-[var(--text-muted)] transition-transform ${
                openSections.contradictions ? 'rotate-180' : ''
              }`}
            />
          </button>
          {openSections.contradictions && (
            <div className="mt-2 space-y-2">
              {snapshot.unansweredCounters.length > 0 ? (
                snapshot.unansweredCounters.map((counter, idx) => (
                  <div key={idx} className="space-y-1 pl-2.5 border-l border-[var(--border)]">
                    <p className="text-[13px] text-[var(--text)] leading-snug">{counter}</p>
                    <button
                      type="button"
                      onClick={() => onInvestigatePrompt(`Address contradiction: ${counter}`)}
                      className="text-[12px] text-[var(--accent)] hover:underline inline-flex items-center gap-1"
                    >
                      <span>Answer this</span>
                      <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-[12.5px] text-[var(--text-muted)]">None flagged yet.</p>
              )}
            </div>
          )}
        </div>

        {/* Evidence Gaps */}
        <div className="px-4 py-3">
          <button
            type="button"
            onClick={() => toggleSec('gaps')}
            className="w-full flex items-center justify-between text-left py-0.5"
          >
            <span className="text-[12px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
              Evidence Gaps ({snapshot.missingEvidence.length})
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-[var(--text-muted)] transition-transform ${
                openSections.gaps ? 'rotate-180' : ''
              }`}
            />
          </button>
          {openSections.gaps && (
            <div className="mt-2 space-y-2">
              {snapshot.missingEvidence.length > 0 ? (
                snapshot.missingEvidence.map((gap, idx) => (
                  <div key={idx} className="space-y-1 pl-2.5 border-l border-[var(--border)]">
                    <p className="text-[13px] text-[var(--text)] leading-snug">{gap}</p>
                    <button
                      type="button"
                      onClick={() =>
                        onInvestigatePrompt(`How do I verify this evidence gap: ${gap}`)
                      }
                      className="text-[12px] text-[var(--accent)] hover:underline inline-flex items-center gap-1"
                    >
                      <span>Investigate</span>
                      <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-[12.5px] text-[var(--text-muted)]">No open gaps logged.</p>
              )}
            </div>
          )}
        </div>

        {/* Suggested 48h Test — Highlighted Block with Blue Left Border */}
        <div className="px-4 py-3">
          <div className="p-3 bg-[var(--surface)] border-l-2 border-l-[var(--accent)] space-y-1">
            <span className="text-[11.5px] font-medium uppercase tracking-[0.06em] text-[var(--accent)] block">
              Suggested 48h Test
            </span>
            <p className="text-[13px] text-[var(--text)] leading-relaxed">
              {snapshot.falsificationTest48h || 'Updates once critique begins.'}
            </p>
          </div>
        </div>
      </div>

      {/* End Convo Card with Sky/Cloud Collage Artwork + Dark Gradient Overlay */}
      <div className="p-3 border-t border-[var(--border)] bg-[var(--bg)] shrink-0">
        <div
          className="relative overflow-hidden border border-[var(--border)] bg-cover bg-center p-4"
          style={{ backgroundImage: `url("${SKY_ASSETS.skyFull}")` }}
        >
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(17,17,16,0.58) 0%, rgba(17,17,16,0.92) 100%)',
            }}
          />
          <div className="relative z-10 space-y-3">
            <div>
              <span className="font-serif-editorial text-[22px] leading-none text-[var(--text)] block">
                End Convo
              </span>
              <span className="text-[12px] text-[var(--text-muted)] mt-1 block">
                Portable debate brief.
              </span>
            </div>
            <button
              type="button"
              disabled={turns.length === 0 || loading}
              onClick={onEndConvo}
              aria-label="End Convo and export portable brief"
              className="w-full min-h-[40px] px-4 bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-45 text-[#ffffff] text-[13.5px] font-medium inline-flex items-center justify-between transition-colors"
            >
              <span>Export brief</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
