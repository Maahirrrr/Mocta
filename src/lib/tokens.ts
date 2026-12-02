/**
 * Single Source of Truth — Design tokens extracted directly from Mocta landing page
 * (`tailwind.config.js` & `src/index.css`).
 */
export const MOCTA_TOKENS = {
  colors: {
    backdrop: '#0c0c0b',
    paper: '#171716',
    surface: '#20201e',
    surfaceDeep: '#111110',
    skyBlue: '#2b8bf2',
    skyBlueHover: '#1f78dc',
    ember: '#d9603a',
    ink: '#f7f6f2',
    mutedInk: '#a3a29a',
    hairline: '#2d2d2a',
    survivedBg: '#1a2920',
    survivedBorder: '#2f6e49',
    survivedInk: '#b4e7c6',
  },
  motion: {
    easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
    fastMs: 150,
    panelMs: 220,
  },
} as const;
