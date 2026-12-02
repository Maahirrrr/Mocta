import React, { useRef, useState } from 'react';
import {
  FileText,
  MessageSquarePlus,
  Pencil,
  Pin,
  PinOff,
  SlidersHorizontal,
  Trash2,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import { ConversationThread, ProjectDocument } from '../lib/workspaceStore';

interface EngineSidebarProps {
  threads: ConversationThread[];
  activeThreadId: string;
  projectDocs: ProjectDocument[];
  desktopCollapsed: boolean;
  mobileOpen: boolean;
  customCharCount: number;
  onCloseMobile: () => void;
  onNewChat: () => void;
  onSelectThread: (id: string) => void;
  onTogglePin: (id: string) => void;
  onRenameThread: (id: string, title: string) => void;
  onDeleteThread: (id: string) => void;
  onOpenAddDocModal: () => void;
  onUploadFile: (file: File) => void;
  onDeleteDoc: (id: string) => void;
  onOpenSettings: () => void;
  onOpenAddCharacter: () => void;
}

export const EngineSidebar: React.FC<EngineSidebarProps> = ({
  threads,
  activeThreadId,
  projectDocs,
  desktopCollapsed,
  mobileOpen,
  customCharCount,
  onCloseMobile,
  onNewChat,
  onSelectThread,
  onTogglePin,
  onRenameThread,
  onDeleteThread,
  onOpenAddDocModal,
  onUploadFile,
  onDeleteDoc,
  onOpenSettings,
  onOpenAddCharacter,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const pinnedThreads = threads.filter((t) => t.pinned);
  const recentThreads = threads.filter((t) => !t.pinned);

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
    const realCount = t.turns.filter((x) => !x.isSample && x.role === 'user').length;

    return (
      <div
        key={t.id}
        data-thread-id={t.id}
        className={`group flex items-center gap-1 border-b border-[#252522] px-2 py-1.5 transition-colors ${
          isActive ? 'bg-[#20201e] border-l-2 border-l-[#2b8bf2]' : 'hover:bg-[#1b1b19]'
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
            className="flex-1 min-w-0 bg-[#111110] border border-[#2b8bf2] px-2 py-1 text-[14px] text-[#f7f6f2] focus:outline-none"
          />
        ) : (
          <button
            type="button"
            onClick={() => {
              onSelectThread(t.id);
              onCloseMobile();
            }}
            className="flex-1 min-w-0 text-left py-1.5 px-1 flex flex-col gap-0.5 focus:outline-none"
          >
            <span
              className={`block truncate text-[14px] leading-snug ${
                isActive ? 'font-semibold text-[#f7f6f2]' : 'text-[#d5d4cc]'
              }`}
            >
              {t.title}
            </span>
            <span className="text-[12px] text-[#a3a29a] tabular">
              {realCount > 0 ? `${realCount} prompt${realCount === 1 ? '' : 's'}` : 'Sample thread'} ·{' '}
              {t.mode === 'council' ? 'Council' : '1-on-1'}
            </span>
          </button>
        )}

        {!isEditing && (
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => onTogglePin(t.id)}
              title={t.pinned ? 'Unpin conversation' : 'Pin conversation'}
              aria-label={t.pinned ? `Unpin ${t.title}` : `Pin ${t.title}`}
              className={`w-8 h-9 inline-flex items-center justify-center transition-colors ${
                t.pinned ? 'text-[#2b8bf2]' : 'text-[#a3a29a] hover:text-[#f7f6f2]'
              }`}
            >
              {t.pinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingId(t.id);
                setDraftTitle(t.title);
              }}
              title="Rename conversation"
              aria-label={`Rename ${t.title}`}
              className="w-8 h-9 inline-flex items-center justify-center text-[#a3a29a] hover:text-[#f7f6f2] transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDeleteThread(t.id)}
              title="Delete conversation"
              aria-label={`Delete ${t.title}`}
              className="w-8 h-9 inline-flex items-center justify-center text-[#a3a29a] hover:text-[#FFD0B8] transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    );
  };

  const sidebarBody = (
    <div className="flex flex-col h-full bg-[#141413] text-[#f7f6f2]">
      {/* New Chat Button */}
      <div className="p-3 border-b border-[#2d2d2a] flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            onCloseMobile();
          }}
          className="flex-1 min-h-[42px] px-3 py-2 rounded-lg bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] text-[14px] font-medium inline-flex items-center justify-center gap-2 transition-colors"
        >
          <MessageSquarePlus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>New Chat</span>
        </button>
        {mobileOpen && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close workspace sidebar"
            className="lg:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center border border-[#2d2d2a] bg-[#20201e] text-[#f7f6f2]"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Scrollable History + Project Docs */}
      <div className="flex-1 overflow-y-auto min-h-0" data-lenis-prevent>
        {pinnedThreads.length > 0 && (
          <div>
            <div className="px-3 py-2 text-[12px] font-semibold uppercase tracking-[0.06em] text-[#2b8bf2] bg-[#181816] border-b border-[#252522]">
              Pinned ({pinnedThreads.length})
            </div>
            <div>{pinnedThreads.map(renderThreadRow)}</div>
          </div>
        )}

        <div>
          <div className="px-3 py-2 text-[12px] font-semibold uppercase tracking-[0.06em] text-[#a3a29a] bg-[#181816] border-b border-[#252522]">
            History ({recentThreads.length})
          </div>
          {recentThreads.length > 0 ? (
            <div>{recentThreads.map(renderThreadRow)}</div>
          ) : (
            <p className="px-3 py-3 text-[13px] text-[#a3a29a]">
              No unpinned conversations yet.
            </p>
          )}
        </div>

        {/* Project Documents Section */}
        <div className="border-t border-[#2d2d2a] mt-2">
          <div className="px-3 py-2.5 flex items-center justify-between gap-2 bg-[#181816] border-b border-[#252522]">
            <span className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#a3a29a]">
              Project Docs ({projectDocs.length})
            </span>
            <div className="flex items-center gap-1.5">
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
                title="Upload .txt, .md, .csv or .json document"
                aria-label="Upload project document"
                className="px-2 py-1 text-[12px] font-medium border border-[#2d2d2a] bg-[#20201e] hover:text-[#f7f6f2] text-[#a3a29a] inline-flex items-center gap-1"
              >
                <Upload className="w-3 h-3" />
                <span>File</span>
              </button>
              <button
                type="button"
                onClick={onOpenAddDocModal}
                className="px-2 py-1 text-[12px] font-medium border border-[#2d2d2a] bg-[#20201e] hover:text-[#f7f6f2] text-[#f7f6f2]"
              >
                + Note
              </button>
            </div>
          </div>

          {projectDocs.length > 0 ? (
            <div className="divide-y divide-[#252522]">
              {projectDocs.map((doc) => (
                <div key={doc.id} className="px-3 py-2 flex items-center justify-between gap-2">
                  <div className="min-w-0 flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5 text-[#2b8bf2] shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-[13px] text-[#f7f6f2] truncate">{doc.name}</p>
                      <p className="text-[12px] text-[#a3a29a] tabular">
                        {(doc.content.length / 1000).toFixed(1)}k chars · Active in context
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteDoc(doc.id)}
                    aria-label={`Remove document ${doc.name}`}
                    className="w-8 h-8 inline-flex items-center justify-center text-[#a3a29a] hover:text-[#FFD0B8] shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="px-3 py-3 text-[13px] text-[#a3a29a] leading-snug">
              Attach pitch decks, specs, or memos so philosophers stress-test your real numbers.
            </p>
          )}
        </div>
      </div>

      {/* Bottom Workspace Controls */}
      <div className="p-2.5 border-t border-[#2d2d2a] bg-[#181816] flex flex-col gap-1.5">
        <button
          type="button"
          onClick={() => {
            onOpenAddCharacter();
            onCloseMobile();
          }}
          className="w-full min-h-[42px] px-3 py-2 border border-[#2d2d2a] bg-[#20201e] hover:bg-[#262623] text-[#f7f6f2] text-[13.5px] font-medium flex items-center justify-between transition-colors"
        >
          <span className="inline-flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-[#2b8bf2]" aria-hidden="true" />
            <span>Custom Persona</span>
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
          className="w-full min-h-[42px] px-3 py-2 border border-[#2d2d2a] bg-[#20201e] hover:bg-[#262623] text-[#f7f6f2] text-[13.5px] font-medium flex items-center gap-2 transition-colors"
        >
          <SlidersHorizontal className="w-4 h-4 text-[#2b8bf2]" aria-hidden="true" />
          <span>Settings & API Key</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent collapsible rail */}
      {!desktopCollapsed && (
        <aside
          aria-label="Conversation history and project documents"
          className="hidden lg:block w-[272px] shrink-0 border-r border-[#2d2d2a] h-full"
        >
          {sidebarBody}
        </aside>
      )}

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside
            aria-label="Mobile workspace sidebar"
            className="relative z-10 w-[86vw] max-w-[320px] h-full border-r border-[#2d2d2a]"
          >
            {sidebarBody}
          </aside>
        </div>
      )}
    </>
  );
};
