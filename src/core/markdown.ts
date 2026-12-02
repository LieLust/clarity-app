// Moteur Markdown indépendant de React. Principe : le texte brut est conservé ;
// les parseurs ne réécrivent rien, les modifications ne remplacent que les zones touchées.

export interface Split {
  /** Bloc frontmatter brut, délimiteurs compris ('' si absent). */
  frontmatter: string;
  /** Corps après le frontmatter, inchangé. */
  body: string;
}

const FENCE = /^(\s*)(`{3,}|~{3,})/;

/** Découpe le frontmatter sans le réécrire : frontmatter + body === raw. */
export function splitFrontmatter(raw: string): Split {
  const m = /^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/.exec(raw);
  if (!m) return { frontmatter: '', body: raw };
  return { frontmatter: m[0], body: raw.slice(m[0].length) };
}

/** Zones de code (blocs et inline) : leur contenu n'est jamais interprété. */
function codeMask(body: string): boolean[] {
  const mask = new Array<boolean>(body.length).fill(false);
  let fence: string | null = null;
  let pos = 0;
  for (const line of body.split('\n')) {
    const f = FENCE.exec(line);
    if (fence === null && f) fence = f[2][0];
    else if (fence !== null && f && f[2][0] === fence) fence = null;
    else if (fence !== null || f) mask.fill(true, pos, pos + line.length);
    if (fence !== null && !f) mask.fill(true, pos, pos + line.length);
    pos += line.length + 1;
  }
  for (const m of body.matchAll(/`[^`\n]*`/g)) mask.fill(true, m.index!, m.index! + m[0].length);
  return mask;
}

function unmasked(body: string, re: RegExp): RegExpExecArray[] {
  const mask = codeMask(body);
  return [...body.matchAll(re)].filter((m) => !mask[m.index!]) as RegExpExecArray[];
}

/** Tags Obsidian : #tag, avec / et -, au moins un caractère non numérique. */
export function extractTags(body: string): string[] {
  const out = new Set<string>();
  for (const m of unmasked(body, /(?<![\w&#/])#([\p{L}\p{N}_][\p{L}\p{N}_/-]*)/gu)) {
    if (/[\p{L}_/-]/u.test(m[1])) out.add(m[1]);
  }
  return [...out];
}

export interface WikiLink {
  target: string;
  alias?: string;
  heading?: string;
  embed: boolean;
}

/** Liens [[cible#titre|alias]] et intégrations ![[…]]. */
export function extractWikiLinks(body: string): WikiLink[] {
  return unmasked(body, /(!?)\[\[([^[\]|\n]+?)(?:\|([^[\]\n]*))?\]\]/g).map((m) => {
    const [target, heading] = m[2].split(/#(.*)/s);
    const link: WikiLink = { target: target.trim(), embed: m[1] === '!' };
    if (heading) link.heading = heading.trim();
    if (m[3] !== undefined) link.alias = m[3];
    return link;
  });
}

export interface Task {
  line: number;
  done: boolean;
  text: string;
}

/** Tâches « - [ ] » / « - [x] » (listes à puces ou numérotées). */
export function extractTasks(body: string): Task[] {
  const mask = codeMask(body);
  const tasks: Task[] = [];
  let pos = 0;
  body.split('\n').forEach((line, i) => {
    const m = /^\s*(?:[-*+]|\d+[.)])\s+\[([ xX])\]\s?(.*)$/.exec(line);
    if (m && !mask[pos]) tasks.push({ line: i, done: m[1] !== ' ', text: m[2] });
    pos += line.length + 1;
  });
  return tasks;
}

/** Remplace uniquement la ligne ciblée ; tout le reste est octet pour octet identique. */
export function setTaskDone(body: string, line: number, done: boolean): string {
  const lines = body.split('\n');
  const current = lines[line];
  if (current === undefined || !/\[[ xX]\]/.test(current)) throw new Error('Ligne sans tâche');
  lines[line] = current.replace(/\[[ xX]\]/, done ? '[x]' : '[ ]');
  return lines.join('\n');
}
