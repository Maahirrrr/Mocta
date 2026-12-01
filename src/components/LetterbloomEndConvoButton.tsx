import React, { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { mountLetterbloomButton } from '../lib/letterbloom';

interface LetterbloomEndConvoButtonProps {
  onClick: () => void;
  disabled?: boolean;
  label?: string;
  sublabel?: string;
}

export const LetterbloomEndConvoButton: React.FC<LetterbloomEndConvoButtonProps> = ({
  onClick,
  disabled = false,
  label = 'End Convo',
  sublabel = 'Distill chat & copy prompt for any AI',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctrl = mountLetterbloomButton(canvas, {
      text: label,
      onClickAction: () => {
        if (!disabled) onClick();
      },
    });
    return () => ctrl.destroy();
  }, [label, disabled, onClick]);

  return (
    <div
      className={`group relative w-full h-[126px] bg-[#1C1C1B] overflow-hidden border border-[#2e2e2c] transition-opacity duration-200 ${
        disabled ? 'opacity-45 pointer-events-none' : 'cursor-pointer'
      }`}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="block w-full h-full cursor-pointer"
      />

      {/* Semantic button overlay for keyboard navigation and screen readers */}
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        aria-label={`${label}: ${sublabel}`}
        className="sr-only focus:not-sr-only focus:absolute focus:inset-0 focus:z-20 focus:bg-[#1C1C1B]/80 focus:text-[#F4EFE6] focus:font-medium focus:flex focus:items-center focus:justify-center"
      >
        {label} — {sublabel}
      </button>

      {/* Subtle corner action tag so purpose stays crystal clear */}
      <div className="pointer-events-none absolute bottom-2.5 left-3.5 right-3.5 flex items-center justify-between text-[11.5px] font-medium tracking-[0.02em] text-[#A8A08A] group-hover:text-[#F4EFE6] transition-colors">
        <span>{sublabel}</span>
        <span className="inline-flex items-center gap-1 text-[#FFD0B8]">
          <span>Generate</span>
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </span>
      </div>
    </div>
  );
};
