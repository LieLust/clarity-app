import { NavLink, Outlet } from 'react-router-dom';

const ITEMS = [
  { to: '/accueil', label: 'Accueil' },
  { to: '/coffre', label: 'Coffre' },
  { to: '/reglages', label: 'Réglages' },
];

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-2 text-sm font-medium ${
    isActive
      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
  }`;

export function AppLayout({ login }: { login: string }) {
  return (
    <div className="flex min-h-dvh bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <aside className="hidden w-56 shrink-0 flex-col gap-1 border-r border-slate-200 p-4 md:flex dark:border-slate-800">
        <span className="mb-4 px-3 text-lg font-semibold">Clarity</span>
        <nav aria-label="Navigation principale" className="flex flex-col gap-1">
          {ITEMS.map((i) => (
            <NavLink key={i.to} to={i.to} className={linkClass}>
              {i.label}
            </NavLink>
          ))}
        </nav>
        <span className="mt-auto px-3 text-xs text-slate-500">{login}</span>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <main className="flex-1 overflow-y-auto p-4 pb-20 md:p-8 md:pb-8">
          <Outlet />
        </main>
        <nav
          aria-label="Navigation mobile"
          className="fixed inset-x-0 bottom-0 flex justify-around border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden dark:border-slate-800 dark:bg-slate-950"
        >
          {ITEMS.map((i) => (
            <NavLink key={i.to} to={i.to} className={linkClass}>
              {i.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}
