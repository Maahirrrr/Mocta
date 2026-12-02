import React from 'react';
import { PhilosopherId } from '../lib/philosophers';

interface PhilosopherAvatarProps {
  id: PhilosopherId;
  name?: string;
  size?: number;
  className?: string;
}

const PALETTES: Record<
  string,
  { bg: string; robe: string; accent: string; ring: string }
> = {
  socrates: { bg: '#182234', robe: '#47372E', accent: '#3289CE', ring: '#2b8bf2' },
  plato: { bg: '#1B2538', robe: '#3C2F27', accent: '#9A7650', ring: '#9A7650' },
  aristotle: { bg: '#1E242B', robe: '#47372E', accent: '#3289CE', ring: '#3289CE' },
  descartes: { bg: '#151E2E', robe: '#272932', accent: '#F4F1E9', ring: '#3289CE' },
  nietzsche: { bg: '#211B19', robe: '#382B24', accent: '#9A7650', ring: '#D9603A' },
  stoic: { bg: '#19212A', robe: '#47372E', accent: '#9A7650', ring: '#9A7650' },
  vedanta: { bg: '#241D17', robe: '#5B3A24', accent: '#E4A853', ring: '#E4A853' },
  buddhism: { bg: '#1C222D', robe: '#614229', accent: '#F4F1E9', ring: '#9A7650' },
  charvaka: { bg: '#211C18', robe: '#47372E', accent: '#D9603A', ring: '#D9603A' },
};

export const PhilosopherAvatar: React.FC<PhilosopherAvatarProps> = ({
  id,
  name = '',
  size = 28,
  className = '',
}) => {
  const palette = PALETTES[id] || {
    bg: '#182234',
    robe: '#2d2d2a',
    accent: '#3289CE',
    ring: '#3289CE',
  };

  const renderDetail = () => {
    switch (id) {
      case 'socrates':
        return (
          <>
            {/* Rounded bald cranium & classic full Greek philosopher beard */}
            <circle cx="16" cy="12" r="5" fill="#F4F1E9" />
            <path
              d="M11 12.5c0 4 2.2 6.8 5 6.8s5-2.8 5-6.8c-.8 1.3-2 2-5 2s-4.2-.7-5-2z"
              fill="#D9D3C4"
            />
            <path d="M12.2 14.2c1.2 3.2 2.4 4.8 3.8 4.8s2.6-1.6 3.8-4.8z" fill="#9A7650" />
            <circle cx="14.2" cy="11.2" r="0.7" fill="#171716" />
            <circle cx="17.8" cy="11.2" r="0.7" fill="#171716" />
          </>
        );
      case 'plato':
        return (
          <>
            {/* Broad-shouldered bearded philosopher + subtle geometric Ideal arc behind */}
            <circle cx="16" cy="12.2" r="7.5" stroke={palette.accent} strokeWidth="0.8" strokeOpacity="0.45" fill="none" />
            <circle cx="16" cy="11.8" r="4.8" fill="#F4F1E9" />
            <path d="M11.6 10.5c1-3.2 7.8-3.2 8.8 0-2-.9-6.8-.9-8.8 0z" fill="#D5CFC1" />
            <path d="M11.8 13.4c.9 3.6 2.5 5.4 4.2 5.4s3.3-1.8 4.2-5.4z" fill="#B5AA96" />
          </>
        );
      case 'aristotle':
        return (
          <>
            {/* Wavy Lyceum crown curls & sharp trimmed philosopher beard */}
            <circle cx="16" cy="12" r="4.9" fill="#F4F1E9" />
            <path d="M10.8 11c.5-3.4 2.4-5.2 5.2-5.2s4.7 1.8 5.2 5.2c-1.8-1-8.6-1-10.4 0z" fill="#9A7650" />
            <path d="M12.5 14.5c1.1 2.7 2.2 4.1 3.5 4.1s2.4-1.4 3.5-4.1z" fill="#9A7650" />
          </>
        );
      case 'descartes':
        return (
          <>
            {/* Shoulder-length French 17th-c hair, sharp rationalist gaze, white collar */}
            <path d="M9.8 17c.2-6 2.3-10.4 6.2-10.4s6 4.4 6.2 10.4H9.8z" fill="#231D1A" />
            <ellipse cx="16" cy="12.2" rx="4.2" ry="4.8" fill="#F4F1E9" />
            <path d="M12.6 18.8L16 21l3.4-2.2-1.4 2.8h-4z" fill="#F4F1E9" />
            <path d="M14.7 14.8h2.6M16 14.8v1.6" stroke="#47372E" strokeWidth="1" strokeLinecap="round" />
          </>
        );
      case 'nietzsche':
        return (
          <>
            {/* Swept-back brow & iconic heavy walrus mustache */}
            <ellipse cx="16" cy="11.6" rx="4.5" ry="5" fill="#F4F1E9" />
            <path d="M11.6 10c.6-2.5 2.4-3.7 4.4-3.7s3.8 1.2 4.4 3.7c-1.8-1-7-1-8.8 0z" fill="#47372E" />
            <path
              d="M11.3 14.8c1.3-1.4 3.2-1.1 4.7-.1 1.5-1 3.4-1.3 4.7.1-.7 2.1-2.5 2.4-4.7 1.2-2.2 1.2-4 .9-4.7-1.2z"
              fill="#47372E"
            />
          </>
        );
      case 'stoic':
        return (
          <>
            {/* Roman Imperial Marcus Aurelius curls & laurel ring hint */}
            <circle cx="16" cy="12" r="4.8" fill="#F4F1E9" />
            <path
              d="M11 10.2c.6-3 2.7-4.5 5-4.5s4.4 1.5 5 4.5c-1.5-.8-8.5-.8-10 0z"
              fill="#C8C1B2"
            />
            <path d="M12 14.2c1.2 3.3 2.5 4.9 4 4.9s2.8-1.6 4-4.9z" fill="#B5AA96" />
          </>
        );
      case 'vedanta':
        return (
          <>
            {/* Advaita sage portrait with tripundra / subtle Bindu aura */}
            <circle cx="16" cy="12.2" r="7.4" stroke="#E4A853" strokeWidth="0.9" strokeOpacity="0.6" fill="none" />
            <ellipse cx="16" cy="12.2" rx="4.5" ry="5" fill="#EDE2CF" />
            <path d="M14.2 9.4h3.6M14.6 10.6h2.8" stroke="#E4A853" strokeWidth="0.85" strokeLinecap="round" />
            <circle cx="16" cy="11.6" r="0.65" fill="#D9603A" />
          </>
        );
      case 'buddhism':
        return (
          <>
            {/* Calm monastic portrait with ushnisha crest & emptiness ring */}
            <circle cx="16" cy="12.2" r="7.5" stroke="#F4F1E9" strokeWidth="0.7" strokeDasharray="2 2" strokeOpacity="0.5" fill="none" />
            <circle cx="16" cy="6.6" r="1.6" fill="#D6C6B2" />
            <ellipse cx="16" cy="12.2" rx="4.4" ry="5" fill="#EDE2CF" />
            <path d="M13.6 11.8c.5.4 1.2.4 1.6 0M16.8 11.8c.5.4 1.2.4 1.6 0" stroke="#47372E" strokeWidth="0.9" strokeLinecap="round" />
          </>
        );
      case 'charvaka':
        return (
          <>
            {/* Earthly empirical Lokayata realist — keen eye & bold flame-red dot accent */}
            <ellipse cx="16" cy="12" rx="4.6" ry="5" fill="#EBDAC2" />
            <path d="M11.6 9.8c1-2.6 7.8-2.6 8.8 0-1.6-.9-7.2-.9-8.8 0z" fill="#3B2B22" />
            <circle cx="14.3" cy="11.6" r="0.8" fill="#171716" />
            <circle cx="17.7" cy="11.6" r="0.8" fill="#171716" />
            <path d="M13.8 14.8c1.2.6 3.2.6 4.4 0" stroke="#D9603A" strokeWidth="1.2" strokeLinecap="round" fill="none" />
          </>
        );
      default: {
        const initials = (name || id || 'M')
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((w) => w[0]?.toUpperCase() || '')
          .join('');
        return (
          <text
            x="16"
            y="19.5"
            textAnchor="middle"
            fill="#F4F1E9"
            fontSize="11.5"
            fontWeight="600"
            fontFamily="Inter Tight, sans-serif"
          >
            {initials || 'P'}
          </text>
        );
      }
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={`rounded-full shrink-0 border border-[#2d2d2a] select-none ${className}`}
    >
      <circle cx="16" cy="16" r="16" fill={palette.bg} />
      {/* Bust / tunic shoulders */}
      <path d="M6.5 31c1-6 4.5-9 9.5-9s8.5 3 9.5 9z" fill={palette.robe} />
      {renderDetail()}
    </svg>
  );
};
