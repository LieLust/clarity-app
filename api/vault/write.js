import { readCookie, SESSION_COOKIE, verify } from '../../lib/session.js';
import { commitFiles, validateFiles } from '../../lib/vault.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST uniquement' });
  if (!verify(readCookie(req, SESSION_COOKIE))) return res.status(401).json({ error: 'Non connecté' });

  const { message, files } = req.body || {};
  const error = validateFiles(files);
  if (error) return res.status(400).json({ error });
  if (typeof message !== 'string' || !message.trim()) return res.status(400).json({ error: 'Message de commit requis' });

  try {
    const sha = await commitFiles(message, files);
    res.status(200).json({ commit: sha, files: files.length });
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
}
