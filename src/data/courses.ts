import type { Course } from '../types/lms';

export const PASSING_SCORE_PERCENT = 70;

export const COURSES: Course[] = [
  {
    id: 'react-ts-architecture',
    slug: 'react-ts-architecture',
    title: 'React 19 и TypeScript в продакшене',
    subtitle:
      'Проектирование компонентных систем, типизация состояния, маршрутизация и оптимизация рендера на реальных интерфейсах.',
    category: 'Frontend',
    level: 'Средний',
    accentHue: '#0f766e',
    durationHours: 14,
    studentsCount: 1840,
    rating: 4.9,
    instructor: {
      name: 'Алина Садыкова',
      role: 'Staff Frontend Engineer',
      experience: '9 лет в продуктовой разработке',
    },
    tags: ['React 19', 'TypeScript', 'Vite', 'State Management'],
    outcomes: [
      'Проектировать строго типизированные компоненты и кастомные хуки',
      'Управлять состоянием и синхронизировать данные с localStorage и URL',
      'Избегать лишних перерендеров и строить масштабируемую структуру проекта',
    ],
    initialReviews: [
      {
        id: 'rev-react-1',
        author: 'Дамир Касымов',
        role: 'Junior Frontend',
        rating: 5,
        date: '10 декабря 2026',
        comment:
          'Очень чёткие конспекты и тесты без воды. После урока про типизацию контекста переписал свой пет-проект за вечер.',
      },
      {
        id: 'rev-react-2',
        author: 'Мадина Нургалиева',
        role: 'Студентка 3 курса',
        rating: 5,
        date: '4 декабря 2026',
        comment:
          'Понравилось, что следующий урок открывается только после теста — реально дисциплинирует и помогает закрепить материал.',
      },
    ],
    lessons: [
      {
        id: 'react-1',
        order: 1,
        moduleTitle: 'Модуль 1 · Основы архитектуры',
        title: 'Строгая типизация пропсов, событий и композиции',
        durationMin: 18,
        videoDurationSec: 360,
        summaryIntro:
          'В современном React + TypeScript качество кода начинается с контрактов компонентов. Вместо универсальных any и раздутых объектов пропсов мы описываем узкие дискриминируемые объединения (discriminated unions), чтобы компилятор сам ловил невозможные состояния интерфейса.',
        keyTakeaways: [
          'Используйте React.ReactNode для children и явные union-типы для вариантов кнопок и статусов.',
          'Избегайте мутации пропсов: поток данных в React всегда однонаправленный — сверху вниз.',
          'Разделяйте презентационные компоненты (UI) и контейнеры с бизнес-логикой.',
        ],
        codeExample: {
          language: 'tsx',
          caption: 'Дискриминируемый union для состояния загрузки данных',
          code: `type AsyncState<T> =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: T };

function CourseBadge({ state }: { state: AsyncState<number> }) {
  if (state.status === 'loading') return <span>Загрузка...</span>;
  if (state.status === 'error') return <span>{state.message}</span>;
  return <span>Пройдено: {state.data}%</span>;
}`,
        },
        chapters: [
          {
            timeSec: 0,
            label: '00:00 · Зачем нужны строгие контракты',
            slideTitle: 'Контракты компонентов как документация',
            slidePoints: [
              'Типы фиксируют допустимые комбинации пропсов ещё до запуска браузера',
              'Автодополнение в IDE сокращает время онбординга в проект',
              'Рефакторинг перестаёт быть «игрой в сапёра»',
            ],
            codePreview: `interface ButtonProps {\n  variant: 'primary' | 'secondary' | 'ghost';\n  disabled?: boolean;\n  onClick: () => void;\n}`,
          },
          {
            timeSec: 120,
            label: '02:00 · Discriminated Unions',
            slideTitle: 'Исключаем невозможные состояния UI',
            slidePoints: [
              'Вместо трёх флагов isLoading / isError / data используем одно поле status',
              'TypeScript автоматически сужает тип внутри if / switch',
              'Идеально для форм, модалок и API-ответов',
            ],
            codePreview: `type Status =\n  | { kind: 'locked'; reason: string }\n  | { kind: 'open'; score?: number };`,
          },
          {
            timeSec: 250,
            label: '04:10 · Композиция вместо prop drilling',
            slideTitle: 'Передавайте элементы через children и слоты',
            slidePoints: [
              'Композиция избавляет от проброса пропсов через 4 промежуточных компонента',
              'Перерисовывается только то поддерево, чьё состояние изменилось',
            ],
            codePreview: `<PageLayout sidebar={<CourseOutline />}>\n  <LessonContent />\n</PageLayout>`,
          },
        ],
        quiz: [
          {
            id: 'q-react-1-1',
            question:
              'Какое преимущество даёт discriminated union (например, поле status) вместо набора независимых boolean-флагов?',
            options: [
              'Ускоряет скачивание бандла в 2 раза',
              'Исключает невозможные комбинации состояний на этапе компиляции TypeScript',
              'Отменяет необходимость использовать JSX',
              'Автоматически сохраняет состояние в localStorage',
            ],
            correctIndex: 1,
            explanation:
              'Discriminated union гарантирует на уровне типов, что у состояния loading не окажется одновременно error и data.',
          },
          {
            id: 'q-react-1-2',
            question: 'Какой тип лучше всего подходит для пропса children в React + TypeScript?',
            options: ['string', 'HTMLElement', 'React.ReactNode', 'Record<string, unknown>'],
            correctIndex: 2,
            explanation:
              'React.ReactNode принимает JSX-элементы, строки, числа, фрагменты, массивы и null/undefined.',
          },
          {
            id: 'q-react-1-3',
            question: 'Какой приём помогает избежать prop drilling без добавления тяжёлых библиотек?',
            options: [
              'Хранить все данные в window.globalData',
              'Композиция компонентов через children и контекст для общего состояния',
              'Копировать код компонентов в один файл',
              'Отключить strict mode в tsconfig.json',
            ],
            correctIndex: 1,
            explanation:
              'Композиция (передача готовых узлов через children) и React Context — идиоматичные способы избежать лишнего проброса пропсов.',
          },
        ],
      },
      {
        id: 'react-2',
        order: 2,
        moduleTitle: 'Модуль 2 · Управление состоянием',
        title: 'Context API, персистентность и производные значения',
        durationMin: 22,
        videoDurationSec: 420,
        summaryIntro:
          'Частая ошибка новичков — дублировать вычисляемые данные в useState (например, отдельно хранить список пройденных уроков и отдельно процент прогресса). Правильный подход — хранить минимальный источник правды и вычислять производные значения на лету.',
        keyTakeaways: [
          'Храните единый источник правды (Single Source of Truth), а проценты и счётчики вычисляйте из него.',
          'Оборачивайте чтение и запись localStorage в try/catch на случай приватного режима или повреждённого JSON.',
          'Выносите кастомный хук useLms(), который сразу проверяет наличие Provider.',
        ],
        codeExample: {
          language: 'ts',
          caption: 'Вычисление прогресса без дублирования состояния',
          code: `export function calcCourseProgress(lessonIds: string[], completed: string[]) {
  if (lessonIds.length === 0) return 0;
  const done = lessonIds.filter((id) => completed.includes(id)).length;
  return Math.round((done / lessonIds.length) * 100);
}`,
        },
        chapters: [
          {
            timeSec: 0,
            label: '00:00 · Единый источник правды',
            slideTitle: 'Не храните то, что можно вычислить',
            slidePoints: [
              'Процент прогресса = пройденные уроки / всего уроков',
              'Разблокировка урока N = урок N-1 есть в списке завершённых',
              'Ноль рассинхронизаций между страницами',
            ],
            codePreview: `const unlocked = index === 0\n  || completedIds.includes(lessons[index - 1].id);`,
          },
          {
            timeSec: 160,
            label: '02:40 · Безопасный localStorage',
            slideTitle: 'Синхронизация состояния между сессиями',
            slidePoints: [
              'Используйте версионированный ключ, например potok-lms-state-v1',
              'Всегда валидируйте распарсенный JSON при загрузке',
            ],
            codePreview: `try {\n  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));\n} catch {\n  // игнорируем квоту приватного режима\n}`,
          },
          {
            timeSec: 310,
            label: '05:10 · Кастомный хук контекста',
            slideTitle: 'Чистый доступ к состоянию без null-проверок',
            slidePoints: [
              'Хук useLms() выбрасывает понятную ошибку, если вызван вне Provider',
              'Компоненты получают строго типизированный API методов',
            ],
            codePreview: `export function useLms() {\n  const ctx = useContext(LmsContext);\n  if (!ctx) throw new Error('useLms must be inside LmsProvider');\n  return ctx;\n}`,
          },
        ],
        quiz: [
          {
            id: 'q-react-2-1',
            question: 'Почему процент прохождения курса лучше вычислять, а не хранить отдельным полем в state?',
            options: [
              'Так нельзя ошибиться и получить рассинхрон между списком уроков и процентом',
              'React запрещает хранить числа в useState',
              'localStorage не поддерживает числа',
              'Вычисляемые значения автоматически отправляются на сервер',
            ],
            correctIndex: 0,
            explanation:
              'Единый источник правды исключает ситуации, когда урок уже пройден, а сохранённый отдельно процент не обновился.',
          },
          {
            id: 'q-react-2-2',
            question: 'Зачем оборачивать вызовы localStorage.getItem / setItem и JSON.parse в try/catch?',
            options: [
              'Чтобы ускорить рендеринг DOM',
              'Чтобы приложение не падало при повреждённых данных или ограничениях браузера',
              'Это обязательное требование CSS',
              'Без try/catch TypeScript не компилирует файл',
            ],
            correctIndex: 1,
            explanation:
              'Повреждённый JSON или переполненная квота хранилища вызывают исключение, которое без перехвата сломает весь рендер.',
          },
          {
            id: 'q-react-2-3',
            question: 'Что должен делать кастомный хук useLms(), если вызван вне <LmsProvider>?',
            options: [
              'Молча возвращать пустой массив',
              'Перезагружать вкладку браузера',
              'Выбрасывать явную информативную ошибку разработчику',
              'Создавать глобальную переменную',
            ],
            correctIndex: 2,
            explanation:
              'Явная ошибка сразу указывает на нарушение иерархии провайдеров и избавляет компоненты от лишних проверок на undefined.',
          },
        ],
      },
      {
        id: 'react-3',
        order: 3,
        moduleTitle: 'Модуль 3 · Роутинг и деплой',
        title: 'Маршрутизация SPA и безошибочный деплой на GitHub Pages',
        durationMin: 20,
        videoDurationSec: 390,
        summaryIntro:
          'При публикации React-приложения на статическом хостинге вроде GitHub Pages важно корректно настроить базовый путь ассетов (base) и клиентский роутинг, чтобы обновление страницы на глубоких маршрутах не приводило к ошибке 404.',
        keyTakeaways: [
          'Устанавливайте base: "./" в vite.config.ts для переносимой сборки в подкаталог GitHub Pages.',
          'HashRouter гарантирует работу любых вложенных ссылок при обновлении страницы на статическом хостинге.',
          'Используйте семантические маршруты: /catalog, /course/:id, /course/:id/lesson/:lessonId/quiz.',
        ],
        codeExample: {
          language: 'ts',
          caption: 'Настройка Vite для публикации на GitHub Pages',
          code: `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
});`,
        },
        chapters: [
          {
            timeSec: 0,
            label: '00:00 · Почему возникает 404 на статике',
            slideTitle: 'Сервер ищет физический файл по пути URL',
            slidePoints: [
              'При BrowserRouter запрос /course/1 ищет файл /course/1/index.html',
              'На GitHub Pages такого файла нет — сервер отдаёт 404',
              'HashRouter хранит маршрут после # — сервер всегда отдаёт index.html',
            ],
            codePreview: `<HashRouter>\n  <Routes>\n    <Route path="/course/:courseId" element={<CourseDetailPage />} />\n  </Routes>\n</HashRouter>`,
          },
          {
            timeSec: 170,
            label: '02:50 · Относительный base в Vite',
            slideTitle: 'Корректная загрузка скриптов и стилей',
            slidePoints: [
              'Репозиторий деплоится по пути username.github.io/repo-name/',
              'base: "./" делает пути к JS/CSS относительными — работает и локально, и на Pages',
            ],
            codePreview: `// vite.config.ts\nexport default defineConfig({ base: './' });`,
          },
          {
            timeSec: 290,
            label: '04:50 · Автоматический деплой через GitHub Actions',
            slideTitle: 'CI/CD пайплайн сборки и публикации',
            slidePoints: [
              'На каждый push в main запускается npm ci && npm run build',
              'Артефакт dist/ автоматически публикуется в GitHub Pages',
            ],
            codePreview: `- run: npm ci\n- run: npm run build\n- uses: actions/deploy-pages@v4`,
          },
        ],
        quiz: [
          {
            id: 'q-react-3-1',
            question: 'Зачем в vite.config.ts задавать base: "./" при деплое на GitHub Pages?',
            options: [
              'Чтобы минифицировать HTML',
              'Чтобы пути к JS и CSS корректно резолвились в подпапке репозитория',
              'Чтобы включить TypeScript',
              'Чтобы отключить кэширование браузера',
            ],
            correctIndex: 1,
            explanation:
              'GitHub Pages часто размещает проект в подкаталоге /repo-name/, и относительный base предотвращает 404 на статических ассетах.',
          },
          {
            id: 'q-react-3-2',
            question: 'Почему HashRouter удобен для статического хостинга без серверной конфигурации?',
            options: [
              'Фрагмент после # обрабатывается только браузером и не вызывает 404 при перезагрузке',
              'Он автоматически кэширует видео',
              'Он шифрует запросы к API',
              'Он работает только в Google Chrome',
            ],
            correctIndex: 0,
            explanation:
              'Браузер всегда запрашивает корневой index.html, а клиентский роутер разбирает маршрут после символа #.',
          },
          {
            id: 'q-react-3-3',
            question: 'Какую команду важно прогнать перед финальным деплоем TypeScript + Vite проекта?',
            options: [
              'git status',
              'npm run build (с проверкой типов tsc и сборкой Vite)',
              'npm init',
              'echo ok',
            ],
            correctIndex: 1,
            explanation:
              'Скрипт build проверяет отсутствие ошибок TypeScript и собирает оптимизированный production-бандл в dist/.',
          },
        ],
      },
    ],
  },
  {
    id: 'python-fastapi-backend',
    slug: 'python-fastapi-backend',
    title: 'Backend на Python и FastAPI',
    subtitle:
      'Создание быстрых асинхронных REST API, валидация схем через Pydantic v2, аутентификация и тестирование.',
    category: 'Backend',
    level: 'Начальный',
    accentHue: '#1d4ed8',
    durationHours: 12,
    studentsCount: 1520,
    rating: 4.8,
    instructor: {
      name: 'Тимур Оспанов',
      role: 'Senior Python Developer',
      experience: '7 лет в финтех-системах',
    },
    tags: ['Python 3.12', 'FastAPI', 'Pydantic v2', 'OpenAPI'],
    outcomes: [
      'Проектировать чистые REST-эндпоинты с автогенерацией Swagger/OpenAPI',
      'Валидировать входящие и исходящие контракты с помощью Pydantic v2',
      'Обрабатывать ошибки по стандарту HTTP и писать автотесты на pytest',
    ],
    initialReviews: [
      {
        id: 'rev-py-1',
        author: 'Арман Сериков',
        role: 'Backend Intern',
        rating: 5,
        date: '8 декабря 2026',
        comment:
          'Наконец разобрался, зачем нужны response_model и dependency injection в FastAPI. Очень понятные примеры кода.',
      },
    ],
    lessons: [
      {
        id: 'py-1',
        order: 1,
        moduleTitle: 'Модуль 1 · Контракты API',
        title: 'Pydantic v2: валидация данных и response_model',
        durationMin: 16,
        videoDurationSec: 320,
        summaryIntro:
          'FastAPI использует аннотации типов Python и Pydantic v2, чтобы одновременно валидировать входящий JSON, приводить типы и генерировать интерактивную OpenAPI-документацию.',
        keyTakeaways: [
          'Всегда разделяйте входную схему (Create) и выходную схему (Read), чтобы случайно не вернуть лишние поля вроде password_hash.',
          'При ошибке валидации FastAPI автоматически возвращает статус 422 Unprocessable Entity с точным указанием поля.',
          'Ограничивайте длины строк и диапазоны чисел через Field(min_length=..., ge=...).',
        ],
        codeExample: {
          language: 'python',
          caption: 'Схемы запроса и ответа в FastAPI',
          code: `from pydantic import BaseModel, Field

class CourseCreate(BaseModel):
    title: str = Field(min_length=3, max_length=120)
    hours: int = Field(ge=1, le=200)

class CoursePublic(CourseCreate):
    id: int`,
        },
        chapters: [
          {
            timeSec: 0,
            label: '00:00 · Зачем валидировать на границе API',
            slideTitle: 'Никогда не доверяйте входному JSON',
            slidePoints: [
              'Клиент может прислать пустую строку, отрицательную цену или лишние поля',
              'Pydantic проверяет контракт до вызова бизнес-логики',
            ],
            codePreview: `class EnrollIn(BaseModel):\n    course_id: int\n    promo: str | None = None`,
          },
          {
            timeSec: 150,
            label: '02:30 · response_model как фильтр утечек',
            slideTitle: 'Возвращайте только разрешённые поля',
            slidePoints: [
              'response_model отсекает внутренние поля модели БД',
              'Гарантирует соответствие Swagger-документации',
            ],
            codePreview: `@app.get('/users/me', response_model=UserPublic)\nasync def me(): ...`,
          },
        ],
        quiz: [
          {
            id: 'q-py-1-1',
            question: 'Какой HTTP-статус возвращает FastAPI при невалидном теле запроса по схеме Pydantic?',
            options: ['200 OK', '401 Unauthorized', '422 Unprocessable Entity', '503 Service Unavailable'],
            correctIndex: 2,
            explanation: 'FastAPI по умолчанию возвращает 422 с массивом detail, указывающим проблемные поля.',
          },
          {
            id: 'q-py-1-2',
            question: 'Для чего используется параметр response_model у маршрута FastAPI?',
            options: [
              'Чтобы фильтровать и валидировать исходящие данные, исключая утечку лишних полей',
              'Чтобы подключить CSS-стили к API',
              'Чтобы создать базу данных SQLite',
              'Чтобы замедлить ответы сервера',
            ],
            correctIndex: 0,
            explanation: 'response_model сериализует ответ строго по публичной схеме и не даёт утечь полям вроде хэша пароля.',
          },
          {
            id: 'q-py-1-3',
            question: 'Каким инструментом в Pydantic задают минимальную длину строки или диапазон числа?',
            options: ['print()', 'Field(min_length=..., ge=...)', 'range()', 'len()'],
            correctIndex: 1,
            explanation: 'Функция Field из pydantic позволяет описать ограничения валидации и метаданные для OpenAPI.',
          },
        ],
      },
      {
        id: 'py-2',
        order: 2,
        moduleTitle: 'Модуль 2 · Зависимости',
        title: 'Dependency Injection и разделение слоёв',
        durationMin: 19,
        videoDurationSec: 360,
        summaryIntro:
          'Механизм Depends() в FastAPI позволяет элегантно внедрять сессию БД, текущего авторизованного пользователя и сервисы, сохраняя обработчики маршрутов короткими и легко тестируемыми.',
        keyTakeaways: [
          'Обработчик роута (router) должен только принять запрос, вызвать сервис и вернуть ответ.',
          'Depends() с yield автоматически закрывает сессию БД после завершения запроса.',
          'В тестах зависимости подменяются через app.dependency_overrides.',
        ],
        codeExample: {
          language: 'python',
          caption: 'Внедрение текущего пользователя через Depends',
          code: `from fastapi import Depends, FastAPI

app = FastAPI()

async def get_current_user() -> dict:
    return {"id": 42, "role": "student"}

@app.get("/profile")
async def read_profile(user: dict = Depends(get_current_user)):
    return user`,
        },
        chapters: [
          {
            timeSec: 0,
            label: '00:00 · Принцип тонких контроллеров',
            slideTitle: 'Router -> Service -> Repository',
            slidePoints: [
              'Бизнес-логика не привязана напрямую к HTTP',
              'Один сервис можно вызывать из API, CLI и фоновых задач',
            ],
            codePreview: `async def enroll(user_id: int, course_id: int):\n    return await repo.create_enrollment(user_id, course_id)`,
          },
          {
            timeSec: 180,
            label: '03:00 · Зависимости с yield',
            slideTitle: 'Гарантированное освобождение ресурсов',
            slidePoints: [
              'Код после yield выполнится даже при исключении в эндпоинте',
              'Идеально для закрытия соединений с базой данных',
            ],
            codePreview: `async def get_db():\n    async with SessionLocal() as session:\n        yield session`,
          },
        ],
        quiz: [
          {
            id: 'q-py-2-1',
            question: 'Зачем в FastAPI используют зависимости с yield?',
            options: [
              'Для гарантированного закрытия ресурсов (например, сессии БД) после ответа',
              'Чтобы отключить асинхронность',
              'Чтобы рендерить HTML-шаблоны',
              'Для сжатия картинок',
            ],
            correctIndex: 0,
            explanation: 'Блок после yield выполняется как cleanup-фаза после завершения обработки запроса.',
          },
          {
            id: 'q-py-2-2',
            question: 'Как в pytest удобно подменить зависимость Depends в FastAPI?',
            options: [
              'Отредактировать системные файлы Python',
              'Использовать app.dependency_overrides',
              'Переименовать файл main.py',
              'Подменить зависимости в FastAPI невозможно',
            ],
            correctIndex: 1,
            explanation: 'Словарь app.dependency_overrides позволяет подставить тестовую БД или мок-авторизацию без правок кода.',
          },
          {
            id: 'q-py-2-3',
            question: 'Что должно находиться внутри обработчика маршрута (router)?',
            options: [
              'Сырые SQL-запросы и отправка email вперемешку',
              'Приём валидированного запроса, вызов сервисного слоя и возврат ответа',
              'Настройки CSS и шрифтов',
              'Только глобальные переменные',
            ],
            correctIndex: 1,
            explanation: 'Тонкий слой маршрутизации облегчает сопровождение и повторное использование бизнес-логики.',
          },
        ],
      },
      {
        id: 'py-3',
        order: 3,
        moduleTitle: 'Модуль 3 · Качество и тесты',
        title: 'Интеграционные тесты через httpx и коды ошибок',
        durationMin: 17,
        videoDurationSec: 340,
        summaryIntro:
          'Надёжный API проверяет не только успешный сценарий 200 OK, но и пограничные случаи: 404 Not Found, 409 Conflict, 403 Forbidden и корректную структуру ошибок.',
        keyTakeaways: [
          'Используйте корректные HTTP-статусы: 201 для создания, 404 при отсутствии ресурса, 409 при конфликте.',
          'Проверяйте API через AsyncClient из httpx или TestClient без поднятия внешнего сервера.',
          'Никогда не возвращайте стектрейсы и внутренние детали БД в 500-х ответах.',
        ],
        chapters: [
          {
            timeSec: 0,
            label: '00:00 · Семантика HTTP-кодов',
            slideTitle: 'Говорите с клиентом на языке стандарта',
            slidePoints: [
              '201 Created — ресурс создан',
              '400 / 422 — ошибка входных данных',
              '401 — не авторизован, 403 — нет прав',
            ],
            codePreview: `raise HTTPException(status_code=404, detail='Course not found')`,
          },
          {
            timeSec: 165,
            label: '02:45 · Тесты с httpx AsyncClient',
            slideTitle: 'Быстрые воспроизводимые проверки',
            slidePoints: [
              'ASGITransport тестирует приложение прямо в памяти',
              'Каждый тест изолирован и проверяет статус + структуру JSON',
            ],
            codePreview: `resp = await client.get('/api/courses')\nassert resp.status_code == 200`,
          },
        ],
        quiz: [
          {
            id: 'q-py-3-1',
            question: 'Какой HTTP-код лучше всего подходит, когда пользователь авторизован, но у него нет прав на действие?',
            options: ['200 OK', '401 Unauthorized', '403 Forbidden', '404 Not Found'],
            correctIndex: 2,
            explanation: '401 означает отсутствие/невалидность аутентификации, а 403 — нехватку прав доступа.',
          },
          {
            id: 'q-py-3-2',
            question: 'Почему нельзя отдавать клиенту полный traceback ошибки в production?',
            options: [
              'Это замедляет JavaScript',
              'Стектрейс раскрывает внутренние пути, структуру кода и потенциальные уязвимости',
              'Браузеры не умеют читать строки длиннее 100 символов',
              'FastAPI запрещает логировать ошибки',
            ],
            correctIndex: 1,
            explanation: 'Подробный traceback пишется только в серверные логи, а клиенту отдаётся безопасное сообщение.',
          },
          {
            id: 'q-py-3-3',
            question: 'Какой код принято возвращать при успешном создании новой записи через POST?',
            options: ['201 Created', '302 Found', '409 Conflict', '502 Bad Gateway'],
            correctIndex: 0,
            explanation: '201 Created явно сигнализирует клиенту о создании нового ресурса.',
          },
        ],
      },
    ],
  },
  {
    id: 'ui-ux-design-systems',
    slug: 'ui-ux-design-systems',
    title: 'UI/UX и инженерные дизайн-системы',
    subtitle:
      'Дизайн-токены, визуальная иерархия, доступность WCAG AA, светлая и тёмная темы и адаптив для мобильных.',
    category: 'Дизайн',
    level: 'Начальный',
    accentHue: '#c26d1f',
    durationHours: 10,
    studentsCount: 1290,
    rating: 4.9,
    instructor: {
      name: 'Камила Бекова',
      role: 'Design Systems Lead',
      experience: '8 лет в UI/UX и продуктовом дизайне',
    },
    tags: ['Design Tokens', 'WCAG AA', 'Responsive', 'Dark Mode'],
    outcomes: [
      'Выстраивать 3-уровневую систему CSS-токенов без «зашитых» цветов',
      'Проверять контрастность и доступность интерактивных элементов',
      'Адаптировать интерфейсы под смартфоны (375px), планшеты и десктоп',
    ],
    initialReviews: [
      {
        id: 'rev-ux-1',
        author: 'Илья Морозов',
        role: 'Product Designer',
        rating: 5,
        date: '11 декабря 2026',
        comment:
          'Наконец чётко разложили разницу между примитивными и семантическими токенами. Тёмная тема перестала выглядеть грязной.',
      },
    ],
    lessons: [
      {
        id: 'ux-1',
        order: 1,
        moduleTitle: 'Модуль 1 · Токены и цвет',
        title: 'Семантические дизайн-токены и контраст WCAG AA',
        durationMin: 15,
        videoDurationSec: 300,
        summaryIntro:
          'Семантические токены (--bg-surface, --text-primary, --accent-primary) отделяют смысл цвета от конкретного HEX-кода. Благодаря этому переключение светлой и тёмной темы сводится к смене одного атрибута data-theme.',
        keyTakeaways: [
          'Соблюдайте баланс 60% фон / 30% вторичные поверхности / 10% акцент.',
          'Минимальный контраст обычного текста по WCAG AA — 4.5:1.',
          'В тёмной теме избегайте чистого #000000 и #FFFFFF — мягкие графитовые поверхности читаются комфортнее.',
        ],
        codeExample: {
          language: 'css',
          caption: 'Переключение темы через семантические CSS-переменные',
          code: `:root {
  --bg-canvas: #f7f6f2;
  --text-primary: #14191f;
}
[data-theme="dark"] {
  --bg-canvas: #0d1117;
  --text-primary: #edf2f7;
}`,
        },
        chapters: [
          {
            timeSec: 0,
            label: '00:00 · 3 уровня дизайн-токенов',
            slideTitle: 'Примитивы -> Семантика -> Компоненты',
            slidePoints: [
              'Компоненты ссылаются только на семантические роли',
              'Ребрендинг или новая тема делаются в одном файле tokens.css',
            ],
            codePreview: `--accent-primary: #0f766e;\n--btn-bg: var(--accent-primary);`,
          },
          {
            timeSec: 150,
            label: '02:30 · Контрастность и читаемость',
            slideTitle: 'WCAG AA как базовый стандарт',
            slidePoints: [
              '4.5:1 для обычного текста, 3:1 для крупного и границ контролов',
              'Не передавайте статус только цветом — добавляйте иконку или подпись',
            ],
            codePreview: `/* Хорошо: иконка + текст + контрастный фон */\n.badge-success { color: #15803d; background: #eaf8ef; }`,
          },
        ],
        quiz: [
          {
            id: 'q-ux-1-1',
            question: 'Какой минимальный коэффициент контрастности требуется по WCAG AA для обычного текста?',
            options: ['1.5:1', '2.5:1', '4.5:1', '12:1'],
            correctIndex: 2,
            explanation: 'Стандарт WCAG 2.2 AA требует минимум 4.5:1 для обычного текста и 3:1 для крупного.',
          },
          {
            id: 'q-ux-1-2',
            question: 'Зачем использовать семантические переменные вроде --bg-surface вместо прямых HEX-цветов в компонентах?',
            options: [
              'Позволяет централизованно менять темы (light/dark) без переписывания компонентов',
              'CSS запрещает HEX-цвета в новых браузерах',
              'Увеличивает размер шрифта',
              'Отключает анимации',
            ],
            correctIndex: 0,
            explanation: 'Семантический слой изолирует компоненты от конкретной палитры и делает тёмную тему предсказуемой.',
          },
          {
            id: 'q-ux-1-3',
            question: 'Почему в тёмной теме рекомендуют мягкие тёмные оттенки вместо чистого #000000 с #FFFFFF?',
            options: [
              'Чрезмерный контраст вызывает зрительное утомление и ореолы вокруг букв',
              '#000000 не поддерживается на мониторах',
              'Чтобы скрыть текст от пользователя',
              'Это требование HTTP/2',
            ],
            correctIndex: 0,
            explanation: 'Мягкий тёмно-графитовый фон с чуть приглушённым светлым текстом сохраняет высокий контраст без рези в глазах.',
          },
        ],
      },
      {
        id: 'ux-2',
        order: 2,
        moduleTitle: 'Модуль 2 · Адаптив и эргономика',
        title: 'Mobile-first, тач-цели 44px и состояния интерфейса',
        durationMin: 17,
        videoDurationSec: 330,
        summaryIntro:
          'Профессиональный интерфейс всегда учитывает не только идеальный «happy path», но и пустые состояния (empty), ошибки, адаптацию под 375px и удобный размер кнопок под палец.',
        keyTakeaways: [
          'Минимальный размер кликабельной зоны на сенсорных экранах — 44×44px.',
          'Используйте 100dvh и env(safe-area-inset-bottom) вместо 100vh на мобильных.',
          'Проектируйте empty state с понятной кнопкой действия («Сбросить фильтры»).',
        ],
        chapters: [
          {
            timeSec: 0,
            label: '00:00 · Размер тач-областей',
            slideTitle: 'Удобство нажатия одной рукой',
            slidePoints: [
              'Кнопки и поля ввода не ниже 44px по высоте',
              'Нижняя навигация на мобильных попадает прямо в зону большого пальца',
            ],
            codePreview: `.btn { min-height: 44px; padding: 0.65rem 1.2rem; }`,
          },
          {
            timeSec: 170,
            label: '02:50 · 4 обязательных состояния экрана',
            slideTitle: 'Loading, Empty, Error, Success',
            slidePoints: [
              'Если фильтр ничего не нашёл — объясните почему и дайте кнопку сброса',
              'После успешного действия показывайте мягкий toast с role="status"',
            ],
            codePreview: `<div role="status" aria-live="polite">Прогресс обновлён</div>`,
          },
        ],
        quiz: [
          {
            id: 'q-ux-2-1',
            question: 'Какой минимальный размер тач-цели (кнопки) считается стандартом мобильной эргономики?',
            options: ['16×16px', '24×24px', '44×44px', '120×120px'],
            correctIndex: 2,
            explanation: 'Apple HIG и рекомендации WCAG ориентируются на минимум 44×44px для точного нажатия пальцем.',
          },
          {
            id: 'q-ux-2-2',
            question: 'Почему 100dvh предпочтительнее 100vh на мобильных браузерах?',
            options: [
              '100dvh учитывает динамическое появление и скрытие адресной строки',
              '100vh работает только для шрифтов',
              '100dvh ускоряет загрузку изображений',
              'Разницы между ними нет',
            ],
            correctIndex: 0,
            explanation: 'Dynamic viewport height предотвращает обрезание нижних кнопок панелью мобильного браузера.',
          },
          {
            id: 'q-ux-2-3',
            question: 'Что должен содержать качественный empty state при пустом результате поиска?',
            options: [
              'Пустой белый экран',
              'Код ошибки 500',
              'Понятное объяснение и кнопку восстановления (например, «Сбросить фильтры»)',
              'Бесконечный спиннер',
            ],
            correctIndex: 2,
            explanation: 'Хороший empty state не оставляет пользователя в тупике, а сразу подсказывает следующий шаг.',
          },
        ],
      },
      {
        id: 'ux-3',
        order: 3,
        moduleTitle: 'Модуль 3 · Доступность и motion',
        title: 'Клавиатурная навигация и бережные анимации',
        durationMin: 14,
        videoDurationSec: 280,
        summaryIntro:
          'Анимации должны подсказывать связь между состояниями, а не тормозить работу. Всегда анимируйте только transform и opacity и уважайте системную настройку prefers-reduced-motion.',
        keyTakeaways: [
          'Сохраняйте контрастный :focus-visible на всех кнопках, ссылках и полях.',
          'Анимируйте transform и opacity (60 FPS без пересчёта layout).',
          'Отключайте движения внутри @media (prefers-reduced-motion: reduce).',
        ],
        chapters: [
          {
            timeSec: 0,
            label: '00:00 · Фокус с клавиатуры',
            slideTitle: ':focus-visible вместо outline: none',
            slidePoints: [
              'Показывает рамку фокуса при навигации Tab, не мешая кликам мышью',
              'Критично для доступности форм и тестов',
            ],
            codePreview: `:focus-visible {\n  outline: 2px solid var(--accent-primary);\n  outline-offset: 2px;\n}`,
          },
          {
            timeSec: 140,
            label: '02:20 · Плавность 60 FPS',
            slideTitle: 'GPU-свойства и prefers-reduced-motion',
            slidePoints: [
              'transform и opacity не вызывают reflow страницы',
              'Микровзаимодействия должны длиться 120–240ms',
            ],
            codePreview: `@media (prefers-reduced-motion: reduce) {\n  * { transition-duration: 0.01ms !important; }\n}`,
          },
        ],
        quiz: [
          {
            id: 'q-ux-3-1',
            question: 'Какие CSS-свойства безопаснее всего анимировать для стабильных 60 FPS?',
            options: ['width и height', 'top и margin-left', 'transform и opacity', 'border-width и font-size'],
            correctIndex: 2,
            explanation: 'transform и opacity обрабатываются на этапе композитинга без пересчёта геометрии (layout).',
          },
          {
            id: 'q-ux-3-2',
            question: 'Зачем нужен медиа-запрос prefers-reduced-motion: reduce?',
            options: [
              'Чтобы уважать пользователей с вестибулярной чувствительностью и отключать лишние движения',
              'Чтобы уменьшить яркость экрана',
              'Чтобы отключить шрифты',
              'Чтобы ускорить компиляцию TypeScript',
            ],
            correctIndex: 0,
            explanation: 'Это ключевой критерий доступности для людей, у которых активные анимации вызывают дискомфорт.',
          },
          {
            id: 'q-ux-3-3',
            question: 'Почему нельзя просто писать *:focus { outline: none; } без замены?',
            options: [
              'Пользователи клавиатуры полностью теряют понимание, какой элемент сейчас выбран',
              'Браузер перестанет отправлять формы',
              'Пропадут все иконки',
              'Сломается CSS Grid',
            ],
            correctIndex: 0,
            explanation: 'Видимый фокус (:focus-visible) обязателен для клавиатурной доступности по WCAG.',
          },
        ],
      },
    ],
  },
  {
    id: 'postgresql-sql-practice',
    slug: 'postgresql-sql-practice',
    title: 'PostgreSQL: индексы, связи и производительность',
    subtitle:
      'Проектирование нормализованных схем, чтение EXPLAIN ANALYZE, B-Tree и частичные индексы, безопасные миграции.',
    category: 'Базы данных',
    level: 'Средний',
    accentHue: '#0369a1',
    durationHours: 11,
    studentsCount: 980,
    rating: 4.8,
    instructor: {
      name: 'Руслан Ахметов',
      role: 'Database Architect',
      experience: '10 лет с PostgreSQL highload',
    },
    tags: ['PostgreSQL', 'SQL', 'EXPLAIN ANALYZE', 'Индексы'],
    outcomes: [
      'Проектировать внешние ключи и ограничения целостности на уровне БД',
      'Находить узкие места запросов через EXPLAIN (ANALYZE, BUFFERS)',
      'Создавать индексы без блокировки таблиц в продакшене',
    ],
    initialReviews: [
      {
        id: 'rev-pg-1',
        author: 'Санжар Ерланов',
        role: 'Backend Developer',
        rating: 5,
        date: '7 декабря 2026',
        comment:
          'Разбор EXPLAIN ANALYZE и составных индексов сразу помог ускорить отчёт в рабочем проекте с 4 секунд до 30 мс.',
      },
    ],
    lessons: [
      {
        id: 'pg-1',
        order: 1,
        moduleTitle: 'Модуль 1 · Схема данных',
        title: 'Ключи, связи и ограничения целостности',
        durationMin: 16,
        videoDurationSec: 310,
        summaryIntro:
          'База данных — последний рубеж защиты целостности. Ограничения NOT NULL, UNIQUE, CHECK и FOREIGN KEY гарантируют, что некорректные записи не попадут в таблицы даже при баге в приложении.',
        keyTakeaways: [
          'Используйте TIMESTAMPTZ вместо TIMESTAMP для хранения дат с часовым поясом.',
          'Ставьте UNIQUE-индекс на пару (student_id, lesson_id), чтобы исключить дубли прогресса.',
          'Проверяйте числовые диапазоны через CHECK (score BETWEEN 0 AND 100).',
        ],
        codeExample: {
          language: 'sql',
          caption: 'Таблица прогресса с гарантией уникальности',
          code: `CREATE TABLE lesson_progress (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  student_id BIGINT NOT NULL,
  lesson_id TEXT NOT NULL,
  score SMALLINT NOT NULL CHECK (score BETWEEN 0 AND 100),
  completed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (student_id, lesson_id)
);`,
        },
        chapters: [
          {
            timeSec: 0,
            label: '00:00 · Ограничения на уровне БД',
            slideTitle: 'Доверяй приложению, но проверяй в PostgreSQL',
            slidePoints: [
              'UNIQUE защищает от гонки при двойном клике',
              'CHECK гарантирует валидные диапазоны баллов',
            ],
            codePreview: `CHECK (score >= 0 AND score <= 100)`,
          },
          {
            timeSec: 160,
            label: '02:40 · Типы времени и денег',
            slideTitle: 'TIMESTAMPTZ и NUMERIC',
            slidePoints: [
              'Для денег — только NUMERIC, никогда FLOAT',
              'Для времени — TIMESTAMPTZ в UTC',
            ],
            codePreview: `price NUMERIC(12, 2) NOT NULL CHECK (price >= 0)`,
          },
        ],
        quiz: [
          {
            id: 'q-pg-1-1',
            question: 'Какой тип данных в PostgreSQL нужно использовать для хранения денежных сумм?',
            options: ['FLOAT / REAL', 'NUMERIC(12, 2)', 'TEXT', 'BOOLEAN'],
            correctIndex: 1,
            explanation: 'Числа с плавающей точкой дают ошибки округления; для финансов используют точный NUMERIC.',
          },
          {
            id: 'q-pg-1-2',
            question: 'Зачем нужен составной UNIQUE (student_id, lesson_id) в таблице прогресса?',
            options: [
              'Чтобы запретить дубликаты записей даже при параллельных запросах',
              'Чтобы разрешить NULL в первичном ключе',
              'Чтобы удалить старые строки',
              'Для сортировки по алфавиту',
            ],
            correctIndex: 0,
            explanation: 'Уникальное ограничение на уровне СУБД атомарно защищает от дублей при race condition.',
          },
          {
            id: 'q-pg-1-3',
            question: 'Какой тип времени рекомендуется для событий в распределённых веб-приложениях?',
            options: ['VARCHAR(20)', 'TIMESTAMPTZ', 'INT', 'DATE'],
            correctIndex: 1,
            explanation: 'TIMESTAMPTZ хранит момент времени однозначно в UTC и корректно конвертируется под часовой пояс клиента.',
          },
        ],
      },
      {
        id: 'pg-2',
        order: 2,
        moduleTitle: 'Модуль 2 · Индексы и планы',
        title: 'Чтение EXPLAIN ANALYZE и создание индексов',
        durationMin: 20,
        videoDurationSec: 360,
        summaryIntro:
          'Оптимизация SQL всегда начинается с замера. Команда EXPLAIN (ANALYZE, BUFFERS) показывает реальный план выполнения запроса, количество прочитанных страниц и разницу между Seq Scan и Index Scan.',
        keyTakeaways: [
          'В составном индексе (a, b) порядок колонок критичен — фильтрация по равенству идёт раньше диапазона.',
          'На работающей таблице в production создавайте индексы через CREATE INDEX CONCURRENTLY.',
          'Не создавайте лишние индексы на каждую колонку — каждый индекс замедляет INSERT/UPDATE.',
        ],
        chapters: [
          {
            timeSec: 0,
            label: '00:00 · Seq Scan vs Index Scan',
            slideTitle: 'Как планировщик выбирает путь',
            slidePoints: [
              'На маленькой таблице Seq Scan может быть быстрее индекса',
              'На миллионах строк точечный Index Scan снижает задержку на порядки',
            ],
            codePreview: `EXPLAIN (ANALYZE, BUFFERS)\nSELECT * FROM enrollments WHERE student_id = 42;`,
          },
          {
            timeSec: 185,
            label: '03:05 · Индексы без простоя',
            slideTitle: 'CREATE INDEX CONCURRENTLY',
            slidePoints: [
              'Обычный CREATE INDEX блокирует запись в таблицу',
              'CONCURRENTLY строит индекс онлайн без простоя сервиса',
            ],
            codePreview: `CREATE INDEX CONCURRENTLY idx_enrollments_student\nON enrollments (student_id);`,
          },
        ],
        quiz: [
          {
            id: 'q-pg-2-1',
            question: 'Какая команда позволяет создать индекс в PostgreSQL без блокировки записи в таблицу?',
            options: [
              'CREATE FAST INDEX',
              'CREATE INDEX CONCURRENTLY',
              'ALTER TABLE LOCK',
              'DROP INDEX CASCADE',
            ],
            correctIndex: 1,
            explanation: 'CONCURRENTLY строит индекс в два прохода, не мешая параллельным INSERT/UPDATE/DELETE.',
          },
          {
            id: 'q-pg-2-2',
            question: 'Какая команда показывает фактическое время и прочитанные буферы выполнения SQL-запроса?',
            options: ['SHOW TABLES', 'EXPLAIN (ANALYZE, BUFFERS)', 'SELECT VERSION()', 'VACUUM FULL'],
            correctIndex: 1,
            explanation: 'EXPLAIN (ANALYZE, BUFFERS) реально исполняет запрос и выводит точные метрики каждого узла плана.',
          },
          {
            id: 'q-pg-2-3',
            question: 'Какой побочный эффект у слишком большого количества неиспользуемых индексов?',
            options: [
              'Ускоряется INSERT',
              'Замедляются операции записи (INSERT/UPDATE/DELETE) и растёт расход диска',
              'Отключаются транзакции',
              'Никакого эффекта нет',
            ],
            correctIndex: 1,
            explanation: 'При каждом изменении данных PostgreSQL обязан поддерживать актуальность всех индексов таблицы.',
          },
        ],
      },
      {
        id: 'pg-3',
        order: 3,
        moduleTitle: 'Модуль 3 · Надёжность',
        title: 'Транзакции, ACID и резервное копирование',
        durationMin: 15,
        videoDurationSec: 300,
        summaryIntro:
          'Транзакция гарантирует, что набор связанных операций (например, списание попытки и выдача сертификата) либо выполнится целиком, либо полностью откатится.',
        keyTakeaways: [
          'Держите транзакции короткими — не делайте внутри них HTTP-вызовы во внешние сервисы.',
          'Проверяйте резервные копии pg_dump регулярным тестовым восстановлением.',
          'Используйте параметризованные запросы — никогда не склеивайте SQL через f-строки.',
        ],
        chapters: [
          {
            timeSec: 0,
            label: '00:00 · Короткие транзакции',
            slideTitle: 'BEGIN ... COMMIT без внешних запросов',
            slidePoints: [
              'Долгая транзакция держит блокировки и мешает autovacuum',
              'Сначала вызовите внешний API, затем обновите БД за миллисекунды',
            ],
            codePreview: `BEGIN;\nUPDATE accounts SET balance = balance - 100 WHERE id = 1;\nCOMMIT;`,
          },
          {
            timeSec: 150,
            label: '02:30 · Защита от SQL-инъекций',
            slideTitle: 'Только параметризованные запросы',
            slidePoints: [
              'Плейсхолдеры $1, $2 отделяют данные от текста SQL-команды',
              'Ввод пользователя никогда не интерпретируется как SQL',
            ],
            codePreview: `SELECT * FROM courses WHERE slug = $1;`,
          },
        ],
        quiz: [
          {
            id: 'q-pg-3-1',
            question: 'Почему внутри транзакции БД не следует выполнять долгие внешние HTTP-запросы?',
            options: [
              'Транзакция удерживает соединение из пула и блокировки, снижая пропускную способность',
              'PostgreSQL автоматически переводит HTTP в HTTPS',
              'SQL не работает при включённом интернете',
              'Внешние запросы удаляют индексы',
            ],
            correctIndex: 0,
            explanation: 'Удержание транзакции во время сетевых ожиданий быстро исчерпывает пул соединений.',
          },
          {
            id: 'q-pg-3-2',
            question: 'Какой главный способ защиты от SQL-инъекций?',
            options: [
              'Скрывать названия таблиц в комментариях',
              'Использовать параметризованные запросы (placeholders / ORM bindings)',
              'Писать SQL большими буквами',
              'Отключить индекс',
            ],
            correctIndex: 1,
            explanation: 'Параметризация передаёт пользовательский ввод строго как значение, а не часть исполняемого SQL.',
          },
          {
            id: 'q-pg-3-3',
            question: 'Как убедиться, что резервная копия базы данных действительно рабочая?',
            options: [
              'Просто проверить размер файла глазами',
              'Регулярно выполнять тестовое восстановление (restore drill) в изолированную среду',
              'Переименовать файл в .bak',
              'Не проверять до аварии',
            ],
            correctIndex: 1,
            explanation: 'Непроверенный бэкап может оказаться повреждённым — достоверность подтверждает только restore drill.',
          },
        ],
      },
    ],
  },
  {
    id: 'git-devops-workflow',
    slug: 'git-devops-workflow',
    title: 'Git, GitHub Actions и CI/CD для команд',
    subtitle:
      'Чистая история коммитов, Pull Request workflow, автоматические проверки качества и деплой на GitHub Pages.',
    category: 'DevOps',
    level: 'Продвинутый',
    accentHue: '#4338ca',
    durationHours: 9,
    studentsCount: 1120,
    rating: 4.7,
    instructor: {
      name: 'Ерлан Жумабаев',
      role: 'Platform / DevOps Engineer',
      experience: '8 лет в CI/CD и облачной инфраструктуре',
    },
    tags: ['Git', 'GitHub Actions', 'CI/CD', 'Docker'],
    outcomes: [
      'Формировать атомарные коммиты по Conventional Commits',
      'Настраивать автоматический CI (lint, typecheck, build) на каждый PR',
      'Публиковать фронтенд-приложения на GitHub Pages за один push',
    ],
    initialReviews: [
      {
        id: 'rev-git-1',
        author: 'Нурсултан Абишев',
        role: 'Fullstack Student',
        rating: 5,
        date: '5 декабря 2026',
        comment:
          'Наконец перестал делать один коммит «final fix 2». Workflow для GitHub Pages настроил за 5 минут.',
      },
    ],
    lessons: [
      {
        id: 'git-1',
        order: 1,
        moduleTitle: 'Модуль 1 · История и ветки',
        title: 'Атомарные коммиты и Conventional Commits',
        durationMin: 14,
        videoDurationSec: 270,
        summaryIntro:
          'Понятная история Git — это страховка команды. Один логический шаг = один коммит с префиксом feat:, fix:, chore:, docs:. Такой коммит легко ревьюить и при необходимости откатить через git revert.',
        keyTakeaways: [
          'Никогда не коммитьте секреты (.env, ключи) и артефакты сборки (node_modules, dist).',
          'Используйте осмысленные сообщения: feat: add interactive lesson quiz engine.',
          'Проверяйте git status и git diff --staged перед каждым коммитом.',
        ],
        chapters: [
          {
            timeSec: 0,
            label: '00:00 · Префиксы коммитов',
            slideTitle: 'feat, fix, refactor, docs, chore',
            slidePoints: [
              'История читается как хронология развития продукта',
              'Автоматически генерируется CHANGELOG',
            ],
            codePreview: `git commit -m "feat: add student certificate preview"`,
          },
          {
            timeSec: 135,
            label: '02:15 · .gitignore и гигиена репозитория',
            slideTitle: 'Только исходный код в Git',
            slidePoints: [
              'node_modules/ и .env всегда в .gitignore',
              'Секреты передаются через GitHub Secrets, а не в коде',
            ],
            codePreview: `# .gitignore\nnode_modules/\ndist/\n.env`,
          },
        ],
        quiz: [
          {
            id: 'q-git-1-1',
            question: 'Какой префикс Conventional Commits используют при добавлении новой пользовательской функции?',
            options: ['fix:', 'feat:', 'style:', 'ci:'],
            correctIndex: 1,
            explanation: 'feat: обозначает новую функциональность (feature), а fix: — исправление ошибки.',
          },
          {
            id: 'q-git-1-2',
            question: 'Какие файлы обязательно добавлять в .gitignore в JS/TS-проекте?',
            options: ['src/App.tsx и package.json', 'node_modules/, dist/ и .env', 'README.md', 'index.html'],
            correctIndex: 1,
            explanation: 'Зависимости, собранные артефакты и локальные секреты не должны попадать в историю Git.',
          },
          {
            id: 'q-git-1-3',
            question: 'Какая команда безопасно отменяет опубликованный коммит, создавая новый обратный коммит?',
            options: ['git push --force', 'git revert <hash>', 'rm -rf .git', 'git init'],
            correctIndex: 1,
            explanation: 'git revert сохраняет историю чистой и не переписывает общую ветку.',
          },
        ],
      },
      {
        id: 'git-2',
        order: 2,
        moduleTitle: 'Модуль 2 · Автоматизация',
        title: 'GitHub Actions: проверки и автодеплой Pages',
        durationMin: 18,
        videoDurationSec: 340,
        summaryIntro:
          'GitHub Actions запускает проверки типов, сборку и публикацию автоматически при каждом пуше в main. Выдавайте workflow минимально необходимые права (permissions) и фиксируйте версии экшенов.',
        keyTakeaways: [
          'Задавайте явный блок permissions (например, pages: write, id-token: write).',
          'Используйте npm ci для воспроизводимой установки строго по package-lock.json.',
          'Разделяйте job build и job deploy для прозрачной диагностики.',
        ],
        chapters: [
          {
            timeSec: 0,
            label: '00:00 · Анатомия workflow YAML',
            slideTitle: 'on -> permissions -> jobs',
            slidePoints: [
              'Триггер on: push в ветку main',
              'Кэш npm ускоряет повторные сборки в разы',
            ],
            codePreview: `permissions:\n  contents: read\n  pages: write\n  id-token: write`,
          },
          {
            timeSec: 170,
            label: '02:50 · npm ci вместо npm install',
            slideTitle: 'Воспроизводимость на сервере сборки',
            slidePoints: [
              'npm ci строго следует package-lock.json и быстрее работает в CI',
              'Сразу падает при рассинхронизации lock-файла',
            ],
            codePreview: `- run: npm ci\n- run: npm run build`,
          },
        ],
        quiz: [
          {
            id: 'q-git-2-1',
            question: 'Почему в CI/CD предпочитают npm ci вместо npm install?',
            options: [
              'npm ci устанавливает точные версии из package-lock.json и обеспечивает воспроизводимость',
              'npm ci не требует package.json',
              'npm install работает только на Windows',
              'npm ci автоматически пишет тесты',
            ],
            correctIndex: 0,
            explanation: 'npm ci делает чистую детерминированную установку строго по lock-файлу.',
          },
          {
            id: 'q-git-2-2',
            question: 'Зачем явно указывать блок permissions в GitHub Actions?',
            options: [
              'Принцип наименьших привилегий ограничивает токен только нужными действиями',
              'Без него нельзя писать комментарии в YAML',
              'Он ускоряет CSS',
              'Он отключает HTTPS',
            ],
            correctIndex: 0,
            explanation: 'Минимальные права GITHUB_TOKEN снижают риски безопасности при компрометации шага.',
          },
          {
            id: 'q-git-2-3',
            question: 'В какой папке проекта хранятся файлы workflow GitHub Actions?',
            options: ['.github/workflows/', 'src/actions/', 'public/ci/', 'node_modules/actions/'],
            correctIndex: 0,
            explanation: 'GitHub автоматически обнаруживает YAML-файлы в каталоге .github/workflows/.',
          },
        ],
      },
      {
        id: 'git-3',
        order: 3,
        moduleTitle: 'Модуль 3 · Безопасность релизов',
        title: 'Чек-лист перед сдачей и откаты релизов',
        durationMin: 13,
        videoDurationSec: 250,
        summaryIntro:
          'Перед публикацией любого релиза проверьте: чистую сборку, отсутствие ошибок в консоли браузера, работоспособность на мобильном экране и наличие понятного README с инструкцией запуска.',
        keyTakeaways: [
          'Проверьте живой URL после деплоя — не ограничивайтесь локальным localhost.',
          'Убедитесь, что все ключевые пользовательские сценарии работают в инкогнито.',
          'Держите README.md актуальным: стек, запуск, фичи и ссылка на демо.',
        ],
        chapters: [
          {
            timeSec: 0,
            label: '00:00 · Smoke-тест после деплоя',
            slideTitle: '5 минут проверки спасают от 90% проблем',
            slidePoints: [
              'Откройте production URL и пройдите ключевой сценарий целиком',
              'Откройте DevTools -> Console и Network, убедитесь в отсутствии 404/ошибок',
            ],
            codePreview: `1. Главная -> Каталог\n2. Курс -> Урок -> Тест\n3. Прогресс в ЛК + Сертификат`,
          },
          {
            timeSec: 120,
            label: '02:00 · Документация проекта',
            slideTitle: 'README как визитная карточка',
            slidePoints: [
              'Опишите цель проекта, реализованные страницы и команды запуска',
              'Укажите ссылку на живой деплой',
            ],
            codePreview: `npm install\nnpm run dev\nnpm run build`,
          },
        ],
        quiz: [
          {
            id: 'q-git-3-1',
            question: 'Что нужно обязательно проверить сразу после деплоя на GitHub Pages?',
            options: [
              'Только цвет иконки VS Code',
              'Живой URL: загрузку ассетов, отсутствие ошибок в Console и главный пользовательский сценарий',
              'Удалить локальный репозиторий',
              'Переписать package-lock.json вручную',
            ],
            correctIndex: 1,
            explanation: 'Smoke-проверка на боевом URL сразу выявляет сломанные пути ассетов и проблемы роутинга.',
          },
          {
            id: 'q-git-3-2',
            question: 'Зачем проверять приложение на мобильной ширине (375px)?',
            options: [
              'Чтобы убедиться в отсутствии горизонтального скролла и наложения элементов',
              'Потому что на десктопе CSS не работает',
              'Чтобы уменьшить количество коммитов',
              'Это нужно только для iOS-игр',
            ],
            correctIndex: 0,
            explanation: 'Адаптивность и удобство на узких экранах — базовый критерий качества современного веба.',
          },
          {
            id: 'q-git-3-3',
            question: 'Что должно быть в качественном README.md проекта?',
            options: [
              'Пароли от базы данных',
              'Описание функционала, стек, команды локального запуска и ссылка на демо',
              'Копия всей папки node_modules',
              'Один заголовок без текста',
            ],
            correctIndex: 1,
            explanation: 'Понятный README позволяет быстро запустить и оценить проект любому разработчику или преподавателю.',
          },
        ],
      },
    ],
  },
  {
    id: 'typescript-algorithms',
    slug: 'typescript-algorithms',
    title: 'Алгоритмы и структуры данных на TypeScript',
    subtitle:
      'Оценка сложности Big-O, хэш-таблицы, графы, поиск и практические паттерны для технических собеседований.',
    category: 'Frontend',
    level: 'Продвинутый',
    accentHue: '#b45309',
    durationHours: 16,
    studentsCount: 870,
    rating: 4.9,
    instructor: {
      name: 'Диас Каримов',
      role: 'Senior Algorithms Mentor',
      experience: 'Призёр ICPC, 6 лет в BigTech',
    },
    tags: ['TypeScript', 'Big-O', 'Структуры данных', 'Собеседования'],
    outcomes: [
      'Оценивать временную и пространственную сложность кода',
      'Применять Map/Set и два указателя вместо вложенных циклов O(n²)',
      'Решать задачи на обход деревьев и графов (BFS/DFS)',
    ],
    initialReviews: [
      {
        id: 'rev-alg-1',
        author: 'Айгерим Толегенова',
        role: 'Frontend Developer',
        rating: 5,
        date: '2 декабря 2026',
        comment:
          'Очень наглядные слайды с разбором сложности! Задачи на Map и два указателя наконец стали интуитивными.',
      },
    ],
    lessons: [
      {
        id: 'alg-1',
        order: 1,
        moduleTitle: 'Модуль 1 · Сложность',
        title: 'Big-O, Map и Set: от O(n²) к O(n)',
        durationMin: 18,
        videoDurationSec: 340,
        summaryIntro:
          'Замена повторных вызовов array.includes() внутри цикла на Set или Map мгновенно превращает квадратичный алгоритм O(n²) в линейный O(n), что критично на списках от нескольких тысяч элементов.',
        keyTakeaways: [
          'Поиск в Set/Map выполняется в среднем за O(1), а в массиве — за O(n).',
          'Всегда оценивайте и время, и дополнительную память (Space Complexity).',
          'Для сортировки встроенный Array.prototype.sort работает за O(n log n).',
        ],
        codeExample: {
          language: 'ts',
          caption: 'Поиск пересечения двух массивов за O(n + m)',
          code: `export function intersect(a: string[], b: string[]): string[] {
  const lookup = new Set(b);
  return a.filter((item) => lookup.has(item));
}`,
        },
        chapters: [
          {
            timeSec: 0,
            label: '00:00 · Почему O(n²) опасен на клиенте',
            slideTitle: '10 000 элементов = 100 000 000 операций',
            slidePoints: [
              'Вложенные циклы замораживают главный поток браузера',
              'Set даёт проверку принадлежности за O(1)',
            ],
            codePreview: `const completedSet = new Set(completedIds);\ncompletedSet.has(lessonId); // O(1)`,
          },
          {
            timeSec: 170,
            label: '02:50 · Паттерн частотного словаря',
            slideTitle: 'Map для подсчёта и группировки',
            slidePoints: [
              'Группировка курсов по категориям за один проход',
              'Чистая типизация через Map<string, number>',
            ],
            codePreview: `const freq = new Map<string, number>();\nfreq.set(key, (freq.get(key) ?? 0) + 1);`,
          },
        ],
        quiz: [
          {
            id: 'q-alg-1-1',
            question: 'Какова средняя временная сложность проверки наличия элемента в Set (set.has(x))?',
            options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
            correctIndex: 0,
            explanation: 'Set основан на хэш-таблице, поэтому операция has в среднем выполняется за константное время O(1).',
          },
          {
            id: 'q-alg-1-2',
            question: 'Какую сложность имеет цикл for по массиву длины n, внутри которого вызывается array.includes() по массиву длины n?',
            options: ['O(1)', 'O(n)', 'O(n²)', 'O(log n)'],
            correctIndex: 2,
            explanation: 'На каждую из n итераций выполняется линейный поиск includes за O(n), итого O(n²).',
          },
          {
            id: 'q-alg-1-3',
            question: 'Какова типичная сложность сортировки массива из n элементов?',
            options: ['O(1)', 'O(n log n)', 'O(2^n)', 'O(n³)'],
            correctIndex: 1,
            explanation: 'Эффективные алгоритмы сортировки сравнением (Timsort/MergeSort) работают за O(n log n).',
          },
        ],
      },
      {
        id: 'alg-2',
        order: 2,
        moduleTitle: 'Модуль 2 · Деревья и графы',
        title: 'Обход в ширину (BFS) и в глубину (DFS)',
        durationMin: 19,
        videoDurationSec: 360,
        summaryIntro:
          'DOM-дерево браузера, вложенное меню категорий и зависимости уроков — всё это деревья и графы. BFS использует очередь и находит кратчайший путь, а DFS использует стек/рекурсию.',
        keyTakeaways: [
          'BFS (очередь) обходит граф по уровням и находит минимальное число шагов.',
          'DFS (стек/рекурсия) удобен для проверки циклов и обхода вложенных структур.',
          'В графах с циклами обязательно храните Set посещённых вершин visited.',
        ],
        chapters: [
          {
            timeSec: 0,
            label: '00:00 · BFS vs DFS',
            slideTitle: 'Очередь против стека',
            slidePoints: [
              'BFS: уровень за уровнем, кратчайший путь в невзвешенном графе',
              'DFS: идём до упора вглубь, затем возвращаемся',
            ],
            codePreview: `const visited = new Set<string>();\nconst queue = [startNode];`,
          },
          {
            timeSec: 180,
            label: '03:00 · Защита от бесконечных циклов',
            slideTitle: 'Множество visited',
            slidePoints: [
              'Помечайте вершину посещённой при добавлении в очередь',
              'Без visited граф с циклом приведёт к зависанию',
            ],
            codePreview: `if (visited.has(next)) continue;\nvisited.add(next);`,
          },
        ],
        quiz: [
          {
            id: 'q-alg-2-1',
            question: 'Какая структура данных лежит в основе классического обхода в ширину (BFS)?',
            options: ['Очередь (FIFO)', 'Стек (LIFO)', 'Случайный массив', 'Бинарная куча'],
            correctIndex: 0,
            explanation: 'Очередь гарантирует, что сначала обрабатываются все соседи текущего уровня, и лишь затем следующего.',
          },
          {
            id: 'q-alg-2-2',
            question: 'Зачем при обходе графа хранят множество visited?',
            options: [
              'Чтобы не зациклиться и не посещать одну вершину повторно',
              'Чтобы отсортировать вершины по имени',
              'Чтобы сжать память в 10 раз',
              'В графах visited не нужен',
            ],
            correctIndex: 0,
            explanation: 'Граф может содержать циклы, и без контроля посещённых вершин алгоритм зациклится.',
          },
          {
            id: 'q-alg-2-3',
            question: 'Какой алгоритм находит кратчайший путь по количеству рёбер в невзвешенном графе?',
            options: ['BFS (поиск в ширину)', 'Пузырьковая сортировка', 'Бинарный поиск', 'Линейная регрессия'],
            correctIndex: 0,
            explanation: 'BFS расширяется волнами по расстоянию от старта, поэтому впервые достигает цели за минимум рёбер.',
          },
        ],
      },
      {
        id: 'alg-3',
        order: 3,
        moduleTitle: 'Модуль 3 · Оптимизация поиска',
        title: 'Бинарный поиск и два указателя',
        durationMin: 16,
        videoDurationSec: 310,
        summaryIntro:
          'Если данные отсортированы или монотонны, бинарный поиск сокращает область поиска вдвое на каждом шаге — миллион записей проверяется всего за 20 шагов.',
        keyTakeaways: [
          'Бинарный поиск работает за O(log n), но требует отсортированных данных или монотонного условия.',
          'Два указателя позволяют обрабатывать отсортированный массив за O(n) без дополнительной памяти.',
          'Проверяйте граничные случаи: пустой массив, один элемент, элемент меньше минимума.',
        ],
        chapters: [
          {
            timeSec: 0,
            label: '00:00 · Инвариант бинарного поиска',
            slideTitle: 'Делим отрезок пополам за O(log n)',
            slidePoints: [
              'left = 0, right = arr.length - 1',
              'mid = left + Math.floor((right - left) / 2)',
            ],
            codePreview: `while (left <= right) {\n  const mid = left + ((right - left) >> 1);\n  if (arr[mid] === target) return mid;\n}`,
          },
          {
            timeSec: 155,
            label: '02:35 · Два указателя',
            slideTitle: 'Движение навстречу или скользящее окно',
            slidePoints: [
              'Решает задачи на палиндромы, пары с заданной суммой и подмассивы',
              'Работает за один проход O(n) и O(1) по памяти',
            ],
            codePreview: `let l = 0, r = nums.length - 1;\nwhile (l < r) { ... }`,
          },
        ],
        quiz: [
          {
            id: 'q-alg-3-1',
            question: 'Какое обязательное условие нужно для классического бинарного поиска в массиве?',
            options: [
              'Массив должен быть отсортирован',
              'Длина массива должна быть чётной',
              'Все элементы должны быть строками',
              'Массив не может содержать числа меньше нуля',
            ],
            correctIndex: 0,
            explanation: 'Без упорядоченности невозможно отбросить половину массива на основе сравнения со средним элементом.',
          },
          {
            id: 'q-alg-3-2',
            question: 'Примерно сколько шагов нужно бинарному поиску для массива из 1 000 000 элементов?',
            options: ['Около 20 шагов', '500 000 шагов', '1 000 000 шагов', '2 шага'],
            correctIndex: 0,
            explanation: '2^20 = 1 048 576, поэтому достаточно не более 20 делений пополам.',
          },
          {
            id: 'q-alg-3-3',
            question: 'Какую сложность по времени обычно даёт метод двух указателей на отсортированном массиве?',
            options: ['O(n)', 'O(n²)', 'O(2^n)', 'O(n!)'],
            correctIndex: 0,
            explanation: 'Оба указателя проходят массив не более одного раза, давая линейное время O(n).',
          },
        ],
      },
    ],
  },
];

export const ALL_CATEGORIES = ['Все', 'Frontend', 'Backend', 'Дизайн', 'Базы данных', 'DevOps'] as const;
export const ALL_LEVELS = ['Все уровни', 'Начальный', 'Средний', 'Продвинутый'] as const;

export function getCourseById(courseId: string): Course | undefined {
  return COURSES.find((c) => c.id === courseId);
}

export function getLessonById(course: Course, lessonId: string) {
  return course.lessons.find((l) => l.id === lessonId);
}
