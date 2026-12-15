import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  AlertTriangle,
  BookMarked,
  CheckCircle2,
  Compass,
  GraduationCap,
  Home,
  Info,
  LogIn,
  Moon,
  Search,
  Sun,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import { useLms, type PaletteId } from '../context/LmsContext';
import { AiMentorWidget } from './AiMentorWidget';
import { AnimatedNumber } from './AnimatedNumber';
import { CommandPalette } from './CommandPalette';
import { ProgressRing } from './ProgressRing';
import { ReadingProgressBar } from './ReadingProgressBar';

const PALETTE_OPTIONS: Array<{
  id: PaletteId;
  label: string;
  description: string;
  swatch: string;
  ring: string;
}> = [
  {
    id: 'terracotta',
    label: 'Терракота',
    description: 'Палитра «Терракота» — обсидиан, медь и золото',
    swatch: 'linear-gradient(135deg, #e05a33 52%, #e6b44c 100%)',
    ring: '#e05a33',
  },
  {
    id: 'cobalt',
    label: 'Кобальт',
    description: 'Палитра «Кобальт» — швейцарская полночь, ультрамарин и лайм',
    swatch: 'linear-gradient(135deg, #3c78ff 52%, #a8e030 100%)',
    ring: '#3c78ff',
  },
  {
    id: 'emerald',
    label: 'Изумруд',
    description: 'Палитра «Изумруд» — лесной сланец, изумруд и янтарь',
    swatch: 'linear-gradient(135deg, #1db896 52%, #eba534 100%)',
    ring: '#1db896',
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { theme, palette, toggleTheme, setPalette, overallProgress, toasts, dismissToast, currentUser } = useLms();
  const { pathname } = useLocation();
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="app-shell">
      <header className="site-header">
        <ReadingProgressBar />
        <div className="container header-inner">
          <Link to="/" className="brand" aria-label="Поток — на главную">
            <span className="brand-mark">
              <GraduationCap size={20} />
            </span>
            <span>
              Поток
              <span className="brand-sub">Мини-LMS</span>
            </span>
          </Link>

          <nav className="nav-links" aria-label="Основная навигация">
            <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Home size={16} />
              Главная
            </NavLink>
            <NavLink to="/catalog" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Compass size={16} />
              Каталог курсов
            </NavLink>
            <NavLink to="/profile" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <User size={16} />
              Личный кабинет
            </NavLink>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="cmd-trigger"
              onClick={() => setPaletteOpen(true)}
              aria-label="Открыть быстрый поиск (Ctrl+K)"
              title="Быстрый поиск (Ctrl+K)"
            >
              <Search size={15} />
              <span className="cmd-trigger-label">Поиск</span>
              <kbd className="kbd-hint">Ctrl K</kbd>
            </button>

            <Link to="/profile" className="progress-pill" title="Общий прогресс обучения">
              <ProgressRing percent={overallProgress.percent} size={22} strokeWidth={3} />
              <AnimatedNumber value={overallProgress.percent} suffix="%" />
              <span className="progress-pill-text text-muted tabular" style={{ fontWeight: 600 }}>
                ({overallProgress.completedLessons}/{overallProgress.totalLessons})
              </span>
            </Link>

            <Link
              to={currentUser ? '/profile' : '/auth'}
              className="btn btn-secondary btn-sm header-auth-btn"
              title={currentUser ? `Авторизован: ${currentUser.name}` : 'Регистрация и вход'}
            >
              {currentUser ? <UserCheck size={15} style={{ color: 'var(--status-success)' }} /> : <LogIn size={15} />}
              <span className="header-auth-label">
                {currentUser ? currentUser.name.split(' ')[0] : 'Войти'}
              </span>
            </Link>

            <div className="palette-switcher" role="group" aria-label="Выбор цветовой палитры">
              {PALETTE_OPTIONS.map((item) => {
                const active = palette === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`palette-swatch ${active ? 'active' : ''}`}
                    onClick={() => setPalette(item.id)}
                    aria-pressed={active}
                    aria-label={item.description}
                    title={`Палитра: ${item.label}`}
                    style={{ '--swatch-ring': item.ring } as React.CSSProperties}
                  >
                    <span
                      className="palette-swatch-dot"
                      style={{ background: item.swatch }}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Включить тёмную тему' : 'Включить светлую тему'}
              title={theme === 'light' ? 'Тёмная тема' : 'Светлая тема'}
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        <div key={pathname} className="container page-enter">
          {children}
        </div>
      </main>

      <footer className="site-footer">
        <div
          className="container"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
            <BookMarked size={16} style={{ color: 'var(--accent-primary)' }} />
            <strong>Поток LMS</strong> · Платформа онлайн-курсов (Билет 1)
          </div>
          <div>
            Прохождение теста автоматически открывает следующий урок и обновляет прогресс в профиле.
          </div>
        </div>
      </footer>

      <nav className="mobile-nav" aria-label="Мобильная навигация">
        <NavLink to="/" end className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
          <Home size={19} />
          Главная
        </NavLink>
        <NavLink to="/catalog" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
          <Compass size={19} />
          Каталог
        </NavLink>
        <NavLink to="/profile" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
          <User size={19} />
          Кабинет
        </NavLink>
      </nav>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <AiMentorWidget />

      {toasts.length > 0 && (
        <div className="toast-stack" role="status" aria-live="polite">
          {toasts.map((toast) => (
            <div key={toast.id} className={`toast ${toast.variant}`}>
              <div style={{ marginTop: '2px', flexShrink: 0 }}>
                {toast.variant === 'success' && (
                  <CheckCircle2 size={18} style={{ color: 'var(--status-success)' }} />
                )}
                {toast.variant === 'warning' && (
                  <AlertTriangle size={18} style={{ color: 'var(--warm-accent)' }} />
                )}
                {toast.variant === 'info' && (
                  <Info size={18} style={{ color: 'var(--accent-primary)' }} />
                )}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{toast.title}</div>
                {toast.description && (
                  <div className="text-secondary" style={{ fontSize: '0.82rem', marginTop: '0.2rem' }}>
                    {toast.description}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Закрыть уведомление"
                style={{
                  background: 'transparent',
                  border: 'none',
                  padding: '0.15rem',
                  color: 'var(--text-muted)',
                }}
              >
                <X size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
