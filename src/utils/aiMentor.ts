import { COURSES, PASSING_SCORE_PERCENT, getCourseById, getLessonById } from '../data/courses';
import type { Course, Lesson, LmsState } from '../types/lms';

export interface AiActionLink {
  label: string;
  to: string;
}

export interface AiReply {
  text: string;
  code?: string;
  actions?: AiActionLink[];
}

export interface AiContextInfo {
  pathname: string;
  course?: Course;
  lesson?: Lesson;
  isQuizPage: boolean;
  state: LmsState;
  overallPercent: number;
  completedLessons: number;
  totalLessons: number;
  completedCoursesCount: number;
}

export function resolveRouteContext(pathname: string): {
  course?: Course;
  lesson?: Lesson;
  isQuizPage: boolean;
} {
  const match = pathname.match(/^\/course\/([^/]+)(?:\/lesson\/([^/]+)(\/quiz)?)?/);
  if (!match) return { isQuizPage: false };
  const course = getCourseById(match[1]);
  const lesson = course && match[2] ? getLessonById(course, match[2]) : undefined;
  return { course, lesson, isQuizPage: Boolean(match[3]) };
}

export function getSuggestedPrompts(ctx: AiContextInfo): string[] {
  if (ctx.lesson && ctx.isQuizPage) {
    return [
      'Дай подсказку к тесту без спойлера',
      'Сколько нужно процентов для зачёта?',
      'Разбери главную идею этого урока',
    ];
  }
  if (ctx.lesson && ctx.course) {
    return [
      'Объясни этот урок простыми словами',
      'Разбери пример кода из урока',
      'Дай подсказку к тесту урока',
      'Почему следующий урок закрыт?',
    ];
  }
  if (ctx.course) {
    return [
      `О чём курс «${ctx.course.title}»?`,
      'Как получить сертификат по курсу?',
      'Что изучить в первую очередь?',
    ];
  }
  return [
    'Что мне изучить следующим?',
    'Как получить именной сертификат?',
    'Почему следующий урок закрыт?',
    'Какие горячие клавиши есть на платформе?',
  ];
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-zа-яё0-9+#-]+/gi, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);
}

function findBestLessonMatch(query: string): { course: Course; lesson: Lesson; score: number } | null {
  const tokens = tokenize(query);
  if (tokens.length === 0) return null;

  let best: { course: Course; lesson: Lesson; score: number } | null = null;

  for (const course of COURSES) {
    const courseBlob = `${course.title} ${course.subtitle} ${course.category} ${course.tags.join(' ')}`.toLowerCase();
    for (const lesson of course.lessons) {
      const lessonBlob = `${lesson.title} ${lesson.moduleTitle} ${lesson.summaryIntro} ${lesson.keyTakeaways.join(' ')} ${lesson.codeExample?.code ?? ''}`.toLowerCase();
      let score = 0;
      for (const tok of tokens) {
        if (lesson.title.toLowerCase().includes(tok)) score += 5;
        if (courseBlob.includes(tok)) score += 3;
        if (lessonBlob.includes(tok)) score += 2;
      }
      if (score > 0 && (!best || score > best.score)) {
        best = { course, lesson, score };
      }
    }
  }

  return best && best.score >= 3 ? best : null;
}

export function generateAiMentorReply(rawQuery: string, ctx: AiContextInfo): AiReply {
  const q = rawQuery.trim().toLowerCase();

  if (!q) {
    return {
      text: 'Напишите вопрос по уроку, коду, тесту или работе платформы — я сразу подскажу.',
    };
  }

  // Greeting
  if (/^(привет|здравствуй|хай|hello|hi|салам|добрый)\b/.test(q)) {
    return {
      text: `Привет, ${ctx.state.studentName}! Я «Поток AI» — ваш автономный наставник и техподдержка. Сейчас у вас пройдено ${ctx.completedLessons} из ${ctx.totalLessons} уроков (${ctx.overallPercent}%). С чем помочь?`,
      actions: [
        { label: 'Каталог курсов', to: '/catalog' },
        { label: 'Мой профиль', to: '/profile' },
      ],
    };
  }

  // Thanks
  if (/(спасибо|благодар|круто|отлично|супер|понял|понятно)/.test(q) && q.length < 40) {
    return {
      text: 'Всегда рад помочь! Продолжайте в том же темпе — если понадобится разбор кода или подсказка перед тестом, я рядом.',
    };
  }

  // Support: Locked lessons
  if (/(закрыт|замок|заблок|не открыва|почему.*урок|доступ.*урок)/.test(q)) {
    const actions: AiActionLink[] = [];
    let extra = '';
    if (ctx.course) {
      const firstIncomplete = ctx.course.lessons.find(
        (l) => !ctx.state.completedLessonIds.includes(l.id),
      );
      if (firstIncomplete) {
        extra = `\n\nДля курса «${ctx.course.title}» сейчас открыт Урок ${firstIncomplete.order} («${firstIncomplete.title}»). Сдайте его тест на ≥ ${PASSING_SCORE_PERCENT}%, и следующий урок откроется мгновенно.`;
        actions.push({
          label: `К тесту урока ${firstIncomplete.order}`,
          to: `/course/${ctx.course.id}/lesson/${firstIncomplete.id}/quiz`,
        });
      }
    } else {
      actions.push({ label: 'Открыть каталог', to: '/catalog' });
    }
    return {
      text: `На платформе действует последовательная разблокировка: первый урок каждого курса открыт сразу, а каждый следующий открывается автоматически после сдачи теста предыдущего урока минимум на ${PASSING_SCORE_PERCENT}%.${extra}`,
      actions,
    };
  }

  // Support: Certificate
  if (/(сертификат|диплом|скачать.*svg|печать|pdf)/.test(q)) {
    const completed = ctx.completedCoursesCount;
    const actions: AiActionLink[] = [{ label: 'Открыть Личный кабинет', to: '/profile' }];
    if (ctx.course) {
      const left = ctx.course.lessons.filter(
        (l) => !ctx.state.completedLessonIds.includes(l.id),
      ).length;
      if (left === 0) {
        return {
          text: `Курс «${ctx.course.title}» уже завершён на 100%! Ваш именной сертификат на имя «${ctx.state.studentName}» уже ждёт в Личном кабинете — там можно скачать векторный SVG или распечатать в PDF.`,
          actions,
        };
      }
      return {
        text: `Чтобы открыть именной сертификат по курсу «${ctx.course.title}», осталось пройти ${left} ${left === 1 ? 'урок' : 'урока'} и сдать тесты (≥ ${PASSING_SCORE_PERCENT}%). ФИО на сертификате можно в любой момент изменить в Личном кабинете.`,
        actions,
      };
    }
    return {
      text:
        completed > 0
          ? `У вас уже открыто сертификатов: ${completed}. Все они находятся в Личном кабинете с возможностью скачать SVG и распечатать PDF. Завершите любой другой курс на 100%, чтобы пополнить коллекцию!`
          : `Именной сертификат открывается автоматически, как только вы пройдёте все 3 урока и сдадите тесты любого курса на ≥ ${PASSING_SCORE_PERCENT}%. После этого в Личном кабинете появится диплом с выгрузкой в SVG и PDF.`,
      actions,
    };
  }

  // Support: Hotkeys, notes, export, pomodoro, progress saving
  if (/(горяч|клавиш|шорткат|ctrl|поиск|заметк|экспорт|таймкод|помодор|pomodoro|сохраня|сброс)/.test(q)) {
    return {
      text: `Полезные функции платформы «Поток»:\n• Ctrl+K — мгновенный поиск по всем курсам, урокам, тестам и смена темы.\n• В плеере урока: Space — пауза/воспроизведение, ← / → — перемотка на ±15с.\n• Таймкод-закладки и экспорт конспекта (.md) доступны прямо в карточке конспекта и заметок.\n• Pomodoro-таймер (25/5 мин) встроен в сайдбар урока, а весь прогресс автоматически сохраняется в localStorage вашего браузера.`,
      actions: [
        { label: 'Открыть первый урок', to: `/course/${COURSES[0].id}/lesson/${COURSES[0].lessons[0].id}` },
        { label: 'В профиль', to: '/profile' },
      ],
    };
  }

  // Current lesson: Quiz hint without spoilers
  if (/(подсказк|помоги с тестом|как сдать|процент.*зач|сколько.*вопрос)/.test(q)) {
    if (ctx.lesson && ctx.course) {
      const bullets = ctx.lesson.keyTakeaways.map((t, i) => `${i + 1}. ${t}`).join('\n');
      return {
        text: `Подсказка к тесту урока «${ctx.lesson.title}» (без прямых спойлеров — для зачёта нужно ≥ ${PASSING_SCORE_PERCENT}%):\n\nОбратите особое внимание на 3 ключевых тезиса конспекта:\n${bullets}`,
        actions: ctx.isQuizPage
          ? [{ label: 'Вернуться к конспекту', to: `/course/${ctx.course.id}/lesson/${ctx.lesson.id}` }]
          : [{ label: 'Перейти к тесту', to: `/course/${ctx.course.id}/lesson/${ctx.lesson.id}/quiz` }],
      };
    }
    return {
      text: `В каждом тесте 3 вопроса строго по тезисам конспекта. Проходной порог — ${PASSING_SCORE_PERCENT}% (достаточно ответить верно на 3 из 3 или 2+ в расширенных модулях). Если ошиблись — после проверки сразу покажется разбор каждого вопроса и тест можно пересдать.`,
    };
  }

  // Current lesson: Explain code
  if (/(код|пример|синтаксис|разбери код|фрагмент)/.test(q) && ctx.lesson) {
    const code = ctx.lesson.codeExample?.code ?? ctx.lesson.chapters[0]?.codePreview;
    return {
      text: `Разбор практики урока «${ctx.lesson.title}»:\n${ctx.lesson.summaryIntro}\n\nГлавный принцип в примере (${ctx.lesson.codeExample?.caption ?? 'ключевой фрагмент'}): ${ctx.lesson.keyTakeaways[0]}`,
      code,
      actions: ctx.course
        ? [{ label: 'Закрепить в тесте', to: `/course/${ctx.course.id}/lesson/${ctx.lesson.id}/quiz` }]
        : undefined,
    };
  }

  // Current lesson: Explain simply
  if (/(объясни|простыми словами|суть|главн|о чём.*урок|тема урока)/.test(q) && ctx.lesson && ctx.course) {
    const points = ctx.lesson.keyTakeaways.map((t) => `• ${t}`).join('\n');
    return {
      text: `Краткий разбор урока «${ctx.lesson.title}»:\n${ctx.lesson.summaryIntro}\n\nЧто важно запомнить:\n${points}`,
      actions: [
        { label: 'Сдать тест по уроку', to: `/course/${ctx.course.id}/lesson/${ctx.lesson.id}/quiz` },
      ],
    };
  }

  // Next step recommendation
  if (/(что.*дальше|следующ|посоветуй|рекоменд|с чего начать|план|какой курс)/.test(q)) {
    const favIncomplete = COURSES.find(
      (c) =>
        ctx.state.favoriteCourseIds.includes(c.id) &&
        c.lessons.some((l) => !ctx.state.completedLessonIds.includes(l.id)),
    );
    const targetCourse =
      favIncomplete ??
      COURSES.find((c) => c.lessons.some((l) => !ctx.state.completedLessonIds.includes(l.id)));

    if (!targetCourse) {
      return {
        text: `Поздравляю! Вы прошли все ${ctx.totalLessons} уроков во всех ${COURSES.length} курсах платформы на 100%! Все сертификаты открыты в Личном кабинете.`,
        actions: [{ label: 'Смотреть сертификаты', to: '/profile' }],
      };
    }

    const nextLesson =
      targetCourse.lessons.find((l) => !ctx.state.completedLessonIds.includes(l.id)) ??
      targetCourse.lessons[0];

    return {
      text: `Рекомендую продолжить с курса «${targetCourse.title}» (${targetCourse.category}, ${targetCourse.level}) — ваш следующий шаг: Урок ${nextLesson.order} «${nextLesson.title}» (${nextLesson.durationMin} мин).`,
      actions: [
        { label: `Открыть урок ${nextLesson.order}`, to: `/course/${targetCourse.id}/lesson/${nextLesson.id}` },
        { label: 'Страница курса', to: `/course/${targetCourse.id}` },
      ],
    };
  }

  // About the AI itself
  if (/(какая модель|кто ты|gpt|gemini|claude|нейросет|как ты работаешь)/.test(q)) {
    return {
      text: 'Я «Поток AI» — встроенный автономный RAG-наставник платформы. Я индексирую все 6 курсов, 18 уроков, примеры кода, тесты и ваш текущий прогресс прямо в браузере, поэтому отвечаю мгновенно, без утечки данных и работаю даже без внешнего API-ключа.',
    };
  }

  // RAG search across all 6 courses & 18 lessons
  const match = findBestLessonMatch(rawQuery);
  if (match) {
    return {
      text: `Нашел точный материал в курсе «${match.course.title}» → Урок ${match.lesson.order} «${match.lesson.title}»:\n\n${match.lesson.summaryIntro}\n\nКлючевой тезис: ${match.lesson.keyTakeaways[0]}`,
      code: match.lesson.codeExample?.code,
      actions: [
        { label: `Открыть урок ${match.lesson.order}`, to: `/course/${match.course.id}/lesson/${match.lesson.id}` },
        { label: 'О курсе', to: `/course/${match.course.id}` },
      ],
    };
  }

  // Fallback with context
  if (ctx.course) {
    return {
      text: `Я специализируюсь на материалах платформы «Поток» и техподдержке. Сейчас вы в курсе «${ctx.course.title}». Попробуйте спросить про тему текущего урока, разбор кода, подсказку к тесту или как получить сертификат!`,
      actions: [{ label: 'Программа курса', to: `/course/${ctx.course.id}` }],
    };
  }

  return {
    text: `Не нашёл точного совпадения по запросу «${rawQuery.trim()}», но я отлично разбираюсь во всех 6 курсах платформы (React/TS, FastAPI, UI/UX, PostgreSQL, DevOps, Алгоритмы) и в правилах работы LMS. Попробуйте спросить про конкретную технологию или нажмите на подсказку ниже.`,
    actions: [{ label: 'Открыть каталог курсов', to: '/catalog' }],
  };
}
