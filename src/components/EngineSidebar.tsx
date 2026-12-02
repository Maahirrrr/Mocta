import React, { useMemo, useRef, useState } from 'react';
import { Link } from '../lib/router';
import {
  Archive,
  ArchiveRestore,
  ChevronRight,
  Compass,
  FileSearch,
  FileText,
  KeyRound,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Pin,
  PinOff,
  Plus,
  Search,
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
  const [draftTitle, setDraftTitle] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const visibleThreads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return threads.filter((t) => {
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
    () => threads.filter((t) => Boolean(t.archived)).length,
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

    return (
      <div
        key={t.id}
        data-thread-id={t.id}
        className={`group flex items-center gap-1 px-2.5 py-1.5 transition-colors duration-150 ${
          isActive
            ? 'bg-[#20201e] border-l-2 border-l-[#2b8bf2] text-[#f7f6f2]'
            : 'hover:bg-[#1c1c1a] text-[#a3a29a] hover:text-[#f7f6f2]'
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
            className="flex-1 min-w-0 bg-[#111110] border border-[#2b8bf2] px-2 py-1 text-[13px] text-[#f7f6f2] focus:outline-none"
          />
        ) : (
          <button
            type="button"
            onClick={() => {
              onSelectThread(t.id);
              onCloseMobile();
            }}
            className="flex-1 min-w-0 text-left py-0.5 focus:outline-none"
          >
            <span
              className={`block truncate text-[13.5px] leading-snug ${
                isActive ? 'font-medium text-[#f7f6f2]' : ''
              }`}
            >
              {t.title}
            </span>
          </button>
        )}

        {!isEditing && (
          <div
            className={`flex items-center shrink-0 transition-opacity duration-150 ${
              t.pinned
                ? 'opacity-100'
                : 'opacity-80 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100'
            }`}
          >
            <button
              type="button"
              onClick={() => onTogglePin(t.id)}
              title={t.pinned ? 'Unpin' : 'Pin'}
              aria-label={t.pinned ? `Unpin ${t.title}` : `Pin ${t.title}`}
              className={`w-6 h-6 inline-flex items-center justify-center transition-colors ${
                t.pinned ? 'text-[#2b8bf2]' : 'text-[#a3a29a] hover:text-[#f7f6f2]'
              }`}
            >
              {t.pinned ? <PinOff className="w-3 h-3" /> : <Pin className="w-3 h-3" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingId(t.id);
                setDraftTitle(t.title);
              }}
              title="Rename"
              aria-label={`Rename ${t.title}`}
              className="w-6 h-6 inline-flex items-center justify-center text-[#a3a29a] hover:text-[#f7f6f2] transition-colors"
            >
              <Pencil className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => onToggleArchive(t.id)}
              title={t.archived ? 'Restore' : 'Archive'}
              aria-label={t.archived ? `Restore ${t.title}` : `Archive ${t.title}`}
              className="w-6 h-6 inline-flex items-center justify-center text-[#a3a29a] hover:text-[#f7f6f2] transition-colors"
            >
              {t.archived ? (
                <ArchiveRestore className="w-3 h-3" />
              ) : (
                <Archive className="w-3 h-3" />
              )}
            </button>
            <button
              type="button"
              onClick={() => onDeleteThread(t.id)}
              title="Delete"
              aria-label={`Delete ${t.title}`}
              className="w-6 h-6 inline-flex items-center justify-center text-[#a3a29a] hover:text-[#d9603a] transition-colors"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>
    );
  };

  const expandedBody = (
    <div className="flex flex-col h-full bg-[#171716] text-[#f7f6f2]">
      {/* Top Action Strip */}
      <div className="p-3 border-b border-[#2d2d2a] space-y-2 shrink-0">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              onNewChat();
              onCloseMobile();
            }}
            className="flex-1 min-h-[38px] px-3 border border-[#2d2d2a] bg-[#20201e] hover:border-[#f7f6f2]/40 text-[#f7f6f2] text-[13.5px] font-medium inline-flex items-center justify-between transition-colors duration-150"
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
            className={`w-[38px] h-[38px] border inline-flex items-center justify-center shrink-0 transition-colors ${
              searchOpen || searchQuery
                ? 'border-[#2b8bf2] bg-[#20201e] text-[#f7f6f2]'
                : 'border-[#2d2d2a] bg-[#20201e] text-[#a3a29a] hover:text-[#f7f6f2]'
            }`}
          >
            <Search className="w-4 h-4" />
          </button>

          {mobileOpen ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation drawer"
              className="min-[900px]:hidden w-[38px] h-[38px] border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] inline-flex items-center justify-center shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
              className="hidden min-[900px]:inline-flex w-[38px] h-[38px] border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)] items-center justify-center shrink-0"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}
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
              className="w-full h-[34px] bg-[#111110] border border-[#2d2d2a] px-2.5 pr-7 text-[13px] text-[#f7f6f2] placeholder:text-[#a3a29a] focus:outline-none focus:border-[#2b8bf2]"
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
        <div className="px-3 py-2.5 border-b border-[#242422] space-y-1 text-[13px]">
          <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#a3a29a] pb-1">
            Workspace
          </div>
          <Link
            to="/engines"
            onClick={onCloseMobile}
            className="flex items-center justify-between py-1 text-[#a3a29a] hover:text-[#f7f6f2] transition-colors"
          >
            <span className="inline-flex items-center gap-2">
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Explore Engines</span>
            </span>
            <ChevronRight className="w-3 h-3" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => {
              onSwitchMode(mode === 'council' ? 'single' : 'council');
              onCloseMobile();
            }}
            className="w-full flex items-center justify-between py-1 text-[#a3a29a] hover:text-[#f7f6f2] transition-colors"
          >
            <span className="inline-flex items-center gap-2">
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              <span>AI Council</span>
            </span>
            <span
              className={`w-2 h-2 rounded-full ${
                mode === 'council' ? 'bg-[var(--accent)]' : 'bg-[var(--border)]'
              }`}
              title={mode === 'council' ? 'Council active' : '1-on-1 mode'}
            />
          </button>
          <button
            type="button"
            onClick={() => {
              onOpenSheet();
              onCloseMobile();
            }}
            className="w-full flex items-center justify-between py-1 text-[#a3a29a] hover:text-[#f7f6f2] transition-colors"
          >
            <span className="inline-flex items-center gap-2">
              <FileSearch className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Blindspot Analysis</span>
            </span>
          </button>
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
            {showArchived ? 'No archived conversations.' : 'No matching conversations.'}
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
        <div className="border-t border-[#2d2d2a] mt-2">
          <div className="px-3 py-2 flex items-center justify-between gap-2 border-b border-[#242422]">
            <span className="text-[12px] font-medium text-[#a3a29a]">
              Documents ({projectDocs.length})
            </span>
            <div className="flex items-center gap-1">
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.md,.csv,.json,text/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onUploadFile(file);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Upload document"
                aria-label="Upload project document"
                className="px-2 py-1 text-[12px] border border-[#2d2d2a] bg-[#20201e] hover:border-[#f7f6f2]/40 text-[#a3a29a] hover:text-[#f7f6f2] inline-flex items-center gap-1"
              >
                <Upload className="w-3 h-3" />
                <span>File</span>
              </button>
              <button
                type="button"
                onClick={onOpenAddDocModal}
                className="px-2 py-1 text-[12px] border border-[#2d2d2a] bg-[#20201e] hover:border-[#f7f6f2]/40 text-[#f7f6f2]"
              >
                + Note
              </button>
            </div>
          </div>

          {projectDocs.length > 0 ? (
            <div className="divide-y divide-[#242422]">
              {projectDocs.map((doc) => (
                <div key={doc.id} className="px-3 py-2 flex items-center justify-between gap-2">
                  <div className="min-w-0 flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5 text-[#2b8bf2] shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-[13px] text-[#f7f6f2] truncate">{doc.name}</p>
                      <p className="text-[11.5px] text-[#a3a29a] tabular">
                        {(doc.content.length / 1000).toFixed(1)}k chars
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteDoc(doc.id)}
                    title="Remove document"
                    aria-label={`Remove document ${doc.name}`}
                    className="w-6 h-6 inline-flex items-center justify-center text-[#a3a29a] hover:text-[#d9603a] shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="px-3 py-2 text-[12px] text-[#a3a29a]">
              Drop or attach specs &amp; memos.
            </p>
          )}
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="border-t border-[#2d2d2a] divide-y divide-[#242422] bg-[#171716] shrink-0">
        <button
          type="button"
          onClick={() => {
            onOpenAddCharacter();
            onCloseMobile();
          }}
          className="w-full min-h-[40px] px-3 py-2 hover:bg-[#20201e] text-[#f7f6f2] text-[13px] flex items-center justify-between transition-colors"
        >
          <span className="inline-flex items-center gap-2">
            <UserPlus className="w-3.5 h-3.5 text-[#a3a29a]" aria-hidden="true" />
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
          className="w-full min-h-[40px] px-3 py-2 hover:bg-[#20201e] text-[#f7f6f2] text-[13px] flex items-center justify-between transition-colors"
        >
          <span className="inline-flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#a3a29a]" aria-hidden="true" />
            <span>API Keys &amp; Settings</span>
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
          className="w-9 h-9 border border-[#2d2d2a] bg-[#20201e] hover:border-[#f7f6f2]/40 text-[#f7f6f2] inline-flex items-center justify-center"
        >
          <PanelLeftOpen className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onNewChat}
          title="New Chat (N)"
          aria-label="New Chat"
          className="w-9 h-9 border border-[#2d2d2a] bg-[#20201e] hover:border-[#2b8bf2] text-[#2b8bf2] inline-flex items-center justify-center"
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
          className="w-9 h-9 border border-[#2d2d2a] bg-[#171716] hover:bg-[#20201e] text-[#a3a29a] hover:text-[#f7f6f2] inline-flex items-center justify-center"
        >
          <Search className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onOpenAddDocModal}
          title="Attach document note"
          aria-label="Attach document note"
          className="w-9 h-9 border border-[#2d2d2a] bg-[#171716] hover:bg-[#20201e] text-[#a3a29a] hover:text-[#f7f6f2] inline-flex items-center justify-center"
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
          className="w-9 h-9 border border-[#2d2d2a] bg-[#171716] hover:bg-[#20201e] text-[#a3a29a] hover:text-[#f7f6f2] inline-flex items-center justify-center"
        >
          <UserPlus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onOpenSettings}
          title="API Keys & Settings"
          aria-label="API Keys & Settings"
          className="w-9 h-9 border border-[#2d2d2a] bg-[#171716] hover:bg-[#20201e] text-[#a3a29a] hover:text-[#f7f6f2] inline-flex items-center justify-center"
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

      {mobileOpen && (
        <div className="fixed inset-0 z-50 min-[900px]:hidden flex">
          <div
            className="fixed inset-0 bg-black/75"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside
            aria-label="Mobile workspace sidebar"
            className="relative z-10 w-[86vw] max-w-[300px] h-full border-r border-[#2d2d2a]"
          >
            {expandedBody}
          </aside>
        </div>
      )}
    </>
  );
};
