/**
 * useStreamingQuery
 *
 * Consumes the POST /api/query/stream SSE endpoint and exposes:
 *   - streamingText : partial response accumulated token by token
 *   - isStreaming   : true while the stream is in flight
 *   - error         : error message string if the stream failed
 *   - submit()      : kicks off a new streaming request
 *   - reset()       : aborts any in-flight request and clears state
 *
 * The `onDone` callback receives final metadata (id, tokens, ms, session_id)
 * and a `fullText` argument — the complete accumulated response — so callers
 * don't need to read `streamingText` from a stale closure.
 */

import { useState, useCallback, useRef } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface StreamPayload {
  query: string;
  context?: string;
  session_id?: string;
}

export interface StreamDoneMeta {
  id: string;
  tokens: number;
  ms: number;
  session_id: string;
  fullText: string;  // ← complete accumulated text; avoids stale-closure issues
}

interface SSEEvent {
  type: "delta" | "done" | "error";
  text?: string;
  message?: string;
  id?: string;
  tokens?: number;
  ms?: number;
  session_id?: string;
}

interface UseStreamingQueryResult {
  streamingText: string;
  isStreaming: boolean;
  error: string | null;
  submit: (payload: StreamPayload, onDone?: (meta: StreamDoneMeta) => void) => Promise<void>;
  reset: () => void;
}

export function useStreamingQuery(): UseStreamingQueryResult {
  const [streamingText, setStreamingText] = useState("");
  const [isStreaming, setIsStreaming]     = useState(false);
  const [error, setError]                 = useState<string | null>(null);

  // Use a ref for the abort controller so it doesn't trigger re-renders
  const abortRef = useRef<AbortController | null>(null);

  // Accumulate text in a ref so `onDone` always sees the final value,
  // regardless of React's batched state update timing.
  const accumulatedRef = useRef("");

  const reset = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    accumulatedRef.current = "";
    setStreamingText("");
    setIsStreaming(false);
    setError(null);
  }, []);

  const submit = useCallback(
    async (payload: StreamPayload, onDone?: (meta: StreamDoneMeta) => void) => {
      // Abort any previous in-flight request
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      accumulatedRef.current = "";
      setStreamingText("");
      setError(null);
      setIsStreaming(true);

      try {
        const response = await fetch(`${API_URL}/api/query/stream`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });

        if (!response.ok) {
          const errBody = await response.json().catch(() => ({}));
          throw new Error(
            (errBody as { detail?: string }).detail || `HTTP ${response.status}`
          );
        }

        if (!response.body) throw new Error("No response body received from server.");

        const reader  = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer    = "";

        // Read the stream chunk by chunk
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });

          // SSE frames are separated by double newlines
          const frames = buffer.split("\n\n");
          buffer = frames.pop() ?? ""; // keep the incomplete last frame

          for (const frame of frames) {
            // Each frame may contain multiple lines; find the data line
            const dataLine = frame
              .split("\n")
              .find((l) => l.startsWith("data: "));

            if (!dataLine) continue;

            const raw = dataLine.slice(6).trim();
            if (!raw) continue;

            let event: SSEEvent;
            try {
              event = JSON.parse(raw);
            } catch {
              continue; // malformed JSON — skip
            }

            if (event.type === "delta" && event.text) {
              accumulatedRef.current += event.text;
              setStreamingText(accumulatedRef.current);

            } else if (event.type === "done") {
              onDone?.({
                id:         event.id!,
                tokens:     event.tokens!,
                ms:         event.ms!,
                session_id: event.session_id!,
                fullText:   accumulatedRef.current,
              });

            } else if (event.type === "error") {
              setError(event.message ?? "An unknown stream error occurred.");
            }
          }
        }

      } catch (err) {
        if ((err as Error).name === "AbortError") return; // intentional cancel
        setError(err instanceof Error ? err.message : "An unexpected error occurred.");
      } finally {
        setIsStreaming(false);
        abortRef.current = null;
      }
    },
    []
  );

  return { streamingText, isStreaming, error, submit, reset };
}
