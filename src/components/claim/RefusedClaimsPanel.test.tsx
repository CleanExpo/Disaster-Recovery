import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const q = vi.hoisted(() => ({ read: vi.fn(), remove: vi.fn(), listeners: new Set<() => void>() }));
vi.mock('@/lib/offline-queue', () => ({
  isOfflineQueueEnabled: () => true,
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

it('says why a claim was not sent, and hands it over to be corrected', async () => {
  const onCorrect = vi.fn(() => true);
  render(<RefusedClaimsPanel onCorrect={onCorrect} />);
  expect(await screen.findByText(/Please shorten the assessor details/)).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Correct this claim' }));
  expect(onCorrect).toHaveBeenCalledWith(older);
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

it('keeps the claim and says so when another claim is open in the form', async () => {
  render(<RefusedClaimsPanel onCorrect={() => false} />);
  fireEvent.click(await screen.findByRole('button', { name: 'Correct this claim' }));
  expect(screen.getByRole('alert').textContent).toMatch(/Please send the claim below first/);
});

it('removes a claim only after a second answer', async () => {
  render(<RefusedClaimsPanel onCorrect={() => true} />);
  fireEvent.click(await screen.findByRole('button', { name: 'Remove from this device' }));
  expect(q.remove).not.toHaveBeenCalled();
  q.read.mockResolvedValue({ ok: true, items: [] });
  fireEvent.click(screen.getByRole('button', { name: 'Yes, remove it' }));
  await waitFor(() => expect(screen.queryByText('Joe Smith')).not.toBeInTheDocument());
  expect(q.remove).toHaveBeenCalledWith('q_1');
});

it('says so when a claim could not be removed', async () => {
  q.remove.mockResolvedValue(false);
  render(<RefusedClaimsPanel onCorrect={() => true} />);
  fireEvent.click(await screen.findByRole('button', { name: 'Remove from this device' }));
  fireEvent.click(screen.getByRole('button', { name: 'Yes, remove it' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(/couldn.t remove this claim/);
  expect(screen.getByText('Joe Smith')).toBeVisible();
});

it('shows a claim refused while the page is open', async () => {
  q.read.mockResolvedValue({ ok: true, items: [] });
  render(<RefusedClaimsPanel onCorrect={() => true} />);
  await waitFor(() => expect(q.read).toHaveBeenCalled());
  q.read.mockResolvedValue({ ok: true, items: [older] });
  q.listeners.forEach((tell) => tell());
  expect(await screen.findByText('Joe Smith')).toBeVisible();
});

it('says when the device could not be read', async () => {
  q.read.mockResolvedValue({ ok: false, reason: 'no-idb' });
  render(<RefusedClaimsPanel onCorrect={() => true} />);
  expect(await screen.findByRole('status')).toHaveTextContent(/couldn.t check this device/);
});
