import { test } from 'node:test';
import assert from 'node:assert/strict';

process.env.SESSION_SECRET = 'x'.repeat(32);
const { sign, verify, newSession } = await import('../../lib/session.js');

test('jeton valide accepté', () => {
  const token = newSession({ id: 1, login: 'a' });
  assert.equal(verify(token).login, 'a');
});

test('jeton altéré refusé', () => {
  const token = newSession({ id: 1, login: 'a' });
  const [body, sig] = token.split('.');
  const forged = Buffer.from(JSON.stringify({ id: 2, login: 'b', exp: Date.now() + 1e6 })).toString('base64url');
  assert.equal(verify(`${forged}.${sig}`), null);
  assert.equal(verify(`${body}.AAAA`), null);
});

test('jeton expiré refusé', () => {
  assert.equal(verify(sign({ id: 1, login: 'a', exp: Date.now() - 1 })), null);
});

test('absence de cookie refusée', () => {
  assert.equal(verify(undefined), null);
});
