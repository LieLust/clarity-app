import { readCookie, SESSION_COOKIE, verify } from '../../lib/session.js';
import { listFiles } from '../../lib/vault.js';

// Liste des fichiers du coffre à la branche courante (chemin, SHA, taille).
export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'GET uniquement' });
  if (!verify(readCookie(req, SESSION_COOKIE))) return res.status(401).json({ error: 'Non connecté' });
  try {
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json(await listFiles());
  } catch (e) {
    res.status(e.status === 422 ? 422 : 502).json({ error: e.message });
  }
}
