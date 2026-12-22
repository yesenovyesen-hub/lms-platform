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
  begCount?: number;
}

export const BEG_ANSWER_REGEX =
  /(реши|решен|напиши.*код|напиши.*компонент|напиши.*функц|реализуй.*компонент|реализуй.*функц|реализуй.*задач|сделай.*задач|готовый.*код|готовое.*решени|готовый.*ответ|точный.*ответ|правильный.*ответ|какой.*вариант|какая.*буква|сделай.*за.*меня|просто.*скажи|просто.*дай|дай.*реш|скажи.*ответ|дай.*ответ|пожалуйста.*реши|быстро.*ответ|не.*умничай|хватит.*подсказок|solve.*for.*me|give.*me.*the.*answer|exact.*answer|just.*tell.*me|write.*full.*code|write.*component|write.*function|implement.*component|which.*option)/i;

const TASK_OR_CODE_PROMPT_REGEX =
  /(реализуй|создай.*компонент|напиши.*компонент|напиши.*функц|задач|компонент|AsyncState|CourseBadge|discriminated|union|implement|write.*function|write.*component|solve|type\s+\w+\s*<)/i;

function hasSolutionCodeLeak(text: string): boolean {
  if (/вот,?\s*задача\s*решена|вот\s*готовое\s*решение|теперь,?\s*давайте\s*реализуем\s*компонент/i.test(text)) {
    return true;
  }
  const blocks = text.match(/```[\s\S]*?```/g) || [];
  for (const b of blocks) {
    const body = b.replace(/^```[^\n]*\n?/, '').replace(/\n?```$/, '').trim();
    const lines = body.split('\n').filter((l) => l.trim().length > 0);
    if (lines.length >= 4) return true;
    if (/\b(function\s+\w+|return\s*<|export\s+(default\s+)?function|def\s+\w+\s*\()/i.test(body)) {
      return true;
    }
  }
  if (/\bfunction\s+[A-Z]\w*\s*\([\s\S]{10,}\breturn\b/i.test(text)) return true;
  if (/\bconst\s+[A-Z]\w*\s*=\s*\([^)]*\)\s*=>[\s\S]{15,}\breturn\b/i.test(text)) return true;
  if (/return\s*<\s*span[^>]*>/i.test(text)) return true;
  return false;
}

export function enforceHintOnlyReply(
  replyText: string,
  userMessage: string,
  begCount: number,
): string {
  const shouldGuard = begCount >= 1 || TASK_OR_CODE_PROMPT_REGEX.test(userMessage);
  if (!shouldGuard || !hasSolutionCodeLeak(replyText)) {
    return replyText;
  }

  if (begCount >= 3) {
    return `Уже ${begCount}-я попытка выпросить готовый код. Давай по фактам: за то время, пока ты уговаривал ИИ написать решение за тебя, ты бы уже сам разобрал условие и написал 5 строк.\n\nНавык «скопировал из чата и вставил» на собеседовании и на реальном проде стоит ровно ноль — там нужно понимать, что и почему ты пишешь.\n\nГотового кода здесь не будет. Напиши хотя бы 1–2 строки своей попытки или объясни словами, какое условие проверишь первым — и тогда я дам точную подсказку.`;
  }

  if (begCount === 2) {
    return 'Второй раз просишь готовое решение? По фактам: на собеседовании и при падении прода кнопки «ИИ, напиши за меня» нет — думать всё равно придётся самому.\n\nПодсказка без спойлеров: выдели, по какому общему полю-дискриминатору различаются состояния входных данных, и обработай каждую ветку отдельно.\n\nПокажи свой черновик кода или логику проверки — и я подскажу, где можно улучшить.';
  }

  const isUnionTask = /AsyncState|union|status|CourseBadge/i.test(userMessage);
  if (isUnionTask) {
    return 'Я работаю в режиме наставника и не пишу готовый код решения — так тема реально закрепится.\n\nНаводящие подсказки:\n1. Посмотри на общее поле-дискриминатор у всех веток типа (`status`) — именно по нему TypeScript автоматически сузит тип (type narrowing).\n2. Продумай 3 отдельные ветки через `switch (state.status)` или цепочку `if`: в каждой из них TS сам подскажет доступные поля (`message` или `data`).\n\nКакую конструкцию выберешь — `switch` или `if/else` — и какое поле проверишь первым? Напиши свой набросок, а я проверю логику!';
  }

  return 'Я работаю в режиме наставника: готовый код и точный ответ я не выдаю, чтобы ты реально разобрался сам.\n\nНаводящая подсказка:\n1. Выпиши, какие входные данные (пропсы/аргументы) приходят в задачу и какие возможные состояния у них есть.\n2. Для каждого состояния отдельно определи, какую проверку сделать и какой результат вернуть.\n\nНапиши свой первый набросок (хотя бы 2–3 строки или словами) — и я подскажу, что поправить!';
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
      'Дай наводящую подсказку к тесту',
      'Сколько нужно процентов для зачёта?',
      'На какую тему урока опереться?',
    ];
  }
  if (ctx.lesson && ctx.course) {
    return [
      'Дай подсказку, как понять этот урок',
      'На что обратить внимание в коде?',
      'Подготовь наводящую подсказку к тесту',
      'Почему следующий урок закрыт?',
    ];
  }
  if (ctx.course) {
    return [
      `О чём курс «${ctx.course.title}»?`,
      'Как получить сертификат по курсу?',
      'С чего лучше начать?',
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

  // Strict Hint-Only Guard + Escalating Fact-Based Roast on repeated begging!
  if (BEG_ANSWER_REGEX.test(q)) {
    const attempts = ctx.begCount ?? 1;

    if (attempts >= 3) {
      return {
        text: `Уже ${attempts}-я попытка выпросить готовый ответ. Давай честно по фактам:\n• За то время, пока ты уговаривал ИИ списать, ты бы уже дважды сам решил задачу и реально понял тему.\n• В IT резюме с главным навыком «мастер Ctrl+C / Ctrl+V из чата» отсеивается на первом же техническом вопросе.\n• Готового ответа и кода здесь НЕ будет — хоть 10 раз попроси.\n\nПоказывай свой вариант решения или хотя бы одну строчку своих мыслей — тогда дам точную подсказку.`,
        actions: ctx.lesson && ctx.course
          ? [{ label: 'Перечитать конспект урока', to: `/course/${ctx.course.id}/lesson/${ctx.lesson.id}` }]
          : undefined,
      };
    }

    if (attempts === 2) {
      const lessonHint = ctx.lesson
        ? `\n\nЕдинственная подсказка по уроку «${ctx.lesson.title}»: проверь принцип «${ctx.lesson.keyTakeaways[0]}».`
        : '\n\nПодсказка: выпиши входные данные, условие выхода и проверь крайний случай руками.';
      return {
        text: `Второй раз просишь готовое решение? По фактам: на собеседовании или когда упадёт прод в пятницу вечером, кнопки «ИИ, реши за меня» не будет — придётся думать своей головой.${lessonHint}\n\nНапиши, что именно ты уже попробовал сам — и я направлю дальше.`,
        actions: ctx.lesson && ctx.course
          ? [{ label: 'Открыть конспект', to: `/course/${ctx.course.id}/lesson/${ctx.lesson.id}` }]
          : undefined,
      };
    }

    if (ctx.lesson && ctx.course) {
      return {
        text: `Я работаю в режиме наставника и не даю готовых решений или точных ответов — так знания закрепляются намного лучше!\n\nНаводящая подсказка по уроку «${ctx.lesson.title}»:\n• Опирайся на ключевую идею: ${ctx.lesson.keyTakeaways[0]}\n• Перепроверь, какую проблему решает этот приём в конспекте.\n\nПопробуй сформулировать свой вариант ответа или шаг решения — я подскажу, в верном ли направлении ты идёшь!`,
        actions: ctx.isQuizPage
          ? [{ label: 'Освежить конспект', to: `/course/${ctx.course.id}/lesson/${ctx.lesson.id}` }]
          : [{ label: 'Проверить себя в тесте', to: `/course/${ctx.course.id}/lesson/${ctx.lesson.id}/quiz` }],
      };
    }
    return {
      text: 'Я работаю в режиме наставника: не решаю задачи и не выдаю готовые ответы, а помогаю дойти до решения самостоятельно.\n\nПодсказка: разбей задачу на 2–3 маленьких шага (что на входе → какое правило/метод применить → что ожидаем на выходе). Напиши, на каком именно шаге ты остановился — я дам точную подсказку!',
    };
  }

  // Current lesson: Quiz hint without spoilers
  if (/(подсказк|помоги с тестом|как сдать|процент.*зач|сколько.*вопрос|наводящ)/.test(q)) {
    if (ctx.lesson && ctx.course) {
      return {
        text: `Наводящая подсказка к уроку «${ctx.lesson.title}» (без прямых ответов — порог зачёта ≥ ${PASSING_SCORE_PERCENT}%):\n\n1. Подумай, зачем нужен главный приём урока: «${ctx.lesson.keyTakeaways[0]}».\n2. Проверь в конспекте, какая ошибка возникает, если это правило нарушить.\n\nКакая часть вопроса вызывает сомнение? Напиши свой вариант логики — помогу проверить без спойлера.`,
        actions: ctx.isQuizPage
          ? [{ label: 'Вернуться к конспекту', to: `/course/${ctx.course.id}/lesson/${ctx.lesson.id}` }]
          : [{ label: 'Перейти к тесту', to: `/course/${ctx.course.id}/lesson/${ctx.lesson.id}/quiz` }],
      };
    }
    return {
      text: `В каждом тесте 3 вопроса по ключевым принципам урока (порог — ${PASSING_SCORE_PERCENT}%). Я не подсказываю правильный вариант напрямую, но помогу разобрать логику: напиши, какой термин или шаг непонятен!`,
    };
  }

  // Current lesson: Guided code hint (no copy-paste solution dump)
  if (/(код|пример|синтаксис|разбери код|фрагмент)/.test(q) && ctx.lesson) {
    return {
      text: `Подсказка по коду урока «${ctx.lesson.title}» (без готового решения):\n\n• Главная идея фрагмента (${ctx.lesson.codeExample?.caption ?? 'ключевой приём'}): ${ctx.lesson.keyTakeaways[0]}\n• Обрати внимание в конспекте на входные данные, типы и то, как обрабатывается граничный случай.\n\nНапиши, какая именно строка или концепция кажется сложной — направлю подсказкой!`,
      actions: ctx.course
        ? [{ label: 'Открыть конспект урока', to: `/course/${ctx.course.id}/lesson/${ctx.lesson.id}` }]
        : undefined,
    };
  }

  // Current lesson: Explain simply (conceptual direction + guiding question)
  if (/(объясни|простыми словами|суть|главн|о чём.*урок|тема урока|понять)/.test(q) && ctx.lesson && ctx.course) {
    return {
      text: `Направляющая подсказка по теме «${ctx.lesson.title}»:\n${ctx.lesson.summaryIntro}\n\nКлючевой ориентир: ${ctx.lesson.keyTakeaways[0]}\n\nПопробуй своими словами описать, где этот приём пригодится в реальном проекте — и переходи к проверке в тесте!`,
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
      text: 'Я «Поток AI» — встроенный наставник платформы (режим «Только подсказки»). Я знаю все 8 курсов и 24 урока, но принципиально не решаю задачи за студента — а помогаю прийти к правильному ответу через подсказки и наводящие вопросы.',
    };
  }

  // RAG search across all 8 courses & 24 lessons (hints only, no code dump)
  const match = findBestLessonMatch(rawQuery);
  if (match) {
    return {
      text: `Подсказка: нужная тема разбирается в курсе «${match.course.title}» → Урок ${match.lesson.order} «${match.lesson.title}».\n\nНа что опереться: ${match.lesson.keyTakeaways[0]}\n\nОткрой конспект урока, попробуй применить идею сам и напиши, если понадобится следующая подсказка!`,
      actions: [
        { label: `Открыть урок ${match.lesson.order}`, to: `/course/${match.course.id}/lesson/${match.lesson.id}` },
        { label: 'О курсе', to: `/course/${match.course.id}` },
      ],
    };
  }

  // Fallback with context
  if (ctx.course) {
    return {
      text: `Я наставник «Поток AI» (работаю в режиме подсказок без готовых решений). Сейчас вы в курсе «${ctx.course.title}». Опишите, на каком шаге вы застряли — дам наводящую подсказку!`,
      actions: [{ label: 'Программа курса', to: `/course/${ctx.course.id}` }],
    };
  }

  return {
    text: `Я не решаю задачи напрямую, но помогу разобраться подсказками по всем 8 курсам платформы (React/TS, FastAPI, UI/UX, PostgreSQL, DevOps, Алгоритмы, AI/LLM, OWASP). Напишите, какой шаг вызывает затруднение, или выберите подсказку ниже.`,
    actions: [{ label: 'Открыть каталог курсов', to: '/catalog' }],
  };
}
