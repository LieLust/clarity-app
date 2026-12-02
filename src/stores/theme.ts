export type Theme = 'clair' | 'sombre';

const KEY = 'clarity.theme';

export function readTheme(storage: Pick<Storage, 'getItem'> = localStorage): Theme {
  return storage.getItem(KEY) === 'sombre' ? 'sombre' : 'clair';
}

export function applyTheme(theme: Theme, root: HTMLElement = document.documentElement, storage: Pick<Storage, 'setItem'> = localStorage): void {
  root.classList.toggle('dark', theme === 'sombre');
  storage.setItem(KEY, theme);
}
