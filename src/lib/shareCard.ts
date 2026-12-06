import { CritiqueSnapshot } from './dialectics';

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.replace(/\s+/g, ' ').trim().split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines) {
    let last = lines[maxLines - 1];
    while (ctx.measureText(`${last}...`).width > maxWidth && last.length > 6) {
      last = last.slice(0, -1);
    }
    if (words.join(' ').length > lines.join(' ').length) {
      lines[maxLines - 1] = `${last.replace(/[.,;:!?-]+$/, '')}...`;
    }
  }
  return lines;
}

export async function renderBlindspotShareCardBlob(
  snapshot: CritiqueSnapshot,
  thesisTitle: string
): Promise<Blob> {
  const width = 1200;
  const height = 740;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');

  ctx.fillStyle = '#171716';
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
  ctx.lineWidth = 1;
  for (let x = 60; x < width; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 60; y < height; y += 60) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  const pad = 56;
  ctx.fillStyle = '#20201e';
  ctx.fillRect(pad, pad, width - pad * 2, height - pad * 2);
  ctx.strokeStyle = '#2d2d2a';
  ctx.lineWidth = 2;
  ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);

  ctx.fillStyle = '#2b8bf2';
  ctx.fillRect(pad, pad, 160, 4);

  ctx.font = '600 18px Inter, system-ui, sans-serif';
  ctx.fillStyle = '#a3a29a';
  ctx.fillText('MOCTA  ·  BLINDSPOT SHEET', pad + 40, pad + 56);

  const cleanTitle = (thesisTitle || 'Idea Stress-Test').trim();
  ctx.font = '600 34px Georgia, serif';
  ctx.fillStyle = '#f7f6f2';
  const titleLines = wrapLines(ctx, cleanTitle, width - pad * 2 - 80, 2);
  let y = pad + 112;
  for (const line of titleLines) {
    ctx.fillText(line, pad + 40, y);
    y += 42;
  }

  y += 14;
  ctx.strokeStyle = '#2d2d2a';
  ctx.beginPath();
  ctx.moveTo(pad + 40, y);
  ctx.lineTo(width - pad - 40, y);
  ctx.stroke();
  y += 34;

  // Cognitive trap / blindspot
  ctx.font = '600 14px Inter, system-ui, sans-serif';
  ctx.fillStyle = '#2b8bf2';
  ctx.fillText('PRIMARY BLINDSPOT & ASSUMPTIONS', pad + 40, y);
  y += 28;

  const blindspots: string[] = [];
  if (snapshot.cognitiveTrap) blindspots.push(snapshot.cognitiveTrap);
  for (const item of snapshot.loadBearingAssumptions.slice(0, 2)) {
    if (blindspots.length < 3) blindspots.push(item);
  }
  if (blindspots.length === 0) {
    blindspots.push('Run a stress-test session to extract hidden assumptions.');
  }

  ctx.font = '400 20px Inter, system-ui, sans-serif';
  ctx.fillStyle = '#f7f6f2';
  for (const b of blindspots) {
    const bLines = wrapLines(ctx, `• ${b}`, width - pad * 2 - 80, 2);
    for (const line of bLines) {
      ctx.fillText(line, pad + 40, y);
      y += 28;
    }
    y += 8;
  }

  // Missing evidence or unanswered counter
  const secondaryLine =
    snapshot.unansweredCounters[0] || snapshot.missingEvidence[0] || '';
  if (secondaryLine) {
    y += 4;
    ctx.font = '600 14px Inter, system-ui, sans-serif';
    ctx.fillStyle = '#a3a29a';
    ctx.fillText('UNRESOLVED COUNTER', pad + 40, y);
    y += 24;
    ctx.font = '400 18px Inter, system-ui, sans-serif';
    ctx.fillStyle = '#d8d7cf';
    const cLines = wrapLines(ctx, secondaryLine, width - pad * 2 - 80, 2);
    for (const line of cLines) {
      ctx.fillText(line, pad + 40, y);
      y += 25;
    }
  }

  const testText =
    snapshot.falsificationTest48h ||
    'Pick the fastest real-world check that could disprove this in 48 hours.';
  const boxY = height - pad - 156;
  const boxH = 104;
  ctx.fillStyle = '#171716';
  ctx.fillRect(pad + 40, boxY, width - pad * 2 - 80, boxH);
  ctx.fillStyle = '#2b8bf2';
  ctx.fillRect(pad + 40, boxY, 4, boxH);

  ctx.font = '600 13px Inter, system-ui, sans-serif';
  ctx.fillStyle = '#2b8bf2';
  ctx.fillText('48-HOUR FALSIFICATION TEST', pad + 62, boxY + 28);

  ctx.font = '400 18px Inter, system-ui, sans-serif';
  ctx.fillStyle = '#f7f6f2';
  const tLines = wrapLines(ctx, testText, width - pad * 2 - 124, 2);
  let ty = boxY + 58;
  for (const line of tLines) {
    ctx.fillText(line, pad + 62, ty);
    ty += 26;
  }

  ctx.font = '500 15px Inter, system-ui, sans-serif';
  ctx.fillStyle = '#a3a29a';
  ctx.fillText(
    'mocta.in  —  AI that refuses to agree with you.',
    pad + 40,
    height - pad - 18
  );

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Could not encode PNG'));
      },
      'image/png',
      0.95
    );
  });
}

export async function downloadBlindspotShareCardPng(
  snapshot: CritiqueSnapshot,
  thesisTitle: string
): Promise<void> {
  const blob = await renderBlindspotShareCardBlob(snapshot, thesisTitle);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `mocta-blindspot-card-${Date.now()}.png`;
  a.click();
  URL.revokeObjectURL(url);
}

export function formatBlindspotPlainText(
  snapshot: CritiqueSnapshot,
  thesisTitle: string
): string {
  const lines = [
    `MOCTA BLINDSPOT SHEET: ${thesisTitle || 'Idea Stress-Test'}`,
    '',
    `Primary Blindspot: ${snapshot.cognitiveTrap}`,
    snapshot.classificationMeaning ? `Verdict: ${snapshot.classificationMeaning}` : '',
    '',
    'Core Assumptions:',
    ...(snapshot.loadBearingAssumptions.length
      ? snapshot.loadBearingAssumptions.map((a) => `- ${a}`)
      : ['- None logged yet']),
    '',
    'Missing Evidence:',
    ...(snapshot.missingEvidence.length
      ? snapshot.missingEvidence.map((m) => `- ${m}`)
      : ['- None logged yet']),
    '',
    'Unanswered Counters:',
    ...(snapshot.unansweredCounters.length
      ? snapshot.unansweredCounters.map((c) => `- ${c}`)
      : ['- None logged yet']),
    '',
    '48-Hour Falsification Test:',
    snapshot.falsificationTest48h || 'Not set yet.',
    '',
    'Generated at https://mocta.in — AI that refuses to agree with you.',
  ].filter((x) => x !== undefined);
  return lines.join('\n');
}

export function downloadBlindspotJson(
  snapshot: CritiqueSnapshot,
  thesisTitle: string
): void {
  const payload = {
    source: 'mocta.in',
    exportedAt: new Date().toISOString(),
    thesisTitle: thesisTitle || 'Idea Stress-Test',
    snapshot,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `mocta-blindspot-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
