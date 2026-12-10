/**
 * SimpleOrchestrator with Claude models disabled by owner policy (10/12/2026).
 *
 * A request routed to a Claude model must not reach any provider. If the
 * router's existing fallback list holds an OpenRouter model, that fallback is
 * used; otherwise the caller gets AIDisabledError.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';

const openrouter = vi.hoisted(() => ({
  complete: vi.fn(),
  sequentialThinking: vi.fn(),
  testConnection: vi.fn(),
}));

vi.mock('../providers/openrouter-provider', () => ({
  OpenRouterProvider: vi.fn(function OpenRouterProvider() {
    return openrouter;
  }),
}));

import { SimpleOrchestrator } from '../simple-orchestrator';
import { IntelligentRouter } from '../core/intelligent-router';
import { AIModel, AIProvider, type OrchestrationDecision } from '../core/types';
import { AIDisabledError } from '@/lib/ai/anthropic-disabled';

function decide(primaryModel: AIModel, fallbackModels: AIModel[]): void {
  const decision: OrchestrationDecision = {
    approach: 'direct',
    primaryModel,
    fallbackModels,
    reasoning: 'test',
    estimatedDuration: 0,
    estimatedCost: 0,
    confidence: 1,
  };
  vi.spyOn(IntelligentRouter.prototype, 'route').mockResolvedValue(decision);
}

beforeEach(() => {
  vi.restoreAllMocks();
  openrouter.complete.mockReset();
  openrouter.testConnection.mockReset();
  openrouter.complete.mockResolvedValue({ response: 'from openrouter', tokensUsed: 2, cost: 0 });
});

describe('SimpleOrchestrator with Claude disabled by policy', () => {
  it('rejects with AIDisabledError when every routed model is a Claude model', async () => {
    decide(AIModel.CLAUDE_SONNET_LATEST, [AIModel.CLAUDE_3_OPUS]);

    const result = new SimpleOrchestrator().orchestrate('hello');

    await expect(result).rejects.toBeInstanceOf(AIDisabledError);
    expect(openrouter.complete).not.toHaveBeenCalled();
  });

  it('uses the existing OpenRouter fallback when the primary model is Claude', async () => {
    decide(AIModel.CLAUDE_SONNET_LATEST, [AIModel.GPT_OSS_120B]);

    const response = await new SimpleOrchestrator().orchestrate('hello');

    expect(response.provider).toBe(AIProvider.OPENROUTER);
    expect(response.model).toBe(AIModel.GPT_OSS_120B);
    expect(response.response).toBe('from openrouter');
    expect(openrouter.complete).toHaveBeenCalledTimes(1);
    expect(openrouter.complete.mock.calls[0][1]).toBe(AIModel.GPT_OSS_120B);
  });

  it('reports health from OpenRouter only, with Anthropic always false', async () => {
    openrouter.testConnection.mockResolvedValue(true);

    const health = await new SimpleOrchestrator().getHealth();

    expect(health.status).toBe('healthy');
    expect(health.providers).toEqual({ openrouter: true, anthropic: false });
  });
});
