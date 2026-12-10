/**
 * AIService with Anthropic disabled by owner policy (10/12/2026).
 *
 * The Anthropic provider must never be selected or called. Requests that only
 * had Anthropic fail with AIDisabledError; requests that already had the
 * OpenRouter fallback still use it.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('@/lib/logger', () => ({
  default: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));

import { AIService } from '@/lib/ai-service';
import { AIDisabledError, AI_DISABLED_MESSAGE } from '@/lib/ai/anthropic-disabled';
import {
  AIProvider,
  AITaskType,
  type AIProviderConfig,
  type AIRoutingRule,
  type AIServiceConfig,
  type AITaskContext,
} from '@/types/ai-service';

function providerConfig(provider: AIProvider): AIProviderConfig {
  return {
    provider,
    apiKey: 'test-placeholder',
    model: 'test-model',
    maxTokens: 100,
    temperature: 0,
    enabled: true,
    priority: 1,
    costPerToken: 0,
    rateLimit: { requestsPerMinute: 60, tokensPerMinute: 1000 },
  };
}

function makeService(providers: AIProvider[], routing: AIRoutingRule[] = []): AIService {
  const config: AIServiceConfig = {
    providers: providers.map(providerConfig),
    routing,
    cache: { enabled: false, ttl: 60, maxSize: 10, keyStrategy: 'content-hash' },
    monitoring: { enabled: false, logLevel: 'error', metricsRetention: 1 },
    fallback: { maxRetries: 1, backoffMultiplier: 1, enableCircuitBreaker: true },
  };
  return new AIService(config);
}

const context = (type: AITaskType): AITaskContext => ({
  type,
  priority: 'low',
  maxResponseTime: 1000,
  accuracyRequired: 'standard',
  costSensitive: true,
});

const openRouterOk = () =>
  new Response(
    JSON.stringify({
      choices: [{ message: { content: 'from openrouter' } }],
      usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 },
      model: 'test-model',
    }),
    { status: 200, headers: { 'content-type': 'application/json' } },
  );

let fetchMock: ReturnType<typeof vi.fn>;

function calledHosts(): string[] {
  return fetchMock.mock.calls.map(([url]) => new URL(String(url)).host);
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setInterval'] });
  fetchMock = vi.fn(async (url: string) => {
    if (String(url).includes('openrouter.ai')) return openRouterOk();
    return new Response('{}', { status: 401 });
  });
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('AIService with Anthropic disabled by policy', () => {
  it('rejects with AIDisabledError and makes no network call when Anthropic is the only route', async () => {
    const service = makeService(
      [AIProvider.ANTHROPIC_CLAUDE],
      [
        {
          taskType: AITaskType.BUSINESS_ANALYTICS,
          preferredProviders: [AIProvider.ANTHROPIC_CLAUDE],
          fallbackProviders: [],
        },
      ],
    );

    const result = service.generateResponse(
      [{ role: 'user', content: 'hello' }],
      context(AITaskType.BUSINESS_ANALYTICS),
    );

    await expect(result).rejects.toBeInstanceOf(AIDisabledError);
    await expect(result).rejects.toMatchObject({
      code: 'AI_DISABLED',
      reason: 'ai_disabled',
      retryable: false,
      message: AI_DISABLED_MESSAGE,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('skips Anthropic and uses the existing OpenRouter fallback on the default route that preferred Claude', async () => {
    // BUSINESS_ANALYTICS has no routing rule here, so the default list
    // [ANTHROPIC_CLAUDE, OPENROUTER_GPT_OSS_120B] applies.
    const service = makeService([AIProvider.ANTHROPIC_CLAUDE, AIProvider.OPENROUTER_GPT_OSS_120B]);

    const response = await service.generateResponse(
      [{ role: 'user', content: 'hello' }],
      context(AITaskType.BUSINESS_ANALYTICS),
    );

    expect(response.content).toBe('from openrouter');
    expect(response.provider).toBe(AIProvider.OPENROUTER_GPT_OSS_120B);
    expect(calledHosts()).toEqual(['openrouter.ai']);
  });

  it('ignores a preferredProvider of Anthropic and keeps the configured OpenRouter route', async () => {
    const service = makeService(
      [AIProvider.ANTHROPIC_CLAUDE, AIProvider.OPENROUTER_GPT_OSS_120B],
      [
        {
          taskType: AITaskType.FAQ_ANSWERS,
          preferredProviders: [AIProvider.OPENROUTER_GPT_OSS_120B],
          fallbackProviders: [AIProvider.ANTHROPIC_CLAUDE],
        },
      ],
    );

    const response = await service.generateResponse(
      [{ role: 'user', content: 'hello' }],
      context(AITaskType.FAQ_ANSWERS),
      { preferredProvider: AIProvider.ANTHROPIC_CLAUDE },
    );

    expect(response.provider).toBe(AIProvider.OPENROUTER_GPT_OSS_120B);
    expect(calledHosts()).toEqual(['openrouter.ai']);
  });

  it('reports Anthropic as unhealthy without calling it', async () => {
    const service = makeService([AIProvider.ANTHROPIC_CLAUDE]);

    const health = await service.getHealthStatus();

    expect(health[AIProvider.ANTHROPIC_CLAUDE]).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
    const metrics = await service.getMetrics();
    expect(metrics.totalRequests).toBe(0);
  });
});
