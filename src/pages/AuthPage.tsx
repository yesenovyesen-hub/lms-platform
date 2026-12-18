import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  LogIn,
  LogOut,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { useLms } from '../context/LmsContext';

function getPasswordStrength(pw: string): { score: number; label: string; color: string } {
  if (!pw) return { score: 0, label: '', color: 'var(--border-subtle)' };
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 10) score += 1;
  if (/[A-ZА-Я]/.test(pw) && /[a-zа-я]/.test(pw)) score += 1;
  if (/\d/.test(pw) || /[^A-Za-zА-Яа-я0-9]/.test(pw)) score += 1;

  if (score <= 1) return { score: 1, label: 'Слабый пароль', color: 'var(--status-danger)' };
  if (score <= 2) return { score: 2, label: 'Средний пароль', color: 'var(--warm-accent)' };
  return { score: 3, label: 'Надёжный пароль', color: 'var(--status-success)' };
}

export function AuthPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { currentUser, registerStudent, loginStudent, logoutStudent, state } = useLms();

  const initialTab = searchParams.get('tab') === 'login' ? 'login' : 'register';
  const [tab, setTab] = useState<'register' | 'login'>(initialTab);

  // Register form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [group, setGroup] = useState(state.studentGroup || 'Ast-College-252P');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agree, setAgree] = useState(true);
  const [showRegPass, setShowRegPass] = useState(false);

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const strength = useMemo(() => getPasswordStrength(password), [password]);

  const switchTab = (next: 'register' | 'login') => {
    setTab(next);
    setError('');
    setSearchParams({ tab: next }, { replace: true });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Пароли не совпадают. Проверьте подтверждение пароля.');
      return;
    }
    if (!agree) {
      setError('Подтвердите согласие с правилами обучения на платформе.');
      return;
    }
    setSubmitting(true);
    const res = await registerStudent({ name, email, group, password });
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error ?? 'Не удалось завершить регистрацию.');
      return;
    }
    navigate('/profile');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const res = await loginStudent({ email: loginEmail, password: loginPassword });
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error ?? 'Неверный логин или пароль.');
      return;
    }
    navigate('/profile');
  };

  if (currentUser) {
    return (
      <div style={{ maxWidth: 620, marginInline: 'auto' }}>
        <section
          className="card"
          style={{
            padding: 'clamp(1.5rem, 4vw, 2.5rem)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.15rem',
            alignItems: 'flex-start',
          }}
        >
          <span className="badge badge-success">
            <CheckCircle2 size={14} />
            Аккаунт активен
          </span>
          <h1 className="page-title" style={{ fontSize: 'clamp(1.5rem, 1.2rem + 1vw, 2rem)' }}>
            Вы вошли как {currentUser.name}
          </h1>
          <p className="text-secondary" style={{ margin: 0 }}>
            <strong>Email:</strong> {currentUser.email} · <strong>Группа:</strong> {currentUser.group}
            <br />
            Зарегистрирован: {currentUser.createdAt}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', paddingTop: '0.35rem' }}>
            <Link to="/profile" className="btn btn-primary">
              В личный кабинет
              <ArrowRight size={16} />
            </Link>
            <Link to="/catalog" className="btn btn-secondary">
              К каталогу курсов
            </Link>
            <button type="button" className="btn btn-danger-outline" onClick={logoutStudent}>
              <LogOut size={16} />
              Выйти из аккаунта
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="auth-layout">
      {/* Left Brand Showcase */}
      <section className="auth-showcase card">
        <span className="hero-eyebrow" style={{ marginBottom: 0 }}>
          <GraduationCap size={15} />
          Личный профиль студента «Поток»
        </span>

        <h1 className="page-title" style={{ fontSize: 'clamp(1.65rem, 1.25rem + 1.4vw, 2.35rem)' }}>
          Создайте аккаунт для{' '}
          <span className="hero-title-accent">именных сертификатов</span> и личного прогресса
        </h1>

        <p className="text-secondary" style={{ margin: 0, lineHeight: 1.6 }}>
          Ваше ФИО и учебная группа автоматически подставляются во все сертификаты, а заметки,
          таймкоды, избранные курсы и результаты тестов сохраняются за вашим профилем.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.35rem' }}>
          <div className="flow-step">
            <div className="flow-step-icon">
              <Award size={18} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>Именной диплом в 1 клик</div>
              <div className="text-muted" style={{ fontSize: '0.82rem' }}>
                Сертификат с уникальным номером, печатью и выгрузкой в SVG / PDF.
              </div>
            </div>
          </div>

          <div className="flow-step">
            <div className="flow-step-icon">
              <Sparkles size={18} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>Персональный Поток AI</div>
              <div className="text-muted" style={{ fontSize: '0.82rem' }}>
                Наставник учитывает ваш прогресс, пройденные уроки и избранные курсы.
              </div>
            </div>
          </div>

          <div className="flow-step">
            <div className="flow-step-icon">
              <ShieldCheck size={18} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>Безопасное хранение пароля</div>
              <div className="text-muted" style={{ fontSize: '0.82rem' }}>
                Пароль хэшируется через Web Crypto API (SHA-256) с персональной солью.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Right Auth Form Card */}
      <section className="card" style={{ padding: 'clamp(1.35rem, 3.5vw, 2.15rem)' }}>
        <div className="tab-bar" role="tablist" aria-label="Регистрация или вход">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'register'}
            className={`tab-btn ${tab === 'register' ? 'active' : ''}`}
            style={{ flex: 1, justifyContent: 'center' }}
            onClick={() => switchTab('register')}
          >
            <UserPlus size={16} />
            Регистрация
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'login'}
            className={`tab-btn ${tab === 'login' ? 'active' : ''}`}
            style={{ flex: 1, justifyContent: 'center' }}
            onClick={() => switchTab('login')}
          >
            <LogIn size={16} />
            Вход
          </button>
        </div>

        {tab === 'register' ? (
          <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.86rem', fontWeight: 700 }}>
              ФИО студента (для сертификата)
              <input
                id="auth-reg-name"
                name="fullName"
                type="text"
                className="field-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Например: Есенов Есен"
                autoComplete="name"
                required
              />
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.86rem', fontWeight: 700 }}>
              Электронная почта
              <input
                id="auth-reg-email"
                name="email"
                type="email"
                className="field-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@ast-college.edu"
                autoComplete="email"
                required
              />
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.86rem', fontWeight: 700 }}>
              Учебная группа или специализация
              <input
                id="auth-reg-group"
                name="group"
                type="text"
                className="field-input"
                value={group}
                onChange={(e) => setGroup(e.target.value)}
                placeholder="Ast-College-252P"
              />
            </label>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <label htmlFor="auth-reg-password" style={{ fontSize: '0.86rem', fontWeight: 700 }}>
                Пароль (минимум 6 символов)
              </label>
              <div className="password-field-wrap">
                <input
                  id="auth-reg-password"
                  name="password"
                  type={showRegPass ? 'text' : 'password'}
                  className="field-input"
                  style={{ paddingRight: '2.75rem' }}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="new-password"
                  minLength={6}
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowRegPass((v) => !v)}
                  aria-label={showRegPass ? 'Скрыть пароль' : 'Показать пароль'}
                >
                  {showRegPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {password.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.2rem' }}>
                  <div className="strength-bars" aria-hidden="true">
                    {[1, 2, 3].map((lvl) => (
                      <span
                        key={lvl}
                        className="strength-bar"
                        style={{ background: strength.score >= lvl ? strength.color : 'var(--bg-subtle)' }}
                      />
                    ))}
                  </div>
                  <span style={{ fontSize: '0.76rem', fontWeight: 700, color: strength.color }}>
                    {strength.label}
                  </span>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.86rem', fontWeight: 700 }}>
              <label htmlFor="auth-reg-confirm">Подтверждение пароля</label>
              <div className="password-field-wrap">
                <input
                  id="auth-reg-confirm"
                  name="confirmPassword"
                  type={showRegPass ? 'text' : 'password'}
                  className="field-input"
                  style={{ paddingRight: '2.75rem' }}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Повторите пароль"
                  autoComplete="new-password"
                  aria-invalid={confirmPassword.length > 0 && password !== confirmPassword}
                  minLength={6}
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowRegPass((v) => !v)}
                  aria-label={showRegPass ? 'Скрыть подтверждение пароля' : 'Показать подтверждение пароля'}
                >
                  {showRegPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {confirmPassword.length > 0 && password !== confirmPassword && (
                <span style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--status-danger)' }}>
                  Пароли пока не совпадают
                </span>
              )}
            </div>

            <label
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.55rem',
                fontSize: '0.82rem',
                cursor: 'pointer',
              }}
              className="text-secondary"
            >
              <input
                id="auth-reg-agree"
                name="agree"
                type="checkbox"
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
                style={{ marginTop: '3px', accentColor: 'var(--accent-primary)', width: 16, height: 16 }}
              />
              <span>Соглашаюсь с правилами прохождения курсов и локальным хранением учебного прогресса.</span>
            </label>

            {error && (
              <div
                role="alert"
                style={{
                  padding: '0.7rem 0.9rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--status-danger-bg)',
                  color: 'var(--status-danger)',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                }}
              >
                {error}
              </div>
            )}

            <button type="submit" className="btn btn-primary" disabled={submitting} style={{ marginTop: '0.25rem' }}>
              <UserPlus size={17} />
              {submitting ? 'Создаём аккаунт...' : 'Создать аккаунт студента'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.86rem', fontWeight: 700 }}>
              Электронная почта
              <input
                id="auth-login-email"
                name="loginEmail"
                type="email"
                className="field-input"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="student@ast-college.edu"
                autoComplete="email"
                required
              />
            </label>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <label htmlFor="auth-login-password" style={{ fontSize: '0.86rem', fontWeight: 700 }}>
                Пароль
              </label>
              <div className="password-field-wrap">
                <input
                  id="auth-login-password"
                  name="loginPassword"
                  type={showLoginPass ? 'text' : 'password'}
                  className="field-input"
                  style={{ paddingRight: '2.75rem' }}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Введите ваш пароль"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowLoginPass((v) => !v)}
                  aria-label={showLoginPass ? 'Скрыть пароль' : 'Показать пароль'}
                >
                  {showLoginPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                style={{
                  padding: '0.7rem 0.9rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--status-danger-bg)',
                  color: 'var(--status-danger)',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                }}
              >
                {error}
              </div>
            )}

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <LogIn size={17} />
              {submitting ? 'Входим...' : 'Войти в личный кабинет'}
            </button>

            <p className="text-muted" style={{ margin: 0, fontSize: '0.84rem', textAlign: 'center' }}>
              Ещё нет аккаунта?{' '}
              <button
                type="button"
                onClick={() => switchTab('register')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--accent-primary)',
                  fontWeight: 700,
                  padding: 0,
                  cursor: 'pointer',
                }}
              >
                Зарегистрироваться
              </button>
            </p>
          </form>
        )}
      </section>
    </div>
  );
}
