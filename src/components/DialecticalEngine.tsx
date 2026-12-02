import React, { useMemo, useRef, useState } from 'react';
import { Link } from '../lib/router';
import {
  Check,
  Copy,
  CornerDownLeft,
  Download,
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
import { PHILOSOPHER_LIST, PHILOSOPHERS, PhilosopherId } from '../lib/philosophers';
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
  const [mode, setMode] = useState<'single' | 'council'>('council');
  const [agent, setAgent] = useState<PhilosopherId>('socrates');
  const [lens, setLens] = useState<LensId>('first-principles');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [convoEnded, setConvoEnded] = useState(false);
  const [promptStyle, setPromptStyle] = useState<PromptStyle>('execution');
  const [copied, setCopied] = useState(false);
  const [apiKeyOpen, setApiKeyOpen] = useState(false);
  const [apiKey, setApiKey] = useState<string>(() => getStoredSessionApiKey());
  const [apiNotice, setApiNotice] = useState('');
  const [limitReached, setLimitReached] = useState(false);
  const [memoryOn, setMemoryOn] = useState<boolean>(() => getMemoryConsent());
  const [storedPatterns, setStoredPatterns] = useState<MemoryPattern[]>(() =>
    loadMemoryPatterns()
  );

  const chatScrollRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);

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
    if (val.trim()) {
      setApiNotice('');
      setLimitReached(false);
    }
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
    setLimitReached(false);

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
    if (!overrideText) {
      setInput('');
      if (composerRef.current) composerRef.current.style.height = 'auto';
    }
    scrollChatBottom();

    setLoading(true);
    try {
      const res = await requestLiveCritique({
        apiKey,
        turns: existingRealTurns,
        latestInput: text,
        lens,
        agent,
        mode,
      });
      const baseTs = Date.now();
      const newBotTurns: ChatTurn[] = res.replies.map((item, idx) => ({
        id: `m-${baseTs}-${idx}`,
        role: 'mocta',
        agent: item.agent,
        lens,
        classification: res.classification,
        text: item.text,
        timestamp: nowLabel(),
      }));
      setTurns([...nextTurns, ...newBotTurns]);
      setSnapshot(res.snapshot);
      if (memoryOn) setStoredPatterns(loadMemoryPatterns());
    } catch (err) {
      if (err instanceof Error && err.message === 'DAILY_LIMIT_REACHED') {
        setLimitReached(true);
        setApiNotice('Daily free limit reached. Add your own key or join the waitlist.');
      } else if (err instanceof Error && err.message === 'NO_KEY_OR_PROXY') {
        setApiNotice('Add your API key to try live');
        setApiKeyOpen(true);
      } else {
        setApiNotice(
          err instanceof Error
            ? err.message
            : 'Request failed. Verify your API key and retry.'
        );
      }
    } finally {
      setLoading(false);
      scrollChatBottom();
    }
  };

  const openWaitlistFromNotice = () => {
    window.dispatchEvent(new CustomEvent('mocta:open-waitlist'));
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
    const sample = buildSampleSeed(mode, agent);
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
        {/* Minimal Editorial Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <h2
            id="engine-heading"
            data-reveal
            className="font-serif-editorial text-[clamp(32px,3.6vw,52px)] leading-[1.02] tracking-[-0.03em] text-[#f7f6f2]"
          >
            State your thesis
          </h2>

          <div className="flex flex-wrap items-center gap-4 text-[14px]">
            <label className="inline-flex items-center gap-2 text-[#a3a29a] hover:text-[#f7f6f2] cursor-pointer transition-colors min-h-[44px]">
              <input
                type="checkbox"
                checked={memoryOn}
                onChange={toggleConsent}
                className="accent-[#2b8bf2] w-4 h-4"
              />
              <span>Anti-Reset Memory</span>
            </label>

            {storedPatterns.length > 0 && (
              <button
                type="button"
                onClick={eraseMemory}
                className="text-[#a3a29a] hover:text-[#f7f6f2] inline-flex items-center gap-1.5 transition-colors min-h-[44px] px-1"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                <span>Erase ({storedPatterns.length})</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setApiKeyOpen((v) => !v)}
              aria-expanded={apiKeyOpen}
              className={`inline-flex items-center gap-1.5 font-medium transition-colors min-h-[44px] px-1 ${
                apiKey.trim()
                  ? 'text-[#2b8bf2]'
                  : 'text-[#f7f6f2] hover:text-[#2b8bf2]'
              }`}
            >
              <KeyRound className="w-4 h-4 text-[#2b8bf2]" aria-hidden="true" />
              <span>{apiKey.trim() ? 'BYO Key · Active' : 'Add BYO API Key'}</span>
            </button>
          </div>
        </div>

        {apiKeyOpen && (
          <div data-ui className="mb-5 border border-[#2d2d2a] bg-[#20201e] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <span className="text-[14px] text-[#a3a29a]">
              Kept solely in this tab’s <code className="text-[#f7f6f2]">sessionStorage</code>; sent directly to OpenAI or Anthropic.
            </span>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <input
                type="password"
                value={apiKey}
                onChange={(e) => handleApiKeyChange(e.target.value)}
                placeholder="sk-... or sk-ant-..."
                aria-label="OpenAI or Anthropic API key (session only)"
                className="border border-[#2d2d2a] bg-[#111110] px-3 py-2 text-[16px] sm:text-[14px] text-[#f7f6f2] placeholder:text-[#a3a29a]/80 w-full sm:w-[230px] min-h-[44px] focus:outline-none focus:border-[#2b8bf2]"
              />
              {apiKey.trim() && (
                <button
                  type="button"
                  onClick={() => handleApiKeyChange('')}
                  className="border border-[#2d2d2a] px-3 py-2 text-[14px] text-[#a3a29a] hover:text-[#f7f6f2] min-h-[44px]"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setApiKeyOpen(false)}
                className="bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] px-4 py-2 text-[14px] font-medium min-h-[44px]"
              >
                Save
              </button>
            </div>
          </div>
        )}

        {/* Two-Column Instrument */}
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#2d2d2a] bg-[#171716]">
          {/* Left 7 Cols: Multi-Agent Philosopher Bar + Quiet Profile Strip + Thread + Composer */}
          <div data-ui className="lg:col-span-7 flex flex-col border-b lg:border-b-0 lg:border-r border-[#2d2d2a]">
            <div className="px-4 border-b border-[#2d2d2a] flex items-center justify-between gap-3 bg-[#1b1b19]">
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-x-4 gap-y-0.5 sm:overflow-x-auto">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => setMode('council')}
                  title="Convene all 5 philosophers together on one idea"
                  className={`shrink-0 min-h-[44px] py-2.5 text-[14px] font-medium border-b-2 transition-colors duration-150 disabled:opacity-50 ${
                    mode === 'council'
                      ? 'border-[#2b8bf2] text-[#f7f6f2]'
                      : 'border-transparent text-[#a3a29a] hover:text-[#f7f6f2]'
                  }`}
                >
                  Council (All 5)
                </button>
                {PHILOSOPHER_LIST.map((p) => {
                  const active = mode === 'single' && agent === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      disabled={loading}
                      onClick={() => {
                        setMode('single');
                        setAgent(p.id);
                      }}
                      title={`${p.name} · ${p.methodTag}`}
                      className={`shrink-0 min-h-[44px] py-2.5 text-[14px] font-medium border-b-2 transition-colors duration-150 disabled:opacity-50 ${
                        active
                          ? 'border-[#2b8bf2] text-[#f7f6f2]'
                          : 'border-transparent text-[#a3a29a] hover:text-[#f7f6f2]'
                      }`}
                    >
                      {p.name.split(' ').slice(-1)[0]}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={loading || turns.length === 0}
                onClick={startFreshThesis}
                className="shrink-0 min-h-[44px] text-[14px] text-[#a3a29a] hover:text-[#f7f6f2] disabled:opacity-30 inline-flex items-center gap-1.5 py-2 px-1 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Clear</span>
              </button>
            </div>

            {/* Quiet Behavioral Profile + Analytical Lens Strip */}
            <div className="px-4 py-2 border-b border-[#2d2d2a] bg-[#171716] flex flex-wrap items-center justify-between gap-2 text-[14px]">
              <span className="text-[#a3a29a] truncate max-w-full sm:max-w-[68%]">
                {mode === 'council'
                  ? 'Council · All 5 philosophers challenge your idea together'
                  : `${PHILOSOPHERS[agent].name} (${PHILOSOPHERS[agent].methodTag}) — ${PHILOSOPHERS[agent].summary}`}
              </span>
              <label className="inline-flex items-center gap-2 shrink-0 text-[#a3a29a]">
                <span className="sr-only">Analytical lens</span>
                <select
                  aria-label="Analytical lens"
                  value={lens}
                  disabled={loading}
                  onChange={(e) => setLens(e.target.value as LensId)}
                  className="bg-[#20201e] border border-[#2d2d2a] text-[#f7f6f2] text-[14px] px-2.5 py-1 min-h-[36px] focus:outline-none focus:border-[#2b8bf2]"
                >
                  {LENSES.map((item) => (
                    <option key={item.id} value={item.id}>
                      Lens: {item.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Thread */}
            <div
              ref={chatScrollRef}
              data-lenis-prevent
              className="flex-1 min-h-[300px] max-h-[min(460px,56svh)] overflow-y-auto p-4 sm:p-5 flex flex-col gap-5 bg-[#171716]"
            >
              {turns.length === 0 ? (
                <div className="my-auto text-center px-3 py-6 flex flex-col items-center">
                  <p className="font-serif-editorial text-[clamp(24px,3vw,28px)] text-[#f7f6f2] mb-2">
                    {mode === 'council'
                      ? 'Pitch your idea to the 5-philosopher council'
                      : `Debate ${PHILOSOPHERS[agent].name} 1-on-1`}
                  </p>
                  <p className="text-[15px] text-[#a3a29a] max-w-[40ch] mb-5">
                    {CHAT_PROXY_URL && !apiKey.trim()
                      ? mode === 'council'
                        ? 'All 5 philosophers analyze your startup or strategy from their historical methods.'
                        : PHILOSOPHERS[agent].behaviors
                      : isLiveConfigured
                      ? mode === 'council'
                        ? 'All 5 philosophers will challenge your assumptions together.'
                        : PHILOSOPHERS[agent].behaviors
                      : 'Add your OpenAI or Anthropic BYO key above to chat live or convene the council.'}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {STARTER_CLAIMS.map((sample) => (
                      <button
                        key={sample.tag}
                        type="button"
                        disabled={loading}
                        onClick={() => submitThesisOrReply(sample.text)}
                        className="min-h-[44px] text-[14px] px-3.5 py-2 border border-[#2d2d2a] bg-[#20201e] hover:border-[#2b8bf2] hover:text-[#f7f6f2] disabled:opacity-45 text-[#a3a29a] transition-colors"
                      >
                        {sample.tag}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={loadSamplePreview}
                      className="min-h-[44px] text-[14px] px-3 py-2 text-[#a3a29a] hover:text-[#f7f6f2] underline"
                    >
                      Load {mode === 'council' ? 'council sample' : 'sample'}
                    </button>
                  </div>
                </div>
              ) : (
                turns.map((turn) => {
                  const isUser = turn.role === 'user';
                  const philosopher = turn.agent ? PHILOSOPHERS[turn.agent] : null;
                  const lensTitle =
                    LENSES.find((l) => l.id === (turn.lens || 'first-principles'))?.label ||
                    turn.lens ||
                    'First-Principles';
                  return (
                    <div
                      key={turn.id}
                      className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                    >
                      <span className="text-[14px] text-[#a3a29a] mb-1">
                        {isUser
                          ? 'You'
                          : philosopher
                          ? `${philosopher.name} · ${philosopher.methodTag}`
                          : `MOCTA · ${lensTitle}`}
                      </span>
                      <div
                        className={`max-w-[92%] px-4 py-3 text-[15px] leading-[1.55] whitespace-pre-line break-words ${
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
                <div role="status" className="text-[14px] text-[#2b8bf2] font-medium">
                  Interrogating claim via live model...
                </div>
              )}

              {apiNotice && (
                <div
                  role="alert"
                  className="text-[14px] text-[#FFD0B8] bg-[#20201e] border border-[#D9603A]/60 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3"
                >
                  <span>{apiNotice}</span>
                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    {!apiKey.trim() && (
                      <button
                        type="button"
                        onClick={() => setApiKeyOpen(true)}
                        className="text-[14px] font-medium text-[#2b8bf2] underline min-h-[44px]"
                      >
                        {limitReached ? 'Add BYO key' : 'Open key input'}
                      </button>
                    )}
                    {limitReached && (
                      <button
                        type="button"
                        onClick={openWaitlistFromNotice}
                        className="text-[14px] font-medium bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] px-3.5 py-2 min-h-[44px]"
                      >
                        Join the waitlist
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitThesisOrReply();
              }}
              className="p-4 border-t border-[#2d2d2a] bg-[#1b1b19] flex flex-col sm:flex-row sm:items-end gap-2.5"
            >
              <textarea
                ref={composerRef}
                rows={1}
                value={input}
                disabled={loading}
                onChange={(e) => {
                  setInput(e.target.value);
                  e.target.style.height = 'auto';
                  e.target.style.height = `${Math.min(e.target.scrollHeight, 140)}px`;
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    submitThesisOrReply();
                  }
                }}
                placeholder={
                  turns.filter((t) => !t.isSample).length === 0
                    ? 'State a belief, strategy, or bet...'
                    : 'Respond with concrete evidence...'
                }
                aria-label="Enter thesis or response"
                className="flex-1 min-h-[46px] max-h-[140px] resize-none bg-[#111110] border border-[#2d2d2a] px-3.5 py-2.5 text-[16px] text-[#f7f6f2] placeholder:text-[#a3a29a]/80 disabled:opacity-50 focus:outline-none focus:border-[#2b8bf2]"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className={`min-h-[46px] px-5 py-2.5 text-[15px] font-medium inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50 shrink-0 ${
                  input.trim() && !loading
                    ? 'bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff]'
                    : 'bg-[#2d2d2a] text-[#a3a29a]'
                }`}
              >
                <span>
                  {loading
                    ? 'Thinking...'
                    : turns.filter((t) => !t.isSample).length === 0
                    ? 'Challenge'
                    : 'Reply'}
                </span>
                {turns.filter((t) => !t.isSample).length === 0 ? (
                  <Send className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <CornerDownLeft className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </form>
          </div>

          {/* Right 5 Cols: Minimal Live Blindspot Sheet OR Portable AI Brief */}
          <div data-ui className="lg:col-span-5 flex flex-col bg-[#1b1b19]">
            {!convoEnded ? (
              <div className="p-5 sm:p-6 flex flex-col justify-between h-full gap-6">
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-[#2d2d2a]">
                    <span className="text-[15px] font-semibold text-[#f7f6f2]">
                      Blindspot Sheet
                    </span>
                    <span
                      className={`text-[14px] font-medium px-2.5 py-0.5 border ${
                        snapshot.verdictStatus === 'survived'
                          ? 'border-[#2f6e49] bg-[#1a2920] text-[#b4e7c6]'
                          : 'border-[#2d2d2a] bg-[#171716] text-[#2b8bf2]'
                      }`}
                    >
                      {classificationLabel(snapshot.classification)}
                    </span>
                  </div>

                  {memoryOn && storedPatterns.length > 0 && (
                    <div className="p-3 bg-[#171716] border-l-2 border-[#2b8bf2] text-[14px]">
                      <div className="flex items-center gap-1.5 text-[#2b8bf2] font-medium mb-0.5">
                        <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                        <span>Recurring Pattern</span>
                      </div>
                      <p className="text-[#a3a29a]">
                        {storedPatterns[0].theme} ({storedPatterns[0].occurrences}×)
                      </p>
                    </div>
                  )}

                  <div>
                    <span className="text-[14px] text-[#a3a29a] block mb-1">
                      Observed Pattern
                    </span>
                    <p className="text-[15px] font-medium text-[#f7f6f2] leading-snug">
                      {snapshot.cognitiveTrap}
                    </p>
                  </div>

                  <div>
                    <span className="text-[14px] text-[#a3a29a] block mb-2">
                      Load-Bearing Assumptions ({snapshot.loadBearingAssumptions.length})
                    </span>
                    {snapshot.loadBearingAssumptions.length > 0 ? (
                      <ul className="space-y-2 border-l border-[#2d2d2a] pl-3">
                        {snapshot.loadBearingAssumptions.map((item, i) => (
                          <li key={i} className="text-[14.5px] text-[#d5d4cc] leading-snug">
                            {item}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-[14px] text-[#a3a29a]">None flagged yet.</p>
                    )}
                  </div>

                  <div>
                    <span className="text-[14px] text-[#a3a29a] block mb-1">
                      48h Validation Test
                    </span>
                    <p className="text-[14.5px] text-[#d5d4cc] leading-relaxed">
                      {snapshot.falsificationTest48h || 'Updates from live evaluation.'}
                    </p>
                  </div>
                </div>

                {/* Untouched Letterbloom Ember canvas CTA */}
                <LetterbloomEndConvoButton
                  disabled={turns.length === 0 || loading}
                  onClick={handleEndConvo}
                  label="End Convo"
                  sublabel="Generate portable AI brief"
                />
              </div>
            ) : (
              <div className="p-5 sm:p-6 flex flex-col justify-between h-full gap-4 bg-[#171716]">
                <div className="flex flex-col gap-3 flex-1">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#2d2d2a]">
                    <div>
                      <span className="text-[15px] font-semibold text-[#f7f6f2] block">
                        Portable Brief
                      </span>
                      <span className="text-[14px] text-[#a3a29a] tabular">
                        {promptWordCount} words · AI-tagged
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setConvoEnded(false)}
                      className="text-[14px] text-[#2b8bf2] hover:underline shrink-0 min-h-[44px] px-2"
                    >
                      Back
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
                        className={`min-h-[44px] py-2 px-2 text-[14px] font-medium border transition-colors ${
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
                    data-lenis-prevent
                    value={compiledPrompt}
                    aria-label="Generated portable intelligence handoff brief"
                    className="w-full flex-1 min-h-[280px] p-3 border border-[#2d2d2a] bg-[#111110] text-[14px] leading-relaxed text-[#f7f6f2] font-mono resize-none overflow-x-auto focus:outline-none focus:border-[#2b8bf2]"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    type="button"
                    onClick={handleCopyPrompt}
                    className="flex-1 min-h-[46px] bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] py-3 px-4 text-[14.5px] font-medium inline-flex items-center justify-center gap-2 transition-colors"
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
                    className="min-h-[46px] border border-[#2d2d2a] bg-[#20201e] hover:bg-[#2b2b28] text-[#f7f6f2] py-3 px-3.5 text-[14.5px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>.MD</span>
                  </button>

                  <button
                    type="button"
                    onClick={startFreshThesis}
                    className="min-h-[46px] border border-[#2d2d2a] bg-[#171716] hover:bg-[#20201e] text-[#a3a29a] hover:text-[#f7f6f2] py-3 px-4 text-[14.5px] font-medium transition-colors"
                  >
                    New
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Quiet Single-Line Transparency Footer */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[14px] text-[#a3a29a]">
          <span>
            AI-generated dialectical critique (non-clinical) · Live BYO key stays in tab{' '}
            <code className="text-[#f7f6f2]">sessionStorage</code>
          </span>
          <Link to="/compliance" className="text-[#f7f6f2] hover:text-[#2b8bf2] underline underline-offset-4 transition-colors py-1">
            Compliance specs -&gt;
          </Link>
        </div>
      </div>
    </section>
  );
};
