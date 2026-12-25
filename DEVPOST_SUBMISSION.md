# Devpost submission draft — Open Agentic Web Challenge

> Status: **draft ready for the Devpost form.** Submission deadline: **2027-01-12 01:00 KST** (2027-01-11 08:00 PT). Judging 2027-01-11 → 2027-01-18. Site must stay online through judging. Everything below is English (the hackathon’s language requirement); short Korean notes are marked 🇰🇷 for the entrant.

---

## Fields

**Project name:** Jeonse Guard — Jeonse Safety Inspection Agent

**Tagline (≤ 50 chars):** Check a Korean jeonse lease; survive a failed guarantee.

**Built with:** TypeScript, React, Vite, HTML/CSS, Open Agentic Web MVP spec 0.3, nsdeploy reference browser runtime, Neuro SAN agent network (HOCON → JSON), JSON Schema site actions, BYOK (Otari / OpenRouter / OpenAI-compatible), Playwright, Vitest

**Links**
- Live site (public URL): `https://<deployed-site>/` — fill after deploy
- Agent manifest: `https://<deployed-site>/agent-manifest.json`
- Network URL: `https://<deployed-site>/jeonse_guard`
- Demo video (YouTube, public, < 2 min): `<link>` — fill after recording
- Code repository: `<link>` — fill after push (not created in this commit)
- Screenshots: `evidence/01-desktop-safe.png`, `evidence/02-desktop-exemption-crisis.png`, `evidence/03-desktop-recovery-plan.png`, `evidence/04-mobile-exemption-crisis.png`, `evidence/05-desktop-assistant.png`

---

## Description (form text)

### Inspiration

Korea has a housing lease called *jeonse*: the tenant hands the landlord a large deposit (often ₩100–300 million) and pays no monthly rent. A deposit-return guarantee is supposed to make that safe. In 2020 a tenant in their twenties took a 100 %-guaranteed youth jeonse loan. Soon after, the landlord changed from an individual to a corporation. The bank said “there is nothing you need to do”. When the lease ended the tenant moved out without the deposit — and the guarantor cited the exemption clause: no obligation to pay. What followed was 240 days of re-registering residence, a leasehold registration order, a guarantee-performance claim, ₩3,340,800 in loan interest and a final “full approval”. They survived because a lawyer’s advice, a mother’s help and a lot of paperwork happened to line up — not because any tool told them what to do.

That story is the product. **Jeonse Guard** checks the lease before you sign, explains the risk in the law’s terms, and — if the guarantee fails — turns the panic into an ordered plan with the documents and deadlines that took that tenant 240 days.

### What it does

- **A 2-minute checklist** of contract facts only: deposit and market value, senior debt, landlord type and ownership change, registry checks, trust/seizure/auction flags, building register, tax arrears, move-in report, fixed date, residence, guarantee type and validity, exemption notice, lease end date, landlord responsiveness, protective clauses and loan pre-check. It never asks for a name, address, phone number or account number.
- **A deterministic risk engine**: 0–100 score, five grades (Low risk / Caution / High risk / Critical / Recovered), and for every finding the evidence seen and the legal reason it matters. It understands the two facts that actually keep a deposit alive: opposability (전입신고 + actual residence) and the priority right (확정일자), and that a leasehold registration order (임차권등기명령) preserves both after move-out.
- **Three one-click scenarios**: a clean lease (Safe 0), a landlord that changed to a corporation after move-in (Caution 39), and an exemption notice after moving out (Critical 100) with the D+240 recovery path.
- **A prioritized action plan** (Do now → Next → Before expiry → Keep doing) with documents and official links, a **documents checklist** and a **recovery timeline** (notice → re-registration → leasehold order → HUG claim → full approval) that updates the score live — tick all milestones and the case turns *Recovered*.
- **Exports**: Markdown and JSON reports to take to a lawyer, the court or HUG; progress and ticks are saved in the browser.
- **Plain-language explanation** with a deterministic offline summary, optionally rewritten by **your own LLM key** (Otari, OpenRouter or any OpenAI-compatible endpoint).
- **Ask Jeonse Guard**: a chat powered by the site’s **published Open Agentic Web network** (`jeonse_guard`) running in the visitor’s browser. The agents read the checklist, run the assessment, build the plan, load a scenario, update a milestone and fetch the report through the page’s own `website_*` site actions. English and 한국어.

### How we built it

- **Product**: React + TypeScript + Vite static site. The engine (`src/core/engine.ts`), plan builder, report generator and i18n dictionary (English / Korean) are pure TypeScript with no DOM or network dependency — the same code runs in the React page, in the agent’s site actions and in tests.
- **Open Agentic Web**: built with the official starter toolkit (`agentify-website` skill). A 3-agent Neuro SAN network (`jeonse_guard_concierge` front agent, `risk_analyst`, `recovery_planner`) is authored in HOCON and resolved to a data-only `jeonse_guard.network.json`; the **reference browser runtime is copied unchanged** into `/runtime/` and boots in the page with `boot('#agent-app', …)`. The manifest publishes the network, the BYOK router (Otari, no publisher-funded model, peer policy closed) and seven site actions built as a standalone ESM module (`site-actions.js`) from the same engine: `get_jeonse_state`, `assess_contract`, `build_action_plan`, `load_scenario`, `update_checklist`, `get_report`, `reset_checklist`. Each action has a JSON Schema, an effect (`read`/`write`), and none is irreversible — the agent can only read or change this browser’s checklist. `links.json`, `agent-mcp.json`, `.well-known/nsdeploy*.json` and the action bridge are generated by the builder. Other agent sites can load `https://<site>/jeonse_guard` after the visitor agrees, and callers get CORS headers on every public artifact.
- **Testing**: 42 Vitest unit tests (scoring, milestones, ratio math, storage sanitisation, reports in both languages, i18n coverage, LLM adapter with a mocked fetch and fallback, site actions and their schemas/64 KB limit) and a 65-check Playwright E2E run on desktop 1280×800 and mobile 390×844 (zero console errors, zero horizontal overflow, real downloads). Stage 1 conformance (`conformance/check_site.mjs`): **PASS** — file checks and page checks (`page.runs`, `page.grounded`, `page.partner`, `page.key`), with `page.model` skipped only because no provider key was available in the build environment.

### Challenges

- **Encoding law into a deterministic engine** without pretending to be legal advice: every finding carries an explicit penalty, the evidence the user entered and the reason — and the UI says “general information, not legal advice” and links to HUG, the registry, 대한법률구조공단 (132) and the court.
- **Making the recovery path interactive**: modelling milestones so the same score drops from 100 (critical) to *Recovered* as the user checks re-registration, the leasehold order, the HUG claim and the approval — and handling the legal subtleties (a leasehold order keeps opposability and priority after move-out; re-registration works without a new lease while the deposit is unpaid).
- **Keeping the agent honest**: the network has no knowledge of its own. Instructions forbid inventing law, amounts or deadlines, require calling `website_get_jeonse_state` first, and the model can only reach facts through the same deterministic actions the page uses.
- **A static bundle that still passes the spec**: CORS, `agent-manifest.json` at the root, a manifest-matching HOCON, a standalone site-actions ESM module with preserved exports, and the reference runtime unchanged.

### Accomplishments

- A complete product, not a proof of concept: checklist → score → legal reasons → plan → documents → recovery tracker → export → agent chat, in two languages, on desktop and mobile.
- A real, specific problem and audience (Korean jeonse tenants and their families) with a genuine 240-day recovery story anonymised into the D+240 scenario.
- Full Stage 1 conformance with the official checker, including the headless-browser page check.
- Privacy by construction: no personal identifiers are collected; everything runs in the browser; the site pays for no model.

### What we learned

- Open agentic websites are a natural fit for **procedural, high-stakes life admin**: the deterministic engine keeps the facts grounded, and the agent adds explanation, ordering and conversation.
- The hardest part of the spec for a static site is not the network JSON — it is the plumbing: CORS, manifest discovery, preserving ESM exports in a build, and testing the page the way a visitor (and a checker) would.
- A small set of precise rules beats a large model for trust: users can see exactly why a number went up.

### What’s next

- Deploy the static site (HTTPS + CORS) and run the real-model conformance check with a low-limit Otari key.
- Connect a partner agentic site (e.g. a tenant-union or legal-aid network) through the peer-link protocol so another network can ask “is this contract risky?” through this site’s published network.
- Community tool (optional, encouraged): publish the checklist JSON schema and the anonymised D+240 playbook as a reusable template for other Korean civic-tech agent sites.
- More official data adapters (registry/building-register lookup) that stay browser-side or behind an MCP server with user consent.

---

## Testing instructions (for judges)

1. Open `https://<deployed-site>/` — no sign-in, no key needed for the core product.
2. Click the three scenario cards: **Clean lease** (Low risk 0), **Landlord changed to a corporation** (Caution 39), **Exemption crisis — the D+240 path** (Critical 100). In the crisis scenario tick “Re-registered residence”, “Leasehold order completed”, “Guarantee performance claim filed”, “Full approval” and watch the grade become **Recovered** (score 10).
3. Try **Download Markdown / JSON** and the **EN | 한국어** toggle.
4. Scroll to **Ask Jeonse Guard** (Open Agentic Web). Without a key the status line asks for one. Open **⚙ AI model settings**, choose a provider and paste your own key (Otari, OpenRouter, Google, OpenAI, Anthropic, Groq…), then try:
   - “Is my current checklist risky? What should I do first?”
   - “Load the exemption crisis scenario and explain the D+240 recovery path.”
   - “I just re-registered my residence. Update the checklist and re-assess.”
   - “Give me a Markdown report I can show a lawyer.”
5. Run the official Stage 1 check:
   ```shell
   node conformance/check_site.mjs https://<deployed-site>/
   ```
6. Agent artifacts: `/agent-manifest.json`, `/jeonse_guard.network.json`, `/links.json`, `/agent-mcp.json`, `/.well-known/nsdeploy.json`, `/bridge/action-bridge.html`, `/runtime/index.js`, `/site-actions.js`.

---

## Demo video script (target 1:55, hard limit 2:00)

> Rule: under 2 minutes, footage of the project in a browser, and **the entrant explaining the project** (your voice on camera or over the recording).

| Time | Screen | What you say |
| --- | --- | --- |
| 0:00–0:15 | Talking head / title card | “In Korea, jeonse tenants hand over a year’s rent as a deposit. I know what happens when that deposit is nearly lost: my landlord became a corporation, HUG sent an exemption notice, and it took 240 days to get it back. This is Jeonse Guard.” |
| 0:15–0:35 | Site top → click **Clean lease**, then **Landlord changed to a corporation** | “A 2-minute checklist turns registry, landlord, guarantee and tenant protections into a risk score — with the evidence and the legal reason behind each finding.” |
| 0:35–1:05 | Click **Exemption crisis — the D+240 path**; scroll to the recovery timeline; tick milestones → Recovered | “This is the case I lived through. The plan tells you: don’t move your resident registration. Re-register. File a leasehold registration order. Claim guarantee performance. Tick each milestone and the case moves from Critical to Recovered — D+240, full approval.” |
| 1:05–1:20 | Download Markdown; toggle 한국어 | “Export the report for a lawyer or HUG; the whole UI switches to Korean.” |
| 1:20–1:45 | Scroll to **Ask Jeonse Guard**; open AI model settings; ask “Is my current checklist risky? What should I do first?” → agent calls `website_assess_contract` | “Jeonse Guard is an open agentic website. The published agent network runs in my browser with my own key through the reference runtime — and it calls the page’s own functions as site actions to read the checklist and run the assessment.” |
| 1:45–1:55 | Show `agent-manifest.json` / network JSON briefly | “The manifest, the data-only network, the runtime and the site actions all follow the Open Agentic Web spec — and the official conformance check passes. Anyone’s agent can load this network. Thank you.” |

---

## Pre-submit checklist

- [ ] Deploy `dist/` to HTTPS hosting with CORS on the agent files (`_headers` or host config); verify `/agent-manifest.json` returns 200 with `Access-Control-Allow-Origin: *`.
- [ ] `node conformance/check_site.mjs https://<deployed-site>/` → PASS (re-run on Jan 10 and Jan 11).
- [ ] Real-model check with a low-limit Otari key: `CONFORMANCE_OTARI_API_KEY=... node conformance/check_site.mjs https://<deployed-site>/` → `P2 page.model` PASS.
- [ ] Try the chat with your own key; confirm the site actions update the checklist on the page.
- [ ] Record the < 2-minute video with your voice explaining; upload to YouTube as **public**.
- [ ] Upload 3+ screenshots from `evidence/`.
- [ ] Paste the description above; add the live URL and video URL; submit on Devpost before **2027-01-12 01:00 KST**; keep the site online through **2027-01-18**.
- [ ] (Optional, Potential Impact) Share the checklist schema / D+240 playbook with the community and link them in the submission.
