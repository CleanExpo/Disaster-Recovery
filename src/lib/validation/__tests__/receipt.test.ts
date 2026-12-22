import { expect, it } from 'vitest';
import { notSaved, receipt, unconfirmed } from '../receipt';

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

it('does not say that something unknown was not sent, and says how to check', () => {
  expect(unconfirmed('claim')).toMatch(/check that your claim reached us/);
  expect(unconfirmed('claim')).not.toMatch(/not sent|try again/);
  expect(unconfirmed('booking')).toMatch(/still here.*1300 309 361/);
});
