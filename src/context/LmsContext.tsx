import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { COURSES, PASSING_SCORE_PERCENT } from '../data/courses';
import type { Course, CourseReview, LessonBookmark, LmsState, QuizAttempt, ToastItem } from '../types/lms';

const STORAGE_KEY = 'potok-lms-state-v1';
const THEME_KEY = 'potok-lms-theme';

const DEFAULT_STATE: LmsState = {
  studentName: 'Есенов Есен',
  studentEmail: 'esenov.esen@ast-college.edu',
  completedLessonIds: [],
  quizAttempts: {},
  lessonNotes: {},
  lessonBookmarks: {},
  favoriteCourseIds: [],
  focusSessionsCount: 0,
  customReviews: {},
  lastVisited: null,
};

function loadInitialState(): LmsState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<LmsState>;
    return {
      studentName: typeof parsed.studentName === 'string' && parsed.studentName.trim() ? parsed.studentName : DEFAULT_STATE.studentName,
      studentEmail: typeof parsed.studentEmail === 'string' && parsed.studentEmail.trim() ? parsed.studentEmail : DEFAULT_STATE.studentEmail,
      completedLessonIds: Array.isArray(parsed.completedLessonIds) ? parsed.completedLessonIds : [],
      quizAttempts: parsed.quizAttempts && typeof parsed.quizAttempts === 'object' ? parsed.quizAttempts : {},
      lessonNotes: parsed.lessonNotes && typeof parsed.lessonNotes === 'object' ? parsed.lessonNotes : {},
      lessonBookmarks: parsed.lessonBookmarks && typeof parsed.lessonBookmarks === 'object' ? parsed.lessonBookmarks : {},
      favoriteCourseIds: Array.isArray(parsed.favoriteCourseIds) ? parsed.favoriteCourseIds : [],
      focusSessionsCount: typeof parsed.focusSessionsCount === 'number' && parsed.focusSessionsCount >= 0 ? parsed.focusSessionsCount : 0,
      customReviews: parsed.customReviews && typeof parsed.customReviews === 'object' ? parsed.customReviews : {},
      lastVisited: parsed.lastVisited ?? null,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function loadInitialTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export interface CourseProgressInfo {
  completedCount: number;
  totalCount: number;
  percent: number;
  isCompleted: boolean;
  nextLessonId: string;
}

interface SubmitQuizResult {
  attempt: QuizAttempt;
  unlockedNextLessonId: string | null;
  unlockedNextLessonTitle: string | null;
  courseJustCompleted: boolean;
  newCoursePercent: number;
  newOverallPercent: number;
}

interface LmsContextValue {
  state: LmsState;
  theme: 'light' | 'dark';
  toasts: ToastItem[];
  toggleTheme: () => void;
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  isLessonCompleted: (lessonId: string) => boolean;
  isLessonUnlocked: (course: Course, lessonId: string) => boolean;
  getCourseProgress: (course: Course) => CourseProgressInfo;
  overallProgress: {
    completedLessons: number;
    totalLessons: number;
    percent: number;
    completedCoursesCount: number;
    passedQuizzesCount: number;
  };
  submitQuiz: (course: Course, lessonId: string, selectedAnswers: Record<string, number>) => SubmitQuizResult;
  saveLessonNote: (lessonId: string, note: string) => void;
  addLessonBookmark: (lessonId: string, timeSec: number, label: string) => void;
  removeLessonBookmark: (lessonId: string, bookmarkId: string) => void;
  isCourseFavorite: (courseId: string) => boolean;
  toggleFavoriteCourse: (courseId: string, courseTitle?: string) => void;
  completeFocusSession: () => void;
  addReview: (courseId: string, review: Omit<CourseReview, 'id' | 'date'>) => void;
  getCourseReviews: (course: Course) => CourseReview[];
  updateStudentProfile: (name: string, email: string) => void;
  markLastVisited: (courseId: string, lessonId: string) => void;
  resetProgress: () => void;
}

const LmsContext = createContext<LmsContextValue | null>(null);

export function LmsProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<LmsState>(loadInitialState);
  const [theme, setTheme] = useState<'light' | 'dark'>(loadInitialTheme);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4200);
    },
    [],
  );

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const isLessonCompleted = useCallback(
    (lessonId: string) => state.completedLessonIds.includes(lessonId),
    [state.completedLessonIds],
  );

  const isLessonUnlocked = useCallback(
    (course: Course, lessonId: string) => {
      const idx = course.lessons.findIndex((lesson) => lesson.id === lessonId);
      if (idx <= 0) return true;
      const prevLesson = course.lessons[idx - 1];
      return state.completedLessonIds.includes(prevLesson.id);
    },
    [state.completedLessonIds],
  );

  const getCourseProgress = useCallback(
    (course: Course): CourseProgressInfo => {
      const totalCount = course.lessons.length;
      const completedCount = course.lessons.filter((l) =>
        state.completedLessonIds.includes(l.id),
      ).length;
      const percent = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
      const firstIncomplete = course.lessons.find((l) => !state.completedLessonIds.includes(l.id));
      const nextLessonId = firstIncomplete ? firstIncomplete.id : course.lessons[0]?.id ?? '';
      return {
        completedCount,
        totalCount,
        percent,
        isCompleted: totalCount > 0 && completedCount === totalCount,
        nextLessonId,
      };
    },
    [state.completedLessonIds],
  );

  const overallProgress = useMemo(() => {
    const totalLessons = COURSES.reduce((acc, course) => acc + course.lessons.length, 0);
    const completedLessons = state.completedLessonIds.length;
    const percent = totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100);
    const completedCoursesCount = COURSES.filter(
      (course) =>
        course.lessons.length > 0 &&
        course.lessons.every((lesson) => state.completedLessonIds.includes(lesson.id)),
    ).length;
    const passedQuizzesCount = Object.values(state.quizAttempts).filter((a) => a.passed).length;
    return {
      completedLessons,
      totalLessons,
      percent,
      completedCoursesCount,
      passedQuizzesCount,
    };
  }, [state.completedLessonIds, state.quizAttempts]);

  const submitQuiz = useCallback(
    (course: Course, lessonId: string, selectedAnswers: Record<string, number>): SubmitQuizResult => {
      const lessonIdx = course.lessons.findIndex((l) => l.id === lessonId);
      const lesson = course.lessons[lessonIdx];
      const totalCount = lesson.quiz.length;
      const correctCount = lesson.quiz.filter(
        (q) => selectedAnswers[q.id] === q.correctIndex,
      ).length;
      const scorePercent = totalCount === 0 ? 100 : Math.round((correctCount / totalCount) * 100);
      const passed = scorePercent >= PASSING_SCORE_PERCENT;

      const attempt: QuizAttempt = {
        lessonId,
        courseId: course.id,
        scorePercent,
        correctCount,
        totalCount,
        passed,
        completedAt: new Date().toLocaleString('ru-RU', {
          day: '2-digit',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      const alreadyCompleted = state.completedLessonIds.includes(lessonId);
      const nextCompletedIds =
        passed && !alreadyCompleted
          ? [...state.completedLessonIds, lessonId]
          : state.completedLessonIds;

      const nextLesson = passed && lessonIdx >= 0 ? course.lessons[lessonIdx + 1] ?? null : null;
      const wasCourseCompleted = course.lessons.every((l) =>
        state.completedLessonIds.includes(l.id),
      );
      const nowCourseCompleted = course.lessons.every((l) => nextCompletedIds.includes(l.id));
      const courseDoneCount = course.lessons.filter((l) => nextCompletedIds.includes(l.id)).length;
      const newCoursePercent = Math.round((courseDoneCount / course.lessons.length) * 100);
      const totalAllLessons = COURSES.reduce((acc, c) => acc + c.lessons.length, 0);
      const newOverallPercent = Math.round((nextCompletedIds.length / totalAllLessons) * 100);

      setState((prev) => {
        const prevBest = prev.quizAttempts[lessonId];
        const shouldReplaceAttempt =
          !prevBest || scorePercent >= prevBest.scorePercent || (passed && !prevBest.passed);
        return {
          ...prev,
          completedLessonIds:
            passed && !prev.completedLessonIds.includes(lessonId)
              ? [...prev.completedLessonIds, lessonId]
              : prev.completedLessonIds,
          quizAttempts: {
            ...prev.quizAttempts,
            [lessonId]: shouldReplaceAttempt ? attempt : prevBest,
          },
          lastVisited: { courseId: course.id, lessonId: nextLesson ? nextLesson.id : lessonId },
        };
      });

      if (passed) {
        if (!wasCourseCompleted && nowCourseCompleted) {
          pushToast({
            variant: 'success',
            title: 'Курс завершён на 100%!',
            description: `Сертификат по курсу «${course.title}» уже доступен в личном кабинете.`,
          });
        } else if (nextLesson) {
          pushToast({
            variant: 'success',
            title: `Тест сдан (${scorePercent}%) — открыт следующий урок!`,
            description: `Доступен урок ${nextLesson.order}: «${nextLesson.title}». Прогресс курса: ${newCoursePercent}%.`,
          });
        } else {
          pushToast({
            variant: 'success',
            title: `Тест сдан (${scorePercent}%)`,
            description: `Прогресс обновлён: ${newOverallPercent}% по платформе.`,
          });
        }
      } else {
        pushToast({
          variant: 'warning',
          title: `Результат: ${scorePercent}% — нужно минимум ${PASSING_SCORE_PERCENT}%`,
          description: 'Изучите разбор ответов ниже и попробуйте снова.',
        });
      }

      return {
        attempt,
        unlockedNextLessonId: nextLesson ? nextLesson.id : null,
        unlockedNextLessonTitle: nextLesson ? nextLesson.title : null,
        courseJustCompleted: !wasCourseCompleted && nowCourseCompleted,
        newCoursePercent,
        newOverallPercent,
      };
    },
    [pushToast, state.completedLessonIds],
  );

  const saveLessonNote = useCallback((lessonId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      lessonNotes: {
        ...prev.lessonNotes,
        [lessonId]: note,
      },
    }));
  }, []);

  const addLessonBookmark = useCallback(
    (lessonId: string, timeSec: number, label: string) => {
      const bm: LessonBookmark = {
        id: `bm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timeSec: Math.max(0, Math.floor(timeSec)),
        label: label.trim() || 'Важный момент',
      };
      setState((prev) => ({
        ...prev,
        lessonBookmarks: {
          ...prev.lessonBookmarks,
          [lessonId]: [...(prev.lessonBookmarks[lessonId] ?? []), bm].sort(
            (a, b) => a.timeSec - b.timeSec,
          ),
        },
      }));
      pushToast({
        variant: 'info',
        title: 'Таймкод-закладка сохранена',
        description: 'Нажмите на таймкод в заметках, чтобы вернуться к этому моменту.',
      });
    },
    [pushToast],
  );

  const removeLessonBookmark = useCallback((lessonId: string, bookmarkId: string) => {
    setState((prev) => ({
      ...prev,
      lessonBookmarks: {
        ...prev.lessonBookmarks,
        [lessonId]: (prev.lessonBookmarks[lessonId] ?? []).filter((b) => b.id !== bookmarkId),
      },
    }));
  }, []);

  const isCourseFavorite = useCallback(
    (courseId: string) => state.favoriteCourseIds.includes(courseId),
    [state.favoriteCourseIds],
  );

  const toggleFavoriteCourse = useCallback(
    (courseId: string, courseTitle?: string) => {
      const exists = state.favoriteCourseIds.includes(courseId);
      setState((prev) => ({
        ...prev,
        favoriteCourseIds: prev.favoriteCourseIds.includes(courseId)
          ? prev.favoriteCourseIds.filter((id) => id !== courseId)
          : [...prev.favoriteCourseIds, courseId],
      }));
      pushToast({
        variant: 'info',
        title: exists ? 'Убрано из избранного' : 'Добавлено в избранное',
        description: courseTitle ? `Курс «${courseTitle}»` : undefined,
      });
    },
    [pushToast, state.favoriteCourseIds],
  );

  const completeFocusSession = useCallback(() => {
    setState((prev) => ({
      ...prev,
      focusSessionsCount: prev.focusSessionsCount + 1,
    }));
    pushToast({
      variant: 'success',
      title: 'Фокус-сессия Pomodoro завершена!',
      description: 'Отличная концентрация. Сделайте короткий 5-минутный перерыв.',
    });
  }, [pushToast]);

  const addReview = useCallback(
    (courseId: string, review: Omit<CourseReview, 'id' | 'date'>) => {
      const newReview: CourseReview = {
        ...review,
        id: `custom-${Date.now()}`,
        date: new Date().toLocaleDateString('ru-RU', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }),
      };
      setState((prev) => ({
        ...prev,
        customReviews: {
          ...prev.customReviews,
          [courseId]: [newReview, ...(prev.customReviews[courseId] ?? [])],
        },
      }));
      pushToast({
        variant: 'success',
        title: 'Отзыв опубликован',
        description: 'Спасибо за обратную связь по курсу.',
      });
    },
    [pushToast],
  );

  const getCourseReviews = useCallback(
    (course: Course) => [
      ...(state.customReviews[course.id] ?? []),
      ...course.initialReviews,
    ],
    [state.customReviews],
  );

  const updateStudentProfile = useCallback(
    (name: string, email: string) => {
      setState((prev) => ({
        ...prev,
        studentName: name.trim() || DEFAULT_STATE.studentName,
        studentEmail: email.trim() || DEFAULT_STATE.studentEmail,
      }));
      pushToast({
        variant: 'info',
        title: 'Профиль обновлён',
        description: 'Новое имя сразу отображается на всех сертификатах.',
      });
    },
    [pushToast],
  );

  const markLastVisited = useCallback((courseId: string, lessonId: string) => {
    setState((prev) => {
      if (prev.lastVisited?.courseId === courseId && prev.lastVisited?.lessonId === lessonId) {
        return prev;
      }
      return { ...prev, lastVisited: { courseId, lessonId } };
    });
  }, []);

  const resetProgress = useCallback(() => {
    setState((prev) => ({
      ...DEFAULT_STATE,
      studentName: prev.studentName,
      studentEmail: prev.studentEmail,
    }));
    pushToast({
      variant: 'info',
      title: 'Прогресс сброшен',
      description: 'Можно заново пройти уроки и тесты с чистого листа.',
    });
  }, [pushToast]);

  const value = useMemo<LmsContextValue>(
    () => ({
      state,
      theme,
      toasts,
      toggleTheme,
      dismissToast,
      pushToast,
      isLessonCompleted,
      isLessonUnlocked,
      getCourseProgress,
      overallProgress,
      submitQuiz,
      saveLessonNote,
      addLessonBookmark,
      removeLessonBookmark,
      isCourseFavorite,
      toggleFavoriteCourse,
      completeFocusSession,
      addReview,
      getCourseReviews,
      updateStudentProfile,
      markLastVisited,
      resetProgress,
    }),
    [
      state,
      theme,
      toasts,
      toggleTheme,
      dismissToast,
      pushToast,
      isLessonCompleted,
      isLessonUnlocked,
      getCourseProgress,
      overallProgress,
      submitQuiz,
      saveLessonNote,
      addLessonBookmark,
      removeLessonBookmark,
      isCourseFavorite,
      toggleFavoriteCourse,
      completeFocusSession,
      addReview,
      getCourseReviews,
      updateStudentProfile,
      markLastVisited,
      resetProgress,
    ],
  );

  return <LmsContext.Provider value={value}>{children}</LmsContext.Provider>;
}

export function useLms(): LmsContextValue {
  const ctx = useContext(LmsContext);
  if (!ctx) {
    throw new Error('useLms must be used inside LmsProvider');
  }
  return ctx;
}
