import { useEffect, useMemo, useRef, useState } from 'react';
import {
  SUBJECTS, asSession, collections, fmtDate, fmtDuration, focusSummary,
  isToday, makeSession, settingsOf, streak, withCollections,
} from '../adapters';
import type { ViewProps } from '../adapters';
import {
  Badge, EmptyState, Field, Icon, PageHeader, ProgressBar, Section, StatCard,
} from '../components';

type Mode = 'focus' | 'break';

const PRESETS = [15, 25, 45, 60, 90];

export default function Focus({ state, update, toast, now }: ViewProps) {
  const c = collections(state);
  const settings = settingsOf(state);
  const [mode, setMode] = useState<Mode>('focus');
  const [subject, setSubject] = useState('Physics');
  const [totalSeconds, setTotalSeconds] = useState(settings.focusMinutes * 60);
  const [remaining, setRemaining] = useState(settings.focusMinutes * 60);
  const [running, setRunning] = useState(false);
  const [customMinutes, setCustomMinutes] = useState('');
  const startedAtRef = useRef<number | null>(null);
  const doneRef = useRef(false);

  const summary = focusSummary(c.sessions, now);
  const streakCount = streak(c.sessions, now);
  const todaySessions = useMemo(
    () => c.sessions.map(asSession)
      .filter((s) => s.mode === 'focus' && isToday(s.startedAt, now))
      .sort((a, b) => b.startedAt - a.startedAt),
    [c.sessions, now],
  );
  const subjects = useMemo(() => {
    const fromSessions = c.sessions.map((s) => asSession(s).subject);
    return [...new Set([...SUBJECTS, ...fromSessions])];
  }, [c.sessions]);

  function logSession(minutes: number, startedAt: number, completed: boolean) {
    if (minutes < 1) return;
    const session = makeSession({
      subject, minutes: Math.round(minutes),
      plannedMinutes: Math.round(totalSeconds / 60),
      mode: 'focus', completed,
      startedAt, endedAt: Date.now(),
    }, Date.now());
    update((s) => {
      const cols = collections(s);
      return withCollections(s, { sessions: [...cols.sessions, session] });
    });
  }

  function finish(completed: boolean) {
    const elapsedMinutes = (totalSeconds - remaining) / 60;
    if (mode === 'focus') {
      const minutes = completed ? totalSeconds / 60 : elapsedMinutes;
      if (minutes >= 1) {
        // Count as completed when finished, or when at least 80% done.
        const done = completed || elapsedMinutes >= (totalSeconds / 60) * 0.8;
        logSession(minutes, startedAtRef.current ?? Date.now() - minutes * 60_000, done);
        toast(completed
          ? `Focus complete — ${fmtDuration(Math.round(minutes))} of ${subject} logged.`
          : `Logged ${fmtDuration(Math.round(minutes))} of ${subject}.`);
      } else if (!completed) {
        toast('Session too short to log (under 1 minute).', 'info');
      }
    } else if (completed) {
      toast('Break over. Ready for the next focus block?', 'info');
    }
    setRunning(false);
    startedAtRef.current = null;
    const nextMode: Mode = completed ? (mode === 'focus' ? 'break' : 'focus') : mode;
    const nextMinutes = nextMode === 'focus' ? settings.focusMinutes : settings.breakMinutes;
    setMode(nextMode);
    setTotalSeconds(nextMinutes * 60);
    setRemaining(nextMinutes * 60);
  }

  /* Tick once per second while running; finish exactly once at zero. */
  useEffect(() => {
    if (!running) return;
    doneRef.current = false;
    const id = window.setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          window.clearInterval(id);
          if (!doneRef.current) {
            doneRef.current = true;
            window.setTimeout(() => finish(true), 0);
          }
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
    // finish reads current mode/total; the interval is recreated per run.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  function applyMinutes(minutes: number, nextMode: Mode = mode) {
    const clamped = Math.max(1, Math.min(240, Math.round(minutes)));
    setMode(nextMode);
    setRunning(false);
    startedAtRef.current = null;
    setTotalSeconds(clamped * 60);
    setRemaining(clamped * 60);
  }

  function toggleRun() {
    if (!running && startedAtRef.current === null) {
      startedAtRef.current = Date.now() - (totalSeconds - remaining) * 1000;
    }
    setRunning((r) => !r);
  }

  function reset() {
    setRunning(false);
    startedAtRef.current = null;
    setRemaining(totalSeconds);
  }

  const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
  const ss = String(remaining % 60).padStart(2, '0');
  const progress = totalSeconds > 0 ? 1 - remaining / totalSeconds : 0;
  const radius = 118;
  const circumference = 2 * Math.PI * radius;
  const goalPct = settings.dailyGoalMinutes > 0
    ? Math.min(100, Math.round((summary.todayMinutes / settings.dailyGoalMinutes) * 100)) : 0;

  return (
    <div className="page">
      <PageHeader title="Focus timer"
        subtitle="Pomodoro sessions are logged automatically when they finish." />

      <div className="grid-4">
        <StatCard icon="timer" tone="teal" label="Today"
          value={fmtDuration(summary.todayMinutes)}
          hint={`${summary.todayCount} session${summary.todayCount === 1 ? '' : 's'}`} />
        <StatCard icon="calendar" tone="indigo" label="This week"
          value={fmtDuration(summary.weekMinutes)} hint="Last 7 days" />
        <StatCard icon="flame" tone="amber" label="Streak"
          value={`${streakCount} day${streakCount === 1 ? '' : 's'}`} />
        <StatCard icon="target" tone="pink" label="Daily goal"
          value={`${goalPct}%`} hint={`of ${fmtDuration(settings.dailyGoalMinutes)}`} />
      </div>

      <div className="timer-layout">
        <Section className="timer-card">
          <div className="segmented" role="tablist" aria-label="Timer mode">
            <button type="button" role="tab" aria-selected={mode === 'focus'}
              className={mode === 'focus' ? 'active' : ''}
              onClick={() => applyMinutes(settings.focusMinutes, 'focus')}>
              Focus
            </button>
            <button type="button" role="tab" aria-selected={mode === 'break'}
              className={mode === 'break' ? 'active' : ''}
              onClick={() => applyMinutes(settings.breakMinutes, 'break')}>
              Break
            </button>
          </div>

          <div className="timer-ring-wrap">
            <svg width="272" height="272" viewBox="0 0 272 272" aria-hidden="true">
              <circle className="timer-ring-track" cx="136" cy="136" r={radius} />
              <circle
                className={`timer-ring-fill${mode === 'break' ? ' break' : ''}`}
                cx="136" cy="136" r={radius}
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - progress)}
              />
            </svg>
            <div className="timer-center" role="timer"
              aria-label={`${mm} minutes ${ss} seconds remaining`}>
              <span className="timer-mode">{mode === 'focus' ? subject : 'Break'}</span>
              <span className="timer-time">{mm}:{ss}</span>
              <span className="muted small">
                {running ? 'Stay with it' : remaining < totalSeconds ? 'Paused' : 'Ready when you are'}
              </span>
            </div>
          </div>

          <div className="timer-controls">
            <button type="button" className="icon-btn" onClick={reset}
              aria-label="Reset timer" style={{ width: 46, height: 46 }}>
              <Icon name="rotate" size={21} />
            </button>
            <button type="button" className="timer-main-btn" onClick={toggleRun}
              aria-label={running ? 'Pause timer' : 'Start timer'}>
              <Icon name={running ? 'pause' : 'play'} size={27} />
            </button>
            <button type="button" className="icon-btn"
              onClick={() => finish(false)} aria-label="Finish and log session"
              style={{ width: 46, height: 46 }}>
              <Icon name="check" size={22} />
            </button>
          </div>

          <div style={{ width: '100%', maxWidth: 420 }}>
            <Field label="Subject">
              <select value={subject} onChange={(e) => setSubject(e.target.value)}
                aria-label="Focus subject">
                {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </Field>
          </div>

          <div className="preset-row" role="group" aria-label="Duration presets">
            {PRESETS.map((m) => (
              <button key={m} type="button"
                className={`preset-btn${totalSeconds === m * 60 && mode === 'focus' ? ' active' : ''}`}
                onClick={() => applyMinutes(m, 'focus')}>
                {m} min
              </button>
            ))}
            <span className="row" style={{ gap: 6 }}>
              <input type="number" min={1} max={240} placeholder="Custom"
                aria-label="Custom minutes" value={customMinutes}
                onChange={(e) => setCustomMinutes(e.target.value)}
                style={{ width: 92, padding: '6px 10px', borderRadius: 999 }} />
              <button type="button" className="preset-btn"
                onClick={() => {
                  const m = Number(customMinutes);
                  if (m > 0) { applyMinutes(m, 'focus'); setCustomMinutes(''); }
                }}>
                Set
              </button>
            </span>
          </div>
          <p className="muted small">
            Defaults from Settings: {settings.focusMinutes} min focus · {settings.breakMinutes} min break.
            Finishing early logs the elapsed time.
          </p>
        </Section>

        <div className="stack">
          <Section title="Daily goal">
            <div className="row" style={{ marginBottom: 10 }}>
              <strong style={{ fontSize: 20 }}>{fmtDuration(summary.todayMinutes)}</strong>
              <span className="muted">of {fmtDuration(settings.dailyGoalMinutes)}</span>
              <span className="spacer" />
              <Badge tone={goalPct >= 100 ? 'teal' : 'indigo'}>{goalPct}%</Badge>
            </div>
            <ProgressBar value={summary.todayMinutes} max={settings.dailyGoalMinutes}
              label="Daily focus goal" />
          </Section>

          <Section title="Today's sessions">
            {todaySessions.length === 0 ? (
              <EmptyState icon="timer" title="No sessions yet today"
                detail="Start the timer and your first session will appear here." />
            ) : (
              <div className="list">
                {todaySessions.map((s) => (
                  <div className="list-item" key={s.id}>
                    <span className="plan-icon"><Icon name="timer" size={18} /></span>
                    <span className="list-main">
                      <span className="list-title">{s.subject}</span>
                      <span className="list-sub" style={{ display: 'block' }}>
                        {new Date(s.startedAt).toLocaleTimeString(undefined,
                          { hour: 'numeric', minute: '2-digit' })}
                        {' · '}{fmtDate(s.startedAt)}
                      </span>
                    </span>
                    <Badge tone="teal">{fmtDuration(s.minutes)}</Badge>
                  </div>
                ))}
              </div>
            )}
          </Section>
        </div>
      </div>
    </div>
  );
}
