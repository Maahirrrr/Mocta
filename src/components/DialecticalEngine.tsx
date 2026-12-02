import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '../lib/router';
import {
  Check,
  ChevronDown,
  Copy,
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
import { PhilosopherAvatar } from './PhilosopherAvatar';
import {
  ThinkingParticipant,
  VoiceChatDisclosure,
} from './VoiceChatDisclosure';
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
    desc: 'Stress-test a zero-paid-ads GTM bet',
    text: 'I believe my startup can grow organically through clean design without paid acquisition.',
  },
  {
    tag: 'Quit job before revenue',
    desc: 'Stoic & Charvaka downside audit',
    text: 'Should I quit my engineering salary before landing paying customers so I can move faster?',
  },
  {
    tag: 'Paid pilot defense',
    desc: 'Audit retention & explicit stop rules',
    text: 'We already signed 6 paid clinic pilots at ₹18,000/month via in-person demos, and our stop rule is to pause development if fewer than 3 renew by day 60.',
  },
];

const nowLabel = () =>
  new Date().toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
  });

interface DialecticalEngineProps {
  fullPage?: boolean;
}

export const DialecticalEngine: React.FC<DialecticalEngineProps> = ({
  fullPage = false,
}) => {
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
  const [rosterOpen, setRosterOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [desktopInspectorOpen, setDesktopInspectorOpen] = useState(true);
  const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [addCharOpen, setAddCharOpen] = useState(false);
  const [addDocOpen, setAddDocOpen] = useState(false);

  const [input, setInput] = useState(() => {
    try {
      const prefill = window.sessionStorage.getItem('mocta_prefill_prompt_v1') || '';
      if (prefill) {
        window.sessionStorage.removeItem('mocta_prefill_prompt_v1');
      }
      return prefill;
    } catch {
      return '';
    }
  });
  const [loading, setLoading] = useState(false);
  const [convoEnded, setConvoEnded] = useState(false);
  const [promptStyle, setPromptStyle] = useState<PromptStyle>('execution');
  const [copied, setCopied] = useState(false);
  const [copiedTurnId, setCopiedTurnId] = useState<string | null>(null);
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

  const activeParticipants: ThinkingParticipant[] = useMemo(() => {
    if (mode === 'single') {
      const prof = getPhilosopherProfile(agent, customChars);
      return [{ profile: prof, active: true }];
    }
    return councilAgents.map((id) => ({
      profile: getPhilosopherProfile(id, customChars),
      active: true,
    }));
  }, [mode, agent, councilAgents, customChars]);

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
  const activeModelOption = useMemo(
    () => AVAILABLE_MODELS.find((m) => m.id === settings.modelId),
    [settings.modelId]
  );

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

  const handleCopyTurn = async (turn: ChatTurn) => {
    try {
      await navigator.clipboard.writeText(turn.text);
      setCopiedTurnId(turn.id);
      window.setTimeout(() => setCopiedTurnId(null), 1600);
    } catch {
      // ignore clipboard restriction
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
  const activeLensMeta = LENSES.find((l) => l.id === lens) || LENSES[0];

  return (
    <section
      id="engine"
      aria-label="Mocta Dialectical Workspace"
      className={
        fullPage
          ? 'flex-1 min-h-0 flex flex-col bg-[#111110] text-[#f7f6f2]'
          : 'w-full py-10 text-[#f7f6f2] border-t border-[#2d2d2a]'
      }
    >
      <div
        className={
          fullPage
            ? 'flex-1 min-h-0 flex flex-col lg:flex-row w-full'
            : 'sheet-pad border border-[#2d2d2a] bg-[#141413] flex flex-col lg:flex-row min-h-[640px] lg:h-[700px]'
        }
      >
        {/* Zone 1: Left History + Pinned + Project Docs Sidebar */}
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

        {/* Zone 2: Calm Spacious Chat Canvas */}
        <div className="flex-1 min-w-0 min-h-0 h-full overflow-hidden flex flex-col bg-[#151513]">
          {/* Slim Single-Row Workspace Controls */}
          <div className="px-3 sm:px-5 h-auto min-h-[52px] py-2 border-b border-[#242421] bg-[#151513] flex flex-wrap items-center justify-between gap-2 shrink-0">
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
                className="w-9 h-9 rounded-lg border border-transparent hover:border-[#2d2d2a] hover:bg-[#1f1f1d] text-[#d5d4cc] inline-flex items-center justify-center shrink-0 transition-colors"
              >
                <PanelLeft className="w-4 h-4" />
              </button>

              <label className="sr-only" htmlFor="workspace-model-picker">
                Select AI model
              </label>
              <select
                id="workspace-model-picker"
                value={settings.modelId}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, modelId: e.target.value }))
                }
                className="h-9 w-[145px] xl:w-[195px] rounded-lg bg-[#1c1c1a] border border-[#2d2d2a] hover:border-[#3c3c38] px-2 text-[13px] font-medium text-[#f7f6f2] focus:outline-none focus:border-[#2b8bf2]"
              >
                {AVAILABLE_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label} · {m.isFreeTier ? 'Free' : 'Paid'}
                  </option>
                ))}
              </select>

              <div
                className="inline-flex rounded-lg border border-[#262623] bg-[#111110] p-0.5 shrink-0"
                role="group"
                aria-label="Debate mode"
              >
                <button
                  type="button"
                  onClick={() =>
                    updateActiveThread((t) => ({ ...t, mode: 'council' }))
                  }
                  className={`h-7 px-2.5 rounded-md text-[12.5px] font-medium whitespace-nowrap transition-colors ${
                    mode === 'council'
                      ? 'bg-[#2b8bf2] text-[#ffffff]'
                      : 'text-[#b8b7ae] hover:text-[#f7f6f2]'
                  }`}
                >
                  Council
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateActiveThread((t) => ({ ...t, mode: 'single' }))
                  }
                  className={`h-7 px-2.5 rounded-md text-[12.5px] font-medium whitespace-nowrap transition-colors ${
                    mode === 'single'
                      ? 'bg-[#2b8bf2] text-[#ffffff]'
                      : 'text-[#b8b7ae] hover:text-[#f7f6f2]'
                  }`}
                >
                  1-on-1
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setRosterOpen((v) => !v)}
                aria-expanded={rosterOpen}
                className={`h-9 pl-2 pr-2.5 rounded-lg border text-[13px] font-medium inline-flex items-center gap-2 whitespace-nowrap transition-colors ${
                  rosterOpen
                    ? 'border-[#2b8bf2] bg-[#1f2630] text-[#f7f6f2]'
                    : 'border-[#262623] bg-[#1c1c1a] hover:border-[#2b8bf2]/60 text-[#f7f6f2]'
                }`}
              >
                <span className="flex items-center -space-x-1.5">
                  {activeParticipants.slice(0, 4).map((p) => (
                    <PhilosopherAvatar
                      key={p.profile.id}
                      id={p.profile.id}
                      name={p.profile.name}
                      size={20}
                      className="ring-2 ring-[#1c1c1a]"
                    />
                  ))}
                </span>
                <span className="hidden xl:inline">
                  {mode === 'council'
                    ? `Philosophers (${councilAgents.length})`
                    : activeSingleProfile.name}
                </span>
                <span className="hidden sm:inline xl:hidden">
                  {mode === 'council' ? `${councilAgents.length}` : activeSingleProfile.name.split(' ')[0]}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#b8b7ae] transition-transform ${
                    rosterOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                title="Settings, Temperature & API Key"
                className={`h-9 px-2.5 rounded-lg border text-[13px] font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  isLiveConfigured
                    ? 'border-[#2f6e49] bg-[#1a2920] text-[#b4e7c6]'
                    : 'border-[#262623] bg-[#1c1c1a] hover:border-[#2b8bf2] text-[#f7f6f2]'
                }`}
              >
                {detectedKeyProvider ? (
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                ) : (
                  <KeyRound className="w-3.5 h-3.5 text-[#2b8bf2]" />
                )}
                <span className="hidden md:inline">
                  {detectedKeyProvider
                    ? `${detectedKeyProvider.toUpperCase()} · T ${settings.temperature.toFixed(1)}`
                    : CHAT_PROXY_URL
                    ? 'Proxy Ready'
                    : 'Add Free Key'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (window.innerWidth < 1024) {
                    setMobileInspectorOpen((v) => !v);
                  } else {
                    setDesktopInspectorOpen((v) => !v);
                  }
                }}
                aria-expanded={mobileInspectorOpen || desktopInspectorOpen}
                title="Toggle Blindspot Sheet & Brief"
                className="h-9 px-2.5 rounded-lg border border-[#262623] bg-[#1c1c1a] hover:border-[#2b8bf2]/60 text-[#f7f6f2] text-[13px] font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <FileSearch className="w-3.5 h-3.5 text-[#2b8bf2]" />
                <span className="hidden xl:inline">Sheet / Brief</span>
                <span className="hidden sm:inline xl:hidden">Sheet</span>
              </button>
            </div>
          </div>

          {/* Expandable Philosopher & Lens Selection Tray */}
          {rosterOpen && (
            <div className="px-4 py-3 border-b border-[#242421] bg-[#181816] space-y-2.5 shrink-0">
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
                      className={`px-2.5 py-1 rounded-lg text-[12.5px] font-medium border whitespace-nowrap transition-colors ${
                        traditionFilter === tab.id
                          ? 'bg-[#222220] border-[#2b8bf2] text-[#f7f6f2]'
                          : 'bg-[#141413] border-[#2d2d2a] text-[#b8b7ae] hover:text-[#f7f6f2]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setAddCharOpen(true)}
                  className="px-2.5 py-1 rounded-lg text-[12.5px] font-medium border border-[#2d2d2a] bg-[#20201e] hover:border-[#2b8bf2] text-[#f7f6f2] inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <UserPlus className="w-3.5 h-3.5 text-[#2b8bf2]" />
                  <span>+ Character</span>
                </button>
              </div>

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
                        className={`min-h-[34px] pl-1.5 pr-2.5 py-1 rounded-full text-[13px] font-medium border whitespace-nowrap inline-flex items-center gap-2 transition-colors ${
                          isSelected
                            ? 'bg-[#f7f6f2] border-[#f7f6f2] text-[#111110]'
                            : 'bg-[#141413] border-[#2d2d2a] text-[#d5d4cc] hover:border-[#2b8bf2]/60'
                        }`}
                      >
                        <PhilosopherAvatar id={p.id} name={p.name} size={22} />
                        <span>{p.name}</span>
                        {mode === 'council' && isSelected ? (
                          <span className="text-[#2b8bf2] font-bold">✓</span>
                        ) : null}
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
                          className="ml-0.5 min-h-[34px] px-1.5 rounded-full border border-[#2d2d2a] bg-[#141413] text-[#b8b7ae] hover:text-[#FFD0B8]"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#242421]">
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
                      className={`min-h-[30px] px-2.5 py-1 rounded-lg text-[12.5px] border whitespace-nowrap transition-colors ${
                        active
                          ? 'bg-[#2b8bf2] border-[#2b8bf2] text-[#ffffff]'
                          : 'bg-[#141413] border-[#2d2d2a] text-[#b8b7ae] hover:text-[#f7f6f2]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Mobile Inspector View Switch */}
          {mobileInspectorOpen && (
            <div className="lg:hidden flex-1 overflow-y-auto p-4 bg-[#171716]">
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

          {/* Spacious Readable Chat Stream + Floating Composer */}
          <div
            className={`${
              mobileInspectorOpen ? 'hidden lg:flex' : 'flex'
            } flex-col flex-1 min-h-0`}
          >
            {/* Open Readable Message Feed */}
            <div
              ref={chatScrollRef}
              data-lenis-prevent
              className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 flex flex-col"
            >
              <div className="max-w-[740px] w-full mx-auto flex-1 flex flex-col">
                {turns.length === 0 ? (
                  /* Calm Vertically Balanced Welcome State — never clips top on 768px screens */
                  <div className="my-auto py-5 space-y-6">
                    <div className="space-y-2.5 text-center max-w-[52ch] mx-auto">
                      <h1 className="font-serif-editorial text-[clamp(28px,3.2vw,42px)] leading-[1.08] tracking-[-0.03em] text-[#f7f6f2]">
                        Pitch a belief. Expect zero flattery.
                      </h1>
                      <p className="text-[15px] text-[#b8b7ae] leading-relaxed">
                        Every philosopher holds an independent stance and answers only with logic or observable proof.
                      </p>
                    </div>

                    <VoiceChatDisclosure
                      participants={activeParticipants}
                      isThinking={false}
                      modelLabel={activeModelOption?.label || settings.modelId}
                      compact
                      defaultOpen={false}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {STARTER_CLAIMS.map((c) => (
                        <button
                          key={c.tag}
                          type="button"
                          onClick={() => submitThesisOrReply(c.text)}
                          className="p-3.5 rounded-xl bg-[#1a1a18] hover:bg-[#222220] border border-[#282825] hover:border-[#2b8bf2]/70 text-left flex flex-col justify-between gap-1.5 transition-colors"
                        >
                          <span className="text-[13.5px] font-medium text-[#f7f6f2]">
                            {c.tag}
                          </span>
                          <span className="text-[12.5px] text-[#b8b7ae] leading-snug">
                            {c.desc}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="py-5 space-y-5">
                    {/* Compact Thread Meta + VoiceChatDisclosure */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-[#b8b7ae]">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[#f7f6f2] font-medium truncate">
                          {activeThread?.title || 'Dialectic'}
                        </span>
                        {projectDocs.length > 0 && (
                          <span className="text-[#2b8bf2] shrink-0">
                            · {projectDocs.length} doc{projectDocs.length > 1 ? 's' : ''} active
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={loadSamplePreview}
                        className="hover:text-[#f7f6f2] inline-flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" aria-hidden="true" />
                        <span>Reset Sample</span>
                      </button>
                    </div>

                    <VoiceChatDisclosure
                      participants={activeParticipants}
                      isThinking={loading}
                      modelLabel={activeModelOption?.label || settings.modelId}
                      compact
                    />

                    {turns.map((turn) => {
                      const isUser = turn.role === 'user';
                      const philosopher = turn.agent
                        ? getPhilosopherProfile(turn.agent, customChars)
                        : null;

                      if (isUser) {
                        return (
                          <div key={turn.id} className="flex justify-end">
                            <div className="max-w-[85%] sm:max-w-[78%] flex flex-col items-end gap-1">
                              <div className="px-4 py-3 rounded-2xl rounded-br-sm bg-[#2b8bf2] text-[#ffffff] text-[15px] leading-[1.6] whitespace-pre-line break-words">
                                {turn.text}
                              </div>
                              <span className="text-[11.5px] text-[#a3a29a] px-1 tabular">
                                You · {turn.timestamp}
                              </span>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div key={turn.id} className="flex items-start gap-3">
                          <PhilosopherAvatar
                            id={philosopher?.id || 'socrates'}
                            name={philosopher?.name || 'Mocta'}
                            size={34}
                            className="mt-1"
                          />
                          <div className="flex-1 min-w-0 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2 text-[13px]">
                              <span className="font-semibold text-[#f7f6f2]">
                                {philosopher ? philosopher.name : 'Mocta'}
                              </span>
                              {philosopher && (
                                <span className="text-[12px] text-[#2b8bf2]">
                                  {philosopher.methodTag}
                                </span>
                              )}
                              {turn.classification && (
                                <span
                                  className={`text-[11.5px] px-2 py-0.5 rounded-full border ${
                                    turn.classification === 'survived'
                                      ? 'border-[#2f6e49] bg-[#1a2920] text-[#b4e7c6]'
                                      : 'border-[#2d2d2a] bg-[#1c1c1a] text-[#b8b7ae]'
                                  }`}
                                >
                                  {classificationLabel(turn.classification)}
                                </span>
                              )}
                              <span className="text-[11.5px] text-[#a3a29a] tabular">
                                {turn.timestamp}
                              </span>
                            </div>

                            <div
                              className={`group relative px-4 py-3.5 rounded-2xl rounded-tl-sm text-[15px] leading-[1.64] whitespace-pre-line break-words ${
                                turn.classification === 'survived'
                                  ? 'bg-[#1a2920] border border-[#2f6e49] text-[#f7f6f2]'
                                  : 'bg-[#1a1a18] border border-[#282825] text-[#f7f6f2]'
                              }`}
                            >
                              {turn.text}

                              <div className="mt-2 pt-2 border-t border-[#242421] flex items-center justify-end gap-2 opacity-85 group-hover:opacity-100 transition-opacity">
                                <button
                                  type="button"
                                  onClick={() => handleCopyTurn(turn)}
                                  className="text-[12px] text-[#b8b7ae] hover:text-[#f7f6f2] inline-flex items-center gap-1 px-1.5 py-0.5 rounded"
                                >
                                  {copiedTurnId === turn.id ? (
                                    <>
                                      <Check className="w-3 h-3 text-[#b4e7c6]" />
                                      <span>Copied</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3 h-3" />
                                      <span>Copy</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Animated VoiceChatDisclosure Philosopher Thinking State */}
                {loading && (
                  <div role="status" aria-live="polite" className="pb-5">
                    <VoiceChatDisclosure
                      participants={activeParticipants}
                      isThinking={true}
                      modelLabel={activeModelOption?.label || settings.modelId}
                      defaultOpen={true}
                    />
                  </div>
                )}

                {apiNotice && (
                  <div
                    role="alert"
                    className="mb-4 rounded-xl text-[14px] text-[#FFD0B8] bg-[#20201e] border border-[#D9603A]/60 px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    <span>{apiNotice}</span>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSettingsOpen(true)}
                        className="text-[13.5px] font-medium text-[#2b8bf2] underline min-h-[36px] px-2"
                      >
                        {limitReached ? 'Add BYO free key' : 'Open Settings & Key'}
                      </button>
                      {limitReached && (
                        <button
                          type="button"
                          onClick={openWaitlistFromNotice}
                          className="text-[13.5px] font-medium rounded-lg bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] px-3.5 py-1.5 min-h-[36px]"
                        >
                          Join Waitlist
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Floating Rounded Composer Dock */}
            <div className="px-3 sm:px-6 pb-3 pt-1.5 shrink-0 bg-gradient-to-t from-[#151513] via-[#151513] to-transparent">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitThesisOrReply();
                }}
                className="max-w-[740px] mx-auto rounded-2xl border border-[#2d2d2a] focus-within:border-[#2b8bf2] bg-[#1a1a18] p-2.5 sm:p-3 shadow-[0_14px_34px_-14px_rgba(0,0,0,0.75)] transition-colors"
              >
                <textarea
                  ref={composerRef}
                  rows={1}
                  value={input}
                  disabled={loading}
                  onChange={(e) => {
                    setInput(e.target.value);
                    e.target.style.height = 'auto';
                    e.target.style.height = `${Math.min(e.target.scrollHeight, 150)}px`;
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      submitThesisOrReply();
                    }
                  }}
                  placeholder={
                    turns.filter((t) => !t.isSample).length === 0
                      ? 'State a belief, business model, or life bet (English or Hinglish)...'
                      : 'Respond with concrete proof or challenge an argument...'
                  }
                  aria-label="Enter thesis or response"
                  className="w-full min-h-[40px] max-h-[150px] resize-none bg-transparent px-2 py-1 text-[16px] text-[#f7f6f2] placeholder:text-[#a3a29a]/75 disabled:opacity-50 focus:outline-none"
                />

                <div className="mt-2 pt-2 border-t border-[#242421] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[12.5px] text-[#b8b7ae]">
                    <button
                      type="button"
                      onClick={() => setAddDocOpen(true)}
                      title="Attach pitch memo or context doc"
                      aria-label="Attach project document note"
                      className="min-h-[34px] px-2.5 rounded-lg border border-[#2d2d2a] bg-[#141413] hover:border-[#2b8bf2] text-[#d5d4cc] inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Paperclip className="w-3.5 h-3.5 text-[#2b8bf2]" />
                      <span>
                        {projectDocs.length > 0 ? `${projectDocs.length} Docs` : 'Attach'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRosterOpen(true)}
                      className="hidden sm:inline-flex min-h-[34px] px-2.5 rounded-lg border border-[#2d2d2a] bg-[#141413] hover:border-[#2b8bf2] text-[#b8b7ae] hover:text-[#f7f6f2] items-center gap-1.5"
                    >
                      <span>{activeLensMeta.label}</span>
                      <span>·</span>
                      <span>
                        {settings.unfilteredLevel === 'raw' ? 'Raw' : 'Direct'}
                      </span>
                    </button>

                    {turns.length === 0 && (
                      <button
                        type="button"
                        onClick={loadSamplePreview}
                        className="min-h-[34px] px-2.5 rounded-lg border border-transparent hover:border-[#2d2d2a] text-[#a3a29a] hover:text-[#f7f6f2] inline-flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" aria-hidden="true" />
                        <span>Sample</span>
                      </button>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={!input.trim() || loading}
                    className={`min-h-[38px] px-4 rounded-xl text-[14px] font-medium inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-45 shrink-0 ${
                      input.trim() && !loading
                        ? 'bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff]'
                        : 'bg-[#252522] text-[#a3a29a]'
                    }`}
                  >
                    <span>
                      {loading
                        ? 'Deliberating…'
                        : turns.filter((t) => !t.isSample).length === 0
                        ? 'Challenge'
                        : 'Reply'}
                    </span>
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </form>

              <div className="max-w-[740px] mx-auto mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#a3a29a] px-1">
                <span>
                  AI dialectical critique (non-clinical) · Keys stay in tab{' '}
                  <code className="text-[#d5d4cc]">sessionStorage</code>
                </span>
                <Link
                  to="/compliance"
                  className="text-[#d5d4cc] hover:text-[#2b8bf2] underline underline-offset-4 transition-colors"
                >
                  Compliance specs -&gt;
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Zone 3: Desktop Right Inspector (Blindspot Sheet + Letterbloom End Convo) */}
        {desktopInspectorOpen && (
          <aside
            data-ui
            aria-label="Blindspot sheet and portable brief export"
            className="hidden lg:flex w-[312px] xl:w-[336px] shrink-0 flex-col border-l border-[#242421] bg-[#161614] h-full min-h-0 overflow-hidden"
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
          </aside>
        )}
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
          setRosterOpen(true);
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
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#242421]">
            <span className="text-[15px] font-semibold text-[#f7f6f2]">
              Blindspot Sheet
            </span>
            <span
              className={`text-[12px] font-medium px-2.5 py-0.5 rounded-full border whitespace-nowrap ${
                snapshot.verdictStatus === 'survived'
                  ? 'border-[#2f6e49] bg-[#1a2920] text-[#b4e7c6]'
                  : 'border-[#2d2d2a] bg-[#1c1c1a] text-[#2b8bf2]'
              }`}
            >
              {classificationLabel(snapshot.classification)}
            </span>
          </div>

          {memoryOn && storedPatterns.length > 0 && (
            <div className="p-3 rounded-lg bg-[#1c1c1a] border-l-2 border-[#2b8bf2] text-[13.5px]">
              <div className="flex items-center gap-1.5 text-[#2b8bf2] font-medium mb-0.5">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Recurring Pattern</span>
              </div>
              <p className="text-[#b8b7ae]">
                {storedPatterns[0].theme} ({storedPatterns[0].occurrences}×)
              </p>
            </div>
          )}

          <div>
            <span className="text-[12.5px] text-[#b8b7ae] block mb-1">
              Observed Pattern
            </span>
            <p className="text-[14.5px] font-medium text-[#f7f6f2] leading-snug">
              {snapshot.cognitiveTrap}
            </p>
          </div>

          <div>
            <span className="text-[12.5px] text-[#b8b7ae] block mb-2">
              Load-Bearing Assumptions ({snapshot.loadBearingAssumptions.length})
            </span>
            {snapshot.loadBearingAssumptions.length > 0 ? (
              <ul className="space-y-2 border-l border-[#2d2d2a] pl-3">
                {snapshot.loadBearingAssumptions.map((item, i) => (
                  <li key={i} className="text-[13.5px] text-[#d5d4cc] leading-snug">
                    {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[13.5px] text-[#a3a29a]">None flagged yet.</p>
            )}
          </div>

          <div>
            <span className="text-[12.5px] text-[#b8b7ae] block mb-1">
              48h Validation Test
            </span>
            <p className="text-[13.5px] text-[#d5d4cc] leading-relaxed">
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
    <div className="p-5 flex flex-col justify-between h-full gap-4 bg-[#161614]">
      <div className="flex flex-col gap-3 flex-1 min-h-0">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#242421]">
          <div>
            <span className="text-[15px] font-semibold text-[#f7f6f2] block">
              Portable Brief
            </span>
            <span className="text-[12.5px] text-[#b8b7ae] tabular">
              {promptWordCount} words · AI-tagged
            </span>
          </div>
          <button
            type="button"
            onClick={() => setConvoEnded(false)}
            className="text-[13.5px] text-[#2b8bf2] hover:underline shrink-0 min-h-[38px] px-2"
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
              className={`min-h-[38px] py-1.5 px-2 rounded-lg text-[12.5px] font-medium border whitespace-nowrap transition-colors ${
                promptStyle === s.id
                  ? 'bg-[#2b8bf2] border-[#2b8bf2] text-[#ffffff]'
                  : 'bg-[#1c1c1a] border-[#2d2d2a] text-[#b8b7ae] hover:text-[#f7f6f2]'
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
          className="w-full flex-1 min-h-[160px] p-3 rounded-xl border border-[#2d2d2a] bg-[#111110] text-[13px] leading-relaxed text-[#f7f6f2] font-mono resize-none overflow-x-auto focus:outline-none focus:border-[#2b8bf2]"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onCopyPrompt}
          className="flex-1 min-h-[42px] rounded-xl bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] py-2 px-3 text-[13.5px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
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
          className="min-h-[42px] rounded-xl border border-[#2d2d2a] bg-[#1c1c1a] hover:bg-[#2b2b28] text-[#f7f6f2] py-2 px-3 text-[13.5px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>.MD</span>
        </button>

        <button
          type="button"
          onClick={onNewChat}
          className="min-h-[42px] rounded-xl border border-[#2d2d2a] bg-[#161614] hover:bg-[#1c1c1a] text-[#b8b7ae] hover:text-[#f7f6f2] py-2 px-3 text-[13.5px] font-medium transition-colors"
        >
          New
        </button>
      </div>
    </div>
  );
};
