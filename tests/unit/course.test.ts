import { describe, expect, it } from 'vitest';
import { chapter, COURSE } from '../../src/exhibits';
import { WORDS } from '../../src/exhibits/words/glossary';
import { READING } from '../../src/exhibits/words/reading';

const text = import.meta.glob<string>('../../src/exhibits/*/lesson.tsx', {
  query: '?raw',
  import: 'default',
  eager: true,
});

describe('the course', () => {
  it('has nine chapters and then the words', () => {
    expect(COURSE.map(({ id }) => chapter(id))).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 0]);
    expect(chapter('universe')).toBe(0);
  });

  it('says every step in the words of the papers too', () => {
    const lessons = Object.values(text);
    expect(lessons).toHaveLength(9);
    for (const lesson of lessons) {
      const steps = lesson.match(/^ {4}\{$/gm)!.length;
      expect(steps).toBeGreaterThan(4);
      expect(lesson.match(/^ {6}papers: /gm)).toHaveLength(steps);
    }
  });

  it('leads from every word and every reading to a chapter that there is', () => {
    for (const { id } of WORDS) expect(chapter(id)).toBeGreaterThan(0);
    expect(new Set(WORDS.map((w) => w.ours)).size).toBe(WORDS.length);
    // No chapter is left without a word.
    expect(new Set(WORDS.map((w) => w.id)).size).toBe(9);
    for (const { url, parts } of READING) {
      expect(url).toMatch(/^https:/);
      for (const { after } of parts) for (const id of after) expect(chapter(id)).toBeGreaterThan(0);
    }
  });
});
