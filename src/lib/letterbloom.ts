export interface LetterbloomPalette {
  name: string;
  bg: string;
  flower: string;
  stem: string;
  line: string;
  type: string;
  core: string;
}

export const EMBER_PALETTE: LetterbloomPalette = {
  name: 'Ember',
  bg: '#1C1C1B',
  flower: '#D9603A',
  stem: '#A8A08A',
  line: '#FFD0B8',
  type: '#F4EFE6',
  core: '#0E0B0A',
};

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashIdFrame(id: number, frame: number): number {
  let x = (id * 374761393 + frame * 668265263) ^ 0x5bf03635;
  x = Math.imul(x ^ (x >>> 13), 1274126177);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

interface Vec2 {
  x: number;
  y: number;
}

interface LeafSpec {
  id: number;
  t: number; // along stem 0..1
  side: number;
  angle: number;
  len: number; // in S
  layer: 0 | 1;
  delay: number;
}

interface HairSpec {
  t: number;
  side: number;
  angle: number;
}

interface StemSpec {
  id: number;
  pts: Vec2[];
  widthFrac: number;
  cuts: { a: number; b: number; layer: 0 | 1 }[];
  delay: number;
  dur: number;
  leaves: LeafSpec[];
  hairs: HairSpec[];
  tip: {
    kind: 'poppy' | 'pod' | 'leaf' | 'curl';
    layer: 0 | 1;
    radiusS?: number;
    twinRadiusS?: number;
    twinOffset?: Vec2;
    lenS?: number;
    rot?: number;
    phase1?: number;
    phase2?: number;
    id: number;
  } | null;
}

interface LetterGarden {
  char: string;
  x: number;
  y: number;
  width: number;
  bornAt: number;
  isOdd: boolean;
  stems: StemSpec[];
  cutStems: StemSpec[];
  leanX: number;
  leanY: number;
  faceX: number;
  faceY: number;
}

interface Butterfly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  seed: number;
  bornAt: number;
  targetLetterIdx: number;
  targetPos?: Vec2;
  targetRadiusPx?: number;
  state: 'fly' | 'perch' | 'leave';
}

function springVal(tSec: number): number {
  if (tSec <= 0) return 0;
  if (tSec > 2.2) return 1;
  return 1 - Math.exp(-7 * tSec) * Math.cos(15 * tSec);
}

function petalSpring(tSec: number): number {
  if (tSec <= 0) return 0;
  if (tSec > 2.0) return 1;
  return 1 - Math.exp(-8 * tSec) * Math.cos(14 * tSec);
}

function easeOutCubic(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - x, 3);
}

function smoothstep(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
}

function buildVinePts(
  start: Vec2,
  dir: number,
  len: number,
  curviness: number,
  rng: () => number,
  withCurlTip: boolean
): Vec2[] {
  const pts: Vec2[] = [];
  const steps = 40;
  const stepLen = len / steps;
  const bend = (rng() * 2 - 1) * 0.6;
  const amp = (0.35 + rng() * 0.45) * curviness;
  const waves = 1 + rng() * 1.6;
  const phase = rng() * Math.PI * 2;

  let x = start.x;
  let y = start.y;
  pts.push({ x, y });

  for (let i = 1; i <= steps; i++) {
    const u = i / steps;
    const h =
      dir +
      bend * u +
      amp * Math.sin(u * Math.PI * waves + phase) * Math.min(1, 3 * u);
    x += Math.cos(h) * stepLen;
    y += Math.sin(h) * stepLen;
    pts.push({ x, y });
  }

  if (withCurlTip) {
    const endH = dir + bend;
    const curlSide = rng() < 0.5 ? 1 : -1;
    let r = 0.05 + rng() * 0.05;
    let ang = endH;
    const totalPts = 14;
    for (let j = 1; j <= totalPts; j++) {
      const f = j / totalPts;
      ang += curlSide * ((Math.PI * 3.2) / totalPts);
      const curR = r * (1 - 0.5 * f);
      x += Math.cos(ang) * curR * 0.35;
      y += Math.sin(ang) * curR * 0.35;
      pts.push({ x, y });
    }
  }

  return pts;
}

function splitCuts(rng: () => number): { a: number; b: number; layer: 0 | 1 }[] {
  const nCuts = 1 + Math.floor(rng() * 3);
  const pts: number[] = [0];
  for (let i = 0; i < nCuts; i++) {
    pts.push(0.15 + rng() * 0.7);
  }
  pts.sort((x, y) => x - y);
  pts.push(1);
  const segs: { a: number; b: number; layer: 0 | 1 }[] = [];
  let layer: 0 | 1 = rng() < 0.5 ? 0 : 1;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    let b = pts[i + 1];
    if (i < pts.length - 2 && rng() < 0.3) {
      b = Math.max(a + 0.02, b - (0.02 + rng() * 0.03));
    }
    segs.push({ a, b, layer });
    layer = layer === 0 ? 1 : 0;
  }
  return segs;
}

export interface LetterbloomController {
  triggerBurst: () => void;
  updateText: (text: string) => void;
  destroy: () => void;
}

export function mountLetterbloomButton(
  canvas: HTMLCanvasElement,
  options?: {
    text?: string;
    palette?: LetterbloomPalette;
    onClickAction?: () => void;
  }
): LetterbloomController {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { triggerBurst: () => {}, updateText: () => {}, destroy: () => {} };
  }

  const palette = options?.palette || EMBER_PALETTE;
  let currentText = options?.text || 'End Convo';
  let destroyed = false;
  let rafId = 0;
  let S = 44;
  let W = 300;
  let H = 80;
  let dpr = 1;
  let gardenSeed = 1337;
  let letters: LetterGarden[] = [];
  let butterflies: Butterfly[] = [];
  let ptrX = -9999;
  let ptrY = -9999;
  let ptrInside = false;

  const calmQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = calmQuery.matches;

  const fontStr = (px: number) => `600 ${px}px "Playfair Display", Georgia, serif`;

  const buildStem = (
    id: number,
    pts: Vec2[],
    len: number,
    delay: number,
    widthFrac: number,
    poppyChance: number,
    leafiness: number,
    bloomScale: number,
    isFirstForcedPoppy: boolean,
    rng: () => number,
    wFrac: number,
    isBranch = false
  ): StemSpec => {
    const cuts = splitCuts(rng);
    const layerOf = (u: number): 0 | 1 => {
      for (const s of cuts) {
        if (u >= s.a && u <= s.b) return s.layer;
      }
      return cuts[cuts.length - 1]?.layer ?? 1;
    };

    const leafCount = Math.min(3, Math.floor(rng() * 2.8 * leafiness));
    const leaves: LeafSpec[] = [];
    for (let i = 0; i < leafCount; i++) {
      const t = 0.25 + rng() * 0.6;
      leaves.push({
        id: id * 100 + i,
        t,
        side: i % 2 === 0 ? 1 : -1,
        angle: 0.55 + rng() * 0.5,
        len: (0.14 + rng() * 0.2) * (isBranch ? 0.8 : 1),
        layer: layerOf(t),
        delay: delay + t * Math.max(320, len * 620),
      });
    }

    const hairs: HairSpec[] = [];
    const hairCount = Math.floor(rng() * 3);
    for (let h = 0; h < hairCount; h++) {
      hairs.push({
        t: 0.2 + rng() * 0.65,
        side: rng() < 0.5 ? 1 : -1,
        angle: 2.5,
      });
    }

    const dur = Math.max(320, len * 620);
    const endPt = pts[pts.length - 1];
    const prevPt = pts[Math.max(0, pts.length - 2)];
    const tipAngle = Math.atan2(endPt.y - prevPt.y, endPt.x - prevPt.x);

    let tipKind: 'poppy' | 'pod' | 'leaf' | 'curl' = 'curl';
    if (isFirstForcedPoppy || rng() < poppyChance) tipKind = 'poppy';
    else {
      const r = rng();
      if (r < 0.45) tipKind = 'pod';
      else if (r < 0.6) tipKind = 'leaf';
      else tipKind = 'curl';
    }

    const overLetterBody =
      endPt.y >= -0.78 && endPt.y <= 0.05 && Math.abs(endPt.x) <= wFrac * 0.5;
    const tipLayer: 0 | 1 =
      tipKind === 'poppy'
        ? overLetterBody
          ? rng() < 0.78
            ? 0
            : 1
          : rng() < 0.6
          ? 1
          : 0
        : layerOf(1);

    let tip: StemSpec['tip'] = null;
    if (tipKind === 'poppy') {
      const rS = (0.17 + rng() * 0.16) * bloomScale * (isBranch ? 0.75 : 1);
      const hasTwin = !isBranch && rng() < 0.1;
      tip = {
        kind: 'poppy',
        layer: tipLayer,
        radiusS: rS,
        twinRadiusS: hasTwin ? rS * (0.6 + rng() * 0.3) : undefined,
        twinOffset: hasTwin
          ? { x: (rng() < 0.5 ? -1 : 1) * rS * 0.9, y: -rS * 0.35 }
          : undefined,
        rot: tipAngle + Math.PI * 0.5 + (rng() * 0.6 - 0.3),
        phase1: rng() * Math.PI * 2,
        phase2: rng() * Math.PI * 2,
        id: id * 17 + 9,
      };
    } else if (tipKind === 'pod') {
      tip = {
        kind: 'pod',
        layer: tipLayer,
        lenS: 0.11 + rng() * 0.05,
        rot: tipAngle,
        id: id * 17 + 11,
      };
    } else if (tipKind === 'leaf') {
      tip = {
        kind: 'leaf',
        layer: tipLayer,
        lenS: 0.16 + rng() * 0.16,
        rot: tipAngle,
        id: id * 17 + 13,
      };
    }

    return {
      id,
      pts,
      widthFrac,
      cuts,
      delay,
      dur,
      leaves,
      hairs,
      tip,
    };
  };

  const layoutAndBuild = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    W = Math.max(220, rect.width);
    H = Math.max(64, rect.height);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);

    // Target comfortable crisp Playfair size inside the button container
    ctx.font = fontStr(100);
    const chars = Array.from(currentText);
    const total100 = chars.reduce((sum, ch) => {
      const m = ctx.measureText(ch).width;
      return sum + (ch === ' ' ? m * 1.3 : m);
    }, 0);
    const ratio = total100 / 100 || 1;
    S = Math.min(H * 0.44, (W * 0.56) / ratio);
    S = Math.max(22, Math.min(40, S));

    ctx.font = fontStr(S);
    const widths = chars.map((ch) => {
      const w = ctx.measureText(ch).width;
      return ch === ' ' ? w * 1.3 : w;
    });
    const totalW = widths.reduce((a, b) => a + b, 0);
    let cursorX = W / 2 - totalW / 2;
    const baseLineY = H * 0.46 + 0.33 * S;
    const now = performance.now();

    letters = [];
    let wordSeed = gardenSeed;
    let letterInWordIdx = 0;

    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      const w = widths[i];
      const centerX = cursorX + w / 2;
      cursorX += w;

      if (ch === ' ') {
        wordSeed += 7919;
        letterInWordIdx = 0;
        letters.push({
          char: ' ',
          x: centerX,
          y: baseLineY,
          width: w,
          bornAt: now,
          isOdd: i % 2 === 1,
          stems: [],
          cutStems: [],
          leanX: 0,
          leanY: 0,
          faceX: 0,
          faceY: 0,
        });
        continue;
      }

      const wrng = mulberry32(wordSeed);
      const poppyChance = 0.34 + wrng() * 0.22;
      const leafiness = 0.7 + wrng() * 0.7;
      const lean = (wrng() * 2 - 1) * 0.28;
      const bloomScale = 0.95 + wrng() * 0.35;
      const curviness = 0.8 + wrng() * 0.55;

      const rng = mulberry32(wordSeed + letterInWordIdx * 1013);
      const wFrac = w / S;
      const stems: StemSpec[] = [];

      // Upward stem 1 (always blooms poppy on first letter of word)
      const baseX1 = (rng() * 2 - 1) * 0.35 * wFrac;
      const baseY1 = -rng() * 0.28;
      const dir1 = -Math.PI * 0.5 + lean * 0.5 + (rng() * 2 - 1) * 0.35;
      const len1 = 0.65 + rng() * 0.45;
      const forcePoppy = letterInWordIdx === 0;
      const tipWillCurl1 = !forcePoppy && rng() > poppyChance + 0.45;
      const pts1 = buildVinePts({ x: baseX1, y: baseY1 }, dir1, len1, curviness, rng, tipWillCurl1);
      stems.push(
        buildStem(i * 10 + 1, pts1, len1, 40 + i * 35, 0.018, poppyChance, leafiness, bloomScale, forcePoppy, rng, wFrac)
      );

      // Optional upward stem 2
      if (rng() < 0.5) {
        const baseX2 = (rng() * 2 - 1) * 0.35 * wFrac;
        const baseY2 = -rng() * 0.3;
        const dir2 = -Math.PI * 0.5 + lean * 0.5 + (rng() * 2 - 1) * 0.45;
        const len2 = 0.5 + rng() * 0.48;
        const pts2 = buildVinePts({ x: baseX2, y: baseY2 }, dir2, len2, curviness, rng, rng() < 0.25);
        stems.push(
          buildStem(i * 10 + 2, pts2, len2, 170 + i * 35, 0.017, poppyChance, leafiness, bloomScale, false, rng, wFrac)
        );
      }

      // First letter left curl + last letter side spray
      if (letterInWordIdx === 0) {
        const lenC = 0.45 + rng() * 0.3;
        const ptsC = buildVinePts({ x: -0.3 * wFrac, y: -0.25 }, -Math.PI + (rng() * 0.4 - 0.2), lenC, curviness, rng, true);
        stems.push(
          buildStem(i * 10 + 3, ptsC, lenC, 120 + i * 30, 0.015, 0.25, leafiness, bloomScale, false, rng, wFrac, true)
        );
      }

      if (i === chars.length - 1 || chars[i + 1] === ' ') {
        const lenS = 0.5 + rng() * 0.3;
        const ptsS = buildVinePts({ x: 0.25 * wFrac, y: -0.22 }, -0.35 + (rng() * 0.5 - 0.25), lenS, curviness, rng, false);
        stems.push(
          buildStem(i * 10 + 4, ptsS, lenS, 150 + i * 30, 0.016, 0.85, leafiness, bloomScale, true, rng, wFrac, false)
        );
      }

      letterInWordIdx++;
      letters.push({
        char: ch,
        x: centerX,
        y: baseLineY,
        width: w,
        bornAt: now,
        isOdd: i % 2 === 1,
        stems,
        cutStems: [],
        leanX: 0,
        leanY: 0,
        faceX: 0,
        faceY: 0,
      });
    }
  };

  const spawnButterfly = (xHint?: number, yHint?: number) => {
    if (reducedMotion) return;
    if (butterflies.length >= 6) {
      butterflies[0].state = 'leave';
    }
    const candidates: { lIdx: number; pt: Vec2; r: number }[] = [];
    letters.forEach((l, lIdx) => {
      l.stems.concat(l.cutStems).forEach((st) => {
        if (st.tip?.kind === 'poppy') {
          const end = st.pts[st.pts.length - 1];
          candidates.push({
            lIdx,
            pt: { x: l.x + end.x * S, y: l.y + end.y * S },
            r: (st.tip.radiusS || 0.24) * S,
          });
        }
      });
    });

    const chosen = candidates[Math.floor(Math.random() * Math.max(1, candidates.length))];
    const fromLeft = (xHint ?? W * 0.5) < W * 0.5;
    butterflies.push({
      x: fromLeft ? -24 : W + 24,
      y: yHint ?? H * (0.2 + Math.random() * 0.55),
      vx: fromLeft ? 0.14 : -0.14,
      vy: 0,
      seed: Math.random() * 100,
      bornAt: performance.now(),
      targetLetterIdx: chosen ? chosen.lIdx : -1,
      targetPos: chosen ? chosen.pt : { x: W * 0.65, y: H * 0.4 },
      targetRadiusPx: chosen ? chosen.r : 16,
      state: 'fly',
    });
  };

  const triggerBurst = () => {
    const liveNonSpace = letters.filter((l) => l.char !== ' ');
    const target = liveNonSpace[liveNonSpace.length - 1];
    if (target) {
      const rng = mulberry32(Math.floor(performance.now()));
      const burstCount = 2;
      const now = performance.now();
      for (let k = 0; k < burstCount; k++) {
        const len = 0.45 + rng() * 0.38;
        const angle = -0.75 + rng() * 0.9;
        const pts = buildVinePts({ x: 0.22 * (target.width / S), y: -0.2 }, angle, len, 1.0, rng, false);
        const st = buildStem(
          9000 + target.cutStems.length + k,
          pts,
          len,
          0,
          0.017,
          k === 0 ? 1.0 : 0.6,
          1.0,
          1.15,
          k === 0,
          rng,
          target.width / S
        );
        target.cutStems.push(st);
      }
      target.bornAt = now;
    }
    spawnButterfly();
  };

  const drawSmoothOpen = (pts: Vec2[], width: number, color: string) => {
    if (pts.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i].x + pts[i + 1].x) * 0.5;
      const my = (pts[i].y + pts[i + 1].y) * 0.5;
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last.x, last.y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(1, width);
    ctx.strokeStyle = color;
    ctx.stroke();
  };

  const drawPoppy = (
    cx: number,
    cy: number,
    R: number,
    rot: number,
    phase1: number,
    phase2: number,
    openAgeMs: number,
    faceX: number,
    faceY: number,
    id: number,
    frameIdx: number
  ) => {
    if (R < 2) return;
    const faceStrength = Math.hypot(faceX, faceY);
    const totalRot = rot + 0.22 * faceX;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(totalRot);
    if (faceStrength > 0.01) {
      ctx.scale(1 - 0.16 * faceStrength, 1);
    }

    const petals = [
      { ox: -0.42, oy: -0.24, rx: 0.6, ry: 0.56, r: -0.4, depth: 0, delay: 0 },
      { ox: 0.44, oy: -0.22, rx: 0.6, ry: 0.56, r: 0.4, depth: 0.04, delay: 85 },
      { ox: -0.38, oy: 0.24, rx: 0.6, ry: 0.5, r: 0.3, depth: 0.12, delay: 170 },
      { ox: 0.4, oy: 0.26, rx: 0.6, ry: 0.5, r: -0.3, depth: 0.12, delay: 255 },
    ];

    petals.forEach((p, idx) => {
      const tSec = reducedMotion ? 2 : Math.max(0, (openAgeMs - p.delay) / 1000);
      const s = petalSpring(tSec);
      if (s <= 0.01) return;

      ctx.save();
      ctx.translate(faceX * p.depth * R, faceY * p.depth * R);
      ctx.translate(0, 0.45 * R);
      ctx.scale(s, s);
      ctx.rotate((1 - Math.min(1, s)) * 0.5 * (idx % 2 === 0 ? -1 : 1));
      ctx.translate(0, -0.45 * R);

      ctx.translate(p.ox * R, p.oy * R);
      ctx.rotate(p.r);

      const n = 28;
      ctx.beginPath();
      for (let k = 0; k <= n; k++) {
        const theta = (k / n) * Math.PI * 2;
        const crinkle =
          1 +
          0.045 * Math.sin(5 * theta + phase1 + idx) +
          0.03 * Math.sin(9 * theta + phase2) +
          0.012 * Math.sin(15 * theta + 2 * idx);
        const px = Math.cos(theta) * p.rx * R * crinkle;
        const py = Math.sin(theta) * p.ry * R * crinkle;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = palette.flower;
      ctx.fill();

      // Delicate radiating petal lines when radius >= 7px
      if (R >= 7 && s > 0.4) {
        const lineFrac = Math.min(1, (s - 0.4) / 0.5);
        [-0.32, 0.05, 0.36].forEach((off, li) => {
          ctx.beginPath();
          const reach = (0.52 + (li === 1 ? 0.18 : 0.08)) * p.ry * R * lineFrac;
          ctx.moveTo(Math.cos(off) * 0.25 * R, Math.sin(off) * 0.25 * R);
          ctx.quadraticCurveTo(
            Math.cos(off + 0.08) * reach * 0.65,
            Math.sin(off + 0.08) * reach * 0.65,
            Math.cos(off) * reach,
            Math.sin(off) * reach
          );
          ctx.strokeStyle = palette.line;
          ctx.lineWidth = Math.max(0.7, R * (li === 1 ? 0.032 * 0.9 : 0.032 * 0.75));
          ctx.lineCap = 'round';
          ctx.stroke();
        });
      }

      ctx.restore();
    });

    // Core + Stamen dots + Seed Cap
    const centerP = reducedMotion ? 1 : easeOutCubic((openAgeMs - 335) / 520);
    if (centerP > 0.01) {
      const ox = faceX * 0.3 * R;
      const oy = faceY * 0.3 * R - 0.02 * R;
      const boilR = 0.24 * R * centerP * (0.98 + 0.04 * hashIdFrame(id, frameIdx));

      ctx.beginPath();
      ctx.ellipse(ox, oy, boilR, boilR * 0.86, 0, 0, Math.PI * 2);
      ctx.fillStyle = palette.core;
      ctx.fill();

      if (R >= 7) {
        for (let st = 0; st < 11; st++) {
          if (centerP < (st / 11) * 0.7) continue;
          const a = (st / 11) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(
            ox + Math.cos(a) * 0.33 * R,
            oy + Math.sin(a) * 0.33 * R,
            Math.max(0.8, 0.045 * R),
            0,
            Math.PI * 2
          );
          ctx.fillStyle = palette.core;
          ctx.fill();
        }
      }

      ctx.beginPath();
      ctx.ellipse(
        faceX * 0.36 * R,
        faceY * 0.36 * R - 0.02 * R,
        0.085 * R * centerP,
        0.075 * R * centerP,
        0,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = palette.stem;
      ctx.fill();
    }

    ctx.restore();
  };

  const drawLeaf = (x: number, y: number, lenPx: number, angle: number, s: number) => {
    if (s <= 0.01 || lenPx < 2) return;
    const L = lenPx * s;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    const n = 22;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let i = 1; i <= n; i++) {
      const u = i / n;
      const phase = (u * 5.5) % 1;
      const tooth = phase < 0.7 ? phase / 0.7 : 1 - (phase - 0.7) / 0.3;
      const hw = 0.3 * L * Math.sin(Math.PI * Math.pow(u, 0.8)) * (0.28 + 0.72 * tooth);
      const bendY = -0.08 * L * u * (1 - u);
      ctx.lineTo(u * L, hw + bendY);
    }
    for (let i = n; i >= 1; i--) {
      const u = i / n;
      const phase = ((u + 0.09) * 5.5) % 1;
      const tooth = phase < 0.7 ? phase / 0.7 : 1 - (phase - 0.7) / 0.3;
      const hw = 0.3 * L * Math.sin(Math.PI * Math.pow(u, 0.8)) * (0.28 + 0.72 * tooth);
      const bendY = -0.08 * L * u * (1 - u);
      ctx.lineTo(u * L, -hw + bendY);
    }
    ctx.closePath();
    ctx.fillStyle = palette.stem;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0.05 * L, 0);
    ctx.lineTo(0.85 * L, 0);
    ctx.strokeStyle = palette.bg;
    ctx.lineWidth = Math.max(0.7, 0.022 * L);
    ctx.stroke();

    ctx.restore();
  };

  const drawPod = (x: number, y: number, lenPx: number, angle: number, s: number) => {
    if (s <= 0.01 || lenPx < 2) return;
    const L = lenPx * s;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = palette.stem;

    ctx.beginPath();
    ctx.ellipse(0.55 * L, 0, 0.55 * L, 0.44 * L, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(1.12 * L, 0, 0.1 * L, 0.36 * L, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = palette.bg;
    ctx.lineWidth = Math.max(0.7, 0.045 * L);
    [-0.22, 0, 0.22].forEach((rOff) => {
      ctx.beginPath();
      ctx.moveTo(0.15 * L, rOff * L * 0.5);
      ctx.quadraticCurveTo(0.55 * L, rOff * L, 0.95 * L, rOff * L * 0.6);
      ctx.stroke();
    });

    ctx.restore();
  };

  const drawButterfly = (b: Butterfly, now: number) => {
    const tSec = (now - b.bornAt) / 1000;
    const size = Math.max(10, 0.26 * S);
    let open = Math.abs(Math.cos(17 * tSec));
    let bobY = Math.sin(13 * tSec) * 0.6;
    let bodyTilt = Math.max(-0.5, Math.min(0.5, b.vx * 2.4));

    if (b.state === 'perch') {
      const burst = Math.sin(0.9 * tSec + b.seed) > 0.75;
      open = burst ? Math.abs(Math.cos(18 * tSec)) : 0.25 + 0.15 * Math.sin(2 * tSec);
      bobY = 0;
      bodyTilt = -0.15;
    }

    ctx.save();
    ctx.translate(b.x, b.y + bobY);
    ctx.rotate(bodyTilt);

    const wingSquash = 0.12 + 0.88 * open;
    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.scale(side * wingSquash, 1);

      // Lower & upper wings
      ctx.beginPath();
      ctx.ellipse(0.46 * size, 0.28 * size, 0.36 * size, 0.3 * size, 0.5, 0, Math.PI * 2);
      ctx.fillStyle = palette.type;
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(0.55 * size, -0.32 * size, 0.55 * size, 0.36 * size, -0.55, 0, Math.PI * 2);
      ctx.fillStyle = palette.type;
      ctx.fill();

      if (open > 0.3) {
        ctx.beginPath();
        ctx.arc(0.84 * size, -0.48 * size, 0.12 * size, 0, Math.PI * 2);
        ctx.fillStyle = palette.flower;
        ctx.fill();

        ctx.strokeStyle = palette.bg;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(0.2 * size, -0.1 * size);
        ctx.lineTo(0.65 * size, -0.38 * size);
        ctx.moveTo(0.22 * size, 0.05 * size);
        ctx.lineTo(0.6 * size, 0.22 * size);
        ctx.stroke();
      }
      ctx.restore();
    });

    // Body + antennae
    ctx.beginPath();
    ctx.ellipse(0, 0, 0.07 * size, 0.46 * size, 0, 0, Math.PI * 2);
    ctx.fillStyle = palette.stem;
    ctx.fill();

    ctx.strokeStyle = palette.stem;
    ctx.lineWidth = 1;
    [-1, 1].forEach((s) => {
      ctx.beginPath();
      ctx.moveTo(0, -0.38 * size);
      ctx.quadraticCurveTo(s * 0.2 * size, -0.7 * size, s * 0.34 * size, -0.78 * size);
      ctx.stroke();
    });

    ctx.restore();
  };

  const renderFrame = (now: number) => {
    rafId = 0;
    if (destroyed) return;

    const frameIdx = reducedMotion ? 0 : Math.floor(now / 120);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, W, H);

    // Update pointer lean per letter
    const reach = Math.max(180, 3.2 * S);
    for (const l of letters) {
      if (l.char === ' ') continue;
      if (ptrInside && !reducedMotion) {
        const ax = l.x;
        const ay = l.y - 0.55 * S;
        const dx = ptrX - ax;
        const dy = ptrY - ay;
        const d = Math.hypot(dx, dy);
        if (d < reach && d > 1) {
          const str = smoothstep(1 - d / reach);
          l.leanX += ((dx / d) * str - l.leanX) * 0.08;
          l.leanY += ((dy / d) * str - l.leanY) * 0.08;
          const fStr = smoothstep(1 - d / 260) * Math.min(1, d / 35);
          l.faceX += ((dx / d) * fStr - l.faceX) * 0.09;
          l.faceY += ((dy / d) * fStr - l.faceY) * 0.09;
        } else {
          l.leanX += (0 - l.leanX) * 0.06;
          l.leanY += (0 - l.leanY) * 0.06;
          l.faceX += (0 - l.faceX) * 0.07;
          l.faceY += (0 - l.faceY) * 0.07;
        }
      } else {
        l.leanX += (0 - l.leanX) * 0.06;
        l.leanY += (0 - l.leanY) * 0.06;
        l.faceX += (0 - l.faceX) * 0.07;
        l.faceY += (0 - l.faceY) * 0.07;
      }
    }

    const transformPt = (l: LetterGarden, p: Vec2, boilJitter: Vec2): Vec2 => {
      const h = Math.max(0, Math.min(2.5, -p.y));
      let px = l.x + p.x * S;
      let py = l.y + p.y * S;

      // Birth sway 2.5s
      if (!reducedMotion) {
        const bt = (now - l.bornAt) / 1000;
        if (bt < 2.5) {
          const dir = l.isOdd ? -1 : 1;
          const dec = Math.exp(-3.2 * bt);
          px += dir * 0.07 * S * h * dec * Math.sin(11 * bt);
          py += 0.035 * S * h * dec * Math.sin(11 * bt + 1.2);
        }
      }

      // Cursor lean
      const leanGain = 0.5 * h * h + 0.5 * h;
      px += l.leanX * (0.1 * S) * leanGain + boilJitter.x;
      py += l.leanY * (0.05 * S) * leanGain + boilJitter.y;
      return { x: px, y: py };
    };

    const drawLayer = (targetLayer: 0 | 1) => {
      for (const l of letters) {
        if (l.char === ' ') continue;
        const allStems = [...l.stems, ...l.cutStems];
        for (const st of allStems) {
          const elapsed = reducedMotion ? 9999 : now - l.bornAt - st.delay;
          if (elapsed <= 0) continue;
          const p = reducedMotion ? 1 : easeOutCubic(elapsed / st.dur);
          const bx = reducedMotion ? 0 : (hashIdFrame(st.id, frameIdx) - 0.5) * 1.4;
          const by = reducedMotion ? 0 : (hashIdFrame(st.id + 55, frameIdx) - 0.5) * 1.4;
          const jitter = { x: bx, y: by };

          // Draw segments belonging to this weave layer
          const maxIdx = Math.floor(p * (st.pts.length - 1));
          for (const seg of st.cuts) {
            if (seg.layer !== targetLayer) continue;
            const sIdx = Math.floor(seg.a * (st.pts.length - 1));
            const eIdx = Math.min(maxIdx, Math.ceil(seg.b * (st.pts.length - 1)));
            if (eIdx <= sIdx) continue;
            const worldPts = st.pts.slice(sIdx, eIdx + 1).map((pt) => transformPt(l, pt, jitter));
            drawSmoothOpen(worldPts, st.widthFrac * S, palette.stem);
          }

          // Leaves on this layer
          for (const lf of st.leaves) {
            if (lf.layer !== targetLayer) continue;
            const lElapsed = reducedMotion ? 2000 : now - l.bornAt - lf.delay;
            if (lElapsed <= 0) continue;
            const idx = Math.min(st.pts.length - 2, Math.floor(lf.t * (st.pts.length - 1)));
            const base = transformPt(l, st.pts[idx], jitter);
            const next = transformPt(l, st.pts[idx + 1], jitter);
            const tang = Math.atan2(next.y - base.y, next.x - base.x);
            drawLeaf(base.x, base.y, lf.len * S, tang + lf.side * lf.angle, springVal(lElapsed / 1000));
          }

          // Tip on this layer at 80% draw progress
          if (st.tip && st.tip.layer === targetLayer && p >= 0.8) {
            const tipAge = reducedMotion ? 2500 : elapsed - st.dur * 0.8;
            const endRaw = st.pts[st.pts.length - 1];
            const prevRaw = st.pts[Math.max(0, st.pts.length - 2)];
            const endPt = transformPt(l, endRaw, jitter);
            const prevPt = transformPt(l, prevRaw, jitter);
            const tipRot = Math.atan2(endPt.y - prevPt.y, endPt.x - prevPt.x);

            if (st.tip.kind === 'poppy' && st.tip.radiusS) {
              const R = st.tip.radiusS * S;
              drawPoppy(
                endPt.x,
                endPt.y,
                R,
                st.tip.rot || 0,
                st.tip.phase1 || 0,
                st.tip.phase2 || 0,
                tipAge,
                l.faceX,
                l.faceY,
                st.tip.id,
                frameIdx
              );
              if (st.tip.twinRadiusS && st.tip.twinOffset && tipAge > 120) {
                drawPoppy(
                  endPt.x + st.tip.twinOffset.x * S,
                  endPt.y + st.tip.twinOffset.y * S,
                  st.tip.twinRadiusS * S,
                  (st.tip.rot || 0) + 0.35,
                  (st.tip.phase1 || 0) + 1.1,
                  (st.tip.phase2 || 0) + 0.7,
                  tipAge - 120,
                  l.faceX,
                  l.faceY,
                  st.tip.id + 50,
                  frameIdx
                );
              }
            } else if (st.tip.kind === 'pod' && st.tip.lenS) {
              drawPod(endPt.x, endPt.y, st.tip.lenS * S, tipRot, springVal(tipAge / 1000));
            } else if (st.tip.kind === 'leaf' && st.tip.lenS) {
              drawLeaf(endPt.x, endPt.y, st.tip.lenS * S, tipRot, springVal(tipAge / 1000));
            }
          }
        }
      }
    };

    // Layer 0 (behind typography)
    drawLayer(0);

    // Draw Serif Typography
    ctx.font = fontStr(S);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = palette.type;
    for (const l of letters) {
      if (l.char !== ' ') ctx.fillText(l.char, l.x, l.y);
    }

    // Layer 1 (weaving over typography)
    drawLayer(1);

    // Update & draw fluttering butterflies
    for (let i = butterflies.length - 1; i >= 0; i--) {
      const b = butterflies[i];
      if (b.state === 'fly' && b.targetPos) {
        const tgt = b.targetPos;
        const dx = tgt.x - b.x;
        const dy = (tgt.y - (b.targetRadiusPx || 16) * 0.55) - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 6) {
          b.state = 'perch';
          b.x = tgt.x;
          b.y = tgt.y - (b.targetRadiusPx || 16) * 0.55;
        } else {
          const speed = Math.min(0.34, 0.06 + 0.0016 * dist);
          const tS = (now - b.bornAt) / 1000;
          const wobX = Math.sin(7 * tS + b.seed) * 0.12;
          const wobY = Math.cos(4.3 * tS + b.seed) * 0.1;
          const tvx = (dx / dist) * speed * 16 + wobX;
          const tvy = (dy / dist) * speed * 16 + wobY;
          b.vx += (tvx - b.vx) * 0.06;
          b.vy += (tvy - b.vy) * 0.06;
          b.x += b.vx;
          b.y += b.vy;
        }
      } else if (b.state === 'leave') {
        b.vx += (0.25 - b.vx) * 0.05;
        b.vy += (-0.28 - b.vy) * 0.05;
        b.x += b.vx * 16;
        b.y += b.vy * 16;
        if (b.y < -40 || b.x > W + 50 || b.x < -50) {
          butterflies.splice(i, 1);
          continue;
        }
      }
      drawButterfly(b, now);
    }

    if (!reducedMotion) {
      rafId = requestAnimationFrame(renderFrame);
    }
  };

  const onPointerMove = (e: MouseEvent) => {
    const rect = canvas.getBoundingClientRect();
    ptrX = e.clientX - rect.left;
    ptrY = e.clientY - rect.top;
    ptrInside = true;
  };
  const onPointerEnter = (e: MouseEvent) => {
    onPointerMove(e);
    if (butterflies.length === 0) spawnButterfly(ptrX, ptrY);
  };
  const onPointerLeave = () => {
    ptrInside = false;
  };
  const onCanvasClick = (e: MouseEvent) => {
    const rect = canvas.getBoundingClientRect();
    spawnButterfly(e.clientX - rect.left, e.clientY - rect.top);
    triggerBurst();
    options?.onClickAction?.();
  };

  canvas.addEventListener('mousemove', onPointerMove);
  canvas.addEventListener('mouseenter', onPointerEnter);
  canvas.addEventListener('mouseleave', onPointerLeave);
  canvas.addEventListener('click', onCanvasClick);

  const ro = new ResizeObserver(() => {
    layoutAndBuild();
    if (reducedMotion) renderFrame(performance.now());
  });
  ro.observe(canvas);

  const onMotionChange = () => {
    reducedMotion = calmQuery.matches;
    if (!rafId) rafId = requestAnimationFrame(renderFrame);
  };
  calmQuery.addEventListener('change', onMotionChange);

  const init = () => {
    layoutAndBuild();
    if (!rafId) rafId = requestAnimationFrame(renderFrame);
  };

  if (document.fonts && document.fonts.load) {
    document.fonts
      .load('600 100px "Playfair Display"')
      .then(() => {
        if (!destroyed) init();
      })
      .catch(() => {
        if (!destroyed) init();
      });
  } else {
    init();
  }

  return {
    triggerBurst,
    updateText: (nextText: string) => {
      currentText = nextText || 'End Convo';
      layoutAndBuild();
      if (reducedMotion) renderFrame(performance.now());
    },
    destroy: () => {
      destroyed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      calmQuery.removeEventListener('change', onMotionChange);
      canvas.removeEventListener('mousemove', onPointerMove);
      canvas.removeEventListener('mouseenter', onPointerEnter);
      canvas.removeEventListener('mouseleave', onPointerLeave);
      canvas.removeEventListener('click', onCanvasClick);
    },
  };
}
