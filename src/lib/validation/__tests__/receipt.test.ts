import { expect, it } from 'vitest';
import { confirmed, mayBeSaved, mayHaveArrived, notSaved, receipt, unconfirmed } from '../receipt';

it('is the number of the saved record, and only when the server says it was saved', () => {
  expect(receipt(true, { success: true }, 'DRA-1')).toBe('DRA-1');
});

it.each([
  ['a failed request', false, { success: true }, 'x'],
  ['a refusal', true, { success: false }, 'x'],
  ['the word true', true, { success: 'true' }, 'x'],
  ['no answer about success', true, {}, 'x'],
  ['no reply', true, null, 'x'],
  ['a blank number', true, { success: true }, '  '],
  ['no number', true, { success: true }, undefined],
  ['something else', true, { success: true }, 7],
])('%s is not a receipt', (_, ok, reply, id) => {
  expect(receipt(ok, reply, id)).toBeNull();
});

it.each([
  ['a refused answer', 400, null],
  ['too many tries', 429, { success: false }],
  ['our own word that it was not saved', 500, { success: false }],
])('%s means it was not saved', (_, status, reply) => {
  expect(notSaved(status, reply)).toBe(true);
});

it.each([
  ['a gateway that gave up waiting', 504, null],
  ['a gateway page', 502, {}],
  ['a request that timed out', 408, null],
  ['a saved record whose reply was cut off', 201, null],
  ['another network\u2019s page', 200, null],
])('%s leaves it unknown', (_, status, reply) => {
  expect(notSaved(status, reply)).toBe(false);
});

// An older version kept no count of the answers, and did not write down a send that was cut off.
it.each([
  ['never sent', { attempts: 0, answeredNo: 0 }, false],
  ['sent, no answer', { attempts: 1, answeredNo: 0 }, true],
  ['sent, told no', { attempts: 1, answeredNo: 1 }, false],
  ['refused after a lost answer', { attempts: 2, answeredNo: 1 }, true],
  ['refused, kept by an older version', { attempts: 1 }, true],
])('a claim %s', (_, claim, may) => {
  expect(mayHaveArrived(claim)).toBe(may);
});

const refusedBy = (code: string) =>
  `ConnectorError(ConnectorError { kind: QueryError(PostgresError { code: "${code}", message: "no" }) })`;

it.each([
  ['the connection closed', { code: 'P1017', message: '' }, true],
  ['the database took too long', { code: 'P1008', message: '' }, true],
  ['the socket was reset', { message: 'read ECONNRESET' }, true],
  ['the database could not be reached', { code: 'P1001', message: '' }, false],
  ['the row was refused', { code: 'P2003', message: 'Foreign key constraint failed' }, false],
  ['the database refused the row', { message: refusedBy('P0001') }, false],
  ['the pool had no free connection', { code: 'P2024', message: '' }, false],
  ['the network timed out', { message: 'read ETIMEDOUT' }, true],
  ['the database was shutting down', { message: refusedBy('57P01') }, true],
  ['the database lost track of it', { message: refusedBy('40003') }, true],
  ['the transaction ended oddly', { code: 'P2028', message: '' }, true],
  ['the fault is one we do not know', { message: 'something else' }, true],
  ['nothing is known', null, true],
])('a save when %s', (_, error, unknown) => {
  expect(mayBeSaved(error)).toBe(unknown);
});

it.each([
  [true, { success: true }, true],
  [false, { success: true }, false],
  [true, {}, false],
  [true, null, false],
])('ok %s with %j is confirmed: %s', (ok, reply, expected) => {
  expect(confirmed(ok, reply)).toBe(expected);
});

it('does not say that something unknown was not sent, and says how to check', () => {
  expect(unconfirmed('claim')).toMatch(/check that your claim reached us/);
  expect(unconfirmed('claim')).not.toMatch(/not sent|try again/);
  expect(unconfirmed('booking')).toMatch(/still here.*1300 309 361/);
});
