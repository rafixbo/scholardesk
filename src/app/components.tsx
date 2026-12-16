import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';

/* ---------------- Icons (inline SVG, stroke style) ---------------- */

const PATHS: Record<string, ReactNode> = {
  dashboard: (<><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></>),
  layers: (<><path d="M12 3 3 8l9 5 9-5-9-5Z" /><path d="m3 13 9 5 9-5" /></>),
  timer: (<><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2.5M9 2h6" /></>),
  calendar: (<><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>),
  note: (<><path d="M6 3h9l4 4v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" /><path d="M9 12h6M9 16h6" /></>),
  clipboard: (<><rect x="6" y="4" width="12" height="17" rx="2" /><path d="M9 4a3 3 0 0 1 6 0M9 12l2 2 4-4" /></>),
  chart: (<><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>),
  gear: (<><circle cx="12" cy="12" r="3.2" /><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1" /></>),
  search: (<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.8-3.8" /></>),
  flame: (<path d="M12 3c1 3-2 4.5-2 7a2 2 0 0 0 4 0c0-1-.5-1.8-1-2.5C15.5 9 17 11 17 14a5 5 0 0 1-10 0c0-4 4-6 5-11Z" />),
  plus: (<path d="M12 5v14M5 12h14" />),
  x: (<path d="M6 6l12 12M18 6L6 18" />),
  check: (<path d="m4 12.5 5 5L20 6.5" />),
  pin: (<path d="M9 4h6l-1 7 3 3H7l3-3-1-7ZM12 14v7" />),
  trash: (<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" />),
  edit: (<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3ZM13.5 6.5l3 3" />),
  download: (<path d="M12 3v12m0 0 4.5-4.5M12 15 7.5 10.5M4 20h16" />),
  upload: (<path d="M12 15V3m0 0L7.5 7.5M12 3l4.5 4.5M4 20h16" />),
  play: (<path d="M7 4.5v15l13-7.5-13-7.5Z" />),
  pause: (<path d="M7 4h3.5v16H7zM13.5 4H17v16h-3.5z" />),
  rotate: (<path d="M4 5v5h5M4.5 10a8 8 0 1 1-1 5" />),
  target: (<><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.4" /></>),
  clock: (<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 3" /></>),
  book: (<path d="M5 4a2 2 0 0 1 2-2h13v18H7a2 2 0 0 0-2 2V4ZM5 20a2 2 0 0 1 2-2h13" />),
  sparkles: (<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3ZM19 16l.9 2.6L22.5 19.5l-2.6.9L19 23l-.9-2.6-2.6-.9 2.6-.9L19 16Z" />),
  flag: (<path d="M5 21V4m0 1h12l-2.5 3.5L17 12H5" />),
  sun: (<><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.5 4.5l1.4 1.4M18.1 18.1l1.4 1.4M19.5 4.5l-1.4 1.4M5.9 18.1l-1.4 1.4" /></>),
  moon: (<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z" />),
  chevronL: (<path d="m14 6-6 6 6 6" />),
  chevronR: (<path d="m10 6 6 6-6 6" />),
  eye: (<><path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>),
  award: (<><circle cx="12" cy="9" r="6" /><path d="m8.5 14-2 7 5.5-3 5.5 3-2-7" /></>),
};

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true" focusable="false"
    >
      {PATHS[name]}
    </svg>
  );
}

/* ---------------- Layout primitives ---------------- */

export function PageHeader({
  title, subtitle, actions,
}: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <header className="page-header">
      <div>
        <h1>{title}</h1>
        {subtitle ? <p className="muted">{subtitle}</p> : null}
      </div>
      {actions ? <div className="page-actions">{actions}</div> : null}
    </header>
  );
}

export function Section({
  title, action, children, className = '',
}: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`card ${className}`}>
      {title ? (
        <div className="card-head">
          <h2>{title}</h2>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function StatCard({
  icon, label, value, hint, tone,
}: {
  icon: IconName; label: string; value: string; hint?: string;
  tone?: 'teal' | 'indigo' | 'amber' | 'pink';
}) {
  return (
    <div className="stat-card">
      <span className={`stat-icon tone-${tone ?? 'teal'}`}><Icon name={icon} size={20} /></span>
      <div className="stat-body">
        <span className="stat-label">{label}</span>
        <strong className="stat-value">{value}</strong>
        {hint ? <span className="stat-hint">{hint}</span> : null}
      </div>
    </div>
  );
}

export function EmptyState({
  icon = 'book', title, detail, action,
}: { icon?: IconName; title: string; detail?: string; action?: ReactNode }) {
  return (
    <div className="empty">
      <span className="empty-icon"><Icon name={icon} size={26} /></span>
      <p className="empty-title">{title}</p>
      {detail ? <p className="muted">{detail}</p> : null}
      {action}
    </div>
  );
}

export function Badge({
  children, tone = 'neutral',
}: { children: ReactNode; tone?: 'neutral' | 'teal' | 'indigo' | 'amber' | 'red' | 'pink' }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

export function ProgressBar({
  value, max, label,
}: { value: number; max: number; label?: string }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div
      className="progress" role="progressbar" aria-valuenow={value}
      aria-valuemin={0} aria-valuemax={max} aria-label={label ?? 'Progress'}
    >
      <div className="progress-fill" style={{ width: `${pct}%` }} />
    </div>
  );
}

/** Vertical CSS bar chart. Values are scaled to the max (or `max` if given). */
export function BarChart({
  data, max, unit = '', height = 120,
}: {
  data: { label: string; value: number }[];
  max?: number; unit?: string; height?: number;
}) {
  const peak = max ?? Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="bar-chart" style={{ height }} role="img"
      aria-label={data.map((d) => `${d.label}: ${d.value}${unit}`).join(', ')}>
      {data.map((d, i) => (
        <div className="bar-col" key={`${d.label}-${i}`}>
          <span className="bar-value">{d.value > 0 ? `${d.value}${unit}` : ''}</span>
          <div className="bar-track">
            <div
              className={`bar-fill${d.value === 0 ? ' bar-empty' : ''}`}
              style={{ height: `${Math.max(d.value > 0 ? 6 : 2, (d.value / peak) * 100)}%` }}
            />
          </div>
          <span className="bar-label">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

/** Horizontal labelled bars (subject breakdown etc.). */
export function HBar({
  label, value, max, display,
}: { label: string; value: number; max: number; display: string }) {
  return (
    <div className="hbar">
      <span className="hbar-label">{label}</span>
      <div className="hbar-track">
        <div className="hbar-fill" style={{ width: `${max > 0 ? (value / max) * 100 : 0}%` }} />
      </div>
      <span className="hbar-value">{display}</span>
    </div>
  );
}

/* ---------------- Forms ---------------- */

export function Field({
  label, children, hint,
}: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
      {hint ? <span className="field-hint">{hint}</span> : null}
    </label>
  );
}

export function Modal({
  title, onClose, children, wide = false,
}: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    ref.current?.querySelector<HTMLElement>('input, textarea, select, button')?.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div
        ref={ref} className={`modal${wide ? ' modal-wide' : ''}`}
        role="dialog" aria-modal="true" aria-label={title}
      >
        <div className="modal-head">
          <h2>{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close dialog">
            <Icon name="x" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ConfirmModal({
  title, detail, confirmLabel = 'Delete', onCancel, onConfirm,
}: {
  title: string; detail: string; confirmLabel?: string;
  onCancel: () => void; onConfirm: () => void;
}) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p className="muted">{detail}</p>
      <div className="modal-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="button" className="btn btn-danger" onClick={onConfirm}>{confirmLabel}</button>
      </div>
    </Modal>
  );
}

/* ---------------- Markdown-lite preview ---------------- */

function inline(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g).filter(Boolean);
  return parts.map((part, i) => {
    const key = `${keyPrefix}-${i}`;
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={key}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={key}>{part.slice(1, -1)}</code>;
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={key}>{part.slice(1, -1)}</em>;
    }
    return <span key={key}>{part}</span>;
  });
}

/** Headings, bold/italic, inline + fenced code, lists, quotes. No raw HTML. */
export function MarkdownLite({ source }: { source: string }) {
  const lines = source.split('\n');
  const blocks: ReactNode[] = [];
  let list: string[] = [];
  let code: string[] | null = null;
  const flushList = (key: string) => {
    if (!list.length) return;
    const items = list;
    list = [];
    blocks.push(
      <ul key={key}>{items.map((item, i) => <li key={i}>{inline(item, `${key}-${i}`)}</li>)}</ul>,
    );
  };
  lines.forEach((line, i) => {
    const key = `b${i}`;
    if (line.trim().startsWith('```')) {
      if (code === null) { flushList(key); code = []; }
      else {
        blocks.push(<pre key={key}><code>{code.join('\n')}</code></pre>);
        code = null;
      }
      return;
    }
    if (code !== null) { code.push(line); return; }
    const heading = line.match(/^(#{1,3})\s+(.*)$/);
    if (heading) {
      flushList(key);
      const level = heading[1].length;
      const content = inline(heading[2], key);
      blocks.push(level === 1
        ? <h3 key={key} className="md-h1">{content}</h3>
        : level === 2
          ? <h4 key={key} className="md-h2">{content}</h4>
          : <h5 key={key} className="md-h3">{content}</h5>);
      return;
    }
    const item = line.match(/^\s*[-*]\s+(.*)$/);
    if (item) { list.push(item[1]); return; }
    flushList(key);
    if (!line.trim()) return;
    if (line.trim().startsWith('> ')) {
      blocks.push(<blockquote key={key}>{inline(line.trim().slice(2), key)}</blockquote>);
      return;
    }
    blocks.push(<p key={key}>{inline(line, key)}</p>);
  });
  flushList('end');
  if (code !== null) blocks.push(<pre key="code-end"><code>{(code as string[]).join('\n')}</code></pre>);
  if (!blocks.length) return <p className="muted">Nothing to preview yet.</p>;
  return <div className="markdown">{blocks}</div>;
}
