"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { CompassIcon } from "@/components/Icons";

// ── Types ──────────────────────────────────────────────────────────────────────
export interface Message {
  id: string;
  type: "query" | "response" | "error";
  content: string;
  timestamp: Date;
  meta?: { tokens?: number; ms?: number };
}

// ── Blinking cursor shown during streaming ─────────────────────────────────────
function Cursor() {
  return (
    <span
      className="inline-block w-0.5 h-[1em] bg-amber-400 ml-0.5 align-middle opacity-90"
      style={{ animation: "blink 0.9s step-end infinite" }}
    />
  );
}

// ── Avatar ─────────────────────────────────────────────────────────────────────
function Avatar({ ai }: { ai: boolean }) {
  return (
    <div
      className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 border ${
        ai
          ? "bg-amber-500/12 border-amber-500/25 text-amber-400"
          : "bg-amber-700/15 border-amber-700/25 text-amber-300"
      }`}
    >
      {ai ? (
        <div className="w-4 h-4">
          <CompassIcon />
        </div>
      ) : (
        <span className="text-[10px] font-display font-semibold">You</span>
      )}
    </div>
  );
}

// ── Loading Dots ───────────────────────────────────────────────────────────────
export function LoadingDots() {
  return (
    <div className="flex items-center gap-1.5 py-0.5">
      <span className="text-xs text-amber-600/80 italic mr-1">Consulting the oracle</span>
      {[1, 2, 3].map((i) => (
        <span key={i} className={`w-1.5 h-1.5 rounded-full bg-amber-500/80 dot-${i}`} />
      ))}
    </div>
  );
}

// ── Message Bubble ─────────────────────────────────────────────────────────────
interface MessageBubbleProps {
  msg: Message;
  /** Whether this message is currently being streamed */
  streaming?: boolean;
}

export function MessageBubble({ msg, streaming = false }: MessageBubbleProps) {
  const isQuery = msg.type === "query";
  const isError = msg.type === "error";

  return (
    <div className={`flex gap-3 animate-fade-up ${isQuery ? "flex-row-reverse" : "flex-row"}`}>
      <Avatar ai={!isQuery} />

      <div className={`max-w-[82%] flex flex-col ${isQuery ? "items-end" : "items-start"}`}>
        {/* Bubble */}
        <div
          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
            isQuery
              ? "bg-amber-500/10 border border-amber-500/18 rounded-tr-sm text-amber-100"
              : isError
              ? "bg-red-900/20 border border-red-500/25 rounded-tl-sm text-red-300"
              : "bg-[#1e1a14] border border-amber-900/22 rounded-tl-sm w-full"
          }`}
        >
          {isQuery || isError ? (
            <p>{msg.content}</p>
          ) : (
            <div className="markdown-body">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
              {streaming && <Cursor />}
            </div>
          )}
        </div>

        {/* Metadata row */}
        {!isQuery && !isError && msg.meta && !streaming && (
          <div className="flex items-center gap-3 mt-1 px-1">
            <span className="text-[10px] text-amber-900/45 font-mono">
              {msg.meta.tokens?.toLocaleString()} tokens · {msg.meta.ms}ms
            </span>
            <span className="text-[10px] text-amber-900/35 ml-auto">
              {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Streaming skeleton shown before first token arrives ────────────────────────
export function StreamingSkeleton() {
  return (
    <div className="flex gap-3">
      <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 border bg-amber-500/12 border-amber-500/25 text-amber-400">
        <div className="w-4 h-4">
          <CompassIcon />
        </div>
      </div>
      <div className="bg-[#1e1a14] border border-amber-900/22 rounded-2xl rounded-tl-sm px-4 py-3">
        <LoadingDots />
      </div>
    </div>
  );
}
