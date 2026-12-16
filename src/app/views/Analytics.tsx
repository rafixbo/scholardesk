import {
  analytics, collections, fmtDuration, forecastList,
} from '../adapters';
import type { ViewProps } from '../adapters';
import {
  BarChart, EmptyState, HBar, PageHeader, ProgressBar, Section, StatCard,
} from '../components';

export default function AnalyticsView({ state, now }: ViewProps) {
  const a = analytics(state, now);
  const c = collections(state);
  const forecast = forecastList(c.cards, 14, now);
  const subjectMax = Math.max(1, ...a.subjects.map((s) => s.minutes));
  const taskPct = a.tasksTotal ? Math.round((a.tasksDone / a.tasksTotal) * 100) : 0;
  const masteredPct = a.totalCards
    ? Math.round((a.masteredCards / a.totalCards) * 100) : 0;

  return (
    <div className="page">
      <PageHeader title="Analytics"
        subtitle="Your study data at a glance — everything is computed locally." />

      <div className="grid-4">
        <StatCard icon="flame" tone="amber" label="Streak"
          value={`${a.streak} day${a.streak === 1 ? '' : 's'}`} />
        <StatCard icon="timer" tone="teal" label="Focus this week"
          value={fmtDuration(a.focusWeekMinutes)}
          hint={`${fmtDuration(a.focusTotalMinutes)} all time`} />
        <StatCard icon="layers" tone="indigo" label="Retention"
          value={`${a.retention}%`}
          hint={`${a.masteredCards} of ${a.totalCards} cards mastered`} />
        <StatCard icon="clipboard" tone="pink" label="Mock average"
          value={a.mockTrend.length ? `${a.mockAverage}%` : '—'}
          hint={a.mockTrend.length ? 'Across all attempts' : 'Take a mock test'} />
      </div>

      <div className="grid-2">
        <Section title="Focus activity — last 14 days">
          {a.activity14.every((d) => d.minutes === 0) ? (
            <EmptyState icon="chart" title="No focus sessions yet"
              detail="Complete a pomodoro and your activity will chart here." />
          ) : (
            <BarChart height={170}
              data={a.activity14.map((d) => ({ label: d.label, value: d.minutes }))}
              unit="m" />
          )}
        </Section>

        <Section title="Review forecast — next 14 days">
          {a.totalCards === 0 ? (
            <EmptyState icon="layers" title="No flashcards yet"
              detail="Create a deck to see your upcoming review load." />
          ) : (
            <BarChart height={170}
              data={forecast.map((d, i) => ({
                label: i === 0 ? 'Today' : d.label, value: d.count,
              }))} />
          )}
          <p className="muted small" style={{ marginTop: 10 }}>
            {a.dueCards} card{a.dueCards === 1 ? '' : 's'} due today.
            Steady daily reviews keep the forecast flat.
          </p>
        </Section>
      </div>

      <div className="grid-2">
        <Section title="Subject breakdown">
          {a.subjects.length === 0 ? (
            <EmptyState icon="book" title="No subject data yet"
              detail="Focus sessions and decks will break down by subject here." />
          ) : (
            <div>
              {a.subjects.map((s) => (
                <HBar key={s.subject} label={s.subject} value={s.minutes}
                  max={subjectMax}
                  display={`${fmtDuration(s.minutes)} · ${s.cards} cards`} />
              ))}
            </div>
          )}
        </Section>

        <div className="stack">
          <Section title="Mock score trend">
            {a.mockTrend.length === 0 ? (
              <EmptyState icon="clipboard" title="No attempts yet"
                detail="Take a mock test to start your trend line." />
            ) : (
              <BarChart height={150} max={100} unit="%"
                data={a.mockTrend.map((m) => ({ label: m.label, value: m.percent }))} />
            )}
          </Section>

          <Section title="Progress summary">
            <div className="stack">
              <div>
                <div className="row" style={{ marginBottom: 7 }}>
                  <span style={{ fontWeight: 620 }}>Cards mastered</span>
                  <span className="spacer" />
                  <span className="muted small">{a.masteredCards}/{a.totalCards} · {masteredPct}%</span>
                </div>
                <ProgressBar value={a.masteredCards} max={Math.max(1, a.totalCards)}
                  label="Cards mastered" />
              </div>
              <div>
                <div className="row" style={{ marginBottom: 7 }}>
                  <span style={{ fontWeight: 620 }}>Tasks completed</span>
                  <span className="spacer" />
                  <span className="muted small">{a.tasksDone}/{a.tasksTotal} · {taskPct}%</span>
                </div>
                <ProgressBar value={a.tasksDone} max={Math.max(1, a.tasksTotal)}
                  label="Tasks completed" />
              </div>
              <div>
                <div className="row" style={{ marginBottom: 7 }}>
                  <span style={{ fontWeight: 620 }}>Retention</span>
                  <span className="spacer" />
                  <span className="muted small">{a.retention}%</span>
                </div>
                <ProgressBar value={a.retention} max={100} label="Retention" />
              </div>
              <p className="muted small">
                {a.notesCount} note{a.notesCount === 1 ? '' : 's'} written ·
                {' '}{c.decks.length} decks · {c.mockTests.length} mock tests
              </p>
            </div>
          </Section>
        </div>
      </div>
    </div>
  );
}
