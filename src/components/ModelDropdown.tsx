import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { AVAILABLE_MODELS, ModelOption } from '../lib/models';

interface ModelDropdownProps {
  value: string;
  onChange: (modelId: string) => void;
}

export const ModelDropdown: React.FC<ModelDropdownProps> = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected =
    AVAILABLE_MODELS.find((m) => m.id === value) || AVAILABLE_MODELS[0];

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const handleSelect = (opt: ModelOption) => {
    onChange(opt.id);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select model"
        className="h-8 px-2.5 rounded-lg text-[12.5px] text-[var(--text)] hover:bg-[var(--surface-2)] inline-flex items-center gap-1.5 transition-colors"
      >
        <span className="truncate max-w-[105px] sm:max-w-[140px]">{selected.label}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[var(--text-muted)] transition-transform ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Available models"
          className="arena-fade-in absolute bottom-full right-0 mb-2 w-60 max-h-[300px] overflow-y-auto arena-scroll rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl p-1.5 z-40"
        >
          {AVAILABLE_MODELS.map((opt) => {
            const isSelected = opt.id === selected.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => handleSelect(opt)}
                className={`w-full px-2.5 py-2 rounded-lg text-left flex items-center justify-between gap-2 transition-colors ${
                  isSelected
                    ? 'bg-[var(--surface-2)] text-[var(--text)]'
                    : 'text-[var(--text-muted)] hover:bg-[var(--surface-2)]/60 hover:text-[var(--text)]'
                }`}
              >
                <span className="text-[13px] truncate">{opt.label}</span>
                {isSelected && (
                  <Check
                    className="w-3.5 h-3.5 text-[var(--accent)] shrink-0"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
