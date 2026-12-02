export type SessionState =
  | { status: 'loading' }
  | { status: 'authenticated'; login: string }
  | { status: 'anonymous' }
  | { status: 'error' };
