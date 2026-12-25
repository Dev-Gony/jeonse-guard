/**
 * The sticky result panel: score gauge, grade, key metrics, top actions, score
 * breakdown and the findings with their evidence and legal reason.
 */
import type { ActionPlan, Assessment, Lang, VarValue } from '../core/types';
import { t } from '../core/i18n';
import { renderEvidence } from '../core/report';

interface Props {
  assessment: Assessment;
  plan: ActionPlan;
  lang: Lang;
  updatedAt: string | null;
}

const GRADE_COLOR: Record<string, string> = {
  safe: '#0e9f6e',
  caution: '#d97706',
  high: '#ea580c',
  critical: '#b91c1c',
  recovered: '#0d9488',
};

export function ScoreGauge({ score, grade, lang }: { score: number; grade: string; lang: Lang }) {
  const arcLength = Math.PI * 80;
  const filled = (Math.max(0, Math.min(100, score)) / 100) * arcLength;
  const color = GRADE_COLOR[grade] ?? '#0f3d5c';
  return (
    <div className="gauge" role="img" aria-label={`${t(lang, 'results.score')}: ${score}/100 (${t(lang, `grade.${grade}`)})`}>
      <svg viewBox="0 0 200 118" className="gauge-svg" aria-hidden="true">
        <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="#e3e9f0" strokeWidth="16" strokeLinecap="round" />
        <path
          d="M 20 100 A 80 80 0 0 1 180 100"
          fill="none"
          stroke={color}
          strokeWidth="16"
          strokeLinecap="round"
          strokeDasharray={`${filled} ${arcLength}`}
          className="gauge-arc"
        />
        <text x="100" y="86" textAnchor="middle" className="gauge-number">
          {score}
        </text>
        <text x="100" y="108" textAnchor="middle" className="gauge-sub">
          {t(lang, 'results.scoreOutOf')}
        </text>
      </svg>
      <span className={`grade-pill grade-${grade}`}>{t(lang, `grade.${grade}`)}</span>
    </div>
  );
}

function metricValue(value: string) {
  return <span className="metric-value">{value}</span>;
}

export function ResultPanel({ assessment, plan, lang, updatedAt }: Props) {
  const tr = (key: string, vars?: Record<string, VarValue>) => t(lang, key, vars);
  const m = assessment.metrics;

  const nonPass = assessment.findings
    .filter((f) => f.status !== 'pass')
    .sort((a, b) => b.penalty - a.penalty);
  const passed = assessment.findings.filter((f) => f.status === 'pass');
  const topActions = plan.items.slice(0, 3);
  const maxBreakdown = Math.max(1, ...assessment.breakdown.map((b) => b.penalty));

  const savings = updatedAt ? new Date(updatedAt) : null;
  const savedLabel = savings
    ? `${String(savings.getHours()).padStart(2, '0')}:${String(savings.getMinutes()).padStart(2, '0')}`
    : '';

  return (
    <div className="result-panel" id="result">
      <div className="card result-card" aria-live="polite">
        <div className="result-head">
          <h2>{tr('results.title')}</h2>
          <span className="local-badge">{tr('results.localSaved')}</span>
        </div>

        <ScoreGauge score={assessment.score} grade={assessment.grade} lang={lang} />
        <p className="result-headline">{tr(`headline.${assessment.grade}`)}</p>

        {assessment.recovered ? (
          <p className="recovered-banner">
            {m.daysSinceNotice !== null
              ? tr('results.recoveredBanner', { day: m.daysSinceNotice })
              : tr('results.recoveredBannerNoDay')}
          </p>
        ) : null}

        <dl className="metrics">
          <div className="metric">
            <dt>{tr('results.metric.jeonseRatio')}</dt>
            <dd>
              {m.jeonseRatio !== null
                ? metricValue(`${m.jeonseRatio}%`)
                : metricValue(tr('results.metric.jeonseRatioNa'))}
            </dd>
          </div>
          <div className="metric">
            <dt>{tr('results.metric.cap')}</dt>
            <dd>
              {m.withinGuaranteeCap === null
                ? metricValue('—')
                : metricValue(tr(m.withinGuaranteeCap ? 'results.metric.withinCap' : 'results.metric.overCap'))}
            </dd>
          </div>
          <div className="metric">
            <dt>{tr('results.metric.opposability')}</dt>
            <dd className={m.hasOpposability ? 'ok' : 'bad'}>
              {metricValue(tr(m.hasOpposability ? 'results.metric.yes' : 'results.metric.no'))}
            </dd>
          </div>
          <div className="metric">
            <dt>{tr('results.metric.priority')}</dt>
            <dd className={m.hasPriorityRight ? 'ok' : 'bad'}>
              {metricValue(tr(m.hasPriorityRight ? 'results.metric.yes' : 'results.metric.no'))}
            </dd>
          </div>
          {m.daysToLeaseEnd !== null ? (
            <div className="metric">
              <dt>{tr('results.metric.daysToLeaseEnd')}</dt>
              <dd>
                {metricValue(
                  m.daysToLeaseEnd >= 0
                    ? `${m.daysToLeaseEnd} ${tr('common.days')}`
                    : tr('results.metric.pastDue', { n: -m.daysToLeaseEnd }),
                )}
              </dd>
            </div>
          ) : null}
          {m.daysSinceNotice !== null ? (
            <div className="metric">
              <dt>{tr('results.metric.daysSinceNotice')}</dt>
              <dd>{metricValue(`D+${m.daysSinceNotice}`)}</dd>
            </div>
          ) : null}
        </dl>

        {topActions.length > 0 ? (
          <div className="top-actions">
            <h3>{tr('results.topActions')}</h3>
            <ol>
              {topActions.map((item, i) => (
                <li key={item.id}>
                  <a href="#plan" className="top-action-link">
                    <span className="top-action-no">{i + 1}</span>
                    <span className="top-action-title">{tr(item.titleKey)}</span>
                    <span className={`urgency-chip urgency-${item.urgency}`}>{tr(`urgency.${item.urgency}`)}</span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
        ) : null}

        {assessment.breakdown.length > 0 ? (
          <div className="breakdown">
            <h3>{tr('results.breakdown')}</h3>
            <ul>
              {assessment.breakdown.map((b) => (
                <li key={b.category}>
                  <span className="breakdown-label">{tr(`cat.${b.category}`)}</span>
                  <span className="breakdown-bar">
                    <span
                      className="breakdown-fill"
                      style={{ width: `${Math.round((b.penalty / maxBreakdown) * 100)}%` }}
                    />
                  </span>
                  <span className="breakdown-pts">−{b.penalty}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      <div className="card findings-card">
        <h2>{tr('results.findings', { n: nonPass.length + passed.length })}</h2>
        <ul className="findings">
          {nonPass.map((f) => (
            <li key={f.id} className={`finding finding-${f.status}`}>
              <div className="finding-head">
                <span className={`status-dot status-${f.status}`} aria-hidden="true" />
                <h4>{tr(f.titleKey, f.evidence[0]?.vars)}</h4>
                {f.penalty > 0 ? <span className="points">−{f.penalty}</span> : null}
              </div>
              <p className="finding-ev">{renderEvidence(lang, f.evidence).join(' · ')}</p>
              <p className="finding-why">{tr(f.whyKey)}</p>
            </li>
          ))}
        </ul>

        {passed.length > 0 ? (
          <details className="passed-details">
            <summary>{tr('results.showPassed', { n: passed.length })}</summary>
            <ul className="findings findings-pass">
              {passed.map((f) => (
                <li key={f.id} className="finding finding-pass">
                  <div className="finding-head">
                    <span className="status-dot status-pass" aria-hidden="true" />
                    <h4>{tr(f.titleKey, f.evidence[0]?.vars)}</h4>
                    <span className="pass-chip">{tr('results.finding.pass')}</span>
                  </div>
                  <p className="finding-ev">{renderEvidence(lang, f.evidence).join(' · ')}</p>
                  <p className="finding-why">{tr(f.whyKey)}</p>
                </li>
              ))}
            </ul>
          </details>
        ) : null}

        <p className="saved-line">
          {savedLabel ? tr('results.updatedAt', { when: savedLabel }) : tr('results.localSaved')}
        </p>
        <p className="disclaimer-line">
          <strong>{tr('results.disclaimerTitle')}</strong> — {tr('app.disclaimerShort')}
        </p>
      </div>
    </div>
  );
}
