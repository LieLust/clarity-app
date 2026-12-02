import { readCookie, SESSION_COOKIE, verify } from '../../lib/session.js';
import { commitFiles, validateFiles } from '../../lib/vault.js';

// Chaque fichier doit porter baseSha (SHA lu) ou null (création). Sinon 409, rien n'est écrit.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST uniquement' });
  if (!verify(readCookie(req, SESSION_COOKIE))) return res.status(401).json({ error: 'Non connecté' });

  const { message, files } = req.body || {};
  const error = validateFiles(files);
  if (error) return res.status(400).json({ error });
  if (!files.every((f) => f.baseSha === null || typeof f.baseSha === 'string')) {
    return res.status(400).json({ error: 'baseSha requis (SHA ou null pour une création)' });
  }
  if (typeof message !== 'string' || !message.trim()) return res.status(400).json({ error: 'Message de commit requis' });

  try {
    const sha = await commitFiles(message, files);
    res.status(200).json({ commit: sha, files: files.length });
  } catch (e) {
    if (e.status === 409) return res.status(409).json({ error: e.message, conflicts: e.conflicts ?? [] });
    res.status(502).json({ error: e.message });
  }
}
