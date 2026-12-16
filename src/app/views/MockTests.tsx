import { useEffect, useMemo, useRef, useState } from 'react';
import {
  SUBJECTS, asAttempt, asTest, collections, fmtDate, makeTest, newId,
  scoreTest, withCollections,
} from '../adapters';
import type { QuestionLike, TestLike, ViewProps } from '../adapters';
import {
  Badge, ConfirmModal, EmptyState, Field, Icon, Modal, PageHeader,
  ProgressBar, Section,
} from '../components';

interface RunState {
  test: TestLike;
  answers: number[];
  index: number;
  secondsLeft: number;
  startedAt: number;
}

interface ResultState {
  test: TestLike;
  answers: number[];
  score: number;
  total: number;
  percent: number;
}

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export default function MockTests({ state, update, toast, now }: ViewProps) {
  const c = collections(state);
  const tests = useMemo(() => c.mockTests.map(asTest), [c.mockTests]);
  const attempts = useMemo(
    () => c.mockAttempts.map(asAttempt).sort((a, b) => b.completedAt - a.completedAt),
    [c.mockAttempts],
  );
  const [run, setRun] = useState<RunState | null>(null);
  const [result, setResult] = useState<ResultState | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<TestLike | null>(null);
  const submittedRef = useRef(false);

  function start(test: TestLike) {
    if (!test.questions.length) {
      toast('This test has no questions yet.', 'error');
      return;
    }
    submittedRef.current = false;
    setResult(null);
    setRun({
      test,
      answers: Array.from({ length: test.questions.length }, () => -1),
      index: 0,
      secondsLeft: Math.max(1, test.durationMinutes) * 60,
      startedAt: Date.now(),
    });
  }

  function submit(current: RunState) {
    if (submittedRef.current) return;
    submittedRef.current = true;
    const raw = c.mockTests.find((t) => asTest(t).id === current.test.id);
    const attempt = scoreTest(
      raw ?? makeTest(current.test, now), current.answers, Date.now(), current.startedAt);
    const scored = asAttempt(attempt);
    update((s) => {
      const cols = collections(s);
      return withCollections(s, {
        mockAttempts: [...cols.mockAttempts, attempt],
      });
    });
    setRun(null);
    setResult({
      test: current.test, answers: current.answers,
      score: scored.score, total: scored.total, percent: scored.percent,
    });
    toast(`Test submitted — ${scored.score}/${scored.total} (${scored.percent}%).`);
  }

  /* Countdown; auto-submit at zero. */
  useEffect(() => {
    if (!run) return;
    const id = window.setInterval(() => {
      setRun((r) => {
        if (!r) return r;
        if (r.secondsLeft <= 1) {
          window.clearInterval(id);
          window.setTimeout(() => submit(r), 0);
          return { ...r, secondsLeft: 0 };
        }
        return { ...r, secondsLeft: r.secondsLeft - 1 };
      });
    }, 1000);
    return () => window.clearInterval(id);
    // submit is re-created each render; the interval only needs the run.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run?.test.id, run === null]);

  function remove(test: TestLike) {
    update((s) => {
      const cols = collections(s);
      return withCollections(s, {
        mockTests: cols.mockTests.filter((t) => asTest(t).id !== test.id),
        mockAttempts: cols.mockAttempts.filter((a) => asAttempt(a).testId !== test.id),
      });
    });
    toast('Test deleted.', 'info');
  }

  /* ---------------- Taking a test ---------------- */
  if (run) {
    const q = run.test.questions[run.index];
    const answered = run.answers.filter((a) => a >= 0).length;
    const mm = String(Math.floor(run.secondsLeft / 60)).padStart(2, '0');
    const ss = String(run.secondsLeft % 60).padStart(2, '0');
    return (
      <div className="page">
        <PageHeader title={run.test.title}
          subtitle={`${run.test.subject || 'General'} · question ${run.index + 1} of ${run.test.questions.length}`}
          actions={(
            <>
              <Badge tone={run.secondsLeft < 60 ? 'red' : 'indigo'}>
                <Icon name="clock" size={14} /> {mm}:{ss}
              </Badge>
              <button type="button" className="btn btn-ghost"
                onClick={() => { setRun(null); toast('Test abandoned — nothing was submitted.', 'info'); }}>
                Quit
              </button>
              <button type="button" className="btn btn-primary" onClick={() => submit(run)}>
                Submit ({answered}/{run.test.questions.length})
              </button>
            </>
          )} />
        <ProgressBar value={answered} max={run.test.questions.length}
          label="Answered questions" />
        <Section>
          <p className="muted small" style={{ marginBottom: 8 }}>
            Question {run.index + 1}
          </p>
          <h2 style={{ fontSize: 21, marginBottom: 20 }}>{q.prompt}</h2>
          <div className="stack" role="radiogroup" aria-label="Answer options">
            {q.options.map((option, i) => (
              <button key={i} type="button" role="radio"
                aria-checked={run.answers[run.index] === i}
                className={`option-btn${run.answers[run.index] === i ? ' selected' : ''}`}
                onClick={() => {
                  const answers = [...run.answers];
                  answers[run.index] = i;
                  setRun({ ...run, answers });
                }}>
                <span className="option-letter">{LETTERS[i] ?? i + 1}</span>
                {option}
              </button>
            ))}
          </div>
          <div className="row" style={{ marginTop: 22 }}>
            <button type="button" className="btn btn-ghost" disabled={run.index === 0}
              onClick={() => setRun({ ...run, index: run.index - 1 })}>
              <Icon name="chevronL" size={16} /> Previous
            </button>
            <span className="spacer" />
            <div className="row-wrap" aria-label="Jump to question">
              {run.test.questions.map((_, i) => (
                <button key={i} type="button"
                  className={`preset-btn${i === run.index ? ' active' : ''}`}
                  aria-label={`Question ${i + 1}${run.answers[i] >= 0 ? ', answered' : ''}`}
                  onClick={() => setRun({ ...run, index: i })}>
                  {i + 1}{run.answers[i] >= 0 ? ' ✓' : ''}
                </button>
              ))}
            </div>
            <span className="spacer" />
            {run.index < run.test.questions.length - 1 ? (
              <button type="button" className="btn btn-primary"
                onClick={() => setRun({ ...run, index: run.index + 1 })}>
                Next <Icon name="chevronR" size={16} />
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={() => submit(run)}>
                Submit test
              </button>
            )}
          </div>
        </Section>
      </div>
    );
  }

  /* ---------------- Result + review ---------------- */
  if (result) {
    const verdict = result.percent >= 80 ? 'Excellent work.'
      : result.percent >= 60 ? 'Solid — review the misses below.'
        : result.percent >= 40 ? 'Getting there. The explanations will help.'
          : 'Tough one. Work through each explanation, then retry.';
    return (
      <div className="page">
        <PageHeader title="Test result" subtitle={result.test.title}
          actions={(
            <>
              <button type="button" className="btn btn-ghost" onClick={() => setResult(null)}>
                <Icon name="chevronL" size={16} /> All tests
              </button>
              <button type="button" className="btn btn-primary"
                onClick={() => start(result.test)}>
                <Icon name="rotate" size={16} /> Retake
              </button>
            </>
          )} />
        <Section className="score-hero">
          <span className="stat-icon tone-teal" style={{ width: 56, height: 56 }}>
            <Icon name="award" size={29} />
          </span>
          <div className="score-big">{result.percent}%</div>
          <p style={{ fontWeight: 680, fontSize: 17 }}>
            {result.score} of {result.total} correct
          </p>
          <p className="muted">{verdict}</p>
          <div style={{ width: 'min(420px, 100%)', marginTop: 8 }}>
            <ProgressBar value={result.score} max={Math.max(1, result.total)}
              label="Score" />
          </div>
        </Section>

        <Section title="Review">
          <div className="stack">
            {result.test.questions.map((q, qi) => {
              const mine = result.answers[qi];
              const correct = mine === q.answerIndex;
              return (
                <div key={q.id} className="card" style={{ background: 'var(--surface-2)' }}>
                  <div className="row" style={{ marginBottom: 12 }}>
                    <strong>{qi + 1}. {q.prompt}</strong>
                    <span className="spacer" />
                    <Badge tone={correct ? 'teal' : 'red'}>
                      {correct ? 'Correct' : mine < 0 ? 'Skipped' : 'Wrong'}
                    </Badge>
                  </div>
                  <div className="stack" style={{ gap: 8 }}>
                    {q.options.map((option, i) => (
                      <div key={i}
                        className={`option-btn${i === q.answerIndex ? ' correct' : i === mine ? ' wrong' : ''}`}
                        aria-label={`${option}${i === q.answerIndex ? ' (correct answer)' : i === mine ? ' (your answer)' : ''}`}>
                        <span className="option-letter">{LETTERS[i] ?? i + 1}</span>
                        {option}
                        {i === q.answerIndex ? <Badge tone="teal">correct</Badge> : null}
                        {i === mine && i !== q.answerIndex ? <Badge tone="red">your answer</Badge> : null}
                      </div>
                    ))}
                  </div>
                  {q.explanation ? (
                    <p className="muted" style={{ marginTop: 13 }}>
                      <strong style={{ color: 'var(--text)' }}>Explanation: </strong>
                      {q.explanation}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </Section>
      </div>
    );
  }

  /* ---------------- Test list + history ---------------- */
  const average = attempts.length
    ? Math.round(attempts.reduce((a, x) => a + x.percent, 0) / attempts.length) : 0;
  return (
    <div className="page">
      <PageHeader title="Mock tests"
        subtitle={`${tests.length} tests · ${attempts.length} attempts${attempts.length ? ` · average ${average}%` : ''}`}
        actions={(
          <button type="button" className="btn btn-primary" onClick={() => setCreateOpen(true)}>
            <Icon name="plus" size={16} /> Create test
          </button>
        )} />

      {tests.length === 0 ? (
        <Section>
          <EmptyState icon="clipboard" title="No mock tests yet"
            detail="Create a test with your own questions and explanations."
            action={(
              <button type="button" className="btn btn-primary" onClick={() => setCreateOpen(true)}>
                <Icon name="plus" size={16} /> Create a test
              </button>
            )} />
        </Section>
      ) : (
        <div className="deck-grid">
          {tests.map((test) => {
            const mine = attempts.filter((a) => a.testId === test.id);
            const best = mine.length ? Math.max(...mine.map((a) => a.percent)) : null;
            return (
              <div className="deck-card" key={test.id}>
                <div className="row">
                  <span className="deck-swatch" style={{ background: 'var(--indigo)' }}>
                    <Icon name="clipboard" size={21} />
                  </span>
                  <span className="spacer" />
                  <button type="button" className="icon-btn danger"
                    aria-label={`Delete test ${test.title}`}
                    onClick={() => setConfirmDelete(test)}>
                    <Icon name="trash" size={16} />
                  </button>
                </div>
                <div>
                  <div className="deck-name">{test.title}</div>
                  <div className="muted small">{test.subject || 'General'}</div>
                </div>
                <div className="deck-meta">
                  <Badge>{test.questions.length} questions</Badge>
                  <Badge tone="indigo">{test.durationMinutes} min</Badge>
                  {best !== null ? <Badge tone="teal">best {best}%</Badge> : <Badge>not attempted</Badge>}
                  {mine.length ? <Badge>{mine.length} attempt{mine.length === 1 ? '' : 's'}</Badge> : null}
                </div>
                <div className="row">
                  <button type="button" className="btn btn-primary btn-sm"
                    onClick={() => start(test)}>
                    <Icon name="play" size={14} /> Take test
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Section title="Attempt history">
        {attempts.length === 0 ? (
          <EmptyState icon="chart" title="No attempts yet"
            detail="Your scores and dates will appear here after your first test." />
        ) : (
          <div className="list">
            {attempts.slice(0, 15).map((a) => {
              const test = tests.find((t) => t.id === a.testId);
              return (
                <div className="list-item" key={a.id}>
                  <span className="plan-icon"><Icon name="clipboard" size={18} /></span>
                  <span className="list-main">
                    <span className="list-title">{test?.title ?? 'Deleted test'}</span>
                    <span className="list-sub" style={{ display: 'block' }}>
                      {fmtDate(a.completedAt)}
                      {a.durationSeconds ? ` · took ${Math.max(1, Math.round(a.durationSeconds / 60))} min` : ''}
                    </span>
                  </span>
                  <span className="muted small">{a.score}/{a.total}</span>
                  <Badge tone={a.percent >= 80 ? 'teal' : a.percent >= 50 ? 'amber' : 'red'}>
                    {a.percent}%
                  </Badge>
                </div>
              );
            })}
          </div>
        )}
      </Section>

      {createOpen ? (
        <CreateTestForm
          onClose={() => setCreateOpen(false)}
          onSave={(test) => {
            update((s) => {
              const cols = collections(s);
              return withCollections(s, { mockTests: [...cols.mockTests, makeTest(test, now)] });
            });
            setCreateOpen(false);
            toast(`Test "${test.title}" created with ${test.questions.length} questions.`);
          }}
        />
      ) : null}
      {confirmDelete ? (
        <ConfirmModal title="Delete test?"
          detail={`"${confirmDelete.title}" and its attempt history will be removed.`}
          onCancel={() => setConfirmDelete(null)}
          onConfirm={() => { remove(confirmDelete); setConfirmDelete(null); }} />
      ) : null}
    </div>
  );
}

/* ---------------- Create-test form ---------------- */

const blankQuestion = (): QuestionLike => ({
  id: newId(), prompt: '', options: ['', '', '', ''], answerIndex: 0, explanation: '',
});

function CreateTestForm({
  onClose, onSave,
}: {
  onClose: () => void;
  onSave: (test: TestLike) => void;
}) {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('Physics');
  const [duration, setDuration] = useState(20);
  const [questions, setQuestions] = useState<QuestionLike[]>([blankQuestion()]);
  const [error, setError] = useState('');

  function patchQuestion(i: number, patch: Partial<QuestionLike>) {
    setQuestions((qs) => qs.map((q, qi) => (qi === i ? { ...q, ...patch } : q)));
  }

  function save() {
    if (!title.trim()) { setError('Give the test a title.'); return; }
    const cleaned = questions
      .map((q) => ({
        ...q,
        prompt: q.prompt.trim(),
        options: q.options.map((o) => o.trim()),
        explanation: q.explanation.trim(),
      }))
      .filter((q) => q.prompt);
    if (!cleaned.length) { setError('Add at least one question.'); return; }
    for (const q of cleaned) {
      if (q.options.filter(Boolean).length < 2) {
        setError(`"${q.prompt}" needs at least two non-empty options.`);
        return;
      }
      if (!q.options[q.answerIndex]) {
        setError(`Mark a non-empty correct option for "${q.prompt}".`);
        return;
      }
    }
    onSave({
      id: '', title: title.trim(), subject,
      durationMinutes: Math.max(1, duration || 20),
      questions: cleaned.map((q) => ({
        ...q,
        options: q.options.filter(Boolean),
        answerIndex: q.options.filter(Boolean).indexOf(q.options[q.answerIndex]),
      })),
      createdAt: 0,
    });
  }

  return (
    <Modal title="Create mock test" onClose={onClose} wide>
      <div className="form-grid">
        <Field label="Test title">
          <input type="text" value={title} autoFocus
            placeholder="e.g. Physics Chapter 5 — Weekly mock"
            onChange={(e) => setTitle(e.target.value)} />
        </Field>
        <Field label="Subject">
          <select value={subject} onChange={(e) => setSubject(e.target.value)}>
            {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="Time limit (minutes)">
          <input type="number" min={1} max={300} value={duration}
            onChange={(e) => setDuration(Number(e.target.value))} />
        </Field>
      </div>

      {questions.map((q, qi) => (
        <div key={q.id} className="card" style={{ background: 'var(--surface-2)' }}>
          <div className="row" style={{ marginBottom: 12 }}>
            <strong>Question {qi + 1}</strong>
            <span className="spacer" />
            {questions.length > 1 ? (
              <button type="button" className="icon-btn danger"
                aria-label={`Remove question ${qi + 1}`}
                onClick={() => setQuestions((qs) => qs.filter((_, i) => i !== qi))}>
                <Icon name="trash" size={16} />
              </button>
            ) : null}
          </div>
          <div className="stack">
            <Field label="Question">
              <input type="text" value={q.prompt} placeholder="Type the question…"
                onChange={(e) => patchQuestion(qi, { prompt: e.target.value })} />
            </Field>
            <div className="form-grid">
              {q.options.map((option, oi) => (
                <Field key={oi} label={`Option ${LETTERS[oi]}${q.answerIndex === oi ? ' — correct' : ''}`}>
                  <span className="row" style={{ gap: 8 }}>
                    <input type="radio" name={`correct-${q.id}`}
                      checked={q.answerIndex === oi}
                      aria-label={`Mark option ${LETTERS[oi]} as correct`}
                      onChange={() => patchQuestion(qi, { answerIndex: oi })}
                      style={{ width: 18, height: 18, flex: 'none' }} />
                    <input type="text" value={option} placeholder={`Option ${LETTERS[oi]}`}
                      onChange={(e) => {
                        const options = [...q.options];
                        options[oi] = e.target.value;
                        patchQuestion(qi, { options });
                      }} />
                  </span>
                </Field>
              ))}
            </div>
            <Field label="Explanation (shown in review)">
              <input type="text" value={q.explanation}
                placeholder="Why is the correct option right?"
                onChange={(e) => patchQuestion(qi, { explanation: e.target.value })} />
            </Field>
          </div>
        </div>
      ))}

      <button type="button" className="btn btn-ghost"
        onClick={() => setQuestions((qs) => [...qs, blankQuestion()])}>
        <Icon name="plus" size={16} /> Add another question
      </button>
      {error ? <p role="alert" style={{ color: 'var(--red)', fontWeight: 620 }}>{error}</p> : null}
      <div className="modal-actions">
        <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button type="button" className="btn btn-primary" onClick={save}>Create test</button>
      </div>
    </Modal>
  );
}
