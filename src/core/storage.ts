/**
 * Jeonse Guard — local persistence.
 *
 * The checklist lives in localStorage under one key. The same functions are used by
 * the React page and by the agent's site actions, so the chat and the page always
 * share one state. No personal identifiers are stored — only the contract facts.
 */
import type { AssessmentInput, ContractStage, Lang, SavedState, ScenarioId } from './types';
import { emptyInput, buildScenarios } from './scenarios';

export const STATE_KEY = 'jeonse-guard:v1:state';
export const LANG_KEY = 'jeonse-guard:v1:lang';
export const STATE_EVENT = 'jeonse-guard:state-changed';
export const STATE_VERSION = 1;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const ENUMS: Record<string, readonly string[]> = {
  stage: ['before_signing', 'signed_before_movein', 'moved_in', 'deposit_due', 'exemption_notice'],
  housingType: ['apartment', 'villa', 'officetel', 'detached', 'other', 'unknown'],
  landlordType: ['individual', 'corporation', 'trust', 'public', 'unknown'],
  landlordChanged: ['no', 'corporation', 'trust', 'other', 'unknown'],
  guaranteeType: ['hug_return', 'hug_loan', 'hf', 'sgi', 'other', 'none', 'unknown'],
  landlordResponsive: ['yes', 'evasive', 'no', 'unknown'],
};
const YES_NO_UNKNOWN = ['yes', 'no', 'unknown'] as const;

const YES_NO_FIELDS: Array<keyof AssessmentInput> = [
  'registryFresh',
  'ownerMatchesContract',
  'trustRegistered',
  'seizureOrAuction',
  'buildingViolation',
  'taxDelinquent',
  'moveInReported',
  'fixedDate',
  'residentAtProperty',
  'depositReturned',
  'guaranteeValid',
  'exemptionNotice',
  'clauseMortgageClearance',
  'clauseGuaranteeRefund',
  'clauseLandlordChangeNotice',
  'loanPrecheck',
  'reRegistered',
  'leaseholdOrder',
  'guaranteeReapplied',
  'guaranteeApproved',
];

const DATE_FIELDS: Array<keyof AssessmentInput> = ['noticeDate', 'leaseEndDate'];
const NUMBER_FIELDS: Array<keyof AssessmentInput> = ['deposit', 'marketValue', 'seniorDebt'];

/**
 * Coerce arbitrary JSON (localStorage, an agent call) into a valid AssessmentInput.
 * Unknown keys are dropped, out-of-range values fall back to the previous value.
 */
export function sanitizeInput(raw: unknown, base: AssessmentInput = emptyInput()): AssessmentInput {
  const src = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const out: AssessmentInput = { ...base };

  if (typeof src.capitalArea === 'boolean') out.capitalArea = src.capitalArea;
  if (typeof src.stage === 'string' && ENUMS.stage.includes(src.stage)) {
    out.stage = src.stage as ContractStage;
  }
  for (const [key, values] of Object.entries(ENUMS)) {
    if (key === 'stage') continue;
    const value = src[key];
    if (typeof value === 'string' && values.includes(value)) {
      (out as unknown as Record<string, unknown>)[key] = value;
    }
  }
  for (const field of YES_NO_FIELDS) {
    const value = src[field];
    if (typeof value === 'string' && (YES_NO_UNKNOWN as readonly string[]).includes(value)) {
      (out as unknown as Record<string, unknown>)[field] = value;
    }
  }
  for (const field of NUMBER_FIELDS) {
    const value = src[field];
    if (typeof value === 'number' && Number.isFinite(value)) {
      (out as unknown as Record<string, unknown>)[field] = Math.max(0, Math.min(10_000_000_000, Math.round(value)));
    } else if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) {
      (out as unknown as Record<string, unknown>)[field] = Math.max(0, Math.min(10_000_000_000, Math.round(Number(value))));
    }
  }
  for (const field of DATE_FIELDS) {
    const value = src[field];
    if (typeof value === 'string') {
      (out as unknown as Record<string, unknown>)[field] = /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : '';
    }
  }
  return out;
}

/** A fresh saved state with an empty checklist. */
export function createState(inputs: AssessmentInput = emptyInput(), scenarioId: ScenarioId | null = null): SavedState {
  return {
    version: STATE_VERSION,
    inputs: { ...inputs },
    scenarioId,
    checkedActions: [],
    checkedDocs: [],
    updatedAt: new Date().toISOString(),
  };
}

export function defaultStorage(): StorageLike | null {
  try {
    if (typeof localStorage !== 'undefined') return localStorage;
  } catch {
    // Private mode or blocked storage.
  }
  return null;
}

export function stateFromScenario(scenarioId: ScenarioId, now: Date = new Date()): SavedState {
  const scenario = buildScenarios(now).find((s) => s.id === scenarioId);
  if (!scenario) return createState();
  return createState(scenario.input, scenarioId);
}

/** Read the saved checklist. Returns null when nothing (valid) is stored. */
export function loadState(storage: StorageLike | null = defaultStorage()): SavedState | null {
  if (!storage) return null;
  try {
    const text = storage.getItem(STATE_KEY);
    if (!text) return null;
    const raw = JSON.parse(text) as Partial<SavedState> | null;
    if (!raw || typeof raw !== 'object') return null;
    const base = emptyInput();
    return {
      version: STATE_VERSION,
      inputs: sanitizeInput(raw.inputs, base),
      scenarioId: (['safe', 'corporation_change', 'exemption_crisis'] as string[]).includes(
        String(raw.scenarioId),
      )
        ? (raw.scenarioId as ScenarioId)
        : null,
      checkedActions: Array.isArray(raw.checkedActions)
        ? raw.checkedActions.filter((x): x is string => typeof x === 'string')
        : [],
      checkedDocs: Array.isArray(raw.checkedDocs)
        ? raw.checkedDocs.filter((x): x is string => typeof x === 'string')
        : [],
      updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
      lang: raw.lang === 'ko' || raw.lang === 'en' ? (raw.lang as Lang) : undefined,
    };
  } catch {
    return null;
  }
}

/** Save the checklist and tell the page (and any listener) that it changed. */
export function saveState(state: SavedState, storage: StorageLike | null = defaultStorage()): SavedState {
  const next: SavedState = { ...state, version: STATE_VERSION, updatedAt: new Date().toISOString() };
  try {
    storage?.setItem(STATE_KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked — the page still works in memory.
  }
  try {
    if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
      window.dispatchEvent(new CustomEvent(STATE_EVENT, { detail: next }));
    }
  } catch {
    // Non-browser test environment.
  }
  return next;
}

export function clearState(storage: StorageLike | null = defaultStorage()): void {
  try {
    storage?.removeItem(STATE_KEY);
  } catch {
    // ignore
  }
  try {
    if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
      window.dispatchEvent(new CustomEvent(STATE_EVENT, { detail: null }));
    }
  } catch {
    // ignore
  }
}

export function loadLang(storage: StorageLike | null = defaultStorage()): Lang {
  try {
    const value = storage?.getItem(LANG_KEY);
    if (value === 'ko') return 'ko';
  } catch {
    // ignore
  }
  return 'en';
}

export function saveLang(lang: Lang, storage: StorageLike | null = defaultStorage()): void {
  try {
    storage?.setItem(LANG_KEY, lang);
  } catch {
    // ignore
  }
}
