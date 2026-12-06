# Mocta Build-Measure-Learn Metrics Spec

> **Privacy Pledge:** We measure activation and exports, never your messages, theses, blindspots, docs, API keys, or emails.

## 1. Tracked Cookieless Events (`src/lib/analytics.ts`)
Loaded **only** when `VITE_ANALYTICS_DOMAIN` (Plausible) or `VITE_UMAMI_WEBSITE_ID` + `VITE_UMAMI_SCRIPT_URL` are explicitly configured, and disabled automatically whenever `navigator.doNotTrack === '1'`.

| Event | Trigger | Allowed Properties |
|---|---|---|
| `session_started` | Engine mounts | `mode`, `lens` |
| `user_turn` | User sends a message | `mode`, `lens` |
| `blindspot_generated` | Stage B Blindspot Sheet succeeds | `mode`, `lens` |
| `end_convo_clicked` | User opens Portable Brief | `mode`, `lens` |
| `handoff_copied` | Brief or sheet text copied | `style`, `target` |
| `handoff_downloaded` | `.MD` or `.JSON` brief exported | `style`, `target` |
| `share_card_downloaded` | `.PNG` Share Card downloaded | none |
| `waitlist_submitted` | Waitlist submitted with consent | `plan` |
| `feedback_submitted` | Post-session rating selected | `rating` (`Yes` / `Somewhat` / `No`) |
| `limit_reached` | Daily proxy cap hit | `mode`, `lens` |
| `key_added` | First BYO API key pasted | `provider` |

## 2. North Star & Funnel Targets (Early Validation Cohort)
- **Activation rate (`user_turn >= 1 / session_started`):** Target >= 45%
- **Depth / Completion (`end_convo_clicked / activated_session`):** Target >= 25%
- **Export / Port rate (`handoff_copied` or `download / end_convo_clicked`):** Target >= 60%
- **Outcome utility (`feedback_submitted` = Yes + Somewhat):** Target >= 65%
- **Commercial intent (`waitlist_submitted` on `pro` / `report` / `institution`):** Track conversion vs daily proxy cap hits (`limit_reached`)

## 3. 90-Day Pivot / Persevere Rule
At Day 90 (or >= 500 activated sessions):
- **Persevere & charge:** >= 20% End Convo + Export completion AND >= 4% Pro/Report waitlist or pre-order demand -> ship Razorpay Pro (~₹299/mo, student ₹149–₹199/mo) & Pitch Stress-Test Reports.
- **Pivot positioning:** High activation on Greetings/Questions but low Export -> tighten onboarding examples and default straight into a guided 3-step Premortem flow for Startup Ideas & Case Prep.
- **Cut feature noise:** Any lens/export toggle with < 3% usage over 60 days gets folded or simplified.
