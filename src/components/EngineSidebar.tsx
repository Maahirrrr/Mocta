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
        className={`group relative flex items-center gap-1 rounded-xl mx-2 my-0.5 px-2.5 py-2 transition-colors ${
          isActive ? 'bg-[#222220] text-[#f7f6f2]' : 'hover:bg-[#1b1b19] text-[#d5d4cc]'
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
            className="flex-1 min-w-0 rounded-lg bg-[#111110] border border-[#2b8bf2] px-2 py-1 text-[13.5px] text-[#f7f6f2] focus:outline-none"
          />
        ) : (
          <button
            type="button"
            onClick={() => {
              onSelectThread(t.id);
              onCloseMobile();
            }}
            className="flex-1 min-w-0 text-left flex flex-col gap-0.5 focus:outline-none"
          >
            <span
              className={`block truncate text-[13.5px] leading-snug ${
                isActive ? 'font-medium text-[#f7f6f2]' : 'text-[#d5d4cc]'
              }`}
            >
              {t.title}
            </span>
            <span className="text-[11.5px] text-[#a3a29a] tabular">
              {realCount > 0 ? `${realCount} turn${realCount === 1 ? '' : 's'}` : 'Sample'} ·{' '}
              {t.mode === 'council' ? 'Council' : '1-on-1'}
            </span>
          </button>
        )}

        {!isEditing && (
          <div
            className={`flex items-center shrink-0 transition-opacity ${
              t.pinned
                ? 'opacity-100'
                : 'opacity-80 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100'
            }`}
          >
            <button
              type="button"
              onClick={() => onTogglePin(t.id)}
              title={t.pinned ? 'Unpin conversation' : 'Pin conversation'}
              aria-label={t.pinned ? `Unpin ${t.title}` : `Pin ${t.title}`}
              className={`w-7 h-7 rounded-md inline-flex items-center justify-center transition-colors ${
                t.pinned ? 'text-[#2b8bf2]' : 'text-[#b8b7ae] hover:text-[#f7f6f2]'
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
              className="w-7 h-7 rounded-md inline-flex items-center justify-center text-[#b8b7ae] hover:text-[#f7f6f2] transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDeleteThread(t.id)}
              title="Delete conversation"
              aria-label={`Delete ${t.title}`}
              className="w-7 h-7 rounded-md inline-flex items-center justify-center text-[#b8b7ae] hover:text-[#FFD0B8] transition-colors"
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
      <div className="p-3 border-b border-[#242421] flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            onCloseMobile();
          }}
          className="flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] text-[14px] font-medium inline-flex items-center justify-center gap-2 transition-colors"
        >
          <MessageSquarePlus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>New Chat</span>
        </button>
        {mobileOpen && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close workspace sidebar"
            className="lg:hidden min-h-[42px] min-w-[42px] rounded-xl inline-flex items-center justify-center border border-[#2d2d2a] bg-[#20201e] text-[#f7f6f2]"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Scrollable History + Project Docs */}
      <div className="flex-1 overflow-y-auto min-h-0 py-2" data-lenis-prevent>
        {pinnedThreads.length > 0 && (
          <div className="mb-3">
            <div className="px-3.5 py-1.5 text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#2b8bf2]">
              Pinned ({pinnedThreads.length})
            </div>
            <div>{pinnedThreads.map(renderThreadRow)}</div>
          </div>
        )}

        <div className="mb-3">
          <div className="px-3.5 py-1.5 text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#a3a29a]">
            History ({recentThreads.length})
          </div>
          {recentThreads.length > 0 ? (
            <div>{recentThreads.map(renderThreadRow)}</div>
          ) : (
            <p className="px-3.5 py-2 text-[13px] text-[#a3a29a]">
              No unpinned conversations yet.
            </p>
          )}
        </div>

        {/* Project Documents Section */}
        <div className="border-t border-[#242421] pt-3 mt-2">
          <div className="px-3.5 pb-2 flex items-center justify-between gap-2">
            <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#a3a29a]">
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
                className="px-2 py-1 rounded-lg text-[12px] font-medium border border-[#2d2d2a] bg-[#20201e] hover:text-[#f7f6f2] text-[#b8b7ae] inline-flex items-center gap-1"
              >
                <Upload className="w-3 h-3" />
                <span>File</span>
              </button>
              <button
                type="button"
                onClick={onOpenAddDocModal}
                className="px-2 py-1 rounded-lg text-[12px] font-medium border border-[#2d2d2a] bg-[#20201e] hover:border-[#2b8bf2] text-[#f7f6f2]"
              >
                + Note
              </button>
            </div>
          </div>

          {projectDocs.length > 0 ? (
            <div className="px-2 space-y-1">
              {projectDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="px-2.5 py-2 rounded-xl bg-[#1a1a18] border border-[#262623] flex items-center justify-between gap-2"
                >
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
                    aria-label={`Remove document ${doc.name}`}
                    className="w-7 h-7 rounded-md inline-flex items-center justify-center text-[#b8b7ae] hover:text-[#FFD0B8] shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="px-3.5 py-1.5 text-[12.5px] text-[#a3a29a] leading-snug">
              Attach pitch memos or data notes so thinkers audit your actual claims.
            </p>
          )}
        </div>
      </div>

      {/* Bottom Workspace Controls */}
      <div className="p-2.5 border-t border-[#242421] bg-[#141413] flex flex-col gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => {
            onOpenAddCharacter();
            onCloseMobile();
          }}
          className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-[#262623] bg-[#1a1a18] hover:border-[#2b8bf2]/60 text-[#f7f6f2] text-[13.5px] font-medium flex items-center justify-between transition-colors"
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
          className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-[#262623] bg-[#1a1a18] hover:border-[#2b8bf2]/60 text-[#f7f6f2] text-[13.5px] font-medium flex items-center gap-2 transition-colors"
        >
          <SlidersHorizontal className="w-4 h-4 text-[#2b8bf2]" aria-hidden="true" />
          <span>Settings &amp; API Key</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {!desktopCollapsed && (
        <aside
          aria-label="Conversation history and project documents"
          className="hidden lg:block w-[264px] shrink-0 border-r border-[#242421] h-full"
        >
          {sidebarBody}
        </aside>
      )}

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
