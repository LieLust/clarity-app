import { newState, setCookie, STATE_COOKIE } from '../../lib/session.js';

export default function handler(req, res) {
  if (!process.env.GITHUB_CLIENT_ID) return res.status(500).send('Configuration manquante');
  const state = newState();
  setCookie(res, STATE_COOKIE, state, 600);
  const params = new URLSearchParams({
    client_id: process.env.GITHUB_CLIENT_ID,
    state,
    allow_signup: 'false',
  });
  res.redirect(302, `https://github.com/login/oauth/authorize?${params}`);
}
