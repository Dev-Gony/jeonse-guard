# 🛡️ Jeonse Guard — jeonse safety inspection agent

**An open agentic website that checks a Korean *jeonse* (lease deposit) before the contract — and, if the guarantee fails, shows the exact recovery path that took a real tenant 240 days.**

- Open Agentic Web Challenge (Cognizant) submission · static site, browser-only, no backend
- Deterministic risk engine (100 % works offline, no API key) + optional BYOK LLM explanation
- Agent-callable: the published network `jeonse_guard` runs in the browser and calls the page’s own functions (`website_*` site actions)
- English UI by default, full 한국어 toggle

> **한국어 요약** — 전세 계약 전·중·후 위험을 점검해 위험 점수·법적 이유·액션 플랜·준비 서류를 보여 주는 정적 웹 앱입니다. 실제 임차인의 HUG 보증 면책 → 재전입 → 임차권등기명령 → D+240 전액 승인 경험을 익명화해 “면책 위기 — D+240 경로” 시나리오로 녹였습니다. 모든 계산은 브라우저에서 실행되며, LLM은 방문자 본인 키(BYOK)로만 동작하고, 다른 AI 에이전트가 이 사이트의 네트워크를 불러 쓸 수 있도록 Open Agentic Web 명세(manifest·network·runtime·site actions)를 따릅니다. 개인정보(이름·주소·전화·계좌)는 묻지도 저장하지도 않습니다. 법률 자문이 아닌 일반 정보입니다.

---

## What it does

1. **Checklist** — contract facts only (no personal identifiers): stage, deposit, market value, senior debt, housing type, landlord type & ownership change, registry freshness, owner match, trust registration, seizure/auction, building register, tax arrears, move-in report, fixed date, residence, guarantee type/validity, exemption notice, lease end date, landlord responsiveness, three protective clauses and loan pre-check.
2. **Three one-click scenarios** — *Clean lease* (Safe 0), *Landlord changed to a corporation* (Caution 39), *Exemption crisis — the D+240 path* (Critical 100).
3. **Deterministic assessment** — a 0–100 risk score, grade (Low risk / Caution / High risk / Critical / Recovered), per-finding evidence and the legal reason, key metrics (jeonse ratio, HUG cap, opposability, priority right, days to lease end, D+ days since the notice).
4. **Action plan** — ordered by urgency (Do now → Next → Before expiry → Keep doing), each with two-line instructions, the documents it needs and an official link. Checking items off is saved.
5. **Documents checklist** — what to collect and where to get it (registry, building register, contracts, resident registration, fixed-date stamp, payment proof, guarantee policy, exemption notice, certified mail ×3, leasehold order, tax certificate, …).
6. **Recovery timeline — the D+240 path** — for an exemption notice: notice → re-registration (재전입) → leasehold registration order (임차권등기명령) → HUG claim (보증이행 청구) → full approval. Tick milestones and the score, grade and plan update live (Critical → Recovered).
7. **Plain-language explanation** — a deterministic local summary always; optionally rewrite it with your own LLM key (Otari, OpenRouter or any OpenAI-compatible endpoint).
8. **Export** — download a Markdown or JSON report (share with a lawyer, the court or HUG) or copy a summary.
9. **Ask the agent** — the site’s published Open Agentic Web network runs in the browser with the official reference runtime: same checklist, same engine, via `website_*` site actions.

### Screenshots (`evidence/`)

| | |
|---|---|
| `evidence/01-desktop-safe.png` — clean lease, Low risk 0 | `evidence/02-desktop-exemption-crisis.png` — exemption crisis, Critical 100 |
| `evidence/03-desktop-recovery-plan.png` — D+240 recovery timeline | `evidence/04-mobile-exemption-crisis.png` — mobile 390×844 |
| `evidence/05-desktop-assistant.png` — Ask Jeonse Guard (agent chat + BYOK settings) | |

---

## Quick start

Needs **Node.js 22+** and npm (no API key, no account).

```shell
npm install
npm run dev          # http://127.0.0.1:5173/  (assistant chat also works in dev)
npm run build        # tsc + vite build → dist/ (app), then dist/site-actions.js (site actions)
npm run preview      # static server for dist/ with CORS: http://127.0.0.1:4173/
npm test             # Vitest unit tests (43)
npm run test:e2e     # Playwright E2E, desktop + mobile, writes evidence/ (needs python3 + playwright)
npm run agent:check  # verify the agent network, manifest and generated files
```

To rebuild the published network files after editing `public/jeonse_guard.hocon` or `public/agent-manifest.json`:

```shell
npm run agent:build  # writes public/jeonse_guard.network.json, agent-mcp.json, .well-known/, bridge/
```

---

## The risk model

The engine (`src/core/engine.ts`) is pure and deterministic: the same answers and date always produce the same assessment.

| Grade | Score | Meaning |
| --- | --- | --- |
| Low risk | 0–14 | protections in place; re-check before expiry |
| Caution | 15–44 | gaps open; close them before the lease ends |
| High risk | 45–69 | real risk; act now |
| Critical | 70–100 | deposit exposed; follow the plan in order |
| Recovered | — | `guaranteeApproved = yes`; deposit secured, close out |

Findings and penalties (points add up, capped at 100):

| Finding | Points | Trigger |
| --- | --- | --- |
| `exemption_notice` | 50 | guarantee exemption notice received (면책 통보) |
| `seizure_or_auction` | 35 | seizure / provisional seizure / auction in the registry |
| `resident_moved_out` | 30 | deposit unpaid and resident registration no longer at the property |
| `jeonse_ratio` | 30 / 20 / 10 | (deposit + senior debt) / market value > 100 % / 90 % / 80 % |
| `owner_mismatch` | 25 | registered owner ≠ landlord on the contract |
| `trust_registered` | 25 | trust registration |
| `no_move_in_report` | 22 / 8 | no move-in report (or not sure) |
| `senior_debt` | 20 / 10 | without a market value: senior debt ≥ deposit / ≥ 50 % of deposit |
| `lease_ending` | 20 / 10 | lease past end / ends within 30 days, deposit unpaid |
| `landlord_changed` | 18 | ownership changed to a corporation / trust / other owner |
| `tax_delinquent` | 15 / 4 | tax arrears (or not checked) |
| `guarantee_invalid` | 15 | guarantee not currently valid |
| `no_fixed_date` | 14 / 6 | no fixed date (or not sure) |
| `landlord_unresponsive` | 15 | evasive/no answer near expiry or after an exemption notice |
| `no_guarantee` | 12 | no deposit-return guarantee |
| `building_violation` | 12 | building register violation / non-residential use |
| `registry_stale` / `registry_unknown` | 10 / 5 | registry not read in the last 7 days / not sure |
| `guarantee_cap` | 8 | deposit above the HUG cap (illustrative: ₩700M capital area / ₩500M elsewhere) |
| `special_clauses` | 4 × missing | before signing: mortgage clearance, refund on refusal, succession notice |
| `loan_precheck` | 6 | no loan pre-check before signing |
| `corporate_landlord` | 4 | landlord is a corporation |
| `landlord_changed` (unknown) | 3 | ownership change not confirmed |
| `owner_mismatch` (unknown) | 3 | owner not compared with the contract yet |

A **leasehold registration order** (`leaseholdOrder = yes`) is treated as keeping both opposability and the priority right alive, even after move-out — the key legal fact in the recovery path. A **re-registration** (`reRegistered = yes`) restores residence-based opposability. After **full approval** (`guaranteeApproved = yes`) the case becomes *Recovered*: the crisis findings pass and only a small residual score remains (ownership change, thin ratio buffer).

Pass findings (`protections_ok`, `registry_clean`, `guarantee_ok`, `ratio_ok`, `deposit_returned`, `leasehold_order`, `re_registered`, `guarantee_reapplied`) confirm what is already in place.

### The real story behind the D+240 scenario (anonymised)

A tenant in their twenties took a 100 %-guaranteed youth jeonse loan in 2020. Soon after, the landlord changed from an individual to a corporation; the bank said “there is nothing you need to do”. When the lease neared its end the tenant moved out without the deposit — and HUG cited the exemption clause (면책). A lawyer’s advice (through the tenant’s mother) was to check whether the old door code still worked, move back and **re-register** (재전입) without a new lease, then file a **leasehold registration order** (임차권등기명령, ~3 weeks + a week when the owner did not collect the notice) and claim **guarantee performance** (보증이행 청구). The tenant paid ₩13,920 a day in loan interest (₩3,340,800 over the wait), photographed and duplicated every submission, and received **full approval at D+240**, paid to the loan bank. Every name, address and amount in the app is generic; only the sequence and the lessons come from that case (and the tenant’s own 2023 blog series).

---

## Open Agentic Web implementation

This site follows the [Open Agentic Web MVP spec](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md) (Profile 0.3) using the project’s official starter tools.

| Spec element | Where |
| --- | --- |
| Agent manifest | `public/agent-manifest.json` → served at `/agent-manifest.json` (network `jeonse_guard`, front agent `jeonse_guard_concierge`, BYOK router `https://api.otari.ai/api/v1`, peer policy closed, 7 site actions) |
| Network (data only) | `public/jeonse_guard.hocon` (source) → `public/jeonse_guard.network.json` (built with `agentify-website/scripts/build_network.mjs`, 3 agents + 7 toolbox site actions) |
| Agents | `jeonse_guard_concierge` (front), `risk_analyst`, `recovery_planner` |
| Browser runtime | `public/runtime/` — the reference runtime copied **unchanged** from `skills/agentify-website/runtime/` (nsdeploy, Apache-2.0) |
| Interface | `index.html` → `#assistant` section; mounted by `src/agent/assistant.ts` with `boot('#agent-app', …)` |
| LLM / key settings | the runtime’s own ⚙ AI model settings (Otari first, OpenRouter and other providers; BYOK, key stays in the browser) |
| Site actions | `src/agent/site-actions.ts` → built to `/site-actions.js`: `get_jeonse_state`, `assess_contract`, `build_action_plan`, `load_scenario`, `update_checklist`, `get_report`, `reset_checklist` |
| Peer links / discovery | `public/links.json`, `public/agent-mcp.json`, `public/.well-known/nsdeploy.json`, `public/.well-known/nsdeploy-agent.json`, `public/bridge/action-bridge.html` + `bridge/agent-manifest.json` |
| CORS | `scripts/serve_dist.mjs` sends `Access-Control-Allow-Origin: *`; `public/_headers` does the same for Netlify / Cloudflare Pages |

- The network is **static and publisher-cost-free**: no default model is paid for; the visitor brings their own key (BYOK). `browser_mock` is false, `publisher_funded` is absent.
- **No irreversible actions**: all seven site actions only read or change this browser’s checklist (the visitor can edit everything back on the page).
- Other agent sites can load `https://<site>/jeonse_guard` (network URL) after the visitor agrees; the action bridge shares no writes (`bridge/action-bridge.js` is not present, so partner calls get no site actions).
- The checklist page works even if the assistant cannot boot; the status line says so.
- `agent-kit/agentify-website/` holds the upstream starter skill (scripts, templates, references — Apache-2.0) used to build and check the network, for reproducibility.

### Stage 1 conformance

```shell
# from a clone of https://github.com/cognizant-ai-labs/agentic-web
node conformance/check_site.mjs https://<your-deployed-site>/
```

Result on the built site (local loopback run): **PASS** — files `S1`–`R1` all pass; page check `P1 page.runs`, `P3 page.grounded`, `P5 page.partner`, `P6 page.key` PASS; `P2 page.model` is skipped without a provider key (`--scripted-only`) and `P4 page.asks` is INFO (no irreversible action). Full reports: `evidence/conformance-stage1-report.txt` and `evidence/conformance-files-report.txt`; notes on the local Chrome sandbox workaround: `evidence/conformance-notes.md`.

---

## Privacy & safety

- **No personal identifiers**: the form never asks for a name, address, phone number, account number or landlord name. Everything lives in `localStorage` on the device (`jeonse-guard:v1:state`); the language in `jeonse-guard:v1:lang`; the optional LLM adapter key in tab-scoped `sessionStorage`; the runtime’s BYOK profile in the runtime’s own browser storage.
- No analytics, no cookies set by the site, no backend, no server logs.
- **Not legal advice.** The UI and reports say so; the rules are illustrative and caps/thresholds change — confirm with HUG, HF, the registry or a lawyer. Official starting points are linked in the footer and in each action.
- Reports carry only the contract facts the user entered.

---

## Project structure

```
index.html                 app root + the #assistant mount for the agent runtime
src/
  App.tsx                  app shell, state, export
  components/              ChecklistForm, ResultPanel, PlanPanels (plan/docs/recovery/export), LlmPanel, ScenarioPicker, fields
  core/                    types, i18n (en/ko), scenarios, catalog, engine (assess + plan), report, storage
  llm/                     adapter interface, LocalNarrator, OpenAI-compatible adapter (Otari/OpenRouter/custom), session storage
  agent/                   site-actions.ts (built to dist/site-actions.js), assistant.ts (boots the reference runtime)
  styles.css
public/
  agent-manifest.json, jeonse_guard.hocon, jeonse_guard.network.json, links.json, agent-mcp.json,
  .well-known/, bridge/, runtime/ (reference runtime, unchanged), _headers, favicon.svg
agent-kit/agentify-website/  upstream starter skill (build_network.mjs, templates, references) — Apache-2.0
tests/                     Vitest: engine, scenarios, storage, report, llm adapter, site actions
scripts/                   serve_dist.mjs (CORS static server), e2e_check.py (Playwright)
evidence/                  screenshots, e2e report, conformance reports
docs/ARCHITECTURE.md       short architecture notes
DEVPOST_SUBMISSION.md      submission text draft, video script, pre-submit checklist
```

## Testing

| Suite | What it covers | Result |
| --- | --- | --- |
| `npm test` (Vitest, 43 tests) | scoring for all three scenarios and recovery milestones, ratio/senior-debt math, opposability logic, pure/deterministic engine, local persistence & sanitisation, report JSON/Markdown in both languages, i18n key coverage, LLM adapter (mocked fetch, fallback), the 7 site actions (schema subset, 64 KB limit, flows), and that a “not sure” answer is worded as unconfirmed (never as a confirmed violation, never a raw `{change}` placeholder) | 43 / 43 pass |
| `npm run test:e2e` (Playwright, 65 checks) | desktop 1280×800 + mobile 390×844: runtime boot, 7 actions registered, three scenarios, milestones → Recovered, persistence across reload, MD/JSON downloads, language toggle, stage change, no overflow, console errors 0 | 65 / 65 pass |
| `npm run agent:check` | network/manifest/discovery/bridge consistency | 0 errors, 0 warnings |
| `check_site.mjs` (Stage 1 conformance) | files + page check | PASS (`P2` skipped without a key) |

## Live deployment

- **Live site (HTTPS, Vercel static · free Hobby tier): https://jeonse-guard-one.vercel.app/**
- Source: https://github.com/Dev-Gony/jeonse-guard (public, `main`). `dist/` is built from this source (`npm run build`), not committed.
- The Vercel project is named `jeonse-guard`; `jeonse-guard.vercel.app` belongs to someone else, so the production alias is `jeonse-guard-one.vercel.app`.
- `vercel.json` sends `Access-Control-Allow-Origin: *` on every path (the `_headers` file does the same on Netlify / Cloudflare Pages). `agent-manifest.json`, `jeonse_guard.network.json`, `links.json`, `agent-mcp.json`, `.well-known/`, `bridge/`, `runtime/`, `site-actions.js` are all served at the **root** with HTTP 200 and `Access-Control-Allow-Origin: *`.
- Stage 1 conformance against the live URL: **PASS** (all S1–R1 file checks incl. `S2 site.https`, `M2`/`N2` CORS, and page checks `P1`, `P3`, `P5`, `P6`; `P2 page.model` skipped in `--scripted-only`). Reports: `evidence/conformance-live-stage1-report.txt`, `evidence/conformance-live-files-report.txt`; live screenshot `evidence/06-live-deployed.png`.

### Re-deploying / checking

1. Build, then upload `dist/` + `vercel.json` to the `jeonse-guard` Vercel project (production). Keep the agent files at the root (no SPA rewrites over them).
2. Re-run `node conformance/check_site.mjs https://jeonse-guard-one.vercel.app/` before the submission deadline; keep the site up through judging (submissions close 2027-01-12 01:00 KST; judging until 2027-01-18).
3. With a low-limit Otari key, run the real-model path: `CONFORMANCE_OTARI_API_KEY=<key> node conformance/check_site.mjs https://jeonse-guard-one.vercel.app/` to settle `P2 page.model`, and try the sample queries in the chat.
4. Record the < 2-minute demo video (browser footage + the entrant explaining) and submit on Devpost (see `DEVPOST_SUBMISSION.md`).

## Community tools (`community/`)

Reusable pieces for other Korean civic-tech agent sites — see [`community/README.md`](community/README.md):

- [`community/d240-playbook.json`](community/d240-playbook.json) — the anonymised D+240 exemption-notice recovery playbook (5 milestones, 17 documents, 16 ordered actions) as JSON.
- [`community/contract-facts.schema.json`](community/contract-facts.schema.json) — JSON Schema (draft 2020-12) for the 32 contract facts (no personal identifiers; `unknown` is a first-class answer).
- [`community/example-crisis-report.json`](community/example-crisis-report.json) — an export from the live app for the crisis scenario.

## Licences & attribution

- App code: MIT (`LICENSE`).
- `public/runtime/` — nsdeploy browser runtime, Apache-2.0, copied unchanged from `cognizant-ai-labs/agentic-web` (`skills/agentify-website/runtime/`); see `public/runtime/LICENSE.txt`.
- `agent-kit/agentify-website/` — starter skill from `cognizant-ai-labs/agentic-web`, Apache-2.0 (`agent-kit/agentify-website/LICENSE-upstream`).
- No third-party trademarks, music or images.
