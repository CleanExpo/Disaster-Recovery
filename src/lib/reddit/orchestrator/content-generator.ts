/**
 * Content Generator — disabled by owner policy (10/12/2026).
 *
 * This produced Reddit posts with Claude Sonnet. There is no Anthropic API key
 * in Disaster-Recovery, so generation is switched off; see generateRedditPost.
 */

import { AIDisabledError } from '@/lib/ai/anthropic-disabled';
import type { TopicSelection, GeneratedContent } from './types';
import type { PerformanceFeedback } from './types';

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Generate a full Reddit post.
 *
 * Disabled by owner policy (10/12/2026): this used Claude Sonnet through the
 * Anthropic provider, and there is no Anthropic API key in Disaster-Recovery.
 * It now always rejects with AIDisabledError and makes no network call.
 * The previous prompt-building code is in git history.
 */
export async function generateRedditPost(
  _topic: TopicSelection,
  _feedback?: PerformanceFeedback,
  _command?: string,
): Promise<GeneratedContent> {
  throw new AIDisabledError('reddit-content-generator');
}
