# Mocta

Dialectical multi-agent workspace built in India. Stress-test theses, product bets, and strategic decisions against distinct Western and Indian philosophical traditions—with zero sycophancy.

Live: https://maahirrrr.github.io/Mocta/

## Architecture

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Framer Motion
- **Dialectical Engine (`src/lib/dialectics.ts`):**
  - **1-on-1 Mode:** Direct cross-examination with a chosen philosopher (`Socrates`, `Plato`, `Aristotle`, `René Descartes`, `Friedrich Nietzsche`, `Stoic Coach`, `Advaita Vedanta`, `Buddhism · Śūnyatā`, `Charvaka`, or custom personas).
  - **Council Mode:** Parallel multi-agent orchestration (`Promise.allSettled`) where each active philosopher reasons independently from its own epistemological framework.
  - **Security:** Session-only API keys (`sessionStorage`), strict CSP (`index.source.html`), `no-referrer`, XML-delimited untrusted inputs, and output identity sanitization.
- **Providers Supported (BYO Key):** OpenRouter, Groq, Google Gemini, OpenAI, Anthropic.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```
