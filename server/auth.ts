import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { loadStore, persistStore } from './db.ts';

const COOKIE_NAME = 'americh_admin_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const RATE_LIMIT_WINDOW_MS = 1000 * 60 * 15; // 15 minutes
const RATE_LIMIT_MAX_ATTEMPTS = 5;

const runtimeSessionSecret = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

interface AttemptBucket {
  count: number;
  resetAt: number;
}
const loginAttempts = new Map<string, AttemptBucket>();

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyScryptHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function hasEnvAdminCredential(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD_HASH?.trim() || process.env.ADMIN_PASSWORD?.trim());
}

export function isSetupRequired(): boolean {
  if (hasEnvAdminCredential()) return false;
  const store = loadStore();
  return !store.adminPasswordHash;
}

export function verifyAdminPassword(candidate: string): boolean {
  const envHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (envHash) {
    return verifyScryptHash(candidate, envHash);
  }
  const envPlain = process.env.ADMIN_PASSWORD?.trim();
  if (envPlain) {
    const a = crypto.createHash('sha256').update(candidate).digest();
    const b = crypto.createHash('sha256').update(envPlain).digest();
    return crypto.timingSafeEqual(a, b);
  }
  const store = loadStore();
  if (!store.adminPasswordHash) return false;
  return verifyScryptHash(candidate, store.adminPasswordHash);
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

export function checkLoginRateLimit(req: Request): { allowed: boolean; retryAfterSec: number } {
  const ip = getClientIp(req);
  const now = Date.now();
  const bucket = loginAttempts.get(ip);
  if (!bucket || now > bucket.resetAt) {
    return { allowed: true, retryAfterSec: 0 };
  }
  if (bucket.count >= RATE_LIMIT_MAX_ATTEMPTS) {
    return { allowed: false, retryAfterSec: Math.ceil((bucket.resetAt - now) / 1000) };
  }
  return { allowed: true, retryAfterSec: 0 };
}

export function recordFailedLogin(req: Request): void {
  const ip = getClientIp(req);
  const now = Date.now();
  const existing = loginAttempts.get(ip);
  if (!existing || now > existing.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
  } else {
    existing.count += 1;
  }
}

export function clearFailedLogins(req: Request): void {
  loginAttempts.delete(getClientIp(req));
}

const revokedTokenHashes = new Set<string>();

function signTokenPayload(tokenId: string, expMs: number): string {
  const payload = `${tokenId}.${expMs}`;
  const mac = crypto.createHmac('sha256', runtimeSessionSecret).update(payload).digest('hex');
  return `${payload}.${mac}`;
}

function hashToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function createSession(): { rawToken: string; expiresAt: string } {
  const tokenId = crypto.randomBytes(32).toString('hex');
  const expMs = Date.now() + SESSION_TTL_MS;
  const rawToken = signTokenPayload(tokenId, expMs);
  const expiresAt = new Date(expMs).toISOString();
  try {
    const store = loadStore();
    const now = Date.now();
    store.sessions = store.sessions.filter((s) => Date.parse(s.expiresAt) > now);
    store.sessions.push({
      id: crypto.randomUUID(),
      tokenHash: hashToken(rawToken),
      expiresAt,
      createdAt: new Date(now).toISOString(),
    });
    persistStore(store);
  } catch (err) {
    console.error('Session store persistence skipped:', err);
  }
  return { rawToken, expiresAt };
}

export function emitSessionCookie(res: Response, rawToken: string): void {
  const maxAgeSec = Math.floor(SESSION_TTL_MS / 1000);
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=${encodeURIComponent(rawToken)}; Path=/; Max-Age=${maxAgeSec}; HttpOnly; Secure; SameSite=None; Partitioned`
  );
}

export function clearSessionCookie(res: Response): void {
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`
  );
}

function extractToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) return bearer;
  }
  const cookieToken = req.cookies?.[COOKIE_NAME];
  if (typeof cookieToken === 'string' && cookieToken.length > 0) {
    return cookieToken;
  }
  return null;
}

export function isRequestAuthenticated(req: Request): boolean {
  const rawToken = extractToken(req);
  if (!rawToken) return false;
  if (revokedTokenHashes.has(hashToken(rawToken))) return false;
  const parts = rawToken.split('.');
  if (parts.length !== 3) return false;
  const [tokenId, expStr, suppliedMac] = parts;
  if (!tokenId || !expStr || !suppliedMac) return false;
  const expMs = Number(expStr);
  if (!Number.isFinite(expMs) || expMs <= Date.now()) return false;
  const expectedMac = crypto
    .createHmac('sha256', runtimeSessionSecret)
    .update(`${tokenId}.${expStr}`)
    .digest('hex');
  try {
    const a = Buffer.from(suppliedMac, 'hex');
    const b = Buffer.from(expectedMac, 'hex');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  } catch {
    return false;
  }
  return true;
}

export function revokeSession(req: Request): void {
  const rawToken = extractToken(req);
  if (!rawToken) return;
  const targetHash = hashToken(rawToken);
  revokedTokenHashes.add(targetHash);
  try {
    const store = loadStore();
    const before = store.sessions.length;
    store.sessions = store.sessions.filter((s) => s.tokenHash !== targetHash);
    if (store.sessions.length !== before) {
      persistStore(store);
    }
  } catch {
    // in-memory revocation still applies
  }
}

function isSameOrigin(req: Request): boolean {
  // Custom header check (cannot be sent cross-origin without CORS preflight)
  if (req.headers['x-requested-with'] === 'AmerichAdmin') {
    return true;
  }
  const origin = req.headers.origin;
  if (!origin) return true; // Non-browser / same-origin fallback
  try {
    const originHost = new URL(origin).host;
    const forwardedHost = typeof req.headers['x-forwarded-host'] === 'string'
      ? req.headers['x-forwarded-host'].split(',')[0].trim()
      : '';
    const host = req.headers.host || '';
    return originHost === host || (forwardedHost !== '' && originHost === forwardedHost);
  } catch {
    return false;
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!isRequestAuthenticated(req)) {
    res.status(401).json({ error: 'Administrator authentication required.' });
    return;
  }
  const method = req.method.toUpperCase();
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    const authHeader = req.headers.authorization;
    const usingCookie = !(typeof authHeader === 'string' && authHeader.startsWith('Bearer '));
    if (usingCookie && !isSameOrigin(req)) {
      res.status(403).json({ error: 'Cross-origin request rejected.' });
      return;
    }
  }
  next();
}
