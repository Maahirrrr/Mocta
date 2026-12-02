import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '../lib/router';
import {
  Check,
  Copy,
  CornerDownLeft,
  Download,
  FileSearch,
  KeyRound,
  PanelLeft,
  Paperclip,
  RotateCcw,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { LetterbloomEndConvoButton } from './LetterbloomEndConvoButton';
import { EngineSidebar } from './EngineSidebar';
import {
  AddDocModal,
  CustomCharacterModal,
  SettingsModal,
} from './EngineModals';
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
import {
  AVAILABLE_MODELS,
  defaultModelForProvider,
  detectKeyProvider,
} from '../lib/models';
import {
  DEFAULT_COUNCIL_AGENTS,
  getAllPhilosophers,
  getPhilosopherProfile,
  PhilosopherId,
  PhilosopherProfile,
  TraditionGroup,
} from '../lib/philosophers';
import {
  ConversationThread,
  createThread,
  deriveThreadTitle,
  loadActiveThreadId,
  loadCustomCharacters,
  loadProjectDocs,
  loadThreads,
  loadWorkspaceSettings,
  ProjectDocument,
  saveActiveThreadId,
  saveCustomCharacters,
  saveProjectDocs,
  saveThreads,
  saveWorkspaceSettings,
  WorkspaceSettings,
} from '../lib/workspaceStore';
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
  const { setTurns: syncContextTurns, setSnapshot: syncContextSnapshot } =
    useEngineSession();

  const [threads, setThreads] = useState<ConversationThread[]>(() => loadThreads());
  const [activeThreadId, setActiveThreadId] = useState<string>(() =>
    loadActiveThreadId(loadThreads())
  );
  const [projectDocs, setProjectDocs] = useState<ProjectDocument[]>(() =>
    loadProjectDocs()
  );
  const [settings, setSettings] = useState<WorkspaceSettings>(() =>
    loadWorkspaceSettings()
  );
  const [customChars, setCustomChars] = useState<PhilosopherProfile[]>(() =>
    loadCustomCharacters()
  );

  const [traditionFilter, setTraditionFilter] = useState<'all' | TraditionGroup>('all');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [addCharOpen, setAddCharOpen] = useState(false);
  const [addDocOpen, setAddDocOpen] = useState(false);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [convoEnded, setConvoEnded] = useState(false);
  const [promptStyle, setPromptStyle] = useState<PromptStyle>('execution');
  const [copied, setCopied] = useState(false);
  const [apiKey, setApiKey] = useState<string>(() => getStoredSessionApiKey());
  const [apiNotice, setApiNotice] = useState('');
  const [limitReached, setLimitReached] = useState(false);
  const [memoryOn, setMemoryOn] = useState<boolean>(() => getMemoryConsent());
  const [storedPatterns, setStoredPatterns] = useState<MemoryPattern[]>(() =>
    loadMemoryPatterns()
  );

  const chatScrollRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);

  const activeThread = useMemo(() => {
    return threads.find((t) => t.id === activeThreadId) || threads[0];
  }, [threads, activeThreadId]);

  const turns = activeThread?.turns || [];
  const snapshot = activeThread?.snapshot || buildEmptySnapshot();
  const mode = activeThread?.mode || 'council';
  const agent = activeThread?.agent || 'socrates';
  const councilAgents = activeThread?.councilAgents || [...DEFAULT_COUNCIL_AGENTS];
  const lens = activeThread?.lens || 'first-principles';

  const allPhilosophers = useMemo(
    () => getAllPhilosophers(customChars),
    [customChars]
  );

  const filteredPhilosophers = useMemo(() => {
    if (traditionFilter === 'all') return allPhilosophers;
    return allPhilosophers.filter((p) => p.tradition === traditionFilter);
  }, [allPhilosophers, traditionFilter]);

  useEffect(() => {
    saveThreads(threads);
  }, [threads]);

  useEffect(() => {
    if (activeThread) {
      saveActiveThreadId(activeThread.id);
      syncContextTurns(activeThread.turns);
      syncContextSnapshot(activeThread.snapshot);
    }
  }, [activeThread, syncContextTurns, syncContextSnapshot]);

  useEffect(() => {
    saveProjectDocs(projectDocs);
  }, [projectDocs]);

  useEffect(() => {
    saveWorkspaceSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveCustomCharacters(customChars);
  }, [customChars]);

  const isLiveConfigured = Boolean(apiKey.trim() || CHAT_PROXY_URL.trim());
  const detectedKeyProvider = useMemo(() => detectKeyProvider(apiKey), [apiKey]);

  const compiledPrompt = useMemo(() => {
    const modeTag = apiKey.trim()
      ? 'live-byo-key'
      : CHAT_PROXY_URL.trim()
      ? 'live-proxy'
      : 'sample-preview';
    return generateHandoffPrompt(
      turns,
      snapshot,
      promptStyle,
      modeTag,
      customChars
    );
  }, [turns, snapshot, promptStyle, apiKey, customChars]);

  const promptWordCount = useMemo(
    () => compiledPrompt.trim().split(/\s+/).filter(Boolean).length,
    [compiledPrompt]
  );

  const updateActiveThread = (
    updater: (t: ConversationThread) => ConversationThread
  ) => {
    setThreads((prev) =>
      prev.map((t) => (t.id === (activeThread?.id || activeThreadId) ? updater(t) : t))
    );
  };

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
      const prov = detectKeyProvider(val);
      const currentOpt = AVAILABLE_MODELS.find((m) => m.id === settings.modelId);
      if (prov && (!currentOpt || currentOpt.provider !== prov)) {
        setSettings((prev) => ({
          ...prev,
          modelId: defaultModelForProvider(prov),
        }));
      }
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

  const handleNewChat = () => {
    if (loading) return;
    const fresh = createThread({
      mode,
      agent,
      councilAgents,
      lens,
      useSampleSeed: false,
    });
    setThreads((prev) => [fresh, ...prev]);
    setActiveThreadId(fresh.id);
    setConvoEnded(false);
    setCopied(false);
    setApiNotice('');
    setInput('');
  };

  const handleSelectThread = (id: string) => {
    if (loading) return;
    setActiveThreadId(id);
    setConvoEnded(false);
    setCopied(false);
    setApiNotice('');
  };

  const handleTogglePin = (id: string) => {
    setThreads((prev) =>
      prev.map((t) => (t.id === id ? { ...t, pinned: !t.pinned } : t))
    );
  };

  const handleRenameThread = (id: string, title: string) => {
    setThreads((prev) =>
      prev.map((t) => (t.id === id ? { ...t, title } : t))
    );
  };

  const handleDeleteThread = (id: string) => {
    if (loading) return;
    setThreads((prev) => {
      const remaining = prev.filter((t) => t.id !== id);
      if (remaining.length === 0) {
        const replacement = createThread({ useSampleSeed: false });
        setActiveThreadId(replacement.id);
        return [replacement];
      }
      if (id === activeThread?.id) {
        setActiveThreadId(remaining[0].id);
      }
      return remaining;
    });
  };

  const handleUploadFile = async (file: File) => {
    try {
      const text = await file.text();
      if (!text.trim()) return;
      setProjectDocs((prev) => [
        {
          id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: file.name,
          content: text.trim().slice(0, 8000),
          addedAt: Date.now(),
        },
        ...prev,
      ]);
    } catch {
      setApiNotice('Could not read uploaded file. Try a plain .txt, .md, or .json file.');
    }
  };

  const handleToggleCouncilAgent = (id: PhilosopherId) => {
    updateActiveThread((t) => {
      const exists = t.councilAgents.includes(id);
      if (exists && t.councilAgents.length <= 1) return t;
      const next = exists
        ? t.councilAgents.filter((x) => x !== id)
        : [...t.councilAgents.slice(-5), id];
      return { ...t, councilAgents: next };
    });
  };

  const submitThesisOrReply = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || loading) return;

    setApiNotice('');
    setLimitReached(false);

    if (!isLiveConfigured) {
      if (overrideText) setInput(overrideText);
      setSettingsOpen(true);
      setApiNotice('Add a free OpenRouter / Groq / Gemini key or BYO key in Settings to run live.');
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
    const shouldAutoTitle = existingRealTurns.length === 0;

    updateActiveThread((t) => ({
      ...t,
      title: shouldAutoTitle ? deriveThreadTitle(text) : t.title,
      updatedAt: Date.now(),
      turns: nextTurns,
    }));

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
        councilAgents,
        mode,
        customCharacters: customChars,
        projectDocs,
        settings,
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
      updateActiveThread((t) => ({
        ...t,
        updatedAt: Date.now(),
        turns: [...nextTurns, ...newBotTurns],
        snapshot: res.snapshot,
      }));
      if (memoryOn) setStoredPatterns(loadMemoryPatterns());
    } catch (err) {
      if (err instanceof Error && err.message === 'DAILY_LIMIT_REACHED') {
        setLimitReached(true);
        setApiNotice('Daily free limit reached. Add your own free OpenRouter/Groq key or join the waitlist.');
      } else if (err instanceof Error && err.message === 'NO_KEY_OR_PROXY') {
        setApiNotice('Add an OpenRouter/Groq/Gemini/OpenAI API key to run live.');
        setSettingsOpen(true);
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

  const loadSamplePreview = () => {
    if (loading) return;
    const sample = buildSampleSeed(mode, agent);
    updateActiveThread((t) => ({
      ...t,
      turns: sample.turns,
      snapshot: sample.snapshot,
    }));
    setConvoEnded(false);
    setApiNotice('');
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

  const activeSingleProfile = getPhilosopherProfile(agent, customChars);

  return (
    <section
      id="engine"
      aria-labelledby="engine-heading"
      className="w-full py-[clamp(36px,4vw,56px)] text-[#f7f6f2] border-t border-[#2d2d2a]"
    >
      <div className="sheet-pad">
        {/* Minimal Workspace Intro */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
          <div>
            <p className="text-[13px] font-medium uppercase tracking-[0.08em] text-[#2b8bf2] mb-1.5">
              UNFILTERED MULTI-AGENT WORKSPACE · WESTERN &amp; INDIAN PHILOSOPHY
            </p>
            <h2
              id="engine-heading"
              data-reveal
              className="font-serif-editorial text-[clamp(30px,3.4vw,48px)] leading-[1.04] tracking-[-0.03em] text-[#f7f6f2]"
            >
              State your thesis
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[13.5px]">
            <span
              className={`px-2.5 py-1.5 border text-[13px] ${
                isLiveConfigured
                  ? 'border-[#2f6e49] bg-[#1a2920] text-[#b4e7c6]'
                  : 'border-[#2d2d2a] bg-[#20201e] text-[#a3a29a]'
              }`}
            >
              {detectedKeyProvider
                ? `Live: ${detectedKeyProvider.toUpperCase()}`
                : CHAT_PROXY_URL
                ? 'Live Proxy Ready'
                : 'Preview · Free Keys Supported'}
            </span>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="min-h-[44px] px-3.5 py-2 border border-[#2d2d2a] bg-[#20201e] hover:bg-[#2a2a27] text-[#f7f6f2] font-medium inline-flex items-center gap-2 transition-colors"
            >
              <KeyRound className="w-4 h-4 text-[#2b8bf2]" aria-hidden="true" />
              <span>{apiKey.trim() ? 'Key & Settings' : 'Add Free Key'}</span>
            </button>
          </div>
        </div>

        {/* Antigravity / ChatGPT-Style Unified 3-Zone Workspace */}
        <div className="border border-[#2d2d2a] bg-[#141413] flex flex-col lg:flex-row min-h-[620px] lg:h-[670px]">
          {/* Zone 1: History + Pinned + Project Docs Sidebar */}
          <EngineSidebar
            threads={threads}
            activeThreadId={activeThread?.id || activeThreadId}
            projectDocs={projectDocs}
            desktopCollapsed={sidebarCollapsed}
            mobileOpen={mobileSidebarOpen}
            customCharCount={customChars.length}
            onCloseMobile={() => setMobileSidebarOpen(false)}
            onNewChat={handleNewChat}
            onSelectThread={handleSelectThread}
            onTogglePin={handleTogglePin}
            onRenameThread={handleRenameThread}
            onDeleteThread={handleDeleteThread}
            onOpenAddDocModal={() => setAddDocOpen(true)}
            onUploadFile={handleUploadFile}
            onDeleteDoc={(id) =>
              setProjectDocs((prev) => prev.filter((d) => d.id !== id))
            }
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenAddCharacter={() => setAddCharOpen(true)}
          />

          {/* Zone 2: Center Main Debate Pane */}
          <div className="flex-1 min-w-0 min-h-0 h-full overflow-hidden flex flex-col bg-[#171716] border-b lg:border-b-0 lg:border-r border-[#2d2d2a]">
            {/* Top Workspace Header Bar */}
            <div className="px-3 sm:px-4 py-2.5 border-b border-[#2d2d2a] bg-[#1b1b19] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    if (window.innerWidth < 1024) {
                      setMobileSidebarOpen((v) => !v);
                    } else {
                      setSidebarCollapsed((v) => !v);
                    }
                  }}
                  aria-label="Toggle workspace sidebar"
                  title="Toggle sidebar"
                  className="min-h-[44px] min-w-[44px] border border-[#2d2d2a] bg-[#20201e] hover:bg-[#262623] text-[#f7f6f2] inline-flex items-center justify-center shrink-0"
                >
                  <PanelLeft className="w-4 h-4" />
                </button>

                {/* Model Selector */}
                <label className="sr-only" htmlFor="workspace-model-picker">
                  Select AI model
                </label>
                <select
                  id="workspace-model-picker"
                  value={settings.modelId}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, modelId: e.target.value }))
                  }
                  className="min-h-[44px] max-w-[210px] sm:max-w-[250px] bg-[#111110] border border-[#2d2d2a] px-2.5 text-[14px] font-medium text-[#f7f6f2] focus:outline-none focus:border-[#2b8bf2]"
                >
                  {AVAILABLE_MODELS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label} · {m.isFreeTier ? 'Free' : 'Paid'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {/* Council vs 1-on-1 Toggle */}
                <div
                  className="inline-flex border border-[#2d2d2a] bg-[#111110]"
                  role="group"
                  aria-label="Debate mode"
                >
                  <button
                    type="button"
                    onClick={() =>
                      updateActiveThread((t) => ({ ...t, mode: 'council' }))
                    }
                    className={`min-h-[44px] px-3 text-[13.5px] font-medium transition-colors ${
                      mode === 'council'
                        ? 'bg-[#2b8bf2] text-[#ffffff]'
                        : 'text-[#a3a29a] hover:text-[#f7f6f2]'
                    }`}
                  >
                    Council
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateActiveThread((t) => ({ ...t, mode: 'single' }))
                    }
                    className={`min-h-[44px] px-3 text-[13.5px] font-medium transition-colors ${
                      mode === 'single'
                        ? 'bg-[#2b8bf2] text-[#ffffff]'
                        : 'text-[#a3a29a] hover:text-[#f7f6f2]'
                    }`}
                  >
                    1-on-1
                  </button>
                </div>

                {/* Candor / Temp Pill */}
                <button
                  type="button"
                  onClick={() => setSettingsOpen(true)}
                  className="min-h-[44px] px-3 border border-[#2d2d2a] bg-[#20201e] hover:bg-[#262623] text-[13.5px] text-[#f7f6f2] inline-flex items-center gap-1.5"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#2b8bf2]" />
                  <span>
                    {settings.unfilteredLevel === 'raw' ? 'Raw' : 'Direct'} · T{' '}
                    {settings.temperature.toFixed(1)}
                  </span>
                </button>

                {/* Mobile Inspector Toggle */}
                <button
                  type="button"
                  onClick={() => setMobileInspectorOpen((v) => !v)}
                  className="lg:hidden min-h-[44px] px-3 border border-[#2d2d2a] bg-[#20201e] text-[#f7f6f2] text-[13.5px] font-medium inline-flex items-center gap-1.5"
                >
                  <FileSearch className="w-3.5 h-3.5 text-[#2b8bf2]" />
                  <span>{mobileInspectorOpen ? 'Chat' : 'Sheet / Brief'}</span>
                </button>
              </div>
            </div>

            {/* Mobile Inspector Inline Switch View */}
            {mobileInspectorOpen && (
              <div className="lg:hidden p-4 bg-[#1b1b19] border-b border-[#2d2d2a]">
                <BlindspotInspectorPanel
                  convoEnded={convoEnded}
                  setConvoEnded={setConvoEnded}
                  snapshot={snapshot}
                  turns={turns}
                  loading={loading}
                  memoryOn={memoryOn}
                  storedPatterns={storedPatterns}
                  promptStyle={promptStyle}
                  setPromptStyle={setPromptStyle}
                  compiledPrompt={compiledPrompt}
                  promptWordCount={promptWordCount}
                  copied={copied}
                  onEndConvo={() => {
                    setConvoEnded(true);
                    setCopied(false);
                  }}
                  onCopyPrompt={handleCopyPrompt}
                  onDownloadBrief={handleDownloadBrief}
                  onNewChat={handleNewChat}
                />
              </div>
            )}

            <div className={`${mobileInspectorOpen ? 'hidden lg:flex' : 'flex'} flex-col flex-1 min-h-0`}>
              {/* Philosopher & Tradition Bar */}
              <div className="px-3 sm:px-4 py-2.5 border-b border-[#2d2d2a] bg-[#181816] space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: 'all', label: 'All Traditions' },
                        { id: 'western', label: 'Western' },
                        { id: 'indian', label: 'Indian (Vedanta · Buddha · Charvaka)' },
                        { id: 'custom', label: `Custom (${customChars.length})` },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setTraditionFilter(tab.id)}
                        className={`px-2.5 py-1 text-[12.5px] font-medium border transition-colors ${
                          traditionFilter === tab.id
                            ? 'bg-[#20201e] border-[#2b8bf2] text-[#f7f6f2]'
                            : 'bg-[#141413] border-[#2d2d2a] text-[#a3a29a] hover:text-[#f7f6f2]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setAddCharOpen(true)}
                    className="px-2.5 py-1 text-[12.5px] font-medium border border-[#2d2d2a] bg-[#20201e] hover:border-[#2b8bf2] text-[#f7f6f2] inline-flex items-center gap-1"
                  >
                    <UserPlus className="w-3.5 h-3.5 text-[#2b8bf2]" />
                    <span>+ Character</span>
                  </button>
                </div>

                {/* Selectable Philosopher Chips */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {filteredPhilosophers.map((p) => {
                    const isSelected =
                      mode === 'council'
                        ? councilAgents.includes(p.id)
                        : agent === p.id;
                    return (
                      <div key={p.id} className="inline-flex items-center">
                        <button
                          type="button"
                          onClick={() => {
                            if (mode === 'council') {
                              handleToggleCouncilAgent(p.id);
                            } else {
                              updateActiveThread((t) => ({ ...t, agent: p.id }));
                            }
                          }}
                          className={`min-h-[38px] px-2.5 py-1 text-[13px] font-medium border transition-colors ${
                            isSelected
                              ? 'bg-[#f7f6f2] border-[#f7f6f2] text-[#111110]'
                              : 'bg-[#141413] border-[#2d2d2a] text-[#a3a29a] hover:text-[#f7f6f2]'
                          }`}
                        >
                          {p.name}
                          {mode === 'council' && isSelected ? ' ✓' : ''}
                        </button>
                        {p.tradition === 'custom' && (
                          <button
                            type="button"
                            onClick={() =>
                              setCustomChars((prev) =>
                                prev.filter((c) => c.id !== p.id)
                              )
                            }
                            title={`Delete ${p.name}`}
                            aria-label={`Delete custom character ${p.name}`}
                            className="min-h-[38px] px-1.5 border border-l-0 border-[#2d2d2a] bg-[#141413] text-[#a3a29a] hover:text-[#FFD0B8]"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                <p className="text-[13px] text-[#a3a29a] leading-snug">
                  {mode === 'council'
                    ? `Active Council (${councilAgents.length}): ${councilAgents
                        .map((id) => getPhilosopherProfile(id, customChars).name)
                        .join(' · ')} — click agents above to add or remove voices.`
                    : `${activeSingleProfile.name} (${activeSingleProfile.methodTag}) — ${activeSingleProfile.summary}`}
                </p>

                {/* Compact Lens Strip */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[#252522]">
                  <span className="text-[12px] uppercase tracking-[0.06em] text-[#a3a29a] mr-1">
                    Lens:
                  </span>
                  {LENSES.map((item) => {
                    const active = lens === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          updateActiveThread((t) => ({ ...t, lens: item.id }))
                        }
                        className={`min-h-[34px] px-2.5 py-1 text-[13px] border transition-colors ${
                          active
                            ? 'bg-[#2b8bf2] border-[#2b8bf2] text-[#ffffff]'
                            : 'bg-[#141413] border-[#2d2d2a] text-[#a3a29a] hover:text-[#f7f6f2]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Conversation Thread Toolbar */}
              <div className="px-4 py-2 border-b border-[#252522] bg-[#171716] flex flex-wrap items-center justify-between gap-2 text-[13px]">
                <span className="text-[#d5d4cc] font-medium truncate max-w-[320px]">
                  {activeThread?.title || 'Dialectic'}
                  {projectDocs.length > 0 && (
                    <span className="text-[#2b8bf2] ml-2">
                      · {projectDocs.length} doc{projectDocs.length > 1 ? 's' : ''} grounded
                    </span>
                  )}
                </span>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={loadSamplePreview}
                    className="text-[#a3a29a] hover:text-[#f7f6f2] inline-flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Sample</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleNewChat}
                    className="text-[#a3a29a] hover:text-[#f7f6f2]"
                  >
                    New Chat
                  </button>
                </div>
              </div>

              {/* Messages Viewport */}
              <div
                ref={chatScrollRef}
                data-lenis-prevent
                className="flex-1 min-h-[260px] max-h-[420px] lg:max-h-none overflow-y-auto px-4 py-4 space-y-4 bg-[#171716]"
              >
                {turns.length === 0 ? (
                  <div className="space-y-4 py-4">
                    <p className="text-[15px] text-[#a3a29a] max-w-[52ch]">
                      Pitch an assumption, startup thesis, career bet, or life dilemma. Expect zero politeness — pick a starter below or write your own:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {STARTER_CLAIMS.map((c) => (
                        <button
                          key={c.tag}
                          type="button"
                          onClick={() => submitThesisOrReply(c.text)}
                          className="min-h-[44px] px-3 py-2 text-[13.5px] bg-[#20201e] hover:bg-[#282825] text-[#f7f6f2] border border-[#2d2d2a] text-left transition-colors"
                        >
                          {c.tag} →
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  turns.map((turn) => {
                    const isUser = turn.role === 'user';
                    const philosopher = turn.agent
                      ? getPhilosopherProfile(turn.agent, customChars)
                      : null;
                    return (
                      <div
                        key={turn.id}
                        className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                      >
                        <div className="flex flex-wrap items-center gap-2 mb-1 text-[13px] text-[#a3a29a]">
                          <span className="font-semibold text-[#f7f6f2]">
                            {isUser ? 'You' : philosopher ? philosopher.name : 'Mocta'}
                          </span>
                          {!isUser && philosopher && (
                            <span className="text-[12px] text-[#2b8bf2]">
                              {philosopher.methodTag}
                            </span>
                          )}
                          <span className="tabular text-[12px]">{turn.timestamp}</span>
                        </div>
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
                    Convening dialectical challenge via {settings.modelId}...
                  </div>
                )}

                {apiNotice && (
                  <div
                    role="alert"
                    className="text-[14px] text-[#FFD0B8] bg-[#20201e] border border-[#D9603A]/60 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <span>{apiNotice}</span>
                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSettingsOpen(true)}
                        className="text-[14px] font-medium text-[#2b8bf2] underline min-h-[40px]"
                      >
                        {limitReached ? 'Add BYO free key' : 'Open Settings & Key'}
                      </button>
                      {limitReached && (
                        <button
                          type="button"
                          onClick={openWaitlistFromNotice}
                          className="text-[14px] font-medium bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] px-3.5 py-2 min-h-[40px]"
                        >
                          Join Waitlist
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
                className="p-3 sm:p-4 border-t border-[#2d2d2a] bg-[#1b1b19] flex flex-col sm:flex-row sm:items-end gap-2"
              >
                <div className="flex items-end gap-2 flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => setAddDocOpen(true)}
                    title="Attach pitch deck note or context document"
                    aria-label="Attach project document note"
                    className="min-h-[46px] min-w-[44px] border border-[#2d2d2a] bg-[#141413] hover:border-[#2b8bf2] text-[#a3a29a] hover:text-[#f7f6f2] inline-flex items-center justify-center shrink-0"
                  >
                    <Paperclip className="w-4 h-4" />
                  </button>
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
                        ? 'State a belief, business model, or bet (English or Hinglish)...'
                        : 'Respond with concrete proof or rebut the counter-case...'
                    }
                    aria-label="Enter thesis or response"
                    className="flex-1 min-w-0 min-h-[46px] max-h-[140px] resize-none bg-[#111110] border border-[#2d2d2a] px-3.5 py-2.5 text-[16px] text-[#f7f6f2] placeholder:text-[#a3a29a]/80 disabled:opacity-50 focus:outline-none focus:border-[#2b8bf2]"
                  />
                </div>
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
          </div>

          {/* Zone 3: Desktop Right Inspector (Blindspot Sheet + Letterbloom End Convo) */}
          <div
            data-ui
            className="hidden lg:flex w-[320px] xl:w-[344px] shrink-0 flex-col bg-[#1b1b19] h-full min-h-0 overflow-hidden"
          >
            <BlindspotInspectorPanel
              convoEnded={convoEnded}
              setConvoEnded={setConvoEnded}
              snapshot={snapshot}
              turns={turns}
              loading={loading}
              memoryOn={memoryOn}
              storedPatterns={storedPatterns}
              promptStyle={promptStyle}
              setPromptStyle={setPromptStyle}
              compiledPrompt={compiledPrompt}
              promptWordCount={promptWordCount}
              copied={copied}
              onEndConvo={() => {
                setConvoEnded(true);
                setCopied(false);
              }}
              onCopyPrompt={handleCopyPrompt}
              onDownloadBrief={handleDownloadBrief}
              onNewChat={handleNewChat}
            />
          </div>
        </div>

        {/* Quiet Single-Line Transparency Footer */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[14px] text-[#a3a29a]">
          <span>
            AI-generated unfiltered dialectical critique (non-clinical) · API key stays in tab{' '}
            <code className="text-[#f7f6f2]">sessionStorage</code> · History &amp; docs stored locally
          </span>
          <Link
            to="/compliance"
            className="text-[#f7f6f2] hover:text-[#2b8bf2] underline underline-offset-4 transition-colors py-1"
          >
            Compliance specs -&gt;
          </Link>
        </div>
      </div>

      {/* Interactive Workspace Modals */}
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        apiKey={apiKey}
        onApiKeyChange={handleApiKeyChange}
        settings={settings}
        onSettingsChange={setSettings}
        memoryOn={memoryOn}
        onToggleMemory={toggleConsent}
        storedPatterns={storedPatterns}
        onEraseMemory={eraseMemory}
      />

      <CustomCharacterModal
        open={addCharOpen}
        onClose={() => setAddCharOpen(false)}
        onCreate={(char) => {
          setCustomChars((prev) => [char, ...prev]);
          setTraditionFilter('custom');
          if (mode === 'council') {
            handleToggleCouncilAgent(char.id);
          } else {
            updateActiveThread((t) => ({ ...t, agent: char.id }));
          }
        }}
      />

      <AddDocModal
        open={addDocOpen}
        onClose={() => setAddDocOpen(false)}
        onAddDoc={(doc) => setProjectDocs((prev) => [doc, ...prev])}
      />
    </section>
  );
};

interface InspectorProps {
  convoEnded: boolean;
  setConvoEnded: (val: boolean) => void;
  snapshot: ReturnType<typeof buildEmptySnapshot>;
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
}

const BlindspotInspectorPanel: React.FC<InspectorProps> = ({
  convoEnded,
  setConvoEnded,
  snapshot,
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
}) => {
  if (!convoEnded) {
    return (
      <div className="p-5 flex flex-col justify-between h-full gap-5">
        <div className="space-y-4 overflow-y-auto" data-lenis-prevent>
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#2d2d2a]">
            <span className="text-[15px] font-semibold text-[#f7f6f2]">
              Blindspot Sheet
            </span>
            <span
              className={`text-[13px] font-medium px-2.5 py-0.5 border ${
                snapshot.verdictStatus === 'survived'
                  ? 'border-[#2f6e49] bg-[#1a2920] text-[#b4e7c6]'
                  : 'border-[#2d2d2a] bg-[#171716] text-[#2b8bf2]'
              }`}
            >
              {classificationLabel(snapshot.classification)}
            </span>
          </div>

          {memoryOn && storedPatterns.length > 0 && (
            <div className="p-3 bg-[#171716] border-l-2 border-[#2b8bf2] text-[13.5px]">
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
            <span className="text-[13px] text-[#a3a29a] block mb-1">
              Observed Pattern
            </span>
            <p className="text-[14.5px] font-medium text-[#f7f6f2] leading-snug">
              {snapshot.cognitiveTrap}
            </p>
          </div>

          <div>
            <span className="text-[13px] text-[#a3a29a] block mb-2">
              Load-Bearing Assumptions ({snapshot.loadBearingAssumptions.length})
            </span>
            {snapshot.loadBearingAssumptions.length > 0 ? (
              <ul className="space-y-2 border-l border-[#2d2d2a] pl-3">
                {snapshot.loadBearingAssumptions.map((item, i) => (
                  <li key={i} className="text-[14px] text-[#d5d4cc] leading-snug">
                    {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[14px] text-[#a3a29a]">None flagged yet.</p>
            )}
          </div>

          <div>
            <span className="text-[13px] text-[#a3a29a] block mb-1">
              48h Validation Test
            </span>
            <p className="text-[14px] text-[#d5d4cc] leading-relaxed">
              {snapshot.falsificationTest48h || 'Updates from live evaluation.'}
            </p>
          </div>
        </div>

        {/* Untouched Letterbloom Ember canvas CTA */}
        <LetterbloomEndConvoButton
          disabled={turns.length === 0 || loading}
          onClick={onEndConvo}
          label="End Convo"
          sublabel="Generate portable AI brief"
        />
      </div>
    );
  }

  return (
    <div className="p-5 flex flex-col justify-between h-full gap-4 bg-[#171716]">
      <div className="flex flex-col gap-3 flex-1 min-h-0">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#2d2d2a]">
          <div>
            <span className="text-[15px] font-semibold text-[#f7f6f2] block">
              Portable Brief
            </span>
            <span className="text-[13px] text-[#a3a29a] tabular">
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
              onClick={() => setPromptStyle(s.id)}
              className={`min-h-[42px] py-1.5 px-2 text-[13px] font-medium border transition-colors ${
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
          className="w-full flex-1 min-h-[160px] p-3 border border-[#2d2d2a] bg-[#111110] text-[13.5px] leading-relaxed text-[#f7f6f2] font-mono resize-none overflow-x-auto focus:outline-none focus:border-[#2b8bf2]"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onCopyPrompt}
          className="flex-1 min-h-[46px] bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] py-3 px-3 text-[14px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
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
          className="min-h-[46px] border border-[#2d2d2a] bg-[#20201e] hover:bg-[#2b2b28] text-[#f7f6f2] py-3 px-3 text-[14px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>.MD</span>
        </button>

        <button
          type="button"
          onClick={onNewChat}
          className="min-h-[46px] border border-[#2d2d2a] bg-[#171716] hover:bg-[#20201e] text-[#a3a29a] hover:text-[#f7f6f2] py-3 px-3 text-[14px] font-medium transition-colors"
        >
          New
        </button>
      </div>
    </div>
  );
};
