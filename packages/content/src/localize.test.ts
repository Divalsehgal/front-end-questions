import { describe, expect, it } from 'vitest';
import { BANK, BANK_ENTRIES } from './bank';
import { LOCALE_CHUNKS } from './locales';
import { contentText, localizeSubject, overrideProblems, titlesOf, type SubjectOverrides } from './localize';
import type { QuizQuestion } from './types';

const quiz = BANK_ENTRIES.find((e) => e.q.kind === 'quiz')!;
const q = quiz.q as QuizQuestion;
const subject = quiz.subject;

describe('localizeSubject', () => {
  it('replaces prose and keeps structure, code and answers', () => {
    const o: SubjectOverrides = {
      title: 'Titre',
      topics: { [quiz.topic.slug]: 'Sujet' },
      questions: { [q.id]: { title: 'Question', prompt: 'Énoncé', options: q.options.map((_, i) => `option ${i}`) } },
    };
    const out = localizeSubject(subject, o);
    expect(out.title).toBe('Titre');
    expect(out.blurb).toBe(subject.blurb);
    const topic = out.topics.find((t) => t.slug === quiz.topic.slug)!;
    expect(topic.title).toBe('Sujet');
    const lq = topic.questions.find((x) => x.id === q.id) as QuizQuestion;
    expect(lq).toMatchObject({ title: 'Question', prompt: 'Énoncé', answer: q.answer, why: q.why });
    expect(lq.code).toBe(q.code);
    expect(lq.options).toEqual(q.options.map((_, i) => `option ${i}`));
    expect(subject.title).not.toBe('Titre'); // the English bank is untouched
  });

  it('ignores lists of the wrong length and fields that are not prose', () => {
    const o = { questions: { [q.id]: { options: ['only one'], answer: 3, code: 'evil()' } } } as unknown as SubjectOverrides;
    const lq = localizeSubject(subject, o)
      .topics.flatMap((t) => t.questions)
      .find((x) => x.id === q.id) as QuizQuestion;
    expect(lq).toEqual(q);
  });

  it('returns the subject itself without overrides', () => {
    expect(localizeSubject(subject, undefined)).toBe(subject);
  });
});

describe('overrideProblems', () => {
  it('reports stale ids, untranslatable fields and wrong list lengths', () => {
    const o = {
      topics: { gone: 'x' },
      questions: { gone: { title: 'x' }, [q.id]: { options: ['one'], answer: 1 } },
    } as unknown as SubjectOverrides;
    expect(overrideProblems(subject, o)).toEqual([
      'unknown topic "gone"',
      'unknown question "gone"',
      `${q.id}.options: needs ${q.options.length} entries`,
      `${q.id}.answer: not translatable`,
    ]);
  });

  it('passes for every translation file', async () => {
    for (const [locale, chunks] of Object.entries(LOCALE_CHUNKS))
      for (const [slug, chunk] of Object.entries(chunks)) {
        const en = BANK.find((s) => s.slug === slug);
        expect(en, `${locale}/${slug}: no such subject`).toBeDefined();
        expect(overrideProblems(en!, (await chunk()).default), `${locale}/${slug}`).toEqual([]);
      }
  });
});

describe('titles', () => {
  it('looks up translated titles and falls back to English', () => {
    const ct = contentText(titlesOf({ [subject.slug]: { title: 'Titre', topics: { [quiz.topic.slug]: 'Sujet' }, questions: { [q.id]: { title: 'Q' } } } }));
    expect(ct.subject(subject)).toBe('Titre');
    expect(ct.blurb(subject)).toBe(subject.blurb);
    expect(ct.topic(subject.slug, quiz.topic)).toBe('Sujet');
    expect(ct.question(quiz.key, q.title)).toBe('Q');
    expect(ct.question('other:id', 'English')).toBe('English');
    expect(contentText(undefined).subject(subject)).toBe(subject.title);
  });
});
