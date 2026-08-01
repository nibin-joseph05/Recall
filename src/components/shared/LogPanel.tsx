import { useEffect, useRef, useState } from 'react';
import { logger, type LogEntry, type LogCategory } from '../../services/logger';

const RECENT_COUNT = 50; 

const CATEGORY_COLORS: Record<LogCategory, string> = {
  AUDIO:         '#38bdf8',
  TRANSCRIPTION: '#a78bfa',
  AI:            '#34d399',
  SYSTEM:        '#94a3b8',
  WINDOW:        '#fb923c',
  ERROR:         '#f87171',
};

const CATEGORY_BG: Record<LogCategory, string> = {
  AUDIO:         'rgba(56,189,248,0.06)',
  TRANSCRIPTION: 'rgba(167,139,250,0.06)',
  AI:            'rgba(52,211,153,0.06)',
  SYSTEM:        'rgba(148,163,184,0.04)',
  WINDOW:        'rgba(251,146,60,0.06)',
  ERROR:         'rgba(248,113,113,0.10)',
};

const SOURCE_COLORS: Record<string, string> = {
  You:     '#60a5fa',
  Meeting: '#c084fc',
};

function formatTime(ts: number): string {
  const d = new Date(ts);
  const h  = d.getHours()        .toString().padStart(2, '0');
  const m  = d.getMinutes()      .toString().padStart(2, '0');
  const s  = d.getSeconds()      .toString().padStart(2, '0');
  const ms = d.getMilliseconds() .toString().padStart(3, '0');
  return `${h}:${m}:${s}.${ms}`;
}

const ALL_CATEGORIES: LogCategory[] = ['AUDIO', 'TRANSCRIPTION', 'AI', 'SYSTEM', 'WINDOW', 'ERROR'];

export function LogPanel() {
  const [entries, setEntries]   = useState<LogEntry[]>(() => logger.getRecent(RECENT_COUNT));
  const [filter, setFilter]     = useState<Set<LogCategory>>(new Set(ALL_CATEGORIES));
  const [paused, setPaused]     = useState(false);
  const [copied, setCopied]     = useState(false);
  const [showAll, setShowAll]   = useState(false);
  const bottomRef               = useRef<HTMLDivElement>(null);
  const pausedRef               = useRef(false);
  pausedRef.current = paused;

  useEffect(() => {
    const unsub = logger.subscribe((_entry) => {
      if (!pausedRef.current) {
        setEntries(logger.getRecent(showAll ? 300 : RECENT_COUNT));
      }
    });
    return unsub;
  }, [showAll]);

  useEffect(() => {
    if (!paused) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [entries, paused]);

  const toggleCategory = (cat: LogCategory) => {
    setFilter((prev) => {
      const next = new Set(prev);
      next.has(cat) ? next.delete(cat) : next.add(cat);
      return next;
    });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(logger.exportAsText());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard not available */
    }
  };

  const filtered = entries.filter((e) => filter.has(e.category));

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        fontFamily: '"Cascadia Code", "Fira Code", "Consolas", monospace',
        fontSize: '11px',
        background: 'rgba(8, 12, 20, 0.98)',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        border: '1px solid rgba(255,255,255,0.07)',
      }}
    >
      {/* ── Header ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '5px',
          padding: '5px 8px',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
          flexWrap: 'wrap',
          flexShrink: 0,
          background: 'rgba(255,255,255,0.02)',
        }}
      >
        <span style={{ color: '#475569', fontWeight: 700, fontSize: '9px', letterSpacing: '0.12em', marginRight: '2px' }}>
          ▶_ LOG
        </span>

        {ALL_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => toggleCategory(cat)}
            style={{
              padding: '1px 5px',
              borderRadius: '3px',
              border: `1px solid ${filter.has(cat) ? CATEGORY_COLORS[cat] : 'rgba(255,255,255,0.08)'}`,
              background: filter.has(cat) ? CATEGORY_BG[cat] : 'transparent',
              color: filter.has(cat) ? CATEGORY_COLORS[cat] : '#334155',
              fontSize: '8.5px',
              fontWeight: 700,
              cursor: 'pointer',
              letterSpacing: '0.06em',
              transition: 'all 0.12s',
            }}
          >
            {cat}
          </button>
        ))}

        <div style={{ flex: 1 }} />

        <button
          onClick={() => setShowAll((p) => !p)}
          style={{
            padding: '1px 7px',
            borderRadius: '3px',
            border: '1px solid rgba(255,255,255,0.08)',
            background: showAll ? 'rgba(255,255,255,0.06)' : 'transparent',
            color: showAll ? '#94a3b8' : '#334155',
            fontSize: '8.5px',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          {showAll ? `ALL (${logger.getAll().length})` : `RECENT ${RECENT_COUNT}`}
        </button>

        <button
          onClick={() => setPaused((p) => !p)}
          style={{
            padding: '1px 7px',
            borderRadius: '3px',
            border: `1px solid ${paused ? '#fb923c' : 'rgba(255,255,255,0.08)'}`,
            background: paused ? 'rgba(251,146,60,0.1)' : 'transparent',
            color: paused ? '#fb923c' : '#334155',
            fontSize: '8.5px',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          {paused ? '▶ RESUME' : '⏸'}
        </button>

        <button
          onClick={handleCopy}
          style={{
            padding: '1px 7px',
            borderRadius: '3px',
            border: `1px solid ${copied ? '#34d399' : 'rgba(255,255,255,0.08)'}`,
            background: copied ? 'rgba(52,211,153,0.1)' : 'transparent',
            color: copied ? '#34d399' : '#334155',
            fontSize: '8.5px',
            fontWeight: 700,
            cursor: 'pointer',
            transition: 'all 0.15s',
          }}
        >
          {copied ? '✓ COPIED' : '⎘ COPY'}
        </button>

        <button
          onClick={() => { logger.clear(); setEntries([]); }}
          style={{
            padding: '1px 7px',
            borderRadius: '3px',
            border: '1px solid rgba(255,255,255,0.08)',
            background: 'transparent',
            color: '#334155',
            fontSize: '8.5px',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          ✕ CLEAR
        </button>
      </div>

      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '2px 0',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {filtered.length === 0 && (
          <div style={{ padding: '14px', textAlign: 'center', color: '#1e293b', fontSize: '11px' }}>
            No log entries yet…
          </div>
        )}

        {filtered.map((entry) => (
          <div
            key={entry.id}
            style={{
              display: 'grid',
              gridTemplateColumns: '78px 82px 60px 1fr',
              alignItems: 'baseline',
              gap: '4px',
              padding: '2px 8px',
              borderLeft: `2px solid ${CATEGORY_COLORS[entry.category]}`,
              background: CATEGORY_BG[entry.category],
            }}
          >
            {/* Timestamp */}
            <span style={{ color: '#1e293b', fontSize: '10px', whiteSpace: 'nowrap' }}>
              {formatTime(entry.timestamp)}
            </span>

            <span style={{ color: CATEGORY_COLORS[entry.category], fontWeight: 700, fontSize: '9px', letterSpacing: '0.07em' }}>
              [{entry.category}]
            </span>

            <span style={{
              color: entry.source ? (SOURCE_COLORS[entry.source] ?? '#475569') : 'transparent',
              fontWeight: 600,
              fontSize: '9px',
              whiteSpace: 'nowrap',
            }}>
              {entry.source ? `[${entry.source}]` : ''}
            </span>

            <span style={{ color: '#94a3b8', lineHeight: 1.5, wordBreak: 'break-word' }}>
              {entry.message}
            </span>
          </div>
        ))}

        <div ref={bottomRef} />
      </div>

      <div
        style={{
          padding: '2px 8px',
          borderTop: '1px solid rgba(255,255,255,0.05)',
          color: '#1e293b',
          fontSize: '9px',
          flexShrink: 0,
          display: 'flex',
          gap: '6px',
          background: 'rgba(255,255,255,0.015)',
        }}
      >
        <span>{filtered.length} shown</span>
        <span>·</span>
        <span>{logger.getAll().length} total</span>
        <span>·</span>
        <span>also printing to dev terminal</span>
        {paused && <><span>·</span><span style={{ color: '#fb923c' }}>PAUSED</span></>}
      </div>
    </div>
  );
}
