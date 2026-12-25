/**
 * Jeonse Guard — site actions for the Open Agentic Web runtime.
 *
 * The published agent network calls these functions as `website_*` tools. They are the
 * same functions the page uses: read the checklist from localStorage, run the
 * deterministic engine, build the plan, export the report. None is irreversible: the
 * write actions only change this browser's own checklist, which the visitor can edit
 * back on the page.
 *
 * Vite builds this entry to `dist/site-actions.js` (agent-manifest.json → actions.module).
 */
import type {
  ActionPlan,
  Assessment,
  AssessmentInput,
  Lang,
  SavedState,
  ScenarioId,
} from '../core/types';
import { assess, buildActionPlan, localNarrative } from '../core/engine';
import { buildScenarios } from '../core/scenarios';
import { buildReport } from '../core/report';
import { t } from '../core/i18n';
import {
  clearState,
  createState,
  defaultStorage,
  loadState,
  saveState,
  sanitizeInput,
  stateFromScenario,
} from '../core/storage';

type ActionRegistry = {
  register(definition: Record<string, unknown>): unknown;
};

type ActionArgs = Record<string, unknown>;

const STAGES = ['before_signing', 'signed_before_movein', 'moved_in', 'deposit_due', 'exemption_notice'];
const HOUSING = ['apartment', 'villa', 'officetel', 'detached', 'other', 'unknown'];
const LANDLORD_TYPES = ['individual', 'corporation', 'trust', 'public', 'unknown'];
const LANDLORD_CHANGES = ['no', 'corporation', 'trust', 'other', 'unknown'];
const GUARANTEES = ['hug_return', 'hug_loan', 'hf', 'sgi', 'other', 'none', 'unknown'];
const RESPONSIVENESS = ['yes', 'evasive', 'no', 'unknown'];
const YNU = ['yes', 'no', 'unknown'];
const SCENARIOS: ScenarioId[] = ['safe', 'corporation_change', 'exemption_crisis'];

/** JSON Schema for a partial checklist (the runtime supports a bounded schema subset). */
const PARTIAL_INPUT_PROPERTIES: Record<string, Record<string, unknown>> = {
  stage: { type: 'string', enum: STAGES, description: 'Lease stage: before_signing, signed_before_movein, moved_in, deposit_due, exemption_notice.' },
  capitalArea: { type: 'boolean', description: 'True when the home is in the Seoul capital area (수도권).' },
  deposit: { type: 'number', minimum: 0, maximum: 10_000_000_000, description: 'Deposit in KRW.' },
  marketValue: { type: 'number', minimum: 0, maximum: 10_000_000_000, description: 'Estimated market value in KRW; 0 when not checked.' },
  seniorDebt: { type: 'number', minimum: 0, maximum: 10_000_000_000, description: 'Senior debt (mortgages, seizures) in KRW.' },
  housingType: { type: 'string', enum: HOUSING },
  landlordType: { type: 'string', enum: LANDLORD_TYPES },
  landlordChanged: { type: 'string', enum: LANDLORD_CHANGES, description: 'Ownership change after move-in.' },
  registryFresh: { type: 'string', enum: YNU, description: 'Registry extract read in the last 7 days.' },
  ownerMatchesContract: { type: 'string', enum: YNU },
  trustRegistered: { type: 'string', enum: YNU },
  seizureOrAuction: { type: 'string', enum: YNU },
  buildingViolation: { type: 'string', enum: YNU },
  taxDelinquent: { type: 'string', enum: YNU },
  moveInReported: { type: 'string', enum: YNU },
  fixedDate: { type: 'string', enum: YNU },
  residentAtProperty: { type: 'string', enum: YNU, description: 'Resident registration still at the property.' },
  depositReturned: { type: 'string', enum: YNU },
  guaranteeType: { type: 'string', enum: GUARANTEES },
  guaranteeValid: { type: 'string', enum: YNU },
  exemptionNotice: { type: 'string', enum: YNU, description: 'Received a guarantee exemption notice (보증이행 면책 통보).' },
  noticeDate: { type: 'string', maxLength: 10, description: 'YYYY-MM-DD date the exemption notice arrived, or empty.' },
  leaseEndDate: { type: 'string', maxLength: 10, description: 'YYYY-MM-DD lease end date, or empty.' },
  landlordResponsive: { type: 'string', enum: RESPONSIVENESS },
  clauseMortgageClearance: { type: 'string', enum: YNU },
  clauseGuaranteeRefund: { type: 'string', enum: YNU },
  clauseLandlordChangeNotice: { type: 'string', enum: YNU },
  loanPrecheck: { type: 'string', enum: YNU },
  reRegistered: { type: 'string', enum: YNU, description: 'Re-registered residence at the property (재전입).' },
  leaseholdOrder: { type: 'string', enum: YNU, description: 'Leasehold registration order filed/completed (임차권등기명령).' },
  guaranteeReapplied: { type: 'string', enum: YNU, description: 'HUG guarantee performance claimed (보증이행 청구).' },
  guaranteeApproved: { type: 'string', enum: YNU, description: 'HUG approved the claim in full.' },
};

const FIELDS_SCHEMA = {
  type: 'object',
  properties: PARTIAL_INPUT_PROPERTIES,
  additionalProperties: false,
};

function currentState(): SavedState {
  return loadState(defaultStorage()) ?? createState();
}

function summary(assessment: Assessment, lang: Lang = 'en') {
  const top = assessment.findings
    .filter((f) => f.penalty > 0)
    .sort((a, b) => b.penalty - a.penalty)
    .slice(0, 6)
    .map((f) => ({
      id: f.id,
      status: f.status,
      points: f.penalty,
      title: t(lang, f.titleKey, f.evidence[0]?.vars),
      why: t(lang, f.whyKey),
      evidence: f.evidence.map((e) => t(lang, e.key, e.vars)),
    }));
  return {
    score: assessment.score,
    grade: assessment.grade,
    recovered: assessment.recovered,
    headline: t(lang, `headline.${assessment.grade}`),
    metrics: assessment.metrics,
    counts: assessment.counts,
    breakdown: assessment.breakdown.map((b) => ({
      category: b.category,
      label: t(lang, `cat.${b.category}`),
      points: b.penalty,
    })),
    topFindings: top,
    passedCount: assessment.counts.pass,
  };
}

function planSummary(plan: ActionPlan, lang: Lang = 'en') {
  return {
    actions: plan.items.map((item) => ({
      priority: item.priority,
      urgency: item.urgency,
      title: t(lang, item.titleKey),
      detail: t(lang, item.detailKey),
      documents: item.documentKeys.map((k) => t(lang, k)),
      ...(item.link ? { link: item.link.url } : {}),
    })),
    documents: plan.documents.map((d) => ({
      id: d.id,
      label: t(lang, d.labelKey),
      why: t(lang, d.whyKey),
      where: t(lang, d.whereKey),
    })),
    recovery: plan.recovery
      ? {
          noticeDate: plan.recovery.noticeDate,
          day: plan.recovery.day,
          referenceDays: plan.recovery.referenceDays,
          milestones: plan.recovery.milestones.map((m) => ({
            id: m.id,
            label: t(lang, m.labelKey),
            done: m.done,
            referenceDay: m.referenceDay,
          })),
        }
      : null,
  };
}

function scenarioList(lang: Lang = 'en') {
  return buildScenarios().map((s) => ({
    id: s.id,
    name: t(lang, s.nameKey),
    description: t(lang, s.descKey),
  }));
}

function stateBrief(state: SavedState, lang: Lang = 'en') {
  return {
    stage: state.inputs.stage,
    scenarioId: state.scenarioId,
    depositKrw: state.inputs.deposit,
    updatedAt: state.updatedAt,
    checkedActions: state.checkedActions,
    checkedDocs: state.checkedDocs,
    inputs: state.inputs,
    note: 'No personal identifiers are stored — only contract facts, amounts, dates and yes/no/not-sure statuses.',
    language: lang,
  };
}

function pickScenario(value: unknown): ScenarioId | null {
  return typeof value === 'string' && (SCENARIOS as string[]).includes(value)
    ? (value as ScenarioId)
    : null;
}

function pickLang(value: unknown): Lang {
  return value === 'ko' ? 'ko' : 'en';
}

export class JeonseSiteActions {
  static registerActions(actions: ActionRegistry): void {
    actions.register(JeonseSiteActions.getStateAction());
    actions.register(JeonseSiteActions.assessAction());
    actions.register(JeonseSiteActions.planAction());
    actions.register(JeonseSiteActions.loadScenarioAction());
    actions.register(JeonseSiteActions.updateChecklistAction());
    actions.register(JeonseSiteActions.getReportAction());
    actions.register(JeonseSiteActions.resetChecklistAction());
  }

  // ── website_get_jeonse_state ────────────────────────────────────────────
  static getStateAction() {
    return {
      name: 'get_jeonse_state',
      description:
        'Read the visitor’s Jeonse Guard checklist: current answers, the latest risk score and grade, the top findings and the three sample scenarios. Call it before answering any question about the visitor’s lease situation. Changes nothing.',
      effect: 'read',
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      execute: () => JeonseSiteActions.getState(),
    };
  }

  static getState() {
    const state = currentState();
    const assessment = assess(state.inputs);
    const plan = buildActionPlan(state.inputs, assessment);
    return {
      state: stateBrief(state),
      assessment: summary(assessment),
      topActions: plan.items.slice(0, 3).map((item) => ({
        priority: item.priority,
        urgency: item.urgency,
        title: t('en', item.titleKey),
      })),
      scenarios: scenarioList(),
      availableActions: [
        'website_assess_contract',
        'website_build_action_plan',
        'website_load_scenario',
        'website_update_checklist',
        'website_get_report',
        'website_reset_checklist',
      ],
    };
  }

  // ── website_assess_contract ─────────────────────────────────────────────
  static assessAction() {
    return {
      name: 'assess_contract',
      description:
        'Run the deterministic Jeonse Guard risk assessment. With no arguments it assesses the visitor’s saved checklist. Pass inputs (any checklist fields) to assess a hypothetical contract, or scenario to assess one of the three sample scenarios (safe, corporation_change, exemption_crisis). Returns score 0-100, grade, metrics, top findings with evidence and the actions to take first. Changes nothing.',
      effect: 'read',
      inputSchema: {
        type: 'object',
        properties: {
          inputs: { ...FIELDS_SCHEMA, description: 'Partial checklist fields that override the saved answers for this assessment only.' },
          scenario: { type: 'string', enum: SCENARIOS, description: 'Assess a sample scenario instead of the saved checklist.' },
          useCurrent: { type: 'boolean', description: 'Assess the saved checklist (default when nothing else is passed).' },
        },
        additionalProperties: false,
      },
      execute: (args: ActionArgs) => JeonseSiteActions.assessContract(args),
    };
  }

  static assessContract(args: ActionArgs = {}) {
    const scenario = pickScenario(args.scenario);
    let base: AssessmentInput;
    if (scenario) {
      base = stateFromScenario(scenario).inputs;
    } else {
      base = currentState().inputs;
    }
    const inputs = sanitizeInput(args.inputs, base);
    const assessment = assess(inputs);
    const plan = buildActionPlan(inputs, assessment);
    return {
      source: scenario ? `scenario:${scenario}` : args.inputs ? 'current+overrides' : 'current',
      inputs,
      assessment: summary(assessment),
      topActions: plan.items.slice(0, 3).map((item) => ({
        priority: item.priority,
        urgency: item.urgency,
        title: t('en', item.titleKey),
        detail: t('en', item.detailKey),
      })),
      recovery: plan.recovery
        ? {
            day: plan.recovery.day,
            referenceDays: plan.recovery.referenceDays,
            milestones: plan.recovery.milestones.map((m) => ({
              id: m.id,
              label: t('en', m.labelKey),
              done: m.done,
            })),
          }
        : null,
    };
  }

  // ── website_build_action_plan ───────────────────────────────────────────
  static planAction() {
    return {
      name: 'build_action_plan',
      description:
        'Build the full prioritized action plan, the documents checklist and — when an exemption notice is recorded — the D+240 recovery timeline for the saved checklist (or a sample scenario). Changes nothing.',
      effect: 'read',
      inputSchema: {
        type: 'object',
        properties: {
          scenario: { type: 'string', enum: SCENARIOS, description: 'Use a sample scenario instead of the saved checklist.' },
        },
        additionalProperties: false,
      },
      execute: (args: ActionArgs) => JeonseSiteActions.buildPlan(args),
    };
  }

  static buildPlan(args: ActionArgs = {}) {
    const scenario = pickScenario(args.scenario);
    const inputs = scenario ? stateFromScenario(scenario).inputs : currentState().inputs;
    const assessment = assess(inputs);
    const plan = buildActionPlan(inputs, assessment);
    return {
      source: scenario ? `scenario:${scenario}` : 'current',
      assessment: { score: assessment.score, grade: assessment.grade, recovered: assessment.recovered },
      ...planSummary(plan),
    };
  }

  // ── website_load_scenario ───────────────────────────────────────────────
  static loadScenarioAction() {
    return {
      name: 'load_scenario',
      description:
        'Load one of the three sample scenarios into the visitor’s checklist on the page: "safe" (clean lease), "corporation_change" (landlord changed to a corporation) or "exemption_crisis" (guarantee exemption notice — the D+240 recovery path). Replaces the saved checklist (the visitor can edit it back on the page) and returns the new state, assessment and top actions.',
      effect: 'write',
      inputSchema: {
        type: 'object',
        properties: {
          scenario: { type: 'string', enum: SCENARIOS, description: 'Which sample scenario to load.' },
        },
        required: ['scenario'],
        additionalProperties: false,
      },
      execute: (args: ActionArgs) => JeonseSiteActions.loadScenario(args),
    };
  }

  static loadScenario(args: ActionArgs) {
    const scenario = pickScenario(args.scenario);
    if (!scenario) {
      return { ok: false as const, reason: 'Unknown scenario. Use safe, corporation_change or exemption_crisis.' };
    }
    const state = stateFromScenario(scenario);
    const saved = saveState(state);
    const assessment = assess(saved.inputs);
    const plan = buildActionPlan(saved.inputs, assessment);
    return {
      ok: true as const,
      scenario,
      state: stateBrief(saved),
      assessment: summary(assessment),
      topActions: plan.items.slice(0, 3).map((item) => ({
        priority: item.priority,
        urgency: item.urgency,
        title: t('en', item.titleKey),
      })),
    };
  }

  // ── website_update_checklist ────────────────────────────────────────────
  static updateChecklistAction() {
    return {
      name: 'update_checklist',
      description:
        'Merge checklist fields into the visitor’s saved checklist on the page and return the re-assessed result. Use it when the visitor tells you a fact changed, for example "I just re-registered my residence" (reRegistered: "yes") or "HUG approved the claim" (guaranteeApproved: "yes"). Only the named fields change; the visitor can edit everything back on the page.',
      effect: 'write',
      inputSchema: {
        type: 'object',
        properties: {
          fields: { ...FIELDS_SCHEMA, description: 'Checklist fields to update (any subset).' },
        },
        additionalProperties: false,
      },
      execute: (args: ActionArgs) => JeonseSiteActions.updateChecklist(args),
    };
  }

  static updateChecklist(args: ActionArgs) {
    const state = currentState();
    const fields = (args.fields && typeof args.fields === 'object' ? args.fields : {}) as Record<string, unknown>;
    const inputs = sanitizeInput(fields, state.inputs);
    const next: SavedState = { ...state, inputs, scenarioId: null };
    const saved = saveState(next);
    const assessment = assess(saved.inputs);
    const plan = buildActionPlan(saved.inputs, assessment);
    return {
      ok: true,
      updatedFields: Object.keys(fields),
      state: stateBrief(saved),
      assessment: summary(assessment),
      topActions: plan.items.slice(0, 3).map((item) => ({
        priority: item.priority,
        urgency: item.urgency,
        title: t('en', item.titleKey),
      })),
    };
  }

  // ── website_get_report ──────────────────────────────────────────────────
  static getReportAction() {
    return {
      name: 'get_report',
      description:
        'Return the visitor’s Jeonse Guard report for the saved checklist as Markdown (default) or JSON, in English or Korean. Use it when the visitor asks for a summary to share with a lawyer, the court or HUG. Changes nothing.',
      effect: 'read',
      inputSchema: {
        type: 'object',
        properties: {
          format: { type: 'string', enum: ['markdown', 'json'], description: 'Report format.' },
          lang: { type: 'string', enum: ['en', 'ko'], description: 'Report language.' },
        },
        additionalProperties: false,
      },
      execute: (args: ActionArgs) => JeonseSiteActions.getReport(args),
    };
  }

  static getReport(args: ActionArgs = {}) {
    const format = args.format === 'json' ? 'json' : 'markdown';
    const lang = pickLang(args.lang);
    const state = currentState();
    const assessment = assess(state.inputs);
    const plan = buildActionPlan(state.inputs, assessment);
    const report = buildReport(state.inputs, assessment, plan, { lang });
    return {
      format,
      lang,
      filename: `${report.filenameBase}.${format === 'json' ? 'json' : 'md'}`,
      content: format === 'json' ? report.json : report.markdown,
    };
  }

  // ── website_reset_checklist ─────────────────────────────────────────────
  static resetChecklistAction() {
    return {
      name: 'reset_checklist',
      description:
        'Clear the saved checklist back to the empty "before signing" form. Use only when the visitor asks to start over. Returns the empty state.',
      effect: 'write',
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      execute: () => JeonseSiteActions.resetChecklist(),
    };
  }

  static resetChecklist() {
    clearState(defaultStorage());
    const state = createState();
    const saved = saveState(state);
    return { ok: true, state: stateBrief(saved) };
  }
}

// The runtime calls the module's registerActions export (agent-manifest.json → actions.module).
export const registerActions = JeonseSiteActions.registerActions;

// Exported for unit tests that want to call the handlers directly.
export const __handlers = {
  assess: (input: AssessmentInput, now: Date = new Date()) => {
    const assessment = assess(input, { now });
    const plan = buildActionPlan(input, assessment, now);
    return { assessment, plan, narrative: localNarrative(input, assessment, plan, 'en', now) };
  },
};
