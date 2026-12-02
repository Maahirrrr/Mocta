import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  KeyRound,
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
}) => {
  const [showKey, setShowKey] = useState(false);

  if (!open) return null;

  const detectedProvider = detectKeyProvider(apiKey);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mocta-settings-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[540px] max-h-[86vh] flex flex-col rounded-2xl bg-[#171716] border border-[#2d2d2a] text-[#f7f6f2] shadow-[0_24px_60px_-16px_rgba(0,0,0,0.85)] overflow-hidden">
        {/* Pinned Header */}
        <div className="px-5 py-4 border-b border-[#262623] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="w-4 h-4 text-[#2b8bf2]" aria-hidden="true" />
            <h3 id="mocta-settings-title" className="text-[16px] font-semibold tracking-[-0.01em]">
              Settings &amp; Unfiltered Tuning
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="w-9 h-9 rounded-lg inline-flex items-center justify-center border border-[#2d2d2a] bg-[#20201e] text-[#b8b7ae] hover:text-[#f7f6f2] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body (hairline dividers, no nested heavy cards) */}
        <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4 space-y-5" data-lenis-prevent>
          {/* Free / BYO API Key */}
          <div className="space-y-2 pb-5 border-b border-[#252522]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="mocta-settings-apikey"
                className="text-[14px] font-medium text-[#f7f6f2] inline-flex items-center gap-1.5"
              >
                <KeyRound className="w-4 h-4 text-[#2b8bf2]" aria-hidden="true" />
                <span>API Key (Tab Session Only)</span>
              </label>
              {detectedProvider && (
                <span className="text-[12px] font-medium px-2.5 py-0.5 rounded-full bg-[#1a2920] border border-[#2f6e49] text-[#b4e7c6] whitespace-nowrap">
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
                placeholder="sk-or-... (Free Hermes), gsk_..., AIza..., sk-..."
                className="flex-1 min-w-0 min-h-[42px] rounded-xl bg-[#111110] border border-[#2d2d2a] px-3 text-[15px] text-[#f7f6f2] placeholder:text-[#a3a29a]/75 focus:outline-none focus:border-[#2b8bf2]"
              />
              <button
                type="button"
                onClick={() => setShowKey((s) => !s)}
                aria-label={showKey ? 'Hide API key' : 'Show API key'}
                className="min-h-[42px] min-w-[42px] rounded-xl border border-[#2d2d2a] bg-[#20201e] text-[#b8b7ae] hover:text-[#f7f6f2] inline-flex items-center justify-center shrink-0"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[13px] text-[#b8b7ae] leading-relaxed">
              Test free with{' '}
              <a
                href="https://openrouter.ai/keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#2b8bf2] underline underline-offset-2"
              >
                OpenRouter
              </a>{' '}
              (<code className="text-[#f7f6f2]">sk-or-</code> for Hermes 3 Free),{' '}
              <a
                href="https://console.groq.com/keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#2b8bf2] underline underline-offset-2"
              >
                Groq
              </a>{' '}
              (<code className="text-[#f7f6f2]">gsk_</code>), or{' '}
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#2b8bf2] underline underline-offset-2"
              >
                Google AI Studio
              </a>{' '}
              (<code className="text-[#f7f6f2]">AIza</code>).
            </p>
          </div>

          {/* Model Selection */}
          <div className="space-y-2 pb-5 border-b border-[#252522]">
            <label htmlFor="mocta-settings-model" className="text-[14px] font-medium text-[#f7f6f2] block">
              Model
            </label>
            <select
              id="mocta-settings-model"
              value={settings.modelId}
              onChange={(e) => onSettingsChange({ ...settings, modelId: e.target.value })}
              className="w-full min-h-[42px] rounded-xl bg-[#111110] border border-[#2d2d2a] px-3 text-[14.5px] text-[#f7f6f2] focus:outline-none focus:border-[#2b8bf2]"
            >
              {AVAILABLE_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label} — {m.tierNote}
                </option>
              ))}
            </select>
          </div>

          {/* Unfiltered Candor & Depth — Clean Single-Line Pills */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-5 border-b border-[#252522]">
            <div className="space-y-2">
              <span className="text-[14px] font-medium text-[#f7f6f2] block">
                Unfiltered Candor
              </span>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#111110] border border-[#2d2d2a]">
                {(
                  [
                    { id: 'raw', label: 'Raw Truth' },
                    { id: 'direct', label: 'Direct Logic' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onSettingsChange({ ...settings, unfilteredLevel: opt.id })}
                    className={`min-h-[38px] px-2.5 rounded-lg text-[13px] font-medium whitespace-nowrap transition-colors ${
                      settings.unfilteredLevel === opt.id
                        ? 'bg-[#2b8bf2] text-[#ffffff]'
                        : 'text-[#b8b7ae] hover:text-[#f7f6f2]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <p className="text-[12px] text-[#b8b7ae]">
                Raw eliminates polite cushioning when premises fail.
              </p>
            </div>

            <div className="space-y-2">
              <span className="text-[14px] font-medium text-[#f7f6f2] block">
                Response Depth
              </span>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#111110] border border-[#2d2d2a]">
                {(
                  [
                    { id: 'concise', label: 'Concise' },
                    { id: 'deep', label: 'Deep Forensic' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onSettingsChange({ ...settings, responseDepth: opt.id })}
                    className={`min-h-[38px] px-2.5 rounded-lg text-[13px] font-medium whitespace-nowrap transition-colors ${
                      settings.responseDepth === opt.id
                        ? 'bg-[#2b8bf2] text-[#ffffff]'
                        : 'text-[#b8b7ae] hover:text-[#f7f6f2]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <p className="text-[12px] text-[#b8b7ae]">
                Concise caps replies &lt;150w; Deep unpacks mechanisms.
              </p>
            </div>
          </div>

          {/* Temperature */}
          <div className="space-y-2 pb-5 border-b border-[#252522]">
            <div className="flex items-center justify-between text-[14px]">
              <label htmlFor="mocta-settings-temp" className="font-medium text-[#f7f6f2]">
                Temperature (Dialectical Sharpness)
              </label>
              <span className="tabular font-semibold text-[#2b8bf2]">
                {settings.temperature.toFixed(2)}
              </span>
            </div>
            <input
              id="mocta-settings-temp"
              type="range"
              min={0}
              max={1.2}
              step={0.05}
              value={settings.temperature}
              onChange={(e) =>
                onSettingsChange({ ...settings, temperature: Number(e.target.value) })
              }
              className="w-full accent-[#2b8bf2]"
            />
            <p className="text-[12.5px] text-[#b8b7ae]">
              0.2 = strict analytical precision · 0.75+ = stronger philosophical dissent
            </p>
          </div>

          {/* Custom System Tweaks */}
          <div className="space-y-2 pb-4 border-b border-[#252522]">
            <label htmlFor="mocta-settings-directive" className="text-[14px] font-medium text-[#f7f6f2] block">
              Custom Behavioral Directive
            </label>
            <textarea
              id="mocta-settings-directive"
              rows={2}
              value={settings.customDirective}
              onChange={(e) =>
                onSettingsChange({ ...settings, customDirective: e.target.value })
              }
              placeholder="e.g. Audit B2B unit economics without softening; respond in crisp Hinglish."
              className="w-full rounded-xl bg-[#111110] border border-[#2d2d2a] p-3 text-[15px] text-[#f7f6f2] placeholder:text-[#a3a29a]/75 focus:outline-none focus:border-[#2b8bf2]"
            />
          </div>

          {/* Anti-Reset Memory */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-[13.5px] text-[#d5d4cc] cursor-pointer min-h-[38px]">
              <input
                type="checkbox"
                checked={memoryOn}
                onChange={onToggleMemory}
                className="accent-[#2b8bf2] w-4 h-4 rounded"
              />
              <span>Opt-in Anti-Reset Pattern Memory</span>
            </label>
            {storedPatterns.length > 0 && (
              <button
                type="button"
                onClick={onEraseMemory}
                className="min-h-[36px] px-3 rounded-lg border border-[#2d2d2a] bg-[#20201e] text-[#b8b7ae] hover:text-[#FFD0B8] text-[13px] inline-flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Erase ({storedPatterns.length})</span>
              </button>
            )}
          </div>
        </div>

        {/* Always-visible Sticky Footer */}
        <div className="px-5 py-3.5 border-t border-[#262623] bg-[#151513] flex items-center justify-between gap-3 shrink-0">
          <span className="text-[12px] text-[#a3a29a]">
            Saved locally in this browser session
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-5 rounded-xl bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] text-[14px] font-medium transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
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
      methodTag: methodTag.trim() || 'Independent Examiner',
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
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mocta-char-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[480px] rounded-2xl bg-[#171716] border border-[#2d2d2a] text-[#f7f6f2] p-5 sm:p-6 space-y-4 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.85)]"
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#252522]">
          <div className="flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-[#2b8bf2]" aria-hidden="true" />
            <h3 id="mocta-char-title" className="text-[16px] font-semibold">
              Add Custom Philosopher / Critic
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-lg inline-flex items-center justify-center border border-[#2d2d2a] bg-[#20201e] text-[#b8b7ae] hover:text-[#f7f6f2]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div>
          <label htmlFor="custom-char-name" className="block text-[14px] font-medium mb-1">
            Persona Name *
          </label>
          <input
            id="custom-char-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Chanakya, Cynical VC, Kautilya"
            className="w-full min-h-[42px] rounded-xl bg-[#111110] border border-[#2d2d2a] px-3 text-[15px] text-[#f7f6f2] focus:outline-none focus:border-[#2b8bf2]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="custom-char-era" className="block text-[14px] font-medium mb-1">
              Tradition / Era
            </label>
            <input
              id="custom-char-era"
              type="text"
              value={era}
              onChange={(e) => setEra(e.target.value)}
              placeholder="e.g. Arthashastra · 300 BCE"
              className="w-full min-h-[42px] rounded-xl bg-[#111110] border border-[#2d2d2a] px-3 text-[15px] text-[#f7f6f2] focus:outline-none focus:border-[#2b8bf2]"
            />
          </div>
          <div>
            <label htmlFor="custom-char-method" className="block text-[14px] font-medium mb-1">
              Method Tag
            </label>
            <input
              id="custom-char-method"
              type="text"
              value={methodTag}
              onChange={(e) => setMethodTag(e.target.value)}
              placeholder="e.g. Realpolitik & Leverage"
              className="w-full min-h-[42px] rounded-xl bg-[#111110] border border-[#2d2d2a] px-3 text-[15px] text-[#f7f6f2] focus:outline-none focus:border-[#2b8bf2]"
            />
          </div>
        </div>

        <div>
          <label htmlFor="custom-char-behavior" className="block text-[14px] font-medium mb-1">
            Opinions &amp; Interrogation Behavior *
          </label>
          <textarea
            id="custom-char-behavior"
            rows={4}
            required
            value={behaviors}
            onChange={(e) => setBehaviors(e.target.value)}
            placeholder="Describe their ruthless worldview, tone, what illusions they attack, and how they disagree..."
            className="w-full rounded-xl bg-[#111110] border border-[#2d2d2a] p-3 text-[15px] text-[#f7f6f2] focus:outline-none focus:border-[#2b8bf2]"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-4 rounded-xl border border-[#2d2d2a] bg-[#20201e] text-[#b8b7ae] hover:text-[#f7f6f2] text-[14px]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!name.trim() || !behaviors.trim()}
            className="min-h-[42px] px-5 rounded-xl bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] text-[14px] font-medium disabled:opacity-50"
          >
            Save Persona
          </button>
        </div>
      </form>
    </div>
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

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    onAddDoc({
      id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: name.trim() || 'Strategy Note.md',
      content: content.trim().slice(0, 8000),
      addedAt: Date.now(),
    });
    setName('');
    setContent('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mocta-doc-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[500px] rounded-2xl bg-[#171716] border border-[#2d2d2a] text-[#f7f6f2] p-5 sm:p-6 space-y-4 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.85)]"
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#252522]">
          <h3 id="mocta-doc-title" className="text-[16px] font-semibold">
            Add Project Document / Brief
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-lg inline-flex items-center justify-center border border-[#2d2d2a] bg-[#20201e] text-[#b8b7ae] hover:text-[#f7f6f2]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div>
          <label htmlFor="doc-name-input" className="block text-[14px] font-medium mb-1">
            Document Title
          </label>
          <input
            id="doc-name-input"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Q2 Pitch Memo.md"
            className="w-full min-h-[42px] rounded-xl bg-[#111110] border border-[#2d2d2a] px-3 text-[15px] text-[#f7f6f2] focus:outline-none focus:border-[#2b8bf2]"
          />
        </div>

        <div>
          <label htmlFor="doc-content-input" className="block text-[14px] font-medium mb-1">
            Document Content *
          </label>
          <textarea
            id="doc-content-input"
            rows={6}
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Paste financial assumptions, pitch deck text, user interviews, or architecture notes..."
            className="w-full rounded-xl bg-[#111110] border border-[#2d2d2a] p-3 text-[15px] text-[#f7f6f2] focus:outline-none focus:border-[#2b8bf2]"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-4 rounded-xl border border-[#2d2d2a] bg-[#20201e] text-[#b8b7ae] hover:text-[#f7f6f2] text-[14px]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!content.trim()}
            className="min-h-[42px] px-5 rounded-xl bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] text-[14px] font-medium disabled:opacity-50"
          >
            Attach to Workspace
          </button>
        </div>
      </form>
    </div>
  );
};
