# Architecture notes

## One state, one engine

```
localStorage  jeonse-guard:v1:state  ◄──────────────┐
        │                                            │
        ▼                                            │
  React page (src/App.tsx)                    site-actions.js
  ├─ ChecklistForm     → patch inputs          (built from src/agent/site-actions.ts)
  ├─ assess()          → Assessment             ├─ get_jeonse_state   (read)
  ├─ buildActionPlan() → ActionPlan             ├─ assess_contract    (read)
  ├─ ResultPanel / PlanPanels                   ├─ build_action_plan  (read)
  ├─ LlmPanel → llm/adapter.ts (BYOK, optional) ├─ load_scenario      (write)
  └─ ExportPanel → report.ts (MD / JSON)        ├─ update_checklist   (write)
                                                ├─ get_report         (read)
                                                └─ reset_checklist    (write)
                                                        ▲
  public/runtime (reference runtime, unchanged) ── website_* tools
  public/jeonse_guard.network.json (3 agents)
  public/agent-manifest.json
```

- The website actions and the React page bundle the **same TypeScript modules** (`src/core/*`). There is no second source of truth for rules.
- When a site action writes, it saves to the same `localStorage` key and dispatches `jeonse-guard:state-changed` on `window`; the React app listens and re-renders with the new state. When the page writes, the next agent tool call reads the new state. The visitor can edit anything back on the page — all writes are reversible.

## Deterministic assessment (`src/core/engine.ts`)

- `derive(input, now)` computes dates in UTC days, opposites (`hasOpposability`, `hasPriorityRight`), the jeonse ratio, the HUG cap and the `recovered` flag.
- `assess(input, { now })` walks a fixed list of rules and pushes `Finding`s (id, status, penalty, category, i18n keys, evidence parts, action ids). Score = min(100, Σ penalties); grade from thresholds; `Recovered` when `guaranteeApproved === 'yes'`.
- `buildActionPlan(input, assessment, now)` unions the action ids from penalised findings with stage-driven items, sorts by urgency band then order, and derives the documents list and the recovery timeline.
- `localNarrative()` turns the assessment + top actions into a deterministic plain-language summary (used by the local narrator and as the LLM fallback).
- Nothing in `core/` touches `window` or `fetch`; storage is injectable (`StorageLike`).

## i18n

`src/core/i18n.ts` holds flat `en` / `ko` dictionaries; the engine emits keys, never prose. `t(lang, key, vars)` interpolates variables; numbers named `*Krw` are formatted compactly (`₩100,000,000` / `1억 원`), `*Pct` adds `%`, and `{ i18n: 'key' }` / `{ i18nList: [...] }` variables resolve nested keys (enum labels, clause lists). A unit test walks every finding/action/document/milestone of all three scenarios in both languages and fails on any unresolved key or leftover `{var}`.

## Report

`buildReport(input, assessment, plan, { lang, now })` produces `{ json, markdown, filenameBase }`. JSON: app, version, timestamps, disclaimer, summary (score, grade, headline, narrative), inputs, assessment (metrics, counts, breakdown, findings), actionPlan, documents, recovery. Markdown: header, summary, breakdown, findings table + details, action plan, documents checklist, recovery timeline. Neither contains personal identifiers because the inputs never do.

## LLM adapter (`src/llm/adapter.ts`)

```ts
interface LlmAdapter {
  id: string; label: string; requiresKey: boolean;
  explain(request: NarrativeRequest): Promise<NarrativeResult>;
}
```

- `LocalNarrator` — no key, no network.
- `OpenAiCompatibleAdapter` — POST `{baseUrl}/chat/completions` with `Authorization: Bearer <key>`, `messages = [system, user]`, `temperature 0.2`, `max_tokens 400`, 45 s timeout. On HTTP error, timeout, network error or empty content it returns the local summary with `usedFallback: true` and `error`.
- `createAdapter({ provider: 'otari' | 'openrouter' | 'custom', baseUrl, model, apiKey })` supplies provider defaults (`https://api.otari.ai/api/v1`, `alibaba/qwen3.8-flash`; OpenRouter).
- The prompt contains only facts from the deterministic assessment and tells the model to use only those facts, reply in the UI language, and not give legal advice. The key never enters the prompt and is stored only in `sessionStorage` (tab-scoped).
- The site’s **agent chat** is separate: it uses the reference runtime’s own BYOK settings and the published network; the runtime keeps its profile in its own browser storage.

## Open Agentic Web files

- `public/jeonse_guard.hocon` → built by `agent-kit/agentify-website/scripts/build_network.mjs` into `jeonse_guard.network.json` (plus `agent-mcp.json`, `.well-known/nsdeploy*.json`, `bridge/`). The builder adds one toolbox agent per `website_*` action listed by an agent.
- `agent-manifest.json`: `networks[0]` name `jeonse_guard`, `front_man` `jeonse_guard_concierge`, `hocon` `./jeonse_guard.network.json`; `llm_router` = Otari default + BYOK router, `mock: false`; `allowed_peers: []`, `peer_policy.mode: closed`; `actions.module: ./site-actions.js`, `actions.bridge: ./bridge/action-bridge.html`, `actions.agentTools` = the seven actions.
- `public/runtime/` is byte-identical to the upstream `skills/agentify-website/runtime/`.
- `src/agent/assistant.ts` computes the site base from the page URL (`new URL('./', location.href)`), dynamically imports `runtime/index.js` with `@vite-ignore`, and calls `boot('#agent-app', { originUrl, sandboxWorkerUrl })`. If anything fails the status line says so and the page keeps working.
- Build: `vite build` (React app, hashed assets) then `vite build --config vite.site-actions.config.ts` (library mode, `dist/site-actions.js`, exports preserved, `emptyOutDir: false`). In `vite dev`, a middleware serves the transformed TypeScript entry at `/site-actions.js`.

## Testing strategy

- Vitest (node) for engine, scenarios, storage, reports, i18n coverage, LLM adapter (mocked fetch), site actions (registered names, schema subset compatibility with the runtime’s `checkSchema`, behaviors, 64 KB result limit).
- Playwright (Python) against `dist/` served over HTTP: desktop and mobile flows, runtime boot and action registration, downloads, persistence across reload, overflow and console-error checks; writes `evidence/e2e-report.json` and the screenshots.
- The official `check_site.mjs` (file + page check) is run against a local server; reports are kept under `evidence/` (see `evidence/conformance-notes.md` for the sandbox note).
