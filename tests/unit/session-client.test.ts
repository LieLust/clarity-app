import { describe, expect, it } from 'vitest';
import { fetchSession } from '../../src/hooks/useSession';

const respond = (status: number, body?: unknown) =>
  (async () =>
    new Response(body === undefined ? null : JSON.stringify(body), {
      status,
      headers: { 'content-type': 'application/json' },
    })) as typeof fetch;

describe('fetchSession (client)', () => {
  it('reconnaît une session autorisée', async () => {
    expect(await fetchSession(respond(200, { authenticated: true, login: 'LieLust' }))).toEqual({
      status: 'authenticated',
      login: 'LieLust',
    });
  });

  it('traite 401 comme anonyme', async () => {
    expect(await fetchSession(respond(401, { authenticated: false }))).toEqual({ status: 'anonymous' });
  });

  it('signale une erreur serveur ou réseau sans exposer de détail', async () => {
    expect(await fetchSession(respond(500))).toEqual({ status: 'error' });
    const broken = (async () => {
      throw new TypeError('network');
    }) as typeof fetch;
    expect(await fetchSession(broken)).toEqual({ status: 'error' });
  });

  it('refuse une réponse incomplète', async () => {
    expect(await fetchSession(respond(200, { authenticated: true }))).toEqual({ status: 'anonymous' });
  });
});
