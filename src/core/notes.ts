import type { Card, Note } from './types';
import { DEFAULT_EASE } from './srs';
import { uid } from './utils';

function newCard(deckId: string, front: string, back: string, tags: string[], now: number): Card {
  return {
    id: uid('card'),
    deckId,
    front,
    back,
    tags: [...tags],
    dueAt: now,
    intervalDays: 0,
    ease: DEFAULT_EASE,
    repetitions: 0,
    lapses: 0,
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Generate cards from a note. Supported formats, freely mixed:
 *  1. Q: ... / A: ... pairs (A may follow on the next non-empty line).
 *  2. term :: definition
 *  3. Cloze: a sentence containing {{hidden text}} -> front blanks it out.
 * Note tags are copied onto every generated card.
 */
export function generateCardsFromNote(note: Note, deckId: string, now: number): Card[] {
  const cards: Card[] = [];
  const lines = note.body.split(/\r?\n/);
  let pendingQuestion: string | null = null;

  const flushCloze = (line: string): boolean => {
    const matches = [...line.matchAll(/\{\{(.+?)\}\}/g)];
    if (matches.length === 0) return false;
    for (const m of matches) {
      const answer = (m[1] ?? '').trim();
      if (!answer) continue;
      const front = line.replace(m[0], '[...]').trim();
      cards.push(newCard(deckId, front, answer, note.tags, now));
    }
    return true;
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;

    const qMatch = /^Q:\s*(.+)$/i.exec(line);
    if (qMatch) {
      pendingQuestion = (qMatch[1] ?? '').trim();
      continue;
    }
    const aMatch = /^A:\s*(.+)$/i.exec(line);
    if (aMatch && pendingQuestion) {
      cards.push(newCard(deckId, pendingQuestion, (aMatch[1] ?? '').trim(), note.tags, now));
      pendingQuestion = null;
      continue;
    }
    // A new non-Q/A line abandons an unanswered question.
    pendingQuestion = null;

    if (flushCloze(line)) continue;

    const sep = line.indexOf('::');
    if (sep > 0) {
      const term = line.slice(0, sep).trim();
      const definition = line.slice(sep + 2).trim();
      if (term && definition) {
        cards.push(newCard(deckId, term, definition, note.tags, now));
      }
    }
  }
  return cards;
}

/** Split CSV text into records, honouring quoted fields, "" escapes and
 *  newlines inside quotes. */
function parseCsvRecords(text: string): string[][] {
  const records: string[][] = [];
  let fields: string[] = [];
  let field = '';
  let inQuotes = false;
  const endRecord = (): void => {
    fields.push(field);
    field = '';
    records.push(fields);
    fields = [];
  };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i] as string;
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      fields.push(field);
      field = '';
    } else if (ch === '\n') {
      endRecord();
    } else if (ch !== '\r') {
      field += ch;
    }
  }
  if (field.length > 0 || fields.length > 0) endRecord();
  return records;
}

/**
 * Parse CSV cards: front,back,tags where tags are separated by ';' or '|'.
 * An optional header row (front,back,...) is skipped. Rows without both
 * front and back are skipped.
 */
export function parseCsvCards(text: string, deckId: string, now: number): Card[] {
  const cards: Card[] = [];
  parseCsvRecords(text).forEach((record, index) => {
    const fields = record.map((f) => f.trim());
    if (fields.every((f) => !f)) return;
    if (index === 0 && fields[0]?.toLowerCase() === 'front' && fields[1]?.toLowerCase() === 'back') {
      return;
    }
    const front = fields[0] ?? '';
    const back = fields[1] ?? '';
    if (!front || !back) return;
    const tags = (fields[2] ?? '')
      .split(/[;|]/)
      .map((t) => t.trim())
      .filter(Boolean);
    cards.push(newCard(deckId, front, back, tags, now));
  });
  return cards;
}

function csvField(value: string): string {
  return /[",\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

export function cardsToCsv(cards: readonly Card[]): string {
  const rows = ['front,back,tags'];
  for (const c of cards) {
    rows.push([csvField(c.front), csvField(c.back), csvField(c.tags.join(';'))].join(','));
  }
  return rows.join('\n');
}
