import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Bot, Send, Sparkles, Trash2, X } from 'lucide-react';
import { useLms } from '../context/LmsContext';
import {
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

interface RemoteAiStatus {
  checked: boolean;
  configured: boolean;
  provider: string;
  model: string;
}

const RAILWAY_API_BASE = 'https://potok-lms-production.up.railway.app';

function getApiBase(): string {
  if (typeof window === 'undefined') return RAILWAY_API_BASE;
  const host = window.location.hostname;
  if (host === 'potok-lms-production.up.railway.app') return '';
  if (host === '127.0.0.1' || host === 'localhost') {
    return window.location.port === '3000' ? '' : RAILWAY_API_BASE;
  }
  return RAILWAY_API_BASE;
}

function formatProviderBadge(status: RemoteAiStatus): string {
  if (!status.configured) return 'Автономный AI';
  if (status.provider === 'gemini') return `Gemini · ${status.model}`;
  if (status.provider === 'openai') return `OpenAI · ${status.model}`;
  if (status.provider === 'anthropic') return `Claude · ${status.model}`;
  return 'Облачный AI';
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
  const [remoteStatus, setRemoteStatus] = useState<RemoteAiStatus>({
    checked: false,
    configured: false,
    provider: 'local-fallback',
    model: 'potok-rag-local',
  });
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Привет! Я «Поток AI» — ваш ИИ-наставник и техподдержка. Понимаю текущий урок, разбираю код, даю подсказки к тестам без спойлеров и помогаю с навигацией.',
    },
  ]);

  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | null>(null);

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

  useEffect(() => () => clearTimer(), []);

  useEffect(() => {
    if (!isOpen || remoteStatus.checked) return;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 4000);

    fetch(`${getApiBase()}/api/ai/health`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.configured === 'boolean') {
          setRemoteStatus({
            checked: true,
            configured: data.configured,
            provider: String(data.provider || 'local-fallback'),
            model: String(data.model || 'potok-rag-local'),
          });
        } else {
          setRemoteStatus((prev) => ({ ...prev, checked: true }));
        }
      })
      .catch(() => {
        setRemoteStatus((prev) => ({ ...prev, checked: true }));
      })
      .finally(() => window.clearTimeout(timeoutId));

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [isOpen, remoteStatus.checked]);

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
      idx += 3;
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
    }, 24);
  };

  const sendQuestion = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isTyping) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const botId = `a-${Date.now() + 1}`;
    const localReply = generateAiMentorReply(trimmed, aiContext);

    setInput('');
    setIsTyping(true);
    setMessages((prev) => [...prev, userMsg, { id: botId, role: 'assistant', text: '' }]);

    if (remoteStatus.configured) {
      try {
        const recentHistory = messages
          .filter((m) => m.id !== 'welcome' && m.text.trim())
          .slice(-4)
          .map((m) => ({ role: m.role, text: m.text }));

        const res = await fetch(`${getApiBase()}/api/ai`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: trimmed,
            history: recentHistory,
            context: {
              courseTitle: aiContext.course?.title ?? '',
              lessonTitle: aiContext.lesson?.title ?? '',
              lessonSummary: aiContext.lesson?.summaryIntro ?? '',
              overallPercent: aiContext.overallPercent,
              completedLessons: aiContext.completedLessons,
              totalLessons: aiContext.totalLessons,
              isQuizPage: aiContext.isQuizPage,
            },
          }),
        });

        if (res.ok) {
          const data = (await res.json()) as { text?: string };
          if (data.text?.trim()) {
            streamReplyToMessage(botId, {
              text: data.text.trim(),
              actions: localReply.actions,
            });
            return;
          }
        }
      } catch {
        // Silent fallback to local RAG mentor so the user never sees an error
      }
    }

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
    clearTimer();
    setIsTyping(false);
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        text: 'Чат очищен. Задайте любой вопрос по курсам, коду или работе платформы!',
      },
    ]);
  };

  return (
    <div className="ai-widget-root no-print">
      {isOpen && (
        <section className="ai-panel" aria-label="ИИ-наставник и техподдержка Поток AI">
          <header className="ai-panel-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', minWidth: 0 }}>
              <span className="ai-avatar">
                <Bot size={18} />
              </span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 800, fontSize: '0.92rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  Поток AI
                  <span className="ai-online-dot" title={formatProviderBadge(remoteStatus)} />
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
                    ? `Урок ${routeCtx.lesson.order} · ${formatProviderBadge(remoteStatus)}`
                    : formatProviderBadge(remoteStatus)}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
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
                <div style={{ whiteSpace: 'pre-line' }}>
                  {msg.text || <span className="text-muted">Думает...</span>}
                </div>

                {msg.code && (
                  <pre className="ai-code-snippet">
                    <CodeHighlight code={msg.code} />
                  </pre>
                )}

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
              className="field-input"
              style={{ minHeight: 40, fontSize: '0.88rem' }}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Спросите про урок, код или сертификат..."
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
        aria-label={isOpen ? 'Закрыть ИИ-наставника Поток AI' : 'Открыть ИИ-наставника и техподдержку Поток AI'}
      >
        {isOpen ? <X size={20} /> : <Sparkles size={19} />}
        <span className="ai-fab-label">{isOpen ? 'Скрыть AI' : 'Поток AI'}</span>
      </button>
    </div>
  );
}
