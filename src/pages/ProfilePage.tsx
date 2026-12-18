import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BarChart3,
  Bookmark,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Edit3,
  Flame,
  Lock,
  LogOut,
  RotateCcw,
  Save,
  Sparkles,
  StickyNote,
  Target,
  Trophy,
  User,
  UserPlus,
} from 'lucide-react';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { CertificatePreview } from '../components/CertificatePreview';
import { ProgressBar } from '../components/ProgressBar';
import { ProgressRing } from '../components/ProgressRing';
import { useLms } from '../context/LmsContext';
import { COURSES, getCourseById, getLessonById } from '../data/courses';

export function ProfilePage() {
  const {
    state,
    currentUser,
    overallProgress,
    getCourseProgress,
    updateStudentProfile,
    logoutStudent,
    resetProgress,
  } = useLms();

  const [isEditing, setIsEditing] = useState(false);
  const [nameInput, setNameInput] = useState(state.studentName);
  const [emailInput, setEmailInput] = useState(state.studentEmail);
  const [confirmReset, setConfirmReset] = useState(false);

  const completedCourses = COURSES.filter((c) => getCourseProgress(c).isCompleted);
  const favoriteCourses = COURSES.filter((c) => state.favoriteCourseIds.includes(c.id));
  const inProgressOrNextCourses = COURSES.filter((c) => !getCourseProgress(c).isCompleted);

  const attemptsList = Object.values(state.quizAttempts).reverse();
  const hasPerfectQuiz = attemptsList.some((a) => a.scorePercent === 100);
  const notesCount = Object.values(state.lessonNotes).filter((n) => n.trim().length > 0).length;
  const bookmarksCount = Object.values(state.lessonBookmarks).reduce((sum, list) => sum + list.length, 0);

  const avgQuizScore = attemptsList.length
    ? Math.round(attemptsList.reduce((sum, a) => sum + a.scorePercent, 0) / attemptsList.length)
    : 0;

  const learnedMinutes = COURSES.flatMap((c) => c.lessons)
    .filter((l) => state.completedLessonIds.includes(l.id))
    .reduce((sum, l) => sum + l.durationMin, 0);

  const totalPlatformMinutes = COURSES.flatMap((c) => c.lessons).reduce((sum, l) => sum + l.durationMin, 0);

  const categoryMastery = (
    ['Frontend', 'Backend', 'Дизайн', 'Базы данных', 'DevOps', 'AI & ML', 'Безопасность'] as const
  ).map((cat) => {
    const catCourses = COURSES.filter((c) => c.category === cat);
    const totalLessons = catCourses.reduce((sum, c) => sum + c.lessons.length, 0);
    const doneLessons = catCourses.reduce(
      (sum, c) => sum + c.lessons.filter((l) => state.completedLessonIds.includes(l.id)).length,
      0,
    );
    const percent = totalLessons ? Math.round((doneLessons / totalLessons) * 100) : 0;
    return { category: cat, doneLessons, totalLessons, percent };
  });

  const achievements = [
    {
      id: 'first-step',
      title: 'Первый шаг',
      desc: 'Пройти хотя бы 1 урок и тест',
      unlocked: overallProgress.completedLessons >= 1,
      icon: Flame,
    },
    {
      id: 'perfect-score',
      title: 'Без ошибок (100%)',
      desc: 'Сдать любой тест на максимум',
      unlocked: hasPerfectQuiz,
      icon: Sparkles,
    },
    {
      id: 'note-taker',
      title: 'Автор конспекта',
      desc: 'Сохранить личную заметку к уроку',
      unlocked: notesCount >= 1,
      icon: StickyNote,
    },
    {
      id: 'graduate',
      title: 'Выпускник',
      desc: 'Завершить курс и открыть сертификат',
      unlocked: completedCourses.length >= 1,
      icon: Trophy,
    },
  ];

  const todayFormatted = new Date().toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateStudentProfile(nameInput, emailInput);
    setIsEditing(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
      {/* Profile Header & Overall Progress */}
      <section className="card" style={{ padding: 'clamp(1.35rem, 3vw, 2rem)' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '1.25rem',
            marginBottom: '1.5rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: '16px',
                background: 'var(--accent-primary)',
                color: 'var(--text-on-accent)',
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
              }}
            >
              <User size={28} />
            </div>
            <div>
              <span className="badge badge-accent" style={{ marginBottom: '0.35rem' }}>
                Личный кабинет студента
              </span>
              <h1 className="page-title" style={{ fontSize: 'clamp(1.45rem, 1.15rem + 1vw, 2rem)' }}>
                {state.studentName}
              </h1>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center', marginTop: '0.2rem' }}>
              <span className="text-muted" style={{ fontSize: '0.9rem' }}>
                {state.studentEmail}
              </span>
              {state.studentGroup && (
                <span className="badge badge-neutral">{state.studentGroup}</span>
              )}
              {state.focusSessionsCount > 0 && (
                <span className="badge badge-warm tabular">
                  <Flame size={12} />
                  Фокус-сессий: {state.focusSessionsCount}
                </span>
              )}
            </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
            {currentUser ? (
              <button type="button" className="btn btn-secondary btn-sm" onClick={logoutStudent}>
                <LogOut size={15} />
                Выйти
              </button>
            ) : (
              <Link to="/auth" className="btn btn-primary btn-sm">
                <UserPlus size={15} />
                Регистрация / Вход
              </Link>
            )}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setNameInput(state.studentName);
                setEmailInput(state.studentEmail);
                setIsEditing((prev) => !prev);
              }}
            >
              <Edit3 size={15} />
              {isEditing ? 'Отмена' : 'Изменить ФИО'}
            </button>

            {overallProgress.completedLessons > 0 &&
              (!confirmReset ? (
                <button
                  type="button"
                  className="btn btn-danger-outline btn-sm"
                  onClick={() => setConfirmReset(true)}
                >
                  <RotateCcw size={15} />
                  Сбросить прогресс
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-danger-outline btn-sm"
                  onClick={() => {
                    resetProgress();
                    setConfirmReset(false);
                  }}
                >
                  Точно сбросить?
                </button>
              ))}
          </div>
        </div>

        {isEditing && (
          <form
            onSubmit={handleSaveProfile}
            style={{
              padding: '1rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--bg-canvas)',
              border: '1px solid var(--border-subtle)',
              marginBottom: '1.5rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '0.85rem',
              alignItems: 'end',
            }}
          >
            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.85rem', fontWeight: 600 }}>
              ФИО для сертификата
              <input
                id="profile-student-name"
                name="studentName"
                type="text"
                className="field-input"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                required
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.85rem', fontWeight: 600 }}>
              Email студента
              <input
                id="profile-student-email"
                name="studentEmail"
                type="email"
                className="field-input"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                required
              />
            </label>
            <button type="submit" className="btn btn-primary">
              <Save size={16} />
              Сохранить
            </button>
          </form>
        )}

        {/* Overall Progress Bar + Ring */}
        <div
          style={{
            padding: '1.15rem 1.25rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-canvas)',
            border: '1px solid var(--border-subtle)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <ProgressRing percent={overallProgress.percent} size={66} strokeWidth={6} showLabel />
            <div style={{ flex: '1 1 220px' }}>
              <ProgressBar
                percent={overallProgress.percent}
                size="lg"
                label={`Общий прогресс обучения (${overallProgress.completedLessons} из ${overallProgress.totalLessons} уроков)`}
              />
            </div>
          </div>
          <div className="grid-4">
            <div>
              <div className="text-muted" style={{ fontSize: '0.78rem', fontWeight: 600 }}>
                Пройдено уроков
              </div>
              <div className="tabular" style={{ fontSize: '1.35rem', fontWeight: 800 }}>
                <AnimatedNumber value={overallProgress.completedLessons} />/{overallProgress.totalLessons}
              </div>
            </div>
            <div>
              <div className="text-muted" style={{ fontSize: '0.78rem', fontWeight: 600 }}>
                Сдано тестов
              </div>
              <div className="tabular" style={{ fontSize: '1.35rem', fontWeight: 800 }}>
                <AnimatedNumber value={overallProgress.passedQuizzesCount} />
              </div>
            </div>
            <div>
              <div className="text-muted" style={{ fontSize: '0.78rem', fontWeight: 600 }}>
                Завершено курсов
              </div>
              <div className="tabular" style={{ fontSize: '1.35rem', fontWeight: 800 }}>
                <AnimatedNumber value={overallProgress.completedCoursesCount} />/{COURSES.length}
              </div>
            </div>
            <div>
              <div className="text-muted" style={{ fontSize: '0.78rem', fontWeight: 600 }}>
                Сертификатов
              </div>
              <div className="tabular" style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--accent-primary)' }}>
                <AnimatedNumber value={completedCourses.length} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Learning Analytics & Statistics */}
      <section className="card" style={{ padding: 'clamp(1.25rem, 3vw, 1.75rem)' }} aria-label="Аналитика и статистика обучения">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.15rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <span className="kpi-icon" aria-hidden="true">
              <BarChart3 size={16} />
            </span>
            <div>
              <h2 className="section-title" style={{ fontSize: '1.3rem', margin: 0 }}>
                Аналитика и статистика обучения
              </h2>
              <p className="text-muted" style={{ fontSize: '0.82rem', margin: '0.15rem 0 0' }}>
                Сводка по точности тестов, времени обучения и освоению 7 IT-направлений
              </p>
            </div>
          </div>
          <span className="badge badge-neutral tabular">
            {COURSES.length} курсов · {overallProgress.totalLessons} урока
          </span>
        </div>

        <div className="grid-4" style={{ marginBottom: '1.25rem' }}>
          <div className="analytics-stat-box">
            <div className="analytics-stat-head">
              <span className="text-muted">Средний балл</span>
              <Target size={14} style={{ color: 'var(--accent-primary)' }} />
            </div>
            <div className="analytics-stat-num tabular">
              {attemptsList.length > 0 ? `${avgQuizScore}%` : '—'}
            </div>
            <div className="text-muted" style={{ fontSize: '0.75rem' }}>
              По {attemptsList.length} попыткам тестов
            </div>
          </div>

          <div className="analytics-stat-box">
            <div className="analytics-stat-head">
              <span className="text-muted">Время практики</span>
              <Clock size={14} style={{ color: 'var(--accent-primary)' }} />
            </div>
            <div className="analytics-stat-num tabular">
              {learnedMinutes} <span style={{ fontSize: '0.85rem', fontWeight: 600 }} className="text-muted">мин</span>
            </div>
            <div className="text-muted tabular" style={{ fontSize: '0.75rem' }}>
              Из {totalPlatformMinutes} мин на платформе
            </div>
          </div>

          <div className="analytics-stat-box">
            <div className="analytics-stat-head">
              <span className="text-muted">Заметки и метки</span>
              <StickyNote size={14} style={{ color: 'var(--accent-primary)' }} />
            </div>
            <div className="analytics-stat-num tabular">
              {notesCount + bookmarksCount}
            </div>
            <div className="text-muted tabular" style={{ fontSize: '0.75rem' }}>
              {notesCount} консп. · {bookmarksCount} таймкод.
            </div>
          </div>

          <div className="analytics-stat-box">
            <div className="analytics-stat-head">
              <span className="text-muted">Фокус Pomodoro</span>
              <Flame size={14} style={{ color: 'var(--warm-accent)' }} />
            </div>
            <div className="analytics-stat-num tabular">
              {state.focusSessionsCount}
            </div>
            <div className="text-muted" style={{ fontSize: '0.75rem' }}>
              Завершённых фокус-сессий
            </div>
          </div>
        </div>

        <div className="analytics-split">
          <div className="analytics-panel">
            <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.75rem' }}>
              Освоение направлений
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.62rem' }}>
              {categoryMastery.map((item) => (
                <div key={item.category} className="mastery-row">
                  <div className="mastery-row-head">
                    <span style={{ fontWeight: 600, fontSize: '0.82rem' }}>{item.category}</span>
                    <span className="text-muted tabular" style={{ fontSize: '0.78rem', fontWeight: 700 }}>
                      {item.doneLessons}/{item.totalLessons} · {item.percent}%
                    </span>
                  </div>
                  <div className="mastery-bar-track" role="progressbar" aria-valuenow={item.percent} aria-valuemin={0} aria-valuemax={100} aria-label={`${item.category}: ${item.percent}%`}>
                    <div className="mastery-bar-fill" style={{ width: `${Math.max(item.percent, item.doneLessons > 0 ? 6 : 0)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="analytics-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Динамика тестов</span>
              <span className="text-muted" style={{ fontSize: '0.74rem' }}>Порог 70%</span>
            </div>
            {attemptsList.length > 0 ? (
              <div className="quiz-chart" role="list" aria-label="Результаты последних тестов">
                {attemptsList.slice(0, 8).reverse().map((att) => {
                  const course = getCourseById(att.courseId);
                  const lesson = course ? getLessonById(course, att.lessonId) : undefined;
                  return (
                    <div
                      key={att.lessonId}
                      role="listitem"
                      className="quiz-chart-col"
                      title={`${lesson?.title ?? att.lessonId}: ${att.scorePercent}%`}
                    >
                      <span className="quiz-chart-val tabular">{att.scorePercent}%</span>
                      <div className="quiz-chart-track">
                        <div
                          className={`quiz-chart-bar ${att.passed ? 'passed' : 'failed'}`}
                          style={{ height: `${Math.max(12, att.scorePercent)}%` }}
                        />
                      </div>
                      <span className="quiz-chart-label tabular">У{lesson?.order ?? '?'}</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="analytics-empty">
                <p className="text-muted" style={{ margin: 0, fontSize: '0.84rem' }}>
                  Сдайте первый тест — здесь появится график точности по каждому пройденному уроку.
                </p>
                <Link to="/catalog" className="btn btn-secondary btn-sm">
                  Выбрать курс
                  <ArrowRight size={14} />
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Achievements */}
      <section className="card" style={{ padding: 'clamp(1.25rem, 3vw, 1.75rem)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          <h2 className="section-title" style={{ fontSize: '1.3rem' }}>
            Достижения студента
          </h2>
          <span className="badge badge-accent tabular">
            Открыто {achievements.filter((a) => a.unlocked).length} из {achievements.length}
          </span>
        </div>

        <div className="achievement-grid">
          {achievements.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.id} className={`achievement-card ${item.unlocked ? 'unlocked' : 'locked'}`}>
                <div className="achievement-icon">
                  <Icon size={18} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{item.title}</div>
                  <div className="text-muted" style={{ fontSize: '0.78rem', marginTop: '0.15rem' }}>
                    {item.desc}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Certificates Section */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <div>
          <h2 className="section-title">Сертификаты студента</h2>
          <p className="text-secondary" style={{ margin: '0.3rem 0 0' }}>
            Сертификат автоматически открывается сразу после сдачи всех тестов курса (100%).
          </p>
        </div>

        {completedCourses.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
            {completedCourses.map((course) => (
              <CertificatePreview
                key={course.id}
                studentName={state.studentName}
                course={course}
                issuedDate={todayFormatted}
              />
            ))}
          </div>
        ) : (
          <div
            className="card"
            style={{
              padding: 'clamp(1.5rem, 3.5vw, 2.25rem)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1.25rem',
              borderStyle: 'dashed',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', maxWidth: 620 }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: '14px',
                  background: 'var(--warm-soft)',
                  color: 'var(--warm-accent)',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                }}
              >
                <Lock size={22} />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>
                  Первый именной сертификат ещё не открыт
                </div>
                <p className="text-secondary" style={{ margin: '0.3rem 0 0', fontSize: '0.92rem' }}>
                  Пройдите 3 коротких урока и сдайте тесты в любом курсе (например, «
                  {COURSES[0].title}») — ваш именной сертификат для <strong>{state.studentName}</strong>{' '}
                  появится здесь с возможностью скачать SVG и распечатать.
                </p>
              </div>
            </div>
            <Link
              to={`/course/${COURSES[0].id}/lesson/${getCourseProgress(COURSES[0]).nextLessonId}`}
              className="btn btn-primary"
            >
              <Award size={17} />
              Пройти первый курс
            </Link>
          </div>
        )}
      </section>

      {/* Favorite Courses */}
      {favoriteCourses.length > 0 && (
        <section className="card" style={{ padding: 'clamp(1.25rem, 3vw, 1.75rem)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            <h2 className="section-title" style={{ fontSize: '1.3rem', display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              <Bookmark size={18} style={{ color: 'var(--accent-primary)' }} />
              Избранные курсы ({favoriteCourses.length})
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {favoriteCourses.map((course) => {
              const prog = getCourseProgress(course);
              return (
                <div key={course.id} className="profile-course-row">
                  <div>
                    <span className="badge badge-accent" style={{ marginBottom: '0.25rem' }}>
                      {course.category}
                    </span>
                    <div>
                      <Link to={`/course/${course.id}`} style={{ fontWeight: 700, fontSize: '0.96rem' }}>
                        {course.title}
                      </Link>
                    </div>
                  </div>
                  <ProgressBar percent={prog.percent} label={`${prog.completedCount} из ${prog.totalCount} уроков`} />
                  <Link
                    to={`/course/${course.id}/lesson/${prog.nextLessonId}`}
                    className="btn btn-primary btn-sm"
                  >
                    {prog.percent > 0 ? 'Продолжить' : 'Начать'}
                    <ArrowRight size={14} />
                  </Link>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Courses Progress List */}
      <section className="card" style={{ padding: 'clamp(1.25rem, 3vw, 1.75rem)' }}>
        <h2 className="section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>
          Прогресс по каждому курсу
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {COURSES.map((course) => {
            const prog = getCourseProgress(course);
            return (
              <div key={course.id} className="profile-course-row">
                <div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.25rem' }}>
                    <span className="badge badge-accent">{course.category}</span>
                    {prog.isCompleted && (
                      <span className="badge badge-success">
                        <CheckCircle2 size={13} />
                        Сертификат открыт
                      </span>
                    )}
                  </div>
                  <Link to={`/course/${course.id}`} style={{ fontWeight: 700, fontSize: '0.98rem' }}>
                    {course.title}
                  </Link>
                </div>

                <ProgressBar
                  percent={prog.percent}
                  label={`${prog.completedCount} из ${prog.totalCount} уроков`}
                />

                <Link
                  to={`/course/${course.id}/lesson/${prog.nextLessonId}`}
                  className={`btn btn-sm ${prog.isCompleted ? 'btn-secondary' : 'btn-primary'}`}
                >
                  {prog.isCompleted ? 'Повторить' : prog.percent > 0 ? 'Продолжить' : 'Начать'}
                  <ArrowRight size={14} />
                </Link>
              </div>
            );
          })}
        </div>

        {inProgressOrNextCourses.length > 0 && completedCourses.length > 0 && (
          <p className="text-muted" style={{ margin: '1rem 0 0', fontSize: '0.86rem' }}>
            Осталось освоить ещё {inProgressOrNextCourses.length} курсов до полной коллекции сертификатов.
          </p>
        )}
      </section>

      {/* Quiz Attempts History */}
      <section className="card" style={{ padding: 'clamp(1.25rem, 3vw, 1.75rem)' }}>
        <h2 className="section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>
          История пройденных тестов ({attemptsList.length})
        </h2>

        {attemptsList.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {attemptsList.map((attempt) => {
              const c = getCourseById(attempt.courseId);
              const l = c ? getLessonById(c, attempt.lessonId) : undefined;
              return (
                <div
                  key={`${attempt.lessonId}-${attempt.completedAt}`}
                  style={{
                    padding: '0.85rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-canvas)',
                    border: '1px solid var(--border-subtle)',
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.75rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                    <ClipboardCheck
                      size={18}
                      style={{
                        color: attempt.passed ? 'var(--status-success)' : 'var(--status-danger)',
                        flexShrink: 0,
                      }}
                    />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>
                        {l ? `Урок ${l.order}. ${l.title}` : attempt.lessonId}
                      </div>
                      <div className="text-muted" style={{ fontSize: '0.82rem' }}>
                        {c?.title} · {attempt.completedAt}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <span className={`badge tabular ${attempt.passed ? 'badge-success' : 'badge-danger'}`}>
                      {attempt.scorePercent}% ({attempt.correctCount}/{attempt.totalCount})
                    </span>
                    {c && l && (
                      <Link
                        to={`/course/${c.id}/lesson/${l.id}/quiz`}
                        className="btn btn-ghost btn-sm"
                      >
                        Пересдать
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-muted" style={{ margin: 0 }}>
            Вы ещё не сдавали тесты. Откройте первый урок любого курса и пройдите тест, чтобы
            увидеть здесь результаты.
          </p>
        )}
      </section>
    </div>
  );
}
