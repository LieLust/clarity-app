import { timingSafeEqual } from 'node:crypto';
import {
  newSession, readCookie, setCookie, SESSION_COOKIE, SESSION_SECONDS, STATE_COOKIE,
} from '../../lib/session.js';

function sameText(a, b) {
  const x = Buffer.from(String(a || ''));
  const y = Buffer.from(String(b || ''));
  return x.length > 0 && x.length === y.length && timingSafeEqual(x, y);
}

export default async function handler(req, res) {
  const { code, state } = req.query;
  if (!code || !sameText(state, readCookie(req, STATE_COOKIE))) {
    return res.status(400).send('État OAuth invalide');
  }
  setCookie(res, STATE_COOKIE, '', 0);

  // Échange du code contre un jeton : le jeton n'est gardé qu'en mémoire, le temps de l'appel.
  const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: process.env.GITHUB_CLIENT_ID,
      client_secret: process.env.GITHUB_CLIENT_SECRET,
      code,
    }),
  });
  const tokenData = await tokenRes.json();
  const token = tokenData.access_token;
  if (!token) {
    // Diagnostic : message d'erreur GitHub (ne contient pas le secret).
    return res.status(401).send('Échec de l’authentification GitHub : ' + (tokenData.error_description || tokenData.error || tokenRes.status));
  }

  const userRes = await fetch('https://api.github.com/user', {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' },
  });
  const user = await userRes.json();

  // Liste blanche par identifiant numérique (le login peut changer).
  if (!user.id || String(user.id) !== String(process.env.ALLOWED_GITHUB_ID)) {
    return res.status(403).send('Accès refusé');
  }

  setCookie(res, SESSION_COOKIE, newSession(user), SESSION_SECONDS);
  res.redirect(302, '/api/me');
}
