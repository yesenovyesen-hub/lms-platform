import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Lock,
  RotateCcw,
  Unlock,
  User,
  XCircle,
} from 'lucide-react';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { ProgressBar } from '../components/ProgressBar';
import { useLms } from '../context/LmsContext';
import { getCourseById, getLessonById, PASSING_SCORE_PERCENT } from '../data/courses';

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

const CONFETTI_PIECES = [
  { left: '8%', dx: '-18px', rot: '210deg', delay: '0ms', color: '#2dd4bf' },
  { left: '16%', dx: '22px', rot: '300deg', delay: '60ms', color: '#f59e0b' },
  { left: '24%', dx: '-14px', rot: '180deg', delay: '120ms', color: '#4ade80' },
  { left: '33%', dx: '26px', rot: '260deg', delay: '40ms', color: '#60a5fa' },
  { left: '42%', dx: '-20px', rot: '320deg', delay: '100ms', color: '#2dd4bf' },
  { left: '51%', dx: '18px', rot: '240deg', delay: '20ms', color: '#f59e0b' },
  { left: '60%', dx: '-24px', rot: '290deg', delay: '80ms', color: '#4ade80' },
  { left: '69%', dx: '16px', rot: '215deg', delay: '140ms', color: '#c4b5fd' },
  { left: '78%', dx: '-16px', rot: '275deg', delay: '50ms', color: '#2dd4bf' },
  { left: '87%', dx: '20px', rot: '310deg', delay: '110ms', color: '#f59e0b' },
  { left: '93%', dx: '-12px', rot: '195deg', delay: '70ms', color: '#4ade80' },
];

export function QuizPage() {
  const { courseId, lessonId } = useParams();
  const course = courseId ? getCourseById(courseId) : undefined;
  const lesson = course && lessonId ? getLessonById(course, lessonId) : undefined;

  const { state, isLessonUnlocked, submitQuiz, getCourseProgress } = useLms();

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [validationMsg, setValidationMsg] = useState('');
  const [unansweredIds, setUnansweredIds] = useState<string[]>([]);
  const [result, setResult] = useState<ReturnType<typeof submitQuiz> | null>(null);

  useEffect(() => {
    setAnswers({});
    setValidationMsg('');
    setUnansweredIds([]);
    setResult(null);
  }, [courseId, lessonId]);

  if (!course || !lesson) {
    return (
      <section className="card" style={{ padding: '2.5rem', textAlign: 'center' }}>
        <h1 className="section-title">Тест не найден</h1>
        <p className="text-muted">Проверьте адрес или вернитесь в каталог курсов.</p>
        <Link to="/catalog" className="btn btn-primary">
          В каталог
        </Link>
      </section>
    );
  }

  const unlocked = isLessonUnlocked(course, lesson.id);
  const lessonIndex = course.lessons.findIndex((l) => l.id === lesson.id);
  const prevLesson = lessonIndex > 0 ? course.lessons[lessonIndex - 1] : null;
  const courseProgress = getCourseProgress(course);
  const previousAttempt = state.quizAttempts[lesson.id];

  if (!unlocked) {
    return (
      <div style={{ maxWidth: 680, marginInline: 'auto' }}>
        <section
          className="card"
          style={{
            padding: 'clamp(1.75rem, 4vw, 2.5rem)',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '1rem',
          }}
        >
          <Lock size={34} style={{ color: 'var(--warm-accent)' }} />
          <h1 className="section-title">Тест урока {lesson.order} пока закрыт</h1>
          <p className="text-secondary" style={{ margin: 0 }}>
            Сначала сдайте тест предыдущего урока, чтобы разблокировать этот этап.
          </p>
          {prevLesson && (
            <Link
              to={`/course/${course.id}/lesson/${prevLesson.id}/quiz`}
              className="btn btn-primary"
            >
              Перейти к тесту урока {prevLesson.order}
            </Link>
          )}
        </section>
      </div>
    );
  }

  const answeredCount = Object.keys(answers).length;
  const totalQuestions = lesson.quiz.length;

  const handleSelect = (questionId: string, optionIndex: number) => {
    if (result) return;
    setValidationMsg('');
    setUnansweredIds((prev) => prev.filter((id) => id !== questionId));
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (answeredCount < totalQuestions) {
      const missing = lesson.quiz.filter((q) => answers[q.id] === undefined).map((q) => q.id);
      setUnansweredIds(missing);
      setValidationMsg(
        `Ответьте на все вопросы перед проверкой (отвечено ${answeredCount} из ${totalQuestions}).`,
      );
      if (missing[0]) {
        const el = document.getElementById(`quiz-q-${missing[0]}`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }
    setUnansweredIds([]);
    const res = submitQuiz(course, lesson.id, answers);
    setResult(res);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRetry = () => {
    setAnswers({});
    setValidationMsg('');
    setUnansweredIds([]);
    setResult(null);
  };

  return (
    <div style={{ maxWidth: 840, marginInline: 'auto', display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link to="/">Главная</Link>
        <span>/</span>
        <Link to={`/course/${course.id}`}>{course.title}</Link>
        <span>/</span>
        <Link to={`/course/${course.id}/lesson/${lesson.id}`}>Урок {lesson.order}</Link>
        <span>/</span>
        <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Тест</span>
      </nav>

      {/* Header */}
      <section className="card" style={{ padding: 'clamp(1.25rem, 3vw, 1.75rem)' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '0.65rem' }}>
          <span className="badge badge-accent">
            Интерактивный тест · Урок {lesson.order}
          </span>
          <span className="badge badge-neutral tabular">
            Проходной порог: {PASSING_SCORE_PERCENT}%
          </span>
        </div>

        <h1 className="page-title" style={{ fontSize: 'clamp(1.45rem, 1.15rem + 1.1vw, 2rem)' }}>
          Проверка знаний: {lesson.title}
        </h1>

        <p className="text-secondary" style={{ margin: '0.5rem 0 1rem' }}>
          Успешное прохождение теста автоматически откроет следующий урок и обновит процент
          прогресса в вашем личном кабинете.
        </p>

        {previousAttempt && !result && (
          <div
            style={{
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              background: previousAttempt.passed ? 'var(--status-success-bg)' : 'var(--warm-soft)',
              color: previousAttempt.passed ? 'var(--status-success)' : 'var(--warm-accent)',
              fontSize: '0.88rem',
              fontWeight: 700,
            }}
          >
            Лучший прошлый результат: {previousAttempt.scorePercent}% ({previousAttempt.correctCount}/
            {previousAttempt.totalCount}) · {previousAttempt.passed ? 'Зачтено' : 'Нужно пересдать'}
          </div>
        )}
      </section>

      {/* Result Banner */}
      {result && (
        <section
          className="card victory-banner"
          role="status"
          aria-live="polite"
          style={{
            padding: 'clamp(1.35rem, 3vw, 2rem)',
            borderColor: result.attempt.passed ? 'var(--status-success)' : 'var(--status-danger)',
            background: result.attempt.passed ? 'var(--status-success-bg)' : 'var(--status-danger-bg)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
          }}
        >
          {result.attempt.passed && result.newCoursePercent === 100 && (
            <div className="confetti-burst" aria-hidden="true">
              {CONFETTI_PIECES.map((p, idx) => (
                <span
                  key={idx}
                  className="confetti-piece"
                  style={
                    {
                      left: p.left,
                      background: p.color,
                      animationDelay: p.delay,
                      '--dx': p.dx,
                      '--rot': p.rot,
                    } as React.CSSProperties
                  }
                />
              ))}
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem', position: 'relative', zIndex: 1 }}>
            {result.attempt.passed ? (
              <svg width="34" height="34" viewBox="0 0 36 36" fill="none" style={{ flexShrink: 0 }} aria-hidden="true">
                <circle
                  cx="18"
                  cy="18"
                  r="15"
                  pathLength={1}
                  stroke="var(--status-success)"
                  strokeWidth="2.6"
                  className="check-draw-circle"
                />
                <path
                  d="M11.5 18.5L16 23L25 13.5"
                  pathLength={1}
                  stroke="var(--status-success)"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="check-draw-tick"
                />
              </svg>
            ) : (
              <XCircle size={30} style={{ color: 'var(--status-danger)', flexShrink: 0 }} />
            )}

            <div style={{ flex: 1 }}>
              <h2 className="section-title" style={{ fontSize: '1.35rem' }}>
                {result.attempt.passed ? (
                  <>
                    Тест пройден! Результат: <AnimatedNumber value={result.attempt.scorePercent} suffix="%" />
                  </>
                ) : (
                  <>
                    Тест не сдан: <AnimatedNumber value={result.attempt.scorePercent} suffix="%" /> (нужно ≥ {PASSING_SCORE_PERCENT}%)
                  </>
                )}
              </h2>
              <p style={{ margin: '0.35rem 0 0', fontWeight: 600 }} className="text-secondary">
                Правильных ответов: <span className="tabular">{result.attempt.correctCount} из {result.attempt.totalCount}</span>.
                {result.attempt.passed && result.unlockedNextLessonTitle && (
                  <>
                    {' '}
                    <span className="unlock-pop" style={{ color: 'var(--status-success)' }}>
                      <Unlock size={15} />
                      Разблокирован следующий урок: «{result.unlockedNextLessonTitle}»!
                    </span>
                  </>
                )}
                {result.attempt.passed && !result.unlockedNextLessonId && (
                  <> Все уроки курса пройдены — именной сертификат доступен в личном кабинете!</>
                )}
              </p>
            </div>
          </div>

          <div
            className="card"
            style={{
              padding: '0.95rem 1.1rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '1rem',
            }}
          >
            <ProgressBar
              percent={result.newCoursePercent}
              label={`Прогресс курса «${course.title}»`}
            />
            <ProgressBar
              percent={result.newOverallPercent}
              label="Общий прогресс в профиле"
            />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
            {result.attempt.passed && result.unlockedNextLessonId && (
              <Link
                to={`/course/${course.id}/lesson/${result.unlockedNextLessonId}`}
                className="btn btn-primary"
              >
                Открыть следующий урок
                <ArrowRight size={16} />
              </Link>
            )}
            {result.attempt.passed && !result.unlockedNextLessonId && (
              <Link to="/profile" className="btn btn-primary">
                <Award size={17} />
                Получить сертификат
              </Link>
            )}
            {!result.attempt.passed && (
              <button type="button" className="btn btn-primary" onClick={handleRetry}>
                <RotateCcw size={16} />
                Пройти тест снова
              </button>
            )}
            <Link to="/profile" className="btn btn-secondary">
              <User size={16} />
              В личный кабинет
            </Link>
            <Link to={`/course/${course.id}/lesson/${lesson.id}`} className="btn btn-ghost">
              <ArrowLeft size={16} />
              К конспекту урока
            </Link>
          </div>
        </section>
      )}

      {/* Questions Form */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
        {!result && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.88rem' }}>
            <span className="text-muted tabular">
              Заполнено вопросов: <strong>{answeredCount} / {totalQuestions}</strong>
            </span>
            <span className="text-muted tabular">
              Текущий прогресс курса: <strong>{courseProgress.percent}%</strong>
            </span>
          </div>
        )}

        {lesson.quiz.map((q, qIndex) => {
          const chosen = answers[q.id];
          const isReviewed = Boolean(result);
          const isQuestionCorrect = chosen === q.correctIndex;

          const isUnanswered = unansweredIds.includes(q.id);

          return (
            <fieldset
              key={q.id}
              id={`quiz-q-${q.id}`}
              className={`card ${isUnanswered ? 'quiz-question-unanswered' : ''}`}
              style={{
                padding: 'clamp(1.15rem, 2.5vw, 1.5rem)',
                margin: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: '0.85rem',
              }}
            >
              <legend style={{ display: 'none' }}>Вопрос {qIndex + 1}</legend>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                <div style={{ fontWeight: 700, fontSize: '1.02rem' }}>
                  <span className="text-muted tabular" style={{ marginRight: '0.45rem' }}>
                    {qIndex + 1}.
                  </span>
                  {q.question}
                </div>
                {isReviewed && (
                  <span className={`badge ${isQuestionCorrect ? 'badge-success' : 'badge-danger'}`}>
                    {isQuestionCorrect ? 'Верно' : 'Ошибка'}
                  </span>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {q.options.map((opt, optIdx) => {
                  const isSelected = chosen === optIdx;
                  let stateClass = '';
                  if (isReviewed) {
                    if (optIdx === q.correctIndex) stateClass = 'correct';
                    else if (isSelected && optIdx !== q.correctIndex) stateClass = 'wrong';
                  } else if (isSelected) {
                    stateClass = 'selected';
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={isReviewed}
                      className={`quiz-option ${stateClass}`}
                      onClick={() => handleSelect(q.id, optIdx)}
                      aria-pressed={isSelected}
                    >
                      <span
                        className="tabular"
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: '8px',
                          display: 'grid',
                          placeItems: 'center',
                          fontSize: '0.8rem',
                          fontWeight: 800,
                          flexShrink: 0,
                          background: isSelected ? 'var(--accent-primary)' : 'var(--bg-subtle)',
                          color: isSelected ? 'var(--text-on-accent)' : 'var(--text-secondary)',
                        }}
                      >
                        {LETTERS[optIdx]}
                      </span>
                      <span style={{ flex: 1 }}>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {isReviewed && (
                <div
                  style={{
                    padding: '0.75rem 0.95rem',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-subtle)',
                    fontSize: '0.88rem',
                  }}
                  className="text-secondary"
                >
                  <strong>Пояснение:</strong> {q.explanation}
                </div>
              )}
            </fieldset>
          );
        })}

        {validationMsg && (
          <div style={{ color: 'var(--status-danger)', fontWeight: 700, fontSize: '0.92rem' }}>
            {validationMsg}
          </div>
        )}

        {!result ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
            <button type="submit" className="btn btn-primary">
              Проверить ответы и завершить тест
            </button>
            <Link to={`/course/${course.id}/lesson/${lesson.id}`} className="btn btn-secondary">
              <ArrowLeft size={16} />
              Вернуться к уроку
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            <button type="button" className="btn btn-secondary" onClick={handleRetry}>
              <RotateCcw size={16} />
              Пройти тест повторно
            </button>
            <Link to={`/course/${course.id}`} className="btn btn-ghost">
              К программе курса
            </Link>
          </div>
        )}
      </form>
    </div>
  );
}
