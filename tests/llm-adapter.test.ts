import { afterEach, describe, expect, it, vi } from 'vitest';
import { assess, buildActionPlan } from '../src/core/engine';
import { buildScenarios } from '../src/core/scenarios';
import {
  DEFAULT_MODEL,
  LocalNarrator,
  OPENROUTER_BASE_URL,
  OTARI_BASE_URL,
  OpenAiCompatibleAdapter,
  buildNarrativePrompt,
  createAdapter,
} from '../src/llm/adapter';

const NOW = new Date('2026-12-25T12:00:00Z');

function request(lang: 'en' | 'ko' = 'en') {
  const input = buildScenarios(NOW).find((s) => s.id === 'exemption_crisis')!.input;
  const assessment = assess(input, { now: NOW });
  const plan = buildActionPlan(input, assessment, NOW);
  return { input, assessment, plan, lang, now: NOW };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('LLM adapter', () => {
  it('local narrator works with no key and no network', async () => {
    const narrator = new LocalNarrator();
    expect(narrator.requiresKey).toBe(false);
    const result = await narrator.explain(request());
    expect(result.usedFallback).toBe(false);
    expect(result.provider).toBe('local');
    expect(result.text).toContain('Risk level');
    expect(result.text).toContain('Do not move out');
  });

  it('builds a prompt containing only deterministic facts and the requested language', () => {
    const en = buildNarrativePrompt(request('en'));
    expect(en.system).toContain('English');
    expect(en.system).toContain('Use ONLY the facts');
    expect(en.user).toContain('"riskScore": 100');
    expect(en.user).toContain('"grade": "critical"');
    expect(en.user).toContain('"urgency": "now"');

    const ko = buildNarrativePrompt(request('ko'));
    expect(ko.system).toContain('Korean');
    expect(ko.user).toContain('면책');
  });

  it('calls an OpenAI-compatible endpoint with the visitor key only in the Authorization header', async () => {
    const fetchMock = vi.fn(async () =>
      new Response(
        JSON.stringify({
          model: 'otari-model',
          choices: [{ message: { content: 'Your guarantee is at risk. Re-register first.' } }],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    const adapter = new OpenAiCompatibleAdapter(
      { provider: 'otari', baseUrl: OTARI_BASE_URL, model: DEFAULT_MODEL, apiKey: 'otk_test_key' },
      { fetch: fetchMock as unknown as typeof fetch },
    );
    const result = await adapter.explain(request());
    expect(result.text).toBe('Your guarantee is at risk. Re-register first.');
    expect(result.usedFallback).toBe(false);
    expect(result.provider).toBe('otari');

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(`${OTARI_BASE_URL}/chat/completions`);
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer otk_test_key');
    const body = JSON.parse(String(init.body));
    expect(body.model).toBe(DEFAULT_MODEL);
    expect(body.messages[0].role).toBe('system');
    expect(JSON.stringify(body)).not.toContain('otk_test_key');
  });

  it('falls back to the local summary when the provider fails or returns nothing', async () => {
    const http500 = vi.fn(async () => new Response('oops', { status: 500 }));
    const adapter = new OpenAiCompatibleAdapter(
      { provider: 'openrouter', baseUrl: OPENROUTER_BASE_URL, model: 'm', apiKey: 'sk-or-x' },
      { fetch: http500 as unknown as typeof fetch },
    );
    const failed = await adapter.explain(request());
    expect(failed.usedFallback).toBe(true);
    expect(failed.error).toBe('HTTP 500');
    expect(failed.text).toContain('Risk level');

    const empty = vi.fn(async () => new Response(JSON.stringify({ choices: [] }), { status: 200 }));
    const adapter2 = new OpenAiCompatibleAdapter(
      { provider: 'otari', baseUrl: OTARI_BASE_URL, model: 'm', apiKey: 'k' },
      { fetch: empty as unknown as typeof fetch },
    );
    const noText = await adapter2.explain(request());
    expect(noText.usedFallback).toBe(true);
    expect(noText.error).toBe('empty response');

    const network = vi.fn(async () => {
      throw new Error('offline');
    });
    const adapter3 = new OpenAiCompatibleAdapter(
      { provider: 'otari', baseUrl: OTARI_BASE_URL, model: 'm', apiKey: 'k' },
      { fetch: network as unknown as typeof fetch },
    );
    const offline = await adapter3.explain(request());
    expect(offline.usedFallback).toBe(true);
    expect(offline.error).toBe('offline');
  });

  it('does not call the network when no key is given', async () => {
    const fetchMock = vi.fn();
    const adapter = new OpenAiCompatibleAdapter(
      { provider: 'otari', baseUrl: OTARI_BASE_URL, model: 'm', apiKey: '   ' },
      { fetch: fetchMock as unknown as typeof fetch },
    );
    const result = await adapter.explain(request());
    expect(fetchMock).not.toHaveBeenCalled();
    expect(result.usedFallback).toBe(true);
    expect(result.error).toBe('missing API key');
  });

  it('createAdapter picks provider defaults and rejects a broken custom URL', () => {
    const otari = createAdapter({ provider: 'otari', baseUrl: '', model: '', apiKey: 'k' });
    expect(otari.requiresKey).toBe(true);
    expect(otari.label).toBe('otari');
    expect(() => createAdapter({ provider: 'custom', baseUrl: 'ftp://example', model: 'm' })).toThrow();
    const custom = createAdapter({ provider: 'custom', baseUrl: 'https://llm.example/v1', model: 'm' });
    expect(custom.id).toBe('openai-compatible');
  });
});
