# 🌍 SafariAI — Intelligent Travel Assistant

> An AI-powered travel intelligence application built with **FastAPI**, **Next.js 15**, **TailwindCSS**, and **Anthropic Claude**. Ask anything about travel — visas, destinations, documentation, safety advisories — and receive beautifully formatted, expert-level guidance.

![SafariAI Banner](https://img.shields.io/badge/SafariAI-Travel%20Intelligence-d4851a?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTAiLz48L3N2Zz4=)
![Python](https://img.shields.io/badge/Python-3.12-3776ab?style=flat-square&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?style=flat-square&logo=fastapi&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38bdf8?style=flat-square&logo=tailwindcss&logoColor=white)
![Claude](https://img.shields.io/badge/Claude-Sonnet%204-d97706?style=flat-square)

---

## ✨ Features

- 🤖 **Claude-powered AI** — Sophisticated prompt engineering produces structured, expert travel guidance
- 💬 **Chat Interface** — Conversational Q&A with message history within a session
- 📋 **Markdown Rendering** — Responses rendered with headers, lists, blockquotes, and code blocks
- 🗂️ **Query History** — Per-session history stored server-side, accessible via history panel
- ⚡ **Context Input** — Optional context field (nationality, travel dates, budget) for more tailored answers
- 💡 **Suggestion Chips** — Pre-built example queries to inspire users
- 📊 **Response Metadata** — Token usage and response time displayed per message
- 🎨 **Bespoke UI** — Savanna/earth tone aesthetic with grain overlay, smooth animations, and Playfair Display typography
- 📖 **Swagger Docs** — Full interactive API documentation at `/docs`

---

## 🏗️ Architecture

```
safari-ai/
├── backend/              # FastAPI Python service
│   ├── main.py           # All routes, schemas, business logic
│   ├── requirements.txt
│   └── .env.example
│
└── frontend/             # Next.js 15 application
    ├── src/
    │   ├── app/
    │   │   ├── layout.tsx
    │   │   ├── page.tsx  # Main UI (chat interface)
    │   │   └── globals.css
    │   └── lib/
    │       └── api.ts    # Typed API client
    ├── tailwind.config.js
    └── .env.local.example
```

---

## 🚀 Quick Start

### Prerequisites
- Python 3.12+
- Node.js 20+
- An Anthropic API key → [console.anthropic.com](https://console.anthropic.com)

---

### 1. Clone the repository

```bash
git clone https://github.com/your-username/safari-ai.git
cd safari-ai
```

---

### 2. Backend Setup

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
source venv/bin/activate          # Linux/macOS
# venv\Scripts\activate           # Windows

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY
```

**Start the backend:**
```bash
uvicorn main:app --reload --port 8000
```

The API will be live at **http://localhost:8000**  
Interactive docs: **http://localhost:8000/docs**

---

### 3. Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install

# Configure environment
cp .env.local.example .env.local
# NEXT_PUBLIC_API_URL=http://localhost:8000 (already set by default)
```

**Start the frontend:**
```bash
npm run dev
```

The app will be live at **http://localhost:3000**

---

## 🔑 Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Description |
|---|---|---|
| `ANTHROPIC_API_KEY` | ✅ Yes | Your Anthropic API key |
| `PORT` | No | Server port (default: 8000) |
| `HOST` | No | Server host (default: 0.0.0.0) |

### Frontend (`frontend/.env.local`)

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | ✅ Yes | Backend API base URL |

---

## 📡 API Reference

Full interactive docs available at `/docs` (Swagger UI) and `/redoc`.

### Core Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Liveness check |
| `POST` | `/api/query` | Submit a travel question (full response) |
| `POST` | `/api/query/stream` | Submit a query with SSE streaming |
| `GET` | `/api/history` | Retrieve query history |
| `DELETE` | `/api/history` | Clear query history |
| `GET` | `/api/suggestions` | Get example query suggestions |

### `POST /api/query`

**Request body:**
```json
{
  "query": "What documents do I need to travel from Kenya to Ireland?",
  "context": "Kenyan citizen, travelling in June 2025",
  "session_id": "optional-uuid-for-history-grouping"
}
```

**Response:**
```json
{
  "id": "uuid",
  "query": "What documents do I need...",
  "response": "## Required Documents\n\n...",
  "tokens_used": 847,
  "response_time_ms": 1243,
  "timestamp": "2025-06-01T10:30:00",
  "session_id": "uuid"
}
```

---

## 🧠 Prompt Engineering

The system prompt is crafted to make Claude behave as **SafariAI** — a specialised travel intelligence expert. Key design decisions:

### System Prompt Design
```
Role definition → Domain constraints → Response format rules → Tone guidance → Fallback behaviour
```

1. **Role Specificity**: Claude is instructed to act as an expert with deep knowledge of East African travel, visa procedures, and international documentation — not a generic assistant.

2. **Structured Output Enforcement**: The prompt mandates specific Markdown conventions (e.g., `##` for sections, `>` for warnings, closing `## 💡 Pro Tip`) to ensure every response is consistently well-formatted.

3. **Epistemic Honesty**: Claude is instructed to acknowledge when requirements change frequently and to never fabricate specific fees or processing times — directing users to official sources instead.

4. **Graceful Deflection**: Off-topic queries are handled with a polite redirect rather than a hard refusal, keeping user experience smooth.

5. **Context Injection**: Optional user context (nationality, travel dates) is injected into the user prompt to allow Claude to personalise responses without polluting the system prompt.

### User Prompt Template
```
Travel question: {query}

Additional context from user: {context}   ← only if provided
```

---

## 🎨 Design System

The UI follows a **savanna/earth tone** aesthetic inspired by East African landscapes:

| Token | Value | Usage |
|---|---|---|
| Background | `#0f0d0a` | Page background |
| Card | `#1e1a14` | Message bubbles, input |
| Gold | `#e2a233` | Accents, icons, borders |
| Text Primary | `#f5ede0` | Main text |
| Text Secondary | `#a89880` | Muted copy |
| Display Font | Playfair Display | Headers |
| Body Font | DM Sans | UI text |
| Mono Font | JetBrains Mono | Code, metadata |

---

## 🧪 Example Queries

```
"What documents do I need to travel from Kenya to Ireland?"
"Best time of year to visit the Maasai Mara?"
"How do I apply for a US visa from Nairobi?"
"What vaccinations do I need for a trip to the Congo?"
"Budget travel tips for backpacking East Africa"
"How to get from Nairobi to Zanzibar cheaply?"
"Is it safe to travel to Ethiopia right now?"
"What is the Kenya ETA and how do I apply?"
```

---

## 🚢 Deployment

### Backend — Railway / Render / Fly.io

```bash
# Procfile
web: uvicorn main:app --host 0.0.0.0 --port $PORT
```

Set `ANTHROPIC_API_KEY` as an environment variable in your hosting dashboard.

### Frontend — Vercel

```bash
npm run build   # Verify build locally
vercel deploy
```

Set `NEXT_PUBLIC_API_URL` to your deployed backend URL in Vercel's environment variables.

---

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

MIT — see [LICENSE](LICENSE) for details.

---

<div align="center">
  <p>Built with ♥ for the love of African travel</p>
  <p><strong>SafariAI</strong> — <em>Where will you go next?</em></p>
</div>

---

## 🐳 Docker (One-Command Setup)

The easiest way to run the full stack:

```bash
# 1. Copy and fill in your API key
cp backend/.env.example .env        # set ANTHROPIC_API_KEY=sk-ant-...

# 2. Start everything
docker-compose up --build
```

- Frontend → http://localhost:3000
- Backend → http://localhost:8000
- API docs → http://localhost:8000/docs

To stop: `docker-compose down`

---

## ⚡ Streaming Architecture

SafariAI uses **Server-Sent Events (SSE)** for real-time token streaming:

```
Browser                      FastAPI                  Anthropic
  │                              │                        │
  │  POST /api/query/stream      │                        │
  │─────────────────────────────>│                        │
  │                              │  stream_messages()     │
  │                              │───────────────────────>│
  │  data: {"type":"delta",...}  │  token chunk           │
  │<─────────────────────────────│<───────────────────────│
  │  data: {"type":"delta",...}  │  token chunk           │
  │<─────────────────────────────│<───────────────────────│
  │  data: {"type":"done",...}   │  stream complete       │
  │<─────────────────────────────│<───────────────────────│
```

The `useStreamingQuery` React hook handles the `ReadableStream`, parses SSE frames, and updates state on each `delta` event — producing a typewriter effect in the UI.
