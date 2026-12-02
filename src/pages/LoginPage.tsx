export function LoginPage({ error }: { error: boolean }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-semibold">Clarity</h1>
      <p className="text-slate-600 dark:text-slate-400">Accès privé réservé au compte autorisé.</p>
      {error && <p role="alert" className="text-sm text-red-600">Impossible de vérifier la session.</p>}
      <a href="/api/auth/login" className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white dark:bg-slate-100 dark:text-slate-900">
        Se connecter avec GitHub
      </a>
    </main>
  );
}
