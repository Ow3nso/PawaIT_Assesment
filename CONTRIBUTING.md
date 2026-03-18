# Contributing to SafariAI

Thank you for your interest in improving SafariAI! This document outlines how to get set up and contribute effectively.

---

## Development Setup

```bash
# 1. Fork and clone the repository
git clone https://github.com/your-username/safari-ai.git
cd safari-ai

# 2. Install all dependencies in one command
make setup

# 3. Add your API key
#    Edit backend/.env  →  ANTHROPIC_API_KEY=sk-ant-...

# 4. Start both dev servers
make dev
```

---

## Project Structure

```
backend/   FastAPI Python service — all routes in main.py
frontend/  Next.js 15 app
  src/
    app/          Next.js App Router pages and layouts
    components/   Reusable React components
    lib/          API client and custom hooks
```

---

## Workflow

1. **Branch naming**: `feature/my-feature`, `fix/bug-description`, `chore/update-deps`
2. **Commits**: Use conventional commits — `feat:`, `fix:`, `docs:`, `refactor:`, `test:`
3. **Tests**: Run `make test` before opening a PR. All tests must pass.
4. **Lint**: Run `make lint` to check TypeScript.

---

## Adding a New API Endpoint

1. Add the route function in `backend/main.py`
2. Add a corresponding Pydantic schema if new request/response shapes are needed
3. Add tests in `backend/tests/test_main.py`
4. Update the API table in `README.md`

---

## Modifying the System Prompt

The system prompt lives in `backend/main.py` under `SYSTEM_PROMPT`. See `PROMPTS.md` for a full explanation of the design rationale before making changes. Document any significant prompt changes in `PROMPTS.md`.

---

## Pull Request Checklist

- [ ] `make test` passes
- [ ] `make lint` passes
- [ ] New features have tests
- [ ] `README.md` updated if behaviour changed
- [ ] No API keys or secrets committed

---

## Reporting Issues

Please open a GitHub Issue with:
- A clear description of the bug or feature request
- Steps to reproduce (for bugs)
- Expected vs actual behaviour
