/**
 * Anthropic is switched off in Disaster-Recovery by owner policy.
 *
 * Owner rule (Phill McGurk, 10/12/2026): "There should be no Anthropic API key
 * in Disaster-Recovery." Every code path that used to call Anthropic now
 * returns or throws the result below instead of making a network call.
 *
 * This is a policy constant, not a feature flag: there is no env var that turns
 * it back on. Re-enabling Anthropic needs a new owner decision and a code change.
 */

export const ANTHROPIC_DISABLED = true as const;

export const AI_DISABLED_REASON = 'ai_disabled' as const;

export const AI_DISABLED_MESSAGE =
  'AI features are disabled: no Anthropic API key in Disaster-Recovery';

/** Non-throwing form, for callers that return a result object. */
export type AIDisabledResult = {
  ok: false;
  reason: typeof AI_DISABLED_REASON;
  message: typeof AI_DISABLED_MESSAGE;
};

export const AI_DISABLED_RESULT: AIDisabledResult = Object.freeze({
  ok: false,
  reason: AI_DISABLED_REASON,
  message: AI_DISABLED_MESSAGE,
});

/** Throwing form. `retryable` is always false: a retry cannot succeed. */
export class AIDisabledError extends Error {
  readonly code = 'AI_DISABLED' as const;
  readonly reason = AI_DISABLED_REASON;
  readonly retryable = false as const;
  /** The code path that refused, for logs. Never contains user data. */
  readonly feature: string;

  constructor(feature = 'anthropic') {
    super(AI_DISABLED_MESSAGE);
    this.name = 'AIDisabledError';
    this.feature = feature;
  }
}

export function isAIDisabledError(error: unknown): error is AIDisabledError {
  return error instanceof AIDisabledError;
}

/** JSON body for API routes that surface an AI feature (sent with HTTP 503). */
export function aiDisabledResponseBody(): { error: typeof AI_DISABLED_REASON; message: string } {
  return { error: AI_DISABLED_REASON, message: AI_DISABLED_MESSAGE };
}
