"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CHATBOT_UI,
  detectQueryLang,
  getFaqById,
  getQuickFaqs,
  matchFaq,
} from "../lib/chatbotFaq";

const LANG_STORAGE_KEY = "rateio.chatbot.lang";
const QUICK_FAQS = getQuickFaqs();

function makeGreetingMessage(lang) {
  return {
    id: `greet-${Date.now()}`,
    role: "bot",
    text: CHATBOT_UI[lang].greeting,
    actions: [],
    followUps: [],
    isGreeting: true,
  };
}

export default function SupportChatbot() {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState("ka");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState(() => [makeGreetingMessage("ka")]);
  const [isTyping, setIsTyping] = useState(false);

  const listRef = useRef(null);
  const inputRef = useRef(null);
  const typingTimerRef = useRef(null);
  const streamTimerRef = useRef(null);
  const abortRef = useRef(null);

  const clearPendingTimers = () => {
    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }
    if (streamTimerRef.current) {
      clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
    }
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
  };

  useEffect(() => () => clearPendingTimers(), []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === "ka" || saved === "en") {
        setLang(saved);
        setMessages([makeGreetingMessage(saved)]);
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, open, isTyping]);

  useEffect(() => {
    if (open) {
      const id = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(id);
    }
  }, [open]);

  const ui = CHATBOT_UI[lang];

  const switchLang = (nextLang) => {
    if (nextLang === lang) return;
    setLang(nextLang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {}
    setMessages((prev) =>
      prev.length === 1 && prev[0].isGreeting
        ? [makeGreetingMessage(nextLang)]
        : prev
    );
  };

  const resetChat = () => {
    clearPendingTimers();
    setIsTyping(false);
    setMessages([makeGreetingMessage(lang)]);
    setInput("");
  };

  const startStreamingBotReply = ({ fullText, actions, followUps }) => {
    const botId = `b-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setIsTyping(false);

    setMessages((prev) => [
      ...prev,
      {
        id: botId,
        role: "bot",
        text: "",
        fullText,
        actions,
        followUps,
        streaming: true,
      },
    ]);

    let idx = 0;
    const charsPerTick = 2;
    streamTimerRef.current = setInterval(() => {
      idx = Math.min(fullText.length, idx + charsPerTick);
      const done = idx >= fullText.length;

      setMessages((prev) =>
        prev.map((m) =>
          m.id === botId
            ? { ...m, text: fullText.slice(0, idx), streaming: !done }
            : m
        )
      );

      if (done) {
        clearInterval(streamTimerRef.current);
        streamTimerRef.current = null;
      }
    }, 24);
  };

  const pushFaqReply = (entry, activeLang, userLabel) => {
    clearPendingTimers();

    const userMsg = {
      id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      role: "user",
      text: userLabel,
    };

    const fullText = entry
      ? entry.answer[activeLang]
      : CHATBOT_UI[activeLang].fallback;
    const actions = entry
      ? entry.actions || []
      : [
          {
            href: "mailto:demurigegia0@gmail.com",
            external: true,
            label: { ka: "მოგვწერე ელფოსტაზე", en: "Email Support" },
          },
        ];
    const followUps = entry
      ? (entry.followUps || []).map((id) => getFaqById(id)).filter(Boolean)
      : QUICK_FAQS.slice(0, 3);

    setMessages((prev) => [
      ...prev.map((m) =>
        m.streaming ? { ...m, text: m.fullText || m.text, streaming: false } : m
      ),
      userMsg,
    ]);
    setIsTyping(true);

    typingTimerRef.current = setTimeout(() => {
      typingTimerRef.current = null;
      startStreamingBotReply({ fullText, actions, followUps });
    }, 440);
  };

  const handleSelectFaq = (entry) => {
    pushFaqReply(entry, lang, entry.question[lang]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;

    const replyLang = detectQueryLang(trimmed, lang);
    if (replyLang !== lang) {
      setLang(replyLang);
      try {
        localStorage.setItem(LANG_STORAGE_KEY, replyLang);
      } catch {}
    }

    setInput("");
    clearPendingTimers();

    const userMsg = {
      id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      role: "user",
      text: trimmed,
    };

    const historySnapshot = messages
      .filter((m) => !m.isGreeting)
      .slice(-6)
      .map((m) => ({ role: m.role, text: m.fullText || m.text }));

    setMessages((prev) => [
      ...prev.map((m) =>
        m.streaming ? { ...m, text: m.fullText || m.text, streaming: false } : m
      ),
      userMsg,
    ]);
    setIsTyping(true);

    const controller = new AbortController();
    abortRef.current = controller;
    const startedAt = Date.now();

    let payload = null;
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          message: trimmed,
          lang: replyLang,
          history: historySnapshot,
        }),
      });
      if (res.ok) {
        payload = await res.json();
      }
    } catch (err) {
      if (err?.name === "AbortError") return;
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
    }

    const remainingDelay = Math.max(0, 420 - (Date.now() - startedAt));

    const matched = matchFaq(trimmed);
    const fullText =
      typeof payload?.reply === "string" && payload.reply.trim()
        ? payload.reply.trim()
        : matched
          ? matched.answer[replyLang]
          : CHATBOT_UI[replyLang].fallback;

    const actions = Array.isArray(payload?.actions)
      ? payload.actions
      : matched
        ? matched.actions || []
        : [
            {
              href: "mailto:demurigegia0@gmail.com",
              external: true,
              label: { ka: "მოგვწერე ელფოსტაზე", en: "Email Support" },
            },
          ];

    const followUpIds = Array.isArray(payload?.followUpIds)
      ? payload.followUpIds
      : matched
        ? matched.followUps || []
        : QUICK_FAQS.slice(0, 3).map((f) => f.id);

    const followUps = followUpIds.map((id) => getFaqById(id)).filter(Boolean);

    typingTimerRef.current = setTimeout(() => {
      typingTimerRef.current = null;
      startStreamingBotReply({ fullText, actions, followUps });
    }, remainingDelay);
  };

  return (
    <div className={`rateio-chatbot${open ? " is-open" : ""}`}>
      {open && (
        <section
          className="rateio-chatbot-panel"
          role="dialog"
          aria-label={ui.title}
        >
          <header className="rateio-chatbot-head">
            <div className="rateio-chatbot-brand">
              <span className="rateio-chatbot-badge" aria-hidden="true">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
                </svg>
              </span>
              <div className="rateio-chatbot-titles">
                <strong>{ui.title}</strong>
                <span>{ui.subtitle}</span>
              </div>
            </div>

            <div className="rateio-chatbot-controls">
              <div
                className="rateio-chatbot-lang"
                role="group"
                aria-label="Language"
              >
                <button
                  type="button"
                  className={lang === "ka" ? "active" : ""}
                  onClick={() => switchLang("ka")}
                >
                  KA
                </button>
                <button
                  type="button"
                  className={lang === "en" ? "active" : ""}
                  onClick={() => switchLang("en")}
                >
                  EN
                </button>
              </div>

              <button
                type="button"
                className="rateio-chatbot-icon-btn"
                onClick={resetChat}
                title={ui.resetLabel}
                aria-label={ui.resetLabel}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 12a8 8 0 1 1-2.3-5.6L20 8.5M20 4v4.5h-4.5" />
                </svg>
              </button>

              <button
                type="button"
                className="rateio-chatbot-icon-btn"
                onClick={() => setOpen(false)}
                title={ui.closeLabel}
                aria-label={ui.closeLabel}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m6 6 12 12M6 18 18 6" />
                </svg>
              </button>
            </div>
          </header>

          <div className="rateio-chatbot-body" ref={listRef}>
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`rateio-chatbot-msg is-${msg.role}`}
              >
                <div className="rateio-chatbot-bubble">
                  {msg.text}
                  {msg.streaming && (
                    <span className="rateio-chatbot-cursor" aria-hidden="true" />
                  )}
                </div>

                {!msg.streaming && msg.actions && msg.actions.length > 0 && (
                  <div className="rateio-chatbot-actions">
                    {msg.actions.map((action) =>
                      action.external ? (
                        <a
                          key={action.href}
                          href={action.href}
                          className="rateio-chatbot-action"
                        >
                          {action.label[lang]}
                          <span aria-hidden="true">↗</span>
                        </a>
                      ) : (
                        <Link
                          key={action.href}
                          href={action.href}
                          className="rateio-chatbot-action"
                          onClick={() => setOpen(false)}
                        >
                          {action.label[lang]}
                          <span aria-hidden="true">→</span>
                        </Link>
                      )
                    )}
                  </div>
                )}

                {!msg.streaming && msg.followUps && msg.followUps.length > 0 && (
                  <div className="rateio-chatbot-followups">
                    {msg.followUps.map((faq) => (
                      <button
                        key={faq.id}
                        type="button"
                        className="rateio-chatbot-chip"
                        onClick={() => handleSelectFaq(faq)}
                      >
                        {faq.question[lang]}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div
                className="rateio-chatbot-msg is-bot"
                aria-live="polite"
                aria-label="Typing"
              >
                <div className="rateio-chatbot-bubble rateio-chatbot-typing">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}

            {messages.length === 1 && (
              <div className="rateio-chatbot-quick">
                <span className="rateio-chatbot-quick-label">
                  {ui.quickTopicsLabel}
                </span>
                <div className="rateio-chatbot-quick-list">
                  {QUICK_FAQS.map((faq) => (
                    <button
                      key={faq.id}
                      type="button"
                      className="rateio-chatbot-chip"
                      onClick={() => handleSelectFaq(faq)}
                    >
                      {faq.question[lang]}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <form className="rateio-chatbot-form" onSubmit={handleSubmit}>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={ui.placeholder}
              aria-label={ui.placeholder}
              maxLength={240}
            />
            <button
              type="submit"
              className="rateio-chatbot-send"
              disabled={!input.trim()}
              aria-label={ui.sendLabel}
              title={ui.sendLabel}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14m-5-5 5 5-5 5" />
              </svg>
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className="rateio-chatbot-launcher"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? ui.closeLabel : ui.launcherLabel}
        title={open ? ui.closeLabel : ui.title}
      >
        {!open && <span className="rateio-chatbot-dot" aria-hidden="true" />}
        {open ? (
          <svg
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m6 6 12 12M6 18 18 6" />
          </svg>
        ) : (
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M12 3.25C6.89 3.25 2.75 6.94 2.75 11.5c0 2.02.82 3.88 2.18 5.31-.25 1.38-.92 2.57-1.64 3.38-.23.26-.07.68.27.71 1.66.15 3.43-.36 4.74-1.15 1.15.32 2.39.5 3.7.5 5.11 0 9.25-3.69 9.25-8.25S17.11 3.25 12 3.25Z"
              fill="currentColor"
              fillOpacity="0.16"
              stroke="currentColor"
              strokeWidth="1.65"
              strokeLinejoin="round"
            />
            <circle cx="8.75" cy="11.5" r="1.15" fill="currentColor" />
            <circle cx="12" cy="11.5" r="1.15" fill="currentColor" />
            <circle cx="15.25" cy="11.5" r="1.15" fill="currentColor" />
          </svg>
        )}
      </button>
    </div>
  );
}
