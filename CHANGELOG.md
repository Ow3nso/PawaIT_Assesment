# Changelog

All notable changes to SafariAI are documented here.

Format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

---

## [1.0.0] — 2025-06-01

### Added
- Initial release of SafariAI Travel Intelligence Assistant
- FastAPI backend with Claude Sonnet integration
- Real-time SSE streaming endpoint (`POST /api/query/stream`)
- Standard query endpoint (`POST /api/query`)
- Per-session query history with CRUD endpoints
- Suggestion chips endpoint (`GET /api/suggestions`)
- Full Swagger/OpenAPI documentation at `/docs`
- Next.js 15 frontend with App Router
- Real-time streaming UI with blinking cursor
- History slide-in panel
- Optional context input field
- Savanna/earth tone design system
- Docker Compose full-stack deployment
- Backend test suite (22 tests, all passing)
- `PROMPTS.md` prompt engineering documentation
- `Makefile` developer workflow automation
