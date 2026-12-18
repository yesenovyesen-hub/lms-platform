import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Download,
  FileText,
  Lock,
  Music,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Sparkles,
  StickyNote,
  Subtitles,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { openAiMentor } from '../components/AiMentorWidget';
import { CodeHighlight } from '../components/CodeHighlight';
import { PomodoroTimer } from '../components/PomodoroTimer';
import { ProgressBar } from '../components/ProgressBar';
import { useLms } from '../context/LmsContext';
import { getCourseById, getLessonById } from '../data/courses';
import { getChapterScript } from '../data/lessonNarrations';
import { useChillVoiceover } from '../hooks/useChillVoiceover';

function formatTime(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const PLAYBACK_STORAGE_KEY = 'potok-lms-playback-v1';

function readSavedTime(lessonId: string | undefined, maxSec: number): number {
  if (!lessonId) return 0;
  try {
    const raw = localStorage.getItem(PLAYBACK_STORAGE_KEY);
    if (!raw) return 0;
    const map = JSON.parse(raw) as Record<string, number>;
    const val = Number(map[lessonId]);
    if (Number.isFinite(val) && val > 0 && val < maxSec - 3) return Math.floor(val);
  } catch {
    // ignore storage errors
  }
  return 0;
}

function saveLessonTime(lessonId: string, sec: number) {
  try {
    const raw = localStorage.getItem(PLAYBACK_STORAGE_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, number>) : {};
    map[lessonId] = Math.floor(sec);
    localStorage.setItem(PLAYBACK_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

export function LessonPlayerPage() {
  const { courseId, lessonId } = useParams();
  const course = courseId ? getCourseById(courseId) : undefined;
  const lesson = course && lessonId ? getLessonById(course, lessonId) : undefined;

  const {
    state,
    isLessonCompleted,
    isLessonUnlocked,
    getCourseProgress,
    saveLessonNote,
    addLessonBookmark,
    removeLessonBookmark,
    markLastVisited,
  } = useLms();

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSec, setCurrentSec] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [activeTab, setActiveTab] = useState<'summary' | 'notes'>('summary');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setIsPlaying(false);
    setCurrentSec(lesson ? readSavedTime(lesson.id, lesson.videoDurationSec) : 0);
    setCopied(false);
  }, [courseId, lessonId, lesson]);

  useEffect(() => {
    if (!lesson) return;
    saveLessonTime(lesson.id, currentSec >= lesson.videoDurationSec - 2 ? 0 : currentSec);
  }, [lesson, currentSec]);

  const unlocked = course && lesson ? isLessonUnlocked(course, lesson.id) : false;

  useEffect(() => {
    if (course && lesson && unlocked) {
      markLastVisited(course.id, lesson.id);
    }
  }, [course, lesson, markLastVisited, unlocked]);

  useEffect(() => {
    if (!isPlaying || !lesson) return;
    const interval = window.setInterval(() => {
      setCurrentSec((prev) => {
        if (prev + speed >= lesson.videoDurationSec) {
          setIsPlaying(false);
          return lesson.videoDurationSec;
        }
        return prev + speed;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isPlaying, lesson, speed]);

  const { currentChapter, currentChapterIndex } = useMemo(() => {
    if (!lesson || lesson.chapters.length === 0) {
      return { currentChapter: null, currentChapterIndex: 0 };
    }
    let idx = 0;
    for (let i = 0; i < lesson.chapters.length; i += 1) {
      if (currentSec >= lesson.chapters[i].timeSec) idx = i;
    }
    return { currentChapter: lesson.chapters[idx], currentChapterIndex: idx };
  }, [currentSec, lesson]);

  const chapterCues = useMemo(() => {
    if (!course || !lesson) return [];
    return getChapterScript(course, lesson, currentChapterIndex);
  }, [course, lesson, currentChapterIndex]);

  const { activeCue, activeCueIndex } = useMemo(() => {
    if (!currentChapter || chapterCues.length === 0) {
      return { activeCue: null, activeCueIndex: -1 };
    }
    const offset = Math.max(0, currentSec - currentChapter.timeSec);
    let idx = chapterCues.length - 1;
    for (let i = 0; i < chapterCues.length; i += 1) {
      if (offset >= chapterCues[i].startOffsetSec && offset < chapterCues[i].endOffsetSec) {
        idx = i;
        break;
      }
    }
    return { activeCue: chapterCues[idx], activeCueIndex: idx };
  }, [chapterCues, currentChapter, currentSec]);

  const activeCueKey =
    lesson && activeCueIndex >= 0
      ? `${lesson.id}:${currentChapterIndex}:${activeCueIndex}`
      : null;

  const {
    isSupported: voiceSupported,
    isMuted,
    toggleMute,
    voiceName,
    availableRuVoices,
    selectedVoiceUri,
    setSelectedVoiceUri,
    isSpeaking,
    ambientOn,
    toggleAmbient,
  } = useChillVoiceover({
    activeText: activeCue?.text ?? null,
    cueKey: activeCueKey,
    isPlaying: isPlaying && unlocked,
    speed,
  });

  useEffect(() => {
    if (!lesson || !unlocked) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (document.querySelector('dialog[open]')) return;

      if (e.code === 'Space') {
        if (target && (target.tagName === 'BUTTON' || target.tagName === 'A')) return;
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurrentSec((s) => Math.max(0, s - 15));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCurrentSec((s) => Math.min(lesson.videoDurationSec, s + 15));
      } else if (!e.ctrlKey && !e.metaKey && !e.altKey && e.code === 'KeyM') {
        e.preventDefault();
        toggleMute();
      } else if (!e.ctrlKey && !e.metaKey && !e.altKey && e.code === 'KeyC') {
        e.preventDefault();
        setShowSubtitles((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lesson, toggleMute, unlocked]);

  if (!course || !lesson) {
    return (
      <section className="card" style={{ padding: '2.5rem', textAlign: 'center' }}>
        <h1 className="section-title">Урок не найден</h1>
        <p className="text-muted">Проверьте ссылку или выберите курс из каталога.</p>
        <Link to="/catalog" className="btn btn-primary">
          В каталог курсов
        </Link>
      </section>
    );
  }

  const lessonIndex = course.lessons.findIndex((l) => l.id === lesson.id);
  const prevLesson = lessonIndex > 0 ? course.lessons[lessonIndex - 1] : null;
  const nextLesson = lessonIndex < course.lessons.length - 1 ? course.lessons[lessonIndex + 1] : null;
  const completed = isLessonCompleted(lesson.id);
  const progress = getCourseProgress(course);
  const noteText = state.lessonNotes[lesson.id] ?? '';
  const bookmarks = state.lessonBookmarks[lesson.id] ?? [];

  const handleDownloadMarkdown = () => {
    const lines = [
      `# ${course.title} — Урок ${lesson.order}: ${lesson.title}`,
      '',
      `> Модуль: ${lesson.moduleTitle} · Длительность: ${lesson.durationMin} мин`,
      '',
      '## Конспект',
      lesson.summaryIntro,
      '',
      '## Ключевые тезисы',
      ...lesson.keyTakeaways.map((t) => `- ${t}`),
    ];
    if (lesson.codeExample) {
      lines.push(
        '',
        `## Пример кода: ${lesson.codeExample.caption}`,
        `\`\`\`${lesson.codeExample.language}`,
        lesson.codeExample.code,
        '```',
      );
    }
    if (bookmarks.length > 0) {
      lines.push(
        '',
        '## Таймкод-закладки',
        ...bookmarks.map((b) => `- **${formatTime(b.timeSec)}** — ${b.label}`),
      );
    }
    if (noteText.trim()) {
      lines.push('', '## Мои личные заметки', noteText.trim());
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lesson-${lesson.id}-notes.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!unlocked) {
    return (
      <div style={{ maxWidth: 680, marginInline: 'auto' }}>
        <section
          className="card"
          style={{
            padding: 'clamp(1.75rem, 4vw, 2.75rem)',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '1rem',
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: '16px',
              background: 'var(--warm-soft)',
              color: 'var(--warm-accent)',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <Lock size={26} />
          </div>
          <h1 className="section-title">Урок {lesson.order} пока заблокирован</h1>
          <p className="text-secondary" style={{ margin: 0, maxInlineSize: '50ch' }}>
            Чтобы открыть «{lesson.title}», сначала сдайте интерактивный тест предыдущего урока
            (порог прохождения — 70%).
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'center' }}>
            {prevLesson && (
              <Link
                to={`/course/${course.id}/lesson/${prevLesson.id}/quiz`}
                className="btn btn-primary"
              >
                <ClipboardCheck size={17} />
                Пройти тест урока {prevLesson.order}
              </Link>
            )}
            <Link to={`/course/${course.id}`} className="btn btn-secondary">
              <ArrowLeft size={16} />
              К программе курса
            </Link>
          </div>
        </section>
      </div>
    );
  }

  const handleCopyCode = async () => {
    if (!lesson.codeExample) return;
    try {
      await navigator.clipboard.writeText(lesson.codeExample.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <div>
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link to="/">Главная</Link>
        <span>/</span>
        <Link to="/catalog">Каталог</Link>
        <span>/</span>
        <Link to={`/course/${course.id}`}>{course.title}</Link>
        <span>/</span>
        <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Урок {lesson.order}</span>
      </nav>

      <div className="player-layout">
        {/* Main Lesson Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <span className="badge badge-accent">{lesson.moduleTitle}</span>
              <span className="badge badge-neutral tabular">{lesson.durationMin} мин</span>
              {completed && (
                <span className="badge badge-success">
                  <CheckCircle2 size={13} />
                  Урок пройден
                </span>
              )}
            </div>
            <h1 className="page-title" style={{ fontSize: 'clamp(1.45rem, 1.15rem + 1.2vw, 2.05rem)' }}>
              Урок {lesson.order}. {lesson.title}
            </h1>
          </div>

          {/* Interactive Video & Slide Player */}
          <section className="video-stage" aria-label="Плеер урока">
            <div className="video-canvas">
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <span
                  style={{
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    color: '#5eead4',
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                  }}
                >
                  Интерактивная видеолекция · {currentChapter?.label}
                </span>
                <span
                  className="tabular"
                  style={{
                    fontSize: '0.78rem',
                    padding: '0.2rem 0.65rem',
                    borderRadius: '999px',
                    background: isPlaying ? 'rgba(45, 212, 191, 0.2)' : 'rgba(148, 163, 184, 0.16)',
                    color: isPlaying ? '#5eead4' : '#cbd5e1',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                  }}
                >
                  {isPlaying && (
                    <span className="eq-bars" aria-hidden="true">
                      <span className="eq-bar" />
                      <span className="eq-bar" />
                      <span className="eq-bar" />
                      <span className="eq-bar" />
                    </span>
                  )}
                  {isPlaying ? 'Воспроизведение' : 'Пауза'} · {speed}x
                </span>
              </div>

              {currentChapter && (
                <div key={currentChapter.timeSec} className="video-slide-grid slide-fade">
                  <div>
                    <h2 style={{ margin: '0 0 0.75rem', fontSize: 'clamp(1.15rem, 1rem + 0.7vw, 1.45rem)', lineHeight: 1.25 }}>
                      {currentChapter.slideTitle}
                    </h2>
                    <ul style={{ margin: 0, paddingLeft: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.45rem', color: '#cbd5e1', fontSize: '0.92rem' }}>
                      {currentChapter.slidePoints.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                  </div>

                  {currentChapter.codePreview && (
                    <pre className="video-code-box">
                      <CodeHighlight code={currentChapter.codePreview} />
                    </pre>
                  )}
                </div>
              )}

              {/* Live Subtitles (CC) overlay bar */}
              {showSubtitles && activeCue && (
                <div
                  className={`subtitle-bar ${isSpeaking ? 'speaking' : ''}`}
                  role="region"
                  aria-label="Синхронизированные субтитры лекции"
                  aria-live="polite"
                >
                  <div className="subtitle-bar-head">
                    <span className="subtitle-instructor-badge">
                      <span
                        className={`speaking-pulse-dot ${isSpeaking ? 'active' : ''}`}
                        aria-hidden="true"
                      />
                      <span aria-hidden="true">🎙</span>
                      <span>{course.instructor.name}</span>
                    </span>
                    <span className="subtitle-meta">
                      {isMuted
                        ? 'Без звука · субтитры'
                        : !voiceSupported
                          ? 'Режим субтитров'
                          : isSpeaking
                            ? `Озвучка · ${voiceName}`
                            : isPlaying
                              ? `В эфире · ${voiceName}`
                              : `Озвучка готова · ${voiceName}`}
                    </span>
                  </div>
                  <p key={activeCue.text} className="subtitle-text subtitle-text-fade">
                    {activeCue.text}
                  </p>
                </div>
              )}

              {/* Chapter jump buttons */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                {lesson.chapters.map((ch) => {
                  const isCurrent = currentChapter?.timeSec === ch.timeSec;
                  return (
                    <button
                      key={ch.timeSec}
                      type="button"
                      onClick={() => setCurrentSec(ch.timeSec)}
                      style={{
                        border: `1px solid ${isCurrent ? '#2dd4bf' : 'rgba(148, 163, 184, 0.28)'}`,
                        background: isCurrent ? 'rgba(45, 212, 191, 0.18)' : 'rgba(15, 23, 42, 0.6)',
                        color: isCurrent ? '#ccfbf1' : '#cbd5e1',
                        borderRadius: '999px',
                        padding: '0.35rem 0.75rem',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                      }}
                    >
                      {ch.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="video-controls">
              <div className="scrubber-row">
                <span className="tabular" style={{ fontSize: '0.8rem', color: '#cbd5e1', minWidth: 42 }}>
                  {formatTime(currentSec)}
                </span>
                <input
                  id="lesson-scrubber"
                  name="scrubber"
                  type="range"
                  className="scrubber"
                  min={0}
                  max={lesson.videoDurationSec}
                  value={Math.min(lesson.videoDurationSec, Math.floor(currentSec))}
                  onChange={(e) => setCurrentSec(Number(e.target.value))}
                  aria-label="Шкала воспроизведения видео"
                />
                <span className="tabular" style={{ fontSize: '0.8rem', color: '#94a3b8', minWidth: 42 }}>
                  {formatTime(lesson.videoDurationSec)}
                </span>
              </div>

              <div className="controls-bar">
                <div className="controls-group">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      if (currentSec >= lesson.videoDurationSec) setCurrentSec(0);
                      setIsPlaying((p) => !p);
                    }}
                  >
                    {isPlaying ? <Pause size={15} /> : <Play size={15} />}
                    {isPlaying ? 'Пауза' : 'Смотреть'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ color: '#cbd5e1' }}
                    onClick={() => setCurrentSec((s) => Math.max(0, s - 15))}
                    aria-label="Назад на 15 секунд"
                  >
                    <RotateCcw size={15} /> -15с
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ color: '#cbd5e1' }}
                    onClick={() => setCurrentSec((s) => Math.min(lesson.videoDurationSec, s + 15))}
                    aria-label="Вперёд на 15 секунд"
                  >
                    +15с <RotateCw size={15} />
                  </button>
                </div>

                <div className="controls-group player-audio-controls">
                  <button
                    type="button"
                    className={`player-pill-btn ${!isMuted ? 'active' : ''}`}
                    onClick={toggleMute}
                    aria-pressed={!isMuted}
                    aria-label={isMuted ? 'Включить озвучку (M)' : 'Выключить озвучку (M)'}
                    title={isMuted ? 'Включить озвучку (M)' : 'Выключить озвучку (M)'}
                  >
                    {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                    <span>{isMuted ? 'Без звука' : 'Озвучка'}</span>
                  </button>

                  <button
                    type="button"
                    className={`player-pill-btn ${showSubtitles ? 'active' : ''}`}
                    onClick={() => setShowSubtitles((v) => !v)}
                    aria-pressed={showSubtitles}
                    aria-label={showSubtitles ? 'Скрыть субтитры (C)' : 'Показать субтитры (C)'}
                    title={showSubtitles ? 'Скрыть субтитры (C)' : 'Показать субтитры (C)'}
                  >
                    <Subtitles size={15} />
                    <span>CC</span>
                  </button>

                  <button
                    type="button"
                    className={`player-pill-btn ${ambientOn ? 'active' : ''}`}
                    onClick={toggleAmbient}
                    aria-pressed={ambientOn}
                    aria-label={ambientOn ? 'Выключить чилл-фон' : 'Включить мягкий чилл-фон'}
                    title="Мягкий Lo-Fi фон во время лекции"
                  >
                    <Music size={14} />
                    <span>Чилл-фон</span>
                  </button>

                  {availableRuVoices.length > 1 && (
                    <select
                      id="lesson-voice-select"
                      name="lessonVoice"
                      className="player-voice-select"
                      value={selectedVoiceUri}
                      onChange={(e) => setSelectedVoiceUri(e.target.value)}
                      aria-label="Выбор голоса озвучки"
                      title="Выбор голоса озвучки"
                    >
                      {availableRuVoices.map((voice) => (
                        <option key={voice.voiceURI} value={voice.voiceURI}>
                          {voice.label}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="controls-group">
                  <span className="player-hotkey-hint" aria-hidden="true">
                    Space · ←/→ · M · C
                  </span>
                  {[1, 1.25, 1.5, 2].map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => setSpeed(rate)}
                      className="tabular"
                      style={{
                        border: '1px solid var(--stage-border)',
                        background: speed === rate ? 'var(--stage-accent)' : 'transparent',
                        color: speed === rate ? 'var(--stage-bg-deep)' : 'var(--stage-muted)',
                        borderRadius: '6px',
                        padding: '0.25rem 0.5rem',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                      }}
                    >
                      {rate}x
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Lesson Summary + Personal Notes Tabs */}
          <section className="card" style={{ padding: 'clamp(1.25rem, 3vw, 1.75rem)' }}>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.65rem',
                borderBottom: '1px solid var(--border-subtle)',
                marginBottom: 'var(--space-5)',
              }}
            >
              <div className="tab-bar" role="tablist" style={{ borderBottom: 'none', marginBottom: 0 }}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'summary'}
                  className={`tab-btn ${activeTab === 'summary' ? 'active' : ''}`}
                  onClick={() => setActiveTab('summary')}
                >
                  <FileText size={16} />
                  Конспект урока
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'notes'}
                  className={`tab-btn ${activeTab === 'notes' ? 'active' : ''}`}
                  onClick={() => setActiveTab('notes')}
                >
                  <StickyNote size={16} />
                  Мои заметки {noteText.trim() || bookmarks.length > 0 ? '•' : ''}
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', paddingBottom: '0.45rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => openAiMentor(`Объясни урок «${lesson.title}» простыми словами`)}
                >
                  <Sparkles size={14} style={{ color: 'var(--accent-primary)' }} />
                  Спросить AI
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleDownloadMarkdown}
                  title="Скачать конспект, код и ваши заметки в Markdown"
                >
                  <Download size={14} />
                  Конспект .md
                </button>
              </div>
            </div>

            {activeTab === 'summary' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <p style={{ margin: 0, fontSize: '0.98rem', maxInlineSize: '70ch' }}>
                  {lesson.summaryIntro}
                </p>

                <div>
                  <h3 className="card-title" style={{ marginBottom: '0.65rem' }}>
                    Ключевые тезисы для теста
                  </h3>
                  <ul
                    style={{
                      margin: 0,
                      paddingLeft: '1.25rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.5rem',
                    }}
                    className="text-secondary"
                  >
                    {lesson.keyTakeaways.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>

                {lesson.codeExample && (
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        marginBottom: '0.5rem',
                      }}
                    >
                      <span className="text-muted" style={{ fontSize: '0.84rem', fontWeight: 700 }}>
                        {lesson.codeExample.caption} ({lesson.codeExample.language})
                      </span>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={handleCopyCode}>
                        {copied ? <Check size={14} /> : <Copy size={14} />}
                        {copied ? 'Скопировано' : 'Копировать'}
                      </button>
                    </div>
                    <pre className="code-block">
                      <CodeHighlight code={lesson.codeExample.code} />
                    </pre>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem' }}>
                  <label
                    htmlFor="lesson-note-area"
                    className="text-secondary"
                    style={{ fontSize: '0.9rem', fontWeight: 600 }}
                  >
                    Заметки и таймкоды автоматически сохраняются в браузере.
                  </label>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      const stamp = formatTime(currentSec);
                      addLessonBookmark(
                        lesson.id,
                        currentSec,
                        currentChapter?.slideTitle ?? `Момент ${stamp}`,
                      );
                      const prefix = noteText.trim() ? `${noteText}\n` : '';
                      saveLessonNote(
                        lesson.id,
                        `${prefix}[${stamp}] ${currentChapter?.slideTitle ?? 'Важный момент'} — `,
                      );
                    }}
                  >
                    <Bookmark size={14} style={{ color: 'var(--accent-primary)' }} />
                    + Таймкод ({formatTime(currentSec)})
                  </button>
                </div>

                {bookmarks.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                    {bookmarks.map((bm) => (
                      <div key={bm.id} className="timecode-pill">
                        <button
                          type="button"
                          className="timecode-jump"
                          onClick={() => setCurrentSec(bm.timeSec)}
                          title={`Перемотать на ${formatTime(bm.timeSec)}`}
                        >
                          <span className="tabular" style={{ fontWeight: 800, color: 'var(--accent-primary)' }}>
                            {formatTime(bm.timeSec)}
                          </span>
                          <span>{bm.label}</span>
                        </button>
                        <button
                          type="button"
                          className="timecode-remove"
                          onClick={() => removeLessonBookmark(lesson.id, bm.id)}
                          aria-label={`Удалить закладку ${formatTime(bm.timeSec)}`}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <textarea
                  id="lesson-note-area"
                  name="lessonNote"
                  className="field-textarea"
                  style={{ minHeight: 160 }}
                  value={noteText}
                  onChange={(e) => saveLessonNote(lesson.id, e.target.value)}
                  placeholder="Например: запомнить разницу между discriminated union и boolean-флагами..."
                />
                <div className="text-muted tabular" style={{ fontSize: '0.8rem' }}>
                  Символов: {noteText.length} · Закладок: {bookmarks.length} · Сохранено локально
                </div>
              </div>
            )}
          </section>

          {/* Quiz Call-To-Action */}
          <section
            className="card"
            style={{
              padding: '1.35rem 1.5rem',
              background: 'var(--accent-soft)',
              borderColor: 'var(--accent-soft-border)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
            }}
          >
            <div>
              <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--accent-primary)' }}>
                {completed
                  ? 'Тест по этому уроку уже сдан!'
                  : nextLesson
                    ? `Сдайте тест, чтобы открыть урок ${nextLesson.order}`
                    : 'Финальный тест курса — откроет сертификат!'}
              </div>
              <div className="text-secondary" style={{ fontSize: '0.9rem', marginTop: '0.2rem' }}>
                В тесте {lesson.quiz.length} вопроса по конспекту урока. Для зачёта нужно ≥ 70%.
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
              <Link
                to={`/course/${course.id}/lesson/${lesson.id}/quiz`}
                className="btn btn-primary"
              >
                <ClipboardCheck size={17} />
                {completed ? 'Пройти тест ещё раз' : 'Перейти к тесту'}
              </Link>
              {completed && nextLesson && (
                <Link
                  to={`/course/${course.id}/lesson/${nextLesson.id}`}
                  className="btn btn-secondary"
                >
                  Следующий урок
                  <ArrowRight size={16} />
                </Link>
              )}
            </div>
          </section>
        </div>

        {/* Course Outline Sidebar + Focus Timer */}
        <aside className="sticky-aside" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
          <div className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
              <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <BookOpen size={16} style={{ color: 'var(--accent-primary)' }} />
                Уроки курса
              </strong>
              <Link to={`/course/${course.id}`} style={{ fontSize: '0.82rem', color: 'var(--accent-primary)', fontWeight: 700 }}>
                О курсе
              </Link>
            </div>

            <ProgressBar
              percent={progress.percent}
              label={`${progress.completedCount} из ${progress.totalCount} пройдено`}
            />

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              {course.lessons.map((item) => {
                const itemDone = isLessonCompleted(item.id);
                const itemUnlocked = isLessonUnlocked(course, item.id);
                const isCurrent = item.id === lesson.id;

                if (!itemUnlocked) {
                  return (
                    <div
                      key={item.id}
                      style={{
                        padding: '0.75rem 0.85rem',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border-subtle)',
                        background: 'var(--bg-canvas)',
                        opacity: 0.65,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.6rem',
                        fontSize: '0.87rem',
                      }}
                    >
                      <Lock size={15} className="text-muted" style={{ flexShrink: 0 }} />
                      <span>
                        {item.order}. {item.title}
                      </span>
                    </div>
                  );
                }

                return (
                  <Link
                    key={item.id}
                    to={`/course/${course.id}/lesson/${item.id}`}
                    style={{
                      padding: '0.75rem 0.85rem',
                      borderRadius: 'var(--radius-md)',
                      border: `1px solid ${isCurrent ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                      background: isCurrent ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.6rem',
                      fontSize: '0.87rem',
                      fontWeight: isCurrent ? 700 : 600,
                    }}
                  >
                    {itemDone ? (
                      <CheckCircle2 size={16} style={{ color: 'var(--status-success)', flexShrink: 0 }} />
                    ) : (
                      <Play size={15} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
                    )}
                    <span>
                      {item.order}. {item.title}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>

          <PomodoroTimer />
        </aside>
      </div>
    </div>
  );
}
