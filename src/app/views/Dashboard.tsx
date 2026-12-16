import {
  asNote, asTask, collections, daysUntil, dueList, fmtDate, fmtDuration,
  focusSummary, forecastList, planItems, settingsOf, startOfDay, streak,
} from '../adapters';
import type { ViewKey, ViewProps } from '../adapters';
import { Badge, BarChart, EmptyState, Icon, ProgressBar, Section, StatCard } from '../components';
import type { IconName } from '../components';

const PLAN_ICONS: Record<string, IconName> = {
  review: 'layers', card: 'layers', focus: 'timer', task: 'calendar',
  note: 'note', mock: 'clipboard', test: 'clipboard',
};

export default function Dashboard({ state, navigate, now }: ViewProps) {
  const c = collections(state);
  const settings = settingsOf(state);
  const due = dueList(c.cards, now).length;
  const focus = focusSummary(c.sessions, now);
  const streakCount = streak(c.sessions, now);
  const plan = planItems(state, now);
  const forecast = forecastList(c.cards, 7, now);
  const examDays = daysUntil(settings.examDate, now);
  const hour = new Date(now).getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const todayTasks = c.tasks.map(asTask)
    .filter((t) => !t.done && (t.dueAt === null || startOfDay(t.dueAt) <= startOfDay(now)))
    .slice(0, 5);
  const recentNotes = c.notes.map(asNote)
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt)
    .slice(0, 4);
  const goalPct = settings.dailyGoalMinutes > 0
    ? Math.min(100, Math.round((focus.todayMinutes / settings.dailyGoalMinutes) * 100)) : 0;

  const quick: { view: ViewKey; icon: IconName; title: string; detail: string }[] = [
    { view: 'flashcards', icon: 'layers', title: 'Review cards', detail: `${due} due now` },
    { view: 'focus', icon: 'timer', title: 'Start focus', detail: `${settings.focusMinutes} min pomodoro` },
    { view: 'notes', icon: 'note', title: 'Write a note', detail: 'Capture and generate cards' },
    { view: 'mocks', icon: 'clipboard', title: 'Take a mock', detail: `${c.mockTests.length} tests available` },
  ];

  return (
    <div className="page">
      <div className="hero">
        <div>
          <h1>{greeting}, {settings.name}</h1>
          <p>
            {due > 0
              ? `You have ${due} flashcard${due === 1 ? '' : 's'} ready for review. A short session now keeps your retention curve flat.`
              : 'All caught up on reviews. Use the time for a focus block or a mock test.'}
          </p>
          <div className="row-wrap" style={{ marginTop: 16 }}>
            <button type="button" className="btn" onClick={() => navigate('flashcards')}>
              <Icon name="layers" size={17} /> {due > 0 ? `Review ${due} due cards` : 'Open flashcards'}
            </button>
            <button type="button" className="btn" onClick={() => navigate('focus')}>
              <Icon name="play" size={16} /> Start focus session
            </button>
          </div>
        </div>
        <div className="hero-side" aria-label={`${streakCount} day streak`}>
          <div className="hero-count">{streakCount}</div>
          <span>day study streak</span>
        </div>
      </div>

      <div className="grid-4">
        <StatCard icon="layers" tone="teal" label="Due reviews" value={String(due)}
          hint={`${c.cards.length} cards in ${c.decks.length} decks`} />
        <StatCard icon="timer" tone="indigo" label="Focus today"
          value={fmtDuration(focus.todayMinutes)}
          hint={`${goalPct}% of ${fmtDuration(settings.dailyGoalMinutes)} goal`} />
        <StatCard icon="flame" tone="amber" label="Streak"
          value={`${streakCount} day${streakCount === 1 ? '' : 's'}`}
          hint={focus.todayCount > 0 ? 'Studied today — keep it alive' : 'Study today to extend it'} />
        <StatCard icon="flag" tone="pink"
          label={settings.examTitle || 'Exam countdown'}
          value={examDays === null ? 'Not set'
            : examDays < 0 ? 'Passed' : examDays === 0 ? 'Today' : `${examDays} days`}
          hint={settings.examDate ? fmtDate(new Date(`${settings.examDate}T09:00:00`).getTime())
            : 'Set an exam date in Settings'} />
      </div>

      <div className="grid-2">
        <Section title="Today's plan">
          {plan.length === 0 ? (
            <EmptyState icon="check" title="Nothing planned"
              detail="Add tasks in the Planner and they will show up here." />
          ) : (
            <div className="stack">
              {plan.map((item, i) => (
                <button key={`${item.title}-${i}`} type="button" className="plan-item"
                  onClick={() => navigate(item.view)}>
                  <span className="plan-icon">
                    <Icon name={PLAN_ICONS[item.kind.toLowerCase()] ?? 'target'} size={19} />
                  </span>
                  <span className="list-main">
                    <span className="list-title">{item.title}</span>
                    {item.detail ? <span className="list-sub" style={{ display: 'block' }}>{item.detail}</span> : null}
                  </span>
                  <Icon name="chevronR" size={17} />
                </button>
              ))}
            </div>
          )}
        </Section>

        <div className="stack">
          <Section title="Daily focus goal">
            <div className="row" style={{ marginBottom: 10 }}>
              <strong style={{ fontSize: 20 }}>{fmtDuration(focus.todayMinutes)}</strong>
              <span className="muted">of {fmtDuration(settings.dailyGoalMinutes)}</span>
              <span className="spacer" />
              <Badge tone={goalPct >= 100 ? 'teal' : 'indigo'}>{goalPct}%</Badge>
            </div>
            <ProgressBar value={focus.todayMinutes} max={settings.dailyGoalMinutes}
              label="Daily focus goal progress" />
            <p className="muted small" style={{ marginTop: 10 }}>
              {focus.todayCount} session{focus.todayCount === 1 ? '' : 's'} today ·
              {' '}{fmtDuration(focus.weekMinutes)} this week
            </p>
          </Section>
          <Section title="Review forecast — next 7 days">
            <BarChart height={128}
              data={forecast.map((d) => ({ label: d.label, value: d.count }))} />
          </Section>
        </div>
      </div>

      <div>
        <h2 style={{ fontSize: 17, marginBottom: 13 }}>Quick actions</h2>
        <div className="quick-actions">
          {quick.map((q) => (
            <button key={q.view} type="button" className="quick-action"
              onClick={() => navigate(q.view)}>
              <span className="plan-icon"><Icon name={q.icon} size={20} /></span>
              {q.title}
              <small>{q.detail}</small>
            </button>
          ))}
        </div>
      </div>

      <div className="grid-2">
        <Section title="Tasks for today"
          action={<button type="button" className="btn btn-ghost btn-sm"
            onClick={() => navigate('planner')}>Open planner</button>}>
          {todayTasks.length === 0 ? (
            <EmptyState icon="calendar" title="No open tasks for today"
              detail="Plan your next study block in the Planner." />
          ) : (
            <div className="list">
              {todayTasks.map((t) => (
                <div className="list-item" key={t.id}>
                  <span className="list-main">
                    <span className="list-title">{t.title}</span>
                    <span className="list-sub" style={{ display: 'block' }}>
                      {t.subject || 'General'}
                      {t.dueAt ? ` · due ${fmtDate(t.dueAt)}` : ''}
                    </span>
                  </span>
                  <Badge tone={t.priority === 'high' ? 'red' : t.priority === 'medium' ? 'amber' : 'neutral'}>
                    {t.priority}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Section>

        <Section title="Recent notes"
          action={<button type="button" className="btn btn-ghost btn-sm"
            onClick={() => navigate('notes')}>All notes</button>}>
          {recentNotes.length === 0 ? (
            <EmptyState icon="note" title="No notes yet"
              detail="Write your first note and turn it into flashcards." />
          ) : (
            <div className="list">
              {recentNotes.map((n) => (
                <div className="list-item" key={n.id}>
                  <span className="list-main">
                    <span className="list-title">
                      {n.pinned ? 'Pinned · ' : ''}{n.title}
                    </span>
                    <span className="list-sub" style={{ display: 'block' }}>
                      {n.subject || 'General'} · {fmtDate(n.updatedAt)}
                    </span>
                  </span>
                  {n.tags.slice(0, 2).map((tag) => <Badge key={tag}>{tag}</Badge>)}
                </div>
              ))}
            </div>
          )}
        </Section>
      </div>
    </div>
  );
}
