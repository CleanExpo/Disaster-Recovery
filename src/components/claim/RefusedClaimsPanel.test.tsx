import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const q = vi.hoisted(() => ({ read: vi.fn(), remove: vi.fn(), listeners: new Set<() => void>() }));
vi.mock('@/lib/offline-queue', () => ({
  isOfflineQueueEnabled: () => true,
  canUseQueue: () => true,
  readRefusedClaims: () => q.read(),
  removeRefusedClaim: (id: string) => q.remove(id),
  onQueueEvent: (listener: () => void) => {
    q.listeners.add(listener);
    return () => q.listeners.delete(listener);
  },
}));
const { default: RefusedClaimsPanel } = await import('./RefusedClaimsPanel');

// Queued before the form checked lengths, and refused by the server.
const older = {
  id: 'q_1',
  payload: {
    fullName: 'Joe Smith',
    hasInsurance: true,
    assessorDetails: 'a'.repeat(1001),
    phone: '0412345678',
    email: 'joe@example.test',
    propertyAddress: '42 Example Street',
    damageTypes: ['Water/Flood Damage'],
    damageDescription: 'Burst pipe',
    calloutFeeAcknowledged: true,
  },
  queuedAt: 1,
  attempts: 1,
  lastError: 'HTTP 400',
};

beforeEach(() => {
  q.read.mockReset().mockResolvedValue({ ok: true, items: [older] });
  q.remove.mockReset().mockResolvedValue(true);
});
afterEach(cleanup);

const claimant = async (contact: string) => {
  fireEvent.change(await screen.findByLabelText(/email address or phone number on the claim/i), {
    target: { value: contact },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Show this claim' }));
};

it('shows nobody whose claim it is until they give the email or phone number on it', async () => {
  const onCorrect = vi.fn(async () => 'opened' as const);
  render(<RefusedClaimsPanel onCorrect={onCorrect} />);
  await claimant('someone@example.test');
  expect(screen.getByRole('alert')).toHaveTextContent(/does not match/);
  expect(document.body.textContent).not.toMatch(/Joe|42 Example|assessor/i);
  expect(screen.queryByRole('button', { name: 'Correct this claim' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Remove from this device' })).toBeNull();
});

it.each([
  ['0212345678', 'NSW', '+64 2 1234 5678'],
  ['+64 21 234 567', 'NZ', '021 234 567', 'opens'],
  ['021 234 567', 'NZ', '+61 21 234 567'],
])('the country is part of the number: %s in %s, given %s', async (phone, state, given, opens?) => {
  q.read.mockResolvedValue({
    ok: true,
    items: [{ ...older, payload: { ...older.payload, phone, state } }],
  });
  render(<RefusedClaimsPanel onCorrect={async () => 'opened'} />);
  await claimant(given);
  expect(screen.queryAllByRole('button', { name: 'Correct this claim' })).toHaveLength(
    opens ? 1 : 0,
  );
});

it.each([
  'joe@example.test',
  ' JOE@Example.test ',
  '0412 345 678',
  '+61 412 345 678',
  '+61 (0)412 345 678',
  '0061 412 345 678',
  '61412345678',
])('%s opens it: why it was not sent, and a way to correct it', async (contact) => {
  const onCorrect = vi.fn(async () => 'opened' as const);
  render(<RefusedClaimsPanel onCorrect={onCorrect} />);
  await claimant(contact);
  expect(await screen.findByText(/Please shorten the assessor details/)).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Correct this claim' }));
  await waitFor(() => expect(onCorrect).toHaveBeenCalledWith(older));
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

it.each([
  ['busy', /finish the other claim on this device first/],
  ['gone', /opened, sent or removed in another tab/],
  ['failed', /could not open this claim/],
] as const)('says so when it could not be opened: %s', async (outcome, words) => {
  render(<RefusedClaimsPanel onCorrect={async () => outcome} />);
  await claimant('joe@example.test');
  fireEvent.click(screen.getByRole('button', { name: 'Correct this claim' }));
  expect((await screen.findByRole('alert')).textContent).toMatch(words);
});

it('removes a claim only after a second answer', async () => {
  render(<RefusedClaimsPanel onCorrect={async () => 'opened'} />);
  await claimant('joe@example.test');
  fireEvent.click(screen.getByRole('button', { name: 'Remove from this device' }));
  expect(q.remove).not.toHaveBeenCalled();
  q.read.mockResolvedValue({ ok: true, items: [] });
  fireEvent.click(screen.getByRole('button', { name: 'Yes, remove it' }));
  await waitFor(() => expect(screen.queryByText('Joe Smith')).not.toBeInTheDocument());
  expect(q.remove).toHaveBeenCalledWith('q_1');
});

it('says so when a claim could not be removed', async () => {
  q.remove.mockResolvedValue(false);
  render(<RefusedClaimsPanel onCorrect={async () => 'opened'} />);
  await claimant('joe@example.test');
  fireEvent.click(screen.getByRole('button', { name: 'Remove from this device' }));
  fireEvent.click(screen.getByRole('button', { name: 'Yes, remove it' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(/couldn.t remove this claim/);
  expect(screen.getByText('Joe Smith')).toBeVisible();
});

it('shows a claim refused while the page is open', async () => {
  q.read.mockResolvedValue({ ok: true, items: [] });
  render(<RefusedClaimsPanel onCorrect={async () => 'opened'} />);
  await waitFor(() => expect(q.read).toHaveBeenCalled());
  q.read.mockResolvedValue({ ok: true, items: [older] });
  q.listeners.forEach((tell) => tell());
  expect(await screen.findByText(/A claim saved on this device was not sent/)).toBeVisible();
});

it('says when the device could not be read', async () => {
  q.read.mockResolvedValue({ ok: false, reason: 'no-idb' });
  render(<RefusedClaimsPanel onCorrect={async () => 'opened'} />);
  expect(await screen.findByRole('status')).toHaveTextContent(/couldn.t check this device/);
});
