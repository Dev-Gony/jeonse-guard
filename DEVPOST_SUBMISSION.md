# Devpost submission — Jeonse Guard · Open Agentic Web Challenge

> Status: **ready to submit** (2027-01-01). Deadline: **2027-01-12 01:00 KST** = 2027-01-11 08:00 PT.
> Judging 2027-01-11 → 2027-01-18 PT; the site stays online through judging.
> Live: **https://jeonse-guard-one.vercel.app/** · Code: **https://github.com/Dev-Gony/jeonse-guard** (`main`)

---

## Form fields

**Project name:** Jeonse Guard — Jeonse Safety Inspection Agent

**Elevator pitch (≤ 200 chars):** A deterministic jeonse risk engine plus a published, browser-run agent network: check a Korean lease before signing — and if the guarantee fails, follow the D+240 recovery path in order.

**Tagline:** Check a Korean jeonse lease; survive a failed deposit guarantee.

**Built with:** TypeScript, React, Vite, HTML, CSS, JSON Schema, Open Agentic Web MVP spec, Neuro SAN, HOCON, BYOK, Playwright, Vitest, Vercel

**Links**
- Live site (public URL): `https://jeonse-guard-one.vercel.app/`
- Code repository: `https://github.com/Dev-Gony/jeonse-guard`
- Community kit (playbook JSON + contract-facts schema): `https://github.com/Dev-Gony/jeonse-guard/tree/main/community`
- Agent manifest: `https://jeonse-guard-one.vercel.app/agent-manifest.json`
- Network URL: `https://jeonse-guard-one.vercel.app/jeonse_guard`
- Demo video (YouTube, public, < 2 min): **`<YouTube URL — to be added after recording>`**
- Screenshots: `evidence/01-desktop-safe.png`, `evidence/02-desktop-exemption-crisis.png`, `evidence/03-desktop-recovery-plan.png`, `evidence/05-desktop-assistant.png` (also live shots in the submission package: `work/jeonse-guard-submit/screenshots/`)

**Otari account email / feedback:** N/A — no Otari account; Otari is only the default BYOK router in `agent-manifest.json`.

---

## Description (form text)

### Inspiration

Korea has a housing lease called *jeonse*: the tenant hands the landlord a large deposit — often ₩100–300 million, a year's rent or more — and pays no monthly rent. A deposit-return guarantee is supposed to make that safe. In 2020 a tenant in their twenties took a 100 %-guaranteed youth jeonse loan. Soon after, the landlord changed from an individual to a corporation, and the bank said "there is nothing you need to do". When the lease ended the tenant moved out without the deposit — and the guarantor cited the exemption clause (면책): it had no obligation to pay. What followed was **240 days** of re-registering residence (재전입), a leasehold registration order (임차권등기명령), a guarantee-performance claim (보증이행 청구), ₩3,340,800 of loan interest (₩13,920 a day) — and finally a "full approval". The tenant survived because a lawyer's advice (through their mother), luck and a lot of paperwork happened to line up. Nothing told them what to do next.

That story is the product. **Jeonse Guard** checks the lease before you sign, explains the risk in the law's own terms, and — if the guarantee fails — turns the panic into an ordered plan with the documents and deadlines that took that tenant 240 days. Every name, address and amount in the app is generic; only the sequence and the lessons come from that case.

### What it does

- **A 2-minute checklist** of contract facts only: stage, deposit, market value, senior debt, housing type, landlord type and ownership change, registry freshness, owner match, trust/seizure/auction flags, building register, tax arrears, move-in report, fixed date, residence, deposit-return status, guarantee type and validity, exemption notice, lease end date, landlord responsiveness, three protective clauses and a loan pre-check. It never asks for a name, address, phone number or account number.
- **A deterministic risk engine**: a 0–100 score, five grades (Low risk / Caution / High risk / Critical / Recovered), and for every finding the evidence seen and the legal reason it matters. It understands the two facts that actually keep a deposit alive — opposability (전입신고 + actual residence) and the priority right (확정일자) — and that a leasehold registration order (임차권등기명령) preserves both after move-out.
- **Three one-click scenarios**: a clean lease (Low risk 0), a landlord that changed to a corporation after move-in (Caution 39), and an exemption notice after moving out (Critical 100) with the D+240 recovery path.
- **A prioritized action plan** (Do now → Next → Before expiry → Keep doing) with documents and official links, a **documents checklist** (17 items in the crisis case) and a **recovery timeline** (notice → re-registration → leasehold order → HUG claim → full approval) that updates the score live — tick all milestones and the case turns **Recovered** (residual score 10).
- **Exports**: Markdown and JSON reports to take to a lawyer, the court or HUG; progress and ticks are saved in the browser.
- **Plain-language explanation** with a deterministic offline summary, optionally rewritten by **your own LLM key** (Otari, OpenRouter or any OpenAI-compatible endpoint).
- **Ask Jeonse Guard**: a chat powered by the site's **published Open Agentic Web network** (`jeonse_guard`) running in the visitor's browser. The agents read the checklist, run the assessment, build the plan, load a scenario, update a milestone and fetch the report through the page's own `website_*` site actions. English and 한국어.

### How we built it

- **Product**: React + TypeScript + Vite static site. The engine (`src/core/engine.ts`), plan builder, report generator and i18n dictionary (English / Korean) are pure TypeScript with no DOM or network dependency — the same code runs in the React page, in the agent's site actions and in tests.
- **Open Agentic Web**: built with the official starter toolkit (`agentify-website` skill from `cognizant-ai-labs/agentic-web`). A 3-agent Neuro SAN network (`jeonse_guard_concierge` front agent, `risk_analyst`, `recovery_planner`) is authored in HOCON and resolved to a data-only `jeonse_guard.network.json`; the **reference browser runtime is copied unchanged** into `/runtime/` and boots in the page. The manifest publishes the network, the BYOK router (Otari; no publisher-funded model; peer policy closed) and seven site actions built as a standalone ESM module (`site-actions.js`) from the same engine: `get_jeonse_state`, `assess_contract`, `build_action_plan`, `load_scenario`, `update_checklist`, `get_report`, `reset_checklist`. Each action has a JSON Schema, an effect (`read`/`write`), and **none is irreversible** — the agent can only read or change this browser's checklist. `links.json`, `agent-mcp.json`, `.well-known/nsdeploy*.json` and the action bridge are generated by the builder. Other agent sites can load `https://jeonse-guard-one.vercel.app/jeonse_guard` after the visitor agrees, and every public artifact is served with CORS `*`.
- **Testing**: 43 Vitest unit tests (scoring, milestones, ratio math, storage sanitisation, reports in both languages, i18n coverage, LLM adapter with a mocked fetch and fallback, site actions and their schemas/64 KB limit, and a regression test that a "not sure" answer is worded as unconfirmed, never as a confirmed violation) and a 65-check Playwright E2E run on desktop 1280×800 and mobile 390×844 (zero console errors, zero horizontal overflow, real downloads).
- **Stage 1 conformance**: `node conformance/check_site.mjs https://jeonse-guard-one.vercel.app/` → **PASS** (re-run 2027-01-01 with the checker as of 2026-12-31): all file checks (`S1`–`R1`, HTTPS, manifest, CORS, network, no secrets) and the page checks `page.runs`, `page.grounded`, `page.partner`, `page.key`; `page.model` is skipped only because no provider key was available in the build environment.
- **Hosting**: Vercel Hobby (free, static), `vercel.json` adds `Access-Control-Allow-Origin: *` to every path. No backend, no analytics, no cookies set by the site.

### Challenges

- **Encoding law into a deterministic engine** without pretending to be legal advice: every finding carries an explicit penalty, the evidence the user entered and the reason — and the UI says "general information, not legal advice" and links to HUG, the registry (인터넷등기소), 대한법률구조공단 (132), the court and 홈택스.
- **Making the recovery path interactive**: modelling milestones so the same score drops from 100 (critical) to *Recovered* as the user checks re-registration, the leasehold order, the HUG claim and the approval — and handling the legal subtleties (a leasehold order keeps opposability and priority after move-out; re-registration works without a new lease while the deposit is unpaid).
- **Keeping the agent honest**: the network has no knowledge of its own. Instructions forbid inventing law, amounts or deadlines, require calling `website_get_jeonse_state` first, and the model can only reach facts through the same deterministic actions the page uses. The same engine writes the UI, the report and the agent's tool results, so the chat cannot contradict the page.
- **Honest wording for "not sure"**: we found and fixed cases where an unanswered question was shown as a confirmed violation ("Registered owner does not match…", "Landlord tax arrears") or leaked a raw `{change}` placeholder — unknown answers now get their own "not confirmed yet" titles (EN/KO), and a unit test guards it.
- **A static bundle that still passes the spec**: CORS, `agent-manifest.json` at the root, a manifest-matching HOCON, a standalone site-actions ESM module with preserved exports, and the reference runtime unchanged.

### Accomplishments

- A complete product, not a proof of concept: checklist → score → legal reasons → plan → documents → recovery tracker → export → agent chat, in two languages, on desktop and mobile (43 unit tests, 65 E2E checks, 0 console errors, 0 horizontal overflow, live verified 2027-01-01).
- A real, specific problem and audience (Korean jeonse tenants and their families) with a genuine 240-day recovery story anonymised into the D+240 scenario — the scenario's dates are computed relative to today, so the demo always reads "D+5" today.
- Full Stage 1 conformance with the official checker, including the headless-browser page check (`page.runs`, `page.grounded`, `page.partner`, `page.key` PASS).
- Privacy by construction: no personal identifiers are collected; everything runs in the browser; the site pays for no model; every agent-callable action is reversible.
- **A small community kit**: the anonymised D+240 playbook as JSON (5 milestones, 17 documents, 16 ordered actions) and a JSON Schema for the 32 contract facts, published at https://github.com/Dev-Gony/jeonse-guard/tree/main/community for other Korean civic-tech agent sites to reuse.

### What we learned

- Open agentic websites are a natural fit for **procedural, high-stakes life admin**: the deterministic engine keeps the facts grounded, and the agent adds explanation, ordering and conversation.
- The hardest part of the spec for a static site is not the network JSON — it is the plumbing: CORS, manifest discovery, preserving ESM exports in a build, and testing the page the way a visitor (and a checker) would.
- A small set of precise rules beats a large model for trust: users can see exactly why a number went up.

### What's next

- Run the real-model conformance pass with a low-limit Otari key (`P2 page.model`) and try the chat with a live provider key.
- Connect a partner agentic site (e.g. a tenant-union or legal-aid network) through the peer-link protocol so another network can ask "is this contract risky?" through this site's published network.
- Grow the community kit (Korean labels, a test corpus) and invite a tenant-union or legal-aid site to consume the playbook through its own agent.
- More official data adapters (registry / building-register lookup) that stay browser-side or behind an MCP server with user consent.

---

## Testing instructions (for judges)

1. Open `https://jeonse-guard-one.vercel.app/` — no sign-in, no key needed for the core product.
2. Click the three scenario cards: **Clean lease** (Low risk 0), **Landlord changed to a corporation** (Caution 39), **Exemption crisis — the D+240 path** (Critical 100). In the crisis scenario tick "Re-registered residence", "Leasehold order completed", "Guarantee performance claim filed", "Full approval" and watch the grade become **Recovered** (score 10).
3. Try **Download Markdown / JSON** and the **EN | 한국어** toggle.
4. Scroll to **Ask Jeonse Guard** (Open Agentic Web). Without a key the status line asks for one. Open **⚙ AI model settings**, choose a provider and paste your own key (Otari, OpenRouter, Google, OpenAI, Anthropic, Groq…), then try:
   - "Is my current checklist risky? What should I do first?"
   - "Load the exemption crisis scenario and explain the D+240 recovery path."
   - "I just re-registered my residence. Update the checklist and re-assess."
   - "Give me a Markdown report I can show a lawyer."
5. Run the official Stage 1 check:
   ```shell
   node conformance/check_site.mjs https://jeonse-guard-one.vercel.app/
   ```
6. Agent artifacts: `/agent-manifest.json`, `/jeonse_guard.network.json`, `/links.json`, `/agent-mcp.json`, `/.well-known/nsdeploy.json`, `/bridge/action-bridge.html`, `/runtime/index.js`, `/site-actions.js`.

---

## Demo video script — 1:46, hard limit 2:00

> Rule: **less than 2 minutes**, footage of the project running in a browser, and **the entrant explaining the project** (own voice; no AI-generated narration). The entrant narrates in Korean with the English subtitle below burned in / uploaded as a caption track.
> A silent screen recording that follows this storyboard is in the submission package at `work/jeonse-guard-submit/demo/jeonse-guard-broll-1280x720.mp4` (recorded by `record_demo.py`).

| Time | Screen | Narration (한국어, entrant's voice) | English subtitle |
| --- | --- | --- | --- |
| 0:00–0:05 | Hero + three scenario cards | "한국 전세는 1년치 월세를 목돈으로 미리 맡기는 거래입니다. 그 보증금을 잃을 뻔한 경험이 저에게 실제로 있었죠." | In Korea, jeonse means handing over a year's rent up front as a lump sum. I know what it's like to almost lose that deposit. |
| 0:05–0:16 | Click **Clean lease** → Low risk 0 | "Jeonse Guard는 계약 전에 등기, 임대인, 보증, 임차인 보호 장치를 2분 체크리스트로 점검하고, 위험 점수와 항목마다 법적 근거를 보여 줍니다. 깨끗한 계약은 0점, 안전입니다." | Jeonse Guard checks the registry, landlord, guarantee and tenant protections in a two-minute checklist, and scores the risk with the legal reason behind every flag. A clean lease scores zero — Low risk. |
| 0:16–0:26 | Click **Landlord changed to a corporation** → Caution 39 | "임대인이 입주 후 법인으로 바뀐 경우는 39점 주의로 잡고, 가장 먼저 보증과 대출의 승계를 하라고 알려 줍니다." | When the landlord changes to a corporation after move-in, it scores Caution 39 — and puts the guarantee and loan transfer first. |
| 0:26–0:48 | Click **Exemption crisis — the D+240 path** → Critical 100 → tick the four recovery milestones → Recovered 10 | "이건 제가 겪은 면책 통보 상황입니다. 100점, 위험입니다. 주민등록을 옮기지 말라고 하고, 재전입, 임차권등기명령, 보증이행 청구 순서로 안내합니다. 그렇게 240일 만에 전액 승인받은 순서대로 단계를 체크하니, 회복 완료로 바뀝니다." | This is the exemption notice I lived through — Critical, 100. It says: don't move your registration out. Then re-register, file a leasehold registration order, claim guarantee performance. As I tick the steps that took me 240 days to full approval, the case turns Recovered. |
| 0:48–1:03 | **Download Markdown** → **한국어** toggle → back to EN | "리포트는 마크다운이나 JSON으로 내려받아 변호사나 HUG에 그대로 보여 줄 수 있고, 화면 전체를 한국어로 바꿀 수 있습니다." | Export the report as Markdown or JSON for a lawyer or HUG — and switch the whole interface to Korean. |
| 1:03–1:29 | **Ask Jeonse Guard**: "7 website actions connected", ask a question → "API key required" → open "How other agents can use this site" | "Jeonse Guard는 오픈 에이전틱 웹입니다. 이 에이전트 네트워크는 제 브라우저 안에서, 제 키로 돌고, 사이트 액션 일곱 개로 체크리스트를 읽고 점검하고 리포트를 만듭니다. 키가 없어도 규칙 기반 엔진은 전부 동작합니다." | And Jeonse Guard is an open agentic website. Its published agent network runs in my browser with my own key and uses seven site actions to read the checklist, assess it and build the report. Without a key, the deterministic engine still does all of it. |
| 1:29–1:39 | New tab: `agent-manifest.json` → `jeonse_guard.network.json` | "매니페스트와 네트워크 파일은 공개 JSON이고, 공식 Stage 1 적합성 검사도 통과했습니다. 다른 에이전트도 이 네트워크를 불러 쓸 수 있습니다." | The manifest and the network are public JSON — and the official Stage 1 conformance check passes. Any other agent can load this network. |
| 1:39–1:46 | Back to hero | "전세 계약 전에, Jeonse Guard. 감사합니다." | Jeonse Guard — check before you sign. Thank you. |

---

## Pre-submit checklist

- [x] Public HTTPS site with CORS on the agent files — `https://jeonse-guard-one.vercel.app/` (every endpoint 200 + `Access-Control-Allow-Origin: *`).
- [x] `node conformance/check_site.mjs https://jeonse-guard-one.vercel.app/` → PASS on 2027-01-01 with the 2026-12-31 checker (files + page, `P2` skipped without a key).
- [x] Live inspection: 75/75 checks on desktop 1280×800 and mobile 390×844 (console errors 0, overflow 0).
- [x] Three defects found and fixed in `ef9a6a3` (assistant header contrast, mobile blank tools card, "not sure" wording / `{change}` placeholder), 43 unit tests + 65 E2E pass.
- [ ] **Re-deploy the fixed build** to Vercel — blocked on a Vercel API token re-auth (`403 … must re-authenticate to this scope`); run `python3 tmp/jg_vercel_deploy.py` once a valid token is set. Not required for Stage 1; without it the live site is the 2026-12-25 build (same features, assistant header title low-contrast).
- [ ] Record the < 2-minute video with the entrant's own voice (script above), upload to YouTube as **public**.
- [ ] Paste the description above; add the live URL and the YouTube URL; upload 3+ screenshots.
- [ ] Submit on Devpost before **2027-01-12 01:00 KST**, and keep the site online through **2027-01-18** (winners ~01-19).
- [ ] (Optional) real-model check with a low-limit Otari key: `CONFORMANCE_OTARI_API_KEY=… node conformance/check_site.mjs https://jeonse-guard-one.vercel.app/` → `P2 page.model`.
- [ ] (Optional, Potential Impact) Share a community tool / connect with another agentic site (Connections Map) and link it in the submission.
