const REPO = 'LieLust/clarity-vault';
const BRANCH = 'main';
const MAX_FILES = 30;

// Chemins relatifs sûrs uniquement : pas de chemin absolu, pas de « .. », pas de dossier .git.
export function validateFiles(files) {
  if (!Array.isArray(files) || files.length === 0) return 'Aucun fichier';
  if (files.length > MAX_FILES) return `Lot limité à ${MAX_FILES} fichiers`;
  for (const f of files) {
    if (typeof f?.path !== 'string' || typeof f?.content !== 'string') return 'Fichier invalide';
    const parts = f.path.split('/');
    if (f.path.startsWith('/') || f.path.includes('\\') || parts.some((p) => p === '' || p === '..' || p === '.git')) {
      return `Chemin refusé : ${f.path}`;
    }
  }
  return null;
}

async function gh(path, init = {}) {
  const res = await fetch(`https://api.github.com/repos/${REPO}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.VAULT_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      ...init.headers,
    },
  });
  if (!res.ok) throw new Error(`GitHub ${res.status} sur ${path}`);
  return res.json();
}

// Un seul commit pour le lot : blobs -> arbre (base_tree) -> commit -> avance de la branche.
// Pas de force : si la branche a bougé, l'écriture échoue au lieu d'écraser.
export async function commitFiles(message, files) {
  const ref = await gh(`/git/ref/heads/${BRANCH}`);
  const parent = await gh(`/git/commits/${ref.object.sha}`);

  const tree = [];
  for (const f of files) {
    const blob = await gh('/git/blobs', {
      method: 'POST',
      body: JSON.stringify({ content: f.content, encoding: 'utf-8' }),
    });
    tree.push({ path: f.path, mode: '100644', type: 'blob', sha: blob.sha });
  }
  const newTree = await gh('/git/trees', {
    method: 'POST',
    body: JSON.stringify({ base_tree: parent.tree.sha, tree }),
  });
  const commit = await gh('/git/commits', {
    method: 'POST',
    body: JSON.stringify({ message, tree: newTree.sha, parents: [ref.object.sha] }),
  });
  await gh(`/git/refs/heads/${BRANCH}`, {
    method: 'PATCH',
    body: JSON.stringify({ sha: commit.sha, force: false }),
  });
  return commit.sha;
}
