import { createHmac, timingSafeEqual, randomBytes } from 'node:crypto';

const SESSION_MS = 24 * 60 * 60 * 1000;

export function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error('SESSION_SECRET manquant ou trop court');
  return s;
}

function mac(data) {
  return createHmac('sha256', secret()).update(data).digest('base64url');
}

// Jeton signé : base64url(JSON) + '.' + HMAC. Aucune donnée secrète dans le cookie.
export function sign(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${body}.${mac(body)}`;
}

export function verify(token) {
  if (typeof token !== 'string') return null;
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;
  const expected = Buffer.from(mac(body));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  const payload = JSON.parse(Buffer.from(body, 'base64url').toString());
  if (!payload.exp || Date.now() > payload.exp) return null;
  return payload;
}

export function newSession(user) {
  return sign({ id: user.id, login: user.login, exp: Date.now() + SESSION_MS });
}

export function newState() {
  return randomBytes(16).toString('hex');
}

export function readCookie(req, name) {
  const header = req.headers.cookie || '';
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return v.join('=');
  }
  return undefined;
}

export function setCookie(res, name, value, maxAgeSeconds) {
  res.setHeader(
    'Set-Cookie',
    `${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAgeSeconds}`,
  );
}

export const SESSION_COOKIE = 'clarity_session';
export const STATE_COOKIE = 'clarity_oauth_state';
export const SESSION_SECONDS = SESSION_MS / 1000;
