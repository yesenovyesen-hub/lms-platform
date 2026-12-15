import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Lock,
  MessageSquarePlus,
  PlayCircle,
  Star,
  UserCheck,
  Users,
} from 'lucide-react';
import { ProgressBar } from '../components/ProgressBar';
import { useLms } from '../context/LmsContext';
import { getCourseById } from '../data/courses';

export function CourseDetailPage() {
  const { courseId } = useParams();
  const course = courseId ? getCourseById(courseId) : undefined;
  const {
    state,
    isLessonCompleted,
    isLessonUnlocked,
    getCourseProgress,
    getCourseReviews,
    isCourseFavorite,
    toggleFavoriteCourse,
    addReview,
  } = useLms();

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewRole, setReviewRole] = useState('Студент курса');
  const [reviewText, setReviewText] = useState('');
  const [reviewError, setReviewError] = useState('');

  if (!course) {
    return (
      <section className="card" style={{ padding: '2.5rem', textAlign: 'center' }}>
        <h1 className="section-title">Курс не найден</h1>
        <p className="text-muted">Возможно, ссылка устарела или курс был перемещён.</p>
        <Link to="/catalog" className="btn btn-primary">
          <ArrowLeft size={16} />
          Вернуться в каталог
        </Link>
      </section>
    );
  }

  const progress = getCourseProgress(course);
  const reviews = getCourseReviews(course);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = reviewText.trim();
    if (cleaned.length < 10) {
      setReviewError('Напишите хотя бы 10 символов, чтобы отзыв был полезен другим студентам.');
      return;
    }
    setReviewError('');
    addReview(course.id, {
      author: state.studentName,
      role: reviewRole.trim() || 'Студент',
      rating: reviewRating,
      comment: cleaned,
    });
    setReviewText('');
  };

  return (
    <div>
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link to="/">Главная</Link>
        <span>/</span>
        <Link to="/catalog">Каталог</Link>
        <span>/</span>
        <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{course.title}</span>
      </nav>

      <div className="detail-layout">
        {/* Main Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          {/* Course Hero */}
          <section
            className="card"
            style={{
              padding: 'clamp(1.35rem, 3vw, 2rem)',
              borderTop: `4px solid ${course.accentHue}`,
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                <span className="badge badge-accent">{course.category}</span>
                <span className="badge badge-neutral">{course.level}</span>
                {progress.isCompleted && (
                  <span className="badge badge-success">
                    <Award size={14} />
                    Курс завершён
                  </span>
                )}
              </div>
              <button
                type="button"
                className={`btn btn-sm ${isCourseFavorite(course.id) ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => toggleFavoriteCourse(course.id, course.title)}
                aria-pressed={isCourseFavorite(course.id)}
              >
                <Bookmark size={14} fill={isCourseFavorite(course.id) ? 'currentColor' : 'none'} />
                {isCourseFavorite(course.id) ? 'В избранном' : 'В избранное'}
              </button>
            </div>

            <h1 className="page-title" style={{ fontSize: 'clamp(1.6rem, 1.25rem + 1.4vw, 2.35rem)' }}>
              {course.title}
            </h1>
            <p className="text-secondary" style={{ margin: '0.75rem 0 1.15rem', fontSize: '1.02rem' }}>
              {course.subtitle}
            </p>

            <div className="course-meta-row" style={{ marginBottom: '1rem' }}>
              <span className="course-meta-item tabular">
                <Star size={16} style={{ color: 'var(--warm-accent)' }} />
                <strong>{course.rating}</strong> ({reviews.length} отз.)
              </span>
              <span className="course-meta-item tabular">
                <Users size={16} />
                {course.studentsCount.toLocaleString('ru-RU')} студентов
              </span>
              <span className="course-meta-item tabular">
                <Clock size={16} />
                {course.durationHours} часов практики
              </span>
              <span className="course-meta-item tabular">
                <BookOpen size={16} />
                {course.lessons.length} последовательных урока
              </span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
              {course.tags.map((tag) => (
                <span key={tag} className="badge badge-neutral">
                  #{tag}
                </span>
              ))}
            </div>
          </section>

          {/* Learning outcomes */}
          <section className="card" style={{ padding: 'clamp(1.25rem, 3vw, 1.75rem)' }}>
            <h2 className="section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>
              Чему вы научитесь
            </h2>
            <ul
              style={{
                listStyle: 'none',
                margin: 0,
                padding: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
              }}
            >
              {course.outcomes.map((outcome) => (
                <li
                  key={outcome}
                  style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem' }}
                >
                  <CheckCircle2
                    size={18}
                    style={{ color: 'var(--accent-primary)', flexShrink: 0, marginTop: '3px' }}
                  />
                  <span>{outcome}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Syllabus / Program */}
          <section className="card" style={{ padding: 'clamp(1.25rem, 3vw, 1.75rem)' }}>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.75rem',
                marginBottom: '1.15rem',
              }}
            >
              <div>
                <h2 className="section-title" style={{ fontSize: '1.3rem' }}>
                  Программа курса
                </h2>
                <p className="text-muted" style={{ margin: '0.25rem 0 0', fontSize: '0.88rem' }}>
                  Каждый следующий урок открывается сразу после успешной сдачи теста (≥ 70%).
                </p>
              </div>
              <span className="badge badge-accent tabular">
                {progress.completedCount} / {progress.totalCount} пройдено
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {course.lessons.map((lesson) => {
                const completed = isLessonCompleted(lesson.id);
                const unlocked = isLessonUnlocked(course, lesson.id);
                const attempt = state.quizAttempts[lesson.id];

                return (
                  <div
                    key={lesson.id}
                    className={`syllabus-item ${unlocked ? 'unlocked' : 'locked'}`}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem', minWidth: 0 }}>
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: '10px',
                          display: 'grid',
                          placeItems: 'center',
                          flexShrink: 0,
                          background: completed
                            ? 'var(--status-success-bg)'
                            : unlocked
                              ? 'var(--accent-soft)'
                              : 'var(--bg-subtle)',
                          color: completed
                            ? 'var(--status-success)'
                            : unlocked
                              ? 'var(--accent-primary)'
                              : 'var(--text-muted)',
                        }}
                      >
                        {completed ? (
                          <CheckCircle2 size={18} />
                        ) : unlocked ? (
                          <PlayCircle size={18} />
                        ) : (
                          <Lock size={17} />
                        )}
                      </div>

                      <div style={{ minWidth: 0 }}>
                        <div className="text-muted" style={{ fontSize: '0.78rem', fontWeight: 700 }}>
                          {lesson.moduleTitle} · {lesson.durationMin} мин
                        </div>
                        <div style={{ fontWeight: 700, fontSize: '0.98rem', marginTop: '0.15rem' }}>
                          Урок {lesson.order}. {lesson.title}
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginTop: '0.4rem' }}>
                          {completed && attempt && (
                            <span className="badge badge-success tabular">
                              Тест сдан: {attempt.scorePercent}%
                            </span>
                          )}
                          {!completed && unlocked && (
                            <span className="badge badge-accent">Открыт для изучения</span>
                          )}
                          {!unlocked && (
                            <span className="badge badge-neutral">
                              Откроется после теста урока {lesson.order - 1}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', flexShrink: 0 }}>
                      {unlocked ? (
                        <>
                          <Link
                            to={`/course/${course.id}/lesson/${lesson.id}`}
                            className="btn btn-primary btn-sm"
                          >
                            Урок
                          </Link>
                          <Link
                            to={`/course/${course.id}/lesson/${lesson.id}/quiz`}
                            className="btn btn-secondary btn-sm"
                          >
                            <ClipboardCheck size={14} />
                            Тест
                          </Link>
                        </>
                      ) : (
                        <span className="btn btn-ghost btn-sm" aria-disabled="true" style={{ cursor: 'default' }}>
                          <Lock size={14} />
                          Закрыт
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Reviews */}
          <section className="card" style={{ padding: 'clamp(1.25rem, 3vw, 1.75rem)' }}>
            <h2 className="section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>
              Отзывы студентов ({reviews.length})
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.5rem' }}>
              {reviews.map((rev) => (
                <article
                  key={rev.id}
                  style={{
                    padding: '1rem 1.15rem',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-canvas)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      gap: '0.5rem',
                      marginBottom: '0.45rem',
                    }}
                  >
                    <div>
                      <strong>{rev.author}</strong>{' '}
                      <span className="text-muted" style={{ fontSize: '0.84rem' }}>
                        · {rev.role}
                      </span>
                    </div>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.84rem' }}>
                      <span style={{ color: 'var(--warm-accent)', fontWeight: 700 }} className="tabular">
                        {'★'.repeat(rev.rating)}
                        {'☆'.repeat(5 - rev.rating)}
                      </span>
                      <span className="text-muted">{rev.date}</span>
                    </div>
                  </div>
                  <p className="text-secondary" style={{ margin: 0, fontSize: '0.93rem' }}>
                    {rev.comment}
                  </p>
                </article>
              ))}
            </div>

            {/* Add Review Form */}
            <form
              onSubmit={handleReviewSubmit}
              style={{
                paddingTop: '1.25rem',
                borderTop: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.85rem',
              }}
            >
              <div style={{ fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                <MessageSquarePlus size={17} style={{ color: 'var(--accent-primary)' }} />
                Оставить отзыв от имени «{state.studentName}»
              </div>

              <div className="grid-2">
                <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.86rem', fontWeight: 600 }}>
                  Оценка курса
                  <select
                    id="review-rating"
                    name="rating"
                    className="field-select"
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                  >
                    <option value={5}>5 — Отлично</option>
                    <option value={4}>4 — Хорошо</option>
                    <option value={3}>3 — Нормально</option>
                    <option value={2}>2 — Слабо</option>
                    <option value={1}>1 — Плохо</option>
                  </select>
                </label>

                <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.86rem', fontWeight: 600 }}>
                  Ваша роль
                  <input
                    id="review-role"
                    name="role"
                    type="text"
                    className="field-input"
                    value={reviewRole}
                    onChange={(e) => setReviewRole(e.target.value)}
                    placeholder="Например: Студент 2 курса"
                  />
                </label>
              </div>

              <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.86rem', fontWeight: 600 }}>
                Впечатления о программе
                <textarea
                  id="review-text"
                  name="review"
                  className="field-textarea"
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Расскажите, что было самым полезным в уроках и тестах..."
                />
              </label>

              {reviewError && (
                <div style={{ color: 'var(--status-danger)', fontSize: '0.86rem', fontWeight: 600 }}>
                  {reviewError}
                </div>
              )}

              <div>
                <button type="submit" className="btn btn-secondary">
                  Опубликовать отзыв
                </button>
              </div>
            </form>
          </section>
        </div>

        {/* Sticky Sidebar */}
        <aside className="sticky-aside" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
          <div className="card" style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>Ваш прогресс по курсу</div>
            <ProgressBar
              percent={progress.percent}
              size="lg"
              label={`Пройдено ${progress.completedCount} из ${progress.totalCount} уроков`}
            />

            <Link
              to={`/course/${course.id}/lesson/${progress.nextLessonId}`}
              className="btn btn-primary"
              style={{ width: '100%' }}
            >
              {progress.percent === 0
                ? 'Начать первый урок'
                : progress.isCompleted
                  ? 'Повторить материал'
                  : 'Продолжить обучение'}
              <ArrowRight size={16} />
            </Link>

            {progress.isCompleted && (
              <Link to="/profile" className="btn btn-secondary" style={{ width: '100%' }}>
                <Award size={16} />
                Открыть сертификат
              </Link>
            )}
          </div>

          <div className="card" style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <div className="text-muted" style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Автор курса
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '12px',
                  background: 'var(--accent-soft)',
                  color: 'var(--accent-primary)',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                }}
              >
                <UserCheck size={20} />
              </div>
              <div>
                <div style={{ fontWeight: 800 }}>{course.instructor.name}</div>
                <div className="text-secondary" style={{ fontSize: '0.84rem' }}>
                  {course.instructor.role}
                </div>
              </div>
            </div>
            <div className="text-muted" style={{ fontSize: '0.85rem' }}>
              {course.instructor.experience}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
