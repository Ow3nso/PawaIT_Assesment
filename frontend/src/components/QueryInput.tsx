"use client";

import { forwardRef } from "react";
import { SendIcon, ChevronIcon } from "@/components/Icons";

interface QueryInputProps {
  query: string;
  context: string;
  showContext: boolean;
  isStreaming: boolean;
  onQueryChange: (value: string) => void;
  onContextChange: (value: string) => void;
  onToggleContext: () => void;
  onSubmit: () => void;
}

/**
 * QueryInput
 *
 * The primary user input area. Accepts a forwarded ref so parent components
 * can imperatively focus the textarea (e.g. after clicking a suggestion chip).
 *
 * Features:
 *  - Auto-growing textarea (up to 160px)
 *  - Enter to submit, Shift+Enter for newline
 *  - Collapsible optional context field
 *  - Animated send button that activates when query is non-empty
 */
export const QueryInput = forwardRef<HTMLTextAreaElement, QueryInputProps>(
  function QueryInput(
    {
      query,
      context,
      showContext,
      isStreaming,
      onQueryChange,
      onContextChange,
      onToggleContext,
      onSubmit,
    },
    ref
  ) {
    const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      onQueryChange(e.target.value);
      // Auto-grow up to 160 px
      e.target.style.height = "auto";
      e.target.style.height = Math.min(e.target.scrollHeight, 160) + "px";
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        onSubmit();
      }
    };

    const canSend = query.trim().length > 0 && !isStreaming;

    return (
      <div className="mt-auto pt-2">
        {/* Optional context field */}
        {showContext && (
          <input
            type="text"
            placeholder="e.g. Kenyan citizen, travelling June 2025, budget $2,000"
            value={context}
            onChange={(e) => onContextChange(e.target.value)}
            className="w-full mb-2 px-4 py-2.5 rounded-xl bg-[#1a1510] border border-amber-900/22 text-amber-200 text-sm placeholder-amber-900/45 focus:border-amber-700/35 transition-colors"
          />
        )}

        {/* Input row */}
        <div className="relative flex items-end gap-2 px-3 py-2.5 rounded-2xl bg-[#1a1510] border border-amber-900/22 focus-within:border-amber-700/35 transition-colors shadow-xl">
          {/* Context toggle */}
          <button
            onClick={onToggleContext}
            className="flex-shrink-0 mb-0.5 flex items-center gap-1 text-[11px] text-amber-800 hover:text-amber-500 transition-colors"
            title={showContext ? "Hide context" : "Add optional context (nationality, dates…)"}
            type="button"
          >
            <ChevronIcon open={showContext} />
            <span className="hidden sm:inline">Context</span>
          </button>

          <div className="w-px h-4 bg-amber-900/25 self-center flex-shrink-0" />

          {/* Textarea */}
          <textarea
            ref={ref}
            value={query}
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            placeholder="Ask about visas, destinations, documents…"
            rows={1}
            disabled={isStreaming}
            aria-label="Travel question"
            className="flex-1 bg-transparent resize-none text-amber-100 text-sm placeholder-amber-900/45 leading-relaxed py-0.5 min-h-[26px] max-h-[160px] overflow-y-auto disabled:opacity-60 transition-opacity"
          />

          {/* Send button */}
          <button
            onClick={onSubmit}
            disabled={!canSend}
            type="button"
            aria-label="Send query"
            className="flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center transition-all disabled:opacity-20 disabled:cursor-not-allowed active:scale-95"
            style={{
              background: canSend
                ? "linear-gradient(135deg, #d4851a, #9a4a0a)"
                : "rgba(70,38,3,0.35)",
            }}
            title="Send (Enter)"
          >
            <SendIcon />
          </button>
        </div>

        <p className="text-center text-[10px] text-amber-900/35 mt-1.5 select-none">
          <kbd className="font-mono">Enter</kbd> to send ·{" "}
          <kbd className="font-mono">Shift+Enter</kbd> for new line · Responses stream in real-time
        </p>
      </div>
    );
  }
);
