import { describe, expect, it } from 'vitest';
import { assess, buildActionPlan } from '../src/core/engine';
import { buildScenarios } from '../src/core/scenarios';
import { buildReport, buildSummaryText } from '../src/core/report';
import { t } from '../src/core/i18n';
import type { Lang } from '../src/core/types';

const NOW = new Date('2026-12-25T12:00:00Z');

function reportFor(id: 'safe' | 'corporation_change' | 'exemption_crisis', lang: Lang) {
  const input = buildScenarios(NOW).find((s) => s.id === id)!.input;
  const assessment = assess(input, { now: NOW });
  const plan = buildActionPlan(input, assessment, NOW);
  return { input, assessment, plan, report: buildReport(input, assessment, plan, { lang, now: NOW }) };
}

describe('report export', () => {
  it('produces parseable JSON with the assessment, plan and no personal data', () => {
    const { report } = reportFor('exemption_crisis', 'en');
    const json = JSON.parse(report.json);
    expect(json.app).toBe('Jeonse Guard');
    expect(json.language).toBe('en');
    expect(json.summary.score).toBe(100);
    expect(json.summary.grade).toBe('critical');
    expect(json.assessment.findings.some((f: { id: string }) => f.id === 'exemption_notice')).toBe(true);
    expect(json.actionPlan[0].title).toContain('Do not move out');
    expect(json.documents.length).toBeGreaterThan(3);
    expect(json.recovery.day).toBe(5);
    expect(json.recovery.referenceDays).toBe(240);
    expect(json.inputs.deposit).toBe(100_000_000);
    expect(report.json).not.toContain('undefined');
    // No fields for personal identifiers exist in the report.
    for (const key of Object.keys(json.inputs)) {
      expect(key).not.toMatch(/name|phone|address|account|email/i);
    }
    expect(report.filenameBase).toMatch(/^jeonse-guard-report-\d{8}-\d{4}$/);
  });

  it('renders Markdown with findings, plan, documents and the recovery timeline', () => {
    const { report } = reportFor('exemption_crisis', 'en');
    const md = report.markdown;
    expect(md).toContain('# Jeonse Guard — Jeonse safety report');
    expect(md).toContain('## Inspection result');
    expect(md).toContain('**Critical**');
    expect(md).toContain('## Action plan');
    expect(md).toContain('1. **[Do now] Do not move out');
    expect(md).toContain('## Documents checklist');
    expect(md).toContain('- [ ] **Registry extract');
    expect(md).toContain('## Recovery timeline — the D+240 path');
    expect(md).toContain('D+5');
    expect(md).not.toContain('undefined');
    expect(md).not.toMatch(/\{[a-z]+\}/i);
  });

  it('renders a Korean report and Korean summary', () => {
    const { input, assessment, plan, report } = reportFor('corporation_change', 'ko');
    expect(report.markdown).toContain('# Jeonse Guard — 전세 안전 점검 리포트');
    expect(report.markdown).toContain('## 점검 결과');
    expect(report.markdown).toContain('## 액션 플랜');
    expect(report.markdown).not.toMatch(/\{[a-z]+\}/i);
    const summary = buildSummaryText(input, assessment, plan, 'ko', NOW);
    expect(summary).toContain('위험 점수');
    expect(summary).toContain('먼저 할 일');
    const parsed = JSON.parse(report.json);
    expect(parsed.language).toBe('ko');
    expect(parsed.summary.grade).toBe('caution');
  });

  it('every i18n key resolves in both languages for all scenarios', () => {
    for (const id of ['safe', 'corporation_change', 'exemption_crisis'] as const) {
      for (const lang of ['en', 'ko'] as Lang[]) {
        const { assessment, plan, report } = reportFor(id, lang);
        expect(report.markdown).not.toContain('undefined');
        for (const f of assessment.findings) {
          for (const key of [f.titleKey, f.whyKey, ...f.evidence.map((e) => e.key)]) {
            expect(t(lang, key, f.evidence[0]?.vars)).not.toBe(key);
            expect(t(lang, key, f.evidence[0]?.vars)).not.toMatch(/\{[a-z]+\}/i);
          }
        }
        for (const item of plan.items) {
          expect(t(lang, item.titleKey)).not.toBe(item.titleKey);
          expect(t(lang, item.detailKey)).not.toBe(item.detailKey);
        }
        for (const doc of plan.documents) {
          expect(t(lang, doc.labelKey)).not.toBe(doc.labelKey);
          expect(t(lang, doc.whyKey)).not.toBe(doc.whyKey);
          expect(t(lang, doc.whereKey)).not.toBe(doc.whereKey);
        }
        for (const m of plan.recovery?.milestones ?? []) {
          expect(t(lang, m.labelKey)).not.toBe(m.labelKey);
          expect(t(lang, m.hintKey)).not.toBe(m.hintKey);
        }
      }
    }
  });
});
