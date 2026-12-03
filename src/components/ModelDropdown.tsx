import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown } from 'lucide-react';
import { AVAILABLE_MODELS, detectKeyProvider, ModelOption } from '../lib/models';
import {
  fetchProxyUsage,
  getStoredProxyUsage,
  getStoredSessionApiKey,
  ProxyUsageInfo,
} from '../lib/dialectics';

interface ModelDropdownProps {
  value: string;
  onChange: (modelId: string) => void;
}

export const ModelDropdown: React.FC<ModelDropdownProps> = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const [usage, setUsage] = useState<ProxyUsageInfo>(() => getStoredProxyUsage());
  const containerRef = useRef<HTMLDivElement>(null);

  const selected =
    AVAILABLE_MODELS.find((m) => m.id === value) || AVAILABLE_MODELS[0];

  const byoKey = getStoredSessionApiKey().trim();
  const byoProvider = byoKey ? detectKeyProvider(byoKey) : null;

  useEffect(() => {
    if (!open) return;
    if (!byoKey) {
      setUsage(getStoredProxyUsage());
      fetchProxyUsage().then(setUsage).catch(() => {});
    }
    const onDocClick = (e: PointerEvent) => {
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
    const onBack = (e: Event) => {
      e.preventDefault();
      setOpen(false);
    };
    document.addEventListener('pointerdown', onDocClick);
    document.addEventListener('keydown', onKey);
    window.addEventListener('mocta:backbutton', onBack);
    return () => {
      document.removeEventListener('pointerdown', onDocClick);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('mocta:backbutton', onBack);
    };
  }, [open, byoKey]);

  const handleSelect = (opt: ModelOption) => {
    onChange(opt.id);
    setOpen(false);
  };

  const pct = usage.limit > 0 ? Math.min(100, Math.round((usage.used / usage.limit) * 100)) : 0;
  const isLow = usage.remaining <= 3;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select model"
        className="h-9 sm:h-8 px-2 sm:px-2.5 rounded-xl sm:rounded-lg text-[12.5px] text-[var(--text)] hover:bg-[var(--surface-2)] inline-flex items-center gap-1 sm:gap-1.5 transition-colors"
      >
        <span className="truncate max-w-[92px] sm:max-w-[140px]">{selected.label}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[var(--text-muted)] transition-transform ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            aria-label="Available models"
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 460, damping: 32 }}
            className="absolute bottom-full right-0 mb-2 w-64 max-w-[calc(100vw-24px)] rounded-2xl border border-[#343430] bg-[#1c1c1a] shadow-[0_16px_48px_rgba(0,0,0,0.8)] overflow-hidden z-50"
          >
          {/* Usage & Limit Header */}
          <div className="px-3.5 py-2.5 border-b border-[var(--border)] bg-[#141413] space-y-1.5">
            {byoKey ? (
              <div className="flex items-center justify-between gap-2 text-[11.5px]">
                <span className="text-[var(--text-muted)]">
                  {byoProvider ? byoProvider.toUpperCase() : 'BYO'} Key
                </span>
                <span className="text-[#8fd4b0] font-medium">Unlimited</span>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2 text-[11.5px]">
                  <span className="text-[var(--text-muted)]">Free quota</span>
                  <span
                    className={`font-medium tabular ${
                      isLow ? 'text-[#f2b39c]' : 'text-[var(--text)]'
                    }`}
                  >
                    {usage.used} / {usage.limit}
                  </span>
                </div>
                <div className="w-full h-1 rounded-full bg-[#262624] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isLow ? 'bg-[#d9603a]' : 'bg-[#2b8bf2]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </>
            )}
          </div>

          <div className="p-1.5 space-y-0.5">
            {AVAILABLE_MODELS.map((opt) => {
              const isSelected = opt.id === selected.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(opt)}
                  className={`w-full px-3 py-2.5 sm:py-2 rounded-xl sm:rounded-lg text-left flex items-center justify-between gap-2 transition-colors active:bg-[#2a2a27] ${
                    isSelected
                      ? 'bg-[#262624] text-[var(--text)]'
                      : 'text-[var(--text-muted)] hover:bg-[#222220] hover:text-[var(--text)]'
                  }`}
                >
                  <span className="text-[13.5px] sm:text-[13px] truncate">{opt.label}</span>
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
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
};
