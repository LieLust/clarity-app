import { test } from 'node:test';
import assert from 'node:assert/strict';
const { findConflicts, currentShas, validatePath, readFile } = await import('../../lib/vault.js');

test('version de base identique : aucun conflit', () => {
  const shas = currentShas([{ path: 'a.md', type: 'blob', sha: 'S1' }]);
  assert.deepEqual(findConflicts([{ path: 'a.md', baseSha: 'S1' }], shas), []);
});

test('version modifiée sur la branche : conflit, rien d’écrasé', () => {
  const shas = currentShas([{ path: 'a.md', type: 'blob', sha: 'S2' }]);
  assert.deepEqual(findConflicts([{ path: 'a.md', baseSha: 'S1' }], shas), ['a.md']);
});

test('création : baseSha null exige que le fichier n’existe pas', () => {
  const shas = currentShas([{ path: 'a.md', type: 'blob', sha: 'S1' }]);
  assert.deepEqual(findConflicts([{ path: 'b.md', baseSha: null }], shas), []);
  assert.deepEqual(findConflicts([{ path: 'a.md', baseSha: null }], shas), ['a.md']);
});

test('absence de baseSha sur un fichier existant : conflit (jamais d’écrasement implicite)', () => {
  const shas = currentShas([{ path: 'a.md', type: 'blob', sha: 'S1' }]);
  assert.deepEqual(findConflicts([{ path: 'a.md' }], shas), ['a.md']);
});

test('les dossiers ne comptent pas dans les SHA', () => {
  assert.equal(currentShas([{ path: 'd', type: 'tree', sha: 'T' }]).size, 0);
});

test('chemins sûrs et dangereux', () => {
  assert.equal(validatePath('Notes/a.md'), true);
  assert.equal(validatePath('./a.md'), false);
  assert.equal(validatePath('a/./b.md'), false);
  assert.equal(validatePath(''), false);
});

test('lecture refusée pour un chemin dangereux (sans appel réseau)', async () => {
  await assert.rejects(readFile('../secret'), (e) => e.status === 400);
});

test('commitFiles : conflit détecté avant toute création de blob ou de commit', async (t) => {
  const { commitFiles } = await import('../../lib/vault.js');
  const calls = [];
  const original = globalThis.fetch;
  process.env.VAULT_TOKEN = 'test-token';
  globalThis.fetch = async (url, init = {}) => {
    calls.push(`${init.method ?? 'GET'} ${url}`);
    const json = (b) => new Response(JSON.stringify(b), { status: 200, headers: { 'content-type': 'application/json' } });
    if (url.endsWith('/git/ref/heads/main')) return json({ object: { sha: 'C1' } });
    if (url.endsWith('/git/commits/C1')) return json({ tree: { sha: 'T1' } });
    if (url.includes('/git/trees/T1')) return json({ truncated: false, tree: [{ path: 'a.md', type: 'blob', sha: 'NEW' }] });
    throw new Error('appel inattendu ' + url);
  };
  t.after(() => {
    globalThis.fetch = original;
  });
  await assert.rejects(commitFiles('m', [{ path: 'a.md', content: 'x', baseSha: 'OLD' }]), (e) => e.status === 409 && e.conflicts[0] === 'a.md');
  assert.equal(calls.some((c) => c.startsWith('POST')), false);
});
