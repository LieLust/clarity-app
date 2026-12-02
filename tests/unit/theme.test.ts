import { describe, expect, it } from 'vitest';
import { applyTheme, readTheme } from '../../src/stores/theme';

const memory = (initial: Record<string, string> = {}) => {
  const data = { ...initial };
  return {
    getItem: (k: string) => (k in data ? data[k] : null),
    setItem: (k: string, v: string) => {
      data[k] = v;
    },
    data,
  };
};

describe('thème', () => {
  it('vaut clair par défaut et lit la préférence sombre enregistrée', () => {
    expect(readTheme(memory())).toBe('clair');
    expect(readTheme(memory({ 'clarity.theme': 'sombre' }))).toBe('sombre');
    expect(readTheme(memory({ 'clarity.theme': 'n-importe-quoi' }))).toBe('clair');
  });

  it('applique la classe dark et persiste le choix', () => {
    const classes = new Set<string>();
    const root = {
      classList: {
        toggle: (c: string, on: boolean) => (on ? classes.add(c) : classes.delete(c)),
      },
    } as unknown as HTMLElement;
    const store = memory();
    applyTheme('sombre', root, store);
    expect(classes.has('dark')).toBe(true);
    expect(store.data['clarity.theme']).toBe('sombre');
    applyTheme('clair', root, store);
    expect(classes.has('dark')).toBe(false);
  });
});
