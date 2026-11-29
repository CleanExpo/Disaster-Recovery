import { beforeEach, describe, expect, it, vi } from 'vitest';

const create = vi.fn();

vi.mock('@anthropic-ai/sdk', () => ({
  default: class {
    messages = { create };
  },
}));

vi.mock('@/lib/observability/client-logger', () => ({
  clientLogger: { warn: vi.fn(), error: vi.fn(), info: vi.fn() },
}));

import { AIModel } from '../core/types';
import { AnthropicProvider } from './anthropic-provider';

const SAMPLING_PARAMS = ['temperature', 'top_p', 'top_k'];

async function* streamOf(...texts: string[]) {
  yield { type: 'message_start' };
  for (const text of texts) {
    yield { type: 'content_block_delta', delta: { type: 'text_delta', text } };
  }
  yield { type: 'message_stop' };
}

describe('AnthropicProvider on @anthropic-ai/sdk 1.x', () => {
  beforeEach(() => {
    create.mockReset();
  });

  it('non-streaming call sends no sampling params, a current model id, and returns the text blocks', async () => {
    create.mockResolvedValue({
      content: [
        { type: 'thinking', thinking: '', signature: 'sig' },
        { type: 'text', text: 'Hello ' },
        { type: 'text', text: 'there' },
      ],
      usage: { input_tokens: 10, output_tokens: 5 },
    });

    const result = await new AnthropicProvider().complete('Hi', AIModel.CLAUDE_3_OPUS, {
      temperature: 0.3,
      maxTokens: 100,
    });

    expect(create).toHaveBeenCalledTimes(1);
    const params = create.mock.calls[0][0];
    for (const key of SAMPLING_PARAMS) expect(params).not.toHaveProperty(key);
    expect(params.model).toBe('claude-opus-5-5');
    expect(params.max_tokens).toBe(100);
    expect(params).not.toHaveProperty('stream');
    expect(result.response).toBe('Hello there');
    expect(result.tokensUsed).toBe(15);
  });

  it('streaming call sends stream: true without sampling params and forwards each text delta', async () => {
    create.mockResolvedValue(streamOf('Par', 'tial'));
    const chunks: string[] = [];

    const result = await new AnthropicProvider().complete('Hi', AIModel.CLAUDE_SONNET_LATEST, {
      temperature: 0.9,
      streamCallback: (chunk) => chunks.push(chunk),
    });

    const params = create.mock.calls[0][0];
    for (const key of SAMPLING_PARAMS) expect(params).not.toHaveProperty(key);
    expect(params.stream).toBe(true);
    expect(params.model).toBe('claude-sonnet-5-5');
    expect(chunks).toEqual(['Par', 'tial']);
    expect(result.response).toBe('Partial');
  });

  it('maps every model tier to a current, non-retired id', async () => {
    create.mockResolvedValue({ content: [{ type: 'text', text: 'ok' }], usage: { input_tokens: 1, output_tokens: 1 } });
    const provider = new AnthropicProvider();
    for (const model of Object.values(AIModel)) {
      await provider.complete('Hi', model as AIModel);
    }
    const sent = create.mock.calls.map((call) => call[0].model as string);
    expect(sent.length).toBe(Object.values(AIModel).length);
    for (const id of sent) {
      expect(id).not.toMatch(/claude-3/);
      expect(['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-haiku-5-5']).toContain(id);
    }
  });
});
