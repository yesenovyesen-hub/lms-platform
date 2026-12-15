import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, Clock, Star, Users } from 'lucide-react';
import { useLms } from '../context/LmsContext';
import type { Course } from '../types/lms';
import { ProgressBar } from './ProgressBar';

interface CourseCardProps {
  course: Course;
}

export function CourseCard({ course }: CourseCardProps) {
  const { getCourseProgress } = useLms();
  const progress = getCourseProgress(course);

  return (
    <article className="card card-hover course-card">
      <div
        className="course-card-banner"
        style={{
          background: `linear-gradient(135deg, ${course.accentHue}18 0%, transparent 72%)`,
          borderTop: `3px solid ${course.accentHue}`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span className="badge badge-accent">{course.category}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span className="badge badge-neutral">{course.level}</span>
            {progress.isCompleted && (
              <span className="badge badge-success">
                <CheckCircle2 size={13} />
                Пройден
              </span>
            )}
          </div>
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
              className="btn btn-primary btn-sm"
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
