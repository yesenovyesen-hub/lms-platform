import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Award,
  BookMarked,
  Compass,
  GraduationCap,
  Home,
  Moon,
  Sun,
  User,
  X,
  CheckCircle2,
  AlertTriangle,
  Info,
} from 'lucide-react';
import { useLms } from '../context/LmsContext';

export function Layout({ children }: { children: React.ReactNode }) {
  const { theme, toggleTheme, overallProgress, toasts, dismissToast } = useLms();

  return (
    <div className="app-shell">
      <header className="site-header">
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
            <Link to="/profile" className="progress-pill" title="Общий прогресс обучения">
              <Award size={16} style={{ color: 'var(--accent-primary)' }} />
              <span className="tabular">{overallProgress.percent}%</span>
              <span className="progress-pill-text text-muted" style={{ fontWeight: 600 }}>
                ({overallProgress.completedLessons}/{overallProgress.totalLessons})
              </span>
            </Link>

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
        <div className="container">{children}</div>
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
