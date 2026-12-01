import React, { useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, CornerDownLeft, FileText, KeyRound, RotateCcw, Send } from 'lucide-react';
import {
  buildInitialSnapshot,
  ChatTurn,
  CritiqueSnapshot,
  evaluateLocalReply,
  generateHandoffPrompt,
  LensId,
  PromptStyle,
  runRemoteCritique,
} from '../lib/dialectics';

const LENSES: { id: LensId; label: string; hint: string }[] = [
  { id: 'first-principles', label: 'First-Principles', hint: 'Strip hidden premises' },
  { id: 'steelman', label: 'Steelman', hint: 'Strongest rival case' },
  { id: 'behavioral', label: 'Behavioral', hint: 'Expose fear vs logic' },
];

const STARTER_PROMPTS = [
  'We should spend 3 months building our AI SaaS before talking to paying customers.',
  'Should I turn down a stable engineering offer to start a design & AI studio now?',
  'Most startup users prefer simple interfaces—so adding more AI features will win the market.',
];

const nowLabel = () =>
  new Date().toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
  });

export const DialecticalEngine: React.FC = () => {
  const [lens, setLens] = useState<LensId>('first-principles');
  const [input, setInput] = useState('');
  const [turns, setTurns] = useState<ChatTurn[]>([
    {
      id: 'seed-user',
      role: 'user',
      text: 'We want to build an AI productivity SaaS for founders—people love clean tools, so if we nail the UI it will grow organically.',
      timestamp: nowLabel(),
    },
    {
      id: 'seed-mocta',
      role: 'mocta',
      lens: 'first-principles',
      text: `[First-Principles Interrogation] Stripping "if we nail the UI it will grow organically" to its load-bearing premise:\n\nClean UI lowers friction once someone arrives—it never creates urgency to arrive in the first place. Look at the unspoken assumption: founders only abandon tools because of ugliness, rather than distribution habits or switching cost.\n\nChallenge: Which 5 founders lost real hours last week over this exact problem—and what messy workaround are they using today?`,
      timestamp: nowLabel(),
    },
  ]);

  const [snapshot, setSnapshot] = useState<CritiqueSnapshot>(() =>
    buildInitialSnapshot(
      'We want to build an AI productivity SaaS for founders—people love clean tools, so if we nail the UI it will grow organically.'
    )
  );

  const [loading, setLoading] = useState(false);
  const [convoEnded, setConvoEnded] = useState(false);
  const [promptStyle, setPromptStyle] = useState<PromptStyle>('execution');
  const [copied, setCopied] = useState(false);
  const [apiKeyOpen, setApiKeyOpen] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [apiError, setApiError] = useState('');

  const chatScrollRef = useRef<HTMLDivElement>(null);

  const compiledPrompt = useMemo(
    () => generateHandoffPrompt(turns, snapshot, promptStyle),
    [turns, snapshot, promptStyle]
  );

  const promptWordCount = useMemo(
    () => compiledPrompt.trim().split(/\s+/).filter(Boolean).length,
    [compiledPrompt]
  );

  const scrollChatBottom = () => {
    window.setTimeout(() => {
      if (chatScrollRef.current) {
        chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
      }
    }, 30);
  };

  const submitThesisOrReply = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || loading) return;

    setApiError('');
    setConvoEnded(false);

    const userTurn: ChatTurn = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
      timestamp: nowLabel(),
    };

    const nextTurns = [...turns, userTurn];
    setTurns(nextTurns);
    if (!overrideText) setInput('');
    scrollChatBottom();

    if (apiKey.trim()) {
      setLoading(true);
      try {
        const res = await runRemoteCritique(apiKey, nextTurns.slice(0, -1), text, lens);
        setTurns([
          ...nextTurns,
          {
            id: `m-${Date.now()}`,
            role: 'mocta',
            lens,
            text: res.reply,
            timestamp: nowLabel(),
          },
        ]);
        setSnapshot(res.snapshot);
      } catch (err) {
        setApiError(
          err instanceof Error
            ? `${err.message} — switched cleanly to local dialectical pass.`
            : 'Remote call failed — switched to local dialectical pass.'
        );
        const fallback = evaluateLocalReply(nextTurns.slice(0, -1), text, lens);
        setTurns([
          ...nextTurns,
          {
            id: `m-${Date.now()}`,
            role: 'mocta',
            lens,
            text: fallback.reply,
            timestamp: nowLabel(),
          },
        ]);
        setSnapshot(fallback.snapshot);
      } finally {
        setLoading(false);
        scrollChatBottom();
      }
    } else {
      const localRes = evaluateLocalReply(nextTurns.slice(0, -1), text, lens);
      setTurns([
        ...nextTurns,
        {
          id: `m-${Date.now()}`,
          role: 'mocta',
          lens,
          text: localRes.reply,
          timestamp: nowLabel(),
        },
      ]);
      setSnapshot(localRes.snapshot);
      scrollChatBottom();
    }
  };

  const startFreshThesis = (starter?: string) => {
    setTurns([]);
    setConvoEnded(false);
    setCopied(false);
    setApiError('');
    if (starter) {
      const seedUser: ChatTurn = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: starter,
        timestamp: nowLabel(),
      };
      const localRes = evaluateLocalReply([], starter, lens);
      setTurns([
        seedUser,
        {
          id: `m-${Date.now() + 1}`,
          role: 'mocta',
          lens,
          text: localRes.reply,
          timestamp: nowLabel(),
        },
      ]);
      setSnapshot(localRes.snapshot);
    } else {
      setInput('');
    }
  };

  const handleEndConvo = () => {
    setConvoEnded(true);
    setCopied(false);
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(compiledPrompt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Fallback selection copy
      const el = document.getElementById('mocta-portable-prompt') as HTMLTextAreaElement | null;
      if (el) {
        el.select();
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2400);
      }
    }
  };

  return (
    <section
      id="engine"
      aria-labelledby="engine-heading"
      className="w-full py-[clamp(56px,7vw,96px)] bg-[#ffffff] text-[#14161c] border-t border-[#e6e7ea]"
    >
      <div className="sheet-pad">
        {/* Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-10">
          <div className="lg:col-span-7">
            <h2
              id="engine-heading"
              data-reveal
              className="font-serif-editorial text-[clamp(34px,3.75vw,54px)] leading-[1.02] tracking-[-0.03em] text-[#14161c]"
            >
              Stress-test a belief
            </h2>
          </div>
          <div className="lg:col-span-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-[16px] text-[#7b7f8a] leading-relaxed">
              Debate Mocta live, then click <strong className="font-medium text-[#14161c]">End Convo</strong> to export a full prompt for your next AI.
            </p>
            <button
              type="button"
              onClick={() => setApiKeyOpen((v) => !v)}
              className="self-start sm:self-auto shrink-0 border border-[#e6e7ea] px-3 py-1.5 text-[13px] font-medium text-[#7b7f8a] hover:text-[#14161c] hover:bg-[#f6f7f9] inline-flex items-center gap-1.5 transition-colors"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#2b8bf2]" aria-hidden="true" />
              <span>{apiKey.trim() ? 'Live API active' : 'BYO Key (Optional)'}</span>
            </button>
          </div>
        </div>

        {apiKeyOpen && (
          <div data-ui className="mb-6 border border-[#e6e7ea] bg-[#fafbfc] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-[13.5px] text-[#7b7f8a]">
              Runs locally in-browser by default. Optional: paste an OpenAI API key (stored only in page memory) for custom LLM interrogation.
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-... (optional)"
                aria-label="Optional OpenAI API key"
                className="border border-[#e6e7ea] bg-[#ffffff] px-3 py-1.5 text-[13.5px] text-[#14161c] w-[220px] focus:outline-none focus:border-[#2b8bf2]"
              />
              <button
                type="button"
                onClick={() => setApiKeyOpen(false)}
                className="bg-[#14161c] text-[#ffffff] px-3.5 py-1.5 text-[13px] font-medium"
              >
                Done
              </button>
            </div>
          </div>
        )}

        {/* Interactive Two-Column Instrument */}
        <div data-ui className="grid grid-cols-1 lg:grid-cols-12 border border-[#e6e7ea] bg-[#ffffff]">
          {/* Left 7 Cols: Dialectical Chatbox + Controls */}
          <div className="lg:col-span-7 flex flex-col border-b lg:border-b-0 lg:border-r border-[#e6e7ea]">
            {/* Top Bar: Lens Switcher & Prominent End Convo Action */}
            <div className="p-4 border-b border-[#e6e7ea] bg-[#fafbfc] flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {LENSES.map((item) => {
                  const active = lens === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setLens(item.id)}
                      className={`px-3 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                        active
                          ? 'bg-[#2b8bf2] text-[#ffffff]'
                          : 'bg-[#ffffff] border border-[#e6e7ea] text-[#7b7f8a] hover:text-[#14161c]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => startFreshThesis()}
                  title="Start a fresh thesis"
                  className="border border-[#e6e7ea] bg-[#ffffff] hover:bg-[#f4f5f7] text-[#7b7f8a] hover:text-[#14161c] px-3 py-1.5 text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
                <button
                  type="button"
                  onClick={handleEndConvo}
                  disabled={turns.length === 0}
                  className="bg-[#14161c] hover:bg-[#2b8bf2] disabled:opacity-40 text-[#ffffff] px-4 py-1.5 text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors duration-200"
                >
                  <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>End Convo</span>
                </button>
              </div>
            </div>

            {/* Starter dilemmas row */}
            <div className="px-4 py-2.5 border-b border-[#e6e7ea] flex items-center gap-2 overflow-x-auto bg-[#ffffff]">
              <span className="text-[12px] text-[#7b7f8a] shrink-0">Try:</span>
              {STARTER_PROMPTS.map((sample, i) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => startFreshThesis(sample)}
                  className="shrink-0 text-[12.5px] px-2.5 py-1 border border-[#e6e7ea] bg-[#fafbfc] hover:border-[#2b8bf2] hover:text-[#2b8bf2] text-[#14161c] transition-colors truncate max-w-[230px]"
                >
                  {i === 0 ? 'SaaS before users?' : i === 1 ? 'Quit job to build?' : 'UI-only growth?'}
                </button>
              ))}
            </div>

            {/* Chat Message Thread */}
            <div
              ref={chatScrollRef}
              className="flex-1 min-h-[340px] max-h-[430px] overflow-y-auto p-5 flex flex-col gap-4 bg-[#ffffff]"
            >
              {turns.length === 0 ? (
                <div className="my-auto text-center px-4 py-8">
                  <p className="font-serif-editorial text-[26px] text-[#14161c] mb-2">
                    State a claim you believe is right.
                  </p>
                  <p className="text-[14.5px] text-[#7b7f8a] max-w-[38ch] mx-auto">
                    Mocta will dismantle unspoken assumptions, raise the strongest counter-case, and compile a portable prompt when you click End Convo.
                  </p>
                </div>
              ) : (
                turns.map((turn) => {
                  const isUser = turn.role === 'user';
                  return (
                    <div
                      key={turn.id}
                      className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                    >
                      <span className="text-[11.5px] text-[#7b7f8a] mb-1">
                        {isUser ? 'You' : `Mocta · ${turn.lens || 'critic'}`} · {turn.timestamp}
                      </span>
                      <div
                        className={`max-w-[90%] px-4 py-3 text-[14.5px] leading-[1.55] whitespace-pre-line ${
                          isUser
                            ? 'bg-[#2b8bf2] text-[#ffffff]'
                            : 'bg-[#f6f7f9] border border-[#e6e7ea] text-[#14161c]'
                        }`}
                      >
                        {turn.text}
                      </div>
                    </div>
                  );
                })
              )}

              {loading && (
                <div className="text-[13px] text-[#7b7f8a]">
                  Mocta is stress-testing your premise...
                </div>
              )}
              {apiError && (
                <div className="text-[12.5px] text-[#7b7f8a] bg-[#f6f7f9] border border-[#e6e7ea] px-3 py-2">
                  {apiError}
                </div>
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitThesisOrReply();
              }}
              className="p-4 border-t border-[#e6e7ea] bg-[#fafbfc] flex flex-col sm:flex-row gap-2.5"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  turns.length === 0
                    ? 'Enter a startup bet, decision, or belief...'
                    : 'Defend your premise or answer Mocta’s question...'
                }
                aria-label="Enter thesis or response"
                className="flex-1 bg-[#ffffff] border border-[#e6e7ea] px-3.5 py-2.5 text-[14.5px] text-[#14161c] placeholder:text-[#7b7f8a] focus:outline-none focus:border-[#2b8bf2]"
              />
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="submit"
                  disabled={!input.trim() || loading}
                  className={`px-5 py-2.5 text-[14px] font-medium inline-flex items-center gap-2 transition-colors ${
                    input.trim() && !loading
                      ? 'bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff]'
                      : 'bg-[#e6e7ea] text-[#14161c]'
                  }`}
                >
                  <span>{turns.length === 0 ? 'Test Claim' : 'Reply'}</span>
                  {turns.length === 0 ? (
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <CornerDownLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Right 5 Cols: Live Blindspot Sheet OR Generated Detailed AI Handoff Prompt */}
          <div className="lg:col-span-5 flex flex-col bg-[#fafbfc]">
            {!convoEnded ? (
              <div className="p-6 flex flex-col justify-between h-full gap-6">
                <div>
                  <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#e6e7ea] mb-5">
                    <span className="text-[13.5px] font-semibold text-[#14161c]">
                      Live Blindspot Sheet
                    </span>
                    <span className="text-[12.5px] text-[#2b8bf2] font-medium tabular">
                      {turns.filter((t) => t.role === 'user').length} user turn(s)
                    </span>
                  </div>

                  <div className="mb-5">
                    <span className="text-[12.5px] text-[#7b7f8a] block mb-1">
                      Cognitive / Logical Trap Flagged
                    </span>
                    <p className="text-[14.5px] font-medium text-[#14161c] leading-snug">
                      {snapshot.cognitiveTrap}
                    </p>
                  </div>

                  <div className="mb-5">
                    <span className="text-[12.5px] text-[#7b7f8a] block mb-1.5">
                      Load-Bearing Assumptions Exposed
                    </span>
                    <ul className="space-y-2">
                      {snapshot.assumptions.map((item, i) => (
                        <li
                          key={i}
                          className="text-[13.5px] text-[#14161c] leading-snug bg-[#ffffff] border border-[#e6e7ea] p-2.5"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <span className="text-[12.5px] text-[#7b7f8a] block mb-1">
                      48-Hour Falsification Test
                    </span>
                    <p className="text-[13.5px] text-[#14161c] leading-relaxed">
                      {snapshot.falsificationTest}
                    </p>
                  </div>
                </div>

                {/* Clear CTA to trigger End Convo -> Prompt Export */}
                <button
                  type="button"
                  onClick={handleEndConvo}
                  disabled={turns.length === 0}
                  className="w-full bg-[#14161c] hover:bg-[#2b8bf2] disabled:opacity-40 text-[#ffffff] py-3.5 px-5 text-[14.5px] font-medium flex items-center justify-between transition-colors duration-200"
                >
                  <span>End Convo &amp; Generate AI Prompt</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <div className="p-6 flex flex-col justify-between h-full gap-4 bg-[#ffffff]">
                <div className="flex flex-col gap-3 flex-1">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#e6e7ea]">
                    <div>
                      <span className="text-[14px] font-semibold text-[#14161c] block">
                        Generated Handoff Prompt
                      </span>
                      <span className="text-[12.5px] text-[#7b7f8a] tabular">
                        {promptWordCount} words · ready to paste into ChatGPT, Claude, or Gemini
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setConvoEnded(false)}
                      className="text-[12.5px] text-[#2b8bf2] hover:underline shrink-0"
                    >
                      Back to chat
                    </button>
                  </div>

                  {/* Export Framing Selector */}
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'execution', label: 'Execution' },
                        { id: 'strategy', label: 'Strategy' },
                        { id: 'adversarial', label: 'Devil’s Adv.' },
                      ] as const
                    ).map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setPromptStyle(s.id);
                          setCopied(false);
                        }}
                        className={`py-1.5 px-2 text-[12.5px] font-medium border transition-colors ${
                          promptStyle === s.id
                            ? 'bg-[#2b8bf2] border-[#2b8bf2] text-[#ffffff]'
                            : 'bg-[#fafbfc] border-[#e6e7ea] text-[#7b7f8a] hover:text-[#14161c]'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>

                  <textarea
                    id="mocta-portable-prompt"
                    readOnly
                    value={compiledPrompt}
                    aria-label="Generated detailed AI handoff prompt"
                    className="w-full flex-1 min-h-[260px] p-3 border border-[#e6e7ea] bg-[#fafbfc] text-[12.5px] leading-relaxed text-[#14161c] font-mono resize-none focus:outline-none focus:border-[#2b8bf2]"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={handleCopyPrompt}
                    className="flex-1 bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] py-3 px-4 text-[14px] font-medium inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4" aria-hidden="true" />
                        <span>Copied full prompt</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span>Copy Prompt for Another AI</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => startFreshThesis()}
                    className="border border-[#e6e7ea] bg-[#ffffff] hover:bg-[#f6f7f9] text-[#14161c] py-3 px-4 text-[14px] font-medium transition-colors"
                  >
                    New Convo
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
