import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

const RESERVED_USERNAMES = new Set([
  'api',
  'auth',
  'login',
  'signup',
  'register',
  'logout',
  'dashboard',
  'explore',
  'settings',
  'analytics',
  'appearance',
  'links',
  'admin',
  'sitemap',
  'robots',
  'assets',
  'public',
  'static',
  'favicon',
]);

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string | null): boolean {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  try {
    const keyBuf = Buffer.from(keyHex, 'hex');
    const derivedBuf = crypto.scryptSync(password, salt, 64);
    if (keyBuf.length !== derivedBuf.length) return false;
    return crypto.timingSafeEqual(keyBuf, derivedBuf);
  } catch {
    return false;
  }
}

export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function hashToken(token: string): string {
  const secret = process.env.SESSION_SECRET || '';
  return crypto.createHash('sha256').update(`${secret}:${token}`).digest('hex');
}

export function validateUsername(raw: unknown): { ok: true; value: string } | { ok: false; error: string } {
  if (typeof raw !== 'string') {
    return { ok: false, error: 'Username must be a string.' };
  }
  const normalized = raw.trim().toLowerCase();
  if (normalized.length < 3 || normalized.length > 24) {
    return { ok: false, error: 'Username must be 3 to 24 characters.' };
  }
  if (!/^[a-z0-9_]+$/.test(normalized)) {
    return { ok: false, error: 'Username may only contain lowercase letters, numbers, and underscores.' };
  }
  if (RESERVED_USERNAMES.has(normalized)) {
    return { ok: false, error: 'This username is reserved.' };
  }
  return { ok: true, value: normalized };
}

export function validateEmail(raw: unknown): { ok: true; value: string } | { ok: false; error: string } {
  if (typeof raw !== 'string') {
    return { ok: false, error: 'Email is required.' };
  }
  const normalized = raw.trim().toLowerCase();
  if (normalized.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  return { ok: true, value: normalized };
}

export function validateSafeUrl(
  raw: unknown,
  options: { allowEmpty?: boolean } = {}
): { ok: true; value: string } | { ok: false; error: string } {
  if (raw === undefined || raw === null || raw === '') {
    if (options.allowEmpty) return { ok: true, value: '' };
    return { ok: false, error: 'URL is required.' };
  }
  if (typeof raw !== 'string') {
    return { ok: false, error: 'URL must be a string.' };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    if (options.allowEmpty) return { ok: true, value: '' };
    return { ok: false, error: 'URL is required.' };
  }
  if (trimmed.length > 2048) {
    return { ok: false, error: 'URL is too long.' };
  }
  if (trimmed.startsWith('preset:')) {
    // Allow internal avatar presets
    return { ok: true, value: trimmed.slice(0, 64) };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { ok: false, error: 'Only http:// and https:// URLs are permitted.' };
    }
    return { ok: true, value: parsed.toString() };
  } catch {
    return { ok: false, error: 'Please provide a valid URL starting with https:// or http://.' };
  }
}

export function validateHexColor(raw: unknown, fallback = ''): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (trimmed === '') return '';
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed.toUpperCase() : fallback;
}

export function sanitizeText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

interface RateBucket {
  count: number;
  resetAt: number;
}

export function createRateLimiter(options: { windowMs: number; maxRequests: number; message?: string }) {
  const buckets = new Map<string, RateBucket>();

  const cleanupInterval = setInterval(() => {
    const now = Date.now();
    for (const [key, bucket] of buckets.entries()) {
      if (bucket.resetAt <= now) {
        buckets.delete(key);
      }
    }
  }, Math.max(options.windowMs, 60_000));
  cleanupInterval.unref();

  return (req: Request, res: Response, next: NextFunction) => {
    const ip =
      (typeof req.headers['x-forwarded-for'] === 'string'
        ? req.headers['x-forwarded-for'].split(',')[0].trim()
        : '') ||
      req.ip ||
      'unknown';

    const now = Date.now();
    const existing = buckets.get(ip);

    if (!existing || existing.resetAt <= now) {
      buckets.set(ip, { count: 1, resetAt: now + options.windowMs });
      return next();
    }

    if (existing.count >= options.maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        error: options.message || 'Too many requests. Please wait a moment and try again.',
      });
    }

    existing.count += 1;
    return next();
  };
}

export const SESSION_COOKIE_NAME = 'linkhub_session';

export function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();
    if (key) {
      try {
        out[key] = decodeURIComponent(val);
      } catch {
        out[key] = val;
      }
    }
  }
  return out;
}

export function setSessionCookie(req: Request, res: Response, token: string, maxAgeMs: number) {
  const isSecure = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const maxAgeSec = Math.floor(maxAgeMs / 1000);
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${maxAgeSec}`,
  ];
  if (isSecure) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(req: Request, res: Response) {
  const isSecure = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'Max-Age=0',
  ];
  if (isSecure) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function verifyCsrfProtection(req: Request): boolean {
  // Require custom header or matching Origin on cookie-authenticated state mutations
  if (req.headers['x-requested-with'] === 'LinkHub') return true;
  if (req.headers.authorization?.startsWith('Bearer ')) return true;
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] as string) || req.headers.host;
  if (origin && host) {
    try {
      const originUrl = new URL(origin);
      return originUrl.host === host;
    } catch {
      return false;
    }
  }
  return false;
}
