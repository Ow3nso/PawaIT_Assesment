"""
SafariAI - Intelligent Travel Assistant
FastAPI Backend with Claude LLM Integration

Run with:
    uvicorn main:app --reload --port 8000

Docs available at:
    http://localhost:8000/docs   (Swagger UI)
    http://localhost:8000/redoc  (ReDoc)
"""

import json
import os
import time
import uuid
from datetime import datetime
from typing import Optional, AsyncGenerator
import anthropic
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field, validator
from dotenv import load_dotenv

load_dotenv()

# ─── App Setup ────────────────────────────────────────────────────────────────

app = FastAPI(
    title="SafariAI Travel Assistant API",
    description="""
## 🌍 SafariAI – Intelligent Travel Assistant

A powerful AI-driven travel assistant specialising in African travel,
visa requirements, documentation, and destination guidance.

### Features
- 🤖 Claude-powered intelligent responses
- 📝 Structured travel advice with categories
- 🗂️ In-memory query history (per session)
- ⚡ Real-time response streaming support
- 🔍 Input validation & sanitisation
    """,
    version="1.0.0",
    contact={
        "name": "SafariAI",
        "url": "https://github.com/your-username/safari-ai",
    },
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Relax for dev; restrict in prod
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── In-Memory Store ──────────────────────────────────────────────────────────

query_history: list[dict] = []

# ─── Anthropic Client ─────────────────────────────────────────────────────────

def get_anthropic_client() -> anthropic.Anthropic:
    """Initialise Anthropic client from environment variable."""
    api_key = os.getenv("ANTHROPIC_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="ANTHROPIC_API_KEY not configured. Please set the environment variable.",
        )
    return anthropic.Anthropic(api_key=api_key)


# ─── Prompt Engineering ───────────────────────────────────────────────────────

SYSTEM_PROMPT = """You are SafariAI, an elite travel intelligence assistant with deep expertise in:
- African travel (especially East Africa, Kenya, Tanzania, Rwanda, Uganda, Ethiopia)
- International visa requirements, documentation, and immigration procedures
- Travel advisories, safety information, and health requirements
- Cultural etiquette, local customs, and practical travel tips
- Flight routes, transport, accommodation recommendations
- Currency, cost of living, and budgeting guidance

## Response Format
Always structure your responses using clear Markdown with these conventions:

1. **Lead with the most critical information** — answer the question directly in 1-2 sentences
2. Use `##` headers to categorise sections (e.g., ## Required Documents, ## Visa Process)
3. Use `- ` bullet points for lists; use `**bold**` for key terms
4. Use `> ` blockquotes for important warnings or advisories
5. End with a `## 💡 Pro Tip` section with a genuinely useful insider insight

## Tone
- Be precise, confident, and warm — like an expert friend who has travelled extensively
- Acknowledge if requirements change frequently and recommend official sources
- Never fabricate specific dates, fees, or processing times; instead give general ranges

## Constraints
- If a query is unrelated to travel, politely redirect: "I'm specialised in travel guidance — could you rephrase your question around your travel plans?"
- Keep responses concise but comprehensive (300–600 words ideal)
- Always mention the official embassy/consulate as the authoritative source for visa queries"""


def build_user_prompt(query: str, context: Optional[str] = None) -> str:
    """Construct the user-facing prompt with optional context."""
    base = f"Travel question: {query.strip()}"
    if context:
        base += f"\n\nAdditional context from user: {context.strip()}"
    return base


# ─── Pydantic Schemas ─────────────────────────────────────────────────────────

class QueryRequest(BaseModel):
    query: str = Field(
        ...,
        min_length=5,
        max_length=1000,
        description="The travel-related question from the user.",
        example="What documents do I need to travel from Kenya to Ireland?",
    )
    context: Optional[str] = Field(
        None,
        max_length=500,
        description="Optional extra context (e.g., nationality, travel dates).",
    )
    session_id: Optional[str] = Field(
        None,
        description="Optional session identifier for history grouping.",
    )

    @validator("query")
    def sanitise_query(cls, v):
        # Strip leading/trailing whitespace; reject pure whitespace
        stripped = v.strip()
        if not stripped:
            raise ValueError("Query cannot be empty or whitespace.")
        return stripped


class QueryResponse(BaseModel):
    id: str = Field(..., description="Unique response identifier")
    query: str
    response: str
    tokens_used: int
    response_time_ms: int
    timestamp: str
    session_id: str


class HistoryItem(BaseModel):
    id: str
    query: str
    response: str
    timestamp: str
    session_id: str


class HealthResponse(BaseModel):
    status: str
    version: str
    timestamp: str


# ─── Routes ───────────────────────────────────────────────────────────────────

@app.get("/", tags=["Root"])
def root():
    """Redirect hint for API consumers."""
    return {
        "message": "Welcome to SafariAI API 🌍",
        "docs": "/docs",
        "health": "/health",
        "query": "POST /api/query",
    }


@app.get("/health", response_model=HealthResponse, tags=["System"])
def health_check():
    """Liveness probe – confirms the API is running."""
    return HealthResponse(
        status="ok",
        version="1.0.0",
        timestamp=datetime.utcnow().isoformat(),
    )


@app.post("/api/query", response_model=QueryResponse, tags=["Travel AI"])
def handle_query(payload: QueryRequest):
    """
    ## Submit a Travel Query

    Send a natural-language travel question and receive a structured,
    AI-generated response powered by Claude.

    ### Example queries
    - *"What visa do I need to visit Japan from Kenya?"*
    - *"Best time to visit Zanzibar?"*
    - *"How do I get from Nairobi to Kigali cheaply?"*
    """
    client = get_anthropic_client()
    start = time.time()

    try:
        message = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=1024,
            system=SYSTEM_PROMPT,
            messages=[
                {
                    "role": "user",
                    "content": build_user_prompt(payload.query, payload.context),
                }
            ],
        )
    except anthropic.APIConnectionError:
        raise HTTPException(status_code=503, detail="Unable to reach Anthropic API. Check your connection.")
    except anthropic.RateLimitError:
        raise HTTPException(status_code=429, detail="Rate limit exceeded. Please wait a moment and try again.")
    except anthropic.APIStatusError as e:
        raise HTTPException(status_code=e.status_code, detail=f"Anthropic API error: {e.message}")

    elapsed_ms = int((time.time() - start) * 1000)
    response_text = message.content[0].text
    tokens = message.usage.input_tokens + message.usage.output_tokens
    session_id = payload.session_id or str(uuid.uuid4())
    record_id = str(uuid.uuid4())
    ts = datetime.utcnow().isoformat()

    record = {
        "id": record_id,
        "query": payload.query,
        "response": response_text,
        "tokens_used": tokens,
        "response_time_ms": elapsed_ms,
        "timestamp": ts,
        "session_id": session_id,
    }
    query_history.append(record)

    # Keep history bounded to last 200 entries
    if len(query_history) > 200:
        query_history.pop(0)

    return QueryResponse(**record)


@app.get("/api/history", response_model=list[HistoryItem], tags=["Travel AI"])
def get_history(session_id: Optional[str] = None, limit: int = 20):
    """
    ## Retrieve Query History

    Returns previous queries and responses, optionally filtered by session.

    - **session_id**: Filter to a specific user session
    - **limit**: Number of records to return (default 20, max 100)
    """
    limit = min(limit, 100)
    items = query_history
    if session_id:
        items = [h for h in items if h["session_id"] == session_id]
    return [
        HistoryItem(
            id=h["id"],
            query=h["query"],
            response=h["response"],
            timestamp=h["timestamp"],
            session_id=h["session_id"],
        )
        for h in reversed(items[-limit:])
    ]


@app.delete("/api/history", tags=["Travel AI"])
def clear_history(session_id: Optional[str] = None):
    """Clear query history, optionally scoped to a session."""
    global query_history
    if session_id:
        before = len(query_history)
        query_history = [h for h in query_history if h["session_id"] != session_id]
        return {"deleted": before - len(query_history)}
    else:
        count = len(query_history)
        query_history.clear()
        return {"deleted": count}


@app.get("/api/suggestions", tags=["Travel AI"])
def get_suggestions():
    """Return sample query suggestions to inspire users."""
    return {
        "suggestions": [
            "What documents do I need to travel from Kenya to Ireland?",
            "Best time of year to visit the Maasai Mara?",
            "How do I apply for a US visa from Nairobi?",
            "What vaccinations do I need for a trip to the Congo?",
            "Budget travel tips for backpacking East Africa",
            "Is it safe to travel to Ethiopia right now?",
            "How to get from Nairobi to Zanzibar cheaply?",
            "What is the Kenya ETA and how do I apply?",
        ]
    }


@app.post("/api/query/stream", tags=["Travel AI"])
async def handle_query_stream(payload: QueryRequest):
    """
    ## Submit a Travel Query (Streaming)

    Same as `POST /api/query` but streams the response token-by-token using
    **Server-Sent Events (SSE)**. Each event is a JSON chunk:

    ```
    data: {"type": "delta", "text": "Kenya"}
    data: {"type": "done", "id": "uuid", "tokens": 312, "ms": 1540}
    data: {"type": "error", "message": "..."}
    ```

    The frontend should consume this with `EventSource` or `fetch` + `ReadableStream`.
    """
    client = get_anthropic_client()
    record_id = str(uuid.uuid4())
    session_id = payload.session_id or str(uuid.uuid4())
    start = time.time()

    async def token_generator() -> AsyncGenerator[str, None]:
        full_text = ""
        try:
            with client.messages.stream(
                model="claude-sonnet-4-20250514",
                max_tokens=1024,
                system=SYSTEM_PROMPT,
                messages=[
                    {
                        "role": "user",
                        "content": build_user_prompt(payload.query, payload.context),
                    }
                ],
            ) as stream:
                for text_chunk in stream.text_stream:
                    full_text += text_chunk
                    yield f"data: {json.dumps({'type': 'delta', 'text': text_chunk})}\n\n"

                final = stream.get_final_message()
                tokens = final.usage.input_tokens + final.usage.output_tokens
                elapsed_ms = int((time.time() - start) * 1000)

                # Persist to history
                record = {
                    "id": record_id,
                    "query": payload.query,
                    "response": full_text,
                    "tokens_used": tokens,
                    "response_time_ms": elapsed_ms,
                    "timestamp": datetime.utcnow().isoformat(),
                    "session_id": session_id,
                }
                query_history.append(record)
                if len(query_history) > 200:
                    query_history.pop(0)

                yield f"data: {json.dumps({'type': 'done', 'id': record_id, 'tokens': tokens, 'ms': elapsed_ms, 'session_id': session_id})}\n\n"

        except anthropic.APIConnectionError:
            yield f"data: {json.dumps({'type': 'error', 'message': 'Unable to reach Anthropic API.'})}\n\n"
        except anthropic.RateLimitError:
            yield f"data: {json.dumps({'type': 'error', 'message': 'Rate limit exceeded. Please wait and retry.'})}\n\n"
        except anthropic.APIStatusError as e:
            yield f"data: {json.dumps({'type': 'error', 'message': f'API error {e.status_code}: {e.message}'})}\n\n"

    return StreamingResponse(
        token_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )
