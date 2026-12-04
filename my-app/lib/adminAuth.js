import crypto from 'crypto';
import { createSession, getSession, deleteSession, isSessionRevoked, SESSION_MAX_AGE } from './sessionStore';

export const OTP_CHALLENGE_COOKIE = 'admin_otp_challenge';
export const SESSION_COOKIE = 'admin_session';

export const OTP_CHALLENGE_MAX_AGE = 5 * 60;

function getSessionSecret() {
  return process.env.SESSION_SECRET;
}

function signPayload(payload) {   // -> penerapan poin no 16 Dengan Mekanisme HMAC-SHA256
  const secret = getSessionSecret();

  if (!secret) {
    throw new Error('SESSION_SECRET is not configured');
  }

  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', secret)   // -> HMAC-SHA256
    .update(encodedPayload)
    .digest('base64url');

  return `${encodedPayload}.${signature}`;
}

function verifySignedPayload(token) {
  const secret = getSessionSecret();

  if (!secret || !token) {
    return null;
  }

  const [encodedPayload, signature] = token.split('.');

  if (!encodedPayload || !signature) {
    return null;
  }

  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(encodedPayload)
    .digest('base64url');

  const signatureBuffer = Buffer.from(signature);
  const expectedSignatureBuffer = Buffer.from(expectedSignature);

  if (
    signatureBuffer.length !== expectedSignatureBuffer.length ||
    !crypto.timingSafeEqual(signatureBuffer, expectedSignatureBuffer)
  ) {
    return null;
  }

  try {
    return JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

export function createOtpChallengeToken() {
  const exp = Math.floor(Date.now() / 1000) + OTP_CHALLENGE_MAX_AGE;

  return signPayload({
    type: 'otp_challenge',
    // ID unik per tantangan, supaya token bisa ditandai "sudah dipakai" setelah login berhasil.
    jti: crypto.randomUUID(),
    exp,
  });
}

/**
 * Verifikasi token tantangan OTP.
 * @returns {{ jti: string, exp: number } | null} payload bila valid, null bila tidak.
 */
export function verifyOtpChallengeToken(token) {
  const payload = verifySignedPayload(token);

  if (
    payload &&
    payload.type === 'otp_challenge' &&
    typeof payload.jti === 'string' &&
    payload.jti.length > 0 &&
    payload.exp > Math.floor(Date.now() / 1000)
  ) {
    return payload;
  }

  return null;
}

/**
 * Create a new admin session in Redis
 * @param {string} ip - Client IP address
 * @param {string} userAgent - Client user agent
 * @returns {Promise<string>} Session ID
 */
export async function createAdminSession(ip, userAgent) {
  const sessionData = {
    userId: 'admin',
    role: 'admin',
    ip: ip || 'unknown',
    userAgent: userAgent || 'unknown',
    createdAt: Date.now(),
  };

  return await createSession(sessionData);
}

/**
 * Verify admin session from the server-side session store (Redis, or in-memory fallback).
 * Hanya ID sesi yang dibuat server (createAdminSession) yang diterima. Jalur "JWT fallback" lama
 * dihapus: token bertanda tangan SESSION_SECRET tidak boleh bisa menggantikan login password + TOTP.
 * @param {string} sessionId - Session ID from cookie
 * @returns {Promise<Object|null>} Session data or null if invalid
 */
export async function verifyAdminSessionToken(sessionId) {
  // ID sesi selalu UUID dari crypto.randomUUID(); tolak format lain tanpa menyentuh store.
  if (typeof sessionId !== 'string' || !/^[0-9a-f-]{36}$/i.test(sessionId)) {
    return null;
  }

  const session = await getSession(sessionId);

  if (!session) {
    return null;
  }

  if (await isSessionRevoked(sessionId)) {
    return null;
  }

  if (session.userId !== 'admin' || session.role !== 'admin') {
    return null;
  }

  return session;
}

/**
 * Delete admin session from Redis
 * @param {string} sessionId
 */
export async function deleteAdminSession(sessionId) {
  await deleteSession(sessionId);
}

/**
 * Revoke admin session
 * @param {string} sessionId
 */
export async function revokeAdminSession(sessionId) {
  const { revokeSession } = await import('./sessionStore');
  await revokeSession(sessionId);
}

export function getOtpChallengeCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: OTP_CHALLENGE_MAX_AGE,
    path: '/',
  };
}

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: SESSION_MAX_AGE, // 1 jam
    path: '/',
  };
}

export { SESSION_MAX_AGE };
