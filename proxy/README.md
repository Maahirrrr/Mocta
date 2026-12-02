# Mocta Cloudflare Worker Proxy

Zero-dependency API proxy so visitors can test Mocta's live dialectical engine without entering their own API key. Never store provider API keys in source control.

## Features
- **CORS Allowlist:** Accepts requests only from `https://maahirrrr.github.io`, `https://mocta.in`, and `https://www.mocta.in` (override with `EXTRA_ALLOWED_ORIGINS` only for temporary local dev).
- **Daily Per-IP Quota:** Limits each IP to `15` requests/day via Cloudflare Workers KV (`RATE_LIMIT_KV`, with an isolate-local fallback if KV is unbound). Returns HTTP `429` `{ "error": "DAILY_LIMIT_REACHED" }`.
- **Input & Cost Caps:** Rejects individual messages longer than `2,000` characters, limits history to `24` turns, and caps completion output at `700` tokens.
- **Provider Flexibility:** Supports `openai` (`gpt-4o-mini`) or `anthropic` (`claude-3-5-haiku-latest`) via `LLM_PROVIDER` in `wrangler.toml`.

## Deploy Steps
1. Install Wrangler CLI and log in:
   ```bash
   npm install -g wrangler
   wrangler login
   ```
2. (Recommended) Create a KV namespace for persistent edge rate limiting:
   ```bash
   cd proxy
   wrangler kv namespace create RATE_LIMIT_KV
   ```
   Copy the returned `id` into `proxy/wrangler.toml` under `[[kv_namespaces]]`.
3. Store your provider API key as a Cloudflare encrypted secret (never in git):
   ```bash
   wrangler secret put LLM_API_KEY
   ```
4. Deploy the worker:
   ```bash
   wrangler deploy
   ```
5. Copy the deployed `https://mocta-proxy.<subdomain>.workers.dev` URL into your frontend `.env` (or GitHub Actions build env) as:
   ```bash
   VITE_CHAT_PROXY_URL=https://mocta-proxy.<subdomain>.workers.dev
   ```
   Then rebuild (`npm run build`) and push.
