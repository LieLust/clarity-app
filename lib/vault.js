const REPO = 'LieLust/clarity-vault';
const BRANCH = 'main';
const MAX_FILES = 30;

// Chemins relatifs sûrs uniquement : pas de chemin absolu, pas de « .. », pas de dossier .git.
export function validatePath(path) {
  if (typeof path !== 'string' || path === '' || path.startsWith('/') || path.includes('\\')) return false;
  return path.split('/').every((p) => p !== '' && p !== '.' && p !== '..' && p !== '.git');
}

export function validateFiles(files) {
  if (!Array.isArray(files) || files.length === 0) return 'Aucun fichier';
  if (files.length > MAX_FILES) return `Lot limité à ${MAX_FILES} fichiers`;
  for (const f of files) {
    if (typeof f?.content !== 'string') return 'Fichier invalide';
    if (!validatePath(f.path)) return `Chemin refusé : ${f.path}`;
  }
  return null;
}

// Liste des fichiers versionnés (blobs) à partir de l'arbre du commit donné.
export function currentShas(entries) {
  return new Map(entries.filter((e) => e.type === 'blob').map((e) => [e.path, e.sha]));
}

// Conflit = la version attendue (baseSha, null pour un fichier nouveau) ne correspond plus à la branche.
// Retourne les chemins en conflit ; liste vide = écriture autorisée.
export function findConflicts(files, shas) {
  return files.filter((f) => (f.baseSha ?? null) !== (shas.get(f.path) ?? null)).map((f) => f.path);
}

function conflictError(paths) {
  const err = new Error('Conflit : la version attendue ne correspond plus à la branche');
  err.status = 409;
  err.conflicts = paths;
  return err;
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
  if (!res.ok) {
    const err = new Error(`GitHub ${res.status} sur ${path}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

// Dépôt vide : l'API Git renvoie 409/404 sur la ref.
async function headRef() {
  try {
    return await gh(`/git/ref/heads/${BRANCH}`);
  } catch (e) {
    if (e.status === 409 || e.status === 404) return null;
    throw e;
  }
}

// Lecture d'un fichier : contenu UTF-8 et SHA blob (version de base pour l'écriture).
export async function readFile(path) {
  if (!validatePath(path)) throw Object.assign(new Error('Chemin refusé'), { status: 400 });
  const encoded = path.split('/').map(encodeURIComponent).join('/');
  const file = await gh(`/contents/${encoded}?ref=${BRANCH}`);
  if (file.type !== 'file' || file.encoding !== 'base64') {
    throw Object.assign(new Error('Fichier non lisible'), { status: 422 });
  }
  return { path, sha: file.sha, size: file.size, content: Buffer.from(file.content, 'base64').toString('utf8') };
}

// Arbre complet du coffre à la branche courante.
export async function listFiles() {
  const head = await headRef();
  if (!head) return { commit: null, files: [] };
  const commit = await gh(`/git/commits/${head.object.sha}`);
  const tree = await gh(`/git/trees/${commit.tree.sha}?recursive=1`);
  if (tree.truncated) throw Object.assign(new Error('Arbre trop volumineux pour une lecture complète'), { status: 422 });
  const files = tree.tree.filter((e) => e.type === 'blob').map((e) => ({ path: e.path, sha: e.sha, size: e.size }));
  return { commit: head.object.sha, files };
}

// Un seul commit pour le lot : contrôle des versions de base -> blobs -> arbre (base_tree) -> commit -> ref.
// Pas de force : si la branche a bougé, l'écriture échoue au lieu d'écraser.
export async function commitFiles(message, files) {
  const head = await headRef();
  if (!head) {
    // Premier fichier via l'API Contents (crée la branche), puis le reste du lot suit le flux normal.
    if (files.some((f) => f.baseSha)) throw conflictError(files.filter((f) => f.baseSha).map((f) => f.path));
    const [first, ...rest] = files;
    const init = await gh(`/contents/${first.path}`, {
      method: 'PUT',
      body: JSON.stringify({ message, content: Buffer.from(first.content).toString('base64'), branch: BRANCH }),
    });
    if (rest.length === 0) return init.commit.sha;
    return commitFiles(message, rest.map((f) => ({ ...f, baseSha: null })));
  }
  const parent = await gh(`/git/commits/${head.object.sha}`);

  const parentTree = await gh(`/git/trees/${parent.tree.sha}?recursive=1`);
  if (parentTree.truncated) throw Object.assign(new Error('Arbre trop volumineux'), { status: 422 });
  const conflicts = findConflicts(files, currentShas(parentTree.tree));
  if (conflicts.length > 0) throw conflictError(conflicts);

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
    body: JSON.stringify({ message, tree: newTree.sha, parents: [head.object.sha] }),
  });
  try {
    await gh(`/git/refs/heads/${BRANCH}`, {
      method: 'PATCH',
      body: JSON.stringify({ sha: commit.sha, force: false }),
    });
  } catch (e) {
    // Branche avancée entre-temps : GitHub refuse sans force (422) -> conflit, rien n'est écrasé.
    if (e.status === 422) throw conflictError(files.map((f) => f.path));
    throw e;
  }
  return commit.sha;
}
