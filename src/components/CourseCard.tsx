import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, BookOpen, CheckCircle2, Clock, Star, Users } from 'lucide-react';
import { useLms } from '../context/LmsContext';
import type { Course } from '../types/lms';
import { CourseArtwork } from './CourseArtwork';
import { ProgressBar } from './ProgressBar';

interface CourseCardProps {
  course: Course;
}

export function CourseCard({ course }: CourseCardProps) {
  const { getCourseProgress, isCourseFavorite, toggleFavoriteCourse } = useLms();
  const progress = getCourseProgress(course);
  const favorite = isCourseFavorite(course.id);

  return (
    <article className="card card-hover course-card">
      <div style={{ position: 'relative' }}>
        <CourseArtwork category={course.category} accentHue={course.accentHue} courseId={course.id} />
        <span className="course-artwork-badge">{course.category}</span>
        <button
          type="button"
          className={`favorite-btn ${favorite ? 'active' : ''}`}
          onClick={() => toggleFavoriteCourse(course.id, course.title)}
          aria-pressed={favorite}
          aria-label={favorite ? `Убрать курс «${course.title}» из избранного` : `Добавить курс «${course.title}» в избранное`}
          title={favorite ? 'В избранном' : 'В избранное'}
        >
          <Bookmark size={16} fill={favorite ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="course-card-banner">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span className="badge badge-neutral">{course.level}</span>
          {progress.isCompleted ? (
            <span className="badge badge-success">
              <CheckCircle2 size={13} />
              Пройден
            </span>
          ) : (
            <span className="text-muted tabular" style={{ fontSize: '0.78rem', fontWeight: 700 }}>
              {course.durationHours} ч · {course.lessons.length} урока
            </span>
          )}
        </div>
        <h3 className="card-title">
          <Link to={`/course/${course.id}`}>{course.title}</Link>
        </h3>
      </div>

      <div className="course-card-body">
        <p className="text-secondary" style={{ margin: 0, fontSize: '0.92rem' }}>
          {course.subtitle}
        </p>

        <div className="course-meta-row">
          <span className="course-meta-item tabular">
            <BookOpen size={15} />
            {course.lessons.length} урока
          </span>
          <span className="course-meta-item tabular">
            <Clock size={15} />
            {course.durationHours} ч
          </span>
          <span className="course-meta-item tabular">
            <Star size={15} style={{ color: 'var(--warm-accent)' }} />
            {course.rating}
          </span>
          <span className="course-meta-item tabular">
            <Users size={15} />
            {course.studentsCount.toLocaleString('ru-RU')}
          </span>
        </div>

        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '0.9rem', paddingTop: '0.4rem' }}>
          <ProgressBar
            percent={progress.percent}
            label={`Уроков: ${progress.completedCount} из ${progress.totalCount}`}
          />

          <div style={{ display: 'flex', gap: '0.55rem' }}>
            <Link
              to={`/course/${course.id}`}
              className="btn btn-secondary btn-sm"
              style={{ flex: 1 }}
            >
              О курсе
            </Link>
            <Link
              to={`/course/${course.id}/lesson/${progress.nextLessonId}`}
              className="btn btn-primary btn-sm btn-arrow-slide"
              style={{ flex: 1 }}
            >
              {progress.percent > 0 && !progress.isCompleted ? 'Продолжить' : progress.isCompleted ? 'Повторить' : 'Начать'}
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
