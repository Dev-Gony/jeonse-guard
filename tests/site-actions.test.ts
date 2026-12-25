import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { JeonseSiteActions, registerActions } from '../src/agent/site-actions';
import { STATE_KEY, type StorageLike } from '../src/core/storage';

class MemoryStorage implements StorageLike {
  data = new Map<string, string>();
  getItem(key: string) {
    return this.data.has(key) ? this.data.get(key)! : null;
  }
  setItem(key: string, value: string) {
    this.data.set(key, value);
  }
  removeItem(key: string) {
    this.data.delete(key);
  }
}

let storage: MemoryStorage;

beforeAll(() => {
  storage = new MemoryStorage();
  (globalThis as unknown as { localStorage: StorageLike }).localStorage = storage;
});

beforeEach(() => {
  storage.data.clear();
});

const ALLOWED_KEYWORDS = new Set([
  'type',
  'properties',
  'required',
  'additionalProperties',
  'items',
  'enum',
  'minimum',
  'maximum',
  'minLength',
  'maxLength',
  'minItems',
  'maxItems',
  'format',
  'title',
  'description',
  'default',
]);
const TYPES = ['object', 'array', 'string', 'integer', 'number', 'boolean'];

function checkSchema(schema: Record<string, unknown>, path = 'root'): void {
  for (const key of Object.keys(schema)) {
    expect(ALLOWED_KEYWORDS.has(key) || key.startsWith('x-'), `unsupported keyword ${key} at ${path}`).toBe(true);
  }
  expect(TYPES).toContain(schema.type);
  if (schema.type === 'object') {
    expect(schema.properties && typeof schema.properties === 'object').toBe(true);
    expect(schema.additionalProperties === undefined || schema.additionalProperties === false).toBe(true);
    for (const [key, child] of Object.entries(schema.properties as Record<string, Record<string, unknown>>)) {
      checkSchema(child, `${path}.${key}`);
    }
    for (const required of (schema.required as string[] | undefined) ?? []) {
      expect(Object.hasOwn(schema.properties as object, required)).toBe(true);
    }
  }
  if (schema.type === 'array') checkSchema(schema.items as Record<string, unknown>, `${path}[]`);
  if (schema.enum) expect((schema.enum as unknown[]).length).toBeGreaterThan(0);
  if (schema.format) expect(['date', 'email']).toContain(schema.format);
}

function collectDefinitions() {
  const defs: Array<Record<string, any>> = [];
  registerActions({ register: (definition) => defs.push(definition as Record<string, any>) });
  return defs;
}

describe('agent site actions', () => {
  it('registers seven read/write actions, none irreversible', () => {
    const defs = collectDefinitions();
    expect(defs.map((d) => d.name)).toEqual([
      'get_jeonse_state',
      'assess_contract',
      'build_action_plan',
      'load_scenario',
      'update_checklist',
      'get_report',
      'reset_checklist',
    ]);
    for (const def of defs) {
      expect(['read', 'write']).toContain(def.effect);
      expect(typeof def.description).toBe('string');
      expect(def.description.length).toBeGreaterThan(40);
      checkSchema(def.inputSchema, def.name);
    }
    expect(defs.find((d) => d.name === 'load_scenario')!.inputSchema.required).toEqual(['scenario']);
  });

  it('load_scenario saves a scenario and returns the assessment and top actions', () => {
    const result = JeonseSiteActions.loadScenario({ scenario: 'exemption_crisis' });
    if (!result.ok) throw new Error(result.reason);
    expect(result.scenario).toBe('exemption_crisis');
    expect(result.assessment.grade).toBe('critical');
    expect(result.topActions[0].title).toContain('Do not move out');
    const saved = JSON.parse(storage.getItem(STATE_KEY)!);
    expect(saved.scenarioId).toBe('exemption_crisis');
    expect(saved.inputs.exemptionNotice).toBe('yes');
    expect(result.state.inputs.exemptionNotice).toBe('yes');

    expect(JeonseSiteActions.loadScenario({ scenario: 'unknown' })).toEqual({
      ok: false,
      reason: 'Unknown scenario. Use safe, corporation_change or exemption_crisis.',
    });
  });

  it('update_checklist merges fields and re-assesses', () => {
    JeonseSiteActions.loadScenario({ scenario: 'exemption_crisis' });
    let result = JeonseSiteActions.updateChecklist({ fields: { reRegistered: 'yes', leaseholdOrder: 'yes' } });
    expect(result.ok).toBe(true);
    expect(result.updatedFields).toEqual(['reRegistered', 'leaseholdOrder']);
    expect(result.assessment.metrics.hasOpposability).toBe(true);
    expect(result.assessment.topFindings.some((f: { id: string }) => f.id === 'resident_moved_out')).toBe(false);

    result = JeonseSiteActions.updateChecklist({ fields: { guaranteeApproved: 'yes' } });
    expect(result.assessment.grade).toBe('recovered');
    expect(result.topActions[0].title).toContain('Close out after approval');
  });

  it('assess_contract runs a hypothetical without touching the saved state', () => {
    JeonseSiteActions.loadScenario({ scenario: 'safe' });
    const safe = JeonseSiteActions.assessContract({ scenario: 'safe' });
    expect(safe.source).toBe('scenario:safe');
    expect(safe.assessment.grade).toBe('safe');

    const hypothetic = JeonseSiteActions.assessContract({
      inputs: { deposit: 300_000_000, marketValue: 250_000_000, seniorDebt: 50_000_000 },
    });
    expect(hypothetic.source).toBe('current+overrides');
    expect(hypothetic.assessment.grade).not.toBe('safe');
    expect(hypothetic.assessment.topFindings.some((f: { id: string }) => f.id === 'jeonse_ratio')).toBe(true);

    const saved = JSON.parse(storage.getItem(STATE_KEY)!);
    expect(saved.inputs.deposit).toBe(200_000_000);
  });

  it('build_action_plan returns actions, documents and the recovery timeline', () => {
    JeonseSiteActions.loadScenario({ scenario: 'corporation_change' });
    const plan = JeonseSiteActions.buildPlan({});
    expect(plan.source).toBe('current');
    expect(plan.actions[0].title).toContain('Transfer the guarantee');
    expect(plan.documents.map((d: { id: string }) => d.id)).toContain('corporate_register');
    expect(plan.recovery).toBeNull();

    const crisis = JeonseSiteActions.buildPlan({ scenario: 'exemption_crisis' });
    expect(crisis.recovery!.day).toBe(5);
    expect(crisis.recovery!.referenceDays).toBe(240);
    expect(crisis.actions[1].title).toContain('Re-register');
  });

  it('get_jeonse_state returns the checklist, assessment and scenarios', () => {
    JeonseSiteActions.loadScenario({ scenario: 'corporation_change' });
    const state = JeonseSiteActions.getState();
    expect(state.state.scenarioId).toBe('corporation_change');
    expect(state.assessment.grade).toBe('caution');
    expect(state.scenarios).toHaveLength(3);
    expect(state.availableActions).toContain('website_assess_contract');
    expect(state.topActions[0].title).toContain('Transfer the guarantee');
  });

  it('get_report returns Markdown, JSON and Korean reports', () => {
    JeonseSiteActions.loadScenario({ scenario: 'exemption_crisis' });
    const md = JeonseSiteActions.getReport({ format: 'markdown' });
    expect(md.format).toBe('markdown');
    expect(md.filename).toMatch(/\.md$/);
    expect(md.content).toContain('# Jeonse Guard — Jeonse safety report');

    const json = JeonseSiteActions.getReport({ format: 'json', lang: 'ko' });
    expect(json.filename).toMatch(/\.json$/);
    const parsed = JSON.parse(json.content);
    expect(parsed.language).toBe('ko');
    expect(parsed.summary.grade).toBe('critical');
  });

  it('reset_checklist clears the saved answers', () => {
    JeonseSiteActions.loadScenario({ scenario: 'exemption_crisis' });
    const result = JeonseSiteActions.resetChecklist();
    expect(result.ok).toBe(true);
    expect(result.state.inputs.exemptionNotice).toBe('no');
    expect(JSON.parse(storage.getItem(STATE_KEY)!).inputs.deposit).toBe(0);
  });

  it('every tool result stays under the runtime 64 KB action limit', () => {
    JeonseSiteActions.loadScenario({ scenario: 'exemption_crisis' });
    const results = [
      JeonseSiteActions.getState(),
      JeonseSiteActions.assessContract({}),
      JeonseSiteActions.buildPlan({}),
      JeonseSiteActions.getReport({ format: 'json' }),
      JeonseSiteActions.getReport({ format: 'markdown' }),
      JeonseSiteActions.updateChecklist({ fields: { fixedDate: 'yes' } }),
    ];
    for (const result of results) {
      expect(JSON.stringify(result).length).toBeLessThan(65536);
    }
  });
});
