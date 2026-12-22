import { after, NextRequest, NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import { prisma } from '@/lib/prisma';
import { sendEmail, emailTemplates } from '@/lib/email';
import { rateLimit } from '@/lib/rate-limit';
import { requestLogger, captureException } from '@/lib/observability';
import { logComplianceEvent, hashIdentifier } from '@/lib/compliance/events';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Always returns success to avoid account enumeration.
 * Sets passwordResetToken on User and/or Contractor when found.
 */
export async function POST(request: NextRequest) {
  const log = requestLogger(request, { route: '/api/auth/forgot-password' });
  try {
    const body = await request.json().catch(() => ({}));
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';

    const ok = NextResponse.json({
      success: true,
      message:
        'If an account exists for that email, password reset instructions have been sent.',
    });

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    // Each request can send an email, so neither one caller nor one mailbox may be flooded.
    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
      request.headers.get('x-real-ip') ??
      'unknown';
    const limits = [
      await rateLimit(ip, 'forgot-password'),
      await rateLimit(email, 'forgot-password-email'),
    ];
    const refused = limits.find((limit) => !limit.allowed);
    if (refused) {
      const seconds = refused.retryAfter ?? 60;
      return NextResponse.json(
        { error: `Too many requests. Please try again in ${seconds} seconds.` },
        { status: 429, headers: { 'Retry-After': String(seconds) } },
      );
    }

    const token = randomBytes(32).toString('hex');
    const expiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    const user = await prisma.user.findUnique({ where: { email } });
    if (user) {
      await prisma.user.update({
        where: { id: user.id },
        data: { passwordResetToken: token, passwordResetExpiry: expiry },
      });
    }

    const contractor = await prisma.contractor.findUnique({ where: { email } });
    if (contractor) {
      await prisma.contractor.update({
        where: { id: contractor.id },
        data: { passwordResetToken: token, passwordResetExpiry: expiry },
      });
    }

    if (user || contractor) {
      const appUrl =
        process.env.NEXT_PUBLIC_APP_URL ||
        process.env.NEXT_PUBLIC_SITE_URL ||
        'https://disasterrecovery.com.au';
      const resetUrl = `${appUrl}/reset-password?token=${encodeURIComponent(token)}`;
      // After the reply, so the time it takes does not show whether the account exists.
      after(async () => {
        const sent = await sendEmail(email, emailTemplates.passwordReset(resetUrl));
        if (!sent) {
          log.error('password reset email was not sent', { email_hash: hashIdentifier(email) });
        }
      });
    }

    // Dev/staging: surface token when email provider is not configured
    const exposeToken =
      process.env.NODE_ENV !== 'production' || process.env.AUTH_EXPOSE_RESET_TOKEN === 'true';

    await logComplianceEvent({
      eventType: 'api_route_invocation',
      correlationId: user?.id || contractor?.id || log.requestId,
      correlationType: 'system',
      entityType: 'system',
      metadata: {
        route: '/api/auth/forgot-password',
        request_id: log.requestId,
        email_hash: hashIdentifier(email),
        user_found: !!user,
        contractor_found: !!contractor,
      },
    });

    if (exposeToken && (user || contractor)) {
      return NextResponse.json({
        success: true,
        message:
          'If an account exists for that email, password reset instructions have been sent.',
        resetToken: token,
        resetPath: `/reset-password?token=${token}`,
      });
    }

    return ok;
  } catch (error) {
    log.error('forgot-password error', {
      error: error instanceof Error ? error.message : String(error),
    });
    captureException(error, { tags: { route: '/api/auth/forgot-password' } });
    return NextResponse.json(
      { success: false, error: 'We could not send the reset link. Please try again in a few minutes.' },
      { status: 500 },
    );
  }
}
