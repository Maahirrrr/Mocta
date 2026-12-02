const ALLOWED_ORIGINS = new Set([
  'https://maahirrrr.github.io',
  'https://mocta.in',
  'https://www.mocta.in',
]);

const MAX_MESSAGE_CHARS = 2000;
const MAX_SYSTEM_CHARS = 8000;
const MAX_MESSAGES = 24;
const MAX_TOKENS = 1200;

// Isolate-local fallback rate tracker when RATE_LIMIT_KV is not yet bound.
const memoryCounts = new Map();

function corsHeaders(origin) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function jsonResponse(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...(origin ? corsHeaders(origin) : {}),
    },
  });
}

function getAllowedOrigin(request, env) {
  const origin = request.headers.get('Origin') || '';
  if (ALLOWED_ORIGINS.has(origin)) return origin;
  if (env.EXTRA_ALLOWED_ORIGINS) {
    const extras = String(env.EXTRA_ALLOWED_ORIGINS)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (extras.includes(origin)) return origin;
  }
  return null;
}

async function checkRateLimit(ip, env) {
  const dailyLimit = Math.max(1, Number(env.DAILY_LIMIT || 15));
  const today = new Date().toISOString().slice(0, 10);
  const key = `rl:${today}:${ip}`;

  if (env.RATE_LIMIT_KV) {
    const current = Number((await env.RATE_LIMIT_KV.get(key)) || '0');
    if (current >= dailyLimit) {
      return { allowed: false, remaining: 0 };
    }
    await env.RATE_LIMIT_KV.put(key, String(current + 1), { expirationTtl: 90000 });
    return { allowed: true, remaining: dailyLimit - (current + 1) };
  }

  // Prune stale dates from memory fallback map cleanly
  for (const k of memoryCounts.keys()) {
    if (!k.startsWith(`rl:${today}:`)) memoryCounts.delete(k);
  }
  const current = memoryCounts.get(key) || 0;
  if (current >= dailyLimit) {
    return { allowed: false, remaining: 0 };
  }
  memoryCounts.set(key, current + 1);
  return { allowed: true, remaining: dailyLimit - (current + 1) };
}

async function callOpenAI(system, messages, env) {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.LLM_API_KEY}`,
    },
    body: JSON.stringify({
      model: env.LLM_MODEL || 'gpt-4o-mini',
      temperature: 0.45,
      max_tokens: MAX_TOKENS,
      messages: [
        ...(system ? [{ role: 'system', content: system }] : []),
        ...messages,
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`UPSTREAM_${res.status}`);
  }
  const data = await res.json();
  return String(data?.choices?.[0]?.message?.content || '');
}

async function callAnthropic(system, messages, env) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': env.LLM_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: env.LLM_MODEL || 'claude-3-5-haiku-latest',
      max_tokens: MAX_TOKENS,
      temperature: 0.45,
      system: system || undefined,
      messages,
    }),
  });

  if (!res.ok) {
    throw new Error(`UPSTREAM_${res.status}`);
  }
  const data = await res.json();
  const firstText = Array.isArray(data?.content)
    ? data.content.find((b) => b?.type === 'text')?.text
    : '';
  return String(firstText || '');
}

export default {
  async fetch(request, env) {
    const allowedOrigin = getAllowedOrigin(request, env);

    if (request.method === 'OPTIONS') {
      if (!allowedOrigin) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers: corsHeaders(allowedOrigin) });
    }

    if (!allowedOrigin) {
      return jsonResponse({ error: 'Origin not allowed' }, 403, null);
    }

    if (request.method !== 'POST') {
      return jsonResponse({ error: 'Method not allowed' }, 405, allowedOrigin);
    }

    if (!env.LLM_API_KEY) {
      return jsonResponse({ error: 'Proxy secret not configured' }, 500, allowedOrigin);
    }

    let payload;
    try {
      payload = await request.json();
    } catch {
      return jsonResponse({ error: 'Invalid JSON body' }, 400, allowedOrigin);
    }

    const system = typeof payload?.system === 'string'
      ? payload.system.slice(0, MAX_SYSTEM_CHARS)
      : '';

    const rawMessages = Array.isArray(payload?.messages) ? payload.messages : null;
    if (!rawMessages || rawMessages.length === 0 || rawMessages.length > MAX_MESSAGES) {
      return jsonResponse({ error: 'Provide 1 to 24 chat messages' }, 400, allowedOrigin);
    }

    const cleanMessages = [];
    for (const msg of rawMessages) {
      const role = msg?.role === 'assistant' ? 'assistant' : msg?.role === 'user' ? 'user' : null;
      const content = typeof msg?.content === 'string' ? msg.content.trim() : '';
      if (!role || !content) {
        return jsonResponse({ error: 'Invalid message item' }, 400, allowedOrigin);
      }
      if (content.length > MAX_MESSAGE_CHARS) {
        return jsonResponse(
          { error: `Message exceeds ${MAX_MESSAGE_CHARS} characters` },
          400,
          allowedOrigin
        );
      }
      cleanMessages.push({ role, content });
    }

    const clientIp = request.headers.get('CF-Connecting-IP') || 'unknown';
    const rl = await checkRateLimit(clientIp, env);
    if (!rl.allowed) {
      return jsonResponse(
        { error: 'DAILY_LIMIT_REACHED', message: 'Daily free limit reached.' },
        429,
        allowedOrigin
      );
    }

    try {
      const provider = String(env.LLM_PROVIDER || 'openai').toLowerCase();
      const content =
        provider === 'anthropic'
          ? await callAnthropic(system, cleanMessages, env)
          : await callOpenAI(system, cleanMessages, env);

      return jsonResponse({ content }, 200, allowedOrigin);
    } catch (err) {
      return jsonResponse(
        { error: 'Upstream provider error', detail: String(err?.message || 'UPSTREAM_ERROR') },
        502,
        allowedOrigin
      );
    }
  },
};
