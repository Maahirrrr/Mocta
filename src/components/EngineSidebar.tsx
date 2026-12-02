import React, { useRef, useState } from 'react';
import {
  FileText,
  Pencil,
  Pin,
  PinOff,
  Plus,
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
        className={`group flex items-center gap-1 border-b border-[#242422] px-3 py-2 transition-colors ${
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
            className="flex-1 min-w-0 bg-[#111110] border border-[#2b8bf2] px-2 py-1 text-[13.5px] text-[#f7f6f2] focus:outline-none"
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
                isActive ? 'font-medium text-[#f7f6f2]' : ''
              }`}
            >
              {t.title}
            </span>
            <span className="text-[12px] text-[#a3a29a] tabular">
              {realCount > 0 ? `${realCount} turns` : 'Sample'}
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
              className={`w-7 h-7 inline-flex items-center justify-center transition-colors ${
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
              className="w-7 h-7 inline-flex items-center justify-center text-[#a3a29a] hover:text-[#f7f6f2] transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDeleteThread(t.id)}
              title="Delete conversation"
              aria-label={`Delete ${t.title}`}
              className="w-7 h-7 inline-flex items-center justify-center text-[#a3a29a] hover:text-[#FFD0B8] transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    );
  };

  const sidebarBody = (
    <div className="flex flex-col h-full bg-[#171716] text-[#f7f6f2]">
      {/* New Chat Trigger (flat hairline architecture — primary fill reserved for Send) */}
      <div className="p-3 border-b border-[#2d2d2a] flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            onCloseMobile();
          }}
          className="flex-1 min-h-[40px] px-3 border border-[#2d2d2a] bg-[#20201e] hover:border-[#f7f6f2]/40 text-[#f7f6f2] text-[13.5px] font-medium inline-flex items-center justify-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4 text-[#2b8bf2] shrink-0" aria-hidden="true" />
          <span>New Chat</span>
        </button>
        {mobileOpen && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close workspace sidebar"
            className="lg:hidden min-h-[40px] min-w-[40px] inline-flex items-center justify-center border border-[#2d2d2a] bg-[#20201e] text-[#f7f6f2]"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Scrollable Threads + Project Docs */}
      <div className="flex-1 overflow-y-auto min-h-0" data-lenis-prevent>
        {pinnedThreads.length > 0 && (
          <div>
            <div className="px-3 py-2 text-[12px] font-medium text-[#2b8bf2] border-b border-[#242422]">
              Pinned ({pinnedThreads.length})
            </div>
            <div>{pinnedThreads.map(renderThreadRow)}</div>
          </div>
        )}

        <div>
          <div className="px-3 py-2 text-[12px] font-medium text-[#a3a29a] border-b border-[#242422]">
            History ({recentThreads.length})
          </div>
          {recentThreads.length > 0 ? (
            <div>{recentThreads.map(renderThreadRow)}</div>
          ) : (
            <p className="px-3 py-2.5 text-[13px] text-[#a3a29a]">
              No threads
            </p>
          )}
        </div>

        {/* Project Docs */}
        <div className="border-t border-[#2d2d2a] mt-2">
          <div className="px-3 py-2 flex items-center justify-between gap-2 border-b border-[#242422]">
            <span className="text-[12px] font-medium text-[#a3a29a]">
              Docs ({projectDocs.length})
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
                title="Upload .txt, .md, .csv or .json document"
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
                    aria-label={`Remove document ${doc.name}`}
                    className="w-7 h-7 inline-flex items-center justify-center text-[#a3a29a] hover:text-[#FFD0B8] shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="px-3 py-2.5 text-[12.5px] text-[#a3a29a]">
              No docs attached.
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
          className="w-full min-h-[42px] px-3 py-2 hover:bg-[#20201e] text-[#f7f6f2] text-[13.5px] flex items-center justify-between transition-colors"
        >
          <span className="inline-flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-[#a3a29a]" aria-hidden="true" />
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
          className="w-full min-h-[42px] px-3 py-2 hover:bg-[#20201e] text-[#f7f6f2] text-[13.5px] flex items-center gap-2 transition-colors"
        >
          <SlidersHorizontal className="w-4 h-4 text-[#a3a29a]" aria-hidden="true" />
          <span>Settings &amp; Key</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {!desktopCollapsed && (
        <aside
          aria-label="Conversation history and project documents"
          className="hidden lg:block w-[256px] shrink-0 border-r border-[#2d2d2a] h-full"
        >
          {sidebarBody}
        </aside>
      )}

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/75"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside
            aria-label="Mobile workspace sidebar"
            className="relative z-10 w-[86vw] max-w-[300px] h-full border-r border-[#2d2d2a]"
          >
            {sidebarBody}
          </aside>
        </div>
      )}
    </>
  );
};
