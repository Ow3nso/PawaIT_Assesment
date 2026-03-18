"use client";

import { useState, useEffect, useRef } from "react";
import { v4 as uuidv4 } from "uuid";
import { api, HistoryItem } from "@/lib/api";
import { useStreamingQuery } from "@/lib/useStreamingQuery";
import { Header } from "@/components/Header";
import { MessageBubble, StreamingSkeleton, Message } from "@/components/MessageBubble";
import { HistoryPanel } from "@/components/HistoryPanel";
import { WelcomeScreen } from "@/components/WelcomeScreen";
import { QueryInput } from "@/components/QueryInput";

// ── Session ID ─────────────────────────────────────────────────────────────────
function getSessionId(): string {
  if (typeof window === "undefined") return uuidv4();
  let id = sessionStorage.getItem("safari_session");
  if (!id) { id = uuidv4(); sessionStorage.setItem("safari_session", id); }
  return id;
}

// ── Page ───────────────────────────────────────────────────────────────────────
export default function Home() {
  const [query, setQuery]             = useState("");
  const [context, setContext]         = useState("");
  const [showContext, setShowContext] = useState(false);
  const [messages, setMessages]       = useState<Message[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [history, setHistory]         = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [sessionId]                   = useState(() => getSessionId());

  const bottomRef      = useRef<HTMLDivElement>(null);
  const inputRef       = useRef<HTMLTextAreaElement>(null);
  const streamingMsgId = useRef<string | null>(null);

  const {
    streamingText,
    isStreaming,
    error: streamError,
    submit: streamSubmit,
    reset: streamReset,
  } = useStreamingQuery();

  // ── Effects ───────────────────────────────────────────────────────────────────

  useEffect(() => {
    api.getSuggestions().then(setSuggestions).catch(() => {});
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingText, isStreaming]);

  // Sync streaming text chunks into the placeholder bubble
  useEffect(() => {
    if (streamingMsgId.current && streamingText) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === streamingMsgId.current ? { ...m, content: streamingText } : m
        )
      );
    }
  }, [streamingText]);

  // Surface stream errors into the message thread
  useEffect(() => {
    if (streamError && streamingMsgId.current) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === streamingMsgId.current
            ? { ...m, type: "error" as const, content: streamError }
            : m
        )
      );
      streamingMsgId.current = null;
      streamReset();
    }
  }, [streamError, streamReset]);

  // ── Handlers ──────────────────────────────────────────────────────────────────

  const handleSubmit = async () => {
    const trimmed = query.trim();
    if (!trimmed || isStreaming) return;

    // Append user bubble
    const userMsg: Message = {
      id: uuidv4(), type: "query", content: trimmed, timestamp: new Date(),
    };

    // Append AI placeholder bubble
    const placeholderId = uuidv4();
    streamingMsgId.current = placeholderId;
    const placeholder: Message = {
      id: placeholderId, type: "response", content: "", timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg, placeholder]);

    // Capture context before resetting form
    const capturedContext = context.trim();
    setQuery("");
    setContext("");
    setShowContext(false);

    await streamSubmit(
      { query: trimmed, context: capturedContext || undefined, session_id: sessionId },
      // onDone: receives fullText to avoid stale-closure bug
      ({ tokens, ms, fullText }) => {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === placeholderId
              ? { ...m, content: fullText, meta: { tokens, ms } }
              : m
          )
        );
        streamingMsgId.current = null;
      }
    );
  };

  const loadHistory = async () => {
    try { setHistory(await api.getHistory(sessionId, 30)); }
    catch { /* non-critical */ }
  };

  const handleToggleHistory = async () => {
    if (!showHistory) await loadHistory();
    setShowHistory((v) => !v);
  };

  const handleNewChat = () => {
    streamReset();
    setMessages([]);
    setQuery("");
    setContext("");
    setShowContext(false);
  };

  const handleSuggestionSelect = (s: string) => {
    setQuery(s);
    // Small delay so the state update finishes before focusing
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleHistorySelect = (q: string) => {
    setQuery(q);
    setShowHistory(false);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  // ── Render ────────────────────────────────────────────────────────────────────

  const showWelcome = messages.length === 0;

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "#0f0d0a" }}>
      {/* Ambient glow */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 80% 50% at 50% -5%, rgba(180,100,20,.09) 0%, transparent 55%)," +
            "radial-gradient(ellipse 40% 30% at 85% 85%, rgba(100,55,10,.06) 0%, transparent 55%)",
        }}
      />

      <Header
        showNewChat={messages.length > 0}
        onNewChat={handleNewChat}
        onToggleHistory={handleToggleHistory}
      />

      <main className="relative flex-1 flex flex-col max-w-2xl w-full mx-auto px-4 pb-4 overflow-hidden">
        {/* History slide-in panel */}
        {showHistory && (
          <div className="fixed inset-0 z-40" onClick={() => setShowHistory(false)}>
            <div onClick={(e) => e.stopPropagation()} className="absolute right-0 top-0 h-full">
              <HistoryPanel
                items={history}
                onSelect={handleHistorySelect}
                onClear={async () => { await api.clearHistory(sessionId); setHistory([]); }}
                onClose={() => setShowHistory(false)}
              />
            </div>
          </div>
        )}

        {/* Welcome state */}
        {showWelcome && (
          <WelcomeScreen suggestions={suggestions} onSelect={handleSuggestionSelect} />
        )}

        {/* Message thread */}
        {!showWelcome && (
          <div className="flex-1 py-5 space-y-4 overflow-y-auto min-h-0">
            {messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                msg={msg}
                streaming={isStreaming && msg.id === streamingMsgId.current}
              />
            ))}
            {/* Loading skeleton before first token */}
            {isStreaming && !streamingText && <StreamingSkeleton />}
            <div ref={bottomRef} />
          </div>
        )}

        {/* Input */}
        <QueryInput
          ref={inputRef}
          query={query}
          context={context}
          showContext={showContext}
          isStreaming={isStreaming}
          onQueryChange={setQuery}
          onContextChange={setContext}
          onToggleContext={() => setShowContext((v) => !v)}
          onSubmit={handleSubmit}
        />
      </main>
    </div>
  );
}
