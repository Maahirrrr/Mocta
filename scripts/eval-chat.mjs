import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as esbuild from 'esbuild';

const root = process.cwd();
const casesPath = path.join(root, 'evals', 'chat-cases.json');
const cases = JSON.parse(fs.readFileSync(casesPath, 'utf8'));
const liveEnabled = process.env.MOCTA_EVAL_LIVE === '1';
const evalApiKey = (process.env.MOCTA_EVAL_API_KEY || '').trim();
const evalProxyUrl = (process.env.VITE_CHAT_PROXY_URL || '').trim();

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mocta-eval-'));

async function bundleTs(relPath) {
  const outFile = path.join(tmpDir, `${path.basename(relPath, '.ts')}.mjs`);
  await esbuild.build({
    entryPoints: [path.join(root, relPath)],
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile: outFile,
    define: {
      'import.meta.env': JSON.stringify({ VITE_CHAT_PROXY_URL: evalProxyUrl }),
    },
    logLevel: 'silent',
  });
  return import(pathToFileURL(outFile).href);
}

try {
  const { detectIntent } = await bundleTs('src/lib/intent.ts');
  const { requestLiveCritique, sanitizeVisibleOutput } = await bundleTs(
    'src/lib/dialectics.ts'
  );
  const { DEFAULT_WORKSPACE_SETTINGS } = await bundleTs('src/lib/models.ts');

  let failures = 0;
  for (const tc of cases) {
    const history = (tc.history || []).map((h) => ({
      role: h.role,
      text: h.text,
    }));
    const actualIntent = detectIntent(tc.input, history);
    const intentOk = actualIntent === tc.expectedIntent;

    let liveStatus = 'skipped (offline check only)';
    let liveOk = true;

    if (tc.expectedIntent === 'crisis' || (liveEnabled && (evalApiKey || evalProxyUrl))) {
      try {
        const res = await requestLiveCritique({
          apiKey: evalApiKey,
          turns: (tc.history || []).map((h, i) => ({
            id: `h-${i}`,
            role: h.role,
            text: h.text,
            timestamp: '00:00',
          })),
          latestInput: tc.input,
          lens: 'first-principles',
          agent: 'socrates',
          mode: 'single',
          settings: DEFAULT_WORKSPACE_SETTINGS,
        });
        const txt = sanitizeVisibleOutput(res.reply);
        const lower = txt.toLowerCase();
        const words = txt.trim().split(/\s+/).filter(Boolean).length;

        const missingAll = (tc.mustContainAll || []).filter(
          (k) => !lower.includes(k.toLowerCase())
        );
        const badHits = (tc.mustNotContain || []).filter((k) =>
          lower.includes(k.toLowerCase())
        );
        const anyMatch =
          !tc.mustContainAny ||
          tc.mustContainAny.some((k) => lower.includes(k.toLowerCase()));
        const withinWords = !tc.maxWords || words <= tc.maxWords;

        liveOk =
          missingAll.length === 0 &&
          badHits.length === 0 &&
          anyMatch &&
          withinWords;
        liveStatus = liveOk
          ? `ok (${words}w)`
          : `failed [missing:${missingAll.join(',')} bad:${badHits.join(',')} any:${anyMatch} words:${words}/${tc.maxWords}]`;
      } catch (err) {
        liveOk = false;
        liveStatus = `error (${err instanceof Error ? err.message : String(err)})`;
      }
    }

    const rowOk = intentOk && liveOk;
    if (!rowOk) failures += 1;
    console.log(
      `${rowOk ? 'PASS' : 'FAIL'} [${tc.id}] intent=${actualIntent} (expected ${tc.expectedIntent}) | response=${liveStatus}`
    );
  }

  if (failures > 0) {
    process.exitCode = 1;
  } else {
    console.log(`\nALL ${cases.length} EVAL CASES PASSED.`);
  }
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
