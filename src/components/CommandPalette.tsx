import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  ClipboardCheck,
  Compass,
  Home,
  Lock,
  LogIn,
  Moon,
  PlayCircle,
  Search,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useLms } from '../context/LmsContext';
import { COURSES } from '../data/courses';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

interface PaletteItem {
  id: string;
  label: string;
  sublabel: string;
  kind: 'action' | 'course' | 'lesson' | 'quiz';
  locked?: boolean;
  run: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { theme, toggleTheme, isLessonUnlocked } = useLms();

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      setQuery('');
      setActiveIndex(0);
      dialog.showModal();
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const go = (path: string) => {
      onClose();
      navigate(path);
    };

    const list: PaletteItem[] = [
      {
        id: 'nav-home',
        label: 'Главная витрина',
        sublabel: 'Навигация · Обзор и сводка прогресса',
        kind: 'action',
        run: () => go('/'),
      },
      {
        id: 'nav-catalog',
        label: 'Каталог курсов',
        sublabel: 'Навигация · Фильтры по направлениям и уровню',
        kind: 'action',
        run: () => go('/catalog'),
      },
      {
        id: 'nav-profile',
        label: 'Личный кабинет и сертификаты',
        sublabel: 'Навигация · Прогресс, достижения, экспорт SVG',
        kind: 'action',
        run: () => go('/profile'),
      },
      {
        id: 'nav-auth',
        label: 'Регистрация и вход в аккаунт',
        sublabel: 'Аккаунт · Создать профиль студента или войти',
        kind: 'action',
        run: () => go('/auth'),
      },
      {
        id: 'act-theme',
        label: theme === 'light' ? 'Переключить на тёмную тему' : 'Переключить на светлую тему',
        sublabel: 'Оформление · Мгновенная смена OKLCH-палитры',
        kind: 'action',
        run: () => {
          toggleTheme();
          onClose();
        },
      },
    ];

    for (const course of COURSES) {
      list.push({
        id: `course-${course.id}`,
        label: course.title,
        sublabel: `Курс · ${course.category} · ${course.level} · ${course.lessons.length} урока`,
        kind: 'course',
        run: () => go(`/course/${course.id}`),
      });

      for (const lesson of course.lessons) {
        const unlocked = isLessonUnlocked(course, lesson.id);
        list.push({
          id: `lesson-${lesson.id}`,
          label: `Урок ${lesson.order}. ${lesson.title}`,
          sublabel: `${course.title} · Плеер и конспект`,
          kind: 'lesson',
          locked: !unlocked,
          run: () => go(`/course/${course.id}/lesson/${lesson.id}`),
        });
        list.push({
          id: `quiz-${lesson.id}`,
          label: `Тест · Урок ${lesson.order}: ${lesson.title}`,
          sublabel: `${course.title} · Интерактивная проверка знаний`,
          kind: 'quiz',
          locked: !unlocked,
          run: () => go(`/course/${course.id}/lesson/${lesson.id}/quiz`),
        });
      }
    }

    return list;
  }, [navigate, onClose, theme, toggleTheme, isLessonUnlocked]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 10);
    return items
      .filter((item) => `${item.label} ${item.sublabel}`.toLowerCase().includes(q))
      .slice(0, 12);
  }, [items, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    const activeEl = listRef.current?.querySelector<HTMLElement>('.cmd-item.active');
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      filtered[activeIndex].run();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="cmd-dialog"
      aria-label="Быстрый поиск и команды"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="cmd-header">
        <Search size={18} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
        <input
          ref={inputRef}
          id="cmd-palette-search"
          name="commandSearch"
          type="text"
          className="cmd-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Найти курс, урок, тест или сменить тему..."
          aria-label="Поиск по платформе"
          autoComplete="off"
        />
        {query && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ minHeight: 28, padding: '0 0.5rem', fontSize: '0.75rem' }}
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
          >
            Очистить
          </button>
        )}
        <button
          type="button"
          className="icon-btn"
          style={{ width: 32, height: 32 }}
          onClick={onClose}
          aria-label="Закрыть быстрый поиск"
        >
          <X size={16} />
        </button>
      </div>

      <div ref={listRef} className="cmd-list" role="listbox" aria-label="Результаты поиска">
        {filtered.length > 0 ? (
          filtered.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="option"
              aria-selected={idx === activeIndex}
              className={`cmd-item ${idx === activeIndex ? 'active' : ''}`}
              onMouseEnter={() => setActiveIndex(idx)}
              onClick={item.run}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', minWidth: 0 }}>
                <span style={{ color: item.locked ? 'var(--text-muted)' : 'var(--accent-primary)', flexShrink: 0 }}>
                  {item.id === 'nav-home' && <Home size={16} />}
                  {item.id === 'nav-catalog' && <Compass size={16} />}
                  {item.id === 'nav-profile' && <User size={16} />}
                  {item.id === 'nav-auth' && <LogIn size={16} />}
                  {item.id === 'act-theme' && (theme === 'light' ? <Moon size={16} /> : <Sun size={16} />)}
                  {item.kind === 'course' && <BookOpen size={16} />}
                  {item.kind === 'lesson' && (item.locked ? <Lock size={15} /> : <PlayCircle size={16} />)}
                  {item.kind === 'quiz' && (item.locked ? <Lock size={15} /> : <ClipboardCheck size={16} />)}
                </span>
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: '0.9rem',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {item.label}
                  </div>
                  <div
                    className="text-muted"
                    style={{
                      fontSize: '0.78rem',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {item.sublabel}
                  </div>
                </div>
              </div>

              {item.locked && <span className="badge badge-neutral">Закрыт</span>}
            </button>
          ))
        ) : (
          <div style={{ padding: '2rem 1rem', textAlign: 'center' }} className="text-muted">
            Ничего не найдено по запросу «{query}»
          </div>
        )}
      </div>

      <div className="cmd-footer">
        <span>↑↓ навигация · Enter открыть · Esc закрыть</span>
        <span className="tabular">{filtered.length} результатов</span>
      </div>
    </dialog>
  );
}
