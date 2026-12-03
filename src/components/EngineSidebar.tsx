import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Capacitor } from '@capacitor/core';
import { Link } from '../lib/router';
import {
  Archive,
  ArchiveRestore,
  ChevronRight,
  Compass,
  FileSearch,
  FileText,
  KeyRound,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Pin,
  PinOff,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  ConversationThread,
  getTimeBucket,
  ProjectDocument,
  TimeBucketLabel,
} from '../lib/workspaceStore';

interface EngineSidebarProps {
  threads: ConversationThread[];
  activeThreadId: string;
  projectDocs: ProjectDocument[];
  desktopCollapsed: boolean;
  mobileOpen: boolean;
  customCharCount: number;
  mode: 'single' | 'council';
  isLiveConfigured: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  onNewChat: () => void;
  onSelectThread: (id: string) => void;
  onTogglePin: (id: string) => void;
  onRenameThread: (id: string, title: string) => void;
  onToggleArchive: (id: string) => void;
  onDeleteThread: (id: string) => void;
  onSwitchMode: (m: 'single' | 'council') => void;
  onOpenSheet: () => void;
  onOpenAddDocModal: () => void;
  onUploadFile: (file: File) => void;
  onDeleteDoc: (id: string) => void;
  onOpenSettings: () => void;
  onOpenAddCharacter: () => void;
}

const BUCKET_ORDER: TimeBucketLabel[] = [
  'Today',
  'Yesterday',
  'Previous 7 Days',
  'Older',
];

export const EngineSidebar: React.FC<EngineSidebarProps> = ({
  threads,
  activeThreadId,
  projectDocs,
  desktopCollapsed,
  mobileOpen,
  customCharCount,
  mode,
  isLiveConfigured,
  onToggleCollapse,
  onCloseMobile,
  onNewChat,
  onSelectThread,
  onTogglePin,
  onRenameThread,
  onToggleArchive,
  onDeleteThread,
  onSwitchMode,
  onOpenSheet,
  onOpenAddDocModal,
  onUploadFile,
  onDeleteDoc,
  onOpenSettings,
  onOpenAddCharacter,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [menuThreadId, setMenuThreadId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const isNative = Capacitor.isNativePlatform();

  const visibleThreads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return threads.filter((t) => {
      if (!Array.isArray(t.turns) || t.turns.length === 0) return false;
      if (Boolean(t.archived) !== showArchived) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.turns.some((turn) => turn.text.toLowerCase().includes(q))
      );
    });
  }, [threads, searchQuery, showArchived]);

  const pinnedThreads = useMemo(
    () => visibleThreads.filter((t) => t.pinned),
    [visibleThreads]
  );

  const groupedBuckets = useMemo(() => {
    const unpinned = visibleThreads.filter((t) => !t.pinned);
    const groups: { label: TimeBucketLabel; items: ConversationThread[] }[] = [];
    for (const label of BUCKET_ORDER) {
      const items = unpinned.filter((t) => getTimeBucket(t.updatedAt) === label);
      if (items.length > 0) groups.push({ label, items });
    }
    return groups;
  }, [visibleThreads]);

  const archivedCount = useMemo(
    () =>
      threads.filter(
        (t) => Array.isArray(t.turns) && t.turns.length > 0 && Boolean(t.archived)
      ).length,
    [threads]
  );

  const commitRename = (id: string) => {
    const trimmed = draftTitle.trim();
    if (trimmed) {
      onRenameThread(id, trimmed);
    }
    setEditingId(null);
  };

  const renderThreadRow = (t: ConversationThread) => {
    const isActive = t.id === activeThreadId;
    const isEditing = editingId === t.id;
    const isMenuOpen = menuThreadId === t.id;

    return (
      <div key={t.id} data-thread-id={t.id} className="mx-2 space-y-1">
        <div
          className={`group min-h-[44px] sm:min-h-[36px] flex items-center gap-1 pl-3 pr-1.5 py-1 rounded-xl sm:rounded-lg transition-colors duration-150 ${
            isActive
              ? 'bg-[#262624] text-[#f7f6f2]'
              : 'hover:bg-[#1e1e1c] text-[#a3a29a] hover:text-[#f7f6f2]'
          }`}
        >
          {isEditing ? (
            <input
              type="text"
              autoFocus
              value={draftTitle}
              aria-label="Rename conversation title"
              onChange={(e) => setDraftTitle(e.target.value)}
              onBlur={() => commitRename(t.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  commitRename(t.id);
                } else if (e.key === 'Escape') {
                  setEditingId(null);
                }
              }}
              className="rounded-lg flex-1 min-w-0 bg-[#111110] border border-[#2b8bf2] px-2.5 py-1.5 text-[13.5px] text-[#f7f6f2] focus:outline-none"
            />
          ) : (
            <button
              type="button"
              onClick={() => {
                setMenuThreadId(null);
                onSelectThread(t.id);
                onCloseMobile();
              }}
              className="flex-1 min-w-0 min-h-[40px] sm:min-h-[30px] flex items-center gap-1.5 text-left focus:outline-none"
            >
              {t.pinned && (
                <Pin className="w-3 h-3 text-[#2b8bf2] shrink-0" aria-hidden="true" />
              )}
              <span
                className={`block truncate text-[14px] sm:text-[13.5px] leading-snug ${
                  isActive ? 'font-medium text-[#f7f6f2]' : ''
                }`}
              >
                {t.title}
              </span>
            </button>
          )}

          {!isEditing && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setMenuThreadId((prev) => (prev === t.id ? null : t.id));
              }}
              aria-label={`Options for ${t.title}`}
              aria-expanded={isMenuOpen}
              className={`w-9 h-9 sm:w-7 sm:h-7 rounded-lg inline-flex items-center justify-center shrink-0 transition-colors ${
                isMenuOpen
                  ? 'bg-[#2e2e2b] text-[#f7f6f2]'
                  : 'text-[#a3a29a] hover:text-[#f7f6f2] hover:bg-[#2a2a27]'
              }`}
            >
              <MoreHorizontal className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
            </button>
          )}
        </div>

        <AnimatePresence>
          {isMenuOpen && !isEditing && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.16 }}
              className="overflow-hidden px-1 pb-1"
            >
              <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#1a1a18] border border-[#2d2d2a]">
                <button
                  type="button"
                  onClick={() => {
                    onTogglePin(t.id);
                    setMenuThreadId(null);
                  }}
                  className={`h-9 rounded-lg text-[11.5px] inline-flex items-center justify-center gap-1 transition-colors ${
                    t.pinned
                      ? 'text-[#2b8bf2] bg-[#2b8bf2]/10'
                      : 'text-[#c7c5bc] hover:bg-[#242422]'
                  }`}
                >
                  {t.pinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />}
                  <span>{t.pinned ? 'Unpin' : 'Pin'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(t.id);
                    setDraftTitle(t.title);
                    setMenuThreadId(null);
                  }}
                  className="h-9 rounded-lg text-[11.5px] text-[#c7c5bc] hover:bg-[#242422] inline-flex items-center justify-center gap-1 transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onToggleArchive(t.id);
                    setMenuThreadId(null);
                  }}
                  className="h-9 rounded-lg text-[11.5px] text-[#c7c5bc] hover:bg-[#242422] inline-flex items-center justify-center gap-1 transition-colors"
                >
                  {t.archived ? (
                    <ArchiveRestore className="w-3.5 h-3.5" />
                  ) : (
                    <Archive className="w-3.5 h-3.5" />
                  )}
                  <span>{t.archived ? 'Open' : 'Hide'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteThread(t.id);
                    setMenuThreadId(null);
                  }}
                  className="h-9 rounded-lg text-[11.5px] text-[#f2b39c] hover:bg-[#d9603a]/15 inline-flex items-center justify-center gap-1 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  const expandedBody = (
    <div className="flex flex-col h-full bg-[#141413] text-[#f7f6f2]">
      {/* Brand + Collapse Header (Unified Claude/ChatGPT Rail) */}
      <div className="px-3.5 pt-3 pb-1 flex items-center justify-between gap-2 shrink-0">
        <Link
          to={isNative ? '/engine' : '/'}
          onClick={onCloseMobile}
          aria-label="Mocta home"
          className="text-[19px] font-medium tracking-[-0.03em] leading-none text-[#f7f6f2] hover:opacity-80 transition-opacity py-1"
        >
          Mocta
        </Link>
        {mobileOpen ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation drawer"
            className="rounded-xl min-[900px]:hidden w-9 h-9 hover:bg-[#1e1e1c] text-[#a3a29a] hover:text-[#f7f6f2] inline-flex items-center justify-center shrink-0 transition-colors active:scale-95"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
            className="rounded-lg hidden min-[900px]:inline-flex w-8 h-8 hover:bg-[#1e1e1c] text-[#a3a29a] hover:text-[#f7f6f2] items-center justify-center shrink-0 transition-colors"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Top Action Strip */}
      <div className="px-3 py-2 space-y-2 shrink-0">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              onNewChat();
              onCloseMobile();
            }}
            className="flex-1 h-11 sm:h-9 px-3 rounded-xl sm:rounded-lg border border-[#2d2d2a] bg-[#1d1d1b] hover:bg-[#242422] text-[#f7f6f2] text-[13.5px] sm:text-[13px] font-medium inline-flex items-center justify-between transition-colors duration-150 active:scale-[0.98]"
          >
            <span className="inline-flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#2b8bf2]" aria-hidden="true" />
              <span>New Chat</span>
            </span>
            <kbd className="text-[11px] text-[#a3a29a] font-mono hidden sm:inline">N</kbd>
          </button>

          <button
            type="button"
            onClick={() => {
              setSearchOpen((s) => !s);
              window.setTimeout(() => searchInputRef.current?.focus(), 40);
            }}
            title="Search conversations"
            aria-label="Search conversations"
            className={`w-11 h-11 sm:w-9 sm:h-9 rounded-xl sm:rounded-lg border inline-flex items-center justify-center shrink-0 transition-colors active:scale-95 ${
              searchOpen || searchQuery
                ? 'border-[#2b8bf2] bg-[#1d1d1b] text-[#f7f6f2]'
                : 'border-[#2d2d2a] bg-[#1d1d1b] text-[#a3a29a] hover:text-[#f7f6f2]'
            }`}
          >
            <Search className="w-4 h-4" />
          </button>
        </div>

        {(searchOpen || searchQuery) && (
          <div className="relative">
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversations…"
              aria-label="Search conversations"
              className="rounded-lg w-full h-[34px] bg-[#111110] border border-[#2d2d2a] px-2.5 pr-7 text-[13px] text-[#f7f6f2] placeholder:text-[#a3a29a] focus:outline-none focus:border-[#2b8bf2]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[#a3a29a] hover:text-[#f7f6f2]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Scrollable Navigation + Grouped Threads + Project Docs */}
      <div className="flex-1 overflow-y-auto min-h-0" data-lenis-prevent>
        {/* Structured Workspace & Tools Groups */}
        <div className="px-2 py-1.5 space-y-0.5 text-[13px]">
          <div className="text-[11px] font-medium text-[#a3a29a] px-2 pb-1">
            Workspace
          </div>
          <Link
            to="/engines"
            onClick={onCloseMobile}
            className="min-h-[44px] sm:min-h-[34px] flex items-center justify-between px-2.5 py-2 sm:py-1.5 rounded-xl sm:rounded-lg text-[#a3a29a] hover:text-[#f7f6f2] hover:bg-[#1e1e1c] transition-colors"
          >
            <span className="inline-flex items-center gap-2.5 sm:gap-2">
              <Compass className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
              <span>Philosophers</span>
            </span>
            <ChevronRight className="w-3.5 h-3.5 sm:w-3 sm:h-3" aria-hidden="true" />
          </Link>
          <Link
            to="/compliance"
            onClick={onCloseMobile}
            className="min-h-[44px] sm:min-h-[34px] flex items-center justify-between px-2.5 py-2 sm:py-1.5 rounded-xl sm:rounded-lg text-[#a3a29a] hover:text-[#f7f6f2] hover:bg-[#1e1e1c] transition-colors"
          >
            <span className="inline-flex items-center gap-2.5 sm:gap-2">
              <ShieldCheck className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
              <span>Safety &amp; Limits</span>
            </span>
            <ChevronRight className="w-3.5 h-3.5 sm:w-3 sm:h-3" aria-hidden="true" />
          </Link>
          
          
        </div>

        {/* Time-Grouped Conversations */}
        {pinnedThreads.length > 0 && (
          <div className="pt-2">
            <div className="px-3 py-1 text-[11.5px] font-medium text-[#2b8bf2]">
              Pinned
            </div>
            <div>{pinnedThreads.map(renderThreadRow)}</div>
          </div>
        )}

        {groupedBuckets.map((bucket) => (
          <div key={bucket.label} className="pt-2">
            <div className="px-3 py-1 text-[11.5px] font-medium text-[#a3a29a]">
              {bucket.label}
            </div>
            <div>{bucket.items.map(renderThreadRow)}</div>
          </div>
        ))}

        {visibleThreads.length === 0 && (
          <p className="px-3 py-3 text-[12.5px] text-[#a3a29a]">
            {showArchived
              ? 'No archived conversations.'
              : searchQuery.trim()
              ? 'No matching conversations.'
              : 'No conversations yet.'}
          </p>
        )}

        {(archivedCount > 0 || showArchived) && (
          <div className="px-3 py-2 border-t border-[#242422] mt-1">
            <button
              type="button"
              onClick={() => setShowArchived((v) => !v)}
              className="text-[12px] text-[#a3a29a] hover:text-[#f7f6f2] inline-flex items-center gap-1.5"
            >
              <Archive className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {showArchived
                  ? 'Back to active threads'
                  : `Archived (${archivedCount})`}
              </span>
            </button>
          </div>
        )}

        {/* Project Documents */}
        {projectDocs.length > 0 && (
          <div className="mt-3 px-2 space-y-1">
            <div className="px-2 py-1 text-[11.5px] font-medium text-[#a3a29a]">
              Attached ({projectDocs.length})
            </div>
            {projectDocs.map((doc) => (
              <div key={doc.id} className="px-2 py-1.5 rounded-lg bg-[#1a1a18] flex items-center justify-between gap-2">
                <div className="min-w-0 flex items-center gap-2">
                  <FileText className="w-3.5 h-3.5 text-[#2b8bf2] shrink-0" aria-hidden="true" />
                  <span className="text-[12.5px] text-[#f7f6f2] truncate">{doc.name}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteDoc(doc.id)}
                  title="Remove document"
                  aria-label={`Remove document ${doc.name}`}
                  className="w-6 h-6 rounded-md inline-flex items-center justify-center text-[#a3a29a] hover:text-[#d9603a] shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="rounded-lg p-2 border-t border-[#2d2d2a]/60 space-y-0.5 bg-[#141413] shrink-0">
        <button
          type="button"
          onClick={() => {
            onOpenAddCharacter();
            onCloseMobile();
          }}
          className="w-full h-11 sm:h-9 px-2.5 rounded-xl sm:rounded-lg hover:bg-[#1e1e1c] text-[#a3a29a] hover:text-[#f7f6f2] text-[13.5px] sm:text-[13px] flex items-center justify-between transition-colors"
        >
          <span className="inline-flex items-center gap-2.5 sm:gap-2">
            <UserPlus className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[#a3a29a]" aria-hidden="true" />
            <span>Custom Personas</span>
          </span>
          {customCharCount > 0 && (
            <span className="text-[12px] text-[#2b8bf2] tabular">{customCharCount}</span>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            onOpenSettings();
            onCloseMobile();
          }}
          className="w-full h-11 sm:h-9 px-2.5 rounded-xl sm:rounded-lg hover:bg-[#1e1e1c] text-[#a3a29a] hover:text-[#f7f6f2] text-[13.5px] sm:text-[13px] flex items-center justify-between transition-colors"
        >
          <span className="inline-flex items-center gap-2.5 sm:gap-2">
            <SlidersHorizontal className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[#a3a29a]" aria-hidden="true" />
            <span>Settings</span>
          </span>
          <span
            className={`w-2 h-2 rounded-full ${
              isLiveConfigured ? 'bg-[#2f6e49]' : 'bg-[#2d2d2a]'
            }`}
            aria-hidden="true"
          />
        </button>
      </div>
    </div>
  );

  /* Collapsed Icon-Only Navigation Rail on Desktop */
  const collapsedRail = (
    <div className="flex flex-col items-center justify-between h-full py-2.5 bg-[#171716] text-[#f7f6f2]">
      <div className="flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={onToggleCollapse}
          title="Expand sidebar"
          aria-label="Expand sidebar"
          className="rounded-lg w-9 h-9 border border-[#2d2d2a] bg-[#20201e] hover:border-[#f7f6f2]/40 text-[#f7f6f2] inline-flex items-center justify-center"
        >
          <PanelLeftOpen className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onNewChat}
          title="New Chat (N)"
          aria-label="New Chat"
          className="rounded-lg w-9 h-9 border border-[#2d2d2a] bg-[#20201e] hover:border-[#2b8bf2] text-[#2b8bf2] inline-flex items-center justify-center"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            onToggleCollapse();
            setSearchOpen(true);
            window.setTimeout(() => searchInputRef.current?.focus(), 60);
          }}
          title="Search conversations"
          aria-label="Search conversations"
          className="rounded-lg w-9 h-9 border border-[#2d2d2a] bg-[#171716] hover:bg-[#20201e] text-[#a3a29a] hover:text-[#f7f6f2] inline-flex items-center justify-center"
        >
          <Search className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onOpenAddDocModal}
          title="Attach document note"
          aria-label="Attach document note"
          className="rounded-lg w-9 h-9 border border-[#2d2d2a] bg-[#171716] hover:bg-[#20201e] text-[#a3a29a] hover:text-[#f7f6f2] inline-flex items-center justify-center"
        >
          <FileText className="w-4 h-4" />
        </button>
      </div>

      <div className="flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={onOpenAddCharacter}
          title="Custom Personas"
          aria-label="Custom Personas"
          className="rounded-lg w-9 h-9 border border-[#2d2d2a] bg-[#171716] hover:bg-[#20201e] text-[#a3a29a] hover:text-[#f7f6f2] inline-flex items-center justify-center"
        >
          <UserPlus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onOpenSettings}
          title="Settings"
          aria-label="Settings"
          className="rounded-lg w-9 h-9 border border-[#2d2d2a] bg-[#171716] hover:bg-[#20201e] text-[#a3a29a] hover:text-[#f7f6f2] inline-flex items-center justify-center"
        >
          <KeyRound className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside
        aria-label="Conversation history and project documents"
        className={`hidden min-[900px]:block shrink-0 border-r border-[var(--border)] h-full transition-[width] duration-200 ease-sky ${
          desktopCollapsed ? 'w-[52px]' : 'w-[258px]'
        }`}
      >
        {desktopCollapsed ? collapsedRail : expandedBody}
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 min-[900px]:hidden flex overflow-hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="fixed inset-0 bg-black/75 backdrop-blur-[1px]"
              onClick={onCloseMobile}
              aria-hidden="true"
            />
            <motion.aside
              aria-label="Mobile workspace sidebar"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 400, damping: 38, mass: 0.85 }}
              drag="x"
              dragConstraints={{ left: -300, right: 0 }}
              dragElastic={0.04}
              dragDirectionLock
              onDragEnd={(_, info) => {
                if (info.offset.x < -70 || info.velocity.x < -300) {
                  onCloseMobile();
                }
              }}
              className="relative z-10 w-[84vw] max-w-[300px] h-full bg-[#141413] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] flex flex-col border-r border-[#2d2d2a] overscroll-contain shadow-2xl"
            >
              {expandedBody}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
