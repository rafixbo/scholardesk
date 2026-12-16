import { useMemo, useState } from 'react';
import {
  SUBJECTS, asTask, collections, dateInputValue, fmtDate, isToday,
  makeTask, parseDateInput, startOfDay, withCollections,
} from '../adapters';
import type { Priority, TaskLike, ViewProps } from '../adapters';
import {
  Badge, ConfirmModal, EmptyState, Field, Icon, Modal, PageHeader,
  ProgressBar, Section, StatCard,
} from '../components';

type Filter = 'today' | 'upcoming' | 'done' | 'all';

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'today', label: 'Today' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'done', label: 'Done' },
  { key: 'all', label: 'All' },
];

const PRIORITY_TONE = { high: 'red', medium: 'amber', low: 'neutral' } as const;
const PRIORITY_ORDER: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

export default function Planner({ state, update, toast, now }: ViewProps) {
  const c = collections(state);
  const tasks = useMemo(() => c.tasks.map(asTask), [c.tasks]);
  const [filter, setFilter] = useState<Filter>('today');
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [modal, setModal] = useState<TaskLike | 'new' | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<TaskLike | null>(null);

  const todayStart = startOfDay(now);
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    // Week starting Monday of the current week.
    const dow = (new Date(now).getDay() + 6) % 7;
    return todayStart - dow * 86_400_000 + i * 86_400_000;
  });

  const visible = tasks
    .filter((t) => {
      if (selectedDay !== null) {
        return t.dueAt !== null && startOfDay(t.dueAt) === selectedDay;
      }
      switch (filter) {
        case 'today':
          return !t.done && (t.dueAt === null || startOfDay(t.dueAt) <= todayStart);
        case 'upcoming':
          return !t.done && t.dueAt !== null && startOfDay(t.dueAt) > todayStart;
        case 'done':
          return t.done;
        default:
          return true;
      }
    })
    .sort((a, b) =>
      Number(a.done) - Number(b.done)
      || PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
      || (a.dueAt ?? Number.MAX_SAFE_INTEGER) - (b.dueAt ?? Number.MAX_SAFE_INTEGER));

  const doneCount = tasks.filter((t) => t.done).length;
  const openToday = tasks.filter((t) => !t.done
    && (t.dueAt === null || startOfDay(t.dueAt) <= todayStart)).length;
  const overdue = tasks.filter((t) => !t.done && t.dueAt !== null
    && startOfDay(t.dueAt) < todayStart).length;
  const completion = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;

  function toggle(task: TaskLike) {
    update((s) => {
      const cols = collections(s);
      return withCollections(s, {
        tasks: cols.tasks.map((t) => {
          const l = asTask(t);
          return l.id === task.id
            ? makeTask({ ...l, done: !l.done, completedAt: !l.done ? Date.now() : null }, now)
            : t;
        }),
      });
    });
    if (!task.done) toast(`Done: ${task.title}`);
  }

  function save(form: TaskLike) {
    const task = makeTask(form, now);
    update((s) => {
      const cols = collections(s);
      const exists = cols.tasks.some((t) => asTask(t).id === form.id && form.id !== '');
      return withCollections(s, {
        tasks: exists
          ? cols.tasks.map((t) => (asTask(t).id === form.id ? task : t))
          : [...cols.tasks, task],
      });
    });
    setModal(null);
    toast(modal === 'new' ? 'Task added to your planner.' : 'Task updated.');
  }

  function remove(task: TaskLike) {
    update((s) => {
      const cols = collections(s);
      return withCollections(s, {
        tasks: cols.tasks.filter((t) => asTask(t).id !== task.id),
      });
    });
    toast('Task deleted.', 'info');
  }

  return (
    <div className="page">
      <PageHeader title="Planner" subtitle="Plan study tasks by subject, priority and due date."
        actions={(
          <button type="button" className="btn btn-primary" onClick={() => setModal('new')}>
            <Icon name="plus" size={16} /> New task
          </button>
        )} />

      <div className="grid-4">
        <StatCard icon="calendar" tone="teal" label="Open today" value={String(openToday)} />
        <StatCard icon="flag" tone="pink" label="Overdue" value={String(overdue)}
          hint={overdue ? 'Reschedule or clear them' : 'Nothing overdue'} />
        <StatCard icon="check" tone="indigo" label="Completed"
          value={`${doneCount} / ${tasks.length}`} hint={`${completion}% of all tasks`} />
        <StatCard icon="target" tone="amber" label="Completion" value={`${completion}%`} />
      </div>

      <Section title="This week">
        <div className="week-strip" role="group" aria-label="Days of this week">
          {weekDays.map((day) => {
            const count = tasks.filter((t) => t.dueAt !== null
              && startOfDay(t.dueAt) === day).length;
            const open = tasks.filter((t) => !t.done && t.dueAt !== null
              && startOfDay(t.dueAt) === day).length;
            const d = new Date(day);
            return (
              <button key={day} type="button"
                className={`week-day${isToday(day, now) ? ' today' : ''}${selectedDay === day ? ' selected' : ''}`}
                aria-pressed={selectedDay === day}
                aria-label={`${d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}, ${count} tasks`}
                onClick={() => setSelectedDay(selectedDay === day ? null : day)}>
                <span className="dow">{d.toLocaleDateString(undefined, { weekday: 'short' })}</span>
                <span className="dom" style={{ display: 'block' }}>{d.getDate()}</span>
                <span className="count">
                  {count === 0 ? '—' : open > 0 ? `${open} open` : 'all done'}
                </span>
              </button>
            );
          })}
        </div>
        {selectedDay !== null ? (
          <p className="muted small" style={{ marginTop: 11 }}>
            Showing tasks due {fmtDate(selectedDay)}.{' '}
            <button type="button" className="btn btn-ghost btn-sm"
              onClick={() => setSelectedDay(null)}>Clear day filter</button>
          </p>
        ) : null}
      </Section>

      <Section
        title={selectedDay !== null ? `Tasks — ${fmtDate(selectedDay)}` : 'Tasks'}
        action={(
          <div className="segmented" role="tablist" aria-label="Task filter">
            {FILTERS.map((f) => (
              <button key={f.key} type="button" role="tab"
                aria-selected={filter === f.key && selectedDay === null}
                className={filter === f.key && selectedDay === null ? 'active' : ''}
                onClick={() => { setFilter(f.key); setSelectedDay(null); }}>
                {f.label}
              </button>
            ))}
          </div>
        )}
      >
        <ProgressBar value={doneCount} max={Math.max(1, tasks.length)}
          label="Overall task completion" />
        {visible.length === 0 ? (
          <EmptyState icon="calendar"
            title={filter === 'done' ? 'Nothing completed yet' : 'No tasks here'}
            detail="Add a task with a subject and due date to plan your study."
            action={(
              <button type="button" className="btn btn-primary" onClick={() => setModal('new')}>
                <Icon name="plus" size={16} /> Add a task
              </button>
            )} />
        ) : (
          <div className="list" style={{ marginTop: 6 }}>
            {visible.map((task) => {
              const isOverdue = !task.done && task.dueAt !== null
                && startOfDay(task.dueAt) < todayStart;
              return (
                <div className="list-item" key={task.id}>
                  <button type="button"
                    className={`task-check${task.done ? ' done' : ''}`}
                    aria-pressed={task.done}
                    aria-label={task.done ? `Reopen ${task.title}` : `Complete ${task.title}`}
                    onClick={() => toggle(task)}>
                    {task.done ? <Icon name="check" size={14} /> : null}
                  </button>
                  <span className="list-main">
                    <span className={`list-title${task.done ? ' task-title-done' : ''}`}>
                      {task.title}
                    </span>
                    <span className="list-sub" style={{ display: 'block' }}>
                      {task.subject || 'General'}
                      {task.dueAt ? ` · ${isToday(task.dueAt, now) ? 'due today' : `due ${fmtDate(task.dueAt)}`}` : ' · no due date'}
                      {task.done && task.completedAt ? ` · done ${fmtDate(task.completedAt)}` : ''}
                    </span>
                  </span>
                  {isOverdue ? <Badge tone="red">overdue</Badge> : null}
                  <Badge tone={PRIORITY_TONE[task.priority]}>{task.priority}</Badge>
                  <button type="button" className="icon-btn" aria-label={`Edit ${task.title}`}
                    onClick={() => setModal(task)}>
                    <Icon name="edit" size={16} />
                  </button>
                  <button type="button" className="icon-btn danger" aria-label={`Delete ${task.title}`}
                    onClick={() => setConfirmDelete(task)}>
                    <Icon name="trash" size={16} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </Section>

      {modal ? (
        <TaskForm
          initial={modal === 'new' ? null : modal}
          defaultDue={selectedDay ?? todayStart}
          onClose={() => setModal(null)}
          onSave={save}
        />
      ) : null}
      {confirmDelete ? (
        <ConfirmModal title="Delete task?"
          detail={`"${confirmDelete.title}" will be removed from your planner.`}
          onCancel={() => setConfirmDelete(null)}
          onConfirm={() => { remove(confirmDelete); setConfirmDelete(null); }} />
      ) : null}
    </div>
  );
}

function TaskForm({
  initial, defaultDue, onClose, onSave,
}: {
  initial: TaskLike | null;
  defaultDue: number;
  onClose: () => void;
  onSave: (task: TaskLike) => void;
}) {
  const [form, setForm] = useState<TaskLike>(initial ?? {
    id: '', title: '', subject: 'Physics', priority: 'medium',
    dueAt: defaultDue, done: false, createdAt: 0, completedAt: null,
  });
  return (
    <Modal title={initial ? 'Edit task' : 'New task'} onClose={onClose}>
      <Field label="Task">
        <input type="text" value={form.title} autoFocus
          placeholder="e.g. Finish rotational mechanics problems"
          onChange={(e) => setForm({ ...form, title: e.target.value })} />
      </Field>
      <div className="form-grid">
        <Field label="Subject">
          <select value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}>
            {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="Priority">
          <select value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </Field>
        <Field label="Due date">
          <input type="date" value={dateInputValue(form.dueAt)}
            onChange={(e) => setForm({ ...form, dueAt: parseDateInput(e.target.value) })} />
        </Field>
      </div>
      <div className="modal-actions">
        <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button type="button" className="btn btn-primary" disabled={!form.title.trim()}
          onClick={() => onSave({ ...form, title: form.title.trim() })}>
          {initial ? 'Save task' : 'Add task'}
        </button>
      </div>
    </Modal>
  );
}
