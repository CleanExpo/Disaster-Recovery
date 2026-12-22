/**
 * The one way a public form is sent. It knows every try of that form, so a refusal of the last one never makes the page
 * forget that an earlier one may have been saved. A page shows `message` as it is, and works nothing out for itself.
 */
import { phoneMeans } from './phone';
import { confirmed, notSaved, receipt } from './receipt';

// Tries without a definite answer, each on its own, so an answer to one says nothing about another. A claim's tries are also
// kept in this browser, because its answers outlive the page as a draft.
type Try = { who: string[]; at: number };
const page = new Map<string, Try & { form: string }>();
const KEPT = 'claim';
const KEY = 'dr-claim-may-have-arrived';
const MONTH_MS = 30 * 24 * 60 * 60 * 1000;

const recent = (t: Try) => Date.now() - t.at < MONTH_MS;
function kept(): Record<string, Try> {
  try {
    const all = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, Try>;
    return Object.fromEntries(Object.entries(all).filter(([, t]) => recent(t)));
  } catch {
    return {};
  }
}
function keep(all: Record<string, Try>) {
  try {
    if (Object.keys(all).length) localStorage.setItem(KEY, JSON.stringify(all));
    else localStorage.removeItem(KEY);
  } catch {
    // A browser that keeps nothing still has this page's own memory.
  }
}

/** An email address or phone number, spelled one way and shortened to a mark, so the browser keeps nobody's details. */
const mark = (one: string) =>
  [...one].reduce((n, c) => ((n * 33) ^ c.charCodeAt(0)) >>> 0, 5381).toString(36);
const marks = (who: string[]) =>
  who
    .flatMap((detail) =>
      detail.includes('@') ? [detail.trim().toLowerCase()] : phoneMeans(detail),
    )
    .map(mark);

/** The unanswered tries of a form: all, or one person's. One detail in common is enough: the other may be a correction. */
function open(form: string, who?: string[]): string[] {
  const all: Array<[string, Try]> = [...page].filter(([, t]) => t.form === form);
  if (form === KEPT) all.push(...Object.entries(kept()));
  const theirs = who && marks(who);
  // Two tries that name nobody are one person's.
  const same = (one: string[], two: string[]) =>
    one.some((x) => two.includes(x)) || !(one.length || two.length);
  return all
    .filter(([, t]) => recent(t) && (!theirs || same(t.who, theirs)))
    .map(([id]) => id);
}
function settle(form: string, ids: string[]) {
  ids.forEach((id) => page.delete(id));
  if (form === KEPT)
    keep(Object.fromEntries(Object.entries(kept()).filter(([id]) => !ids.includes(id))));
}

/** True when some earlier try of this form, by this person, may have been saved. */
export const mayBeWithUs = (form: string, who?: string[]) => open(form, who).length > 0;

/** The form was saved, handed to the queue, or given up by the person. */
export const forget = (form: string, who?: string[]) => settle(form, open(form, who));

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
    /** The person's email address and phone number, on a form that one page may send for several people. */
    who?: string[];
    /** The field of the reply that holds the words for the person. */
    from: 'message' | 'error';
    /** The number that proves the record was saved, for a form that gets one. */
    id?: (reply: NonNullable<Reply>) => unknown;
  },
): Promise<Sent> {
  // Before it goes: a page that is closed while it waits leaves the try behind.
  const earlier = open(form, say.who);
  const id = `${Date.now()} ${Math.random()}`;
  const now = { who: marks(say.who ?? []), at: Date.now() };
  page.set(id, { ...now, form });
  if (form === KEPT) keep({ ...kept(), [id]: now });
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
    const number = say.id ? receipt(response.ok, reply, reply && say.id(reply)) : 'done';
    if (reply && number && confirmed(response.ok, reply)) {
      settle(form, [...earlier, id]);
      return { saved: true, id: number, reply };
    }
  } catch {
    // The connection dropped. The form may have been saved before it did.
  }
  const no = notSaved(status, reply);
  // A definite no settles this try, and only this one.
  if (no) settle(form, [id]);
  if (no && !mayBeWithUs(form, say.who)) {
    const message = words(reply?.[say.from], say.refused);
    return { saved: false, refused: true, status, retryAfter, message };
  }
  const message = no
    ? `The last try was not accepted, but an earlier one may have been. ${say.unknown}`
    : say.unknown;
  return { saved: false, refused: false, status, retryAfter, message };
}
