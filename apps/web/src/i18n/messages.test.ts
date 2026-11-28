// Every locale has exactly the English keys, and keeps each message's placeholders and tags,
// so a translation can't drop a {count} or break a <k> tag.
import uiEn from '@fe-grind/ui/messages/en.json';
import uiEs from '@fe-grind/ui/messages/es.json';
import uiPt from '@fe-grind/ui/messages/pt.json';
import uiRu from '@fe-grind/ui/messages/ru.json';
import { describe, expect, it } from 'vitest';
import en from '../../messages/en.json';
import es from '../../messages/es.json';
import pt from '../../messages/pt.json';
import ru from '../../messages/ru.json';

type Tree = { [k: string]: string | Tree };
const flat = (t: Tree, prefix = ''): Record<string, string> =>
  Object.fromEntries(Object.entries(t).flatMap(([k, v]) => (typeof v === 'string' ? [[prefix + k, v]] : Object.entries(flat(v, `${prefix}${k}.`)))));
// Top-level {name} arguments and <tag>s; plural/select branches are free to differ per language.
const shape = (msg: string) => {
  const args = new Set<string>();
  let depth = 0;
  for (const m of msg.matchAll(/[{}]|<\/?(\w+)>/g)) {
    if (m[0] === '{') {
      if (depth === 0) args.add(/^\{\s*(\w+)/.exec(msg.slice(m.index))?.[1] ?? '');
      depth++;
    } else if (m[0] === '}') depth--;
    else if (depth === 0) args.add(m[0]);
  }
  return [...args].sort();
};

describe.each([
  ['app', en, { ru, es, pt }],
  ['ui', uiEn, { ru: uiRu, es: uiEs, pt: uiPt }],
])('%s messages', (_, base, locales) => {
  const english = flat(base as Tree);
  it.each(Object.entries(locales))('%s has the English keys, placeholders and tags', (_, messages) => {
    const other = flat(messages as Tree);
    expect(Object.keys(other).sort()).toEqual(Object.keys(english).sort());
    for (const [key, msg] of Object.entries(english)) expect(shape(other[key]), key).toEqual(shape(msg));
  });
});
