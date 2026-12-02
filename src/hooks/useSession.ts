import { useEffect, useState } from 'react';
import type { SessionState } from '../types/session';

// Lit l'état de session côté serveur ; le client ne reçoit jamais de secret.
export async function fetchSession(fetchImpl: typeof fetch = fetch): Promise<SessionState> {
  try {
    const res = await fetchImpl('/api/me', { credentials: 'same-origin', cache: 'no-store' });
    if (res.status === 401) return { status: 'anonymous' };
    if (!res.ok) return { status: 'error' };
    const body = (await res.json()) as { authenticated?: boolean; login?: string };
    return body.authenticated && typeof body.login === 'string'
      ? { status: 'authenticated', login: body.login }
      : { status: 'anonymous' };
  } catch {
    return { status: 'error' };
  }
}

export function useSession(): SessionState {
  const [state, setState] = useState<SessionState>({ status: 'loading' });
  useEffect(() => {
    let active = true;
    fetchSession().then((s) => active && setState(s));
    return () => {
      active = false;
    };
  }, []);
  return state;
}
