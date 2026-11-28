'use client';

import { nodeId, root, localizeTree, type Node, type TreeText } from '@fe-grind/dsa/data';
import { Card, SectionTitle } from '@fe-grind/ui';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

/** Every pattern on one sheet: when to spot it, the one-line idea, the template and its questions. */
export function DsaPatterns({ text }: Readonly<{ text?: TreeText }>) {
  const tree = useMemo(() => localizeTree(root, text), [text]);
  const tx = useTranslations('Dsa');
  return (tree.children ?? []).map((cat) => (
    <section key={nodeId(cat)} aria-labelledby={`cat-${nodeId(cat)}`}>
      <SectionTitle id={`cat-${nodeId(cat)}`}>
        {cat.name} <span className="normal-case">({tx('patternCount', { count: cat.children?.length ?? 0 })})</span>
      </SectionTitle>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {(cat.children ?? []).map((p: Node) => (
          <Card key={nodeId(p)} className="flex flex-col gap-1.5 p-4">
            <h3 className="font-semibold">{p.name}</h3>
            {p.spot && <p className="text-sm text-text-muted">{p.spot}</p>}
            {p.memory && <p className="font-mono text-xs text-text-main">{p.memory}</p>}
            {p.code && <pre className="mt-1 rounded-lg bg-code px-3 py-2 font-mono text-xs whitespace-pre-wrap">{p.code}</pre>}
            {p.children && <p className="mt-auto pt-1.5 text-xs text-text-muted">{p.children.map((q) => q.name).join(', ')}</p>}
          </Card>
        ))}
      </div>
    </section>
  ));
}
