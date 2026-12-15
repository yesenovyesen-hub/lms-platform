import { useEffect, useState } from 'react';
import { Check, Coffee, Flame, Minus, Pause, Play, Plus, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useLms } from '../context/LmsContext';

const CONFIG_KEY = 'potok-pomodoro-config';
const FOCUS_PRESETS = [15, 25, 45, 60];
const BREAK_PRESETS = [5, 10, 15];

interface PomodoroConfig {
  focusMin: number;
  breakMin: number;
}

function clampMinutes(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, Math.round(val)));
}

function loadConfig(): PomodoroConfig {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) return { focusMin: 25, breakMin: 5 };
    const parsed = JSON.parse(raw) as Partial<PomodoroConfig>;
    return {
      focusMin: clampMinutes(Number(parsed.focusMin ?? 25), 1, 120),
      breakMin: clampMinutes(Number(parsed.breakMin ?? 5), 1, 60),
    };
  } catch {
    return { focusMin: 25, breakMin: 5 };
  }
}

function fmt(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function PomodoroTimer() {
  const { state, completeFocusSession } = useLms();
  const [config, setConfig] = useState<PomodoroConfig>(loadConfig);
  const [mode, setMode] = useState<'focus' | 'break'>('focus');
  const [remaining, setRemaining] = useState(() => loadConfig().focusMin * 60);
  const [running, setRunning] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [draftFocus, setDraftFocus] = useState(String(config.focusMin));
  const [draftBreak, setDraftBreak] = useState(String(config.breakMin));

  useEffect(() => {
    try {
      localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
    } catch {
      // ignore storage errors
    }
  }, [config]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (mode === 'focus') {
            completeFocusSession();
            setMode('break');
            return config.breakMin * 60;
          }
          setMode('focus');
          return config.focusMin * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, mode, completeFocusSession, config.breakMin, config.focusMin]);

  const switchMode = (next: 'focus' | 'break') => {
    setRunning(false);
    setMode(next);
    setRemaining((next === 'focus' ? config.focusMin : config.breakMin) * 60);
  };

  const applyConfig = (nextFocus: number, nextBreak: number) => {
    const cleanFocus = clampMinutes(nextFocus, 1, 120);
    const cleanBreak = clampMinutes(nextBreak, 1, 60);
    setConfig({ focusMin: cleanFocus, breakMin: cleanBreak });
    setDraftFocus(String(cleanFocus));
    setDraftBreak(String(cleanBreak));
    setRunning(false);
    setRemaining((mode === 'focus' ? cleanFocus : cleanBreak) * 60);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    applyConfig(Number(draftFocus), Number(draftBreak));
    setIsEditing(false);
  };

  const openEditor = () => {
    setDraftFocus(String(config.focusMin));
    setDraftBreak(String(config.breakMin));
    setIsEditing((prev) => !prev);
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <span className="badge badge-neutral tabular" title="Завершённые фокус-сессии">
            Сессий: {state.focusSessionsCount}
          </span>
          <button
            type="button"
            className="icon-btn"
            style={{ width: 30, height: 30 }}
            onClick={openEditor}
            aria-expanded={isEditing}
            aria-label="Настроить время фокус-таймера"
            title="Настроить минуты"
          >
            <SlidersHorizontal size={14} />
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.35rem', marginBottom: '0.75rem' }}>
        <button
          type="button"
          className={`chip ${mode === 'focus' ? 'active' : ''}`}
          style={{ flex: 1, minHeight: 32, fontSize: '0.78rem' }}
          onClick={() => switchMode('focus')}
        >
          Фокус {config.focusMin}м
        </button>
        <button
          type="button"
          className={`chip ${mode === 'break' ? 'active' : ''}`}
          style={{ flex: 1, minHeight: 32, fontSize: '0.78rem' }}
          onClick={() => switchMode('break')}
        >
          Перерыв {config.breakMin}м
        </button>
      </div>

      {isEditing ? (
        <form
          onSubmit={handleSaveEdit}
          style={{
            padding: '0.75rem',
            marginBottom: '0.75rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-canvas)',
            border: '1px solid var(--border-subtle)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.65rem',
          }}
        >
          <div>
            <div style={{ fontSize: '0.76rem', fontWeight: 700, marginBottom: '0.3rem' }} className="text-secondary">
              Фокус (1–120 мин)
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ minHeight: 34, paddingInline: '0.5rem' }}
                onClick={() => setDraftFocus(String(clampMinutes(Number(draftFocus) - 5, 1, 120)))}
                aria-label="Уменьшить фокус на 5 минут"
              >
                <Minus size={13} />
              </button>
              <input
                id="pomodoro-focus-min"
                name="pomodoroFocusMin"
                type="number"
                min={1}
                max={120}
                className="field-input tabular"
                style={{ minHeight: 34, textAlign: 'center', padding: '0.25rem 0.4rem', fontSize: '0.88rem' }}
                value={draftFocus}
                onChange={(e) => setDraftFocus(e.target.value)}
                aria-label="Минуты фокуса"
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ minHeight: 34, paddingInline: '0.5rem' }}
                onClick={() => setDraftFocus(String(clampMinutes(Number(draftFocus) + 5, 1, 120)))}
                aria-label="Увеличить фокус на 5 минут"
              >
                <Plus size={13} />
              </button>
            </div>
            <div style={{ display: 'flex', gap: '0.25rem', marginTop: '0.35rem', flexWrap: 'wrap' }}>
              {FOCUS_PRESETS.map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`chip ${Number(draftFocus) === m ? 'active' : ''}`}
                  style={{ minHeight: 24, padding: '0 0.5rem', fontSize: '0.72rem' }}
                  onClick={() => setDraftFocus(String(m))}
                >
                  {m}м
                </button>
              ))}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.76rem', fontWeight: 700, marginBottom: '0.3rem' }} className="text-secondary">
              Перерыв (1–60 мин)
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ minHeight: 34, paddingInline: '0.5rem' }}
                onClick={() => setDraftBreak(String(clampMinutes(Number(draftBreak) - 1, 1, 60)))}
                aria-label="Уменьшить перерыв на 1 минуту"
              >
                <Minus size={13} />
              </button>
              <input
                id="pomodoro-break-min"
                name="pomodoroBreakMin"
                type="number"
                min={1}
                max={60}
                className="field-input tabular"
                style={{ minHeight: 34, textAlign: 'center', padding: '0.25rem 0.4rem', fontSize: '0.88rem' }}
                value={draftBreak}
                onChange={(e) => setDraftBreak(e.target.value)}
                aria-label="Минуты перерыва"
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ minHeight: 34, paddingInline: '0.5rem' }}
                onClick={() => setDraftBreak(String(clampMinutes(Number(draftBreak) + 1, 1, 60)))}
                aria-label="Увеличить перерыв на 1 минуту"
              >
                <Plus size={13} />
              </button>
            </div>
            <div style={{ display: 'flex', gap: '0.25rem', marginTop: '0.35rem', flexWrap: 'wrap' }}>
              {BREAK_PRESETS.map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`chip ${Number(draftBreak) === m ? 'active' : ''}`}
                  style={{ minHeight: 24, padding: '0 0.5rem', fontSize: '0.72rem' }}
                  onClick={() => setDraftBreak(String(m))}
                >
                  {m}м
                </button>
              ))}
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-sm">
            <Check size={14} />
            Применить
          </button>
        </form>
      ) : (
        <button
          type="button"
          onClick={openEditor}
          title="Нажмите, чтобы изменить время"
          className="tabular"
          style={{
            width: '100%',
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
            cursor: 'pointer',
          }}
        >
          {fmt(remaining)}
        </button>
      )}

      <div style={{ display: 'flex', gap: '0.45rem' }}>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          style={{ flex: 1 }}
          onClick={() => {
            if (isEditing) {
              applyConfig(Number(draftFocus), Number(draftBreak));
              setIsEditing(false);
            }
            setRunning((r) => !r);
          }}
        >
          {running ? <Pause size={14} /> : <Play size={14} />}
          {running ? 'Пауза' : 'Старт'}
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => {
            setRunning(false);
            setRemaining((mode === 'focus' ? config.focusMin : config.breakMin) * 60);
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
