# Pre-Commercial Legal & Compliance Checklist (India)

All legal pages (`/privacy`, `/terms`, `/refund`, `/compliance`) currently carry `LEGAL_DRAFT = true` and explicit `[PLACEHOLDER]` markers. Complete the items below before collecting INR payments.

## 1. Entity & Tax Setup
- [ ] Replace `[PLACEHOLDER: Legal Entity Name]` with registered proprietor / LLP / Pvt Ltd name across `/privacy`, `/terms`, `/refund`.
- [ ] Replace `[PLACEHOLDER: City, State, India]` jurisdiction venue.
- [ ] Confirm GST registration threshold (₹20 lakh / ₹10 lakh special category states aggregate turnover for services, or OIDAR/inter-state rules if applicable via CA).

## 2. DPDP Act, 2023 (India) & Privacy
- [ ] Appoint and publish real name & contact of Grievance Officer inside `/privacy`.
- [ ] Verify Formspree / Cloudflare Worker DPA & retention windows match stated 0-training-storage promise.
- [ ] Confirm waitlist unticked checkbox + `consent_text_version` + `consent_timestamp` storage and one-click unsubscribe workflow.

## 3. Consumer Protection Act, 2019 & Payment Gateway
- [ ] Replace `[PLACEHOLDER: Razorpay / Stripe India]` and exact cancellation/refund SLAs (`5-7 business days`) on `/refund`.
- [ ] Verify checkout shows transparent INR total, GST applicability, and link to `/refund` + `/terms` before charge.
- [ ] Ensure recurring UPI Autopay / e-mandate disclosures (if auto-renewing Pro subscriptions) match RBI e-mandate rules.

## 4. AI Safety & Disclosures (IT Rules / EU AI Act Art. 50)
- [ ] Retain `"AI character. It can be wrong. Not professional advice."` under chat composer.
- [ ] Retain crisis intercept (`112` & Tele-MANAS `14416`) prior to LLM inference (`src/lib/intent.ts`).
- [ ] Keep BYO keys in `sessionStorage` only and CSP headers strict in `index.source.html`.
