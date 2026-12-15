import { useEffect, useState } from 'react';
import { Coffee, Flame, Pause, Play, RotateCcw } from 'lucide-react';
import { useLms } from '../context/LmsContext';

const FOCUS_SEC = 25 * 60;
const BREAK_SEC = 5 * 60;

function fmt(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function PomodoroTimer() {
  const { state, completeFocusSession } = useLms();
  const [mode, setMode] = useState<'focus' | 'break'>('focus');
  const [remaining, setRemaining] = useState(FOCUS_SEC);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (mode === 'focus') {
            completeFocusSession();
            setMode('break');
            return BREAK_SEC;
          }
          setMode('focus');
          return FOCUS_SEC;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, mode, completeFocusSession]);

  const switchMode = (next: 'focus' | 'break') => {
    setRunning(false);
    setMode(next);
    setRemaining(next === 'focus' ? FOCUS_SEC : BREAK_SEC);
  };

  return (
    <section className="card" style={{ padding: '1rem 1.15rem' }} aria-label="Фокус-таймер Pomodoro">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.65rem' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 800, fontSize: '0.88rem' }}>
          {mode === 'focus' ? (
            <Flame size={15} style={{ color: 'var(--warm-accent)' }} />
          ) : (
            <Coffee size={15} style={{ color: 'var(--accent-primary)' }} />
          )}
          Фокус-таймер
        </span>
        <span className="badge badge-neutral tabular" title="Завершённые фокус-сессии">
          Сессий: {state.focusSessionsCount}
        </span>
      </div>

      <div style={{ display: 'flex', gap: '0.35rem', marginBottom: '0.75rem' }}>
        <button
          type="button"
          className={`chip ${mode === 'focus' ? 'active' : ''}`}
          style={{ flex: 1, minHeight: 32, fontSize: '0.78rem' }}
          onClick={() => switchMode('focus')}
        >
          Фокус 25м
        </button>
        <button
          type="button"
          className={`chip ${mode === 'break' ? 'active' : ''}`}
          style={{ flex: 1, minHeight: 32, fontSize: '0.78rem' }}
          onClick={() => switchMode('break')}
        >
          Перерыв 5м
        </button>
      </div>

      <div
        className="tabular"
        style={{
          fontSize: '1.85rem',
          fontWeight: 800,
          letterSpacing: '-0.02em',
          textAlign: 'center',
          padding: '0.45rem 0',
          marginBottom: '0.75rem',
          borderRadius: 'var(--radius-md)',
          background: 'var(--bg-canvas)',
          border: '1px solid var(--border-subtle)',
          color: running ? 'var(--accent-primary)' : 'var(--text-primary)',
        }}
      >
        {fmt(remaining)}
      </div>

      <div style={{ display: 'flex', gap: '0.45rem' }}>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          style={{ flex: 1 }}
          onClick={() => setRunning((r) => !r)}
        >
          {running ? <Pause size={14} /> : <Play size={14} />}
          {running ? 'Пауза' : 'Старт'}
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => {
            setRunning(false);
            setRemaining(mode === 'focus' ? FOCUS_SEC : BREAK_SEC);
          }}
          aria-label="Сбросить таймер"
          title="Сбросить"
        >
          <RotateCcw size={14} />
        </button>
      </div>
    </section>
  );
}
