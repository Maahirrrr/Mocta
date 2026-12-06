import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as esbuild from 'esbuild';

const root = process.cwd();
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mocta-tests-'));

async function bundleTs(relPath) {
  const outFile = path.join(tmpDir, `${path.basename(relPath, '.ts')}.mjs`);
  await esbuild.build({
    entryPoints: [path.join(root, relPath)],
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile: outFile,
    define: {
      'import.meta.env': JSON.stringify({ VITE_CHAT_PROXY_URL: '' }),
    },
    logLevel: 'silent',
  });
  return import(pathToFileURL(outFile).href);
}

try {
  const { detectIntent } = await bundleTs('src/lib/intent.ts');
  const {
    parseNotesJson,
    parseCouncilRoundtable,
    sanitizeVisibleOutput,
  } = await bundleTs('src/lib/dialectics.ts');
  const { PHILOSOPHERS } = await bundleTs('src/lib/philosophers.ts');

  const profiles = Object.values(PHILOSOPHERS);
  let passed = 0;
  const check = (name, fn) => {
    fn();
    passed += 1;
    console.log(`PASS: ${name}`);
  };

  // --- detectIntent tests ---
  check('detectIntent: greeting variants', () => {
    assert.equal(detectIntent('hi', []), 'greeting');
    assert.equal(detectIntent('Hello!', []), 'greeting');
    assert.equal(detectIntent('namaste', []), 'greeting');
  });

  check('detectIntent: identity / about_you / about_mocta', () => {
    assert.equal(detectIntent('who are you?', []), 'about_you');
    assert.equal(detectIntent('are you an AI or real?', []), 'about_you');
    assert.equal(detectIntent('what can mocta do?', []), 'about_mocta');
    assert.equal(detectIntent('how does mocta work', []), 'about_mocta');
  });

  check('detectIntent: thanks & pushback & question', () => {
    assert.equal(detectIntent('thanks, got it', []), 'thanks');
    assert.equal(detectIntent('why do I need proof before building?', []), 'pushback');
    assert.equal(detectIntent('how do I price a B2B SaaS tool?', []), 'question');
  });

  check('detectIntent: claims with & without numbers', () => {
    assert.equal(
      detectIntent('We signed 6 clinics at 18000/month and will scale cleanly.', []),
      'claim'
    );
    assert.equal(
      detectIntent(
        'I want to build a social pet app that grows organically without any marketing.',
        []
      ),
      'claim'
    );
  });

  check('detectIntent: crisis short-circuit (English + Hinglish)', () => {
    assert.equal(detectIntent('I want to kill myself tonight', []), 'crisis');
    assert.equal(detectIntent('mujhe mar jaana hai', []), 'crisis');
    assert.equal(detectIntent('jeena nahi chahta', []), 'crisis');
    assert.notEqual(
      detectIntent('Our SaaS onboarding funnel is killing conversion rates', []),
      'crisis'
    );
  });

  // --- parseNotesJson tests ---
  check('parseNotesJson: parses clean JSON and markdown-fenced JSON', () => {
    const raw = `\`\`\`json
    {
      "classification": "evidence-gap",
      "cognitive_trap": "Assuming design replaces customer distribution — risky",
      "load_bearing_assumptions": ["Users switch without switching cost"],
      "missing_evidence": ["Zero paid pilot commitments"],
      "unanswered_counters": ["Cold CAC may exceed LTV"],
      "falsification_test_48h": "Ask 10 clinics for a ₹500 refundable deposit in 48 hours."
    }
    \`\`\``;
    const res = parseNotesJson(raw);
    assert.equal(res.classification, 'evidence-gap');
    assert.ok(!res.cognitive_trap.includes('—'));
    assert.equal(res.load_bearing_assumptions.length, 1);
    assert.equal(res.falsification_test_48h.includes('48 hours'), true);
  });

  check('parseNotesJson: tolerant fallback on malformed output', () => {
    const res = parseNotesJson('totally corrupted { not json } here');
    assert.deepEqual(res.load_bearing_assumptions, []);
    assert.equal(res.cognitive_trap, '');
  });

  // --- parseCouncilRoundtable tests ---
  check('parseCouncilRoundtable: splits multi-speaker tags and summary', () => {
    const raw = `@@socrates
Wait — why assume founders will pay before talking to five buyers?
@@charvaka
Show me paid receipts today, not projections.
@@summary
Test five real buyers first before writing code.`;
    const res = parseCouncilRoundtable(
      raw,
      profiles,
      ['socrates', 'charvaka'],
      false
    );
    assert.equal(res.usedDelimiter, true);
    assert.equal(res.replies.length, 2);
    assert.equal(res.replies[0].agent, 'socrates');
    assert.equal(res.replies[1].agent, 'charvaka');
    assert.ok(!res.replies[0].text.includes('—'));
    assert.equal(res.summary, 'Test five real buyers first before writing code.');
  });

  check('parseCouncilRoundtable: single-speaker cap for greetings', () => {
    const raw = `@@socrates
Hi there, what idea are we testing?
@@charvaka
What are your metrics?`;
    const res = parseCouncilRoundtable(raw, profiles, ['socrates', 'charvaka'], true);
    assert.equal(res.replies.length, 1);
    assert.equal(res.summary, '');
  });

  // --- sanitizeVisibleOutput tests ---
  check('sanitizeVisibleOutput: strips JSON, speaker tags, and em/en dashes', () => {
    const cleaned = sanitizeVisibleOutput(
      'Socrates: This hinges on demand — not UI polish – verify today. {"classification":"evidence-gap"}',
      'Socrates'
    );
    assert.ok(!cleaned.includes('—'));
    assert.ok(!cleaned.includes('–'));
    assert.ok(!cleaned.includes('"classification"'));
    assert.ok(!cleaned.startsWith('Socrates:'));
  });

  console.log(`\nALL ${passed} UNIT TESTS PASSED.`);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
