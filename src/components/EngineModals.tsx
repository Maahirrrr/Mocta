import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Brain,
  Cpu,
  Eye,
  EyeOff,
  KeyRound,
  Search,
  SlidersHorizontal,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import {
  AVAILABLE_MODELS,
  detectKeyProvider,
  ProjectDocument,
  WorkspaceSettings,
} from '../lib/models';
import { MemoryPattern } from '../lib/dialectics';
import { PhilosopherProfile } from '../lib/philosophers';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  apiKey: string;
  onApiKeyChange: (val: string) => void;
  settings: WorkspaceSettings;
  onSettingsChange: (next: WorkspaceSettings) => void;
  memoryOn: boolean;
  onToggleMemory: () => void;
  storedPatterns: MemoryPattern[];
  onEraseMemory: () => void;
  onDeleteAllLocalData?: () => void;
}

const PROVIDER_NAMES: Record<string, string> = {
  openrouter: 'OpenRouter · Free Tier Ready',
  groq: 'Groq · Free Tier Ready',
  gemini: 'Google AI Studio · Free Tier',
  openai: 'OpenAI Key Active',
  anthropic: 'Anthropic Key Active',
};

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  onClose,
  apiKey,
  onApiKeyChange,
  settings,
  onSettingsChange,
  memoryOn,
  onToggleMemory,
  storedPatterns,
  onEraseMemory,
  onDeleteAllLocalData,
}) => {
  const [showKey, setShowKey] = useState(false);
  const [activeTab, setActiveTab] = useState<'general' | 'keys' | 'behavior' | 'memory'>('general');
  const [search, setSearch] = useState('');

  const detectedProvider = detectKeyProvider(apiKey);
  const q = search.trim().toLowerCase();

  const navItems: { id: typeof activeTab; label: string; shortLabel: string; icon: React.ReactNode }[] = [
    { id: 'general', label: 'General', shortLabel: 'General', icon: <SlidersHorizontal className="w-3.5 h-3.5" /> },
    { id: 'keys', label: 'API & Keys', shortLabel: 'Keys', icon: <KeyRound className="w-3.5 h-3.5" /> },
    { id: 'behavior', label: 'Model & Rules', shortLabel: 'Model', icon: <Cpu className="w-3.5 h-3.5" /> },
    { id: 'memory', label: 'Memory', shortLabel: 'Memory', icon: <Brain className="w-3.5 h-3.5" /> },
  ];

  const filteredNav = q
    ? navItems.filter((n) => n.label.toLowerCase().includes(q))
    : navItems;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 pt-[max(12px,env(safe-area-inset-top))]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mocta-settings-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ y: 40, opacity: 0, scale: 0.985 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 36, opacity: 0, scale: 0.985 }}
            transition={{ type: 'spring', stiffness: 420, damping: 36 }}
            className="w-full sm:max-w-[760px] h-[86dvh] sm:h-[540px] max-h-[92dvh] flex flex-col sm:flex-row overflow-hidden rounded-t-3xl sm:rounded-2xl bg-[#171716] border-t sm:border border-[#2d2d2a] text-[#f7f6f2] shadow-2xl pb-[env(safe-area-inset-bottom)] sm:pb-0"
          >
            {/* Mobile Drag Handle */}
            <div className="sm:hidden flex justify-center pt-2.5 pb-1 bg-[#141413] shrink-0">
              <div className="w-10 h-1 rounded-full bg-[#383834]" aria-hidden="true" />
            </div>

            {/* Desktop Left Navigation */}
            <aside className="hidden sm:flex sm:w-52 shrink-0 border-r border-[#2d2d2a] bg-[#141413] p-3 flex-col gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#a3a29a] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search settings"
                  className="w-full h-8 pl-8 pr-2.5 rounded-lg bg-[#1d1d1b] border border-[#2d2d2a] text-[12.5px] text-[#f7f6f2] placeholder:text-[#a3a29a]/70 focus:outline-none focus:border-[#2b8bf2]"
                />
              </div>

              <div className="text-[11px] font-medium text-[#a3a29a] px-2 pt-1">Settings</div>

              <nav className="flex flex-col gap-1">
                {filteredNav.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-[13px] text-left whitespace-nowrap transition-colors ${
                        isActive
                          ? 'bg-[#262624] text-[#f7f6f2] font-medium'
                          : 'text-[#a3a29a] hover:text-[#f7f6f2] hover:bg-[#1e1e1c]'
                      }`}
                    >
                      <span className={isActive ? 'text-[#2b8bf2]' : 'text-[#a3a29a]'}>{item.icon}</span>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </aside>

            {/* Right / Main Content */}
            <div className="flex-1 min-w-0 min-h-0 flex flex-col">
              {/* Header */}
              <div className="px-4 sm:px-6 pt-2 pb-3 sm:py-4 flex items-center justify-between shrink-0 bg-[#141413] sm:bg-transparent">
                <div>
                  <h3 id="mocta-settings-title" className="text-[16px] font-semibold text-[#f7f6f2]">
                    <span className="sm:hidden">Settings</span>
                    <span className="hidden sm:inline">{navItems.find((n) => n.id === activeTab)?.label}</span>
                  </h3>
                  <p className="text-[12px] sm:text-[12.5px] text-[#a3a29a] mt-0.5">
                    {activeTab === 'general' && 'Candor, depth, and temperature.'}
                    {activeTab === 'keys' && 'Session-only API key.'}
                    {activeTab === 'behavior' && 'Model and custom directive.'}
                    {activeTab === 'memory' && 'Local pattern memory.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close settings"
                  className="w-9 h-9 sm:w-8 sm:h-8 rounded-xl sm:rounded-lg inline-flex items-center justify-center text-[#a3a29a] hover:text-[#f7f6f2] hover:bg-[#20201e] transition-colors active:scale-95"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Mobile Compact Horizontal Segmented Tabs */}
              <div className="sm:hidden px-4 pb-3 border-b border-[#2d2d2a] bg-[#141413] shrink-0">
                <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#1a1a18] border border-[#2d2d2a]">
                  {navItems.map((item) => {
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveTab(item.id)}
                        className={`relative py-2 px-1 rounded-lg text-[12px] text-center inline-flex items-center justify-center gap-1 whitespace-nowrap transition-colors ${
                          isActive
                            ? 'text-[#f7f6f2] font-medium'
                            : 'text-[#a3a29a] hover:text-[#f7f6f2]'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="settings-mobile-tab-bg"
                            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                            className="absolute inset-0 rounded-lg bg-[#262624]"
                            aria-hidden="true"
                          />
                        )}
                        <span className="relative z-10">{item.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4 sm:px-6 sm:pt-0 sm:pb-6 space-y-4 sm:space-y-5" data-lenis-prevent>
                {activeTab === 'general' && (
                  <>
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12.5px] font-medium text-[#f7f6f2]">Directness</span>
                        <span className="text-[11.5px] text-[#2b8bf2] font-medium capitalize">
                          {settings.unfilteredLevel}
                        </span>
                      </div>

                      <div className="rounded-xl border border-[#2d2d2a] bg-[#1a1a18] p-3 space-y-2.5">
                        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#111110] border border-[#2d2d2a]">
                          {(
                            [
                              { id: 'gentle', label: 'Gentle' },
                              { id: 'direct', label: 'Direct' },
                              { id: 'blunt', label: 'Blunt' },
                            ] as const
                          ).map((opt) => {
                            const active = settings.unfilteredLevel === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() =>
                                  onSettingsChange({ ...settings, unfilteredLevel: opt.id })
                                }
                                className={`relative py-2 px-2 rounded-lg text-[12.5px] text-center transition-colors ${
                                  active
                                    ? 'text-[#f7f6f2] font-medium'
                                    : 'text-[#a3a29a] hover:text-[#f7f6f2]'
                                }`}
                              >
                                {active && (
                                  <motion.span
                                    layoutId="settings-directness-pill"
                                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                                    className="absolute inset-0 rounded-lg bg-[#2b8bf2]/20 border border-[#2b8bf2]/70"
                                    aria-hidden="true"
                                  />
                                )}
                                <span className="relative z-10">{opt.label}</span>
                              </button>
                            );
                          })}
                        </div>
                        <p className="text-[12px] text-[#a3a29a] leading-snug px-0.5">
                          {settings.unfilteredLevel === 'gentle' &&
                            'Gentle: Curious, careful phrasing that probes quietly.'}
                          {settings.unfilteredLevel === 'direct' &&
                            'Direct: Plainspoken, honest pushback without fluff or hostility.'}
                          {settings.unfilteredLevel === 'blunt' &&
                            'Blunt: Sharpest scrutiny on flawed logic; challenges ideas, never you.'}
                        </p>
                      </div>
                    </div>

                    <div>
                      <div className="text-[12.5px] font-medium text-[#f7f6f2] mb-2">Tuning</div>
                      <div className="rounded-xl border border-[#2d2d2a] bg-[#1a1a18] divide-y divide-[#2d2d2a]">
                        <div className="p-3.5 sm:px-4 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="text-[13px] font-medium text-[#f7f6f2]">Response depth</div>
                            <div className="text-[11.5px] text-[#a3a29a]">Critique length</div>
                          </div>
                          <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#111110] border border-[#2d2d2a] p-1">
                            {(['concise', 'balanced', 'deep'] as const).map((d) => (
                              <button
                                key={d}
                                type="button"
                                onClick={() => onSettingsChange({ ...settings, responseDepth: d })}
                                className={`py-2 px-2 rounded-lg text-[12.5px] capitalize text-center transition-colors ${
                                  settings.responseDepth === d
                                    ? 'bg-[#262624] text-[#f7f6f2] font-medium'
                                    : 'text-[#a3a29a] hover:text-[#f7f6f2]'
                                }`}
                              >
                                {d}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="p-3.5 sm:px-4 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <div className="text-[13px] font-medium text-[#f7f6f2]">Temperature</div>
                              <div className="text-[11.5px] text-[#a3a29a]">Dialectical sharpness</div>
                            </div>
                            <span className="px-2 py-0.5 rounded-md bg-[#111110] border border-[#2d2d2a] text-[12px] text-[#2b8bf2] font-mono tabular">
                              {settings.temperature.toFixed(2)}
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0.3}
                            max={1.0}
                            step={0.05}
                            value={settings.temperature}
                            onChange={(e) =>
                              onSettingsChange({ ...settings, temperature: Number(e.target.value) })
                            }
                            aria-label="Temperature"
                            className="w-full accent-[#2b8bf2]"
                          />
                          <div className="flex items-center justify-between text-[11px] text-[#a3a29a]/80">
                            <span>0.3 Steady</span>
                            <span>1.0 Exploratory</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {activeTab === 'keys' && (
                  <div className="rounded-xl border border-[#2d2d2a] bg-[#1a1a18] p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor="mocta-settings-apikey" className="text-[13px] font-medium text-[#f7f6f2]">
                        API Key
                      </label>
                      {detectedProvider && (
                        <span className="text-[11.5px] font-medium px-2.5 py-0.5 rounded-full bg-[#1a2920] border border-[#2f6e49] text-[#b4e7c6]">
                          {PROVIDER_NAMES[detectedProvider]}
                        </span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <input
                        id="mocta-settings-apikey"
                        type={showKey ? 'text' : 'password'}
                        value={apiKey}
                        onChange={(e) => onApiKeyChange(e.target.value)}
                        placeholder="sk-or-... / gsk_... / AIza... / sk-..."
                        className="flex-1 min-w-0 h-11 sm:h-10 rounded-xl sm:rounded-lg bg-[#111110] border border-[#2d2d2a] px-3 text-[14px] sm:text-[13.5px] text-[#f7f6f2] placeholder:text-[#a3a29a]/60 focus:outline-none focus:border-[#2b8bf2]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowKey((s) => !s)}
                        aria-label={showKey ? 'Hide API key' : 'Show API key'}
                        className="h-11 w-11 sm:h-10 sm:w-10 rounded-xl sm:rounded-lg border border-[#2d2d2a] bg-[#20201e] text-[#a3a29a] hover:text-[#f7f6f2] inline-flex items-center justify-center shrink-0"
                      >
                        {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    <p className="text-[12px] text-[#a3a29a] leading-relaxed">
                      Free keys:{" "}
                      <a href="https://openrouter.ai/keys" target="_blank" rel="noopener noreferrer" className="text-[#f7f6f2] underline">
                        OpenRouter
                      </a>
                      ,{" "}
                      <a href="https://console.groq.com/keys" target="_blank" rel="noopener noreferrer" className="text-[#f7f6f2] underline">
                        Groq
                      </a>
                      ,{" "}
                      <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" className="text-[#f7f6f2] underline">
                        Google AI
                      </a>
                      .
                    </p>
                  </div>
                )}

                {activeTab === 'behavior' && (
                  <div className="rounded-xl border border-[#2d2d2a] bg-[#1a1a18] divide-y divide-[#2d2d2a]">
                    <div className="p-4 space-y-2">
                      <label htmlFor="mocta-settings-model" className="text-[13px] font-medium text-[#f7f6f2] block">
                        Active Model
                      </label>
                      <select
                        id="mocta-settings-model"
                        value={settings.modelId}
                        onChange={(e) => onSettingsChange({ ...settings, modelId: e.target.value })}
                        className="w-full h-11 sm:h-10 rounded-xl sm:rounded-lg bg-[#111110] border border-[#2d2d2a] px-3 text-[14px] sm:text-[13.5px] text-[#f7f6f2] focus:outline-none focus:border-[#2b8bf2]"
                      >
                        {AVAILABLE_MODELS.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="p-4 space-y-2">
                      <label htmlFor="mocta-settings-directive" className="text-[13px] font-medium text-[#f7f6f2] block">
                        System Directive
                      </label>
                      <textarea
                        id="mocta-settings-directive"
                        rows={3}
                        value={settings.customDirective}
                        onChange={(e) =>
                          onSettingsChange({ ...settings, customDirective: e.target.value })
                        }
                        placeholder="Optional: e.g. Reply in Hinglish; audit pricing ruthlessly."
                        className="w-full rounded-xl sm:rounded-lg bg-[#111110] border border-[#2d2d2a] p-3 text-[14px] sm:text-[13.5px] text-[#f7f6f2] placeholder:text-[#a3a29a]/60 focus:outline-none focus:border-[#2b8bf2]"
                      />
                    </div>
                  </div>
                )}

                {activeTab === 'memory' && (
                  <div className="rounded-xl border border-[#2d2d2a] bg-[#1a1a18] divide-y divide-[#2d2d2a]">
                    <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                      <div>
                        <div className="text-[13px] font-medium text-[#f7f6f2]">Pattern memory</div>
                        <div className="text-[12px] text-[#a3a29a]">Remember recurring blindspots locally</div>
                      </div>
                      <button
                        type="button"
                        onClick={onToggleMemory}
                        className={`px-3.5 py-2 sm:py-1.5 rounded-xl sm:rounded-lg text-[12.5px] font-medium border transition-colors ${
                          memoryOn
                            ? 'bg-[#2b8bf2]/15 border-[#2b8bf2] text-[#f7f6f2]'
                            : 'bg-[#111110] border-[#2d2d2a] text-[#a3a29a]'
                        }`}
                      >
                        {memoryOn ? 'Enabled' : 'Off'}
                      </button>
                    </div>

                    {storedPatterns.length > 0 && (
                      <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                        <div className="text-[12.5px] text-[#a3a29a]">
                          {storedPatterns.length} saved patterns
                        </div>
                        <button
                          type="button"
                          onClick={onEraseMemory}
                          className="px-3.5 py-2 sm:py-1.5 rounded-xl sm:rounded-lg border border-[#2d2d2a] bg-[#20201e] text-[#a3a29a] hover:text-[#FFD0B8] text-[12.5px] inline-flex items-center gap-1.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Erase</span>
                        </button>
                      </div>
                    )}

                    {onDeleteAllLocalData && (
                      <div className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="text-[13px] font-medium text-[#f7f6f2]">Delete my local data</div>
                          <div className="text-[12px] text-[#a3a29a]">
                            Clears saved threads, custom personas, docs, and session API key from this browser.
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={onDeleteAllLocalData}
                          className="min-h-[40px] px-3.5 py-2 rounded-xl sm:rounded-lg border border-[#d9603a]/50 bg-[#231915] text-[#f2b39c] hover:bg-[#2d1e18] text-[12.5px] font-medium inline-flex items-center justify-center gap-1.5 shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete all data</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface CustomCharacterModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (char: PhilosopherProfile) => void;
}

export const CustomCharacterModal: React.FC<CustomCharacterModalProps> = ({
  open,
  onClose,
  onCreate,
}) => {
  const [name, setName] = useState('');
  const [era, setEra] = useState('');
  const [methodTag, setMethodTag] = useState('');
  const [behaviors, setBehaviors] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !behaviors.trim()) return;
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 24);
    const id = `custom-${slug || 'agent'}-${Date.now().toString(36)}`;
    onCreate({
      id,
      name: name.trim(),
      tradition: 'custom',
      era: era.trim() || 'Custom Persona',
      methodTag: methodTag.trim() || 'Independent Critic',
      summary: behaviors.trim().slice(0, 140),
      behaviors: behaviors.trim(),
      systemPersona: `You are ${name.trim()} (${methodTag.trim() || 'Independent Critic'}).
Behavior & Style:
${behaviors.trim()}
Never flatter or soften criticism. Hold your own uncompromising viewpoint honestly.`,
    });
    setName('');
    setEra('');
    setMethodTag('');
    setBehaviors('');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-black/80 flex items-end sm:items-center justify-center p-0 sm:p-4 pt-[max(16px,env(safe-area-inset-top))]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mocta-char-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.form
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 36, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 36 }}
            onSubmit={handleSubmit}
            className="rounded-t-3xl sm:rounded-2xl shadow-2xl w-full sm:max-w-[460px] max-h-[92dvh] overflow-y-auto bg-[#171716] border-t sm:border border-[#2d2d2a] text-[#f7f6f2] p-5 pb-[max(20px,env(safe-area-inset-bottom))] sm:pb-5 space-y-4"
          >
            <div className="sm:hidden flex justify-center -mt-2 pb-1">
              <div className="w-10 h-1 rounded-full bg-[#383834]" aria-hidden="true" />
            </div>
            <div className="flex items-center justify-between pb-3 border-b border-[#2d2d2a]">
              <div className="flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-[#2b8bf2]" aria-hidden="true" />
                <h3 id="mocta-char-title" className="text-[16px] font-semibold">
                  New Persona
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="rounded-xl w-9 h-9 inline-flex items-center justify-center border border-[#2d2d2a] bg-[#20201e] text-[#a3a29a] hover:text-[#f7f6f2]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label htmlFor="custom-char-name" className="block text-[13.5px] font-medium mb-1.5">
                Name *
              </label>
              <input
                id="custom-char-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Chanakya"
                className="rounded-xl w-full min-h-[44px] bg-[#111110] border border-[#2d2d2a] px-3.5 text-[15px] text-[#f7f6f2] focus:outline-none focus:border-[#2b8bf2]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="custom-char-era" className="block text-[13.5px] font-medium mb-1.5">
                  Tradition
                </label>
                <input
                  id="custom-char-era"
                  type="text"
                  value={era}
                  onChange={(e) => setEra(e.target.value)}
                  placeholder="e.g. Arthashastra"
                  className="rounded-xl w-full min-h-[44px] bg-[#111110] border border-[#2d2d2a] px-3 text-[14.5px] text-[#f7f6f2] focus:outline-none focus:border-[#2b8bf2]"
                />
              </div>
              <div>
                <label htmlFor="custom-char-method" className="block text-[13.5px] font-medium mb-1.5">
                  Method
                </label>
                <input
                  id="custom-char-method"
                  type="text"
                  value={methodTag}
                  onChange={(e) => setMethodTag(e.target.value)}
                  placeholder="e.g. Leverage"
                  className="rounded-xl w-full min-h-[44px] bg-[#111110] border border-[#2d2d2a] px-3 text-[14.5px] text-[#f7f6f2] focus:outline-none focus:border-[#2b8bf2]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="custom-char-behavior" className="block text-[13.5px] font-medium mb-1.5">
                Worldview &amp; Stance *
              </label>
              <textarea
                id="custom-char-behavior"
                rows={3}
                required
                value={behaviors}
                onChange={(e) => setBehaviors(e.target.value)}
                placeholder="What they attack, value, and demand proof for..."
                className="rounded-xl w-full bg-[#111110] border border-[#2d2d2a] p-3 text-[14.5px] text-[#f7f6f2] focus:outline-none focus:border-[#2b8bf2]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl min-h-[44px] px-4 border border-[#2d2d2a] bg-[#20201e] text-[#a3a29a] hover:text-[#f7f6f2] text-[13.5px]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!name.trim() || !behaviors.trim()}
                className="rounded-xl min-h-[44px] px-5 bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] text-[13.5px] font-medium disabled:opacity-50"
              >
                Save
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface AddDocModalProps {
  open: boolean;
  onClose: () => void;
  onAddDoc: (doc: ProjectDocument) => void;
}

export const AddDocModal: React.FC<AddDocModalProps> = ({ open, onClose, onAddDoc }) => {
  const [name, setName] = useState('');
  const [content, setContent] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    onAddDoc({
      id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: name.trim() || 'Note.md',
      content: content.trim().slice(0, 8000),
      addedAt: Date.now(),
    });
    setName('');
    setContent('');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-black/80 flex items-end sm:items-center justify-center p-0 sm:p-4 pt-[max(16px,env(safe-area-inset-top))]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mocta-doc-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.form
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 36, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 36 }}
            onSubmit={handleSubmit}
            className="rounded-t-3xl sm:rounded-2xl shadow-2xl w-full sm:max-w-[480px] max-h-[92dvh] overflow-y-auto bg-[#171716] border-t sm:border border-[#2d2d2a] text-[#f7f6f2] p-5 pb-[max(20px,env(safe-area-inset-bottom))] sm:pb-5 space-y-4"
          >
            <div className="sm:hidden flex justify-center -mt-2 pb-1">
              <div className="w-10 h-1 rounded-full bg-[#383834]" aria-hidden="true" />
            </div>
            <div className="flex items-center justify-between pb-3 border-b border-[#2d2d2a]">
              <h3 id="mocta-doc-title" className="text-[16px] font-semibold">
                Attach Note
              </h3>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="rounded-xl w-9 h-9 inline-flex items-center justify-center border border-[#2d2d2a] bg-[#20201e] text-[#a3a29a] hover:text-[#f7f6f2]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label htmlFor="doc-name-input" className="block text-[13.5px] font-medium mb-1.5">
                Title
              </label>
              <input
                id="doc-name-input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Pitch_Spec.md"
                className="rounded-xl w-full min-h-[44px] bg-[#111110] border border-[#2d2d2a] px-3.5 text-[14.5px] text-[#f7f6f2] focus:outline-none focus:border-[#2b8bf2]"
              />
            </div>

            <div>
              <label htmlFor="doc-content-input" className="block text-[13.5px] font-medium mb-1.5">
                Content *
              </label>
              <textarea
                id="doc-content-input"
                rows={4}
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Paste metrics, assumptions, or context..."
                className="rounded-xl w-full bg-[#111110] border border-[#2d2d2a] p-3 text-[14.5px] text-[#f7f6f2] focus:outline-none focus:border-[#2b8bf2]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl min-h-[44px] px-4 border border-[#2d2d2a] bg-[#20201e] text-[#a3a29a] hover:text-[#f7f6f2] text-[13.5px]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!content.trim()}
                className="rounded-xl min-h-[44px] px-5 bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] text-[13.5px] font-medium disabled:opacity-50"
              >
                Attach
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
