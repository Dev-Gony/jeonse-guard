import { describe, expect, it } from 'vitest';
import { assess, buildActionPlan, derive, localNarrative, RULES_VERSION } from '../src/core/engine';
import { buildScenarios, emptyInput } from '../src/core/scenarios';
import { t } from '../src/core/i18n';
import type { AssessmentInput } from '../src/core/types';

const NOW = new Date('2026-12-25T12:00:00Z');

function scenario(id: 'safe' | 'corporation_change' | 'exemption_crisis'): AssessmentInput {
  const found = buildScenarios(NOW).find((s) => s.id === id);
  if (!found) throw new Error(`scenario ${id} missing`);
  return { ...found.input };
}

function finding(assessment: ReturnType<typeof assess>, id: string) {
  return assessment.findings.find((f) => f.id === id);
}

describe('deterministic engine', () => {
  it('gives the clean-lease scenario a low score with passing protections', () => {
    const assessment = assess(scenario('safe'), { now: NOW });
    expect(assessment.grade).toBe('safe');
    expect(assessment.score).toBe(0);
    expect(assessment.recovered).toBe(false);
    expect(finding(assessment, 'protections_ok')?.status).toBe('pass');
    expect(finding(assessment, 'registry_clean')?.status).toBe('pass');
    expect(finding(assessment, 'guarantee_ok')?.status).toBe('pass');
    expect(finding(assessment, 'ratio_ok')?.status).toBe('pass');
    expect(assessment.metrics.jeonseRatio).toBe(62.5);
    expect(assessment.metrics.hasOpposability).toBe(true);
    expect(assessment.metrics.hasPriorityRight).toBe(true);
    expect(assessment.counts.critical).toBe(0);
    expect(assessment.counts.high).toBe(0);
  });

  it('flags the landlord-change scenario as caution and puts guarantee transfer first', () => {
    const input = scenario('corporation_change');
    const assessment = assess(input, { now: NOW });
    expect(assessment.grade).toBe('caution');
    expect(assessment.score).toBeGreaterThanOrEqual(15);
    expect(assessment.score).toBeLessThan(45);

    const changed = finding(assessment, 'landlord_changed');
    expect(changed?.status).toBe('high');
    expect(changed?.penalty).toBe(18);

    const plan = buildActionPlan(input, assessment, NOW);
    expect(plan.items.slice(0, 3).map((i) => i.id)).toEqual([
      'guarantee_transfer',
      'get_new_contract',
      'registry_recheck',
    ]);
    expect(plan.documents.map((d) => d.id)).toContain('new_contract');
    expect(plan.documents.map((d) => d.id)).toContain('corporate_register');
  });

  it('marks the exemption crisis scenario as critical with the D+240 playbook first', () => {
    const input = scenario('exemption_crisis');
    const assessment = assess(input, { now: NOW });
    expect(assessment.grade).toBe('critical');
    expect(assessment.score).toBe(100);
    expect(assessment.metrics.daysSinceNotice).toBe(5);
    expect(assessment.metrics.daysToLeaseEnd).toBe(-40);
    expect(assessment.metrics.hasOpposability).toBe(false);
    expect(assessment.metrics.hasPriorityRight).toBe(false);

    expect(finding(assessment, 'exemption_notice')?.status).toBe('critical');
    expect(finding(assessment, 'exemption_notice')?.penalty).toBe(50);
    expect(finding(assessment, 'resident_moved_out')?.status).toBe('critical');
    expect(finding(assessment, 'no_fixed_date')?.penalty).toBe(14);
    expect(finding(assessment, 'guarantee_invalid')?.status).toBe('high');
    expect(finding(assessment, 'lease_ending')?.status).toBe('high');
    expect(finding(assessment, 'landlord_unresponsive')?.status).toBe('medium');

    const plan = buildActionPlan(input, assessment, NOW);
    expect(plan.items.slice(0, 3).map((i) => i.id)).toEqual(['keep_residence', 're_register', 'leasehold_order']);
    expect(plan.recovery).not.toBeNull();
    expect(plan.recovery?.day).toBe(5);
    expect(plan.recovery?.milestones.map((m) => [m.id, m.done])).toEqual([
      ['notice', true],
      ['re_registered', false],
      ['leasehold_order', false],
      ['guarantee_reapplied', false],
      ['guarantee_approved', false],
    ]);
  });

  it('walks the recovery path to a recovered state', () => {
    const input = scenario('exemption_crisis');
    input.reRegistered = 'yes';
    input.leaseholdOrder = 'yes';
    input.guaranteeReapplied = 'yes';

    let assessment = assess(input, { now: NOW });
    expect(assessment.grade).toBe('critical'); // not paid yet
    expect(finding(assessment, 'resident_moved_out')).toBeUndefined();
    expect(finding(assessment, 'no_fixed_date')).toBeUndefined();
    expect(assessment.metrics.hasOpposability).toBe(true);
    expect(assessment.metrics.hasPriorityRight).toBe(true);
    expect(finding(assessment, 'leasehold_order')?.status).toBe('pass');
    expect(finding(assessment, 're_registered')?.status).toBe('pass');

    input.guaranteeApproved = 'yes';
    assessment = assess(input, { now: NOW });
    expect(assessment.grade).toBe('recovered');
    expect(assessment.recovered).toBe(true);
    expect(assessment.score).toBeLessThanOrEqual(30);
    expect(finding(assessment, 'deposit_returned')?.status).toBe('pass');
    expect(finding(assessment, 'exemption_notice')?.status).toBe('pass');

    const plan = buildActionPlan(input, assessment, NOW);
    expect(plan.items[0].id).toBe('finalize_after_approval');
    expect(plan.recovery?.milestones.every((m) => m.done)).toBe(true);
  });

  it('scores the empty before-signing form as caution and names the missing clauses', () => {
    const input = emptyInput();
    const assessment = assess(input, { now: NOW });
    expect(assessment.grade).toBe('caution');
    const clauses = finding(assessment, 'special_clauses');
    expect(clauses?.penalty).toBe(12);
    expect(clauses?.status).toBe('medium');
    expect(finding(assessment, 'loan_precheck')?.penalty).toBe(6);
    expect(finding(assessment, 'registry_unknown')?.penalty).toBe(5);

    const plan = buildActionPlan(input, assessment, NOW);
    expect(plan.items.map((i) => i.id)).toContain('special_clauses');
    expect(plan.items.map((i) => i.id)).toContain('registry_recheck');
  });

  it('words “not sure” answers as unconfirmed, never as a confirmed violation', () => {
    const input: AssessmentInput = {
      ...emptyInput(),
      stage: 'moved_in',
      landlordChanged: 'unknown',
      moveInReported: 'unknown',
      fixedDate: 'unknown',
      ownerMatchesContract: 'unknown',
      taxDelinquent: 'unknown',
    };
    const assessment = assess(input, { now: NOW });
    const unknown = (id: string) => assessment.findings.find((f) => f.id === id && f.status !== 'pass');
    expect(unknown('owner_mismatch')?.titleKey).toBe('rule.owner_mismatch.unknownTitle');
    expect(unknown('tax_delinquent')?.titleKey).toBe('rule.tax_delinquent.unknownTitle');
    expect(unknown('no_move_in_report')?.titleKey).toBe('rule.no_move_in_report.unknownTitle');
    expect(unknown('no_fixed_date')?.titleKey).toBe('rule.no_fixed_date.unknownTitle');
    expect(unknown('landlord_changed')?.titleKey).toBe('rule.landlord_changed.unknownTitle');
    for (const lang of ['en', 'ko'] as const) {
      for (const f of assessment.findings) {
        const title = t(lang, f.titleKey, f.evidence[0]?.vars);
        // no raw template placeholder ({change}) may reach the screen
        expect(title).not.toMatch(/\{[a-z]+\}/i);
        if (f.status === 'unknown') expect(title).not.toBe(f.titleKey);
      }
      expect(t(lang, 'rule.owner_mismatch.unknownTitle')).not.toBe('rule.owner_mismatch.unknownTitle');
    }
  });

  it('flags a gap-lease ratio above 100% as critical', () => {
    const input = scenario('safe');
    input.marketValue = 190_000_000; // deposit 200M exceeds market value
    const assessment = assess(input, { now: NOW });
    const ratio = finding(assessment, 'jeonse_ratio');
    expect(ratio?.status).toBe('critical');
    expect(ratio?.penalty).toBe(30);
    expect(ratio?.whyKey).toBe('rule.jeonse_ratio.whyCritical');
    expect(assessment.grade).not.toBe('safe');
  });

  it('uses the senior-debt comparison when the market value is not known', () => {
    const input = scenario('safe');
    input.marketValue = 0;
    input.seniorDebt = 120_000_000;
    const assessment = assess(input, { now: NOW });
    const debt = finding(assessment, 'senior_debt');
    expect(debt?.status).toBe('medium');
    expect(debt?.penalty).toBe(10);
    expect(assessment.metrics.jeonseRatio).toBeNull();

    input.seniorDebt = 250_000_000;
    const high = assess(input, { now: NOW });
    expect(finding(high, 'senior_debt')?.status).toBe('high');
    expect(finding(high, 'senior_debt')?.penalty).toBe(20);
  });

  it('treats a leasehold registration order as keeping both protections alive', () => {
    const input = scenario('exemption_crisis');
    input.leaseholdOrder = 'yes';
    const assessment = assess(input, { now: NOW });
    expect(assessment.metrics.hasOpposability).toBe(true);
    expect(assessment.metrics.hasPriorityRight).toBe(true);
    expect(finding(assessment, 'resident_moved_out')).toBeUndefined();
    expect(finding(assessment, 'no_fixed_date')).toBeUndefined();
  });

  it('penalises a stale registry and a seizure', () => {
    const input = scenario('safe');
    input.registryFresh = 'no';
    input.seizureOrAuction = 'yes';
    const assessment = assess(input, { now: NOW });
    expect(finding(assessment, 'registry_stale')?.penalty).toBe(10);
    expect(finding(assessment, 'seizure_or_auction')?.penalty).toBe(35);
    expect(assessment.grade).toBe('high');
    const plan = buildActionPlan(input, assessment, NOW);
    expect(plan.items.map((i) => i.id)).toContain('legal_aid');
    expect(plan.items.map((i) => i.id)).toContain('daily_registry_watch');
  });

  it('caps the score at 100 and never mutates its input', () => {
    const input = scenario('exemption_crisis');
    const snapshot = JSON.stringify(input);
    const assessment = assess(input, { now: NOW });
    expect(assessment.score).toBe(100);
    expect(JSON.stringify(input)).toBe(snapshot);
    expect(assessment.rulesVersion).toBe(RULES_VERSION);
    expect(assessment.generatedAt).toBe(NOW.toISOString());
    expect(JSON.stringify(assess(input, { now: NOW }))).toBe(JSON.stringify(assessment));
  });

  it('derives opposability only from effective residence or a leasehold order', () => {
    const input = scenario('safe');
    input.residentAtProperty = 'no';
    let d = derive(input, NOW);
    expect(d.hasOpposability).toBe(false);
    expect(d.hasPriorityRight).toBe(false);

    input.leaseholdOrder = 'yes';
    d = derive(input, NOW);
    expect(d.hasOpposability).toBe(true);
    expect(d.hasPriorityRight).toBe(true);
  });

  it('builds a plain-language local narrative in both languages', () => {
    const input = scenario('exemption_crisis');
    const assessment = assess(input, { now: NOW });
    const plan = buildActionPlan(input, assessment, NOW);
    const en = localNarrative(input, assessment, plan, 'en', NOW);
    const ko = localNarrative(input, assessment, plan, 'ko', NOW);
    expect(en).toContain('Risk level');
    expect(en).toContain('Do first');
    expect(en).toContain('not legal advice');
    expect(ko).toContain('위험 수준');
    expect(ko).toContain('먼저 할 일');
    expect(en).not.toMatch(/\{[a-z]/i);
    expect(ko).not.toMatch(/\{[a-z]/i);
    expect(t('en', 'grade.critical')).toBe('Critical');
  });
});
