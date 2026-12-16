import { useMemo, useState } from 'react';
import {
  SUBJECTS, asDeck, asNote, cardsFromNote, collections, fmtDate, makeNote,
  withCollections,
} from '../adapters';
import type { NoteLike, ViewProps } from '../adapters';
import {
  Badge, ConfirmModal, EmptyState, Field, Icon, MarkdownLite, Modal,
  PageHeader, Section,
} from '../components';

export default function Notes({ state, update, toast, navigate, now }: ViewProps) {
  const c = collections(state);
  const notes = useMemo(() => c.notes.map(asNote), [c.notes]);
  const decks = c.decks.map(asDeck);
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<NoteLike | null>(null);
  const [preview, setPreview] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<NoteLike | null>(null);
  const [generateFor, setGenerateFor] = useState<NoteLike | null>(null);
  const [targetDeck, setTargetDeck] = useState('');

  const visible = notes
    .filter((n) => {
      const q = query.trim().toLowerCase();
      return !q || n.title.toLowerCase().includes(q)
        || n.body.toLowerCase().includes(q)
        || n.subject.toLowerCase().includes(q)
        || n.tags.some((t) => t.toLowerCase().includes(q));
    })
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt);

  const selected = draft ?? notes.find((n) => n.id === selectedId) ?? visible[0] ?? null;
  const dirty = draft !== null;

  function openNote(note: NoteLike) {
    setSelectedId(note.id);
    setDraft(null);
    setPreview(false);
  }

  function newNote() {
    const note: NoteLike = {
      id: '', title: '', body: '', subject: 'Physics', tags: [],
      pinned: false, createdAt: 0, updatedAt: 0,
    };
    setSelectedId(null);
    setDraft(note);
    setPreview(false);
  }

  function edit(patch: Partial<NoteLike>) {
    if (!selected) return;
    setDraft({ ...(draft ?? selected), ...patch });
  }

  function save() {
    if (!selected) return;
    if (!selected.title.trim()) {
      toast('Give the note a title before saving.', 'error');
      return;
    }
    const saved = makeNote({ ...selected, title: selected.title.trim() }, Date.now());
    const savedId = asNote(saved).id;
    update((s) => {
      const cols = collections(s);
      const exists = selected.id !== ''
        && cols.notes.some((n) => asNote(n).id === selected.id);
      return withCollections(s, {
        notes: exists
          ? cols.notes.map((n) => (asNote(n).id === selected.id ? saved : n))
          : [...cols.notes, saved],
      });
    });
    setSelectedId(savedId);
    setDraft(null);
    toast('Note saved.');
  }

  function togglePin(note: NoteLike) {
    update((s) => {
      const cols = collections(s);
      return withCollections(s, {
        notes: cols.notes.map((n) => {
          const l = asNote(n);
          return l.id === note.id ? makeNote({ ...l, pinned: !l.pinned }, now) : n;
        }),
      });
    });
    if (draft && draft.id === note.id) setDraft({ ...draft, pinned: !draft.pinned });
    toast(note.pinned ? 'Note unpinned.' : 'Note pinned.', 'info');
  }

  function remove(note: NoteLike) {
    update((s) => {
      const cols = collections(s);
      return withCollections(s, {
        notes: cols.notes.filter((n) => asNote(n).id !== note.id),
      });
    });
    setSelectedId(null);
    setDraft(null);
    toast('Note deleted.', 'info');
  }

  function generate() {
    if (!generateFor) return;
    const deckId = targetDeck || decks[0]?.id;
    if (!deckId) {
      toast('Create a flashcard deck first, then generate cards into it.', 'error');
      return;
    }
    const raw = c.notes.find((n) => asNote(n).id === generateFor.id)
      ?? makeNote(generateFor, now);
    const generated = cardsFromNote(raw, deckId, Date.now());
    if (!generated.length) {
      toast('No card patterns found. Use lines like "Term: definition".', 'error');
      return;
    }
    update((s) => {
      const cols = collections(s);
      return withCollections(s, { cards: [...cols.cards, ...generated] });
    });
    const deckName = decks.find((d) => d.id === deckId)?.name ?? 'deck';
    setGenerateFor(null);
    toast(`Generated ${generated.length} card${generated.length === 1 ? '' : 's'} into ${deckName}.`);
  }

  return (
    <div className="page">
      <PageHeader title="Notes"
        subtitle={`${notes.length} notes · markdown-lite supported · generate flashcards from any note`}
        actions={(
          <button type="button" className="btn btn-primary" onClick={newNote}>
            <Icon name="plus" size={16} /> New note
          </button>
        )} />

      <div className="notes-layout">
        <div className="stack">
          <input type="search" placeholder="Search notes, tags, subjects…"
            aria-label="Search notes" value={query}
            onChange={(e) => setQuery(e.target.value)} />
          <div className="note-list">
            {visible.length === 0 ? (
              <EmptyState icon="note"
                title={notes.length ? 'No notes match' : 'No notes yet'}
                detail="Write study notes, then turn them into flashcards." />
            ) : visible.map((note) => (
              <button key={note.id} type="button"
                className={`note-item${selected && selected.id === note.id ? ' active' : ''}`}
                onClick={() => openNote(note)}>
                <span className="note-item-title">
                  {note.pinned ? <Icon name="pin" size={14} /> : null}
                  {note.title}
                </span>
                <span className="note-snippet">{note.body || 'Empty note'}</span>
                <span className="row-wrap" style={{ gap: 6 }}>
                  <Badge tone="indigo">{note.subject || 'General'}</Badge>
                  {note.tags.slice(0, 3).map((t) => <Badge key={t}>{t}</Badge>)}
                  <span className="muted small">{fmtDate(note.updatedAt)}</span>
                </span>
              </button>
            ))}
          </div>
        </div>

        {selected ? (
          <Section className="note-editor">
            <div className="row-wrap" style={{ marginBottom: 15 }}>
              <div className="segmented" role="tablist" aria-label="Editor mode">
                <button type="button" role="tab" aria-selected={!preview}
                  className={!preview ? 'active' : ''} onClick={() => setPreview(false)}>
                  Edit
                </button>
                <button type="button" role="tab" aria-selected={preview}
                  className={preview ? 'active' : ''} onClick={() => setPreview(true)}>
                  Preview
                </button>
              </div>
              <span className="spacer" />
              {selected.id ? (
                <>
                  <button type="button" className="icon-btn"
                    aria-label={selected.pinned ? 'Unpin note' : 'Pin note'}
                    aria-pressed={selected.pinned}
                    onClick={() => togglePin(selected)}>
                    <Icon name="pin" size={17} />
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm"
                    onClick={() => { setGenerateFor(selected); setTargetDeck(decks[0]?.id ?? ''); }}>
                    <Icon name="sparkles" size={15} /> Generate cards
                  </button>
                  <button type="button" className="icon-btn danger" aria-label="Delete note"
                    onClick={() => setConfirmDelete(selected)}>
                    <Icon name="trash" size={17} />
                  </button>
                </>
              ) : null}
              <button type="button" className="btn btn-primary btn-sm" onClick={save}>
                <Icon name="check" size={15} /> {dirty || !selected.id ? 'Save note' : 'Saved'}
              </button>
            </div>

            {preview ? (
              <div>
                <h2 style={{ fontSize: 24, marginBottom: 6 }}>{selected.title || 'Untitled note'}</h2>
                <p className="muted small" style={{ marginBottom: 16 }}>
                  {selected.subject || 'General'}
                  {selected.tags.length ? ` · ${selected.tags.join(', ')}` : ''}
                </p>
                <MarkdownLite source={selected.body} />
              </div>
            ) : (
              <div className="stack">
                <Field label="Title">
                  <input type="text" value={selected.title}
                    placeholder="e.g. Rotational mechanics — key formulas"
                    onChange={(e) => edit({ title: e.target.value })} />
                </Field>
                <div className="form-grid">
                  <Field label="Subject">
                    <select value={selected.subject}
                      onChange={(e) => edit({ subject: e.target.value })}>
                      {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </Field>
                  <Field label="Tags (comma separated)">
                    <input type="text" value={selected.tags.join(', ')}
                      placeholder="formulas, chapter-5"
                      onChange={(e) => edit({
                        tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean),
                      })} />
                  </Field>
                </div>
                <Field label="Note"
                  hint="Markdown-lite: # headings, **bold**, - lists, `code`, > quotes. Lines like “Term: definition” become flashcards.">
                  <textarea value={selected.body}
                    placeholder={'# Key ideas\n- Torque: force times perpendicular distance\n- Moment of inertia: resistance to angular acceleration'}
                    onChange={(e) => edit({ body: e.target.value })} />
                </Field>
              </div>
            )}
          </Section>
        ) : (
          <Section>
            <EmptyState icon="note" title="Select or create a note"
              detail="Your notes live here, stored locally on this device."
              action={(
                <button type="button" className="btn btn-primary" onClick={newNote}>
                  <Icon name="plus" size={16} /> Write a note
                </button>
              )} />
          </Section>
        )}
      </div>

      {generateFor ? (
        <Modal title="Generate flashcards" onClose={() => setGenerateFor(null)}>
          <p className="muted">
            Cards are extracted from “{generateFor.title}” (definition lines,
            headings and list items) and added to the deck you choose.
          </p>
          {decks.length === 0 ? (
            <EmptyState icon="layers" title="No decks yet"
              detail="Create a deck in Flashcards first."
              action={(
                <button type="button" className="btn btn-primary"
                  onClick={() => navigate('flashcards')}>
                  Open flashcards
                </button>
              )} />
          ) : (
            <Field label="Target deck">
              <select value={targetDeck || decks[0].id}
                onChange={(e) => setTargetDeck(e.target.value)}>
                {decks.map((d) => (
                  <option key={d.id} value={d.id}>{d.name} ({d.subject || 'General'})</option>
                ))}
              </select>
            </Field>
          )}
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setGenerateFor(null)}>
              Cancel
            </button>
            <button type="button" className="btn btn-primary" disabled={decks.length === 0}
              onClick={generate}>
              <Icon name="sparkles" size={16} /> Generate cards
            </button>
          </div>
        </Modal>
      ) : null}

      {confirmDelete ? (
        <ConfirmModal title="Delete note?"
          detail={`"${confirmDelete.title}" will be removed permanently.`}
          onCancel={() => setConfirmDelete(null)}
          onConfirm={() => { remove(confirmDelete); setConfirmDelete(null); }} />
      ) : null}
    </div>
  );
}
