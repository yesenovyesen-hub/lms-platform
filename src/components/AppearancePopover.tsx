import { useEffect, useRef, useState } from 'react';
import { Check, Moon, Palette, RotateCcw, Sparkles, Sun, X } from 'lucide-react';
import {
  useLms,
  type FontScale,
  type PaletteId,
  type RadiusPreset,
  type SurfaceStyle,
} from '../context/LmsContext';

export const PALETTE_OPTIONS: Array<{
  id: PaletteId;
  label: string;
  tag: string;
  swatch: string;
}> = [
  {
    id: 'terracotta',
    label: 'Терракота',
    tag: 'Медь и золото',
    swatch: 'linear-gradient(135deg, #e05a33 52%, #e6b44c 100%)',
  },
  {
    id: 'cobalt',
    label: 'Кобальт',
    tag: 'Ультрамарин',
    swatch: 'linear-gradient(135deg, #3c78ff 52%, #a8e030 100%)',
  },
  {
    id: 'emerald',
    label: 'Изумруд',
    tag: 'Сланец и янтарь',
    swatch: 'linear-gradient(135deg, #1db896 52%, #eba534 100%)',
  },
  {
    id: 'catppuccin',
    label: 'Catppuccin',
    tag: 'Mocha / Latte',
    swatch: 'linear-gradient(135deg, #cba6f7 52%, #f5c2e7 100%)',
  },
  {
    id: 'rosepine',
    label: 'Rosé Pine',
    tag: 'Soho & Gold',
    swatch: 'linear-gradient(135deg, #ebbcba 52%, #f6c177 100%)',
  },
  {
    id: 'nord',
    label: 'Nord Frost',
    tag: 'Arctic Blue',
    swatch: 'linear-gradient(135deg, #88c0d0 52%, #8fbcbb 100%)',
  },
];

const RADIUS_OPTIONS: Array<{ id: RadiusPreset; label: string }> = [
  { id: 'sharp', label: 'Строгий' },
  { id: 'default', label: 'Баланс' },
  { id: 'rounded', label: 'Мягкий' },
];

const FONT_OPTIONS: Array<{ id: FontScale; label: string }> = [
  { id: 'compact', label: 'A−' },
  { id: 'default', label: 'A' },
  { id: 'large', label: 'A+' },
];

const SURFACE_OPTIONS: Array<{ id: SurfaceStyle; label: string }> = [
  { id: 'ambient', label: 'Атмосфера' },
  { id: 'minimal', label: 'Чистый' },
];

export function AppearancePopover() {
  const {
    theme,
    palette,
    radiusPreset,
    fontScale,
    surfaceStyle,
    toggleTheme,
    setPalette,
    setRadiusPreset,
    setFontScale,
    setSurfaceStyle,
    resetAppearance,
  } = useLms();

  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const activePalette = PALETTE_OPTIONS.find((p) => p.id === palette) ?? PALETTE_OPTIONS[0];

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onPointerDown);
    };
  }, [open]);

  const isCustomized =
    palette !== 'terracotta' ||
    radiusPreset !== 'default' ||
    fontScale !== 'default' ||
    surfaceStyle !== 'ambient' ||
    theme !== 'dark';

  return (
    <div ref={rootRef} className="appearance-root">
      <button
        type="button"
        className={`appearance-trigger ${open ? 'active' : ''}`}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="Настройки оформления и тем"
        title={`Оформление: ${activePalette.label}`}
      >
        <span
          className="palette-swatch-dot"
          style={{ background: activePalette.swatch }}
          aria-hidden="true"
        />
        <Palette size={15} className="appearance-trigger-icon" aria-hidden="true" />
      </button>

      {open && (
        <section
          className="appearance-popover"
          role="dialog"
          aria-label="Кастомизация интерфейса"
        >
          <header className="appearance-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Sparkles size={15} style={{ color: 'var(--accent-primary)' }} />
              <strong style={{ fontSize: '0.9rem' }}>Кастомизация</strong>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              {isCustomized && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ minHeight: 28, padding: '0 0.45rem', fontSize: '0.74rem' }}
                  onClick={resetAppearance}
                  title="Сбросить настройки дизайна"
                >
                  <RotateCcw size={13} />
                  Сброс
                </button>
              )}
              <button
                type="button"
                className="icon-btn"
                style={{ width: 28, height: 28 }}
                onClick={() => setOpen(false)}
                aria-label="Закрыть настройки оформления"
              >
                <X size={14} />
              </button>
            </div>
          </header>

          <div className="appearance-body">
            {/* Theme mode */}
            <div className="appearance-section">
              <div className="appearance-label">Режим темы</div>
              <div className="appearance-seg" role="group" aria-label="Режим темы">
                <button
                  type="button"
                  className={`appearance-seg-btn ${theme === 'light' ? 'active' : ''}`}
                  onClick={() => theme !== 'light' && toggleTheme()}
                  aria-pressed={theme === 'light'}
                >
                  <Sun size={14} />
                  Светлая
                </button>
                <button
                  type="button"
                  className={`appearance-seg-btn ${theme === 'dark' ? 'active' : ''}`}
                  onClick={() => theme !== 'dark' && toggleTheme()}
                  aria-pressed={theme === 'dark'}
                >
                  <Moon size={14} />
                  Тёмная
                </button>
              </div>
            </div>

            {/* 6 OKLCH Palettes */}
            <div className="appearance-section">
              <div className="appearance-label">Цветовая палитра (OKLCH)</div>
              <div className="appearance-palettes" role="group" aria-label="Выбор цветовой палитры">
                {PALETTE_OPTIONS.map((item) => {
                  const active = palette === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`appearance-palette-card ${active ? 'active' : ''}`}
                      onClick={() => setPalette(item.id)}
                      aria-pressed={active}
                    >
                      <span
                        className="appearance-palette-swatch"
                        style={{ background: item.swatch }}
                        aria-hidden="true"
                      >
                        {active && <Check size={11} color="#fff" strokeWidth={3} />}
                      </span>
                      <span className="appearance-palette-meta">
                        <span className="appearance-palette-name">{item.label}</span>
                        <span className="appearance-palette-tag">{item.tag}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Border Radius */}
            <div className="appearance-section">
              <div className="appearance-label">Скругление углов</div>
              <div className="appearance-seg" role="group" aria-label="Скругление углов">
                {RADIUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`appearance-seg-btn ${radiusPreset === opt.id ? 'active' : ''}`}
                    onClick={() => setRadiusPreset(opt.id)}
                    aria-pressed={radiusPreset === opt.id}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Font Scale & Surface Style */}
            <div className="appearance-row-2">
              <div className="appearance-section">
                <div className="appearance-label">Текст</div>
                <div className="appearance-seg" role="group" aria-label="Размер текста">
                  {FONT_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`appearance-seg-btn ${fontScale === opt.id ? 'active' : ''}`}
                      onClick={() => setFontScale(opt.id)}
                      aria-pressed={fontScale === opt.id}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="appearance-section">
                <div className="appearance-label">Фон</div>
                <div className="appearance-seg" role="group" aria-label="Стиль фона">
                  {SURFACE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`appearance-seg-btn ${surfaceStyle === opt.id ? 'active' : ''}`}
                      onClick={() => setSurfaceStyle(opt.id)}
                      aria-pressed={surfaceStyle === opt.id}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
