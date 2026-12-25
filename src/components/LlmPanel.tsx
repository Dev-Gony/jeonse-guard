/**
 * Plain-language explanation: the deterministic local summary is always shown; an
 * optional Bring-Your-Own-Key LLM adapter can rewrite it in the visitor's words.
 * The key lives in this tab's sessionStorage and is sent only to the chosen provider.
 */
import { useState } from 'react';
import type { ActionPlan, Assessment, AssessmentInput, Lang } from '../core/types';
import { t } from '../core/i18n';
import { localNarrative } from '../core/engine';
import {
  DEFAULT_MODEL,
  DEFAULT_MODELS,
  OPENROUTER_BASE_URL,
  OTARI_BASE_URL,
  createAdapter,
  loadLlmSetup,
  saveLlmSetup,
  type NarrativeResult,
  type ProviderId,
  type StoredLlmSetup,
} from '../llm/adapter';

interface Props {
  input: AssessmentInput;
  assessment: Assessment;
  plan: ActionPlan;
  lang: Lang;
  now: Date;
}

export function LlmPanel({ input, assessment, plan, lang, now }: Props) {
  const tr = (key: string, vars?: Record<string, string | number>) => t(lang, key, vars);
  const [setup, setSetup] = useState<StoredLlmSetup>(() => loadLlmSetup());
  const [result, setResult] = useState<NarrativeResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const localText = localNarrative(input, assessment, plan, lang, now);

  const changeProvider = (provider: ProviderId) => {
    const next: StoredLlmSetup = {
      ...setup,
      provider,
      baseUrl: provider === 'openrouter' ? OPENROUTER_BASE_URL : provider === 'otari' ? OTARI_BASE_URL : setup.baseUrl || OTARI_BASE_URL,
      model: DEFAULT_MODELS[provider] ?? DEFAULT_MODEL,
    };
    setSetup(next);
    setResult(null);
    setError(null);
  };

  const generate = async () => {
    if (!setup.apiKey.trim()) {
      setError(tr('llm.needKey'));
      return;
    }
    setBusy(true);
    setError(null);
    saveLlmSetup(setup);
    try {
      const adapter = createAdapter({
        provider: setup.provider,
        baseUrl: setup.baseUrl,
        model: setup.model,
        apiKey: setup.apiKey,
      });
      const res = await adapter.explain({ input, assessment, plan, lang, now });
      setResult(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card llm-card" id="explain" aria-labelledby="llm-title">
      <h2 id="llm-title">{tr('llm.title')}</h2>
      <p className="llm-subtitle">{tr('llm.subtitle')}</p>

      <div className="narrative">
        <span className="narrative-label">{tr('llm.localLabel')}</span>
        <pre className="narrative-text">{localText}</pre>
      </div>

      <details className="llm-details">
        <summary>{tr('llm.byokSummary')}</summary>
        <div className="llm-form">
          <div className="llm-row">
            <label htmlFor="llm-provider">{tr('llm.provider')}</label>
            <select
              id="llm-provider"
              className="select"
              value={setup.provider}
              onChange={(e) => changeProvider(e.target.value as ProviderId)}
            >
              <option value="otari">{tr('llm.provider.otari')}</option>
              <option value="openrouter">{tr('llm.provider.openrouter')}</option>
              <option value="custom">{tr('llm.provider.custom')}</option>
            </select>
          </div>
          <div className="llm-row">
            <label htmlFor="llm-baseurl">{tr('llm.baseUrl')}</label>
            <input
              id="llm-baseurl"
              className="text-input"
              type="url"
              value={setup.baseUrl}
              onChange={(e) => setSetup({ ...setup, baseUrl: e.target.value })}
            />
          </div>
          <div className="llm-row">
            <label htmlFor="llm-model">{tr('llm.model')}</label>
            <input
              id="llm-model"
              className="text-input"
              type="text"
              value={setup.model}
              onChange={(e) => setSetup({ ...setup, model: e.target.value })}
            />
          </div>
          <div className="llm-row">
            <label htmlFor="llm-key">{tr('llm.key')}</label>
            <input
              id="llm-key"
              className="text-input"
              type="password"
              autoComplete="off"
              value={setup.apiKey}
              onChange={(e) => setSetup({ ...setup, apiKey: e.target.value })}
              placeholder="sk-… / otk_… / sk-or-…"
            />
            <p className="llm-hint">{tr('llm.keyHint')}</p>
          </div>
          <div className="llm-actions">
            <button type="button" className="btn btn-primary" onClick={generate} disabled={busy}>
              {busy ? tr('llm.generating') : tr('llm.generate')}
            </button>
          </div>
          {error ? <p className="llm-error">{error}</p> : null}
          {result ? (
            <div className="narrative narrative-model">
              <span className="narrative-label">
                {tr('llm.resultTitle')} · {result.provider} · {result.model}
              </span>
              {result.usedFallback ? (
                <p className="llm-error">{tr('llm.fallbackNote', { error: result.error ?? tr('llm.errorNetwork') })}</p>
              ) : null}
              <pre className="narrative-text">{result.text}</pre>
            </div>
          ) : null}
        </div>
      </details>
    </section>
  );
}
