import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  FlaskConical,
  HelpCircle,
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
import { LetterbloomEndConvoButton } from './LetterbloomEndConvoButton';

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

  if (convoEnded) {
    return (
      <div className="p-4 sm:p-5 flex flex-col justify-between h-full gap-4 bg-[#171716]">
        <div className="flex flex-col gap-3 flex-1 min-h-0">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#2d2d2a]">
            <div>
              <span className="text-[14.5px] font-semibold text-[#f7f6f2] block">
                Portable Brief
              </span>
              <span className="text-[12px] text-[#a3a29a] tabular">
                {promptWordCount} words · Ready for any AI
              </span>
            </div>
            <button
              type="button"
              onClick={() => setConvoEnded(false)}
              className="text-[13px] text-[#2b8bf2] hover:underline shrink-0 min-h-[34px] px-2"
            >
              Back
            </button>
          </div>

          <div className="grid grid-cols-3 border border-[#2d2d2a] bg-[#111110]">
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
                    ? 'bg-[#20201e] text-[#f7f6f2] border-b-2 border-b-[#2b8bf2]'
                    : 'text-[#a3a29a] hover:text-[#f7f6f2]'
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
            className="w-full flex-1 min-h-[160px] p-3 border border-[#2d2d2a] bg-[#111110] text-[13px] leading-relaxed text-[#f7f6f2] font-mono resize-none overflow-x-auto focus:outline-none focus:border-[#2b8bf2]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onCopyPrompt}
            className="flex-1 min-h-[40px] bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] py-2 px-3 text-[13.5px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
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
            className="min-h-[40px] border border-[#2d2d2a] bg-[#20201e] hover:border-[#f7f6f2]/40 text-[#f7f6f2] py-2 px-3 text-[13.5px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>.MD</span>
          </button>

          <button
            type="button"
            onClick={onNewChat}
            className="min-h-[40px] border border-[#2d2d2a] bg-[#171716] hover:bg-[#20201e] text-[#a3a29a] hover:text-[#f7f6f2] py-2 px-3 text-[13.5px] font-medium transition-colors"
          >
            New
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col justify-between h-full bg-[#171716]">
      {/* Panel Header */}
      <div className="px-4 py-3 border-b border-[#2d2d2a] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[14.5px] font-semibold text-[#f7f6f2] truncate">
            Blindspot Sheet
          </span>
          <span
            className={`text-[11.5px] font-medium px-2 py-0.5 border whitespace-nowrap ${
              snapshot.verdictStatus === 'survived'
                ? 'border-[#2f6e49] bg-[#1a2920] text-[#b4e7c6]'
                : snapshot.classification === 'logical-flaw'
                ? 'border-[#d9603a]/50 bg-[#231915] text-[#f2b39c]'
                : 'border-[#2d2d2a] bg-[#20201e] text-[#2b8bf2]'
            }`}
          >
            {classificationLabel(snapshot.classification)}
          </span>
        </div>

        {onCollapse && (
          <button
            type="button"
            onClick={onCollapse}
            title="Collapse Blindspot Sheet"
            aria-label="Collapse Blindspot Sheet"
            className="w-7 h-7 border border-[#2d2d2a] bg-[#20201e] text-[#a3a29a] hover:text-[#f7f6f2] inline-flex items-center justify-center shrink-0"
          >
            <PanelRightClose className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Expandable Research Sections */}
      <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-[#242422]" data-lenis-prevent>
        {memoryOn && storedPatterns.length > 0 && (
          <div className="px-4 py-3 bg-[#1b1b19] border-l-2 border-l-[#2b8bf2]">
            <div className="flex items-center gap-1.5 text-[12px] text-[#2b8bf2] font-medium mb-0.5">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Recurring Pattern ({storedPatterns[0].occurrences}×)</span>
            </div>
            <p className="text-[13px] text-[#d5d4cc]">{storedPatterns[0].theme}</p>
          </div>
        )}

        {/* 1. Blindspots */}
        <div className="px-4 py-3">
          <button
            type="button"
            onClick={() => toggleSec('blindspots')}
            className="w-full flex items-center justify-between text-left py-0.5"
          >
            <span className="text-[12.5px] font-medium text-[#f7f6f2] inline-flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-[#d9603a]" aria-hidden="true" />
              <span>Blindspot</span>
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-[#a3a29a] transition-transform ${
                openSections.blindspots ? 'rotate-180' : ''
              }`}
            />
          </button>
          {openSections.blindspots && (
            <div className="mt-2 space-y-1">
              <p className="text-[13.5px] font-medium text-[#f7f6f2] leading-snug">
                {snapshot.cognitiveTrap}
              </p>
              <p className="text-[12px] text-[#a3a29a] leading-snug">
                {snapshot.classificationMeaning}
              </p>
            </div>
          )}
        </div>

        {/* 2. Core Assumptions */}
        <div className="px-4 py-3">
          <button
            type="button"
            onClick={() => toggleSec('assumptions')}
            className="w-full flex items-center justify-between text-left py-0.5"
          >
            <span className="text-[12.5px] font-medium text-[#f7f6f2]">
              Core Assumptions ({snapshot.loadBearingAssumptions.length})
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-[#a3a29a] transition-transform ${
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
                      className="flex items-start justify-between gap-2 pl-2.5 border-l border-[#2d2d2a]"
                    >
                      <span className="text-[13px] text-[#d5d4cc] leading-snug">
                        {item}
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleAssumption(item)}
                        title={supported ? 'Mark unverified' : 'Mark supported'}
                        className={`px-1.5 py-0.5 text-[11px] border shrink-0 transition-colors ${
                          supported
                            ? 'border-[#2f6e49] bg-[#1a2920] text-[#b4e7c6]'
                            : 'border-[#2d2d2a] bg-[#20201e] text-[#a3a29a] hover:text-[#f7f6f2]'
                        }`}
                      >
                        {supported ? 'Supported' : 'Unverified'}
                      </button>
                    </div>
                  );
                })
              ) : (
                <p className="text-[12.5px] text-[#a3a29a]">
                  Submit a claim to isolate load-bearing assumptions.
                </p>
              )}
            </div>
          )}
        </div>

        {/* 3. Contradictions */}
        <div className="px-4 py-3">
          <button
            type="button"
            onClick={() => toggleSec('contradictions')}
            className="w-full flex items-center justify-between text-left py-0.5"
          >
            <span className="text-[12.5px] font-medium text-[#f7f6f2]">
              Contradictions ({snapshot.unansweredCounters.length})
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-[#a3a29a] transition-transform ${
                openSections.contradictions ? 'rotate-180' : ''
              }`}
            />
          </button>
          {openSections.contradictions && (
            <div className="mt-2 space-y-2">
              {snapshot.unansweredCounters.length > 0 ? (
                snapshot.unansweredCounters.map((counter, idx) => (
                  <div key={idx} className="space-y-1 pl-2.5 border-l border-[#d9603a]/60">
                    <p className="text-[13px] text-[#d5d4cc] leading-snug">{counter}</p>
                    <button
                      type="button"
                      onClick={() => onInvestigatePrompt(`Address contradiction: ${counter}`)}
                      className="text-[12px] text-[#2b8bf2] hover:underline inline-flex items-center gap-1"
                    >
                      <span>Answer this</span>
                      <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-[12.5px] text-[#a3a29a]">None flagged yet.</p>
              )}
            </div>
          )}
        </div>

        {/* 4. Evidence Gaps */}
        <div className="px-4 py-3">
          <button
            type="button"
            onClick={() => toggleSec('gaps')}
            className="w-full flex items-center justify-between text-left py-0.5"
          >
            <span className="text-[12.5px] font-medium text-[#f7f6f2] inline-flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-[#2b8bf2]" aria-hidden="true" />
              <span>Evidence Gaps ({snapshot.missingEvidence.length})</span>
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-[#a3a29a] transition-transform ${
                openSections.gaps ? 'rotate-180' : ''
              }`}
            />
          </button>
          {openSections.gaps && (
            <div className="mt-2 space-y-2">
              {snapshot.missingEvidence.length > 0 ? (
                snapshot.missingEvidence.map((gap, idx) => (
                  <div key={idx} className="space-y-1 pl-2.5 border-l border-[#2d2d2a]">
                    <p className="text-[13px] text-[#d5d4cc] leading-snug">{gap}</p>
                    <button
                      type="button"
                      onClick={() =>
                        onInvestigatePrompt(`How do I verify this evidence gap: ${gap}`)
                      }
                      className="text-[12px] text-[#2b8bf2] hover:underline inline-flex items-center gap-1"
                    >
                      <span>Investigate</span>
                      <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-[12.5px] text-[#a3a29a]">No open gaps logged.</p>
              )}
            </div>
          )}
        </div>

        {/* 5. Suggested 48h Test */}
        <div className="px-4 py-3">
          <button
            type="button"
            onClick={() => toggleSec('experiment')}
            className="w-full flex items-center justify-between text-left py-0.5"
          >
            <span className="text-[12.5px] font-medium text-[#f7f6f2] inline-flex items-center gap-1.5">
              <FlaskConical className="w-3.5 h-3.5 text-[#a3a29a]" aria-hidden="true" />
              <span>Suggested 48h Test</span>
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-[#a3a29a] transition-transform ${
                openSections.experiment ? 'rotate-180' : ''
              }`}
            />
          </button>
          {openSections.experiment && (
            <p className="mt-2 text-[13px] text-[#d5d4cc] leading-relaxed">
              {snapshot.falsificationTest48h || 'Updates once critique begins.'}
            </p>
          )}
        </div>
      </div>

      {/* Bottom Fixed Letterbloom Export */}
      <div className="p-4 border-t border-[#2d2d2a] bg-[#171716] shrink-0">
        <LetterbloomEndConvoButton
          disabled={turns.length === 0 || loading}
          onClick={onEndConvo}
          label="End Convo"
          sublabel="Export portable brief"
        />
      </div>
    </div>
  );
};
