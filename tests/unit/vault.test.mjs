import { test } from 'node:test';
import assert from 'node:assert/strict';
const { validateFiles } = await import('../../lib/vault.js');

test('lot valide accepté', () => {
  assert.equal(validateFiles([{ path: 'Notes/a.md', content: 'x' }]), null);
});

test('chemins dangereux refusés', () => {
  for (const path of ['/etc/passwd', '../x.md', 'a/../../b.md', '.git/config', 'a\\b.md', 'a//b.md']) {
    assert.notEqual(validateFiles([{ path, content: '' }]), null, path);
  }
});

test('plus de 30 fichiers refusés', () => {
  const files = Array.from({ length: 31 }, (_, i) => ({ path: `f${i}.md`, content: '' }));
  assert.notEqual(validateFiles(files), null);
});

test('lot vide refusé', () => {
  assert.notEqual(validateFiles([]), null);
});
