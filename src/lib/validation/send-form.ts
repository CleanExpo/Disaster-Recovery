/**
 * The one way a public form is sent. A page shows `message` as it is, and works nothing out for itself.
 *
 * A refusal answers one try. No page can know whether there was an earlier one: it may have been made in another tab, on
 * another device, or by a page that is closed. So nothing here remembers tries, and every refusal says what an earlier one
 * without an answer may have done.
 */
import { confirmed, notSaved, receipt } from './receipt';

/** Text from a reply, when it is text. Anything else cannot be shown. */
export const words = (said: unknown, otherwise: string): string =>
  typeof said === 'string' && said.trim() ? said : otherwise;

type Reply = Record<string, unknown> | null;
export type Sent =
  | { saved: true; id: string; reply: NonNullable<Reply> }
  | {
      saved: false;
      /** A definite no to this try. */
      refused: boolean;
      status: number;
      retryAfter: number;
      message: string;
    };

const DAY_S = 24 * 60 * 60;

export async function sendForm(
  url: string,
  body: unknown,
  say: {
    /** When it cannot be known: what to do next. */
    unknown: string;
    /** A definite no without words of its own. */
    refused: string;
    /** Said with every definite no: what an earlier try without an answer may have done, and how to check. */
    earlier: string;
    /** The field of the reply that holds the words for the person. */
    from: 'message' | 'error';
    /** The number that proves the record was saved, for a form that gets one. */
    id?: (reply: NonNullable<Reply>) => unknown;
  },
): Promise<Sent> {
  let status = 0;
  let retryAfter = 60;
  let reply: Reply = null;
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(body),
    });
    status = response.status;
    const wait = Number(response.headers.get('Retry-After'));
    if (wait > 0 && wait <= DAY_S) retryAfter = Math.ceil(wait);
    reply = await response.json().catch(() => null);
    const number = say.id ? receipt(response.ok, reply, reply && say.id(reply)) : 'done';
    if (reply && number && confirmed(response.ok, reply)) return { saved: true, id: number, reply };
  } catch {
    // The connection dropped. The form may have been saved before it did.
  }
  const refused = notSaved(status, reply);
  const message = refused
    ? `${words(reply?.[say.from], say.refused)
        .trim()
        .replace(/([^.!?])$/, '$1.')} ${say.earlier}`
    : say.unknown;
  return { saved: false, refused, status, retryAfter, message };
}
