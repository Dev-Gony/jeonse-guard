# Jeonse Guard — community kit

Reusable pieces of Jeonse Guard for other Korean civic-tech agent sites, agent builders and
tool makers. Everything here is **general information, not legal advice**, and contains no
personal data — the sample case uses generic figures only.

| File | What it is | How to use it |
| --- | --- | --- |
| [`d240-playbook.json`](d240-playbook.json) | The anonymised **D+240 exemption-notice recovery playbook** as JSON: 5 milestones with reference days (0 → 7 → 35 → 70 → 240), 17 documents (what / why / where), 16 ordered actions (urgency, detail, documents), and the reference case (240 days, ₩3,340,800 loan interest). | Any agent, MCP tool or agentic site can load it and answer "the guarantee said it is exempt (면책) — what now?" with a grounded, ordered plan. Cite it as general information and link the official agencies. |
| [`contract-facts.schema.json`](contract-facts.schema.json) | JSON Schema (draft 2020-12) for the **32 contract facts** the checklist asks — contracts, money and dates only (no name, address, phone, account or landlord name). It is the exact input object of Jeonse Guard's site actions and the `inputs` block of its exported report. | Validate or generate a tenant questionnaire for your own agentic page. `"unknown"` is a first-class answer: it becomes a verification task, not a violation. |
| [`example-crisis-report.json`](example-crisis-report.json) | A real export from the live app for the "Exemption crisis — the D+240 path" sample scenario (schema + playbook were derived from it). | Example payload for tests or for designing a compatible report renderer. |

## Why these exist

Jeonse Guard was built for the **Open Agentic Web Challenge** (Cognizant).
Live site: <https://jeonse-guard-one.vercel.app/> · code: <https://github.com/Dev-Gony/jeonse-guard> (MIT).

A Korean *jeonse* tenant who receives a guarantee exemption notice (보증이행 면책 통보) usually has
days, not months, to act: keep residence-based opposability (대항력) alive, re-register (재전입),
file a leasehold registration order (임차권등기명령), and claim guarantee performance
(보증이행 청구) inside the statutory window. The playbook encodes the order that took one real
tenant 240 days to full approval. If another site or an agent can reuse it, a tenant who talks
to *some* agent still gets the right first step.

## Official starting points (keep these links in anything you build with this)

- HUG (주택도시보증공사) — <https://www.khug.or.kr>
- 인터넷등기소 (registry) — <https://www.iros.go.kr>
- 정부24 (building register, move-in report) — <https://www.gov.kr>
- 대한법률구조공단 (free legal aid, ☎ 132) — <https://www.klac.or.kr>
- 대법원 전자민원센터 (leasehold registration order) — <https://www.scourt.go.kr>
- 홈택스 (landlord tax arrears) — <https://www.hometax.go.kr>

## Licence

MIT (same as this repository). The data is illustrative; thresholds and caps change — confirm
with HUG, the registry or a lawyer.
