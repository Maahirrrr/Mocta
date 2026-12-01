import React, { useMemo, useRef, useState } from 'react';
import { Link } from '../lib/router';
import {
  Check,
  Copy,
  CornerDownLeft,
  Download,
  FileText,
  Info,
  KeyRound,
  RotateCcw,
  Send,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { LetterbloomEndConvoButton } from './LetterbloomEndConvoButton';
import {
  buildEmptySnapshot,
  buildSampleSeed,
  CHAT_PROXY_URL,
  ChatTurn,
  classificationLabel,
  clearMemoryPatterns,
  generateHandoffPrompt,
  getMemoryConsent,
  getStoredSessionApiKey,
  LensId,
  loadMemoryPatterns,
  MemoryPattern,
  PromptStyle,
  requestLiveCritique,
  setMemoryConsent,
  setStoredSessionApiKey,
} from '../lib/dialectics';
import { useEngineSession } from '../lib/engineContext';

const LENSES: { id: LensId; label: string; hint: string }[] = [
  { id: 'first-principles', label: 'First-Principles', hint: 'Test axioms' },
  { id: 'steelman', label: 'Steelman', hint: 'Sharpest rival case' },
  { id: 'behavioral', label: 'Behavioral', hint: 'Observed patterns' },
  { id: 'stoic', label: 'Stoic', hint: 'Control & downside' },
  { id: 'vedanta', label: 'Vedanta / Gita', hint: 'Action vs ego' },
  { id: 'charvaka', label: 'Charvaka', hint: 'Direct proof only' },
];

const STARTER_CLAIMS = [
  {
    tag: 'Organic SaaS growth',
    text: 'I believe my startup can grow organically through clean design without paid acquisition.',
  },
  {
    tag: 'Quit job to build',
    text: 'Should I quit my engineering salary before landing paying customers so I can move faster?',
  },
  {
    tag: 'Proven pilot defense',
    text: 'We already signed 6 paid clinic pilots at ₹18,000/month via in-person demos, and our stop rule is to pause development if fewer than 3 renew by day 60.',
  },
];

const nowLabel = () =>
  new Date().toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
  });

export const DialecticalEngine: React.FC = () => {
  const { turns, setTurns, snapshot, setSnapshot } = useEngineSession();
  const [lens, setLens] = useState<LensId>('first-principles');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [convoEnded, setConvoEnded] = useState(false);
  const [promptStyle, setPromptStyle] = useState<PromptStyle>('execution');
  const [copied, setCopied] = useState(false);
  const [apiKeyOpen, setApiKeyOpen] = useState(false);
  const [apiKey, setApiKey] = useState<string>(() => getStoredSessionApiKey());
  const [apiNotice, setApiNotice] = useState('');
  const [memoryOn, setMemoryOn] = useState<boolean>(() => getMemoryConsent());
  const [storedPatterns, setStoredPatterns] = useState<MemoryPattern[]>(() =>
    loadMemoryPatterns()
  );

  const chatScrollRef = useRef<HTMLDivElement>(null);

  const isLiveConfigured = Boolean(apiKey.trim() || CHAT_PROXY_URL.trim());

  const compiledPrompt = useMemo(() => {
    const mode = apiKey.trim()
      ? 'live-byo-key'
      : CHAT_PROXY_URL.trim()
      ? 'live-proxy'
      : 'sample-preview';
    return generateHandoffPrompt(turns, snapshot, promptStyle, mode);
  }, [turns, snapshot, promptStyle, apiKey]);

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

  const handleApiKeyChange = (val: string) => {
    setApiKey(val);
    setStoredSessionApiKey(val);
    if (val.trim()) setApiNotice('');
  };

  const toggleConsent = () => {
    const next = !memoryOn;
    setMemoryConsent(next);
    setMemoryOn(next);
    setStoredPatterns(loadMemoryPatterns());
  };

  const eraseMemory = () => {
    clearMemoryPatterns();
    setStoredPatterns([]);
  };

  const submitThesisOrReply = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || loading) return;

    setApiNotice('');

    if (!isLiveConfigured) {
      if (overrideText) setInput(overrideText);
      setApiKeyOpen(true);
      setApiNotice('Add your API key to try live');
      return;
    }

    setConvoEnded(false);

    const userTurn: ChatTurn = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
      timestamp: nowLabel(),
    };

    const existingRealTurns = turns.filter((t) => !t.isSample);
    const nextTurns = [...existingRealTurns, userTurn];
    setTurns(nextTurns);
    if (!overrideText) setInput('');
    scrollChatBottom();

    setLoading(true);
    try {
      const res = await requestLiveCritique({
        apiKey,
        turns: existingRealTurns,
        latestInput: text,
        lens,
      });
      setTurns([
        ...nextTurns,
        {
          id: `m-${Date.now()}`,
          role: 'mocta',
          lens,
          classification: res.classification,
          text: res.reply,
          timestamp: nowLabel(),
        },
      ]);
      setSnapshot(res.snapshot);
      if (memoryOn) setStoredPatterns(loadMemoryPatterns());
    } catch (err) {
      const msg =
        err instanceof Error && err.message === 'NO_KEY_OR_PROXY'
          ? 'Add your API key to try live'
          : err instanceof Error
          ? err.message
          : 'Request failed. Verify your API key and retry.';
      setApiNotice(msg);
      if (msg === 'Add your API key to try live') setApiKeyOpen(true);
    } finally {
      setLoading(false);
      scrollChatBottom();
    }
  };

  const startFreshThesis = () => {
    if (loading) return;
    setTurns([]);
    setSnapshot(buildEmptySnapshot());
    setConvoEnded(false);
    setCopied(false);
    setApiNotice('');
    setInput('');
  };

  const loadSamplePreview = () => {
    if (loading) return;
    const sample = buildSampleSeed();
    setTurns(sample.turns);
    setSnapshot(sample.snapshot);
    setConvoEnded(false);
    setApiNotice('');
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
      const el = document.getElementById('mocta-portable-prompt') as HTMLTextAreaElement | null;
      if (el) {
        el.select();
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2400);
      }
    }
  };

  const handleDownloadBrief = () => {
    const blob = new Blob([compiledPrompt], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mocta-brief-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id="engine"
      aria-labelledby="engine-heading"
      className="w-full py-[clamp(56px,7vw,96px)] text-[#f7f6f2] border-t border-[#2d2d2a]"
    >
      <div className="sheet-pad">
        {/* Header + Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-6">
          <div className="lg:col-span-6">
            <h2
              id="engine-heading"
              data-reveal
              className="font-serif-editorial text-[clamp(32px,3.6vw,52px)] leading-[1.02] tracking-[-0.03em] text-[#f7f6f2]"
            >
              State your thesis
            </h2>
          </div>

          <div className="lg:col-span-6 flex flex-wrap items-center lg:justify-end gap-3">
            <label className="inline-flex items-center gap-2 border border-[#2d2d2a] bg-[#20201e] px-3 py-1.5 text-[14px] text-[#f7f6f2] cursor-pointer">
              <input
                type="checkbox"
                checked={memoryOn}
                onChange={toggleConsent}
                className="accent-[#2b8bf2]"
              />
              <span>Opt-in Anti-Reset Memory</span>
            </label>

            {storedPatterns.length > 0 && (
              <button
                type="button"
                onClick={eraseMemory}
                className="border border-[#2d2d2a] bg-[#171716] hover:bg-[#20201e] text-[#a3a29a] hover:text-[#f7f6f2] px-3 py-1.5 text-[14px] inline-flex items-center gap-1.5 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Erase ({storedPatterns.length})</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setApiKeyOpen((v) => !v)}
              className={`border px-3 py-1.5 text-[14px] font-medium inline-flex items-center gap-1.5 transition-colors ${
                apiKey.trim()
                  ? 'border-[#2b8bf2] bg-[#20201e] text-[#f7f6f2]'
                  : 'border-[#2d2d2a] bg-[#20201e] hover:border-[#2b8bf2] text-[#f7f6f2]'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5 text-[#2b8bf2]" aria-hidden="true" />
              <span>{apiKey.trim() ? 'BYO Key Active (Session)' : 'Add BYO API Key'}</span>
            </button>
          </div>
        </div>

        {/* EU AI Act & India IT Rules Transparency Banner */}
        <div
          role="note"
          aria-label="AI System Transparency Notice"
          className="mb-6 border border-[#2d2d2a] bg-[#20201e] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-[14.5px]"
        >
          <div className="flex items-start gap-3">
            <Info className="w-4 h-4 text-[#2b8bf2] shrink-0 mt-1" aria-hidden="true" />
            <div className="text-[#a3a29a] leading-relaxed max-w-[68ch]">
              <strong className="font-medium text-[#f7f6f2]">
                AI Transparency Notice (EU AI Act Art. 50 · India IT Rules / MeitY):
              </strong>{' '}
              Automated dialectical reasoning—not human counsel or clinical diagnosis. Live turns require your BYO key (kept solely in tab <code className="text-[#f7f6f2]">sessionStorage</code>) or a configured proxy URL.
            </div>
          </div>
          <Link
            to="/compliance"
            className="shrink-0 text-[#2b8bf2] hover:underline font-medium self-start md:self-center"
          >
            Compliance specs -&gt;
          </Link>
        </div>

        {apiKeyOpen && (
          <div data-ui className="mb-6 border border-[#2b8bf2]/60 bg-[#20201e] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-[13.5px] text-[#a3a29a] max-w-[60ch]">
              Stored solely in this browser tab’s <code className="text-[#f7f6f2]">sessionStorage</code> and sent only to <code className="text-[#f7f6f2]">api.openai.com</code>. Never logged or persisted to any MOCTA server.
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <input
                type="password"
                value={apiKey}
                onChange={(e) => handleApiKeyChange(e.target.value)}
                placeholder="sk-... (OpenAI API key)"
                aria-label="OpenAI API key (session only)"
                className="border border-[#2d2d2a] bg-[#111110] px-3 py-1.5 text-[13.5px] text-[#f7f6f2] w-[220px] focus:outline-none focus:border-[#2b8bf2]"
              />
              {apiKey.trim() && (
                <button
                  type="button"
                  onClick={() => handleApiKeyChange('')}
                  className="border border-[#2d2d2a] px-2.5 py-1.5 text-[12.5px] text-[#a3a29a] hover:text-[#f7f6f2]"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setApiKeyOpen(false)}
                className="bg-[#2b8bf2] text-[#ffffff] px-3.5 py-1.5 text-[13px] font-medium"
              >
                Save
              </button>
            </div>
          </div>
        )}

        {/* Two-Column Instrument */}
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#2d2d2a] bg-[#171716]">
          {/* Left 7 Cols: Chatbox + Core & Philosophy Lenses */}
          <div data-ui className="lg:col-span-7 flex flex-col border-b lg:border-b-0 lg:border-r border-[#2d2d2a]">
            <div className="p-4 border-b border-[#2d2d2a] bg-[#20201e] flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {LENSES.map((item) => {
                  const active = lens === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={loading}
                      onClick={() => setLens(item.id)}
                      title={item.hint}
                      className={`px-3 py-1.5 text-[13px] font-medium transition-colors duration-150 disabled:opacity-50 ${
                        active
                          ? 'bg-[#2b8bf2] text-[#ffffff]'
                          : 'bg-[#171716] border border-[#2d2d2a] text-[#a3a29a] hover:text-[#f7f6f2]'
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
                  disabled={loading}
                  onClick={startFreshThesis}
                  className="border border-[#2d2d2a] bg-[#171716] hover:bg-[#242422] disabled:opacity-40 text-[#a3a29a] hover:text-[#f7f6f2] px-3 py-1.5 text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Clear</span>
                </button>
                <button
                  type="button"
                  onClick={handleEndConvo}
                  disabled={turns.length === 0 || loading}
                  className="bg-[#1C1C1B] border border-[#2d2d2a] hover:bg-[#D9603A] hover:border-[#D9603A] disabled:opacity-40 text-[#F4EFE6] px-4 py-1.5 text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors duration-200"
                >
                  <FileText className="w-3.5 h-3.5 text-[#FFD0B8]" aria-hidden="true" />
                  <span>End Convo</span>
                </button>
              </div>
            </div>

            {/* Starter Claim Chips */}
            <div className="px-4 py-2.5 border-b border-[#2d2d2a] flex items-center gap-2 overflow-x-auto bg-[#171716]">
              <span className="text-[12.5px] text-[#a3a29a] shrink-0">Try:</span>
              {STARTER_CLAIMS.map((sample) => (
                <button
                  key={sample.tag}
                  type="button"
                  disabled={loading}
                  onClick={() => submitThesisOrReply(sample.text)}
                  className="shrink-0 text-[12.5px] px-2.5 py-1 border border-[#2d2d2a] bg-[#20201e] hover:border-[#2b8bf2] hover:text-[#2b8bf2] disabled:opacity-45 text-[#f7f6f2] transition-colors"
                >
                  {sample.tag}
                </button>
              ))}
              {turns.length === 0 && (
                <button
                  type="button"
                  onClick={loadSamplePreview}
                  className="shrink-0 text-[12.5px] px-2.5 py-1 text-[#a3a29a] hover:text-[#f7f6f2] underline"
                >
                  Load sample
                </button>
              )}
            </div>

            {/* Thread */}
            <div
              ref={chatScrollRef}
              className="flex-1 min-h-[340px] max-h-[460px] overflow-y-auto p-5 flex flex-col gap-4 bg-[#171716]"
            >
              {turns.length === 0 ? (
                <div className="my-auto text-center px-4 py-8">
                  <p className="font-serif-editorial text-[26px] text-[#f7f6f2] mb-2">
                    What do you believe that you want challenged?
                  </p>
                  <p className="text-[14.5px] text-[#a3a29a] max-w-[40ch] mx-auto">
                    {isLiveConfigured
                      ? 'Submit a claim below to begin live Socratic interrogation.'
                      : 'Add your OpenAI API key above to run live LLM critique under any lens.'}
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
                      <span className="text-[12px] text-[#a3a29a] mb-1">
                        {isUser
                          ? `You · ${turn.isSample ? 'Sample' : turn.timestamp}`
                          : `MOCTA AI (${turn.lens || 'first-principles'}${
                              turn.isSample
                                ? ' · Sample Preview'
                                : turn.classification
                                ? ` · ${classificationLabel(turn.classification)}`
                                : ''
                            })`}
                      </span>
                      <div
                        className={`max-w-[92%] px-4 py-3 text-[14.5px] leading-[1.55] whitespace-pre-line ${
                          isUser
                            ? 'bg-[#2b8bf2] text-[#ffffff]'
                            : turn.classification === 'survived'
                            ? 'bg-[#1a2920] border border-[#2f6e49] text-[#f7f6f2]'
                            : 'bg-[#20201e] border border-[#2d2d2a] text-[#f7f6f2]'
                        }`}
                      >
                        {turn.text}
                      </div>
                    </div>
                  );
                })
              )}

              {loading && (
                <div role="status" className="text-[13.5px] text-[#2b8bf2] font-medium">
                  Interrogating claim via live model...
                </div>
              )}

              {apiNotice && (
                <div
                  role="alert"
                  className="text-[13.5px] text-[#FFD0B8] bg-[#20201e] border border-[#D9603A]/60 px-3.5 py-2.5 flex items-center justify-between gap-3"
                >
                  <span>{apiNotice}</span>
                  {!apiKey.trim() && (
                    <button
                      type="button"
                      onClick={() => setApiKeyOpen(true)}
                      className="text-[12.5px] font-medium text-[#2b8bf2] underline shrink-0"
                    >
                      Open key input
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitThesisOrReply();
              }}
              className="p-4 border-t border-[#2d2d2a] bg-[#20201e] flex flex-col sm:flex-row gap-2.5"
            >
              <input
                type="text"
                value={input}
                disabled={loading}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  turns.filter((t) => !t.isSample).length === 0
                    ? 'I believe my startup can grow without paid marketing...'
                    : 'Defend your thesis with concrete evidence...'
                }
                aria-label="Enter thesis or response"
                className="flex-1 bg-[#111110] border border-[#2d2d2a] px-3.5 py-2.5 text-[14.5px] text-[#f7f6f2] placeholder:text-[#7b7f8a] disabled:opacity-50 focus:outline-none focus:border-[#2b8bf2]"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className={`px-5 py-2.5 text-[14px] font-medium inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50 ${
                  input.trim() && !loading
                    ? 'bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff]'
                    : 'bg-[#2d2d2a] text-[#a3a29a]'
                }`}
              >
                <span>
                  {loading
                    ? 'Thinking...'
                    : turns.filter((t) => !t.isSample).length === 0
                    ? 'Challenge Thesis'
                    : 'Reply'}
                </span>
                {turns.filter((t) => !t.isSample).length === 0 ? (
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <CornerDownLeft className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            </form>
          </div>

          {/* Right 5 Cols: Live Blindspot Sheet OR Portable AI Brief */}
          <div data-ui className="lg:col-span-5 flex flex-col bg-[#20201e]">
            {!convoEnded ? (
              <div className="p-6 flex flex-col justify-between h-full gap-5">
                <div>
                  <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#2d2d2a] mb-4">
                    <span className="text-[14px] font-semibold text-[#f7f6f2]">
                      Live Blindspot Sheet
                    </span>
                    <span
                      className={`text-[12.5px] font-medium px-2.5 py-0.5 border ${
                        snapshot.verdictStatus === 'survived'
                          ? 'border-[#2f6e49] bg-[#1a2920] text-[#b4e7c6]'
                          : 'border-[#2d2d2a] bg-[#171716] text-[#2b8bf2]'
                      }`}
                    >
                      {classificationLabel(snapshot.classification)}
                    </span>
                  </div>

                  {memoryOn && storedPatterns.length > 0 && (
                    <div className="mb-4 p-3 bg-[#171716] border border-[#2b8bf2]/50 text-[12.5px]">
                      <div className="flex items-center gap-1.5 text-[#2b8bf2] font-medium mb-1">
                        <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Anti-Reset Memory (Local Opt-In)</span>
                      </div>
                      <p className="text-[#a3a29a]">
                        Recurring theme: {storedPatterns[0].theme} ({storedPatterns[0].occurrences}×).
                      </p>
                    </div>
                  )}

                  <div className="mb-4">
                    <span className="text-[12.5px] text-[#a3a29a] block mb-1">
                      Cognitive Trap / Observed Pattern
                    </span>
                    <p className="text-[13.5px] font-medium text-[#f7f6f2] leading-snug mb-1">
                      {snapshot.cognitiveTrap}
                    </p>
                    <p className="text-[13px] text-[#a3a29a] leading-snug">
                      {snapshot.classificationMeaning}
                    </p>
                  </div>

                  <div className="mb-4">
                    <span className="text-[12.5px] text-[#a3a29a] block mb-1.5">
                      Load-Bearing Assumptions ({snapshot.loadBearingAssumptions.length})
                    </span>
                    {snapshot.loadBearingAssumptions.length > 0 ? (
                      <ul className="space-y-1.5">
                        {snapshot.loadBearingAssumptions.map((item, i) => (
                          <li
                            key={i}
                            className="text-[13px] text-[#f7f6f2] leading-snug bg-[#171716] border border-[#2d2d2a] p-2.5"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-[13px] text-[#a3a29a]">None flagged yet.</p>
                    )}
                  </div>

                  <div>
                    <span className="text-[12.5px] text-[#a3a29a] block mb-1">
                      48-Hour Falsification Experiment
                    </span>
                    <p className="text-[13px] text-[#f7f6f2] leading-relaxed">
                      {snapshot.falsificationTest48h || 'Will populate from live evaluation.'}
                    </p>
                  </div>
                </div>

                {/* Untouched Letterbloom Ember canvas CTA */}
                <LetterbloomEndConvoButton
                  disabled={turns.length === 0 || loading}
                  onClick={handleEndConvo}
                  label="End Convo"
                  sublabel="Generate full portable AI brief"
                />
              </div>
            ) : (
              <div className="p-6 flex flex-col justify-between h-full gap-4 bg-[#171716]">
                <div className="flex flex-col gap-3 flex-1">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#2d2d2a]">
                    <div>
                      <span className="text-[14px] font-semibold text-[#f7f6f2] block">
                        Portable Intelligence Handoff
                      </span>
                      <span className="text-[12.5px] text-[#a3a29a] tabular">
                        {promptWordCount} words · includes AI provenance tag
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
                            : 'bg-[#20201e] border-[#2d2d2a] text-[#a3a29a] hover:text-[#f7f6f2]'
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
                    aria-label="Generated portable intelligence handoff brief"
                    className="w-full flex-1 min-h-[280px] p-3 border border-[#2d2d2a] bg-[#111110] text-[12.5px] leading-relaxed text-[#f7f6f2] font-mono resize-none focus:outline-none focus:border-[#2b8bf2]"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    type="button"
                    onClick={handleCopyPrompt}
                    className="flex-1 bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] py-3 px-4 text-[14px] font-medium inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4" aria-hidden="true" />
                        <span>Copied Brief</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span>Copy for Any AI</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadBrief}
                    className="border border-[#2d2d2a] bg-[#20201e] hover:bg-[#2b2b28] text-[#f7f6f2] py-3 px-3.5 text-[14px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>.MD</span>
                  </button>

                  <button
                    type="button"
                    onClick={startFreshThesis}
                    className="border border-[#2d2d2a] bg-[#171716] hover:bg-[#20201e] text-[#a3a29a] hover:text-[#f7f6f2] py-3 px-4 text-[14px] font-medium transition-colors"
                  >
                    New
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
