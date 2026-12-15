import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { CourseCard } from '../components/CourseCard';
import { useLms } from '../context/LmsContext';
import { ALL_CATEGORIES, ALL_LEVELS, COURSES } from '../data/courses';

type StatusFilter = 'all' | 'in-progress' | 'completed' | 'not-started' | 'favorites';
type SortKey = 'popular' | 'rating' | 'duration' | 'progress';

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { getCourseProgress, isCourseFavorite, state } = useLms();

  const initialCategory = searchParams.get('category') || 'Все';
  const validInitialCategory = (ALL_CATEGORIES as readonly string[]).includes(initialCategory)
    ? initialCategory
    : 'Все';

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>(validInitialCategory);
  const [level, setLevel] = useState<string>('Все уровни');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortBy, setSortBy] = useState<SortKey>('popular');

  const handleCategoryChange = (nextCategory: string) => {
    setCategory(nextCategory);
    if (nextCategory === 'Все') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', nextCategory);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const resetFilters = () => {
    setQuery('');
    setCategory('Все');
    setLevel('Все уровни');
    setStatusFilter('all');
    setSortBy('popular');
    setSearchParams({}, { replace: true });
  };

  const filteredCourses = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const list = COURSES.filter((course) => {
      if (category !== 'Все' && course.category !== category) return false;
      if (level !== 'Все уровни' && course.level !== level) return false;

      const prog = getCourseProgress(course);
      if (statusFilter === 'completed' && !prog.isCompleted) return false;
      if (statusFilter === 'in-progress' && (prog.percent === 0 || prog.isCompleted)) return false;
      if (statusFilter === 'not-started' && prog.percent > 0) return false;
      if (statusFilter === 'favorites' && !isCourseFavorite(course.id)) return false;

      if (normalizedQuery) {
        const haystack = [
          course.title,
          course.subtitle,
          course.category,
          course.instructor.name,
          ...course.tags,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(normalizedQuery)) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'duration') return a.durationHours - b.durationHours;
      if (sortBy === 'progress') return getCourseProgress(b).percent - getCourseProgress(a).percent;
      return b.studentsCount - a.studentsCount;
    });
  }, [category, getCourseProgress, isCourseFavorite, level, query, sortBy, statusFilter]);

  const hasActiveFilters =
    query.trim() !== '' ||
    category !== 'Все' ||
    level !== 'Все уровни' ||
    statusFilter !== 'all';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <div>
        <h1 className="page-title">Каталог курсов</h1>
        <p className="text-secondary" style={{ margin: '0.45rem 0 0', maxInlineSize: '62ch' }}>
          Фильтруйте программы по направлению, уровню сложности и статусу прохождения. Прогресс
          сохраняется автоматически.
        </p>
      </div>

      {/* Filter Bar */}
      <section className="card filter-bar" aria-label="Фильтры каталога">
        <div className="chip-row" role="group" aria-label="Категории курсов">
          {ALL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`chip ${category === cat ? 'active' : ''}`}
              onClick={() => handleCategoryChange(cat)}
              aria-pressed={category === cat}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="filter-controls">
          <div className="input-wrap">
            <Search size={17} className="input-icon" />
            <input
              id="catalog-search"
              name="query"
              type="search"
              className="field-input has-icon"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по курсу, тегу или автору..."
              aria-label="Поиск по каталогу курсов"
            />
          </div>

          <select
            id="catalog-level"
            name="level"
            className="field-select"
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            aria-label="Уровень сложности"
          >
            {ALL_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>

          <select
            id="catalog-status"
            name="status"
            className="field-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            aria-label="Статус прохождения"
          >
            <option value="all">Все статусы</option>
            <option value="favorites">Избранное ({state.favoriteCourseIds.length})</option>
            <option value="in-progress">В процессе</option>
            <option value="completed">Завершённые</option>
            <option value="not-started">Ещё не начатые</option>
          </select>

          <select
            id="catalog-sort"
            name="sort"
            className="field-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            aria-label="Сортировка"
          >
            <option value="popular">Сначала популярные</option>
            <option value="rating">По рейтингу</option>
            <option value="duration">Сначала короткие</option>
            <option value="progress">По моему прогрессу</option>
          </select>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            fontSize: '0.88rem',
          }}
        >
          <span className="text-muted" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <SlidersHorizontal size={15} />
            Найдено курсов: <strong className="tabular" style={{ color: 'var(--text-primary)' }}>{filteredCourses.length}</strong> из {COURSES.length}
          </span>

          {hasActiveFilters && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
              <RotateCcw size={14} />
              Сбросить фильтры
            </button>
          )}
        </div>
      </section>

      {/* Course Grid or Empty State */}
      {filteredCourses.length > 0 ? (
        <section className="grid-3 stagger-grid" aria-label="Список курсов">
          {filteredCourses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </section>
      ) : (
        <section
          className="card"
          style={{
            padding: 'clamp(2rem, 5vw, 3.5rem)',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.85rem',
          }}
        >
          <h2 className="card-title">По заданным фильтрам курсов не найдено</h2>
          <p className="text-muted" style={{ margin: 0, maxInlineSize: '46ch' }}>
            Попробуйте убрать часть фильтров или очистить поисковый запрос, чтобы увидеть всю
            витрину программ.
          </p>
          <button type="button" className="btn btn-primary" onClick={resetFilters}>
            <RotateCcw size={16} />
            Показать все курсы
          </button>
        </section>
      )}
    </div>
  );
}
