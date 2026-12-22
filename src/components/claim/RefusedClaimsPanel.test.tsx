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
  answeredNo: 1,
  lastError: 'HTTP 400',
};

beforeEach(() => {
  q.read.mockReset().mockResolvedValue({ ok: true, items: [older] });
  q.remove.mockReset().mockResolvedValue(true);
});
afterEach(cleanup);

const claimant = async (contact: string) => {
  fireEvent.change(await screen.findByLabelText(/email address on the claim/i), {
    target: { value: contact },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Show this claim' }));
};

it('shows nobody whose claim it is until they give the email address on it', async () => {
  render(<RefusedClaimsPanel />);
  await claimant('someone@example.test');
  expect(screen.getByRole('alert')).toHaveTextContent(/does not match/);
  expect(document.body.textContent).not.toMatch(/Joe|42 Example|assessor/i);
  expect(screen.queryByRole('button', { name: 'Remove from this device' })).toBeNull();
});

// +64 29 123 4567 and Sydney's 02 9123 4567 are the same digits, so no phone number can say whose claim it is.
it.each(['0412345678', '+61 412 345 678', '02 9123 4567', '', '@'])(
  '"%s" does not open it, whatever phone number is on the claim',
  async (contact) => {
    q.read.mockResolvedValue({
      ok: true,
      items: [
        older,
        {
          ...older,
          id: 'q_nz',
          payload: { ...older.payload, phone: '+64 29 123 4567', state: 'NZ' },
        },
      ],
    });
    render(<RefusedClaimsPanel />);
    for (const box of await screen.findAllByLabelText(/email address on the claim/i))
      fireEvent.change(box, { target: { value: contact } });
    for (const show of screen.getAllByRole('button', { name: 'Show this claim' }))
      fireEvent.click(show);
    expect(screen.queryByRole('button', { name: 'Remove from this device' })).toBeNull();
    expect(document.body.textContent).not.toMatch(/Joe|42 Example/);
  },
);

it.each(['joe@example.test', ' JOE@Example.test '])(
  '%s opens it: why it was refused, what to do, and every answer to read',
  async (contact) => {
    render(<RefusedClaimsPanel />);
    await claimant(contact);
    expect(await screen.findByText(/Please shorten the assessor details/)).toBeVisible();
    expect(screen.getByText(/start a new one with that corrected/)).toHaveTextContent(
      '1300 309 361',
    );
    for (const answer of [
      'Joe Smith',
      '0412345678',
      'joe@example.test',
      '42 Example Street',
      'Water/Flood Damage',
      'Burst pipe',
      'a'.repeat(1001),
    ])
      expect(screen.getByText(answer)).toBeVisible();
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual([
      'Remove from this device',
    ]);
  },
);

it('gives the reason the server gave', async () => {
  q.read.mockResolvedValue({
    ok: true,
    items: [{ ...older, refusal: 'Please check the postcode.' }],
  });
  render(<RefusedClaimsPanel />);
  await claimant('joe@example.test');
  expect(screen.getByText('Please check the postcode.')).toBeVisible();
});

it('leaves out insurance answers the customer had hidden', async () => {
  q.read.mockResolvedValue({
    ok: true,
    items: [{ ...older, payload: { ...older.payload, hasInsurance: false, policyNumber: 'P-1' } }],
  });
  render(<RefusedClaimsPanel />);
  await claimant('joe@example.test');
  expect(screen.getByText('42 Example Street')).toBeVisible();
  expect(screen.queryByText('P-1')).toBeNull();
});

it('removes a claim only after a second answer', async () => {
  render(<RefusedClaimsPanel />);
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
  render(<RefusedClaimsPanel />);
  await claimant('joe@example.test');
  fireEvent.click(screen.getByRole('button', { name: 'Remove from this device' }));
  fireEvent.click(screen.getByRole('button', { name: 'Yes, remove it' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(/couldn.t remove this claim/);
  expect(screen.getByText('Joe Smith')).toBeVisible();
});

it('shows a claim refused while the page is open', async () => {
  q.read.mockResolvedValue({ ok: true, items: [] });
  render(<RefusedClaimsPanel />);
  await waitFor(() => expect(q.read).toHaveBeenCalled());
  q.read.mockResolvedValue({ ok: true, items: [older] });
  q.listeners.forEach((tell) => tell());
  expect(
    await screen.findByText(
      /A claim saved on this device was not accepted when we last tried to send it/,
    ),
  ).toBeVisible();
  await claimant('joe@example.test');
  // The queue knows its own tries, not one the form made before it.
  expect(screen.getByText(/earlier try got no answer, it may have reached us/)).toHaveTextContent(
    /before you make another claim.*start a new one/,
  );
});

it('says when the device could not be read', async () => {
  q.read.mockResolvedValue({ ok: false, reason: 'no-idb' });
  render(<RefusedClaimsPanel />);
  expect(await screen.findByRole('status')).toHaveTextContent(/couldn.t check this device/);
});

it('does not say a claim was not accepted, or to make another, when an earlier try may have arrived', async () => {
  q.read.mockResolvedValue({ ok: true, items: [{ ...older, attempts: 2, answeredNo: 1 }] });
  render(<RefusedClaimsPanel />);
  expect(await screen.findByText(/needs to be checked/)).toBeVisible();
  await claimant('joe@example.test');
  expect(screen.getByText(/an earlier try may have reached us/)).toHaveTextContent(
    /Before you make another claim, please call 1300 309 361/,
  );
  expect(document.body.textContent).not.toMatch(/was not accepted\b(?!, but)|start a new one/);
  expect(screen.getByText(/42 Example Street/)).toBeVisible();
});
