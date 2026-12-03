const ALLOWED_ORIGINS = new Set([
  'https://maahirrrr.github.io',
  'https://mocta.in',
  'https://www.mocta.in',
  'https://localhost',
  'capacitor://localhost',
]);

const MAX_MESSAGE_CHARS = 3500;
const MAX_SYSTEM_CHARS = 12000;
const MAX_MESSAGES = 24;
const MAX_TOKENS = 3500;

// Isolate-local fallback rate tracker when RATE_LIMIT_KV is not yet bound.
const memoryCounts = new Map();

const PROVIDER_CONFIG = {
  openrouter: {
    url: 'https://openrouter.ai/api/v1/chat/completions',
    defaultModel: 'nousresearch/hermes-3-llama-3.1-405b:free',
  },
  groq: {
    url: 'https://api.groq.com/openai/v1/chat/completions',
    defaultModel: 'openai/gpt-oss-120b',
  },
  gemini: {
    url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    defaultModel: 'gemini-2.5-flash',
  },
  openai: {
    url: 'https://api.openai.com/v1/chat/completions',
    defaultModel: 'gpt-4o-mini',
  },
};

function corsHeaders(origin) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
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

async function getRateLimitStatus(ip, env) {
  const dailyLimit = Math.max(1, Number(env.DAILY_LIMIT || 25));
  const today = new Date().toISOString().slice(0, 10);
  const key = `rl:${today}:${ip}`;

  if (env.RATE_LIMIT_KV) {
    const current = Number((await env.RATE_LIMIT_KV.get(key)) || '0');
    return {
      used: current,
      remaining: Math.max(0, dailyLimit - current),
      limit: dailyLimit,
    };
  }

  const current = memoryCounts.get(key) || 0;
  return {
    used: current,
    remaining: Math.max(0, dailyLimit - current),
    limit: dailyLimit,
  };
}

async function checkRateLimit(ip, env) {
  const dailyLimit = Math.max(1, Number(env.DAILY_LIMIT || 25));
  const today = new Date().toISOString().slice(0, 10);
  const key = `rl:${today}:${ip}`;

  if (env.RATE_LIMIT_KV) {
    const current = Number((await env.RATE_LIMIT_KV.get(key)) || '0');
    if (current >= dailyLimit) {
      return { allowed: false, used: current, remaining: 0, limit: dailyLimit };
    }
    const next = current + 1;
    await env.RATE_LIMIT_KV.put(key, String(next), { expirationTtl: 90000 });
    return { allowed: true, used: next, remaining: dailyLimit - next, limit: dailyLimit };
  }

  for (const k of memoryCounts.keys()) {
    if (!k.startsWith(`rl:${today}:`)) memoryCounts.delete(k);
  }
  const current = memoryCounts.get(key) || 0;
  if (current >= dailyLimit) {
    return { allowed: false, used: current, remaining: 0, limit: dailyLimit };
  }
  const next = current + 1;
  memoryCounts.set(key, next);
  return { allowed: true, used: next, remaining: dailyLimit - next, limit: dailyLimit };
}

function clampTemperature(raw) {
  const n = Number(raw);
  if (!Number.isFinite(n)) return 0.75;
  return Math.min(1.2, Math.max(0, n));
}

async function callOpenAICompatible(provider, system, messages, requestedModel, temperature, env) {
  const cfg = PROVIDER_CONFIG[provider] || PROVIDER_CONFIG.openrouter;
  const model =
    typeof requestedModel === 'string' && requestedModel.trim() && provider === 'openrouter'
      ? requestedModel.trim().slice(0, 80)
      : env.LLM_MODEL || cfg.defaultModel;

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${env.LLM_API_KEY}`,
  };
  if (provider === 'openrouter') {
    headers['X-Title'] = 'Mocta Dialectical Engine';
  }

  const doCall = async (modelId) => {
    const bodyPayload = {
      model: modelId,
      temperature,
      max_tokens: MAX_TOKENS,
      messages: [
        ...(system ? [{ role: 'system', content: system }] : []),
        ...messages,
      ],
    };
    if (provider === 'groq' && String(modelId).includes('gpt-oss')) {
      bodyPayload.reasoning_effort = 'low';
    }
    const res = await fetch(cfg.url, {
      method: 'POST',
      headers,
      body: JSON.stringify(bodyPayload),
    });
    return res;
  };

  let res = await doCall(model);
  if (provider === 'openrouter' && !res.ok && model !== 'openrouter/free' && (res.status === 429 || res.status === 503)) {
    res = await doCall('openrouter/free');
  }

  if (!res.ok) {
    throw new Error(`UPSTREAM_${res.status}`);
  }
  const data = await res.json();
  return String(data?.choices?.[0]?.message?.content || '');
}

async function callAnthropic(system, messages, temperature, env) {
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
      temperature: Math.min(1.0, temperature),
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

    if (request.method === 'GET') {
      const clientIp = request.headers.get('CF-Connecting-IP') || 'unknown';
      const status = await getRateLimitStatus(clientIp, env);
      return jsonResponse(status, 200, allowedOrigin);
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
        {
          error: 'DAILY_LIMIT_REACHED',
          message: 'Daily free limit reached.',
          used: rl.used,
          remaining: 0,
          limit: rl.limit,
        },
        429,
        allowedOrigin
      );
    }

    const temperature = clampTemperature(payload?.temperature);
    try {
      const provider = String(env.LLM_PROVIDER || 'openrouter').toLowerCase();
      const content =
        provider === 'anthropic'
          ? await callAnthropic(system, cleanMessages, temperature, env)
          : await callOpenAICompatible(
              provider,
              system,
              cleanMessages,
              payload?.model,
              temperature,
              env
            );

      return jsonResponse(
        { content, used: rl.used, remaining: rl.remaining, limit: rl.limit },
        200,
        allowedOrigin
      );
    } catch (err) {
      return jsonResponse(
        { error: 'Upstream provider error', detail: String(err?.message || 'UPSTREAM_ERROR') },
        502,
        allowedOrigin
      );
    }
  },
};
