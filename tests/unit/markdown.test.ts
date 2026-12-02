import { describe, expect, it } from 'vitest';
import { extractTags, extractTasks, extractWikiLinks, setTaskDone, splitFrontmatter } from '../../src/core/markdown';

const sample = `---
titre: "Note"
champ_inconnu: [a, b]
# commentaire conservé
---
Texte #projet/alpha et #2024 et lien [[Cible#Partie|Alias]].
\`#pas-un-tag\` ![[image.png]]

\`\`\`
#dans-code [[pas-lien]]
\`\`\`
- [ ] à faire
- [x] fait
1. [X] numéroté
`;

describe('frontmatter', () => {
  it('conserve le bloc et le corps octet pour octet', () => {
    const s = splitFrontmatter(sample);
    expect(s.frontmatter + s.body).toBe(sample);
    expect(s.frontmatter.startsWith('---\n')).toBe(true);
    expect(s.frontmatter).toContain('champ_inconnu: [a, b]');
  });

  it('sans frontmatter, tout est corps', () => {
    expect(splitFrontmatter('# Titre')).toEqual({ frontmatter: '', body: '# Titre' });
  });
});

describe('tags', () => {
  it('extrait les tags hors code, ignore les nombres purs', () => {
    const tags = extractTags(splitFrontmatter(sample).body);
    expect(tags).toEqual(['projet/alpha']);
  });
});

describe('liens wiki', () => {
  it('lit cible, titre, alias et intégrations hors code', () => {
    const links = extractWikiLinks(splitFrontmatter(sample).body);
    expect(links).toEqual([
      { target: 'Cible', heading: 'Partie', alias: 'Alias', embed: false },
      { target: 'image.png', embed: true },
    ]);
  });
});

describe('tâches', () => {
  it('lit les cases hors code, puces et numérotées', () => {
    const tasks = extractTasks(splitFrontmatter(sample).body);
    expect(tasks.map((t) => [t.done, t.text])).toEqual([
      [false, 'à faire'],
      [true, 'fait'],
      [true, 'numéroté'],
    ]);
  });

  it('modifie seulement la ligne cochée', () => {
    const body = splitFrontmatter(sample).body;
    const next = setTaskDone(body, body.split('\n').findIndex((l) => l.includes('à faire')), true);
    expect(next.split('\n').filter((l, i) => l !== body.split('\n')[i]).length).toBe(1);
    expect(next).toContain('- [x] à faire');
    expect(() => setTaskDone(body, 0, true)).toThrow();
  });
});
