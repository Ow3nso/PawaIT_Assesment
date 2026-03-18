# ──────────────────────────────────────────────────────────────────────────────
# SafariAI — Developer Makefile
#
# Usage:
#   make setup       — install all dependencies (backend + frontend)
#   make dev         — start both servers concurrently in development mode
#   make dev-back    — start backend only
#   make dev-front   — start frontend only
#   make test        — run backend test suite
#   make lint        — lint frontend TypeScript
#   make docker-up   — build and start full stack with Docker Compose
#   make docker-down — stop Docker Compose services
#   make clean       — remove build artefacts and caches
# ──────────────────────────────────────────────────────────────────────────────

.PHONY: setup dev dev-back dev-front test lint docker-up docker-down clean

# ── Setup ─────────────────────────────────────────────────────────────────────

setup: setup-backend setup-frontend

setup-backend:
	@echo "→ Installing backend dependencies…"
	cd backend && python3 -m venv .venv && \
		. .venv/bin/activate && \
		pip install --upgrade pip && \
		pip install -r requirements.txt
	@echo "→ Copying .env template…"
	@cp -n backend/.env.example backend/.env || true
	@echo "✓ Backend ready. Edit backend/.env and add your ANTHROPIC_API_KEY."

setup-frontend:
	@echo "→ Installing frontend dependencies…"
	cd frontend && npm install
	@cp -n frontend/.env.local.example frontend/.env.local || true
	@echo "✓ Frontend ready."

# ── Development Servers ────────────────────────────────────────────────────────

dev:
	@echo "→ Starting backend and frontend concurrently…"
	@echo "  Backend : http://localhost:8000/docs"
	@echo "  Frontend: http://localhost:3000"
	@(cd backend && . .venv/bin/activate && uvicorn main:app --reload --port 8000) & \
	 (cd frontend && npm run dev) & \
	 wait

dev-back:
	@echo "→ Starting backend at http://localhost:8000"
	cd backend && . .venv/bin/activate && uvicorn main:app --reload --port 8000

dev-front:
	@echo "→ Starting frontend at http://localhost:3000"
	cd frontend && npm run dev

# ── Testing ────────────────────────────────────────────────────────────────────

test:
	@echo "→ Running backend test suite…"
	cd backend && . .venv/bin/activate && pytest tests/ -v --tb=short

test-coverage:
	@echo "→ Running tests with coverage report…"
	cd backend && . .venv/bin/activate && \
		pip install pytest-cov -q && \
		pytest tests/ -v --cov=main --cov-report=term-missing

# ── Linting ────────────────────────────────────────────────────────────────────

lint:
	@echo "→ Linting frontend TypeScript…"
	cd frontend && npm run lint

# ── Docker ────────────────────────────────────────────────────────────────────

docker-up:
	@echo "→ Building and starting Docker Compose stack…"
	@if [ -z "$$ANTHROPIC_API_KEY" ]; then \
		echo "⚠ ANTHROPIC_API_KEY is not set. Export it first:"; \
		echo "  export ANTHROPIC_API_KEY=sk-ant-..."; \
		exit 1; \
	fi
	docker-compose up --build

docker-down:
	@echo "→ Stopping Docker Compose services…"
	docker-compose down

docker-logs:
	docker-compose logs -f

# ── Clean ─────────────────────────────────────────────────────────────────────

clean:
	@echo "→ Cleaning build artefacts…"
	rm -rf backend/.venv backend/__pycache__ backend/.pytest_cache
	rm -rf frontend/.next frontend/node_modules
	@echo "✓ Clean."
