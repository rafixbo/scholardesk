import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import {
  collections, dueList, loadInitial, newId, persist, searchHits, settingsOf,
  streak, withSettings,
} from './adapters';
import type { Toast, ToastKind, ViewKey, ViewProps } from './adapters';
import { Icon, Modal } from './components';
import type { IconName } from './components';
import Dashboard from './views/Dashboard';
import Flashcards from './views/Flashcards';
import Focus from './views/Focus';
import Planner from './views/Planner';
import Notes from './views/Notes';
import MockTests from './views/MockTests';
import AnalyticsView from './views/Analytics';
import SettingsView, { SHORTCUTS } from './views/Settings';

const NAV: { key: ViewKey; label: string; icon: IconName }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { key: 'flashcards', label: 'Flashcards', icon: 'layers' },
  { key: 'focus', label: 'Focus', icon: 'timer' },
  { key: 'planner', label: 'Planner', icon: 'calendar' },
  { key: 'notes', label: 'Notes', icon: 'note' },
  { key: 'mocks', label: 'Mock Tests', icon: 'clipboard' },
  { key: 'analytics', label: 'Analytics', icon: 'chart' },
  { key: 'settings', label: 'Settings', icon: 'gear' },
];

const HIT_ICONS: Record<string, IconName> = {
  deck: 'layers', card: 'layers', note: 'note', task: 'calendar',
  'mock test': 'clipboard', test: 'clipboard', mock: 'clipboard',
};

export default function App() {
  const [state, setState] = useState(() => loadInitial(Date.now()));
  const [view, setView] = useState<ViewKey>('dashboard');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const searchRef = useRef<HTMLInputElement>(null);
  const firstRender = useRef(true);

  const settings = settingsOf(state);
  const cols = collections(state);
  const dueCount = dueList(cols.cards, now).length;
  const streakCount = streak(cols.sessions, now);
  const hits = useMemo(() => searchHits(state, query), [state, query]);

  /* Persist every change (skip the initial load). */
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    persist(state);
  }, [state]);

  /* Theme follows settings. */
  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
  }, [settings.theme]);

  /* Refresh "now" every minute so due counts and dates stay honest. */
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const toast = useCallback((message: string, kind: ToastKind = 'success') => {
    const id = newId();
    setToasts((t) => [...t.slice(-3), { id, message, kind }]);
    window.setTimeout(() => {
      setToasts((t) => t.filter((x) => x.id !== id));
    }, 4200);
  }, []);

  const update = useCallback<ViewProps['update']>((fn) => {
    setState((s) => fn(s));
  }, []);

  const navigate = useCallback((next: ViewKey) => {
    setView(next);
    setSearchOpen(false);
    setQuery('');
    setNow(Date.now());
  }, []);

  /* Global shortcuts: 1-8 navigate, / searches, ? opens help. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target !== null
        && (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
          || target.isContentEditable);
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setShortcutsOpen(false);
        return;
      }
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === '/') {
        e.preventDefault();
        searchRef.current?.focus();
        setSearchOpen(true);
      } else if (e.key === '?') {
        setShortcutsOpen(true);
      } else if (/^[1-8]$/.test(e.key)) {
        navigate(NAV[Number(e.key) - 1].key);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [navigate]);

  function onSearchKey(e: ReactKeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlight((h) => Math.min(hits.length - 1, h + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlight((h) => Math.max(0, h - 1));
    } else if (e.key === 'Enter' && hits[highlight]) {
      navigate(hits[highlight].view);
      toast(`Opened ${hits[highlight].kind}: ${hits[highlight].title}`, 'info');
    } else if (e.key === 'Escape') {
      setSearchOpen(false);
      searchRef.current?.blur();
    }
  }

  const viewProps: ViewProps = { state, update, toast, navigate, now };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark"><Icon name="book" size={21} /></span>
          <span>
            <span className="brand-name">ScholarDesk</span>
            <span className="brand-sub" style={{ display: 'block' }}>
              Local-first study suite
            </span>
          </span>
        </div>

        <nav className="nav" aria-label="Main navigation">
          {NAV.map((item, i) => (
            <button key={item.key} type="button"
              className={`nav-item${view === item.key ? ' active' : ''}`}
              aria-current={view === item.key ? 'page' : undefined}
              onClick={() => navigate(item.key)}>
              <Icon name={item.icon} size={19} />
              {item.label}
              {item.key === 'flashcards' && dueCount > 0 ? (
                <span className="nav-badge" aria-label={`${dueCount} cards due`}>
                  {dueCount}
                </span>
              ) : (
                <span className="nav-key" aria-hidden="true">{i + 1}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-foot">
          <div className="streak-chip">
            <Icon name="flame" size={22} />
            <span>
              {streakCount} day streak
              <small>{dueCount > 0 ? `${dueCount} cards due` : 'All reviews done'}</small>
            </span>
          </div>
          <button type="button" className="nav-item"
            onClick={() => update((s) => withSettings(s, {
              theme: settingsOf(s).theme === 'dark' ? 'light' : 'dark',
            }))}>
            <Icon name={settings.theme === 'dark' ? 'sun' : 'moon'} size={19} />
            {settings.theme === 'dark' ? 'Light theme' : 'Dark theme'}
          </button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="search-wrap">
            <span className="search-icon"><Icon name="search" size={17} /></span>
            <input
              ref={searchRef}
              className="search-input"
              type="search"
              placeholder="Search decks, cards, notes, tasks, tests…"
              aria-label="Global search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchOpen(true);
                setHighlight(0);
              }}
              onFocus={() => setSearchOpen(true)}
              onBlur={() => window.setTimeout(() => setSearchOpen(false), 160)}
              onKeyDown={onSearchKey}
            />
            <span className="search-kbd" aria-hidden="true">/</span>
            {searchOpen && query.trim() ? (
              <div className="search-results" role="listbox" aria-label="Search results">
                {hits.length === 0 ? (
                  <p className="muted" style={{ padding: '12px 13px' }}>
                    No results for “{query.trim()}”.
                  </p>
                ) : hits.map((hit, i) => (
                  <button key={`${hit.kind}-${hit.id}-${i}`} type="button" role="option"
                    aria-selected={i === highlight}
                    className={`search-hit${i === highlight ? ' highlighted' : ''}`}
                    onMouseEnter={() => setHighlight(i)}
                    onClick={() => {
                      navigate(hit.view);
                      toast(`Opened ${hit.kind}: ${hit.title}`, 'info');
                    }}>
                    <span className="plan-icon" style={{ width: 34, height: 34 }}>
                      <Icon name={HIT_ICONS[hit.kind] ?? 'search'} size={17} />
                    </span>
                    <span className="list-main">
                      <span className="search-hit-title" style={{ display: 'block' }}>
                        {hit.title}
                      </span>
                      <span className="search-hit-sub" style={{ display: 'block' }}>
                        {hit.kind}{hit.subtitle ? ` · ${hit.subtitle}` : ''}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="topbar-stats">
            <span className="topbar-chip flame" aria-label={`${streakCount} day streak`}>
              <Icon name="flame" size={16} /> {streakCount}
              <span className="chip-label">day streak</span>
            </span>
            <button type="button" className="topbar-chip due"
              onClick={() => navigate('flashcards')}
              aria-label={`${dueCount} cards due — open flashcards`}>
              <Icon name="layers" size={16} /> {dueCount}
              <span className="chip-label">due</span>
            </button>
            <button type="button" className="icon-btn"
              aria-label="Keyboard shortcuts" onClick={() => setShortcutsOpen(true)}>
              <span className="kbd">?</span>
            </button>
          </div>
        </header>

        <main className="content">
          {view === 'dashboard' ? <Dashboard {...viewProps} /> : null}
          {view === 'flashcards' ? <Flashcards {...viewProps} /> : null}
          {view === 'focus' ? <Focus {...viewProps} /> : null}
          {view === 'planner' ? <Planner {...viewProps} /> : null}
          {view === 'notes' ? <Notes {...viewProps} /> : null}
          {view === 'mocks' ? <MockTests {...viewProps} /> : null}
          {view === 'analytics' ? <AnalyticsView {...viewProps} /> : null}
          {view === 'settings' ? <SettingsView {...viewProps} /> : null}
        </main>
      </div>

      {shortcutsOpen ? (
        <Modal title="Keyboard shortcuts" onClose={() => setShortcutsOpen(false)}>
          <div>
            {SHORTCUTS.map((s) => (
              <div className="shortcut-row" key={s.keys + s.action}>
                <span className="muted">{s.action}</span>
                <span className="kbd">{s.keys}</span>
              </div>
            ))}
          </div>
          <p className="muted small">
            Shortcuts pause while you are typing in a field.
          </p>
        </Modal>
      ) : null}

      <div className="toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.kind}`} role="status">
            <Icon name={t.kind === 'error' ? 'x' : t.kind === 'info' ? 'sparkles' : 'check'}
              size={17} />
            <span>{t.message}</span>
            <button type="button" className="icon-btn" aria-label="Dismiss notification"
              onClick={() => setToasts((all) => all.filter((x) => x.id !== t.id))}>
              <Icon name="x" size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
