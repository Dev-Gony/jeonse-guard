import { describe, expect, it } from 'vitest';
import { buildScenarios, emptyInput, isoDaysFrom, REFERENCE_CASE } from '../src/core/scenarios';

const NOW = new Date('2026-12-25T12:00:00Z');

describe('sample scenarios', () => {
  it('provides exactly three scenarios with unique ids', () => {
    const scenarios = buildScenarios(NOW);
    expect(scenarios.map((s) => s.id)).toEqual(['safe', 'corporation_change', 'exemption_crisis']);
    expect(new Set(scenarios.map((s) => s.nameKey)).size).toBe(3);
    expect(new Set(scenarios.map((s) => s.descKey)).size).toBe(3);
  });

  it('builds dates relative to now', () => {
    const scenarios = buildScenarios(NOW);
    const safe = scenarios[0].input;
    const corp = scenarios[1].input;
    const crisis = scenarios[2].input;
    expect(safe.leaseEndDate).toBe(isoDaysFrom(NOW, 280));
    expect(corp.leaseEndDate).toBe(isoDaysFrom(NOW, 75));
    expect(crisis.leaseEndDate).toBe(isoDaysFrom(NOW, -40));
    expect(crisis.noticeDate).toBe(isoDaysFrom(NOW, -5));
    expect(isoDaysFrom(NOW, 0)).toBe('2026-12-25');
  });

  it('contains no personal identifier fields', () => {
    const forbidden = /name|phone|address|account|email|birth|resident number/i;
    for (const scenario of buildScenarios(NOW)) {
      for (const key of Object.keys(scenario.input)) {
        expect(key).not.toMatch(forbidden);
      }
      const text = JSON.stringify(scenario.input);
      expect(text).not.toMatch(/@|\b010-|로 \d+|\d{4}동/);
    }
  });

  it('starts from a valid empty input with no exemption notice', () => {
    const input = emptyInput();
    expect(input.stage).toBe('before_signing');
    expect(input.deposit).toBe(0);
    expect(input.exemptionNotice).toBe('no');
    expect(input.leaseEndDate).toBe('');
  });

  it('keeps the reference case figures from the real recovery story', () => {
    expect(REFERENCE_CASE.totalDays).toBe(240);
    expect(REFERENCE_CASE.totalInterestKrw).toBe(3_340_800);
  });
});
