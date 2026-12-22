'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AntigravityFooter, AntigravityNavbar } from '@/components/antigravity';
import {
  AuthPageChrome,
  authInputClassName,
  authPrimaryButtonClassName,
} from '@/components/auth/AuthPageChrome';
import { bringIntoView } from '@/lib/bring-into-view';
import { sendForm, words } from '@/lib/validation/send-form';

const EARLIER = 'If an earlier try got no answer, please check your inbox and junk folder first.';
const UNCONFIRMED =
  'We could not confirm your request. Please check your inbox and junk folder before you try again.';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [devHint, setDevHint] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');
    setDevHint('');
    try {
      const sent = await sendForm(
        '/api/auth/forgot-password',
        { email },
        {
          unknown: UNCONFIRMED,
          earlier: EARLIER,
          refused: 'We could not send the reset link. Please try again.',
          from: 'error',
        },
      );
      if (!sent.saved) {
        setError(sent.message);
        return;
      }
      setMessage(
        words(
          sent.reply.message,
          'If an account exists for that email, password reset instructions have been sent.',
        ),
      );
      setDevHint(words(sent.reply.resetPath, ''));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <AntigravityNavbar />
      <AuthPageChrome
        title="Forgot password"
        subtitle="Enter your email and we will send reset instructions if an account exists."
        footer={
          <Link
            href="/login"
            className="font-semibold text-[var(--ag-primary-blue)] hover:underline"
          >
            Back to sign in
          </Link>
        }
      >
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-medium text-[var(--ag-text-dark)]">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              disabled={loading}
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={authInputClassName}
            />
          </div>
          {error && (
            <p ref={bringIntoView} role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}
          {message && (
            <p ref={bringIntoView} role="status" className="text-sm text-emerald-700">
              {message}
            </p>
          )}
          {message && (
            <p className="text-sm text-[var(--ag-text-grey)]">
              If nothing arrives, check your junk folder, then try again.
            </p>
          )}
          {devHint && (
            <p className="break-all text-xs text-[var(--ag-text-grey)]">
              Dev reset link:{' '}
              <Link href={devHint} className="underline text-[var(--ag-primary-blue)]">
                {devHint}
              </Link>
            </p>
          )}
          <button
            type="submit"
            className={authPrimaryButtonClassName}
            style={{ background: 'var(--ag-primary-blue)' }}
            disabled={loading}
          >
            {loading ? 'Sending…' : 'Send reset link'}
          </button>
        </form>
      </AuthPageChrome>
      <AntigravityFooter />
    </>
  );
}
