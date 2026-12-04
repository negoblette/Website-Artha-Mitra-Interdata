import { logFailedLogin, logRateLimitHit, logSuccessfulLogin } from '@/lib/auditLogger';
import { NextResponse } from 'next/server';
import { verify } from 'otplib';
import {
  createAdminSession,
  getSessionCookieOptions,
  OTP_CHALLENGE_COOKIE,
  OTP_CHALLENGE_MAX_AGE,
  SESSION_COOKIE,
  verifyOtpChallengeToken,
} from '@/lib/adminAuth';
import { checkRateLimit, clearRateLimit } from '@/lib/rateLimit';
import { rejectInvalidAdminHost } from '@/lib/adminHost';
import { readJsonWithLimit, REQUEST_LIMITS } from '@/lib/requestLimits';
import { consumeOnce } from '@/lib/sessionStore';

// Kode TOTP berlaku ±1 periode 30 detik; simpan kode terpakai sedikit lebih lama dari itu.
const TOTP_REPLAY_WINDOW_SECONDS = 120;

// Batas percobaan OTP untuk SEMUA IP sekaligus. Tahap ini hanya bisa dicapai setelah password benar,
// jadi batas global tidak bisa dipakai orang lain untuk mengunci admin, tetapi menghentikan
// brute force kode 6 digit yang memakai banyak IP.
const GLOBAL_OTP_PREFIX = 'admin_otp_global';
const GLOBAL_OTP_LIMIT = { limit: 10, windowSeconds: 10 * 60, lockoutSeconds: 15 * 60, identifier: 'all' };

function unauthorized() {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}

export async function POST(request) {
  const invalidHost = rejectInvalidAdminHost(request);
  if (invalidHost) return invalidHost;

  const parsed = await readJsonWithLimit(request, REQUEST_LIMITS.otp);

  if (!parsed.ok) {
    return parsed.response;
  }

  const { otp } = parsed.body;
  const otpToken = String(otp || '').trim();
  const challengeToken = request.cookies.get(OTP_CHALLENGE_COOKIE)?.value;

  if (!process.env.ADMIN_TOTP_SECRET || !process.env.SESSION_SECRET) {
    return NextResponse.json({ error: 'Auth is not configured' }, { status: 500 });
  }

  const rateLimit = await checkRateLimit(request, 'admin_otp', {
    limit: 5,
    windowSeconds: 10 * 60,
    lockoutSeconds: 15 * 60,
  });

  if (!rateLimit.allowed) {
    await logRateLimitHit('/api/auth/verify', request);
    return NextResponse.json(
      { error: 'Too many OTP attempts' },
      {
        status: 429,
        headers: { 'Retry-After': String(rateLimit.retryAfter) },
      }
    );
  }

  const challenge = verifyOtpChallengeToken(challengeToken);
  if (!challenge) {
    return unauthorized();
  }

  const globalLimit = await checkRateLimit(request, GLOBAL_OTP_PREFIX, GLOBAL_OTP_LIMIT);
  if (!globalLimit.allowed) {
    await logRateLimitHit('/api/auth/verify (global)', request);
    return NextResponse.json(
      { error: 'Too many OTP attempts' },
      {
        status: 429,
        headers: { 'Retry-After': String(globalLimit.retryAfter) },
      }
    );
  }

  if (!/^\d{6}$/.test(otpToken)) {
    await logFailedLogin('Invalid OTP format', request);
    return unauthorized();
  }

  let validOtp = false;

  try {
    const result = await verify({
      token: otpToken,
      secret: process.env.ADMIN_TOTP_SECRET,
    });
    validOtp = result === true || result?.valid === true;
  } catch {
    validOtp = false;
  }

  if (!validOtp) {
    await logFailedLogin('Invalid OTP', request);
    return unauthorized();
  }

  // Sekali pakai: token tantangan ini dan kode TOTP ini tidak bisa dipakai lagi untuk login kedua.
  const challengeFresh = await consumeOnce(`otp-challenge:${challenge.jti}`, OTP_CHALLENGE_MAX_AGE);
  const codeFresh = await consumeOnce(`totp:${otpToken}`, TOTP_REPLAY_WINDOW_SECONDS);
  if (!challengeFresh || !codeFresh) {
    await logFailedLogin('OTP challenge or code reused', request);
    return unauthorized();
  }

  await clearRateLimit(request, 'admin_otp');
  await clearRateLimit(request, GLOBAL_OTP_PREFIX, GLOBAL_OTP_LIMIT.identifier);

  //Log Successful login
  await logSuccessfulLogin(request);

  // Create session in Redis (server-side)
  const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
  const userAgent = request.headers.get('user-agent') || 'unknown';
  const sessionId = await createAdminSession(ip, userAgent);

  const response = NextResponse.json({ ok: true });
  const expiredCookie = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 0,
    path: '/',
  };

  response.cookies.set(OTP_CHALLENGE_COOKIE, '', expiredCookie);
  response.cookies.set(SESSION_COOKIE, sessionId, getSessionCookieOptions());

  return response;
}
