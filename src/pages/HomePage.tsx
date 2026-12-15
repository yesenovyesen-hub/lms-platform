import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  PlayCircle,
  Sparkles,
} from 'lucide-react';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { CourseCard } from '../components/CourseCard';
import { ProgressBar } from '../components/ProgressBar';
import { useLms } from '../context/LmsContext';
import { COURSES, getCourseById } from '../data/courses';

export function HomePage() {
  const { state, overallProgress, getCourseProgress } = useLms();

  const lastCourse = state.lastVisited ? getCourseById(state.lastVisited.courseId) : COURSES[0];
  const lastCourseProgress = lastCourse ? getCourseProgress(lastCourse) : null;
  const featuredCourses = COURSES.slice(0, 3);

  const categoryStats = (['Frontend', 'Backend', 'Дизайн', 'Базы данных', 'DevOps'] as const).map(
    (category) => ({
      category,
      count: COURSES.filter((c) => c.category === category).length,
    }),
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-10)' }}>
      {/* Hero */}
      <section className="hero-panel">
        <div>
          <span className="hero-eyebrow">
            <Sparkles size={14} />
            Пошаговое обучение с проверкой знаний
          </span>
          <h1 className="page-title">
            Осваивайте IT-навыки через практику, тесты и{' '}
            <span className="hero-title-accent">живой прогресс</span>
          </h1>
          <p className="hero-lead">
            Каждый курс разбит на короткие уроки с видео-слайдами, конспектом и тестом.
            Сдайте тест от 70% — и система сразу откроет следующий урок, обновит ваш прогресс и
            выдаст именной сертификат.
          </p>
          <div className="hero-actions">
            <Link to="/catalog" className="btn btn-primary">
              <Compass size={18} />
              Открыть каталог курсов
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
        </div>

        <aside className="hero-preview-card" aria-label="Как работает обучение">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <strong style={{ fontSize: '0.95rem' }}>Механика платформы</strong>
            <span className="badge badge-accent tabular">{overallProgress.percent}% освоено</span>
          </div>

          <div className="flow-step">
            <div className="flow-step-icon">
              <PlayCircle size={18} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>1. Плеер урока и конспект</div>
              <div className="text-muted" style={{ fontSize: '0.82rem' }}>
                Главы с таймкодами, примеры кода и ваши личные заметки.
              </div>
            </div>
          </div>

          <div className="flow-step">
            <div className="flow-step-icon">
              <ClipboardCheck size={18} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>2. Интерактивный тест</div>
              <div className="text-muted" style={{ fontSize: '0.82rem' }}>
                Успешная сдача (≥ 70%) автоматически разблокирует следующий урок.
              </div>
            </div>
          </div>

          <div className="flow-step">
            <div className="flow-step-icon">
              <Award size={18} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>3. Прогресс и сертификат</div>
              <div className="text-muted" style={{ fontSize: '0.82rem' }}>
                Профиль обновляется мгновенно, а после 100% курса открывается сертификат.
              </div>
            </div>
          </div>
        </aside>
      </section>

      {/* Live student summary strip */}
      <section aria-label="Ваша сводка" className="grid-4 stagger-grid">
        <div className="card" style={{ padding: '1.15rem 1.25rem' }}>
          <div className="text-muted" style={{ fontSize: '0.82rem', fontWeight: 600 }}>
            Общий прогресс
          </div>
          <div
            className="tabular"
            style={{ fontSize: '1.65rem', fontWeight: 800, marginBlock: '0.2rem 0.55rem' }}
          >
            <AnimatedNumber value={overallProgress.percent} suffix="%" />
          </div>
          <ProgressBar percent={overallProgress.percent} showValue={false} />
        </div>

        <div className="card" style={{ padding: '1.15rem 1.25rem' }}>
          <div className="text-muted" style={{ fontSize: '0.82rem', fontWeight: 600 }}>
            Пройдено уроков
          </div>
          <div className="tabular" style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: '0.2rem' }}>
            <AnimatedNumber value={overallProgress.completedLessons} />{' '}
            <span className="text-muted" style={{ fontSize: '1rem', fontWeight: 600 }}>
              / {overallProgress.totalLessons}
            </span>
          </div>
          <div className="text-muted" style={{ fontSize: '0.8rem', marginTop: '0.35rem' }}>
            Открывайте уроки тестами
          </div>
        </div>

        <div className="card" style={{ padding: '1.15rem 1.25rem' }}>
          <div className="text-muted" style={{ fontSize: '0.82rem', fontWeight: 600 }}>
            Сдано тестов
          </div>
          <div className="tabular" style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: '0.2rem' }}>
            <AnimatedNumber value={overallProgress.passedQuizzesCount} />
          </div>
          <div className="text-muted" style={{ fontSize: '0.8rem', marginTop: '0.35rem' }}>
            Проходной порог — 70%
          </div>
        </div>

        <div className="card" style={{ padding: '1.15rem 1.25rem' }}>
          <div className="text-muted" style={{ fontSize: '0.82rem', fontWeight: 600 }}>
            Сертификаты
          </div>
          <div className="tabular" style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: '0.2rem' }}>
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
              marginTop: '0.35rem',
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

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
          {categoryStats.map((item) => (
            <Link
              key={item.category}
              to={`/catalog?category=${encodeURIComponent(item.category)}`}
              className="btn btn-secondary btn-sm"
            >
              <BookOpen size={15} style={{ color: 'var(--accent-primary)' }} />
              {item.category}
              <span className="badge badge-neutral tabular" style={{ marginLeft: '0.25rem' }}>
                {item.count}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
