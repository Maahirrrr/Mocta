import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Capacitor } from '@capacitor/core';
import { Keyboard } from '@capacitor/keyboard';
import { Link } from '../lib/router';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  BookmarkPlus,
  Check,
  ChevronDown,
  Columns2,
  Compass,
  Copy,
  FileSearch,
  KeyRound,
  List,
  PanelLeft,
  Paperclip,
  Plus,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Square,
  SquarePen,
  Swords,
  Share2,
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
import { ModelDropdown } from './ModelDropdown';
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
  clearMemoryPatterns,
  FindingClassification,
  generateHandoffPrompt,
  getMemoryConsent,
  getStoredSessionApiKey,
  HandoffTarget,
  loadMemoryPatterns,
  MemoryPattern,
  PromptStyle,
  requestLiveCritique,
  runBlindspotAnalysis,
  setMemoryConsent,
  setStoredSessionApiKey,
} from '../lib/dialectics';
import { trackEvent } from '../lib/analytics';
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
  clearAllLocalData,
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

function classTaxonomyLabel(c: FindingClassification): string {
  switch (c) {
    case 'logical-flaw':
      return 'Pattern: Logical flaw';
    case 'evidence-gap':
      return 'Pattern: Evidence gap';
    case 'cognitive-bias':
      return 'Pattern: Cognitive bias';
    case 'survived':
      return 'Pattern: Thesis survived';
  }
}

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

function getDynamicArenaHeadline(): string {
  const now = new Date();
  const hour = now.getHours();
  let city = "your desk";
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const part = tz.split("/").pop()?.replace(/_/g, " ");
    if (part) city = part;
  } catch {
    // fallback
  }

  const morning = [
    "Morning clarity, zero politeness. What are you betting on today?",
    `Before ${city} moves on, see which assumption breaks first.`,
    "Fresh coffee won’t save a fragile thesis. Put it on the stand.",
  ];
  const afternoon = [
    `Midday in ${city} · audit what you’re still avoiding.`,
    "Polite feedback is expensive. Get the unvarnished counter-case.",
    "One sharp objection now saves months of rebuilding later.",
  ];
  const evening = [
    "End the day with truth, not comfort. State your thesis.",
    `Evening in ${city}. Which belief are you still protecting?`,
    "If your plan can’t survive five minutes here, it won’t survive the market.",
  ];
  const lateNight = [
    "Midnight conviction feels invincible. Let’s test if it survives daylight.",
    "Late-night breakthroughs love flattery. Put yours under cross-examination.",
    `Still awake in ${city}? Stress-test the idea before morning.`,
  ];

  const pool =
    hour >= 5 && hour < 12
      ? morning
      : hour >= 12 && hour < 17
      ? afternoon
      : hour >= 17 && hour < 22
      ? evening
      : lateNight;

  return pool[Math.floor(Math.random() * pool.length)];
}

export const DialecticalEngine: React.FC<DialecticalEngineProps> = ({
  fullPage = false,
}) => {
  const [emptyHeadline] = useState(() => getDynamicArenaHeadline());
  const { setTurns: syncContextTurns, setSnapshot: syncContextSnapshot } =
    useEngineSession();

  const [bootstrap] = useState<{
    threads: ConversationThread[];
    activeId: string;
  }>(() => {
    const saved = loadThreads();
    const SESSION_KEY = 'mocta_session_live_v1';
    let isOngoingSession = false;
    let hasPrefill = false;
    try {
      hasPrefill = Boolean(window.sessionStorage.getItem('mocta_prefill_prompt_v1'));
      isOngoingSession = window.sessionStorage.getItem(SESSION_KEY) === '1';
      if (!isOngoingSession) {
        window.sessionStorage.setItem(SESSION_KEY, '1');
      }
    } catch {
      isOngoingSession = false;
    }

    if (isOngoingSession && !hasPrefill && saved.length > 0) {
      const savedActive = loadActiveThreadId(saved);
      if (savedActive && saved.some((t) => t.id === savedActive)) {
        return { threads: saved, activeId: savedActive };
      }
    }

    const latest = saved[0];
    const freshDraft = createThread({
      title: 'New session',
      mode: latest?.mode || 'council',
      agent: latest?.agent || 'socrates',
      councilAgents: latest?.councilAgents,
      lens: latest?.lens || 'first-principles',
      useSampleSeed: false,
    });
    return { threads: [freshDraft, ...saved], activeId: freshDraft.id };
  });

  const [threads, setThreads] = useState<ConversationThread[]>(() => bootstrap.threads);
  const [activeThreadId, setActiveThreadId] = useState<string>(() => bootstrap.activeId);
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
  const [handoffTarget, setHandoffTarget] = useState<HandoffTarget>('generic');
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
  const [showScrollDown, setShowScrollDown] = useState(false);

  const chatScrollRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const composerFileInputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const swipeTouchStartRef = useRef<{ x: number; y: number } | null>(null);
  const isNative = Capacitor.isNativePlatform();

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
    trackEvent('session_started', { mode, lens });
    // fire once on workspace mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    saveThreads(threads);
  }, [threads]);

  useEffect(() => {
    if (activeThread) {
      if (activeThread.turns.length > 0) {
        saveActiveThreadId(activeThread.id);
      } else {
        saveActiveThreadId('');
      }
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

  useEffect(() => {
    const handleBackButton = (e: Event) => {
      if (settingsOpen) {
        e.preventDefault();
        setSettingsOpen(false);
      } else if (addCharOpen) {
        e.preventDefault();
        setAddCharOpen(false);
      } else if (addDocOpen) {
        e.preventDefault();
        setAddDocOpen(false);
      } else if (personaPopoverOpen) {
        e.preventDefault();
        setPersonaPopoverOpen(false);
      } else if (lensPopoverOpen) {
        e.preventDefault();
        setLensPopoverOpen(false);
      } else if (mobileInspectorOpen) {
        e.preventDefault();
        setMobileInspectorOpen(false);
      } else if (mobileSidebarOpen) {
        e.preventDefault();
        setMobileSidebarOpen(false);
      }
    };
    window.addEventListener('mocta:backbutton', handleBackButton);
    return () => window.removeEventListener('mocta:backbutton', handleBackButton);
  }, [
    settingsOpen,
    addCharOpen,
    addDocOpen,
    personaPopoverOpen,
    lensPopoverOpen,
    mobileInspectorOpen,
    mobileSidebarOpen,
  ]);

  useEffect(() => {
    const scrollToBottom = () => {
      const el = chatScrollRef.current;
      if (!el) return;
      window.setTimeout(() => {
        el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
      }, 60);
    };

    const vv = window.visualViewport;
    const onViewportResize = () => {
      if (document.activeElement === composerRef.current) {
        scrollToBottom();
      }
    };
    vv?.addEventListener('resize', onViewportResize);

    let kbHandle: { remove: () => Promise<void> } | null = null;
    if (isNative) {
      Keyboard.addListener('keyboardDidShow', scrollToBottom)
        .then((handle) => {
          kbHandle = handle;
        })
        .catch(() => {});
    }

    return () => {
      vv?.removeEventListener('resize', onViewportResize);
      if (kbHandle) {
        kbHandle.remove().catch(() => {});
      }
    };
  }, [isNative]);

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
      customChars,
      handoffTarget
    );
  }, [turns, snapshot, promptStyle, apiKey, customChars, handoffTarget]);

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

  const dismissKeyboard = () => {
    composerRef.current?.blur();
    if (isNative) {
      Keyboard.hide().catch(() => {});
    }
  };

  const scrollChatBottom = () => {
    window.setTimeout(() => {
      if (chatScrollRef.current) {
        chatScrollRef.current.scrollTo({
          top: chatScrollRef.current.scrollHeight,
          behavior: 'smooth',
        });
        setShowScrollDown(false);
      }
    }, 30);
  };

  const handleApiKeyChange = (val: string) => {
    const wasEmpty = !apiKey.trim();
    setApiKey(val);
    setStoredSessionApiKey(val);
    if (val.trim()) {
      setApiNotice('');
      setLimitReached(false);
      const prov = detectKeyProvider(val);
      if (wasEmpty) {
        trackEvent('key_added', { provider: prov || 'custom' });
      }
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

  const handleDeleteAllLocalData = () => {
    clearAllLocalData();
    const fresh = createThread({
      title: 'New session',
      mode: 'council',
      agent: 'socrates',
      lens: 'first-principles',
      useSampleSeed: false,
    });
    setThreads([fresh]);
    setActiveThreadId(fresh.id);
    setProjectDocs([]);
    setCustomChars([]);
    setStoredPatterns([]);
    setMemoryOn(false);
    setApiKey('');
    setConvoEnded(false);
    setSettingsOpen(false);
    pushToast('All local Mocta data deleted from this device.', 'success');
  };

  const handleNewChat = () => {
    if (loading) return;
    setConvoEnded(false);
    setCopied(false);
    setApiNotice('');
    setInput('');
    if (composerRef.current) composerRef.current.style.height = 'auto';

    if (activeThread && activeThread.turns.length === 0) {
      composerRef.current?.focus();
      return;
    }

    const fresh = createThread({
      title: 'New session',
      mode,
      agent,
      councilAgents,
      lens,
      useSampleSeed: false,
    });
    setThreads((prev) => [fresh, ...prev.filter((t) => t.turns.length > 0)]);
    setActiveThreadId(fresh.id);
  };

  const handleSelectThread = (id: string) => {
    if (loading) return;
    setThreads((prev) => prev.filter((t) => t.id === id || t.turns.length > 0));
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
      if (file.size > 2 * 1024 * 1024) {
        setApiNotice('File too large (max 2 MB).');
        return;
      }
      const text = await file.text();
      if (!text.trim()) return;
      const safeName = file.name.replace(/[\r\n<>]/g, '').slice(0, 80) || 'document.txt';
      setProjectDocs((prev) => [
        {
          id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: safeName,
          content: text.trim().slice(0, 8000),
          addedAt: Date.now(),
        },
        ...prev,
      ]);
      pushToast(`Attached ${safeName}`, 'success');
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
    trackEvent('user_turn', { mode, lens });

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
        classification: res.hasNotes ? res.classification : undefined,
        hasNotes: res.hasNotes,
        isCrisis: res.isCrisis,
        text: item.text,
        timestamp: nowLabel(),
      }));
      updateActiveThread((t) => ({
        ...t,
        updatedAt: Date.now(),
        turns: [...nextTurns, ...newBotTurns],
        snapshot: res.isCrisis ? t.snapshot : res.snapshot,
        councilSummary: res.councilSummary ?? t.councilSummary,
      }));
      if (res.hasNotes) {
        trackEvent('blindspot_generated', { mode, lens });
      }
      if (memoryOn && !res.isCrisis) setStoredPatterns(loadMemoryPatterns());
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') {
        return;
      }
      if (err instanceof Error && err.message === 'DAILY_LIMIT_REACHED') {
        setLimitReached(true);
        trackEvent('limit_reached', { mode, lens });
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
      trackEvent('handoff_copied', { style: promptStyle, target: handoffTarget });
      pushToast('Portable brief copied to clipboard', 'success');
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      const el = document.getElementById('mocta-portable-prompt') as HTMLTextAreaElement | null;
      if (el) {
        el.select();
        document.execCommand('copy');
        setCopied(true);
        trackEvent('handoff_copied', { style: promptStyle, target: handoffTarget });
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
    trackEvent('handoff_downloaded', { style: promptStyle, target: handoffTarget });
    const blob = new Blob([compiledPrompt], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mocta-brief-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleEndConvo = () => {
    setConvoEnded(true);
    setCopied(false);
    trackEvent('end_convo_clicked', { mode, lens });

    const realTurns = turns.filter((t) => !t.isSample && !t.isCrisis && !t.isError);
    if (
      isLiveConfigured &&
      realTurns.some((t) => t.role === 'user') &&
      !snapshot.falsificationTest48h
    ) {
      runBlindspotAnalysis({
        apiKey,
        turns: realTurns,
        lens,
        agent,
        modelId: settings.modelId,
        customCharacters: customChars,
      })
        .then((fresh) => {
          updateActiveThread((t) => ({ ...t, snapshot: fresh }));
        })
        .catch(() => {
          // keep local snapshot silently if analysis fails
        });
    }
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
      handoffTarget={handoffTarget}
      setHandoffTarget={setHandoffTarget}
      threadTitle={activeThread?.title || 'Idea Stress-Test'}
      compiledPrompt={compiledPrompt}
      promptWordCount={promptWordCount}
      copied={copied}
      onEndConvo={handleEndConvo}
      onCopyPrompt={handleCopyPrompt}
      onDownloadBrief={handleDownloadBrief}
      onNewChat={handleNewChat}
      onCollapse={() => {
        setDesktopInspectorOpen(false);
        setMobileInspectorOpen(false);
      }}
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
            ? 'flex-1 min-h-0 h-full overflow-hidden flex flex-col lg:flex-row w-full'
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
          onOpenSettings={() => {
            dismissKeyboard();
            setSettingsOpen(true);
          }}
          onOpenAddCharacter={() => {
            dismissKeyboard();
            setAddCharOpen(true);
          }}
        />

        {/* Zone 2: Center Main Conversation Workspace */}
        <div
          onTouchStart={(e) => {
            if (mobileSidebarOpen || window.innerWidth >= 900) return;
            const t = e.touches[0];
            if (t) {
              swipeTouchStartRef.current = { x: t.clientX, y: t.clientY };
            }
          }}
          onTouchEnd={(e) => {
            const start = swipeTouchStartRef.current;
            swipeTouchStartRef.current = null;
            const t = e.changedTouches[0];
            if (!start || !t) return;
            const deltaX = t.clientX - start.x;
            const deltaY = t.clientY - start.y;

            if (deltaX > 65 && Math.abs(deltaY) < 48 && start.x >= 12 && start.x <= 220) {
              dismissKeyboard();
              setMobileSidebarOpen(true);
            } else if (deltaX < -50 && Math.abs(deltaY) < 48) {
              const wasTyping = document.activeElement === composerRef.current;
              dismissKeyboard();
              if (!wasTyping) {
                setMobileInspectorOpen(true);
              }
            }
          }}
          className="flex-1 min-w-0 min-h-0 h-full overflow-hidden flex flex-col bg-[#171716] relative"
        >
          {/* Minimal Top Header */}
          <div className="px-2.5 sm:px-5 h-[52px] bg-[var(--bg)] border-b border-[#242422]/70 sm:border-b-0 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <button
                type="button"
                onClick={() => {
                  dismissKeyboard();
                  if (window.innerWidth < 900) {
                    setMobileSidebarOpen((v) => !v);
                  } else {
                    setSidebarCollapsed((v) => !v);
                  }
                }}
                aria-label="Toggle navigation sidebar"
                title="Toggle sidebar"
                className="min-[900px]:hidden w-10 h-10 rounded-xl hover:bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)] inline-flex items-center justify-center shrink-0 transition-colors active:scale-95"
              >
                <PanelLeft className="w-[18px] h-[18px]" />
              </button>

              {turns.length > 0 ? (
                <span className="text-[14px] font-medium text-[var(--text)] truncate max-w-[140px] sm:max-w-[300px]">
                  {activeThread?.title || "New session"}
                </span>
              ) : (
                <span className="min-[900px]:hidden text-[15px] font-medium tracking-[-0.02em] text-[#c7c5bc]">
                  Mocta
                </span>
              )}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  dismissKeyboard();
                  setPersonaPopoverOpen(true);
                }}
                aria-label="Select council philosophers"
                className="h-10 sm:h-8 pl-2 pr-2.5 rounded-xl sm:rounded-lg hover:bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)] text-[12.5px] font-medium inline-flex items-center gap-1.5 sm:gap-2 whitespace-nowrap transition-colors active:scale-95"
              >
                <span className="flex items-center -space-x-1.5">
                  {activeParticipants.slice(0, 3).map((p) => (
                    <PhilosopherAvatar
                      key={p.profile.id}
                      id={p.profile.id}
                      name={p.profile.name}
                      size={18}
                      className="ring-1 ring-[var(--bg)]"
                    />
                  ))}
                </span>
                <span>
                  {mode === "council"
                    ? `Council · ${councilAgents.length}`
                    : activeSingleProfile.name}
                </span>
                <ChevronDown className="w-3.5 h-3.5 opacity-70" />
              </button>

              {turns.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    dismissKeyboard();
                    handleNewChat();
                  }}
                  title="New Chat"
                  aria-label="New Chat"
                  className="min-[900px]:hidden w-10 h-10 rounded-xl hover:bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)] inline-flex items-center justify-center shrink-0 transition-colors active:scale-95"
                >
                  <SquarePen className="w-[17px] h-[17px]" />
                </button>
              )}

              {fullPage && !isNative && (
                <Link
                  to="/"
                  className="h-8 px-2.5 rounded-lg border border-[#2d2d2a] bg-[#1a1a18] hover:bg-[#242422] text-[12.5px] text-[var(--text-muted)] hover:text-[var(--text)] inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>Home</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>

          {/* Secondary Studio Bar: Lens selector + Mobile Blindspot Sheet pill */}
          <div className="px-3 sm:px-5 h-10 bg-[#141413]/75 border-b border-[#242422] flex items-center justify-between gap-2 shrink-0 text-[12px]">
            <button
              type="button"
              onClick={() => {
                dismissKeyboard();
                setLensPopoverOpen(true);
              }}
              aria-label={`Select reasoning lens: ${activeLensMeta.label}`}
              className="h-7 px-2.5 rounded-full border border-[#2d2d2a] bg-[#1b1b19] hover:border-[#3d3d39] text-[#c7c5bc] hover:text-[#f7f6f2] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors active:scale-95 min-w-0"
            >
              <Compass className="w-3.5 h-3.5 text-[#2b8bf2] shrink-0" />
              <span className="text-[#a3a29a] hidden sm:inline">Lens:</span>
              <span className="font-medium text-[#f7f6f2] truncate max-w-[140px] sm:max-w-none">
                {activeLensMeta.label}
              </span>
              <ChevronDown className="w-3 h-3 opacity-70 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => {
                dismissKeyboard();
                if (window.innerWidth < 1280) {
                  setMobileInspectorOpen((v) => !v);
                } else {
                  setDesktopInspectorOpen((v) => !v);
                }
              }}
              aria-label="Open Blindspot Sheet and End Convo"
              className="xl:hidden h-7 px-2.5 rounded-full border border-[#2d2d2a] bg-[#1b1b19] hover:border-[#2b8bf2]/70 text-[#c7c5bc] hover:text-[#f7f6f2] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors active:scale-95 shrink-0"
            >
              <FileSearch className="w-3.5 h-3.5 text-[#2b8bf2] shrink-0" />
              <span>Blindspot Sheet</span>
              {(snapshot.loadBearingAssumptions.length > 0 || Boolean(snapshot.falsificationTest48h)) && (
                <span className="px-1.5 py-0.2 rounded-full bg-[#2b8bf2]/20 text-[#2b8bf2] text-[10.5px] font-medium tabular">
                  {snapshot.loadBearingAssumptions.length}
                </span>
              )}
            </button>
          </div>

          {/* Mobile / Tablet Inspector Overlay Switch (< 1280px) */}
          {mobileInspectorOpen && (
            <div className="xl:hidden flex-1 min-h-0 overflow-hidden bg-[var(--bg)]">
              {inspectorNode}
            </div>
          )}

          {/* Main Readable Stream + Composer */}
          <div
            className={`${
              mobileInspectorOpen ? 'hidden xl:flex' : 'flex'
            } flex-col flex-1 min-h-0 relative`}
          >
            <div
              ref={chatScrollRef}
              data-lenis-prevent
              onScroll={(e) => {
                const el = e.currentTarget;
                const dist = el.scrollHeight - el.scrollTop - el.clientHeight;
                setShowScrollDown(dist > 140 && turns.length > 0);
              }}
              className="arena-scroll arena-scroll-fade flex-1 min-h-0 overflow-y-auto px-3 sm:px-8 pb-4 sm:pb-6 flex flex-col sm:[scrollbar-gutter:stable]"
            >
              <div className="max-w-[740px] w-full mx-auto flex-1 flex flex-col">
                {turns.length === 0 ? (
                  /* Calm ChatGPT/Claude-inspired Empty State + Low-Load Quick Starters */
                  <div className="my-auto py-6 space-y-5 px-2">
                    <div className="space-y-2 text-center max-w-[36ch] mx-auto">
                      <h1 className="font-serif-editorial text-[clamp(25px,5.5vw,38px)] leading-[1.08] tracking-[-0.03em] text-[var(--text)]">
                        {emptyHeadline}
                      </h1>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-2 max-w-[540px] mx-auto pt-1">
                      {[
                        {
                          label: 'SaaS before users?',
                          prompt:
                            'Should I build a B2B SaaS MVP for 3 months before talking to any paying customers?',
                        },
                        {
                          label: 'Quit job to build?',
                          prompt:
                            'Should I quit my job right now to build my startup idea full-time with zero revenue?',
                        },
                        {
                          label: 'Should I do an MBA?',
                          prompt:
                            'Is a ₹25L two-year MBA worth it compared to spending those two years building or shipping?',
                        },
                        {
                          label: 'Raise money now?',
                          prompt:
                            'Should we raise a pre-seed round right now before proving customer willingness to pay?',
                        },
                        {
                          label: 'UI-only growth?',
                          prompt:
                            'Can our product grow purely through clean design and organic word-of-mouth with no sales outreach?',
                        },
                        {
                          label: 'Is my thesis falsifiable?',
                          prompt:
                            'Audit whether my core thesis has a real 48-hour falsification test or if I am protecting it.',
                        },
                      ].map((starter) => (
                        <button
                          key={starter.label}
                          type="button"
                          onClick={() => {
                            setInput(starter.prompt);
                            window.setTimeout(() => composerRef.current?.focus(), 20);
                          }}
                          className="px-3.5 py-2 rounded-full border border-[#2d2d2a] bg-[#1b1b19] hover:bg-[#232321] text-[12.5px] text-[#c7c5bc] hover:text-[#f7f6f2] transition-colors active:scale-95"
                        >
                          {starter.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="pt-4 pb-10 space-y-5">
                    {conversationBlocks.map((block) => {
                      if (block.type === 'user') {
                        return (
                          <div key={block.turn.id} className="flex justify-end arena-fade-in">
                            <div
                              title={`You · ${block.turn.timestamp}`}
                              className="max-w-[84%] sm:max-w-[72%] px-4 py-2.5 rounded-[20px] rounded-br-[6px] bg-[#262624] text-[#f7f6f2] text-[15px] leading-[1.52] whitespace-pre-line break-words"
                            >
                              {block.turn.text}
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
                            <div className="px-3.5 py-2 rounded-xl border border-[#2d2d2a] bg-[#1a1a18] flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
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

                              </div>

                              <div className="hidden md:flex items-center gap-1.5 shrink-0">
                                <div className="inline-flex rounded-lg p-0.5 border border-[#2d2d2a] bg-[#141413]">
                                  <button
                                    type="button"
                                    onClick={() => setCouncilViewMode('sequence')}
                                    aria-label="Sequence view"
                                    className={`px-2.5 py-1 rounded-md text-[12px] inline-flex items-center gap-1.5 transition-colors ${
                                      councilViewMode === 'sequence'
                                        ? 'bg-[#262624] text-[#f7f6f2] font-medium'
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
                                    className={`px-2.5 py-1 rounded-md text-[12px] inline-flex items-center gap-1.5 transition-colors ${
                                      councilViewMode === 'compare'
                                        ? 'bg-[#262624] text-[#f7f6f2] font-medium'
                                        : 'text-[#a3a29a]'
                                    }`}
                                  >
                                    <Columns2 className="w-3 h-3" />
                                    <span>Compare</span>
                                  </button>
                                </div>

                                
                              </div>
                            </div>
                          )}

                          {!isCollapsed && (
                            <div
                              className={
                                isMulti && councilViewMode === 'compare'
                                  ? 'grid grid-cols-1 md:grid-cols-2 gap-3'
                                  : isMulti
                                  ? 'relative pl-3 sm:pl-4 border-l border-[#2d2d2a] space-y-5'
                                  : 'divide-y divide-[var(--border)]/60'
                              }
                            >
                              {block.turns.map((turn, tIdx) => {
                                const philosopher = turn.agent
                                  ? getPhilosopherProfile(turn.agent, customChars)
                                  : null;
                                const showClass =
                                  Boolean(turn.hasNotes) &&
                                  !turn.isCrisis &&
                                  !turn.isError &&
                                  Boolean(turn.classification) &&
                                  (tIdx === 0 ||
                                    block.turns[tIdx - 1]?.classification !==
                                      turn.classification);
                                return (
                                  <motion.article
                                    key={turn.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{
                                      duration: 0.28,
                                      delay: Math.min(tIdx * 0.08, 0.36),
                                      ease: [0.16, 1, 0.3, 1],
                                    }}
                                    className={`group transition-colors ${
                                      isMulti && councilViewMode === 'compare'
                                        ? 'rounded-xl border border-[var(--border)] p-4 bg-[#1a1a18]'
                                        : isMulti
                                        ? 'py-2'
                                        : 'py-4'
                                    }`}
                                  >
                                      {/* Unified Aligned Column (Avatar left, Low-Load Name + Prose + Single-Row Actions right) */}
                                      <div className="flex items-start gap-2.5 sm:gap-3">
                                        <PhilosopherAvatar
                                          id={philosopher?.id || 'socrates'}
                                          name={philosopher?.name || 'Mocta'}
                                          size={28}
                                          className="mt-0.5 shrink-0"
                                        />
                                        <div className="flex-1 min-w-0">
                                          <div className="flex items-center justify-between gap-2 mb-1">
                                            <div className="flex items-baseline gap-1.5 min-w-0">
                                              <span className="font-serif-editorial text-[16.5px] sm:text-[18px] leading-tight text-[var(--text)] truncate">
                                                {philosopher ? philosopher.name : 'Mocta'}
                                              </span>
                                              {philosopher && (
                                                <span className="text-[11.5px] text-[var(--text-muted)] truncate">
                                                  · {philosopher.methodTag}
                                                </span>
                                              )}
                                            </div>

                                            {showClass && turn.classification && (
                                              <span className="text-[11px] font-medium text-[var(--accent)] whitespace-nowrap shrink-0">
                                                {classTaxonomyLabel(turn.classification)}
                                              </span>
                                            )}
                                          </div>

                                          <div className="text-[15px] sm:text-[15.5px] leading-[1.62] text-[var(--text)] whitespace-pre-line break-words max-w-[66ch]">
                                            {turn.text}
                                          </div>
                                        </div>
                                      </div>

                                      {/* Single-Row Compact Non-Wrapping Touch-Friendly Actions */}
                                      <div className="pl-[36px] sm:pl-[40px] mt-1.5 flex items-center gap-1 sm:gap-2 flex-nowrap overflow-x-auto text-[12px] text-[var(--text-muted)] opacity-90 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100 transition-opacity duration-150">
                                        <button
                                          type="button"
                                          onClick={() => handleCopyTurn(turn)}
                                          className="min-h-[36px] px-2.5 rounded-xl hover:bg-[#222220] active:bg-[#262624] whitespace-nowrap shrink-0 hover:text-[#f7f6f2] inline-flex items-center gap-1.5 transition-colors"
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
                                            className="min-h-[36px] px-2.5 rounded-xl hover:bg-[#222220] active:bg-[#262624] whitespace-nowrap shrink-0 hover:text-[#f7f6f2] inline-flex items-center gap-1.5 disabled:opacity-40 transition-colors"
                                          >
                                            <RefreshCw className="w-3.5 h-3.5" />
                                            <span>Retry</span>
                                          </button>
                                        )}

                                        <button
                                          type="button"
                                          onClick={() =>
                                            handlePrefillFollowUp(
                                              `Challenge ${philosopher?.name || 'Mocta'}: `
                                            )
                                          }
                                          className="min-h-[36px] px-2.5 rounded-xl hover:bg-[#222220] active:bg-[#262624] whitespace-nowrap shrink-0 hover:text-[#f7f6f2] inline-flex items-center gap-1.5 transition-colors"
                                        >
                                          <Swords className="w-3.5 h-3.5" />
                                          <span>Challenge</span>
                                        </button>

                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleSaveInsight(
                                              turn,
                                              philosopher?.name || 'Mocta'
                                            )
                                          }
                                          className="min-h-[36px] px-2.5 rounded-xl hover:bg-[#222220] active:bg-[#262624] whitespace-nowrap shrink-0 hover:text-[#f7f6f2] inline-flex items-center gap-1.5 transition-colors"
                                        >
                                          <BookmarkPlus className="w-3.5 h-3.5" />
                                          <span>Save</span>
                                        </button>
                                      </div>
                                  </motion.article>
                                );
                              })}
                            </div>
                          )}

                          {isMulti && block.isLatest && activeThread?.councilSummary && !loading && (
                            <div className="px-3.5 py-2.5 border-l-2 border-l-[var(--accent)] bg-[#1a1a18] text-[13px] text-[#d8d7cf]">
                              <span className="text-[11px] uppercase tracking-[0.06em] text-[var(--accent)] font-medium mr-2">
                                Council Takeaway
                              </span>
                              <span>{activeThread.councilSummary}</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Animated Thinking / Council Deliberation Indicator */}
                {loading && (
                  <motion.div
                    role="status"
                    aria-live="polite"
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    className="pb-5"
                  >
                    {mode === 'council' ? (
                      <VoiceChatDisclosure
                        participants={activeParticipants}
                        isThinking={true}
                        modelLabel={activeModelOption?.label || settings.modelId}
                        defaultOpen={false}
                      />
                    ) : (
                      <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-[#1a1a18] border border-[#2d2d2a] shadow-sm">
                        <PhilosopherAvatar
                          id={activeSingleProfile.id}
                          name={activeSingleProfile.name}
                          size={20}
                          className="ring-1 ring-[#2b8bf2]/60"
                        />
                        <span className="text-[12.5px] text-[var(--text)]">
                          {activeSingleProfile.name} is thinking…
                        </span>
                        <span className="inline-flex items-end gap-[2px] h-3" aria-hidden="true">
                          <span style={{ animationDelay: '0s' }} className="mocta-eq-bar w-[2px] h-full rounded-full bg-[#2b8bf2]" />
                          <span style={{ animationDelay: '0.18s' }} className="mocta-eq-bar w-[2px] h-full rounded-full bg-[#2b8bf2]" />
                          <span style={{ animationDelay: '0.36s' }} className="mocta-eq-bar w-[2px] h-full rounded-full bg-[#2b8bf2]" />
                        </span>
                      </div>
                    )}
                  </motion.div>
                )}

                {apiNotice && (
                  <div
                    role="alert"
                    className="mb-4 rounded-2xl text-[13.5px] text-[#f2b39c] bg-[#20201e] border border-[#d9603a]/60 px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    <span>{apiNotice}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSettingsOpen(true)}
                        className="text-[13px] font-medium text-[#2b8bf2] hover:bg-[#2b8bf2]/10 rounded-xl min-h-[38px] px-3 transition-colors"
                      >
                        Settings
                      </button>
                      {limitReached && (
                        <button
                          type="button"
                          onClick={openWaitlistFromNotice}
                          className="text-[13px] font-medium bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] rounded-xl min-h-[38px] px-3.5 transition-colors"
                        >
                          Waitlist
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Floating Scroll-to-Bottom Pill (ChatGPT/Claude style) */}
            <AnimatePresence>
              {showScrollDown && (
                <motion.button
                  type="button"
                  initial={{ opacity: 0, y: 8, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.9 }}
                  transition={{ duration: 0.16 }}
                  onClick={scrollChatBottom}
                  aria-label="Scroll to bottom"
                  className="absolute bottom-[112px] left-1/2 -translate-x-1/2 z-40 w-9 h-9 rounded-full bg-[#222220]/95 backdrop-blur-md border border-[#3a3a36] text-[#f7f6f2] shadow-xl inline-flex items-center justify-center active:scale-95"
                >
                  <ArrowDown className="w-4 h-4" />
                </motion.button>
              )}
            </AnimatePresence>

            {/* Anchored Composer — ChatGPT/Claude-inspired expandable pill bar */}
            <div className="relative z-30 shrink-0 bg-[var(--bg)] px-3 sm:px-8 pb-3 sm:pb-4 pt-1 sm:[scrollbar-gutter:stable]">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitThesisOrReply();
                }}
                onClick={(e) => {
                  if (e.target === e.currentTarget) {
                    composerRef.current?.focus();
                  }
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
                className={`max-w-[740px] w-full mx-auto rounded-[24px] border px-3.5 py-2.5 sm:px-4 sm:py-3 shadow-[0_6px_28px_rgba(0,0,0,0.45)] transition-colors duration-150 ${
                  isDraggingDoc
                    ? 'border-[var(--accent)] bg-[var(--accent-tint)]'
                    : 'border-[#2f2f2b] focus-within:border-[#4b4b46] bg-[#1e1e1c]'
                }`}
              >
                <textarea
                  ref={composerRef}
                  rows={1}
                  value={input}
                  disabled={loading}
                  enterKeyHint="send"
                  onFocus={scrollChatBottom}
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
                  placeholder="Ask anything or state a thesis…"
                  aria-label="Enter thesis or response"
                  className="arena-scroll w-full min-h-[38px] max-h-[140px] resize-none bg-transparent px-1 py-1 text-[15.5px] leading-relaxed text-[var(--text)] placeholder:text-[var(--text-muted)]/70 disabled:opacity-50 focus:outline-none"
                />

                <div className="mt-1.5 flex items-center justify-between gap-1.5 sm:gap-2">
                  <div className="flex items-center gap-1 sm:gap-1.5 text-[12px] sm:text-[12.5px] shrink-0">
                    <input
                      ref={composerFileInputRef}
                      type="file"
                      accept=".txt,.md,.csv,.json,.pdf"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleUploadFile(file);
                        e.target.value = "";
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        dismissKeyboard();
                        composerFileInputRef.current?.click();
                      }}
                      title="Upload file"
                      aria-label="Upload file"
                      className="w-9 h-9 rounded-full hover:bg-[var(--surface-2)] text-[var(--text-muted)] hover:text-[var(--text)] inline-flex items-center justify-center transition-colors active:scale-95 shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                    </button>

                    <div className="inline-flex items-center rounded-full bg-[#151513] p-0.5 border border-[var(--border)]">
                      {(['single', 'council'] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => updateActiveThread((t) => ({ ...t, mode: m }))}
                          className={`relative px-2.5 py-1 rounded-full text-[12px] transition-colors duration-200 whitespace-nowrap ${
                            mode === m
                              ? 'text-[#ffffff] font-medium'
                              : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                          }`}
                        >
                          {mode === m && (
                            <motion.span
                              layoutId="composer-mode-pill"
                              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                              className="absolute inset-0 rounded-full bg-[#2b8bf2]"
                              aria-hidden="true"
                            />
                          )}
                          <span className="relative z-10">
                            {m === 'single' ? '1-on-1' : 'Council'}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 min-w-0 ml-auto shrink-0">
                    <ModelDropdown
                      value={settings.modelId}
                      onChange={(id) =>
                        setSettings((prev) => ({ ...prev, modelId: id }))
                      }
                    />

                    

                    {loading ? (
                      <button
                        type="button"
                        onClick={stopGeneration}
                        aria-label="Stop"
                        className="w-9 h-9 rounded-full border border-[#d9603a] bg-[#231915] text-[#f2b39c] inline-flex items-center justify-center transition-colors shrink-0 active:scale-95"
                      >
                        <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={!input.trim()}
                        aria-label="Send"
                        className={`w-9 h-9 rounded-full inline-flex items-center justify-center transition-colors disabled:opacity-35 shrink-0 active:scale-95 ${
                          input.trim()
                            ? 'bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#ffffff]'
                            : 'bg-[#2a2a27] text-[var(--text-muted)]'
                        }`}
                      >
                        <ArrowUp className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </form>
              <p className="max-w-[740px] w-full mx-auto text-center text-[11px] text-[#a3a29a]/75 pt-1.5">
                AI character. It can be wrong. Not professional advice.
              </p>
            </div>
          </div>
        </div>

        {/* Zone 3: Desktop Blindspot Sheet & End Convo Panel */}
        {desktopInspectorOpen && (
          <aside
            aria-label="Blindspot Sheet and Export Panel"
            className="hidden xl:flex flex-col w-[360px] shrink-0 border-l border-[#2d2d2a] h-full min-h-0 bg-[var(--bg)]"
          >
            {inspectorNode}
          </aside>
        )}

        </div>

      <PersonaPopover
        open={personaPopoverOpen}
        onClose={() => setPersonaPopoverOpen(false)}
        mode={mode}
        agent={agent}
        councilAgents={councilAgents}
        allPhilosophers={allPhilosophers}
        onSelectSingle={(id) => {
          updateActiveThread((t) => ({ ...t, mode: "single", agent: id }));
          setPersonaPopoverOpen(false);
        }}
        onToggleCouncilAgent={handleToggleCouncilAgent}
        onSelectAllCouncil={() =>
          updateActiveThread((t) => ({
            ...t,
            councilAgents: allPhilosophers.map((p) => p.id),
          }))
        }
        onClearCouncil={() =>
          updateActiveThread((t) => ({
            ...t,
            councilAgents: ["socrates"],
          }))
        }
        onDeleteCustom={(id) => {
          setCustomChars((prev) => prev.filter((c) => c.id !== id));
        }}
        onOpenAddCharacter={() => {
          setPersonaPopoverOpen(false);
          setAddCharOpen(true);
        }}
        onSwitchMode={(m) => updateActiveThread((t) => ({ ...t, mode: m }))}
      />

      <LensPopover
        open={lensPopoverOpen}
        onClose={() => setLensPopoverOpen(false)}
        activeLens={lens}
        onSelectLens={(nextLens) => {
          updateActiveThread((t) => ({ ...t, lens: nextLens }));
        }}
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
        onDeleteAllLocalData={handleDeleteAllLocalData}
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
