import { readCookie, SESSION_COOKIE, verify } from '../lib/session.js';

export default function handler(req, res) {
  const session = verify(readCookie(req, SESSION_COOKIE));
  if (!session) return res.status(401).json({ authenticated: false });
  res.status(200).json({ authenticated: true, login: session.login });
}
