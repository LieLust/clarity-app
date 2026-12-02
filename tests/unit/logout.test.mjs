import { test } from 'node:test';
import assert from 'node:assert/strict';
import handler from '../../api/auth/logout.js';

function fakeRes() {
  const headers = {};
  return {
    headers,
    statusCode: 200,
    body: undefined,
    setHeader(k, v) {
      headers[k] = v;
    },
    status(c) {
      this.statusCode = c;
      return this;
    },
    json(b) {
      this.body = b;
      return this;
    },
    end() {
      return this;
    },
  };
}

test('GET refusé avec 405', () => {
  const res = fakeRes();
  handler({ method: 'GET', headers: {} }, res);
  assert.equal(res.statusCode, 405);
  assert.equal(res.headers.Allow, 'POST');
});

test('POST expire le cookie de session', () => {
  const res = fakeRes();
  handler({ method: 'POST', headers: {} }, res);
  assert.equal(res.statusCode, 204);
  assert.match(res.headers['Set-Cookie'], /^clarity_session=;.*Max-Age=0/);
  assert.match(res.headers['Set-Cookie'], /HttpOnly/);
});
