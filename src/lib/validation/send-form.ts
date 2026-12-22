/**
 * The one way a public form is sent. It knows every try of that form, so a refusal of the last one never makes the page
 * forget that an earlier one may have been saved. A page shows `message` as it is, and works nothing out for itself.
 */
import { confirmed, notSaved, receipt } from './receipt';

// Forms with a try that got no definite answer. The answers to a claim outlive the page, as a draft, and so does its doubt.
const doubts = new Set<string>();
const KEPT = 'claim';
const KEY = 'dr-claim-may-have-arrived';

/** True when some earlier try of this form may have been saved. */
export function mayBeWithUs(form: string): boolean {
  if (doubts.has(form)) return true;
  try {
    return form === KEPT && localStorage.getItem(KEY) !== null;
  } catch {
    return false;
  }
}

function doubt(form: string, on: boolean) {
  if (on) doubts.add(form);
  else doubts.delete(form);
  if (form !== KEPT) return;
  try {
    if (on) localStorage.setItem(KEY, '1');
    else localStorage.removeItem(KEY);
  } catch {
    // A browser that keeps nothing still has this page's own memory.
  }
}

/** The form was saved, handed to the queue, or given up by the person. */
export const forget = (form: string) => doubt(form, false);

/** Text from a reply, when it is text. Anything else cannot be shown. */
export const words = (said: unknown, otherwise: string): string =>
  typeof said === 'string' && said.trim() ? said : otherwise;

type Reply = Record<string, unknown> | null;
export type Sent =
  | { saved: true; id: string; reply: NonNullable<Reply> }
  | {
      saved: false;
      /** A definite no, and no earlier try that may have been saved. */
      refused: boolean;
      status: number;
      retryAfter: number;
      message: string;
    };

export async function sendForm(
  form: string,
  url: string,
  body: unknown,
  say: {
    /** When it cannot be known: what to do next. */
    unknown: string;
    /** A definite no without words of its own. */
    refused: string;
    /** The field of the reply that holds the words for the person. */
    from: 'message' | 'error';
    /** The number that proves the record was saved, for a form that gets one. */
    id?: (reply: NonNullable<Reply>) => unknown;
  },
): Promise<Sent> {
  const earlier = mayBeWithUs(form);
  // Before it goes: a page that is closed while it waits leaves the doubt behind.
  doubt(form, true);
  let status = 0;
  let retryAfter = 0;
  let reply: Reply = null;
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(body),
    });
    status = response.status;
    retryAfter = Number(response.headers.get('Retry-After')) || 60;
    reply = await response.json().catch(() => null);
    const id = say.id ? receipt(response.ok, reply, reply && say.id(reply)) : 'done';
    if (reply && id && confirmed(response.ok, reply)) {
      forget(form);
      return { saved: true, id, reply };
    }
  } catch {
    // The connection dropped. The form may have been saved before it did.
  }
  const no = notSaved(status, reply);
  if (no && !earlier) {
    forget(form);
    const message = words(reply?.[say.from], say.refused);
    return { saved: false, refused: true, status, retryAfter, message };
  }
  const message = no
    ? `The last try was not accepted, but an earlier one may have been. ${say.unknown}`
    : say.unknown;
  return { saved: false, refused: false, status, retryAfter, message };
}
