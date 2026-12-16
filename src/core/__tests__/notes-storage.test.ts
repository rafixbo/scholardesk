import { describe, expect, it } from 'vitest';
import type { Card, Note } from '../types';
import { cardsToCsv, generateCardsFromNote, parseCsvCards } from '../notes';
import { exportState, importState, loadState, saveState, STORAGE_KEY } from '../storage';
import { createSeedState } from '../seed';

const NOW = new Date(2026, 11, 16, 12, 0, 0).getTime();

function note(body: string): Note {
  return {
    id: 'n1', title: 'Note', body, tags: ['physics'],
    createdAt: NOW, updatedAt: NOW, pinned: false,
  };
}

describe('generateCardsFromNote', () => {
  it('parses Q:/A: pairs', () => {
    const cards = generateCardsFromNote(note('Q: What is g?\nA: 9.8 m/s^2'), 'd1', NOW);
    expect(cards).toHaveLength(1);
    expect(cards[0]).toMatchObject({ front: 'What is g?', back: '9.8 m/s^2', deckId: 'd1', dueAt: NOW });
  });

  it('parses term :: definition lines', () => {
    const cards = generateCardsFromNote(note('Mole :: 6.022 x 10^23 particles'), 'd1', NOW);
    expect(cards[0]).toMatchObject({ front: 'Mole', back: '6.022 x 10^23 particles' });
  });

  it('parses cloze deletions', () => {
    const cards = generateCardsFromNote(note('The SI unit of power is {{watt}}.'), 'd1', NOW);
    expect(cards[0]).toMatchObject({ front: 'The SI unit of power is [...].', back: 'watt' });
  });

  it('creates one card per cloze on a line', () => {
    const cards = generateCardsFromNote(note('Water is {{H2O}} and salt is {{NaCl}}.'), 'd1', NOW);
    expect(cards.map((c) => c.back)).toEqual(['H2O', 'NaCl']);
  });

  it('mixes all three formats and copies note tags', () => {
    const body = [
      'Q: Formula for force?', 'A: F = ma',
      'Energy :: ability to do work',
      'Speed of light is {{3 x 10^8 m/s}}.',
      'A plain sentence with no card format.',
    ].join('\n');
    const cards = generateCardsFromNote(note(body), 'd1', NOW);
    expect(cards).toHaveLength(3);
    expect(cards.every((c) => c.tags.includes('physics'))).toBe(true);
    expect(cards.every((c) => c.repetitions === 0 && c.ease === 2.5)).toBe(true);
  });

  it('ignores an unanswered question', () => {
    expect(generateCardsFromNote(note('Q: Lonely question?\nSome prose.'), 'd1', NOW)).toEqual([]);
  });

  it('gives generated cards unique ids', () => {
    const cards = generateCardsFromNote(note('A :: 1\nB :: 2\nC :: 3'), 'd1', NOW);
    expect(new Set(cards.map((c) => c.id)).size).toBe(3);
  });
});

describe('CSV import/export', () => {
  it('parses plain rows with semicolon tags', () => {
    const cards = parseCsvCards('Front one,Back one,tag1;tag2\nFront two,Back two,', 'd1', NOW);
    expect(cards).toHaveLength(2);
    expect(cards[0]?.tags).toEqual(['tag1', 'tag2']);
    expect(cards[1]?.tags).toEqual([]);
  });

  it('skips the header row', () => {
    const cards = parseCsvCards('front,back,tags\nQ,A,x', 'd1', NOW);
    expect(cards).toHaveLength(1);
    expect(cards[0]?.front).toBe('Q');
  });

  it('handles quoted fields containing commas', () => {
    const cards = parseCsvCards('"What is 1,000 in words?","One thousand, exactly",math', 'd1', NOW);
    expect(cards[0]?.front).toBe('What is 1,000 in words?');
    expect(cards[0]?.back).toBe('One thousand, exactly');
  });

  it('handles escaped quotes inside quoted fields', () => {
    const cards = parseCsvCards('"Say ""hello""","A greeting",english', 'd1', NOW);
    expect(cards[0]?.front).toBe('Say "hello"');
  });

  it('skips rows missing front or back and blank lines', () => {
    const cards = parseCsvCards('Only front,\n\n,Only back\nGood,Card,', 'd1', NOW);
    expect(cards.map((c) => c.front)).toEqual(['Good']);
  });

  it('round-trips through cardsToCsv including commas, quotes and newlines', () => {
    const original: Card[] = [
      {
        id: 'c1', deckId: 'd1', front: 'What is 1,000?', back: 'One "thousand"',
        tags: ['math', 'numbers'], dueAt: NOW, intervalDays: 0, ease: 2.5,
        repetitions: 0, lapses: 0, createdAt: NOW, updatedAt: NOW,
      },
      {
        id: 'c2', deckId: 'd1', front: 'Line one\nLine two', back: 'Multi\nline back',
        tags: [], dueAt: NOW, intervalDays: 0, ease: 2.5,
        repetitions: 0, lapses: 0, createdAt: NOW, updatedAt: NOW,
      },
    ];
    const parsed = parseCsvCards(cardsToCsv(original), 'd1', NOW);
    expect(parsed.map((c) => [c.front, c.back, c.tags])).toEqual(
      original.map((c) => [c.front, c.back, c.tags]),
    );
  });

  it('cardsToCsv starts with a header', () => {
    expect(cardsToCsv([])).toBe('front,back,tags');
  });
});

describe('storage import/export', () => {
  it('exposes the versioned storage key', () => {
    expect(STORAGE_KEY).toBe('scholardesk:v1');
  });

  it('round-trips the seed state', () => {
    const state = createSeedState(NOW);
    expect(importState(exportState(state))).toEqual(state);
  });

  it('throws a clear error on malformed JSON', () => {
    expect(() => importState('{not json')).toThrow(/not valid JSON/);
  });

  it('throws on a non-object root', () => {
    expect(() => importState('[1,2]')).toThrow(/root must be an object/);
  });

  it('throws on an unsupported version', () => {
    const state = { ...createSeedState(NOW), version: 2 };
    expect(() => importState(JSON.stringify(state))).toThrow(/unsupported version 2/);
  });

  it('throws when a collection is not an array', () => {
    const state = { ...createSeedState(NOW), cards: 'oops' };
    expect(() => importState(JSON.stringify(state))).toThrow(/"cards" must be an array/);
  });

  it('throws when a card field has the wrong type', () => {
    const state = createSeedState(NOW);
    const broken = JSON.parse(exportState(state)) as { cards: Record<string, unknown>[] };
    (broken.cards[0] as Record<string, unknown>).ease = 'high';
    expect(() => importState(JSON.stringify(broken))).toThrow(/cards\[0\]\.ease must be a number/);
  });

  it('throws when a mock answerIndex is out of range', () => {
    const state = createSeedState(NOW);
    const broken = JSON.parse(exportState(state)) as {
      tests: { questions: Record<string, unknown>[] }[];
    };
    ((broken.tests[0] as { questions: Record<string, unknown>[] }).questions[0] as Record<string, unknown>).answerIndex = 99;
    expect(() => importState(JSON.stringify(broken))).toThrow(/answerIndex is out of range/);
  });

  it('throws on an invalid settings theme', () => {
    const state = createSeedState(NOW);
    const broken = JSON.parse(exportState(state)) as { settings: Record<string, unknown> };
    broken.settings.theme = 'sepia';
    expect(() => importState(JSON.stringify(broken))).toThrow(/settings\.theme/);
  });

  it('load/save are guarded when localStorage is unavailable or present', () => {
    const state = createSeedState(NOW);
    expect(() => saveState(state)).not.toThrow();
    const loaded = loadState();
    if (typeof localStorage === 'undefined') {
      expect(loaded).toBeNull();
    } else {
      expect(loaded).toEqual(state);
    }
  });
});
