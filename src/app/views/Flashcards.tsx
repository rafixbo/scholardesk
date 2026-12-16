import { useEffect, useMemo, useRef, useState } from 'react';
import {
  DECK_COLORS, SUBJECTS, asCard, asDeck, cardsFromCsv, collections, csvOf,
  download, dueList, fmtDate, grade, makeCard, makeDeck, statsForDeck,
  withCollections,
} from '../adapters';
import type { DeckLike, ViewProps } from '../adapters';
import type { Card } from '../../core';
import {
  Badge, ConfirmModal, EmptyState, Field, Icon, Modal, PageHeader,
  ProgressBar, Section,
} from '../components';

const GRADES = [
  { label: 'Again', grade: 1, hint: 'Forgot', cls: 'grade-again' },
  { label: 'Hard', grade: 3, hint: 'Struggled', cls: 'grade-hard' },
  { label: 'Good', grade: 4, hint: 'Recalled', cls: 'grade-good' },
  { label: 'Easy', grade: 5, hint: 'Instant', cls: 'grade-easy' },
] as const;

export default function Flashcards({ state, update, toast, now }: ViewProps) {
  const c = collections(state);
  const decks = c.decks.map(asDeck);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [deckModal, setDeckModal] = useState<DeckLike | 'new' | null>(null);
  const [cardModal, setCardModal] = useState<{ id?: string; front: string; back: string; tags: string } | null>(null);
  const [csvOpen, setCsvOpen] = useState(false);
  const [csvText, setCsvText] = useState('');
  const [cardQuery, setCardQuery] = useState('');
  const [confirm, setConfirm] = useState<{ title: string; detail: string; action: () => void } | null>(null);
  const [study, setStudy] = useState<{ queue: Card[]; index: number; flipped: boolean; reviewed: number } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const selected = decks.find((d) => d.id === selectedId) ?? null;
  const deckCards = useMemo(
    () => (selected ? c.cards.filter((x) => asCard(x).deckId === selected.id) : []),
    [c.cards, selected],
  );
  const visibleCards = deckCards.map(asCard).filter((x) => {
    const q = cardQuery.trim().toLowerCase();
    return !q || x.front.toLowerCase().includes(q) || x.back.toLowerCase().includes(q)
      || x.tags.some((t) => t.toLowerCase().includes(q));
  });

  /* Study keyboard: Space flips, 1-4 grade. */
  useEffect(() => {
    if (!study) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setStudy((s) => (s ? { ...s, flipped: !s.flipped } : s));
      } else if (study.flipped && ['1', '2', '3', '4'].includes(e.key)) {
        gradeCurrent(GRADES[Number(e.key) - 1].grade);
      } else if (e.key === 'Escape') {
        setStudy(null);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
    // gradeCurrent is stable enough for this session-scoped listener.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [study]);

  function startStudy(deckId?: string) {
    const pool = deckId ? c.cards.filter((x) => asCard(x).deckId === deckId) : c.cards;
    const queue = dueList(pool, Date.now());
    if (!queue.length) {
      toast('No cards are due right now. Nice work.', 'info');
      return;
    }
    setStudy({ queue, index: 0, flipped: false, reviewed: 0 });
  }

  function gradeCurrent(g: number) {
    if (!study) return;
    const current = study.queue[study.index];
    if (!current) return;
    const updated = grade(current, g, Date.now());
    update((s) => {
      const cols = collections(s);
      return withCollections(s, {
        cards: cols.cards.map((x) => (asCard(x).id === asCard(current).id ? updated : x)),
      });
    });
    const next = study.index + 1;
    if (next >= study.queue.length) {
      toast(`Session complete — ${study.queue.length} cards reviewed.`);
      setStudy(null);
    } else {
      setStudy({ ...study, index: next, flipped: false, reviewed: study.reviewed + 1 });
    }
  }

  function saveDeck(form: DeckLike) {
    const deck = makeDeck(form, now);
    update((s) => {
      const cols = collections(s);
      const exists = cols.decks.some((d) => asDeck(d).id === form.id);
      return withCollections(s, {
        decks: exists
          ? cols.decks.map((d) => (asDeck(d).id === form.id ? deck : d))
          : [...cols.decks, deck],
      });
    });
    setDeckModal(null);
    toast(deckModal === 'new' ? `Deck "${form.name}" created.` : 'Deck updated.');
  }

  function deleteDeck(deck: DeckLike) {
    update((s) => {
      const cols = collections(s);
      return withCollections(s, {
        decks: cols.decks.filter((d) => asDeck(d).id !== deck.id),
        cards: cols.cards.filter((x) => asCard(x).deckId !== deck.id),
      });
    });
    setSelectedId(null);
    toast(`Deck "${deck.name}" deleted.`, 'info');
  }

  function saveCard() {
    if (!selected || !cardModal) return;
    if (!cardModal.front.trim() || !cardModal.back.trim()) {
      toast('Both the front and back of the card are required.', 'error');
      return;
    }
    const tags = cardModal.tags.split(',').map((t) => t.trim()).filter(Boolean);
    update((s) => {
      const cols = collections(s);
      if (cardModal.id) {
        return withCollections(s, {
          cards: cols.cards.map((x) => {
            const l = asCard(x);
            return l.id === cardModal.id
              ? makeCard({ ...l, front: cardModal.front.trim(), back: cardModal.back.trim(), tags }, now)
              : x;
          }),
        });
      }
      return withCollections(s, {
        cards: [...cols.cards, makeCard({
          deckId: selected.id, front: cardModal.front.trim(),
          back: cardModal.back.trim(), tags,
        }, now)],
      });
    });
    setCardModal(null);
    toast(cardModal.id ? 'Card updated.' : 'Card added.');
  }

  function importCsv(text: string) {
    if (!selected) return;
    const imported = cardsFromCsv(text, selected.id, Date.now());
    if (!imported.length) {
      toast('No cards found. Use one "front,back" pair per line.', 'error');
      return;
    }
    update((s) => {
      const cols = collections(s);
      return withCollections(s, { cards: [...cols.cards, ...imported] });
    });
    setCsvOpen(false);
    setCsvText('');
    toast(`Imported ${imported.length} card${imported.length === 1 ? '' : 's'} into ${selected.name}.`);
  }

  /* ---------------- Study session ---------------- */
  if (study) {
    const current = asCard(study.queue[study.index]);
    const deckName = decks.find((d) => d.id === current.deckId)?.name ?? 'Flashcards';
    return (
      <div className="page">
        <PageHeader title="Study session" subtitle={deckName}
          actions={(
            <button type="button" className="btn btn-ghost" onClick={() => setStudy(null)}>
              <Icon name="x" size={16} /> End session
            </button>
          )} />
        <div className="flashcard-stage">
          <div style={{ width: 'min(680px, 100%)' }}>
            <div className="row" style={{ marginBottom: 8 }}>
              <span className="muted small">Card {study.index + 1} of {study.queue.length}</span>
              <span className="spacer" />
              <span className="muted small">{study.reviewed} reviewed</span>
            </div>
            <ProgressBar value={study.index} max={study.queue.length} label="Study progress" />
          </div>

          <div className="flip-scene">
            <div className={`flip-inner${study.flipped ? ' flipped' : ''}`}>
              <div className="flip-face">
                <span className="face-label">Question</span>
                <p className="flip-text">{current.front}</p>
                {current.tags.length ? (
                  <span className="tag-row">{current.tags.map((t) => <Badge key={t}>{t}</Badge>)}</span>
                ) : null}
              </div>
              <div className="flip-face flip-back">
                <span className="face-label">Answer</span>
                <p className="flip-text">{current.back}</p>
              </div>
            </div>
          </div>

          {!study.flipped ? (
            <button type="button" className="btn btn-primary" style={{ padding: '13px 34px' }}
              onClick={() => setStudy({ ...study, flipped: true })}>
              <Icon name="eye" size={18} /> Show answer
            </button>
          ) : (
            <div className="grade-row" role="group" aria-label="Grade your recall">
              {GRADES.map((g, i) => (
                <button key={g.label} type="button" className={`grade-btn ${g.cls}`}
                  onClick={() => gradeCurrent(g.grade)}>
                  {g.label}
                  <small>{g.hint} · key {i + 1}</small>
                </button>
              ))}
            </div>
          )}
          <p className="muted small">
            Press <span className="kbd">Space</span> to flip
            {study.flipped ? <> and <span className="kbd">1</span>–<span className="kbd">4</span> to grade</> : null}
          </p>
        </div>
      </div>
    );
  }

  /* ---------------- Deck detail ---------------- */
  if (selected) {
    const stats = statsForDeck(c.cards, selected.id, now);
    return (
      <div className="page">
        <PageHeader
          title={selected.name}
          subtitle={`${selected.subject || 'General'} · ${stats.total} cards · ${stats.due} due · ${stats.mastered} mastered`}
          actions={(
            <>
              <button type="button" className="btn btn-ghost" onClick={() => setSelectedId(null)}>
                <Icon name="chevronL" size={16} /> All decks
              </button>
              <button type="button" className="btn btn-primary" onClick={() => startStudy(selected.id)}>
                <Icon name="play" size={16} /> Study {stats.due > 0 ? `(${stats.due} due)` : ''}
              </button>
            </>
          )}
        />
        {selected.description ? <p className="muted">{selected.description}</p> : null}

        <Section
          title="Cards"
          action={(
            <div className="row-wrap">
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setCsvOpen(true)}>
                <Icon name="upload" size={15} /> Import CSV
              </button>
              <button type="button" className="btn btn-ghost btn-sm"
                onClick={() => {
                  download(`${selected.name.replace(/\s+/g, '-').toLowerCase()}-cards.csv`,
                    csvOf(deckCards), 'text/csv');
                  toast('CSV exported.');
                }}>
                <Icon name="download" size={15} /> Export CSV
              </button>
              <button type="button" className="btn btn-primary btn-sm"
                onClick={() => setCardModal({ front: '', back: '', tags: '' })}>
                <Icon name="plus" size={15} /> Add card
              </button>
            </div>
          )}
        >
          <input type="search" placeholder="Search cards in this deck…"
            aria-label="Search cards" value={cardQuery}
            onChange={(e) => setCardQuery(e.target.value)} style={{ marginBottom: 8 }} />
          {visibleCards.length === 0 ? (
            <EmptyState icon="layers"
              title={deckCards.length ? 'No cards match your search' : 'This deck is empty'}
              detail="Add a card manually or import a CSV of front,back pairs."
              action={(
                <button type="button" className="btn btn-primary"
                  onClick={() => setCardModal({ front: '', back: '', tags: '' })}>
                  <Icon name="plus" size={16} /> Add first card
                </button>
              )} />
          ) : (
            <div className="list">
              {visibleCards.map((card) => (
                <div className="list-item" key={card.id}>
                  <span className="list-main">
                    <span className="list-title">{card.front}</span>
                    <span className="list-sub" style={{ display: 'block' }}>
                      {card.back} · due {fmtDate(card.dueAt)}
                      {card.intervalDays > 0 ? ` · every ${card.intervalDays}d` : ' · new'}
                    </span>
                  </span>
                  {card.dueAt <= now ? <Badge tone="teal">due</Badge> : null}
                  {card.tags.slice(0, 2).map((t) => <Badge key={t}>{t}</Badge>)}
                  <button type="button" className="icon-btn" aria-label={`Edit card ${card.front}`}
                    onClick={() => setCardModal({
                      id: card.id, front: card.front, back: card.back, tags: card.tags.join(', '),
                    })}>
                    <Icon name="edit" size={16} />
                  </button>
                  <button type="button" className="icon-btn danger" aria-label={`Delete card ${card.front}`}
                    onClick={() => setConfirm({
                      title: 'Delete card?',
                      detail: `"${card.front}" will be removed permanently.`,
                      action: () => {
                        update((s) => {
                          const cols = collections(s);
                          return withCollections(s, {
                            cards: cols.cards.filter((x) => asCard(x).id !== card.id),
                          });
                        });
                        toast('Card deleted.', 'info');
                      },
                    })}>
                    <Icon name="trash" size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </Section>

        {cardModal ? (
          <Modal title={cardModal.id ? 'Edit card' : 'Add card'} onClose={() => setCardModal(null)}>
            <Field label="Front (question)">
              <textarea value={cardModal.front} autoFocus
                onChange={(e) => setCardModal({ ...cardModal, front: e.target.value })}
                placeholder="e.g. What is the SI unit of force?" />
            </Field>
            <Field label="Back (answer)">
              <textarea value={cardModal.back}
                onChange={(e) => setCardModal({ ...cardModal, back: e.target.value })}
                placeholder="e.g. Newton (N)" />
            </Field>
            <Field label="Tags (comma separated)">
              <input type="text" value={cardModal.tags}
                onChange={(e) => setCardModal({ ...cardModal, tags: e.target.value })}
                placeholder="mechanics, units" />
            </Field>
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setCardModal(null)}>Cancel</button>
              <button type="button" className="btn btn-primary" onClick={saveCard}>
                {cardModal.id ? 'Save card' : 'Add card'}
              </button>
            </div>
          </Modal>
        ) : null}

        {csvOpen ? (
          <Modal title="Import cards from CSV" onClose={() => setCsvOpen(false)} wide>
            <p className="muted">
              One card per line as <code>front,back</code>. An optional
              <code> front,back,tags</code> header is skipped. Paste below or choose a file.
            </p>
            <Field label="CSV content">
              <textarea value={csvText} onChange={(e) => setCsvText(e.target.value)}
                placeholder={'What is H2O?,Water\nCapital of France?,Paris'}
                style={{ minHeight: 170, fontFamily: 'ui-monospace, Consolas, monospace' }} />
            </Field>
            <input ref={fileRef} type="file" accept=".csv,.txt,text/csv" hidden
              aria-label="Choose CSV file"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                void file.text().then((text) => { setCsvText(text); toast(`Loaded ${file.name}.`); });
                e.target.value = '';
              }} />
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={() => fileRef.current?.click()}>
                <Icon name="upload" size={16} /> Choose file
              </button>
              <span className="spacer" />
              <button type="button" className="btn btn-ghost" onClick={() => setCsvOpen(false)}>Cancel</button>
              <button type="button" className="btn btn-primary"
                onClick={() => importCsv(csvText)}>Import cards</button>
            </div>
          </Modal>
        ) : null}

        {confirm ? (
          <ConfirmModal title={confirm.title} detail={confirm.detail}
            onCancel={() => setConfirm(null)}
            onConfirm={() => { confirm.action(); setConfirm(null); }} />
        ) : null}
      </div>
    );
  }

  /* ---------------- Deck grid ---------------- */
  const totalDue = dueList(c.cards, now).length;
  return (
    <div className="page">
      <PageHeader
        title="Flashcards"
        subtitle={`${c.cards.length} cards across ${decks.length} decks · ${totalDue} due now`}
        actions={(
          <>
            <button type="button" className="btn btn-ghost" onClick={() => startStudy()}>
              <Icon name="play" size={16} /> Study all due
            </button>
            <button type="button" className="btn btn-primary" onClick={() => setDeckModal('new')}>
              <Icon name="plus" size={16} /> New deck
            </button>
          </>
        )}
      />
      {decks.length === 0 ? (
        <Section>
          <EmptyState icon="layers" title="No decks yet"
            detail="Create your first deck, then add cards or import a CSV."
            action={(
              <button type="button" className="btn btn-primary" onClick={() => setDeckModal('new')}>
                <Icon name="plus" size={16} /> Create a deck
              </button>
            )} />
        </Section>
      ) : (
        <div className="deck-grid">
          {decks.map((deck) => {
            const stats = statsForDeck(c.cards, deck.id, now);
            return (
              <div className="deck-card" key={deck.id}>
                <div className="row">
                  <span className="deck-swatch" style={{ background: deck.color }}>
                    <Icon name="layers" size={21} />
                  </span>
                  <span className="spacer" />
                  <button type="button" className="icon-btn" aria-label={`Edit deck ${deck.name}`}
                    onClick={() => setDeckModal(deck)}>
                    <Icon name="edit" size={16} />
                  </button>
                  <button type="button" className="icon-btn danger" aria-label={`Delete deck ${deck.name}`}
                    onClick={() => setConfirm({
                      title: 'Delete deck?',
                      detail: `"${deck.name}" and its ${stats.total} cards will be removed permanently.`,
                      action: () => deleteDeck(deck),
                    })}>
                    <Icon name="trash" size={16} />
                  </button>
                </div>
                <div>
                  <div className="deck-name">{deck.name}</div>
                  <div className="muted small">{deck.subject || 'General'}{deck.description ? ` · ${deck.description}` : ''}</div>
                </div>
                <div className="deck-meta">
                  <Badge>{stats.total} cards</Badge>
                  {stats.due > 0 ? <Badge tone="teal">{stats.due} due</Badge> : <Badge>caught up</Badge>}
                  <Badge tone="indigo">{stats.mastered} mastered</Badge>
                  {stats.fresh > 0 ? <Badge tone="amber">{stats.fresh} new</Badge> : null}
                </div>
                <ProgressBar value={stats.mastered} max={Math.max(1, stats.total)}
                  label={`${deck.name} mastery`} />
                <div className="row">
                  <button type="button" className="btn btn-primary btn-sm"
                    onClick={() => startStudy(deck.id)}>
                    <Icon name="play" size={14} /> Study
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm"
                    onClick={() => setSelectedId(deck.id)}>
                    Browse cards
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {deckModal ? (
        <DeckForm
          initial={deckModal === 'new' ? null : deckModal}
          onClose={() => setDeckModal(null)}
          onSave={saveDeck}
        />
      ) : null}
      {confirm ? (
        <ConfirmModal title={confirm.title} detail={confirm.detail}
          onCancel={() => setConfirm(null)}
          onConfirm={() => { confirm.action(); setConfirm(null); }} />
      ) : null}
    </div>
  );
}

function DeckForm({
  initial, onClose, onSave,
}: {
  initial: DeckLike | null;
  onClose: () => void;
  onSave: (deck: DeckLike) => void;
}) {
  const [form, setForm] = useState<DeckLike>(initial ?? {
    id: '', name: '', subject: 'Physics', description: '',
    color: DECK_COLORS[0], createdAt: 0,
  });
  return (
    <Modal title={initial ? 'Edit deck' : 'Create deck'} onClose={onClose}>
      <Field label="Deck name">
        <input type="text" value={form.name} autoFocus placeholder="e.g. Physics — Mechanics"
          onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </Field>
      <div className="form-grid">
        <Field label="Subject">
          <select value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}>
            {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="Color">
          <div className="color-row" role="radiogroup" aria-label="Deck color">
            {DECK_COLORS.map((color) => (
              <button key={color} type="button" role="radio"
                aria-checked={form.color === color} aria-label={`Color ${color}`}
                className={`color-dot${form.color === color ? ' selected' : ''}`}
                style={{ background: color }}
                onClick={() => setForm({ ...form, color })} />
            ))}
          </div>
        </Field>
      </div>
      <Field label="Description (optional)">
        <input type="text" value={form.description} placeholder="What does this deck cover?"
          onChange={(e) => setForm({ ...form, description: e.target.value })} />
      </Field>
      <div className="modal-actions">
        <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button type="button" className="btn btn-primary" disabled={!form.name.trim()}
          onClick={() => onSave({ ...form, name: form.name.trim(), id: form.id || '' })}>
          {initial ? 'Save deck' : 'Create deck'}
        </button>
      </div>
    </Modal>
  );
}
