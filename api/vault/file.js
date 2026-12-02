import { readCookie, SESSION_COOKIE, verify } from '../../lib/session.js';
import { readFile } from '../../lib/vault.js';

// Lecture d'une note : contenu + SHA de version (à renvoyer comme baseSha à l'écriture).
export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'GET uniquement' });
  if (!verify(readCookie(req, SESSION_COOKIE))) return res.status(401).json({ error: 'Non connecté' });
  try {
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json(await readFile(String(req.query?.path ?? '')));
  } catch (e) {
    res.status(e.status === 400 || e.status === 422 ? e.status : 502).json({ error: e.message });
  }
}
