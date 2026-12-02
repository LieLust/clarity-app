import { SESSION_COOKIE, setCookie } from '../../lib/session.js';

// Déconnexion : POST seul (cookie SameSite=Lax), expiration immédiate du cookie de session.
export default function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Méthode non autorisée' });
  }
  setCookie(res, SESSION_COOKIE, '', 0);
  res.status(204).end();
}
