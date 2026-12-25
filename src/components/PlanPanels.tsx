/**
 * Action plan, documents checklist, recovery timeline and export controls.
 */
import type { ActionPlan, AssessmentInput, DocumentItem, Lang, RecoveryTimeline } from '../core/types';
import { t } from '../core/i18n';

interface PlanProps {
  plan: ActionPlan;
  lang: Lang;
  checkedActions: string[];
  onToggleAction: (id: string) => void;
}

export function ActionPlanPanel({ plan, lang, checkedActions, onToggleAction }: PlanProps) {
  const tr = (key: string, vars?: Record<string, string | number>) => t(lang, key, vars);
  const done = plan.items.filter((i) => checkedActions.includes(i.id)).length;

  return (
    <section className="card plan-card" id="plan" aria-labelledby="plan-title">
      <div className="section-head">
        <div>
          <h2 id="plan-title">{tr('plan.title')}</h2>
          <p>{tr('plan.subtitle')}</p>
        </div>
        <span className="count-pill">{tr('plan.checkedOf', { done, total: plan.items.length })}</span>
      </div>

      <ol className="actions">
        {plan.items.map((item) => {
          const checked = checkedActions.includes(item.id);
          return (
            <li key={item.id} className={`action-item${checked ? ' is-done' : ''}`}>
              <div className="action-top">
                <span className="action-no">{item.priority}</span>
                <div className="action-body">
                  <div className="action-title-row">
                    <h3>{tr(item.titleKey)}</h3>
                    <span className={`urgency-chip urgency-${item.urgency}`}>{tr(`urgency.${item.urgency}`)}</span>
                  </div>
                  <p className="action-detail">{tr(item.detailKey)}</p>
                  {item.link ? (
                    <a className="action-link" href={item.link.url} target="_blank" rel="noreferrer noopener">
                      {tr(item.link.labelKey)} ↗
                    </a>
                  ) : null}
                </div>
                <label className="check-label">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleAction(item.id)}
                    aria-label={`${tr('plan.stepDone')}: ${tr(item.titleKey)}`}
                  />
                  <span>{tr('plan.stepDone')}</span>
                </label>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

interface DocsProps {
  documents: DocumentItem[];
  lang: Lang;
  checkedDocs: string[];
  onToggleDoc: (id: string) => void;
}

export function DocumentsPanel({ documents, lang, checkedDocs, onToggleDoc }: DocsProps) {
  const tr = (key: string, vars?: Record<string, string | number>) => t(lang, key, vars);
  const done = documents.filter((d) => checkedDocs.includes(d.id)).length;

  return (
    <section className="card docs-card" id="documents" aria-labelledby="docs-title">
      <div className="section-head">
        <div>
          <h2 id="docs-title">{tr('plan.documents')}</h2>
          <p>{tr('plan.documentsSubtitle')}</p>
        </div>
        <span className="count-pill">{tr('plan.checkedOf', { done, total: documents.length })}</span>
      </div>

      <ul className="docs-list">
        {documents.map((doc) => {
          const checked = checkedDocs.includes(doc.id);
          return (
            <li key={doc.id} className={`doc-item${checked ? ' is-done' : ''}`}>
              <label className="doc-check">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleDoc(doc.id)}
                  aria-label={tr(doc.labelKey)}
                />
                <span className="doc-main">
                  <span className="doc-label">{tr(doc.labelKey)}</span>
                  <span className="doc-why">{tr(doc.whyKey)}</span>
                </span>
              </label>
              <span className="doc-where">{tr(doc.whereKey)}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

interface RecoveryProps {
  recovery: RecoveryTimeline;
  lang: Lang;
  input: AssessmentInput;
  onChange: (patch: Partial<AssessmentInput>) => void;
}

const MILESTONE_FIELD: Record<string, keyof AssessmentInput | null> = {
  notice: null,
  re_registered: 'reRegistered',
  leasehold_order: 'leaseholdOrder',
  guarantee_reapplied: 'guaranteeReapplied',
  guarantee_approved: 'guaranteeApproved',
};

export function RecoveryTimelinePanel({ recovery, lang, input, onChange }: RecoveryProps) {
  const tr = (key: string, vars?: Record<string, string | number>) => t(lang, key, vars);
  const doneCount = recovery.milestones.filter((m) => m.done).length;
  const pct = Math.round((doneCount / recovery.milestones.length) * 100);

  return (
    <section className="card recovery-card" id="recovery" aria-labelledby="recovery-title">
      <div className="section-head">
        <div>
          <h2 id="recovery-title">{tr('recovery.title')}</h2>
          <p>{tr('recovery.subtitle')}</p>
        </div>
        <span className="day-pill">
          {recovery.day !== null ? tr('recovery.day', { day: recovery.day }) : tr('recovery.dayUnknown')}
        </span>
      </div>

      <div className="recovery-bar" aria-hidden="true">
        <span style={{ width: `${pct}%` }} />
      </div>
      <p className="recovery-reference">{tr('recovery.reference')}</p>

      <ol className="recovery-list">
        {recovery.milestones.map((m) => {
          const field = MILESTONE_FIELD[m.id];
          const checked = field ? input[field] === 'yes' : true;
          return (
            <li key={m.id} className={`recovery-item${checked ? ' is-done' : ''}`}>
              <span className="recovery-dot" aria-hidden="true">
                {checked ? '✓' : ''}
              </span>
              <div className="recovery-body">
                <div className="recovery-title-row">
                  <strong>{tr(m.labelKey)}</strong>
                  {m.referenceDay !== null ? (
                    <span className="recovery-day">{tr('recovery.daysShort', { n: m.referenceDay })}</span>
                  ) : null}
                </div>
                <p>{tr(m.hintKey)}</p>
              </div>
              {field ? (
                <label className="check-label">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => onChange({ [field]: e.target.checked ? 'yes' : 'no' } as Partial<AssessmentInput>)}
                    aria-label={tr(m.labelKey)}
                  />
                  <span>{tr('plan.stepDone')}</span>
                </label>
              ) : null}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

interface ExportProps {
  lang: Lang;
  onJson: () => void;
  onMarkdown: () => void;
  onCopy: () => void;
  message: string | null;
}

export function ExportPanel({ lang, onJson, onMarkdown, onCopy, message }: ExportProps) {
  const tr = (key: string) => t(lang, key);
  return (
    <section className="card export-card" id="export" aria-labelledby="export-title">
      <h2 id="export-title">{tr('export.title')}</h2>
      <p>{tr('export.subtitle')}</p>
      <div className="export-buttons">
        <button type="button" className="btn btn-primary" onClick={onJson}>
          {tr('export.json')}
        </button>
        <button type="button" className="btn btn-primary" onClick={onMarkdown}>
          {tr('export.markdown')}
        </button>
        <button type="button" className="btn btn-ghost" onClick={onCopy}>
          {tr('export.copy')}
        </button>
      </div>
      {message ? (
        <p className="export-message" role="status">
          {message}
        </p>
      ) : null}
    </section>
  );
}
