import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '../lib/router';
import {
  BookmarkPlus,
  Check,
  ChevronDown,
  Columns2,
  Copy,
  FileSearch,
  KeyRound,
  List,
  PanelLeft,
  Paperclip,
  RefreshCw,
  RotateCcw,
  Send,
  Share2,
  SlidersHorizontal,
  Square,
  Swords,
} from 'lucide-react';
import { EngineSidebar } from './EngineSidebar';
import {
  AddDocModal,
  CustomCharacterModal,
  SettingsModal,
} from './EngineModals';
import {
  LENS_OPTIONS,
  LensPopover,
  PersonaPopover,
} from './CouncilAndLensPopovers';
import { BlindspotSheetPanel } from './BlindspotSheetPanel';
import { PhilosopherAvatar } from './PhilosopherAvatar';
import {
  ThinkingParticipant,
  VoiceChatDisclosure,
} from './VoiceChatDisclosure';
import { ToastItem, ToastNotice } from './ToastNotice';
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

const STARTER_PROMPTS = [
  {
    label: 'Challenge my startup idea.',
    text: 'Challenge my startup idea: I believe our B2B SaaS can grow purely through clean design without paid acquisition.',
  },
  {
    label: 'Find weaknesses in my business strategy.',
    text: 'Find weaknesses in my business strategy before we commit budget and runway to it.',
  },
  {
    label: 'Examine this decision from first principles.',
    text: 'Should I quit my salaried engineering job before signing my first paying customer so I can move faster?',
  },
  {
    label: 'What am I overlooking?',
    text: 'We already signed 6 paid clinic pilots at ₹18,000/month via in-person demos. What blind spots am I overlooking?',
  },
  {
    label: 'Steelman the opposing argument.',
    text: 'Steelman the strongest opposing argument against building an un-funded bootstrapped AI tool in 2026.',
  },
];

const nowLabel = () =>
  new Date().toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
  });

type ConversationBlock =
  | { type: 'user'; turn: ChatTurn; index: number }
  | {
      type: 'assistant-group';
      id: string;
      turns: ChatTurn[];
      userPromptText: string;
      isLatest: boolean;
    };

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

  const [personaPopoverOpen, setPersonaPopoverOpen] = useState(false);
  const [lensPopoverOpen, setLensPopoverOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [desktopInspectorOpen, setDesktopInspectorOpen] = useState(true);
  const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false);

  const [councilViewMode, setCouncilViewMode] = useState<'sequence' | 'compare'>('sequence');
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [isDraggingDoc, setIsDraggingDoc] = useState(false);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [addCharOpen, setAddCharOpen] = useState(false);
  const [addDocOpen, setAddDocOpen] = useState(false);

  const [input, setInput] = useState(() => {
    try {
      const prefill = window.sessionStorage.getItem('mocta_prefill_prompt_v1') || '';
      if (prefill) window.sessionStorage.removeItem('mocta_prefill_prompt_v1');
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
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const chatScrollRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const activeThread = useMemo(() => {
    return threads.find((t) => t.id === activeThreadId) || threads[0];
  }, [threads, activeThreadId]);

  const turns = activeThread?.turns || [];
  const snapshot = activeThread?.snapshot || buildEmptySnapshot();
  const mode = activeThread?.mode || 'council';
  const agent = activeThread?.agent || 'socrates';
  const councilAgents = activeThread?.councilAgents || [...DEFAULT_COUNCIL_AGENTS];
  const lens = activeThread?.lens || 'first-principles';
  const verifiedAssumptions = activeThread?.verifiedAssumptions || {};

  const allPhilosophers = useMemo(
    () => getAllPhilosophers(customChars),
    [customChars]
  );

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

  /* Group consecutive AI responses after each user prompt into structured Council Blocks */
  const conversationBlocks: ConversationBlock[] = useMemo(() => {
    const blocks: ConversationBlock[] = [];
    let lastUserText = '';
    for (let i = 0; i < turns.length; i++) {
      const t = turns[i];
      if (t.role === 'user') {
        lastUserText = t.text;
        blocks.push({ type: 'user', turn: t, index: i });
      } else {
        const prev = blocks[blocks.length - 1];
        if (prev && prev.type === 'assistant-group') {
          prev.turns.push(t);
        } else {
          blocks.push({
            type: 'assistant-group',
            id: `grp-${t.id}`,
            turns: [t],
            userPromptText: lastUserText,
            isLatest: false,
          });
        }
      }
    }
    for (let j = blocks.length - 1; j >= 0; j--) {
      if (blocks[j].type === 'assistant-group') {
        (blocks[j] as { isLatest: boolean }).isLatest = true;
        break;
      }
    }
    return blocks;
  }, [turns]);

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

  const pushToast = (message: string, tone: ToastItem['tone'] = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 2800);
  };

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

  const handleToggleArchive = (id: string) => {
    setThreads((prev) =>
      prev.map((t) => (t.id === id ? { ...t, archived: !t.archived } : t))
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
      pushToast(`Attached ${file.name}`, 'success');
    } catch {
      setApiNotice('Could not read file. Use .txt, .md, or .json.');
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

  const stopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setLoading(false);
      pushToast('Generation stopped', 'warn');
    }
  };

  const submitThesisOrReply = async (
    overrideText?: string,
    options?: { replaceGroupTurnsStartingAtId?: string }
  ) => {
    const text = (overrideText ?? input).trim();
    if (!text || loading) return;

    setApiNotice('');
    setLimitReached(false);

    if (!isLiveConfigured) {
      if (overrideText) setInput(overrideText);
      setSettingsOpen(true);
      setApiNotice('Add a free OpenRouter / Groq / Gemini key in Settings.');
      return;
    }

    setConvoEnded(false);

    let priorRealTurns = turns.filter((t) => !t.isSample);
    let nextTurns = priorRealTurns;

    if (options?.replaceGroupTurnsStartingAtId) {
      const idx = priorRealTurns.findIndex(
        (t) => t.id === options.replaceGroupTurnsStartingAtId
      );
      if (idx >= 0) {
        priorRealTurns = priorRealTurns.slice(0, idx);
        nextTurns = priorRealTurns;
      }
    } else {
      const userTurn: ChatTurn = {
        id: `u-${Date.now()}`,
        role: 'user',
        text,
        timestamp: nowLabel(),
      };
      nextTurns = [...priorRealTurns, userTurn];
      const shouldAutoTitle = priorRealTurns.length === 0;
      updateActiveThread((t) => ({
        ...t,
        title: shouldAutoTitle ? deriveThreadTitle(text) : t.title,
        updatedAt: Date.now(),
        turns: nextTurns,
      }));
    }

    if (!overrideText) {
      setInput('');
      if (composerRef.current) composerRef.current.style.height = 'auto';
    }
    scrollChatBottom();

    const controller = new AbortController();
    abortControllerRef.current = controller;
    setLoading(true);

    try {
      const res = await requestLiveCritique({
        apiKey,
        turns: priorRealTurns,
        latestInput: text,
        lens,
        agent,
        councilAgents,
        mode,
        customCharacters: customChars,
        projectDocs,
        settings,
        signal: controller.signal,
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
      if ((err as Error)?.name === 'AbortError') {
        return;
      }
      if (err instanceof Error && err.message === 'DAILY_LIMIT_REACHED') {
        setLimitReached(true);
        setApiNotice('Daily limit reached. Add your own free key or join waitlist.');
      } else if (err instanceof Error && err.message === 'NO_KEY_OR_PROXY') {
        setApiNotice('Add an API key in Settings to run live.');
        setSettingsOpen(true);
      } else {
        setApiNotice(
          err instanceof Error
            ? err.message
            : 'Unable to reach model provider. Check your key and retry.'
        );
      }
    } finally {
      abortControllerRef.current = null;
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
      pushToast('Portable brief copied to clipboard', 'success');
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
      pushToast('Response copied', 'success');
      window.setTimeout(() => setCopiedTurnId(null), 1600);
    } catch {
      // ignore clipboard restriction
    }
  };

  const handleSaveInsight = (turn: ChatTurn, speakerName: string) => {
    setProjectDocs((prev) => [
      {
        id: `doc-insight-${Date.now()}`,
        name: `Insight · ${speakerName}.md`,
        content: turn.text,
        addedAt: Date.now(),
      },
      ...prev,
    ]);
    pushToast(`Saved insight from ${speakerName} to Docs`, 'success');
  };

  const handlePrefillFollowUp = (promptText: string) => {
    setInput(promptText);
    composerRef.current?.focus();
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
  const activeLensMeta =
    LENS_OPTIONS.find((l) => l.id === lens) || LENS_OPTIONS[0];

  const inspectorNode = (
    <BlindspotSheetPanel
      convoEnded={convoEnded}
      setConvoEnded={setConvoEnded}
      snapshot={snapshot}
      verifiedAssumptions={verifiedAssumptions}
      onToggleAssumption={(item) =>
        updateActiveThread((t) => ({
          ...t,
          verifiedAssumptions: {
            ...(t.verifiedAssumptions || {}),
            [item]: !t.verifiedAssumptions?.[item],
          },
        }))
      }
      onInvestigatePrompt={handlePrefillFollowUp}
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
      onCollapse={() => setDesktopInspectorOpen(false)}
    />
  );

  return (
    <section
      id="engine"
      aria-label="Mocta Dialectical Workspace"
      className={
        fullPage
          ? 'flex-1 min-h-0 flex flex-col bg-[#171716] text-[#f7f6f2]'
          : 'w-full py-10 text-[#f7f6f2] border-t border-[#2d2d2a]'
      }
    >
      <div
        className={
          fullPage
            ? 'flex-1 min-h-0 flex flex-col lg:flex-row w-full'
            : 'sheet-pad border border-[#2d2d2a] bg-[#171716] flex flex-col lg:flex-row min-h-[640px] lg:h-[700px]'
        }
      >
        {/* Zone 1: Left Navigation & Time-Grouped Conversation History */}
        <EngineSidebar
          threads={threads}
          activeThreadId={activeThread?.id || activeThreadId}
          projectDocs={projectDocs}
          desktopCollapsed={sidebarCollapsed}
          mobileOpen={mobileSidebarOpen}
          customCharCount={customChars.length}
          mode={mode}
          isLiveConfigured={isLiveConfigured}
          onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          onNewChat={handleNewChat}
          onSelectThread={handleSelectThread}
          onTogglePin={handleTogglePin}
          onRenameThread={handleRenameThread}
          onToggleArchive={handleToggleArchive}
          onDeleteThread={handleDeleteThread}
          onSwitchMode={(m) => updateActiveThread((t) => ({ ...t, mode: m }))}
          onOpenSheet={() => {
            if (window.innerWidth < 1024) {
              setMobileInspectorOpen(true);
            } else {
              setDesktopInspectorOpen(true);
            }
          }}
          onOpenAddDocModal={() => setAddDocOpen(true)}
          onUploadFile={handleUploadFile}
          onDeleteDoc={(id) =>
            setProjectDocs((prev) => prev.filter((d) => d.id !== id))
          }
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenAddCharacter={() => setAddCharOpen(true)}
        />

        {/* Zone 2: Center Main Conversation Workspace */}
        <div className="flex-1 min-w-0 min-h-0 h-full overflow-hidden flex flex-col bg-[#171716]">
          {/* Compact Top Conversation Header */}
          <div className="px-3 sm:px-5 min-h-[48px] py-1.5 sm:py-0 sm:h-[48px] border-b border-[#2d2d2a] bg-[#171716] flex flex-wrap items-center justify-between gap-2 shrink-0">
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
                aria-label="Toggle navigation sidebar"
                title="Toggle sidebar"
                className="lg:hidden w-8 h-8 border border-[#2d2d2a] bg-[#20201e] hover:border-[#f7f6f2]/40 text-[#f7f6f2] inline-flex items-center justify-center shrink-0"
              >
                <PanelLeft className="w-4 h-4" />
              </button>

              <span className="text-[14px] font-medium text-[#f7f6f2] truncate max-w-[140px] sm:max-w-[240px]">
                {activeThread?.title || 'New Dialectic'}
              </span>

              <div
                className="inline-flex border border-[#2d2d2a] bg-[#111110] shrink-0"
                role="group"
                aria-label="Debate mode"
              >
                <button
                  type="button"
                  onClick={() =>
                    updateActiveThread((t) => ({ ...t, mode: 'council' }))
                  }
                  className={`h-7 px-2.5 text-[12px] font-medium whitespace-nowrap transition-colors ${
                    mode === 'council'
                      ? 'bg-[#20201e] text-[#f7f6f2] border-b-2 border-b-[#2b8bf2]'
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
                  className={`h-7 px-2.5 text-[12px] font-medium whitespace-nowrap transition-colors ${
                    mode === 'single'
                      ? 'bg-[#20201e] text-[#f7f6f2] border-b-2 border-b-[#2b8bf2]'
                      : 'text-[#a3a29a] hover:text-[#f7f6f2]'
                  }`}
                >
                  1-on-1
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {/* Popover Trigger: Council · N agents */}
              <button
                type="button"
                onClick={() => setPersonaPopoverOpen(true)}
                aria-label="Select council philosophers"
                className="h-8 pl-2 pr-2.5 border border-[#2d2d2a] bg-[#20201e] hover:border-[#2b8bf2] text-[#f7f6f2] text-[12.5px] font-medium inline-flex items-center gap-2 whitespace-nowrap transition-colors"
              >
                <span className="flex items-center -space-x-1.5">
                  {activeParticipants.slice(0, 3).map((p) => (
                    <PhilosopherAvatar
                      key={p.profile.id}
                      id={p.profile.id}
                      name={p.profile.name}
                      size={18}
                      className="ring-1 ring-[#171716]"
                    />
                  ))}
                </span>
                <span>
                  {mode === 'council'
                    ? `Council · ${councilAgents.length}`
                    : activeSingleProfile.name}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#a3a29a]" />
              </button>

              <button
                type="button"
                disabled={turns.length === 0}
                onClick={() => {
                  setConvoEnded(true);
                  if (window.innerWidth < 1024) {
                    setMobileInspectorOpen(true);
                  } else {
                    setDesktopInspectorOpen(true);
                  }
                }}
                title="Export Portable Brief"
                className="hidden sm:inline-flex h-8 px-2.5 border border-[#2d2d2a] bg-[#20201e] hover:border-[#f7f6f2]/40 text-[#f7f6f2] text-[12.5px] font-medium items-center gap-1.5 disabled:opacity-40 whitespace-nowrap"
              >
                <Share2 className="w-3.5 h-3.5 text-[#a3a29a]" />
                <span>Export</span>
              </button>

              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                title="Settings & API Key"
                aria-label="Settings & API Key"
                className={`h-8 px-2.5 border text-[12.5px] font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  isLiveConfigured
                    ? 'border-[#2f6e49] bg-[#1a2920] text-[#b4e7c6]'
                    : 'border-[#2d2d2a] bg-[#20201e] hover:border-[#f7f6f2]/40 text-[#f7f6f2]'
                }`}
              >
                {detectedKeyProvider ? (
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                ) : (
                  <KeyRound className="w-3.5 h-3.5 text-[#2b8bf2]" />
                )}
                <span className="hidden md:inline">
                  {detectedKeyProvider
                    ? detectedKeyProvider.toUpperCase()
                    : CHAT_PROXY_URL
                    ? 'Live'
                    : 'API Key'}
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
                title="Blindspot Sheet"
                className="h-8 px-2.5 border border-[#2d2d2a] bg-[#20201e] hover:border-[#f7f6f2]/40 text-[#f7f6f2] text-[12.5px] font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <FileSearch className="w-3.5 h-3.5 text-[#2b8bf2]" />
                <span className="hidden sm:inline">Sheet</span>
              </button>
            </div>
          </div>

          {/* Mobile / Tablet Inspector Overlay Switch */}
          {mobileInspectorOpen && (
            <div className="lg:hidden flex-1 min-h-0 overflow-hidden bg-[#171716]">
              {inspectorNode}
            </div>
          )}

          {/* Main Readable Stream + Composer */}
          <div
            className={`${
              mobileInspectorOpen ? 'hidden lg:flex' : 'flex'
            } flex-col flex-1 min-h-0`}
          >
            <div
              ref={chatScrollRef}
              data-lenis-prevent
              className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-8 flex flex-col"
            >
              <div className="max-w-[820px] w-full mx-auto flex-1 flex flex-col">
                {turns.length === 0 ? (
                  /* Spec §10 Editorial Empty State matching Mocta landing voice */
                  <div className="my-auto py-6 space-y-6">
                    <div className="space-y-2">
                      <h1 className="font-serif-editorial text-[clamp(26px,3vw,36px)] leading-[1.06] tracking-[-0.03em] text-[#f7f6f2]">
                        Think deeper. Decide better.
                      </h1>
                      <p className="text-[15px] text-[#a3a29a] max-w-[52ch]">
                        Bring your assumptions, decisions, and ideas. Let different minds challenge them.
                      </p>
                    </div>

                    <VoiceChatDisclosure
                      participants={activeParticipants}
                      isThinking={false}
                      modelLabel={activeModelOption?.label || settings.modelId}
                      compact
                      defaultOpen={false}
                    />

                    <div className="border border-[#2d2d2a] divide-y divide-[#2d2d2a] bg-[#1a1a18]">
                      {STARTER_PROMPTS.map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => submitThesisOrReply(item.text)}
                          className="w-full px-4 py-2.5 hover:bg-[#20201e] text-left flex items-center justify-between gap-3 transition-colors"
                        >
                          <span className="text-[14px] text-[#f7f6f2]">{item.label}</span>
                          <span className="text-[12px] text-[#a3a29a] shrink-0">Use →</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="py-6 space-y-7">
                    {/* Compact Context Sub-bar */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#242422] text-[12.5px] text-[#a3a29a]">
                      <div className="flex items-center gap-2 min-w-0">
                        <span>{activeModelOption?.label || settings.modelId}</span>
                        <span>·</span>
                        <span>{activeLensMeta.label}</span>
                        {projectDocs.length > 0 && (
                          <>
                            <span>·</span>
                            <span className="text-[#2b8bf2]">
                              {projectDocs.length} docs grounded
                            </span>
                          </>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={loadSamplePreview}
                        className="hover:text-[#f7f6f2] inline-flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" aria-hidden="true" />
                        <span>Sample</span>
                      </button>
                    </div>

                    {conversationBlocks.map((block) => {
                      if (block.type === 'user') {
                        return (
                          <div key={block.turn.id} className="flex justify-end">
                            <div className="max-w-[85%] sm:max-w-[76%] flex flex-col items-end gap-1">
                              <div className="px-4 py-3 bg-[#20201e] border border-[#2d2d2a] border-l-2 border-l-[#2b8bf2] text-[#f7f6f2] text-[15px] leading-[1.6] whitespace-pre-line break-words">
                                {block.turn.text}
                              </div>
                              <span className="text-[11.5px] text-[#a3a29a] tabular">
                                You · {block.turn.timestamp}
                              </span>
                            </div>
                          </div>
                        );
                      }

                      const isMulti = block.turns.length > 1;
                      const isCollapsed = Boolean(collapsedGroups[block.id]);

                      return (
                        <div key={block.id} className="space-y-4">
                          {/* Council Multi-Agent Header & Sequence/Compare Controls */}
                          {isMulti && (
                            <div className="px-3.5 py-2 border border-[#2d2d2a] bg-[#1a1a18] flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span className="flex items-center -space-x-1.5">
                                  {block.turns.slice(0, 5).map((rt) => {
                                    const p = getPhilosopherProfile(rt.agent, customChars);
                                    return (
                                      <PhilosopherAvatar
                                        key={rt.id}
                                        id={p.id}
                                        name={p.name}
                                        size={20}
                                        className="ring-1 ring-[#1a1a18]"
                                      />
                                    );
                                  })}
                                </span>
                                <span className="font-medium text-[#f7f6f2]">
                                  Council · {block.turns.length} responses
                                </span>
                                {block.isLatest && snapshot.cognitiveTrap && (
                                  <span className="hidden md:inline text-[#a3a29a] truncate max-w-[260px]">
                                    · {snapshot.cognitiveTrap}
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <div className="hidden md:inline-flex border border-[#2d2d2a] bg-[#111110]">
                                  <button
                                    type="button"
                                    onClick={() => setCouncilViewMode('sequence')}
                                    aria-label="Sequence view"
                                    className={`px-2 py-1 inline-flex items-center gap-1 ${
                                      councilViewMode === 'sequence'
                                        ? 'bg-[#20201e] text-[#f7f6f2]'
                                        : 'text-[#a3a29a]'
                                    }`}
                                  >
                                    <List className="w-3 h-3" />
                                    <span>Thread</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setCouncilViewMode('compare')}
                                    aria-label="Compare side by side"
                                    className={`px-2 py-1 inline-flex items-center gap-1 ${
                                      councilViewMode === 'compare'
                                        ? 'bg-[#20201e] text-[#f7f6f2]'
                                        : 'text-[#a3a29a]'
                                    }`}
                                  >
                                    <Columns2 className="w-3 h-3" />
                                    <span>Compare</span>
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  onClick={() =>
                                    setCollapsedGroups((prev) => ({
                                      ...prev,
                                      [block.id]: !prev[block.id],
                                    }))
                                  }
                                  className="px-2 py-1 border border-[#2d2d2a] bg-[#20201e] text-[#a3a29a] hover:text-[#f7f6f2] inline-flex items-center gap-1"
                                >
                                  <span>{isCollapsed ? 'Expand' : 'Collapse'}</span>
                                  <ChevronDown
                                    className={`w-3 h-3 transition-transform ${
                                      isCollapsed ? '' : 'rotate-180'
                                    }`}
                                  />
                                </button>
                              </div>
                            </div>
                          )}

                          {!isCollapsed && (
                            <div
                              className={
                                isMulti && councilViewMode === 'compare'
                                  ? 'grid grid-cols-1 md:grid-cols-2 gap-4'
                                  : 'space-y-6'
                              }
                            >
                              {block.turns.map((turn, tIdx) => {
                                const philosopher = turn.agent
                                  ? getPhilosopherProfile(turn.agent, customChars)
                                  : null;
                                return (
                                  <article
                                    key={turn.id}
                                    className={`group pl-4 border-l-2 transition-colors ${
                                      turn.classification === 'survived'
                                        ? 'border-l-[#2f6e49]'
                                        : isMulti && councilViewMode === 'compare'
                                        ? 'border border-[#2d2d2a] border-l-2 border-l-[#2b8bf2] p-4 bg-[#1a1a18]'
                                        : 'border-l-[#2d2d2a] hover:border-l-[#2b8bf2]'
                                    }`}
                                  >
                                    {/* Philosopher Identity Row */}
                                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                                      <div className="flex items-center gap-2.5 min-w-0">
                                        <PhilosopherAvatar
                                          id={philosopher?.id || 'socrates'}
                                          name={philosopher?.name || 'Mocta'}
                                          size={28}
                                        />
                                        <div className="flex flex-wrap items-baseline gap-2 min-w-0">
                                          <span className="text-[14.5px] font-semibold text-[#f7f6f2]">
                                            {philosopher ? philosopher.name : 'Mocta'}
                                          </span>
                                          {philosopher && (
                                            <span className="text-[12px] text-[#a3a29a]">
                                              {philosopher.methodTag}
                                            </span>
                                          )}
                                          {turn.classification && (
                                            <span
                                              className={`text-[11px] px-1.5 py-0.5 border ${
                                                turn.classification === 'survived'
                                                  ? 'border-[#2f6e49] bg-[#1a2920] text-[#b4e7c6]'
                                                  : 'border-[#2d2d2a] bg-[#20201e] text-[#a3a29a]'
                                              }`}
                                            >
                                              {classificationLabel(turn.classification)}
                                            </span>
                                          )}
                                          <span className="text-[11.5px] text-[#a3a29a] tabular">
                                            {turn.timestamp}
                                          </span>
                                        </div>
                                      </div>
                                    </div>

                                    {/* Clean Readable Prose (Claude-style document flow, zero bulky cards) */}
                                    <div className="text-[15px] leading-[1.68] text-[#f7f6f2] whitespace-pre-line break-words max-w-[68ch]">
                                      {turn.text}
                                    </div>

                                    {/* Subtle Hover/Focus Response Actions */}
                                    <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[12px] text-[#a3a29a] opacity-85 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100 transition-opacity duration-150">
                                      <button
                                        type="button"
                                        onClick={() => handleCopyTurn(turn)}
                                        className="hover:text-[#f7f6f2] inline-flex items-center gap-1"
                                      >
                                        {copiedTurnId === turn.id ? (
                                          <>
                                            <Check className="w-3.5 h-3.5 text-[#b4e7c6]" />
                                            <span>Copied</span>
                                          </>
                                        ) : (
                                          <>
                                            <Copy className="w-3.5 h-3.5" />
                                            <span>Copy</span>
                                          </>
                                        )}
                                      </button>

                                      {tIdx === 0 && !turn.isSample && block.userPromptText && (
                                        <button
                                          type="button"
                                          disabled={loading}
                                          onClick={() =>
                                            submitThesisOrReply(block.userPromptText, {
                                              replaceGroupTurnsStartingAtId: turn.id,
                                            })
                                          }
                                          className="hover:text-[#f7f6f2] inline-flex items-center gap-1 disabled:opacity-40"
                                        >
                                          <RefreshCw className="w-3.5 h-3.5" />
                                          <span>Regenerate</span>
                                        </button>
                                      )}

                                      <button
                                        type="button"
                                        onClick={() =>
                                          handlePrefillFollowUp(
                                            `Challenge ${philosopher?.name || 'Mocta'}: `
                                          )
                                        }
                                        className="hover:text-[#f7f6f2] inline-flex items-center gap-1"
                                      >
                                        <Swords className="w-3.5 h-3.5" />
                                        <span>Challenge this</span>
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleSaveInsight(
                                            turn,
                                            philosopher?.name || 'Mocta'
                                          )
                                        }
                                        className="hover:text-[#f7f6f2] inline-flex items-center gap-1"
                                      >
                                        <BookmarkPlus className="w-3.5 h-3.5" />
                                        <span>Save insight</span>
                                      </button>
                                    </div>
                                  </article>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Active Council Convening State */}
                {loading && (
                  <div role="status" aria-live="polite" className="pb-6 space-y-2">
                    <p className="text-[13px] text-[#2b8bf2] font-medium">
                      Convening your council…
                    </p>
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
                    className="mb-4 text-[13.5px] text-[#f2b39c] bg-[#20201e] border border-[#d9603a]/60 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <span>{apiNotice}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSettingsOpen(true)}
                        className="text-[13px] font-medium text-[#2b8bf2] underline min-h-[34px] px-1"
                      >
                        Settings
                      </button>
                      {limitReached && (
                        <button
                          type="button"
                          onClick={openWaitlistFromNotice}
                          className="text-[13px] font-medium bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] px-3 py-1.5"
                        >
                          Waitlist
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Anchored Composer with Drag-and-Drop File Support + Compact Selectors */}
            <div className="px-3 sm:px-8 pb-3 pt-2 shrink-0 border-t border-[#242422] bg-[#171716]">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitThesisOrReply();
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingDoc(true);
                }}
                onDragLeave={() => setIsDraggingDoc(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDraggingDoc(false);
                  const file = e.dataTransfer?.files?.[0];
                  if (file) handleUploadFile(file);
                }}
                className={`max-w-[820px] mx-auto border p-2.5 transition-colors duration-150 ${
                  isDraggingDoc
                    ? 'border-[#2b8bf2] bg-[#1b222a]'
                    : 'border-[#2d2d2a] focus-within:border-[#2b8bf2] bg-[#111110]'
                }`}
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
                  placeholder="Present an idea, decision, assumption, or problem to examine..."
                  aria-label="Enter thesis or response"
                  className="w-full min-h-[42px] max-h-[150px] resize-none bg-transparent px-1.5 py-1 text-[16px] text-[#f7f6f2] placeholder:text-[#a3a29a]/75 disabled:opacity-50 focus:outline-none"
                />

                <div className="mt-2 pt-2 border-t border-[#242422] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-[#a3a29a]">
                    <button
                      type="button"
                      onClick={() => setAddDocOpen(true)}
                      title="Attach or drop file"
                      aria-label="Attach document"
                      className="min-h-[34px] px-2.5 border border-[#2d2d2a] bg-[#171716] hover:border-[#f7f6f2]/40 text-[#f7f6f2] inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Paperclip className="w-3.5 h-3.5 text-[#a3a29a]" />
                      <span>
                        {projectDocs.length > 0 ? `${projectDocs.length} Docs` : 'Attach'}
                      </span>
                    </button>

                    <label className="sr-only" htmlFor="composer-model-select">
                      Select model
                    </label>
                    <select
                      id="composer-model-select"
                      value={settings.modelId}
                      onChange={(e) =>
                        setSettings((prev) => ({ ...prev, modelId: e.target.value }))
                      }
                      className="h-[34px] max-w-[155px] bg-[#171716] border border-[#2d2d2a] hover:border-[#f7f6f2]/40 px-2 text-[12.5px] text-[#f7f6f2] focus:outline-none focus:border-[#2b8bf2]"
                    >
                      {AVAILABLE_MODELS.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.label}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => setLensPopoverOpen(true)}
                      title={activeLensMeta.desc}
                      className="min-h-[34px] px-2.5 border border-[#2d2d2a] bg-[#171716] hover:border-[#f7f6f2]/40 text-[#f7f6f2] inline-flex items-center gap-1.5 transition-colors"
                    >
                      <span>{activeLensMeta.label}</span>
                      <ChevronDown className="w-3 h-3 text-[#a3a29a]" />
                    </button>

                    {turns.length === 0 && (
                      <button
                        type="button"
                        onClick={loadSamplePreview}
                        className="min-h-[34px] px-2 text-[#a3a29a] hover:text-[#f7f6f2] inline-flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" aria-hidden="true" />
                        <span>Sample</span>
                      </button>
                    )}
                  </div>

                  {loading ? (
                    <button
                      type="button"
                      onClick={stopGeneration}
                      className="min-h-[38px] px-4 border border-[#d9603a] bg-[#231915] text-[#f2b39c] text-[13.5px] font-medium inline-flex items-center justify-center gap-2 transition-colors shrink-0"
                    >
                      <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      <span>Stop</span>
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={!input.trim()}
                      className={`min-h-[38px] px-4 text-[13.5px] font-medium inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-45 shrink-0 ${
                        input.trim()
                          ? 'bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff]'
                          : 'bg-[#20201e] text-[#a3a29a] border border-[#2d2d2a]'
                      }`}
                    >
                      <span>
                        {turns.filter((t) => !t.isSample).length === 0
                          ? 'Examine'
                          : 'Reply'}
                      </span>
                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </form>

              <div className="max-w-[820px] mx-auto mt-1.5 flex items-center justify-between gap-2 text-[12px] text-[#a3a29a]">
                <span>AI dialectical critique (non-clinical) · Keys stay in session</span>
                <Link
                  to="/compliance"
                  className="text-[#a3a29a] hover:text-[#f7f6f2] underline underline-offset-4 transition-colors"
                >
                  Compliance
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Zone 3: Right Contextual Blindspot Sheet */}
        {desktopInspectorOpen && (
          <aside
            data-ui
            aria-label="Blindspot sheet and portable brief export"
            className="hidden lg:flex w-[320px] xl:w-[344px] shrink-0 flex-col border-l border-[#2d2d2a] bg-[#171716] h-full min-h-0 overflow-hidden"
          >
            {inspectorNode}
          </aside>
        )}
      </div>

      {/* Popovers & Modals */}
      <PersonaPopover
        open={personaPopoverOpen}
        onClose={() => setPersonaPopoverOpen(false)}
        mode={mode}
        agent={agent}
        councilAgents={councilAgents}
        allPhilosophers={allPhilosophers}
        onSelectSingle={(id) => updateActiveThread((t) => ({ ...t, agent: id }))}
        onToggleCouncilAgent={handleToggleCouncilAgent}
        onSelectAllCouncil={() =>
          updateActiveThread((t) => ({
            ...t,
            councilAgents: allPhilosophers.slice(0, 6).map((p) => p.id),
          }))
        }
        onClearCouncil={() =>
          updateActiveThread((t) => ({
            ...t,
            councilAgents: ['socrates'],
          }))
        }
        onDeleteCustom={(id) =>
          setCustomChars((prev) => prev.filter((c) => c.id !== id))
        }
        onOpenAddCharacter={() => setAddCharOpen(true)}
      />

      <LensPopover
        open={lensPopoverOpen}
        onClose={() => setLensPopoverOpen(false)}
        activeLens={lens}
        onSelectLens={(nextLens) =>
          updateActiveThread((t) => ({ ...t, lens: nextLens }))
        }
      />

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
          if (mode === 'council') {
            handleToggleCouncilAgent(char.id);
          } else {
            updateActiveThread((t) => ({ ...t, agent: char.id }));
          }
          pushToast(`Added persona ${char.name}`, 'success');
        }}
      />

      <AddDocModal
        open={addDocOpen}
        onClose={() => setAddDocOpen(false)}
        onAddDoc={(doc) => {
          setProjectDocs((prev) => [doc, ...prev]);
          pushToast(`Attached ${doc.name}`, 'success');
        }}
      />

      <ToastNotice
        toasts={toasts}
        onDismiss={(id) =>
          setToasts((prev) => prev.filter((item) => item.id !== id))
        }
      />
    </section>
  );
};
