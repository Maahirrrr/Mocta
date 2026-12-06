# SEO, Routing Migration & Search Test Plan

## 1. Current State (`HashRouter`)
Today, Mocta deploys statically to GitHub Pages (`maahirrrr.github.io/Mocta` -> `mocta.in`) using a hash router (`#/engine`, `#/guides/...`). Because crawlers historically treat fragment URLs (`#/...`) weakly compared to path URLs, per-route metadata (`src/lib/seo.ts`), `public/sitemap.xml`, `public/robots.txt`, and homepage `Organization` + `SoftwareApplication` + `FAQPage` JSON-LD are already active.

## 2. BrowserRouter Migration Plan (When Moving Off Pure Root Hash)
1. Swap hash router (`src/lib/router.tsx`) to History API (`pushState` + `popstate`) using base path `/`.
2. Deploy on Cloudflare Pages, Vercel, or Netlify with SPA rewrite rule (`/* -> /index.html 200`), **or** on GitHub Pages copy built `dist/index.html` to `404.html` + static pre-rendered route stubs (`/engine/index.html`, `/pricing/index.html`, `/guides/*/index.html`).
3. Update `public/sitemap.xml` & `link[rel="canonical"]` from `#/path` to `/path` clean URLs and submit sitemap in Google Search Console.

## 3. Lean SEM Experiment Rule (₹5,000–₹10,000 Cap)
Before scaling ad spend:
- Budget cap: **₹5,000–₹10,000 total** across 14 days on exact/phrase match only.
- Target high-intent queries: `"stress test startup idea"`, `"pre-mortem template startup"`, `"non sycophantic AI"`, `"devil's advocate AI for founders"`.
- Landing target: Direct link to `/guides/stress-test-startup-idea` (with prefilled Engine CTA) or `/#/engine` directly.
- Kill rule: Pause any keyword group whose cost per **activated session (`user_turn`)** exceeds ₹80 or whose `end_convo_clicked` rate falls below 15% after 50 clicks.
