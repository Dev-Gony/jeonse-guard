/**
 * Jeonse Guard — JSON and Markdown report export.
 *
 * Both reports are generated from the same assessment and plan. The Markdown is meant
 * to be shown to a lawyer, the court or HUG; the JSON is machine-readable. No personal
 * identifiers exist in the inputs, so the report carries none.
 */
import type {
  ActionPlan,
  Assessment,
  AssessmentInput,
  Lang,
  ReportBundle,
  VarValue,
} from './types';
import { t } from './i18n';
import { localNarrative } from './engine';

function two(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export function stampFor(now: Date): string {
  return `${now.getFullYear()}${two(now.getMonth() + 1)}${two(now.getDate())}-${two(now.getHours())}${two(now.getMinutes())}`;
}

export function displayDate(now: Date, lang: Lang): string {
  const y = now.getFullYear();
  const m = two(now.getMonth() + 1);
  const d = two(now.getDate());
  const hh = two(now.getHours());
  const mm = two(now.getMinutes());
  return lang === 'ko' ? `${y}-${m}-${d} ${hh}:${mm}` : `${y}-${m}-${d} ${hh}:${mm}`;
}

export function renderEvidence(lang: Lang, parts: Array<{ key: string; vars?: Record<string, VarValue> }>): string[] {
  return parts.map((p) => t(lang, p.key, p.vars));
}

export interface ReportOptions {
  now?: Date;
  lang?: Lang;
}

export function buildReport(
  input: AssessmentInput,
  assessment: Assessment,
  plan: ActionPlan,
  options: ReportOptions = {},
): ReportBundle {
  const now = options.now ?? new Date();
  const lang = options.lang ?? 'en';
  const generatedAt = displayDate(now, lang);

  const findings = assessment.findings.map((f) => ({
    id: f.id,
    status: f.status,
    penalty: f.penalty,
    category: f.category,
    title: t(lang, f.titleKey, f.evidence[0]?.vars),
    why: t(lang, f.whyKey),
    evidence: renderEvidence(lang, f.evidence),
  }));

  const planItems = plan.items.map((item) => ({
    priority: item.priority,
    urgency: item.urgency,
    title: t(lang, item.titleKey),
    detail: t(lang, item.detailKey),
    documents: item.documentKeys.map((k) => t(lang, k)),
    ...(item.link ? { link: { label: t(lang, item.link.labelKey), url: item.link.url } } : {}),
  }));

  const documents = plan.documents.map((d) => ({
    id: d.id,
    label: t(lang, d.labelKey),
    why: t(lang, d.whyKey),
    where: t(lang, d.whereKey),
  }));

  const recovery = plan.recovery
    ? {
        noticeDate: plan.recovery.noticeDate,
        day: plan.recovery.day,
        referenceDays: plan.recovery.referenceDays,
        referenceInterestKrw: plan.recovery.referenceTotalInterestKrw,
        milestones: plan.recovery.milestones.map((m) => ({
          id: m.id,
          label: t(lang, m.labelKey),
          hint: t(lang, m.hintKey),
          done: m.done,
          referenceDay: m.referenceDay,
        })),
      }
    : null;

  const jsonObject = {
    app: 'Jeonse Guard',
    version: 1,
    generatedAt: now.toISOString(),
    language: lang,
    disclaimer: t(lang, 'export.disclaimer'),
    summary: {
      score: assessment.score,
      grade: assessment.grade,
      recovered: assessment.recovered,
      headline: t(lang, `headline.${assessment.grade}`),
      narrative: localNarrative(input, assessment, plan, lang, now),
    },
    inputs: input,
    assessment: {
      rulesVersion: assessment.rulesVersion,
      score: assessment.score,
      grade: assessment.grade,
      recovered: assessment.recovered,
      metrics: assessment.metrics,
      counts: assessment.counts,
      breakdown: assessment.breakdown.map((b) => ({
        category: b.category,
        label: t(lang, `cat.${b.category}`),
        penalty: b.penalty,
      })),
      findings,
    },
    actionPlan: planItems,
    documents,
    recovery,
  };

  const markdown = renderMarkdown({
    lang,
    generatedAt,
    input,
    assessment,
    plan,
    findings,
    planItems,
    documents,
    recovery,
  });

  return {
    json: JSON.stringify(jsonObject, null, 2),
    markdown,
    filenameBase: `jeonse-guard-report-${stampFor(now)}`,
  };
}

interface MarkdownArgs {
  lang: Lang;
  generatedAt: string;
  input: AssessmentInput;
  assessment: Assessment;
  plan: ActionPlan;
  findings: Array<{
    id: string;
    status: string;
    penalty: number;
    category: string;
    title: string;
    why: string;
    evidence: string[];
  }>;
  planItems: Array<{
    priority: number;
    urgency: string;
    title: string;
    detail: string;
    documents: string[];
    link?: { label: string; url: string };
  }>;
  documents: Array<{ id: string; label: string; why: string; where: string }>;
  recovery: {
    noticeDate: string | null;
    day: number | null;
    referenceDays: number;
    referenceInterestKrw: number;
    milestones: Array<{ id: string; label: string; hint: string; done: boolean; referenceDay: number | null }>;
  } | null;
}

function escapeCell(text: string): string {
  return text.replace(/\|/g, '\\|').replace(/\n/g, ' ');
}

function renderMarkdown(a: MarkdownArgs): string {
  const { lang, assessment } = a;
  const lines: string[] = [];

  lines.push(`# ${t(lang, 'export.reportTitle')}`);
  lines.push('');
  lines.push(`_${t(lang, 'export.generated', { when: a.generatedAt })}_`);
  lines.push('');
  lines.push(`> ${t(lang, 'export.disclaimer')}`);
  lines.push('');

  // Summary
  lines.push(`## ${t(lang, 'results.title')}`);
  lines.push('');
  lines.push(
    `- **${t(lang, 'results.score')}:** **${assessment.score}/100** — **${t(lang, `grade.${assessment.grade}`)}**`,
  );
  lines.push(`- ${t(lang, `headline.${assessment.grade}`)}`);
  if (assessment.metrics.jeonseRatio !== null) {
    lines.push(`- ${t(lang, 'results.metric.jeonseRatio')}: ${assessment.metrics.jeonseRatio}%`);
  }
  if (assessment.metrics.daysToLeaseEnd !== null) {
    const v = assessment.metrics.daysToLeaseEnd;
    lines.push(
      `- ${t(lang, 'results.metric.daysToLeaseEnd')}: ${
        v >= 0 ? `${v} ${lang === 'ko' ? '일' : 'days'}` : t(lang, 'results.metric.pastDue', { n: -v })
      }`,
    );
  }
  if (assessment.metrics.daysSinceNotice !== null) {
    lines.push(`- ${t(lang, 'results.metric.daysSinceNotice')}: D+${assessment.metrics.daysSinceNotice}`);
  }
  lines.push(`- ${t(lang, 'results.metric.opposability')}: ${t(lang, assessment.metrics.hasOpposability ? 'results.metric.yes' : 'results.metric.no')}`);
  lines.push(`- ${t(lang, 'results.metric.priority')}: ${t(lang, assessment.metrics.hasPriorityRight ? 'results.metric.yes' : 'results.metric.no')}`);
  lines.push('');

  // Breakdown
  if (assessment.breakdown.length > 0) {
    lines.push(`### ${t(lang, 'results.breakdown')}`);
    lines.push('');
    for (const b of assessment.breakdown) {
      lines.push(`- ${t(lang, `cat.${b.category}`)}: −${b.penalty}`);
    }
    lines.push('');
  }

  // Findings
  lines.push(`## ${t(lang, 'results.findings', { n: a.findings.length })}`);
  lines.push('');
  lines.push(`| ${t(lang, 'report.col.status')} | ${t(lang, 'report.col.finding')} | ${t(lang, 'report.col.evidence')} |`);
  lines.push('| --- | --- | --- |');
  for (const f of a.findings) {
    if (f.status === 'pass') continue;
    lines.push(`| ${f.status} | ${escapeCell(f.title)} | ${escapeCell(f.evidence.join(' '))} |`);
  }
  lines.push('');
  for (const f of a.findings) {
    if (f.status === 'pass') continue;
    lines.push(`### ${f.title}`);
    lines.push(`- **${t(lang, 'results.evidence')}:** ${f.evidence.join(' · ')}`);
    lines.push(`- **${t(lang, 'results.why')}:** ${f.why}`);
    lines.push('');
  }
  const passed = a.findings.filter((f) => f.status === 'pass');
  if (passed.length > 0) {
    lines.push(`### ${t(lang, 'results.finding.pass')}`);
    lines.push('');
    for (const f of passed) {
      lines.push(`- ✓ ${f.title} — ${f.evidence.join(' · ')}`);
    }
    lines.push('');
  }

  // Action plan
  lines.push(`## ${t(lang, 'plan.title')}`);
  lines.push('');
  for (const item of a.planItems) {
    lines.push(`${item.priority}. **[${t(lang, `urgency.${item.urgency}`)}] ${item.title}**`);
    lines.push(`   - ${item.detail}`);
    if (item.documents.length > 0) {
      lines.push(`   - ${t(lang, 'plan.documents')}: ${item.documents.join(', ')}`);
    }
    if (item.link) {
      lines.push(`   - ${item.link.label}: ${item.link.url}`);
    }
    lines.push('');
  }

  // Documents
  lines.push(`## ${t(lang, 'plan.documents')}`);
  lines.push('');
  for (const doc of a.documents) {
    lines.push(`- [ ] **${doc.label}** — ${doc.why} (${doc.where})`);
  }
  lines.push('');

  // Recovery timeline
  if (a.recovery) {
    lines.push(`## ${t(lang, 'recovery.title')}`);
    lines.push('');
    if (a.recovery.day !== null) {
      lines.push(`- ${t(lang, 'recovery.day', { day: a.recovery.day })}${a.recovery.noticeDate ? ` (${t(lang, 'recovery.noticeDate')}: ${a.recovery.noticeDate})` : ''}`);
    }
    lines.push(`- ${t(lang, 'recovery.reference')}`);
    lines.push('');
    for (const m of a.recovery.milestones) {
      const mark = m.done ? '[x]' : '[ ]';
      lines.push(`- ${mark} ${m.label}${m.referenceDay !== null ? ` (D+${m.referenceDay})` : ''} — ${m.hint}`);
    }
    lines.push('');
  }

  lines.push('---');
  lines.push(t(lang, 'export.disclaimer'));
  lines.push('');

  return lines.join('\n');
}

/** A compact plain-text summary for the clipboard ("Copy summary"). */
export function buildSummaryText(
  input: AssessmentInput,
  assessment: Assessment,
  plan: ActionPlan,
  lang: Lang,
  now: Date = new Date(),
): string {
  const lines: string[] = [];
  lines.push(`${t(lang, 'export.reportTitle')} — ${t(lang, 'export.generated', { when: displayDate(now, lang) })}`);
  lines.push(`${t(lang, 'results.score')}: ${assessment.score}/100 (${t(lang, `grade.${assessment.grade}`)})`);
  lines.push(t(lang, `headline.${assessment.grade}`));
  lines.push('');
  lines.push(`${t(lang, 'results.topActions')}:`);
  for (const item of plan.items.slice(0, 3)) {
    lines.push(`- [${t(lang, `urgency.${item.urgency}`)}] ${t(lang, item.titleKey)}`);
  }
  lines.push('');
  lines.push(localNarrative(input, assessment, plan, lang, now));
  return lines.join('\n');
}
