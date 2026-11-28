// Translations of the pattern tree, keyed by each node's English path below the root
// ("Arrays / Two Pointers / Opposite Ends"). Question names (LeetCode titles) stay English.
import es from './locales/es.json';
import ru from './locales/ru.json';
import type { Node } from './types';

export type NodeText = { name?: string; memory?: string; spot?: string; steps?: string[] };

// shortcut: both locales ship in the DSA pages' bundle (~30 KB each); split per locale if more are added.
const TEXT: Record<string, Record<string, NodeText>> = { es, ru };

/** The tree with display text in `locale`. Every node keeps its English name as `id` (saved progress and keys use it). */
export function localizeTree(n: Node, text: Record<string, NodeText> | undefined, path: string[] = []): Node {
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

const cache = new Map<string, Node>();

export function rootIn(root: Node, locale: string): Node {
  let tree = cache.get(locale);
  if (!tree) cache.set(locale, (tree = localizeTree(root, TEXT[locale])));
  return tree;
}

/** The stable key of a node: its English name. */
export const nodeId = (n: Node) => n.id ?? n.name;
