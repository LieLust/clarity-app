// Génère le corpus synthétique de compatibilité (P0-4) : 11 .base et 11 .canvas.
// Aucune donnée personnelle. Sans dépendance. Usage : node scripts/generate-corpus.mjs
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = new URL('../tests/fixtures/compat/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(dir, { recursive: true });

const base = {
  'base-01-table.base': 'views:\n  - type: table\n    name: Test\n    filters:\n      and:\n        - file.hasTag("x")\n',
  'base-02-list-unknown.base': 'views:\n  - type: list\n    name: Liste\n    x-custom: keep\n',
  'base-03-cards-order.base': 'views:\n  - type: cards\n    name: Cartes\n    order:\n      - file.name\n      - note.status\n',
  'base-04-kanban.base': 'views:\n  - type: kanban\n    name: Kanban\n    groupBy:\n      property: note.status\n',
  'base-05-map-readonly.base': 'views:\n  - type: map\n    name: Carte\n    lat: note.lat\n    lng: note.lng\n',
  'base-06-sort-limit.base': 'views:\n  - type: table\n    name: Tri\n    sort:\n      - property: file.name\n        direction: ASC\n    limit: 10\n',
  'base-07-or-not.base': 'views:\n  - type: table\n    name: Logique\n    filters:\n      or:\n        - file.hasTag("a")\n        - not:\n            - file.hasTag("b")\n',
  'base-08-formulas.base': 'formulas:\n  days: \'if(file.hasTag("x"), 1, 0)\'\nviews:\n  - type: table\n    name: Formules\n',
  'base-09-summaries.base': 'views:\n  - type: table\n    name: Agregats\n    summaries:\n      total: sum\n',
  'base-10-unknown-nested.base': 'views:\n  - type: table\n    name: Imbrique\n    extra:\n      deep:\n        value: [1, 2, 3]\n',
  'base-11-empty-views.base': 'views: []\n',
};

const node = (id, extra = {}) => ({ id, type: 'text', text: '', x: 0, y: 0, width: 200, height: 100, ...extra });
const canvas = {
  'canvas-01-minimal.canvas': { nodes: [node('n1')], edges: [] },
  'canvas-02-file-link.canvas': { nodes: [node('n1', { type: 'file', file: 'a.md' }), node('n2', { type: 'link', url: 'https://example.com' })], edges: [] },
  'canvas-03-edge-label.canvas': { nodes: [node('n1'), node('n2', { x: 300 })], edges: [{ id: 'e1', fromNode: 'n1', toNode: 'n2', label: 'lien', color: '1' }] },
  'canvas-04-group.canvas': { nodes: [{ id: 'g1', type: 'group', x: 0, y: 0, width: 400, height: 300, label: 'Zone' }], edges: [] },
  'canvas-05-unknown-fields.canvas': { nodes: [node('n1', { 'x-custom': { keep: true } })], edges: [], 'x-top': 1 },
  'canvas-06-many-nodes.canvas': { nodes: Array.from({ length: 50 }, (_, i) => node(`n${i}`, { x: (i % 10) * 220, y: Math.floor(i / 10) * 120 })), edges: [] },
  'canvas-07-unicode.canvas': { nodes: [node('n1', { text: 'Déjà « vu » — ✓' })], edges: [] },
  'canvas-08-negative.canvas': { nodes: [node('n1', { x: -500, y: -200 })], edges: [] },
  'canvas-09-sides.canvas': { nodes: [node('n1'), node('n2', { x: 300 })], edges: [{ id: 'e1', fromNode: 'n1', fromSide: 'right', toNode: 'n2', toSide: 'left', toEnd: 'arrow' }] },
  'canvas-10-empty.canvas': { nodes: [], edges: [] },
  'canvas-11-color.canvas': { nodes: [node('n1', { color: '4' })], edges: [] },
};

const manifest = {};
const write = (name, content) => {
  writeFileSync(join(dir, name), content);
  manifest[name] = { bytes: Buffer.byteLength(content), sha256: createHash('sha256').update(content).digest('hex') };
};
for (const [name, content] of Object.entries(base)) write(name, content);
for (const [name, obj] of Object.entries(canvas)) write(name, JSON.stringify(obj) + '\n');
writeFileSync(join(dir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`${Object.keys(manifest).length} fichiers générés dans ${dir}`);
