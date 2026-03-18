const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface QueryRequest {
  query: string;
  context?: string;
  session_id?: string;
}

export interface QueryResponse {
  id: string;
  query: string;
  response: string;
  tokens_used: number;
  response_time_ms: number;
  timestamp: string;
  session_id: string;
}

export interface HistoryItem {
  id: string;
  query: string;
  response: string;
  timestamp: string;
  session_id: string;
}

export interface Suggestion {
  suggestions: string[];
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(
      (err as { detail?: string }).detail || `HTTP ${res.status}: ${res.statusText}`
    );
  }
  return res.json() as Promise<T>;
}

export const api = {
  async query(payload: QueryRequest): Promise<QueryResponse> {
    const res = await fetch(`${API_URL}/api/query`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return handleResponse<QueryResponse>(res);
  },

  async getHistory(sessionId?: string, limit = 20): Promise<HistoryItem[]> {
    const params = new URLSearchParams({ limit: String(limit) });
    if (sessionId) params.set("session_id", sessionId);
    const res = await fetch(`${API_URL}/api/history?${params}`);
    return handleResponse<HistoryItem[]>(res);
  },

  async clearHistory(sessionId?: string): Promise<{ deleted: number }> {
    const params = sessionId
      ? new URLSearchParams({ session_id: sessionId })
      : new URLSearchParams();
    const res = await fetch(`${API_URL}/api/history?${params}`, {
      method: "DELETE",
    });
    return handleResponse<{ deleted: number }>(res);
  },

  async getSuggestions(): Promise<string[]> {
    const res = await fetch(`${API_URL}/api/suggestions`);
    const data = await handleResponse<Suggestion>(res);
    return data.suggestions;
  },
};
