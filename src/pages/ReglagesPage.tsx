import { useState } from 'react';
import { applyTheme, readTheme, type Theme } from '../stores/theme';

// Déconnexion : le cookie de session est expiré côté serveur. La proposition
// d'export des brouillons précédera la purge locale (phase 7).
async function logout() {
  await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
  window.location.reload();
}

export function ReglagesPage() {
  const [theme, setTheme] = useState<Theme>(() => readTheme());
  const choose = (t: Theme) => {
    applyTheme(t);
    setTheme(t);
  };
  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Réglages</h1>
      <fieldset>
        <legend className="text-sm font-medium">Thème</legend>
        <div className="mt-2 flex gap-2">
          {(['clair', 'sombre'] as const).map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={theme === t}
              onClick={() => choose(t)}
              className="rounded-md border border-slate-300 px-3 py-2 text-sm aria-pressed:bg-slate-900 aria-pressed:text-white dark:border-slate-700 dark:aria-pressed:bg-slate-100 dark:aria-pressed:text-slate-900"
            >
              {t === 'clair' ? 'Clair' : 'Sombre'}
            </button>
          ))}
        </div>
      </fieldset>
      <div>
        <button type="button" onClick={logout} className="rounded-md border border-slate-300 px-3 py-2 text-sm dark:border-slate-700">
          Se déconnecter
        </button>
      </div>
    </section>
  );
}
