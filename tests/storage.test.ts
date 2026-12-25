import { describe, expect, it } from 'vitest';
import {
  LANG_KEY,
  STATE_KEY,
  clearState,
  createState,
  loadLang,
  loadState,
  sanitizeInput,
  saveLang,
  saveState,
  stateFromScenario,
  type StorageLike,
} from '../src/core/storage';
import { emptyInput } from '../src/core/scenarios';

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

describe('local persistence', () => {
  it('saves and loads the checklist round-trip', () => {
    const storage = new MemoryStorage();
    const state = stateFromScenario('corporation_change');
    state.checkedActions = ['guarantee_transfer'];
    state.checkedDocs = ['registry'];
    const saved = saveState(state, storage);
    expect(saved.version).toBe(1);
    expect(saved.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);

    const loaded = loadState(storage);
    expect(loaded).not.toBeNull();
    expect(loaded!.scenarioId).toBe('corporation_change');
    expect(loaded!.inputs.landlordChanged).toBe('corporation');
    expect(loaded!.checkedActions).toEqual(['guarantee_transfer']);
    expect(loaded!.checkedDocs).toEqual(['registry']);
  });

  it('returns null for missing or broken data', () => {
    const storage = new MemoryStorage();
    expect(loadState(storage)).toBeNull();
    storage.setItem(STATE_KEY, '{not json');
    expect(loadState(storage)).toBeNull();
    storage.setItem(STATE_KEY, 'null');
    expect(loadState(storage)).toBeNull();
  });

  it('clears the saved state', () => {
    const storage = new MemoryStorage();
    saveState(createState(), storage);
    expect(storage.getItem(STATE_KEY)).not.toBeNull();
    clearState(storage);
    expect(storage.getItem(STATE_KEY)).toBeNull();
    expect(loadState(storage)).toBeNull();
  });

  it('stores the language preference', () => {
    const storage = new MemoryStorage();
    expect(loadLang(storage)).toBe('en');
    saveLang('ko', storage);
    expect(storage.getItem(LANG_KEY)).toBe('ko');
    expect(loadLang(storage)).toBe('ko');
  });

  it('sanitizes untrusted input from storage or the agent', () => {
    const base = {
      ...emptyInput(),
      deposit: 100_000_000,
      leaseEndDate: '2027-03-01',
    };
    const cleaned = sanitizeInput(
      {
        deposit: '250000000',
        marketValue: -5,
        stage: 'not-a-stage',
        landlordChanged: 'corporation',
        fixedDate: 'maybe',
        noticeDate: '12/25/2026',
        leaseEndDate: '2027-04-01',
        evil: 'drop me',
      },
      base,
    );
    expect(cleaned.deposit).toBe(250_000_000);
    expect(cleaned.marketValue).toBe(0);
    expect(cleaned.stage).toBe(base.stage); // invalid enum keeps base
    expect(cleaned.landlordChanged).toBe('corporation');
    expect(cleaned.fixedDate).toBe(base.fixedDate);
    expect(cleaned.noticeDate).toBe('');
    expect(cleaned.leaseEndDate).toBe('2027-04-01');
    expect((cleaned as unknown as Record<string, unknown>).evil).toBeUndefined();
  });

  it('drops unknown scenario ids and falls back to an empty input', () => {
    const storage = new MemoryStorage();
    storage.setItem(
      STATE_KEY,
      JSON.stringify({ version: 1, inputs: { deposit: 5 }, scenarioId: 'nope', checkedActions: [1, 'a'] }),
    );
    const loaded = loadState(storage)!;
    expect(loaded.scenarioId).toBeNull();
    expect(loaded.checkedActions).toEqual(['a']);
    expect(loaded.inputs.deposit).toBe(5);
    expect(loaded.inputs.stage).toBe('before_signing');
  });
});
