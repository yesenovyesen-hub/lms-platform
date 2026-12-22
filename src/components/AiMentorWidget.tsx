import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  Check,
  Copy,
  Maximize2,
  Minimize2,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useLms } from '../context/LmsContext';
import {
  BEG_ANSWER_REGEX,
  enforceHintOnlyReply,
  generateAiMentorReply,
  getSuggestedPrompts,
  resolveRouteContext,
  type AiActionLink,
  type AiReply,
} from '../utils/aiMentor';
import { CodeHighlight } from './CodeHighlight';

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  code?: string;
  actions?: AiActionLink[];
}

interface ActiveModelInfo {
  provider: string;
  model: string;
}

const RAILWAY_API_BASE = 'https://potok-lms-production.up.railway.app';
const CLOUDFLARE_AI_URL = 'https://potok-lms-ai.sakura-mom-app.workers.dev/api/ai';
const PANEL_SIZE_STORAGE_KEY = 'potok-ai-panel-size-v1';
const DEFAULT_PANEL_SIZE = { width: 420, height: 560 };

interface PanelSize {
  width: number;
  height: number;
}

function clampPanelSize(size: PanelSize): PanelSize {
  if (typeof window === 'undefined') return size;
  const maxW = Math.max(340, window.innerWidth - 36);
  const maxH = Math.max(380, window.innerHeight - 108);
  return {
    width: Math.round(Math.min(maxW, Math.max(320, size.width))),
    height: Math.round(Math.min(maxH, Math.max(360, size.height))),
  };
}

function loadSavedPanelSize(): PanelSize {
  if (typeof window === 'undefined') return DEFAULT_PANEL_SIZE;
  try {
    const raw = localStorage.getItem(PANEL_SIZE_STORAGE_KEY);
    if (!raw) return DEFAULT_PANEL_SIZE;
    const parsed = JSON.parse(raw) as Partial<PanelSize>;
    if (typeof parsed.width === 'number' && typeof parsed.height === 'number') {
      return clampPanelSize({ width: parsed.width, height: parsed.height });
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_PANEL_SIZE;
}

function getRailwayAiUrl(): string {
  if (typeof window === 'undefined') return `${RAILWAY_API_BASE}/api/ai`;
  const host = window.location.hostname;
  if (host === 'potok-lms-production.up.railway.app') return '/api/ai';
  if ((host === '127.0.0.1' || host === 'localhost') && window.location.port === '3000') {
    return '/api/ai';
  }
  return `${RAILWAY_API_BASE}/api/ai`;
}

function formatModelLabel(info: ActiveModelInfo): string {
  if (info.provider === 'gemini') return `Gemini · ${info.model}`;
  if (info.provider === 'openai') return `OpenAI · ${info.model}`;
  if (info.provider === 'anthropic') return `Claude · ${info.model}`;
  if (info.provider === 'cloudflare-ai') return `AI · ${info.model}`;
  return 'AI · RU / EN';
}

function AiCodeBlock({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="ai-code-wrap">
      <button
        type="button"
        className="ai-code-copy-btn"
        onClick={() => void handleCopy()}
        aria-label={copied ? 'Код скопирован' : 'Скопировать код'}
      >
        {copied ? <Check size={12} /> : <Copy size={12} />}
        <span>{copied ? 'Скопировано' : 'Копировать'}</span>
      </button>
      <pre className="ai-code-snippet">
        <CodeHighlight code={code} />
      </pre>
    </div>
  );
}

function renderMessageContent(text: string): React.ReactNode {
  const segments = text.split(/(```[\s\S]*?```)/g);
  return segments.map((seg, idx) => {
    if (seg.startsWith('```') && seg.endsWith('```')) {
      const clean = seg.replace(/^```[a-zA-Z0-9_-]*\n?/, '').replace(/\n?```$/, '');
      return <AiCodeBlock key={idx} code={clean} />;
    }
    if (!seg) return null;
    return (
      <div key={idx} style={{ whiteSpace: 'pre-line' }}>
        {seg.trim()}
      </div>
    );
  });
}

export function openAiMentor(prompt?: string) {
  window.dispatchEvent(new CustomEvent('potok:open-ai', { detail: { prompt } }));
}

export function AiMentorWidget() {
  const { pathname } = useLocation();
  const { state, overallProgress } = useLms();

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [panelSize, setPanelSize] = useState<PanelSize>(() => loadSavedPanelSize());
  const [isExpanded, setIsExpanded] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const prevSizeRef = useRef<PanelSize>(DEFAULT_PANEL_SIZE);
  const resizeStateRef = useRef<{
    edge: 'left' | 'top' | 'corner';
    startX: number;
    startY: number;
    startW: number;
    startH: number;
  } | null>(null);
  const [modelInfo, setModelInfo] = useState<ActiveModelInfo>({
    provider: 'cloudflare-ai',
    model: 'Llama 3.3 70B',
  });
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Привет! Я «Поток AI» — твой наставник в режиме подсказок. Я не решаю задачи и не выдаю готовые ответы, а помогаю дойти до решения самому через наводящие подсказки и разбор логики (RU / EN).',
    },
  ]);

  const listRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const routeCtx = useMemo(() => resolveRouteContext(pathname), [pathname]);

  const aiContext = useMemo(
    () => ({
      pathname,
      course: routeCtx.course,
      lesson: routeCtx.lesson,
      isQuizPage: routeCtx.isQuizPage,
      state,
      overallPercent: overallProgress.percent,
      completedLessons: overallProgress.completedLessons,
      totalLessons: overallProgress.totalLessons,
      completedCoursesCount: overallProgress.completedCoursesCount,
    }),
    [pathname, routeCtx, state, overallProgress],
  );

  const suggestions = useMemo(() => getSuggestedPrompts(aiContext), [aiContext]);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => () => {
    clearTimer();
    abortRef.current?.abort();
  }, []);

  // Re-clamp panel size on viewport resize
  useEffect(() => {
    const onResize = () => {
      setPanelSize((prev) => clampPanelSize(prev));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const persistPanelSize = useCallback((size: PanelSize) => {
    try {
      localStorage.setItem(PANEL_SIZE_STORAGE_KEY, JSON.stringify(size));
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleResizeStart = useCallback(
    (edge: 'left' | 'top' | 'corner') => (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();

      const panel = panelRef.current;
      const rect = panel?.getBoundingClientRect();
      const startW = rect ? rect.width : panelSize.width;
      const startH = rect ? rect.height : panelSize.height;

      resizeStateRef.current = {
        edge,
        startX: e.clientX,
        startY: e.clientY,
        startW,
        startH,
      };
      setIsResizing(true);
      setIsExpanded(false);

      const onPointerMove = (moveEvent: PointerEvent) => {
        const drag = resizeStateRef.current;
        if (!drag) return;
        const dx = drag.startX - moveEvent.clientX; // dragging left increases width
        const dy = drag.startY - moveEvent.clientY; // dragging up increases height
        const nextW = drag.edge === 'top' ? drag.startW : drag.startW + dx;
        const nextH = drag.edge === 'left' ? drag.startH : drag.startH + dy;
        setPanelSize(clampPanelSize({ width: nextW, height: nextH }));
      };

      const onPointerUp = () => {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerUp);
        resizeStateRef.current = null;
        setIsResizing(false);
        setPanelSize((current) => {
          persistPanelSize(current);
          return current;
        });
      };

      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', onPointerUp);
    },
    [panelSize.height, panelSize.width, persistPanelSize],
  );

  const handleResetSize = useCallback(() => {
    const next = clampPanelSize(DEFAULT_PANEL_SIZE);
    setIsExpanded(false);
    setPanelSize(next);
    persistPanelSize(next);
  }, [persistPanelSize]);

  const handleToggleExpand = useCallback(() => {
    if (isExpanded) {
      const restored = clampPanelSize(prevSizeRef.current);
      setIsExpanded(false);
      setPanelSize(restored);
      persistPanelSize(restored);
      return;
    }
    prevSizeRef.current = panelSize;
    const expanded = clampPanelSize({
      width: Math.min(920, window.innerWidth - 40),
      height: Math.min(820, window.innerHeight - 110),
    });
    setIsExpanded(true);
    setPanelSize(expanded);
  }, [isExpanded, panelSize, persistPanelSize]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  // Prevent mouse-wheel scroll chaining from AI panel to background page
  useEffect(() => {
    if (!isOpen) return;
    const panel = panelRef.current;
    if (!panel) return;

    const onWheel = (e: WheelEvent) => {
      const list = listRef.current;
      const target = e.target as Node | null;
      const insideList = Boolean(list && target && list.contains(target));

      if (!insideList || !list) {
        e.preventDefault();
        return;
      }

      const canScroll = list.scrollHeight > list.clientHeight + 1;
      if (!canScroll) {
        e.preventDefault();
        return;
      }

      const atTop = list.scrollTop <= 0 && e.deltaY < 0;
      const atBottom = list.scrollTop + list.clientHeight >= list.scrollHeight - 1 && e.deltaY > 0;
      if (atTop || atBottom) {
        e.preventDefault();
      }
    };

    panel.addEventListener('wheel', onWheel, { passive: false });
    return () => panel.removeEventListener('wheel', onWheel);
  }, [isOpen]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const streamReplyToMessage = (botId: string, reply: AiReply) => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === botId
            ? { ...m, text: reply.text, code: reply.code, actions: reply.actions }
            : m,
        ),
      );
      setIsTyping(false);
      return;
    }

    const words = reply.text.split(/(\s+)/);
    let idx = 0;

    clearTimer();
    timerRef.current = window.setInterval(() => {
      idx += 4;
      const slice = words.slice(0, idx).join('');
      const done = idx >= words.length;

      setMessages((prev) =>
        prev.map((m) =>
          m.id === botId
            ? {
                ...m,
                text: done ? reply.text : slice,
                code: done ? reply.code : undefined,
                actions: done ? reply.actions : undefined,
              }
            : m,
        ),
      );

      if (done) {
        clearTimer();
        setIsTyping(false);
      }
    }, 20);
  };

  const callLiveAi = async (
    trimmed: string,
    recentHistory: { role: 'user' | 'assistant'; text: string }[],
    begCount: number,
    signal: AbortSignal,
  ): Promise<{ text: string; provider: string; model: string } | null> => {
    const baseContext = {
      courseTitle: aiContext.course?.title ?? '',
      lessonTitle: aiContext.lesson?.title ?? '',
      lessonSummary: aiContext.lesson?.summaryIntro ?? '',
      overallPercent: aiContext.overallPercent,
      completedLessons: aiContext.completedLessons,
      totalLessons: aiContext.totalLessons,
      isQuizPage: aiContext.isQuizPage,
      begCount,
      mentorPolicy: 'HINTS_ONLY_ROAST_ON_REPEAT_BEGGING',
    };

    const railwayPayload = JSON.stringify({
      message: trimmed,
      history: recentHistory,
      context: baseContext,
    });

    const cfRule =
      begCount >= 3
        ? `[СТРОГИЙ СЕНЬОР · ${begCount}-я попытка выпросить ответ: НЕ решай задачу! Жёстко, остроумно и ПО ФАКТАМ разнеси без мата за выпрашивание вместо учёбы (Ctrl+C/Ctrl+V на собеседовании стоит ноль) и потребуй показать свои мысли.]`
        : begCount === 2
          ? `[СТРОГИЙ НАСТАВНИК · 2-я попытка выпросить ответ: НЕ давай код/ответ! Подколи по фактам (на собеседовании ИИ за тебя не ответит) и дай 1 короткую подсказку.]`
          : `[РЕЖИМ НАСТАВНИКА: давай ТОЛЬКО подсказки и наводящий вопрос. НЕ решай задачу, НЕ пиши готовый код и НЕ называй ответ теста.]`;

    const cfFallbackPayload = JSON.stringify({
      message: `${cfRule}\n\n${trimmed}`,
      history: recentHistory,
      context: baseContext,
    });

    const attempts = [
      { url: getRailwayAiUrl(), body: railwayPayload },
      { url: CLOUDFLARE_AI_URL, body: cfFallbackPayload },
    ];
    for (const attempt of attempts) {
      if (signal.aborted) return null;
      try {
        const res = await fetch(attempt.url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: attempt.body,
          signal,
        });
        if (res.ok) {
          const data = (await res.json()) as {
            text?: string;
            provider?: string;
            model?: string;
          };
          if (data.text?.trim()) {
            return {
              text: data.text.trim(),
              provider: data.provider || 'cloudflare-ai',
              model: data.model || 'Llama 3.3 70B',
            };
          }
        }
      } catch {
        // try next endpoint or exit if aborted
      }
    }
    return null;
  };

  const sendQuestion = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isTyping) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const botId = `a-${Date.now() + 1}`;

    setInput('');
    setIsTyping(true);
    setMessages((prev) => [...prev, userMsg, { id: botId, role: 'assistant', text: '' }]);

    const recentHistory = messages
      .filter((m) => m.id !== 'welcome' && m.text.trim())
      .slice(-10)
      .map((m) => ({ role: m.role, text: m.text }));

    const begCount =
      recentHistory.filter((m) => m.role === 'user' && BEG_ANSWER_REGEX.test(m.text)).length +
      (BEG_ANSWER_REGEX.test(trimmed) ? 1 : 0);

    const live = await callLiveAi(trimmed, recentHistory, begCount, controller.signal);
    if (controller.signal.aborted) return;

    if (live) {
      setModelInfo({ provider: live.provider, model: live.model });
      const safeText = enforceHintOnlyReply(live.text, trimmed, begCount);
      streamReplyToMessage(botId, { text: safeText });
      return;
    }

    const localReply = generateAiMentorReply(trimmed, { ...aiContext, begCount });
    streamReplyToMessage(botId, localReply);
  };

  useEffect(() => {
    const handler = (event: Event) => {
      const custom = event as CustomEvent<{ prompt?: string }>;
      setIsOpen(true);
      if (custom.detail?.prompt) {
        window.setTimeout(() => void sendQuestion(custom.detail.prompt!), 80);
      } else {
        window.setTimeout(() => inputRef.current?.focus(), 80);
      }
    };
    window.addEventListener('potok:open-ai', handler);
    return () => window.removeEventListener('potok:open-ai', handler);
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  const handleResetChat = () => {
    abortRef.current?.abort();
    clearTimer();
    setIsTyping(false);
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        text: 'Чат очищен! Напиши, на каком шаге задачи или темы ты застрял — помогу подсказкой без готового ответа.',
      },
    ]);
  };

  return (
    <div className="ai-widget-root no-print">
      {isOpen && (
        <section
          ref={panelRef}
          className={`ai-panel${isResizing ? ' is-resizing' : ''}${isExpanded ? ' is-expanded' : ''}`}
          style={{ width: `${panelSize.width}px`, height: `${panelSize.height}px` }}
          aria-label="ИИ-наставник Поток AI"
        >
          {/* Draggable edge & corner resize handles */}
          <div
            className="ai-resize-handle ai-resize-left"
            onPointerDown={handleResizeStart('left')}
            onDoubleClick={handleResetSize}
            title="Потяните, чтобы изменить ширину (двойной клик — сброс)"
            aria-hidden="true"
          />
          <div
            className="ai-resize-handle ai-resize-top"
            onPointerDown={handleResizeStart('top')}
            onDoubleClick={handleResetSize}
            title="Потяните, чтобы изменить высоту (двойной клик — сброс)"
            aria-hidden="true"
          />
          <div
            className="ai-resize-handle ai-resize-corner"
            onPointerDown={handleResizeStart('corner')}
            onDoubleClick={handleResetSize}
            title="Потяните за угол, чтобы растянуть чат (двойной клик — сброс)"
            aria-hidden="true"
          />

          <header className="ai-panel-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', minWidth: 0 }}>
              <span className="ai-avatar">
                <Bot size={18} />
              </span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 800, fontSize: '0.92rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  Поток AI
                  <span className="ai-online-dot" title={formatModelLabel(modelInfo)} />
                </div>
                <div
                  className="text-muted"
                  style={{
                    fontSize: '0.73rem',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {routeCtx.lesson
                    ? `Только подсказки · Урок ${routeCtx.lesson.order}`
                    : `Только подсказки · ${formatModelLabel(modelInfo)}`}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <button
                type="button"
                className="icon-btn ai-expand-btn"
                style={{ width: 32, height: 32 }}
                onClick={handleToggleExpand}
                aria-label={isExpanded ? 'Свернуть размер чата' : 'Развернуть чат пошире'}
                title={isExpanded ? 'Вернуть компактный размер' : 'Развернуть чат на экран'}
              >
                {isExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
              </button>
              <button
                type="button"
                className="icon-btn"
                style={{ width: 32, height: 32 }}
                onClick={handleResetChat}
                aria-label="Очистить историю чата"
                title="Очистить чат"
              >
                <Trash2 size={14} />
              </button>
              <button
                type="button"
                className="icon-btn"
                style={{ width: 32, height: 32 }}
                onClick={() => setIsOpen(false)}
                aria-label="Свернуть Поток AI"
                title="Закрыть"
              >
                <X size={16} />
              </button>
            </div>
          </header>

          <div ref={listRef} className="ai-messages">
            {messages.map((msg) => (
              <div key={msg.id} className={`ai-bubble ${msg.role}`}>
                {msg.text ? renderMessageContent(msg.text) : <span className="text-muted">Думает...</span>}

                {msg.code && <AiCodeBlock code={msg.code} />}

                {msg.actions && msg.actions.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.6rem' }}>
                    {msg.actions.map((act) => (
                      <Link
                        key={act.to + act.label}
                        to={act.to}
                        className="btn btn-secondary btn-sm"
                        style={{ minHeight: 30, fontSize: '0.78rem', padding: '0.25rem 0.65rem' }}
                        onClick={() => setIsOpen(false)}
                      >
                        {act.label}
                        <ArrowRight size={13} />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="ai-chips">
            {suggestions.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="ai-chip"
                disabled={isTyping}
                onClick={() => void sendQuestion(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>

          <form className="ai-input-row" onSubmit={handleSubmit}>
            <input
              ref={inputRef}
              id="ai-mentor-input"
              name="aiMentorQuery"
              type="text"
              autoComplete="off"
              className="field-input"
              style={{ minHeight: 40, fontSize: '0.88rem' }}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Спроси подсказку или покажи ход мыслей (RU / EN)..."
              aria-label="Сообщение для Поток AI"
            />
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              style={{ minHeight: 40, paddingInline: '0.8rem' }}
              disabled={!input.trim() || isTyping}
              aria-label="Отправить вопрос"
            >
              <Send size={15} />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className={`ai-fab ${isOpen ? 'open' : ''}`}
        onClick={() => {
          setIsOpen((prev) => !prev);
          if (!isOpen) window.setTimeout(() => inputRef.current?.focus(), 80);
        }}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Закрыть ИИ-наставника Поток AI' : 'Открыть ИИ-наставника Поток AI'}
      >
        {isOpen ? <X size={20} /> : <Sparkles size={19} />}
        <span className="ai-fab-label">{isOpen ? 'Скрыть AI' : 'Поток AI'}</span>
      </button>
    </div>
  );
}
