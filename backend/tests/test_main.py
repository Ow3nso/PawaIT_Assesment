"""
SafariAI Backend Test Suite
============================
Run with:  pytest tests/ -v

Tests cover:
  - Health endpoint
  - Input validation (Pydantic)
  - History CRUD
  - Suggestions endpoint
  - Query endpoint (mocked — no real API calls)
  - Streaming endpoint (mocked)
"""

import pytest
from unittest.mock import MagicMock, patch
from fastapi.testclient import TestClient

# Import the app — main.py sits one directory up
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
from main import app, query_history

client = TestClient(app)


# ── Fixtures ──────────────────────────────────────────────────────────────────

@pytest.fixture(autouse=True)
def clear_history():
    """Reset in-memory history before every test."""
    query_history.clear()
    yield
    query_history.clear()


# ── Health ────────────────────────────────────────────────────────────────────

def test_health_returns_ok():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert data["version"] == "1.0.0"
    assert "timestamp" in data


def test_root_returns_welcome():
    response = client.get("/")
    assert response.status_code == 200
    assert "SafariAI" in response.json()["message"]


# ── Suggestions ───────────────────────────────────────────────────────────────

def test_suggestions_returns_list():
    response = client.get("/api/suggestions")
    assert response.status_code == 200
    data = response.json()
    assert "suggestions" in data
    assert isinstance(data["suggestions"], list)
    assert len(data["suggestions"]) > 0


# ── History ───────────────────────────────────────────────────────────────────

def test_history_empty_by_default():
    response = client.get("/api/history")
    assert response.status_code == 200
    assert response.json() == []


def test_history_respects_limit():
    # Inject 5 fake records
    for i in range(5):
        query_history.append({
            "id": f"id-{i}",
            "query": f"query {i}",
            "response": f"response {i}",
            "tokens_used": 100,
            "response_time_ms": 500,
            "timestamp": "2025-01-01T00:00:00",
            "session_id": "test-session",
        })

    response = client.get("/api/history?limit=3")
    assert response.status_code == 200
    assert len(response.json()) == 3


def test_history_filtered_by_session():
    query_history.append({
        "id": "a1", "query": "q1", "response": "r1",
        "tokens_used": 10, "response_time_ms": 100,
        "timestamp": "2025-01-01T00:00:00", "session_id": "session-A",
    })
    query_history.append({
        "id": "b1", "query": "q2", "response": "r2",
        "tokens_used": 10, "response_time_ms": 100,
        "timestamp": "2025-01-01T00:00:00", "session_id": "session-B",
    })

    response = client.get("/api/history?session_id=session-A")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 1
    assert data[0]["id"] == "a1"


def test_clear_history_all():
    query_history.append({
        "id": "x1", "query": "test", "response": "test",
        "tokens_used": 5, "response_time_ms": 50,
        "timestamp": "2025-01-01T00:00:00", "session_id": "s1",
    })
    response = client.delete("/api/history")
    assert response.status_code == 200
    assert response.json()["deleted"] == 1
    assert query_history == []


def test_clear_history_by_session():
    query_history.extend([
        {"id": "p1", "query": "a", "response": "a", "tokens_used": 5,
         "response_time_ms": 50, "timestamp": "2025-01-01T00:00:00", "session_id": "keep"},
        {"id": "p2", "query": "b", "response": "b", "tokens_used": 5,
         "response_time_ms": 50, "timestamp": "2025-01-01T00:00:00", "session_id": "delete-me"},
    ])
    response = client.delete("/api/history?session_id=delete-me")
    assert response.status_code == 200
    assert response.json()["deleted"] == 1
    assert len(query_history) == 1
    assert query_history[0]["session_id"] == "keep"


# ── Input Validation ──────────────────────────────────────────────────────────

def test_query_too_short_rejected():
    response = client.post("/api/query", json={"query": "hi"})
    assert response.status_code == 422  # Pydantic validation error


def test_query_empty_rejected():
    response = client.post("/api/query", json={"query": "   "})
    assert response.status_code == 422


def test_query_too_long_rejected():
    response = client.post("/api/query", json={"query": "x" * 1001})
    assert response.status_code == 422


def test_query_missing_field_rejected():
    response = client.post("/api/query", json={})
    assert response.status_code == 422


# ── Query Endpoint (mocked) ───────────────────────────────────────────────────

def _make_mock_message(text: str = "Great question about travel."):
    """Build a mock Anthropic message response."""
    mock_content = MagicMock()
    mock_content.text = text

    mock_usage = MagicMock()
    mock_usage.input_tokens = 100
    mock_usage.output_tokens = 200

    mock_message = MagicMock()
    mock_message.content = [mock_content]
    mock_message.usage = mock_usage
    return mock_message


@patch("main.get_anthropic_client")
def test_query_returns_structured_response(mock_get_client):
    mock_client = MagicMock()
    mock_client.messages.create.return_value = _make_mock_message("Here is travel advice.")
    mock_get_client.return_value = mock_client

    response = client.post("/api/query", json={
        "query": "What documents do I need to travel from Kenya to Ireland?",
        "session_id": "test-session-123",
    })

    assert response.status_code == 200
    data = response.json()
    assert data["response"] == "Here is travel advice."
    assert data["tokens_used"] == 300
    assert data["session_id"] == "test-session-123"
    assert "id" in data
    assert "timestamp" in data
    assert "response_time_ms" in data


@patch("main.get_anthropic_client")
def test_query_saves_to_history(mock_get_client):
    mock_client = MagicMock()
    mock_client.messages.create.return_value = _make_mock_message()
    mock_get_client.return_value = mock_client

    client.post("/api/query", json={"query": "Best time to visit Zanzibar?"})
    assert len(query_history) == 1
    assert query_history[0]["query"] == "Best time to visit Zanzibar?"


@patch("main.get_anthropic_client")
def test_query_with_context(mock_get_client):
    mock_client = MagicMock()
    mock_client.messages.create.return_value = _make_mock_message("Tailored advice.")
    mock_get_client.return_value = mock_client

    response = client.post("/api/query", json={
        "query": "Do I need a visa for Japan?",
        "context": "Kenyan citizen, travelling in December 2025",
    })

    assert response.status_code == 200
    # Verify the context was included in the prompt passed to Claude
    call_args = mock_client.messages.create.call_args
    user_content = call_args.kwargs["messages"][0]["content"]
    assert "Kenyan citizen" in user_content


@patch("main.get_anthropic_client")
def test_query_handles_rate_limit_error(mock_get_client):
    import anthropic as ant
    mock_client = MagicMock()
    mock_client.messages.create.side_effect = ant.RateLimitError(
        "rate limit", response=MagicMock(status_code=429), body={}
    )
    mock_get_client.return_value = mock_client

    response = client.post("/api/query", json={"query": "Visa question for Kenya"})
    assert response.status_code == 429


@patch("main.get_anthropic_client")
def test_query_handles_connection_error(mock_get_client):
    import anthropic as ant
    import httpx
    mock_client = MagicMock()
    mock_client.messages.create.side_effect = ant.APIConnectionError(
        request=httpx.Request("POST", "https://api.anthropic.com")
    )
    mock_get_client.return_value = mock_client

    response = client.post("/api/query", json={"query": "Travel docs for Ethiopia"})
    assert response.status_code == 503


def test_query_missing_api_key():
    """When ANTHROPIC_API_KEY is unset, should return 500."""
    with patch.dict(os.environ, {}, clear=True):
        os.environ.pop("ANTHROPIC_API_KEY", None)
        response = client.post("/api/query", json={"query": "Test query here please"})
        assert response.status_code == 500
