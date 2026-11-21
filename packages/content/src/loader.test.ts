// The on-demand subject chunks. Each test imports a fresh loader (vi.resetModules), so it starts
// empty instead of with the whole bank that the test setup provides.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BANK_ENTRIES } from './bank';
import type * as Loader from './loader';

let loader: typeof Loader;
beforeEach(async () => {
  vi.resetModules();
  loader = await import('./loader');
});

const react = BANK_ENTRIES.find((e) => e.subject.slug === 'react')!;

describe('loadSubject', () => {
  it('loads one subject in full, then reads it synchronously', async () => {
    expect(loader.loadedSubject('react')).toBeUndefined();
    expect(loader.fullEntry(react.key)).toBeUndefined();
    const subject = await loader.loadSubject('react');
    expect(subject?.slug).toBe('react');
    expect(loader.loadedSubject('react')).toBe(subject);
    expect(loader.fullEntry(react.key)?.q).toEqual(react.q);
    expect(loader.loadedSubject('javascript')).toBeUndefined();
    expect(await loader.loadSubject('react')).toBe(subject);
  });

  it('shares one request between concurrent callers', async () => {
    const [a, b] = await Promise.all([loader.loadSubject('css'), loader.loadSubject('css')]);
    expect(a).toBe(b);
  });

  it('resolves undefined for an unknown subject', async () => {
    expect(await loader.loadSubject('nope')).toBeUndefined();
  });

  it('has exactly one chunk per subject', () => {
    expect(Object.keys(loader.SUBJECT_CHUNKS).sort()).toEqual([...new Set(BANK_ENTRIES.map((e) => e.subject.slug))].sort());
  });

  it('has a chunk for every subject in the manifest', async () => {
    const all = await loader.loadAllSubjects();
    expect(all.map((s) => s?.slug)).toEqual([...new Set(BANK_ENTRIES.map((e) => e.subject.slug))]);
  });
});

describe('subjectForPath', () => {
  it('names the subject of a question page only', () => {
    expect(loader.subjectForPath('/q/react/h-17/')).toBe('react');
    expect(loader.subjectForPath('/q/react/h-17')).toBe('react');
    expect(loader.subjectForPath('/q/nope/x/')).toBeUndefined();
    expect(loader.subjectForPath('/s/react/')).toBeUndefined();
    expect(loader.subjectForPath('/')).toBeUndefined();
  });
});

describe('translated subjects', () => {
  it('loads a locale over the English subject, cached apart from it', async () => {
    const { LOCALE_CHUNKS } = await import('./locales');
    LOCALE_CHUNKS.fr = { react: () => Promise.resolve({ default: { title: 'React (fr)', questions: { [react.q.id]: { title: 'Bonjour' } } } }) };
    try {
      const fr = await loader.loadSubject('react', 'fr');
      expect(fr?.title).toBe('React (fr)');
      expect(loader.loadedSubject('react')?.title).not.toBe('React (fr)');
      expect(loader.loadedSubject('react', 'fr')).toBe(fr);
      expect(loader.fullEntry(react.key, 'fr')?.q.title).toBe('Bonjour');
      // A locale without a file for the subject reads English.
      expect(await loader.loadSubject('css', 'fr')).toBe(loader.loadedSubject('css'));
    } finally {
      delete LOCALE_CHUNKS.fr;
    }
  });
});
