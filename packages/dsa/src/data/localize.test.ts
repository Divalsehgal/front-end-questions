import { describe, expect, it } from 'vitest';
import { loadTreeText, localizeTree, nodeId, root } from '.';
import type { Node } from './types';

const tree: Node = {
  name: 'DSA',
  children: [{ name: 'Arrays', spot: 'Contiguous', steps: ['a', 'b'], children: [{ name: 'Two Sum', url: 'x', memory: 'map' }] }],
};

describe('localizeTree', () => {
  it('replaces display text by English path and keeps the English name as id', () => {
    const out = localizeTree(tree, { Arrays: { name: 'Массивы', spot: 'Подряд', steps: ['а', 'б'] }, 'Arrays / Two Sum': { memory: 'карта' } });
    const arrays = out.children![0];
    expect([arrays.name, nodeId(arrays), arrays.spot, arrays.steps]).toEqual(['Массивы', 'Arrays', 'Подряд', ['а', 'б']]);
    const q = arrays.children![0];
    expect([q.name, nodeId(q), q.memory]).toEqual(['Two Sum', 'Two Sum', 'карта']);
  });

  it('falls back to English for missing text and steps of the wrong length', () => {
    const arrays = localizeTree(tree, { Arrays: { steps: ['only one'] } }).children![0];
    expect([arrays.name, arrays.steps]).toEqual(['Arrays', ['a', 'b']]);
  });

  it('translates every category and pattern of the real tree, keeping ids unique', async () => {
    for (const locale of ['ru', 'es', 'pt']) {
      const ids: string[] = [];
      const groups: Node[] = [];
      const walk = (n: Node, depth: number) => {
        ids.push(nodeId(n));
        if (depth === 1 || (depth === 2 && !n.url)) groups.push(n);
        n.children?.forEach((c) => walk(c, depth + 1));
      };
      walk(localizeTree(root, await loadTreeText(locale)), 0);
      expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
      // Some names are type names and rightly stay as they are ("HashMap / Set").
      const same = groups.filter((n) => n.name === nodeId(n)).map(nodeId);
      expect(same.length, `${locale} untranslated: ${same.join(', ')}`).toBeLessThan(groups.length / 5);
    }
  });
});
