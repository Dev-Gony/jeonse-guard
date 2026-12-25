/**
 * Three one-click sample scenarios with a live preview of their grade.
 */
import type { Lang, ScenarioId } from '../core/types';
import { t } from '../core/i18n';
import { assess } from '../core/engine';
import { buildScenarios } from '../core/scenarios';

interface Props {
  lang: Lang;
  now: Date;
  activeScenario: ScenarioId | null;
  onLoad: (id: ScenarioId) => void;
  onReset: () => void;
}

export function ScenarioPicker({ lang, now, activeScenario, onLoad, onReset }: Props) {
  const scenarios = buildScenarios(now);
  return (
    <div className="scenario-picker" aria-label={t(lang, 'scenario.label')}>
      <div className="scenario-head">
        <span className="scenario-label">{t(lang, 'scenario.label')}</span>
        <button type="button" className="btn btn-link" onClick={onReset}>
          {t(lang, 'scenario.reset')}
        </button>
      </div>
      <div className="scenario-grid">
        {scenarios.map((scenario) => {
          const preview = assess(scenario.input, { now });
          const active = activeScenario === scenario.id;
          return (
            <button
              key={scenario.id}
              type="button"
              className={`scenario-card${active ? ' is-active' : ''}`}
              onClick={() => onLoad(scenario.id)}
              aria-pressed={active}
            >
              <span className="scenario-card-top">
                <span className="scenario-name">{t(lang, scenario.nameKey)}</span>
                <span className={`grade-chip grade-${preview.grade}`}>
                  {t(lang, `grade.${preview.grade}.short`)} {preview.score}
                </span>
              </span>
              <span className="scenario-desc">{t(lang, scenario.descKey)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
