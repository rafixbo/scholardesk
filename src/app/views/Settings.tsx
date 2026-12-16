import { useRef, useState } from 'react';
import {
  collections, download, exportJson, importJson, seedState, settingsOf,
  withSettings,
} from '../adapters';
import type { SettingsLike, ViewProps } from '../adapters';
import { ConfirmModal, Icon, PageHeader, Section } from '../components';

export const SHORTCUTS: { keys: string; action: string }[] = [
  { keys: '1 – 8', action: 'Switch between Dashboard, Flashcards, Focus, Planner, Notes, Mock Tests, Analytics and Settings' },
  { keys: '/', action: 'Focus global search' },
  { keys: '?', action: 'Open this shortcuts list' },
  { keys: 'Space', action: 'Flip the current flashcard' },
  { keys: '1 – 4', action: 'Grade a flipped card (Again, Hard, Good, Easy)' },
  { keys: 'Esc', action: 'Close dialogs, search results or a study session' },
];

export default function SettingsView({ state, update, toast }: ViewProps) {
  const settings = settingsOf(state);
  const c = collections(state);
  const fileRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmImport, setConfirmImport] = useState<string | null>(null);

  function patch(p: Partial<SettingsLike>, message?: string) {
    update((s) => withSettings(s, p));
    if (message) toast(message);
  }

  function numberPatch(
    key: 'dailyGoalMinutes' | 'dailyGoalCards' | 'focusMinutes' | 'breakMinutes',
    value: string, min: number, max: number) {
    const n = Number(value);
    if (!Number.isFinite(n)) return;
    patch({ [key]: Math.max(min, Math.min(max, Math.round(n))) } as Partial<SettingsLike>);
  }

  function doExport() {
    download('scholardesk-backup.json', exportJson(state), 'application/json');
    toast('Backup exported as scholardesk-backup.json.');
  }

  function doImport(json: string) {
    try {
      const imported = importJson(json);
      update(() => imported);
      toast('Backup imported. Welcome back.');
    } catch {
      toast('That file is not a valid ScholarDesk backup.', 'error');
    }
  }

  return (
    <div className="page">
      <PageHeader title="Settings"
        subtitle="Preferences, data backup and keyboard shortcuts. Everything stays on this device." />

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="stack">
          <Section title="Profile and appearance">
            <div className="setting-row">
              <div className="grow">
                <strong>Your name</strong>
                <p className="muted small">Used in the dashboard greeting.</p>
              </div>
              <input type="text" value={settings.name} aria-label="Your name"
                onChange={(e) => patch({ name: e.target.value })} />
            </div>
            <div className="setting-row">
              <div className="grow">
                <strong>Theme</strong>
                <p className="muted small">
                  Currently {settings.theme}. Switch any time — it applies instantly.
                </p>
              </div>
              <span className="row" style={{ gap: 9 }}>
                <Icon name="moon" size={17} />
                <button type="button" role="switch" className="switch"
                  aria-checked={settings.theme === 'light'}
                  aria-label="Light theme"
                  onClick={() => patch(
                    { theme: settings.theme === 'dark' ? 'light' : 'dark' },
                    `Switched to ${settings.theme === 'dark' ? 'light' : 'dark'} theme.`)} />
                <Icon name="sun" size={17} />
              </span>
            </div>
          </Section>

          <Section title="Study defaults">
            <div className="setting-row">
              <div className="grow">
                <strong>Daily focus goal (minutes)</strong>
                <p className="muted small">Target shown on the dashboard and focus page.</p>
              </div>
              <input type="number" min={10} max={720} value={settings.dailyGoalMinutes}
                aria-label="Daily focus goal in minutes"
                onChange={(e) => numberPatch('dailyGoalMinutes', e.target.value, 10, 720)} />
            </div>
            <div className="setting-row">
              <div className="grow">
                <strong>Daily review goal (cards)</strong>
                <p className="muted small">Cards to review each day; shapes your daily plan.</p>
              </div>
              <input type="number" min={5} max={500} value={settings.dailyGoalCards}
                aria-label="Daily review goal in cards"
                onChange={(e) => numberPatch('dailyGoalCards', e.target.value, 5, 500)} />
            </div>
            <div className="setting-row">
              <div className="grow">
                <strong>Focus block (minutes)</strong>
                <p className="muted small">Default pomodoro length.</p>
              </div>
              <input type="number" min={5} max={180} value={settings.focusMinutes}
                aria-label="Focus block minutes"
                onChange={(e) => numberPatch('focusMinutes', e.target.value, 5, 180)} />
            </div>
            <div className="setting-row">
              <div className="grow">
                <strong>Break (minutes)</strong>
                <p className="muted small">Break length after a focus block.</p>
              </div>
              <input type="number" min={1} max={60} value={settings.breakMinutes}
                aria-label="Break minutes"
                onChange={(e) => numberPatch('breakMinutes', e.target.value, 1, 60)} />
            </div>
            <div className="setting-row">
              <div className="grow">
                <strong>Exam name</strong>
                <p className="muted small">Label for the dashboard countdown.</p>
              </div>
              <input type="text" value={settings.examTitle} aria-label="Exam name"
                placeholder="e.g. HSC 2027"
                onChange={(e) => patch({ examTitle: e.target.value })} />
            </div>
            <div className="setting-row">
              <div className="grow">
                <strong>Exam date</strong>
                <p className="muted small">Drives the countdown card.</p>
              </div>
              <input type="date" value={settings.examDate ?? ''} aria-label="Exam date"
                onChange={(e) => patch({ examDate: e.target.value || null })} />
            </div>
          </Section>
        </div>

        <div className="stack">
          <Section title="Your data">
            <p className="muted" style={{ marginBottom: 14 }}>
              {c.decks.length} decks · {c.cards.length} cards · {c.notes.length} notes ·
              {' '}{c.tasks.length} tasks · {c.sessions.length} focus sessions ·
              {' '}{c.mockTests.length} mock tests. Stored locally; export a backup
              before switching devices.
            </p>
            <div className="row-wrap">
              <button type="button" className="btn btn-primary" onClick={doExport}>
                <Icon name="download" size={16} /> Export backup (JSON)
              </button>
              <button type="button" className="btn btn-ghost"
                onClick={() => fileRef.current?.click()}>
                <Icon name="upload" size={16} /> Import backup
              </button>
              <input ref={fileRef} type="file" accept=".json,application/json" hidden
                aria-label="Choose backup file"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (!file) return;
                  void file.text().then((text) => setConfirmImport(text));
                }} />
            </div>
            <div className="setting-row" style={{ marginTop: 8 }}>
              <div className="grow">
                <strong>Reset to starter data</strong>
                <p className="muted small">
                  Replaces everything with the sample decks, notes and tests.
                </p>
              </div>
              <button type="button" className="btn btn-ghost"
                style={{ color: 'var(--red)' }}
                onClick={() => setConfirmReset(true)}>
                <Icon name="rotate" size={16} /> Reset
              </button>
            </div>
          </Section>

          <Section title="Keyboard shortcuts">
            {SHORTCUTS.map((s) => (
              <div className="shortcut-row" key={s.keys + s.action}>
                <span className="muted">{s.action}</span>
                <span className="kbd">{s.keys}</span>
              </div>
            ))}
          </Section>

          <Section title="About ScholarDesk">
            <p className="muted">
              ScholarDesk is a local-first desktop study suite: spaced-repetition
              flashcards, a pomodoro focus timer, a planner, markdown notes and
              mock tests with explanations — no account, no cloud, your data
              never leaves this machine unless you export it.
            </p>
            <p className="muted small" style={{ marginTop: 10 }}>
              Version 1.0.0 · Built with Electron, React and TypeScript.
            </p>
          </Section>
        </div>
      </div>

      {confirmReset ? (
        <ConfirmModal title="Reset ScholarDesk?"
          detail="All decks, cards, notes, tasks, sessions and attempts will be replaced with the starter data. Export a backup first if you want to keep them."
          confirmLabel="Reset everything"
          onCancel={() => setConfirmReset(false)}
          onConfirm={() => {
            update(() => seedState(Date.now()));
            setConfirmReset(false);
            toast('Reset to starter data.', 'info');
          }} />
      ) : null}
      {confirmImport !== null ? (
        <ConfirmModal title="Import backup?"
          detail="Importing replaces your current decks, cards, notes, tasks, sessions and tests with the backup contents."
          confirmLabel="Import and replace"
          onCancel={() => setConfirmImport(null)}
          onConfirm={() => { doImport(confirmImport); setConfirmImport(null); }} />
      ) : null}
    </div>
  );
}
