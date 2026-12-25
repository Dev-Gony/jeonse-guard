/**
 * Jeonse Guard — LLM adapter interface.
 *
 * The product is 100% functional with no API key: `LocalNarrator` composes the
 * explanation from the deterministic assessment. For a richer, conversational
 * explanation the page can call a visitor-supplied OpenAI-compatible endpoint
 * (Otari by default, OpenRouter or any custom URL) — the key stays in this tab and is
 * sent only to the provider the visitor chose. This mirrors the site's agent chat,
 * which uses the same BYOK rule through the reference runtime.
 */
import type { ActionPlan, Assessment, AssessmentInput, Lang } from '../core/types';
import { t } from '../core/i18n';
import { localNarrative } from '../core/engine';
import { renderEvidence } from '../core/report';

export interface NarrativeRequest {
  input: AssessmentInput;
  assessment: Assessment;
  plan: ActionPlan;
  lang: Lang;
  now?: Date;
}

export interface NarrativeResult {
  text: string;
  provider: string;
  model: string;
  /** True when the model call failed and the deterministic summary was used instead. */
  usedFallback: boolean;
  error?: string;
}

export interface LlmAdapter {
  id: string;
  label: string;
  requiresKey: boolean;
  explain(request: NarrativeRequest): Promise<NarrativeResult>;
}

export type ProviderId = 'otari' | 'openrouter' | 'custom';

export interface LlmAdapterConfig {
  provider: ProviderId;
  /** Base URL of an OpenAI-compatible API, e.g. https://api.otari.ai/api/v1 */
  baseUrl: string;
  model: string;
  apiKey?: string;
}

export const OTARI_BASE_URL = 'https://api.otari.ai/api/v1';
export const OTARI_EU_BASE_URL = 'https://eu.api.otari.ai/api/v1';
export const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1';
export const DEFAULT_MODEL = 'alibaba/qwen3.8-flash';
export const DEFAULT_MODELS: Record<ProviderId, string> = {
  otari: DEFAULT_MODEL,
  openrouter: 'openai/gpt-4o-mini',
  custom: 'alibaba/qwen3.8-flash',
};

/** The deterministic, offline adapter. Needs no key and makes no network call. */
export class LocalNarrator implements LlmAdapter {
  id = 'local';
  label = 'Local deterministic narrator';
  requiresKey = false;

  async explain(request: NarrativeRequest): Promise<NarrativeResult> {
    return {
      text: localNarrative(
        request.input,
        request.assessment,
        request.plan,
        request.lang,
        request.now ?? new Date(),
      ),
      provider: 'local',
      model: 'jeonse-guard-rules',
      usedFallback: false,
    };
  }
}

export interface PromptMessages {
  system: string;
  user: string;
}

/**
 * Build the two chat messages sent to the model. Only facts that are already in the
 * deterministic assessment are included — the model is asked to explain, not to invent
 * law or numbers. No personal identifiers exist in the inputs.
 */
export function buildNarrativePrompt(request: NarrativeRequest): PromptMessages {
  const { lang, assessment, plan } = request;
  const languageName = lang === 'ko' ? 'Korean (한국어)' : 'English';
  const system = [
    'You are the explanation layer of Jeonse Guard, a jeonse (Korean housing lease deposit) safety inspector.',
    `Reply in ${languageName}.`,
    'Explain the deterministic assessment results below in plain language: what the risk is, why it matters, and what to do first.',
    'Use ONLY the facts given below. Do not invent laws, amounts, deadlines or officials.',
    'Do not give legal advice; remind the reader to confirm with HUG, the registry or a lawyer when it matters.',
    'Keep it under 160 words. Use short paragraphs or a short list.',
  ].join(' ');

  const findings = assessment.findings
    .filter((f) => f.status !== 'pass' && f.penalty > 0)
    .map((f) => ({
      title: t(lang, f.titleKey, f.evidence[0]?.vars),
      status: f.status,
      points: f.penalty,
      why: t(lang, f.whyKey),
      evidence: renderEvidence(lang, f.evidence),
    }));

  const payload = {
    riskScore: assessment.score,
    grade: assessment.grade,
    recovered: assessment.recovered,
    headline: t(lang, `headline.${assessment.grade}`),
    metrics: assessment.metrics,
    findings,
    actionsFirst: plan.items.slice(0, 5).map((item) => ({
      urgency: item.urgency,
      title: t(lang, item.titleKey),
      detail: t(lang, item.detailKey),
    })),
  };

  return {
    system,
    user: `Explain this Jeonse Guard assessment:\n${JSON.stringify(payload, null, 2)}`,
  };
}

export class OpenAiCompatibleAdapter implements LlmAdapter {
  id = 'openai-compatible';
  label: string;
  requiresKey = true;
  private config: LlmAdapterConfig;
  private fetchImpl: typeof fetch;
  private timeoutMs: number;

  constructor(
    config: LlmAdapterConfig,
    deps: { fetch?: typeof fetch; timeoutMs?: number; label?: string } = {},
  ) {
    this.config = { ...config };
    this.fetchImpl = deps.fetch ?? ((...args) => fetch(...args));
    this.timeoutMs = deps.timeoutMs ?? 45_000;
    this.label = deps.label ?? `${config.provider} · ${config.model}`;
  }

  async explain(request: NarrativeRequest): Promise<NarrativeResult> {
    const fallback = await new LocalNarrator().explain(request);
    const apiKey = this.config.apiKey?.trim();
    if (!apiKey) {
      return { ...fallback, usedFallback: true, error: 'missing API key' };
    }
    const base = this.config.baseUrl.replace(/\/+$/, '');
    const { system, user } = buildNarrativePrompt(request);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const response = await this.fetchImpl(`${base}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: this.config.model,
          messages: [
            { role: 'system', content: system },
            { role: 'user', content: user },
          ],
          temperature: 0.2,
          max_tokens: 400,
        }),
        signal: controller.signal,
      });
      if (!response.ok) {
        return { ...fallback, usedFallback: true, error: `HTTP ${response.status}` };
      }
      const data = (await response.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
        model?: string;
      };
      const text = data.choices?.[0]?.message?.content?.trim();
      if (!text) return { ...fallback, usedFallback: true, error: 'empty response' };
      return {
        text,
        provider: this.config.provider,
        model: data.model ?? this.config.model,
        usedFallback: false,
      };
    } catch (error) {
      const message =
        error instanceof Error && error.name === 'AbortError'
          ? 'timeout'
          : error instanceof Error
            ? error.message
            : 'network error';
      return { ...fallback, usedFallback: true, error: message };
    } finally {
      clearTimeout(timer);
    }
  }
}

export function createAdapter(config: LlmAdapterConfig, deps?: { fetch?: typeof fetch }): LlmAdapter {
  if (config.provider === 'custom' && !/^https?:\/\//.test(config.baseUrl)) {
    throw new Error('A custom provider needs an http(s) base URL.');
  }
  return new OpenAiCompatibleAdapter(
    {
      provider: config.provider,
      baseUrl: config.baseUrl || (config.provider === 'openrouter' ? OPENROUTER_BASE_URL : OTARI_BASE_URL),
      model: config.model || DEFAULT_MODELS[config.provider],
      apiKey: config.apiKey,
    },
    { fetch: deps?.fetch, label: config.provider },
  );
}

/** Session-scoped storage for the adapter settings (never localStorage). */
export const LLM_SESSION_KEY = 'jeonse-guard:v1:llm';

export interface StoredLlmSetup {
  provider: ProviderId;
  baseUrl: string;
  model: string;
  apiKey: string;
}

export function loadLlmSetup(): StoredLlmSetup {
  const empty: StoredLlmSetup = {
    provider: 'otari',
    baseUrl: OTARI_BASE_URL,
    model: DEFAULT_MODEL,
    apiKey: '',
  };
  try {
    if (typeof sessionStorage === 'undefined') return empty;
    const raw = sessionStorage.getItem(LLM_SESSION_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<StoredLlmSetup>;
    return {
      provider: (['otari', 'openrouter', 'custom'] as string[]).includes(String(parsed.provider))
        ? (parsed.provider as ProviderId)
        : 'otari',
      baseUrl: typeof parsed.baseUrl === 'string' && parsed.baseUrl ? parsed.baseUrl : OTARI_BASE_URL,
      model: typeof parsed.model === 'string' && parsed.model ? parsed.model : DEFAULT_MODEL,
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '',
    };
  } catch {
    return empty;
  }
}

export function saveLlmSetup(setup: StoredLlmSetup): void {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(LLM_SESSION_KEY, JSON.stringify(setup));
    }
  } catch {
    // ignore
  }
}

export function clearLlmSetup(): void {
  try {
    if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem(LLM_SESSION_KEY);
  } catch {
    // ignore
  }
}
