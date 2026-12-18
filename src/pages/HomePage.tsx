import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  PlayCircle,
  TrendingUp,
} from 'lucide-react';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { CourseArtwork } from '../components/CourseArtwork';
import { CourseCard } from '../components/CourseCard';
import { ProgressBar } from '../components/ProgressBar';
import { ProgressRing } from '../components/ProgressRing';
import { useLms } from '../context/LmsContext';
import { COURSES, getCourseById } from '../data/courses';

export function HomePage() {
  const { state, overallProgress, getCourseProgress } = useLms();

  const lastCourse = state.lastVisited ? getCourseById(state.lastVisited.courseId) : COURSES[0];
  const lastCourseProgress = lastCourse ? getCourseProgress(lastCourse) : null;
  const activeLesson =
    lastCourse && lastCourseProgress
      ? lastCourse.lessons.find(
          (l) => l.id === (state.lastVisited?.lessonId ?? lastCourseProgress.nextLessonId),
        ) ?? lastCourse.lessons[0]
      : null;
  const featuredCourses = COURSES.slice(0, 3);

  const categoryStats = (
    ['Frontend', 'Backend', 'Дизайн', 'Базы данных', 'DevOps', 'AI & ML', 'Безопасность'] as const
  ).map(
    (category) => ({
      category,
      count: COURSES.filter((c) => c.category === category).length,
    }),
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-10)' }}>
      {/* Hero */}
      <section className="hero-panel">
        <div className="hero-copy">
          <span className="hero-eyebrow">
            <span className="hero-pulse-dot" aria-hidden="true" />
            {COURSES.length} курсов · {overallProgress.totalLessons} уроков · Поток AI
          </span>
          <h1 className="page-title hero-display">
            Осваивайте IT-навыки через практику, тесты и{' '}
            <span className="hero-title-accent">живой прогресс</span>
          </h1>
          <p className="hero-lead">
            Короткие интерактивные уроки с видео-слайдами, примерами кода и ИИ-наставником.
            Сдайте тест от 70% — система откроет следующий модуль и соберёт именной диплом.
          </p>
          <div className="hero-actions">
            <Link to="/catalog" className="btn btn-primary btn-arrow-slide">
              <Compass size={18} />
              Открыть каталог курсов
              <ArrowRight size={16} />
            </Link>
            {lastCourse && lastCourseProgress && (
              <Link
                to={`/course/${lastCourse.id}/lesson/${
                  state.lastVisited?.lessonId ?? lastCourseProgress.nextLessonId
                }`}
                className="btn btn-secondary"
              >
                <PlayCircle size={18} />
                {overallProgress.completedLessons > 0 ? 'Продолжить урок' : 'Начать первый урок'}
              </Link>
            )}
          </div>

          <div className="hero-rail" aria-label="Как устроено обучение">
            <div className="hero-rail-item">
              <span className="hero-rail-num">01</span>
              <span>Плеер и конспект</span>
            </div>
            <span className="hero-rail-sep" aria-hidden="true">→</span>
            <div className="hero-rail-item">
              <span className="hero-rail-num">02</span>
              <span>Тест ≥ 70%</span>
            </div>
            <span className="hero-rail-sep" aria-hidden="true">→</span>
            <div className="hero-rail-item">
              <span className="hero-rail-num">03</span>
              <span>Диплом SVG/PDF</span>
            </div>
          </div>
        </div>

        {lastCourse && lastCourseProgress && (
          <aside className="hero-spotlight" aria-label="Активный курс">
            <div className="hero-spotlight-media">
              <CourseArtwork
                category={lastCourse.category}
                accentHue={lastCourse.accentHue}
                courseId={lastCourse.id}
              />
              <span className="hero-spotlight-pill">
                {overallProgress.completedLessons > 0 ? 'В процессе' : 'Рекомендуемый старт'}
              </span>
              <div className="hero-spotlight-ring">
                <ProgressRing percent={lastCourseProgress.percent} size={42} strokeWidth={4} />
              </div>
            </div>

            <div className="hero-spotlight-body">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                <span className="badge badge-accent">{lastCourse.category}</span>
                <span className="text-muted tabular" style={{ fontSize: '0.78rem', fontWeight: 700 }}>
                  {lastCourseProgress.completedCount} / {lastCourseProgress.totalCount} уроков
                </span>
              </div>

              <div className="hero-spotlight-title">{lastCourse.title}</div>

              {activeLesson && (
                <div className="hero-spotlight-lesson">
                  <PlayCircle size={15} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
                  <span>
                    Урок {activeLesson.order}. {activeLesson.title}
                  </span>
                </div>
              )}

              <ProgressBar percent={lastCourseProgress.percent} showValue={false} />

              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.2rem' }}>
                <Link
                  to={`/course/${lastCourse.id}/lesson/${activeLesson?.id ?? lastCourseProgress.nextLessonId}`}
                  className="btn btn-primary btn-sm btn-arrow-slide"
                  style={{ flex: 1 }}
                >
                  {lastCourseProgress.percent > 0 ? 'Продолжить' : 'Открыть урок'}
                  <ArrowRight size={15} />
                </Link>
                <Link to={`/course/${lastCourse.id}`} className="btn btn-secondary btn-sm">
                  Программа
                </Link>
              </div>
            </div>
          </aside>
        )}
      </section>

      {/* Live student summary strip */}
      <section aria-label="Ваша сводка" className="grid-4 stagger-grid">
        <div className="card kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">Общий прогресс</span>
            <span className="kpi-icon" aria-hidden="true">
              <TrendingUp size={15} />
            </span>
          </div>
          <div className="kpi-value tabular">
            <AnimatedNumber value={overallProgress.percent} suffix="%" />
          </div>
          <ProgressBar percent={overallProgress.percent} showValue={false} />
        </div>

        <div className="card kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">Пройдено уроков</span>
            <span className="kpi-icon" aria-hidden="true">
              <BookOpen size={15} />
            </span>
          </div>
          <div className="kpi-value tabular">
            <AnimatedNumber value={overallProgress.completedLessons} />{' '}
            <span className="text-muted" style={{ fontSize: '1rem', fontWeight: 600 }}>
              / {overallProgress.totalLessons}
            </span>
          </div>
          <div className="text-muted" style={{ fontSize: '0.8rem' }}>
            Открывайте уроки тестами
          </div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">Сдано тестов</span>
            <span className="kpi-icon" aria-hidden="true">
              <CheckCircle2 size={15} />
            </span>
          </div>
          <div className="kpi-value tabular">
            <AnimatedNumber value={overallProgress.passedQuizzesCount} />
          </div>
          <div className="text-muted" style={{ fontSize: '0.8rem' }}>
            Проходной порог — 70%
          </div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">Сертификаты</span>
            <span className="kpi-icon" aria-hidden="true">
              <Award size={15} />
            </span>
          </div>
          <div className="kpi-value tabular">
            <AnimatedNumber value={overallProgress.completedCoursesCount} />{' '}
            <span className="text-muted" style={{ fontSize: '1rem', fontWeight: 600 }}>
              / {COURSES.length}
            </span>
          </div>
          <Link
            to="/profile"
            style={{
              fontSize: '0.82rem',
              fontWeight: 700,
              color: 'var(--accent-primary)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.25rem',
            }}
          >
            В личный кабинет <ArrowRight size={13} />
          </Link>
        </div>
      </section>

      {/* Featured courses */}
      <section>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: '1rem',
            marginBottom: 'var(--space-5)',
          }}
        >
          <div>
            <h2 className="section-title">Популярные курсы</h2>
            <p className="text-secondary" style={{ margin: '0.35rem 0 0' }}>
              Выберите направление — первый урок открыт сразу, следующие открываются после теста.
            </p>
          </div>
          <Link to="/catalog" className="btn btn-secondary btn-sm">
            Все {COURSES.length} курсов <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grid-3 stagger-grid">
          {featuredCourses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      </section>

      {/* Categories strip */}
      <section className="card" style={{ padding: 'clamp(1.25rem, 3vw, 2rem)' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            marginBottom: 'var(--space-4)',
          }}
        >
          <div>
            <h2 className="section-title" style={{ fontSize: '1.35rem' }}>
              Направления подготовки
            </h2>
            <p className="text-muted" style={{ margin: '0.25rem 0 0', fontSize: '0.9rem' }}>
              Переходите в каталог с готовым фильтром по интересующей специализации.
            </p>
          </div>
          <span className="badge badge-success">
            <CheckCircle2 size={14} />
            100% практические модули
          </span>
        </div>

        <div className="category-bento-grid">
          {categoryStats.map((item) => (
            <Link
              key={item.category}
              to={`/catalog?category=${encodeURIComponent(item.category)}`}
              className="category-tile"
            >
              <div className="category-tile-top">
                <span className="kpi-icon" aria-hidden="true">
                  <ClipboardCheck size={15} />
                </span>
                <ArrowUpRight size={16} className="category-tile-arrow" aria-hidden="true" />
              </div>
              <div className="category-tile-title">{item.category}</div>
              <div className="text-muted tabular" style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                {item.count} {item.count === 1 ? 'курс' : 'курса'}
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
