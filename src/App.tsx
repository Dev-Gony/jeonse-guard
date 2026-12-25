/**
 * Jeonse Guard — application shell and state.
 *
 * One saved checklist in localStorage drives everything: the form, the deterministic
 * assessment, the action plan, the report exports and the agent's site actions.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { AssessmentInput, Lang, ScenarioId, SavedState } from './core/types';
import { t } from './core/i18n';
import { assess, buildActionPlan } from './core/engine';
import { buildScenarios } from './core/scenarios';
import { buildReport, buildSummaryText } from './core/report';
import {
  STATE_EVENT,
  createState,
  loadLang,
  loadState,
  saveLang,
  saveState,
  stateFromScenario,
} from './core/storage';
import { ChecklistForm } from './components/ChecklistForm';
import { ResultPanel } from './components/ResultPanel';
import {
  ActionPlanPanel,
  DocumentsPanel,
  ExportPanel,
  RecoveryTimelinePanel,
} from './components/PlanPanels';
import { LlmPanel } from './components/LlmPanel';
import { ScenarioPicker } from './components/ScenarioPicker';

function download(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => loadLang());
  const [state, setState] = useState<SavedState>(() => loadState() ?? createState());
  const [message, setMessage] = useState<string | null>(null);
  const messageTimer = useRef<number | null>(null);

  const tr = useCallback((key: string, vars?: Record<string, string | number>) => t(lang, key, vars), [lang]);

  // The agent's site actions (or another tab) save the same localStorage key.
  useEffect(() => {
    const onState = (event: Event) => {
      const detail = (event as CustomEvent).detail as SavedState | null;
      setState(detail ?? loadState() ?? createState());
    };
    window.addEventListener(STATE_EVENT, onState);
    return () => window.removeEventListener(STATE_EVENT, onState);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title =
      lang === 'ko' ? 'Jeonse Guard — 전세 안전 점검 에이전트' : 'Jeonse Guard — jeonse safety inspection agent';
    saveLang(lang);
  }, [lang]);

  const now = useMemo(() => new Date(), [state.updatedAt]);
  const assessment = useMemo(() => assess(state.inputs, { now }), [state.inputs, now]);
  const plan = useMemo(() => buildActionPlan(state.inputs, assessment, now), [state.inputs, assessment, now]);
  const report = useMemo(
    () => buildReport(state.inputs, assessment, plan, { lang, now }),
    [state.inputs, assessment, plan, lang, now],
  );

  const showMessage = useCallback((text: string) => {
    setMessage(text);
    if (messageTimer.current) window.clearTimeout(messageTimer.current);
    messageTimer.current = window.setTimeout(() => setMessage(null), 3500);
  }, []);

  const updateInput = useCallback(
    (patch: Partial<AssessmentInput>) => {
      const next = saveState({
        ...state,
        inputs: { ...state.inputs, ...patch },
        scenarioId: null,
      });
      setState(next);
    },
    [state],
  );

  const loadScenario = useCallback(
    (id: ScenarioId) => {
      const scenario = buildScenarios(new Date()).find((s) => s.id === id);
      if (!scenario) return;
      const saved = saveState(stateFromScenario(id, new Date()));
      setState(saved);
      showMessage(t(lang, 'scenario.loaded', { name: t(lang, scenario.nameKey) }));
    },
    [lang, showMessage],
  );

  const resetAll = useCallback(() => {
    const saved = saveState(createState());
    setState(saved);
    showMessage(tr('scenario.reset'));
  }, [showMessage, tr]);

  const toggleAction = useCallback(
    (id: string) => {
      const checked = state.checkedActions.includes(id)
        ? state.checkedActions.filter((x) => x !== id)
        : [...state.checkedActions, id];
      setState(saveState({ ...state, checkedActions: checked }));
    },
    [state],
  );

  const toggleDoc = useCallback(
    (id: string) => {
      const checked = state.checkedDocs.includes(id)
        ? state.checkedDocs.filter((x) => x !== id)
        : [...state.checkedDocs, id];
      setState(saveState({ ...state, checkedDocs: checked }));
    },
    [state],
  );

  const exportJson = () => {
    const name = `${report.filenameBase}.json`;
    download(name, report.json, 'application/json');
    showMessage(tr('export.done', { name }));
  };
  const exportMarkdown = () => {
    const name = `${report.filenameBase}.md`;
    download(name, report.markdown, 'text/markdown');
    showMessage(tr('export.done', { name }));
  };
  const copySummary = async () => {
    const text = buildSummaryText(state.inputs, assessment, plan, lang, now);
    try {
      await navigator.clipboard.writeText(text);
      showMessage(tr('export.copied'));
    } catch {
      showMessage(tr('export.copied'));
    }
  };

  const switchLang = (next: Lang) => {
    setLang(next);
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 64 64" width="34" height="34">
              <path d="M32 4 56 12v18c0 14-9.6 24.6-24 30C17.6 54.6 8 44 8 30V12L32 4Z" fill="#0f3d5c" />
              <path d="M22 32.5l7 7L43 25" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="brand-text">
            <strong>Jeonse Guard</strong>
            <small>{tr('app.tagline')}</small>
          </span>
        </div>
        <nav className="topnav" aria-label="Sections">
          <a href="#checklist">{tr('nav.checklist')}</a>
          <a href="#result">{tr('nav.results')}</a>
          <a href="#plan">{tr('nav.plan')}</a>
          <a href="#assistant">{tr('nav.assistant')}</a>
        </nav>
        <div className="lang-switch" role="group" aria-label={tr('lang.label')}>
          <button
            type="button"
            className={lang === 'en' ? 'is-on' : ''}
            aria-pressed={lang === 'en'}
            onClick={() => switchLang('en')}
          >
            EN
          </button>
          <button
            type="button"
            className={lang === 'ko' ? 'is-on' : ''}
            aria-pressed={lang === 'ko'}
            onClick={() => switchLang('ko')}
          >
            한국어
          </button>
        </div>
      </header>

      <section className="hero">
        <div className="hero-inner">
          <p className="hero-badges">
            <span className="badge badge-light">{tr('app.badgePrivate')}</span>
            <span className="badge badge-ghost">{tr('app.badgeAgentic')}</span>
          </p>
          <h1>{tr('app.heroTitle')}</h1>
          <p className="hero-lead">{tr('app.heroLead')}</p>
          <ScenarioPicker
            lang={lang}
            now={now}
            activeScenario={state.scenarioId}
            onLoad={loadScenario}
            onReset={resetAll}
          />
        </div>
      </section>

      <main className="layout">
        <div className="col-main">
          <ChecklistForm input={state.inputs} lang={lang} onChange={updateInput} />

          <ActionPlanPanel
            plan={plan}
            lang={lang}
            checkedActions={state.checkedActions}
            onToggleAction={toggleAction}
          />

          <DocumentsPanel
            documents={plan.documents}
            lang={lang}
            checkedDocs={state.checkedDocs}
            onToggleDoc={toggleDoc}
          />

          {plan.recovery ? (
            <RecoveryTimelinePanel recovery={plan.recovery} lang={lang} input={state.inputs} onChange={updateInput} />
          ) : null}

          <LlmPanel input={state.inputs} assessment={assessment} plan={plan} lang={lang} now={now} />

          <ExportPanel
            lang={lang}
            onJson={exportJson}
            onMarkdown={exportMarkdown}
            onCopy={copySummary}
            message={message}
          />
        </div>

        <aside className="col-side" aria-label={tr('results.title')}>
          <ResultPanel assessment={assessment} plan={plan} lang={lang} updatedAt={state.updatedAt} />
        </aside>
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <p>
            <strong>{tr('footer.built')}</strong> — {tr('footer.builtNote')}
          </p>
          <p className="footer-links">
            <span>{tr('footer.sources')}:</span>
            <a href="https://www.khug.or.kr" target="_blank" rel="noreferrer noopener">
              {tr('footer.source.hug')}
            </a>
            <a href="https://www.iros.go.kr" target="_blank" rel="noreferrer noopener">
              {tr('footer.source.iros')}
            </a>
            <a href="https://www.gov.kr" target="_blank" rel="noreferrer noopener">
              {tr('footer.source.gov24')}
            </a>
            <a href="https://www.klac.or.kr" target="_blank" rel="noreferrer noopener">
              {tr('footer.source.klac')}
            </a>
            <a href="https://www.scourt.go.kr" target="_blank" rel="noreferrer noopener">
              {tr('footer.source.scourt')}
            </a>
            <a href="https://www.hometax.go.kr" target="_blank" rel="noreferrer noopener">
              {tr('footer.source.hometax')}
            </a>
          </p>
          <p>{tr('footer.privacy')}</p>
          <p className="footer-disclaimer">{tr('footer.disclaimer')}</p>
        </div>
      </footer>
    </div>
  );
}
