// Translations of the pattern tree, keyed by each node's English path below the root
// ("Arrays / Two Pointers / Opposite Ends"). Question names (LeetCode titles) stay English.
import type { Node } from './types';

export type NodeText = { name?: string; memory?: string; spot?: string; steps?: string[] };
export type TreeText = Record<string, NodeText>;

// One chunk per language, loaded by the server page and passed down, so a page ships only its own language.
const LOADERS: Record<string, () => Promise<{ default: TreeText }>> = {
  es: () => import('./locales/es.json'),
  pt: () => import('./locales/pt.json'),
  ru: () => import('./locales/ru.json'),
};

/** The tree's display text in `locale`; undefined for English (or an unknown locale). */
export const loadTreeText = async (locale: string): Promise<TreeText | undefined> => (await LOADERS[locale]?.())?.default;

/** The tree with display text in `locale`. Every node keeps its English name as `id` (saved progress and keys use it). */
export function localizeTree(n: Node, text: TreeText | undefined, path: string[] = []): Node {
  const p = path.length || n.name !== 'DSA' ? [...path, n.name] : [];
  return { ...applyText(n, p.length ? text?.[p.join(' / ')] : undefined), children: n.children?.map((c) => localizeTree(c, text, p)) };
}

function applyText(n: Node, t: NodeText = {}): Node {
  return {
    ...n,
    id: n.id ?? n.name,
    name: t.name ?? n.name,
    memory: t.memory ?? n.memory,
    spot: t.spot ?? n.spot,
    steps: n.steps && t.steps?.length === n.steps.length ? t.steps : n.steps,
  };
}

/** The stable key of a node: its English name. */
export const nodeId = (n: Node) => n.id ?? n.name;
