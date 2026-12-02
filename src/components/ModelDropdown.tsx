import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronUp } from 'lucide-react';
import { AVAILABLE_MODELS, ModelOption, ModelProvider } from '../lib/models';

interface ModelDropdownProps {
  value: string;
  onChange: (modelId: string) => void;
}

const PROVIDER_LABELS: Record<ModelProvider, string> = {
  openrouter: 'OpenRouter',
  groq: 'Groq',
  gemini: 'Google',
  openai: 'OpenAI',
  anthropic: 'Anthropic',
};

const PROVIDER_ORDER: ModelProvider[] = [
  'openrouter',
  'groq',
  'gemini',
  'openai',
  'anthropic',
];

export const ModelDropdown: React.FC<ModelDropdownProps> = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const activeModel = useMemo(
    () => AVAILABLE_MODELS.find((m) => m.id === value) || AVAILABLE_MODELS[0],
    [value]
  );

  const grouped = useMemo(() => {
    const out: { provider: ModelProvider; label: string; items: ModelOption[] }[] = [];
    for (const p of PROVIDER_ORDER) {
      const items = AVAILABLE_MODELS.filter((m) => m.provider === p);
      if (items.length > 0) {
        out.push({ provider: p, label: PROVIDER_LABELS[p], items });
      }
    }
    return out;
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select AI model"
        className="min-h-[34px] px-2.5 border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)] text-[12.5px] font-medium text-[var(--text)] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
      >
        <span className="truncate max-w-[140px]">{activeModel.label}</span>
        <ChevronUp
          className={`w-3 h-3 text-[var(--text-muted)] transition-transform ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Available models"
          className="arena-scroll absolute bottom-[calc(100%+6px)] left-0 z-50 w-[260px] max-h-[300px] overflow-y-auto border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
        >
          {grouped.map((grp) => (
            <div key={grp.provider} className="border-b border-[var(--border)] last:border-b-0">
              <div className="px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)] bg-[var(--bg)]">
                {grp.label}
              </div>
              {grp.items.map((item) => {
                const selected = item.id === value;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      onChange(item.id);
                      setOpen(false);
                    }}
                    className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 transition-colors ${
                      selected
                        ? 'bg-[var(--accent-tint)] text-[var(--text)]'
                        : 'hover:bg-[var(--surface-2)] text-[var(--text)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium truncate">{item.label}</p>
                      <p className="text-[11px] text-[var(--text-muted)] truncate">
                        {item.tierNote}
                      </p>
                    </div>
                    {selected && (
                      <Check className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
