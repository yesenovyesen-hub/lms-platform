import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Edit3,
  Lock,
  RotateCcw,
  Save,
  User,
} from 'lucide-react';
import { CertificatePreview } from '../components/CertificatePreview';
import { ProgressBar } from '../components/ProgressBar';
import { useLms } from '../context/LmsContext';
import { COURSES, getCourseById, getLessonById } from '../data/courses';

export function ProfilePage() {
  const {
    state,
    overallProgress,
    getCourseProgress,
    updateStudentProfile,
    resetProgress,
  } = useLms();

  const [isEditing, setIsEditing] = useState(false);
  const [nameInput, setNameInput] = useState(state.studentName);
  const [emailInput, setEmailInput] = useState(state.studentEmail);
  const [confirmReset, setConfirmReset] = useState(false);

  const completedCourses = COURSES.filter((c) => getCourseProgress(c).isCompleted);
  const inProgressOrNextCourses = COURSES.filter((c) => !getCourseProgress(c).isCompleted);

  const attemptsList = Object.values(state.quizAttempts).reverse();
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
              <div className="text-muted" style={{ fontSize: '0.9rem' }}>
                {state.studentEmail}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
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

        {/* Overall Progress Bar */}
        <div
          style={{
            padding: '1.15rem 1.25rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-canvas)',
            border: '1px solid var(--border-subtle)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.9rem',
          }}
        >
          <ProgressBar
            percent={overallProgress.percent}
            size="lg"
            label={`Общий прогресс обучения (${overallProgress.completedLessons} из ${overallProgress.totalLessons} уроков)`}
          />
          <div className="grid-4">
            <div>
              <div className="text-muted" style={{ fontSize: '0.78rem', fontWeight: 600 }}>
                Пройдено уроков
              </div>
              <div className="tabular" style={{ fontSize: '1.35rem', fontWeight: 800 }}>
                {overallProgress.completedLessons}/{overallProgress.totalLessons}
              </div>
            </div>
            <div>
              <div className="text-muted" style={{ fontSize: '0.78rem', fontWeight: 600 }}>
                Сдано тестов
              </div>
              <div className="tabular" style={{ fontSize: '1.35rem', fontWeight: 800 }}>
                {overallProgress.passedQuizzesCount}
              </div>
            </div>
            <div>
              <div className="text-muted" style={{ fontSize: '0.78rem', fontWeight: 600 }}>
                Завершено курсов
              </div>
              <div className="tabular" style={{ fontSize: '1.35rem', fontWeight: 800 }}>
                {overallProgress.completedCoursesCount}/{COURSES.length}
              </div>
            </div>
            <div>
              <div className="text-muted" style={{ fontSize: '0.78rem', fontWeight: 600 }}>
                Сертификатов
              </div>
              <div className="tabular" style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--accent-primary)' }}>
                {completedCourses.length}
              </div>
            </div>
          </div>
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
