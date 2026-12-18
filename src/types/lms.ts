export type CourseLevel = 'Начальный' | 'Средний' | 'Продвинутый';

export type CourseCategory =
  | 'Frontend'
  | 'Backend'
  | 'Дизайн'
  | 'Базы данных'
  | 'DevOps'
  | 'AI & ML'
  | 'Безопасность';

export interface VideoChapter {
  timeSec: number;
  label: string;
  slideTitle: string;
  slidePoints: string[];
  codePreview?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Lesson {
  id: string;
  order: number;
  moduleTitle: string;
  title: string;
  durationMin: number;
  videoDurationSec: number;
  summaryIntro: string;
  keyTakeaways: string[];
  codeExample?: {
    language: string;
    caption: string;
    code: string;
  };
  chapters: VideoChapter[];
  quiz: QuizQuestion[];
}

export interface CourseReview {
  id: string;
  author: string;
  role: string;
  rating: number;
  date: string;
  comment: string;
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: CourseCategory;
  level: CourseLevel;
  accentHue: string;
  durationHours: number;
  studentsCount: number;
  rating: number;
  instructor: {
    name: string;
    role: string;
    experience: string;
  };
  tags: string[];
  outcomes: string[];
  lessons: Lesson[];
  initialReviews: CourseReview[];
}

export interface QuizAttempt {
  lessonId: string;
  courseId: string;
  scorePercent: number;
  correctCount: number;
  totalCount: number;
  passed: boolean;
  completedAt: string;
}

export interface LessonBookmark {
  id: string;
  timeSec: number;
  label: string;
}

export interface RegisteredUser {
  id: string;
  name: string;
  email: string;
  group: string;
  passwordHash: string;
  createdAt: string;
}

export interface LmsState {
  studentName: string;
  studentEmail: string;
  studentGroup: string;
  currentUserId: string | null;
  registeredUsers: RegisteredUser[];
  completedLessonIds: string[];
  quizAttempts: Record<string, QuizAttempt>;
  lessonNotes: Record<string, string>;
  lessonBookmarks: Record<string, LessonBookmark[]>;
  favoriteCourseIds: string[];
  focusSessionsCount: number;
  customReviews: Record<string, CourseReview[]>;
  lastVisited: { courseId: string; lessonId: string } | null;
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning';
}
