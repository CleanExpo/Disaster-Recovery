import { expect, it } from 'vitest';
import { receipt } from '../receipt';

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
