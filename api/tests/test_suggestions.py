from fastapi.testclient import TestClient


def make_client(tmp_path, monkeypatch):
    monkeypatch.setenv("SAYRIGHT_SUGGESTIONS_FILE", str(tmp_path / "s.json"))
    monkeypatch.setenv("SAYRIGHT_ADMIN_KEY", "secret")
    monkeypatch.setenv("SAYRIGHT_PRELOAD", "0")
    import importlib

    main = importlib.import_module("sayright_api.main")
    from sayright_api import suggestions

    suggestions._store = None
    main._suggest_hits.clear()
    return TestClient(main.app)


def test_suggest_counts_and_admin(tmp_path, monkeypatch):
    c = make_client(tmp_path, monkeypatch)
    assert c.post("/api/suggest", json={"word": "  Siobhán  ", "category": "names"}).json()["count"] == 1
    r = c.post("/api/suggest", json={"word": "siobhán", "note": "Irish name <b>"}).json()
    assert r["count"] == 2
    c.post("/api/suggest", json={"word": "Llanelli", "category": "bogus"})
    assert c.get("/api/suggestions/stats").json() == {"words": 2, "suggestions": 3}

    assert c.get("/api/suggestions").status_code == 401
    assert c.get("/api/suggestions", headers={"x-admin-key": "nope"}).status_code == 401
    items = c.get("/api/suggestions", headers={"x-admin-key": "secret"}).json()["items"]
    assert items[0]["word"] == "Siobhán" and items[0]["categories"] == {"names": 1}
    assert items[1]["categories"] == {}


def test_suggest_rejects_junk_and_honeypot(tmp_path, monkeypatch):
    c = make_client(tmp_path, monkeypatch)
    assert c.post("/api/suggest", json={"word": "!!!"}).status_code == 400
    assert c.post("/api/suggest", json={"word": "x" * 61}).status_code == 422
    assert c.post("/api/suggest", json={"word": "Spam", "website": "http://x"}).json() == {"ok": True}
    assert c.get("/api/suggestions/stats").json() == {"words": 0, "suggestions": 0}


def test_rate_limit_ignores_spoofed_forwarded_for(tmp_path, monkeypatch):
    c = make_client(tmp_path, monkeypatch)
    codes = [
        c.post("/api/suggest", json={"word": f"Word{i}"}, headers={"x-forwarded-for": f"10.0.0.{i}"}).status_code
        for i in range(11)
    ]
    assert codes[:10] == [200] * 10 and codes[10] == 429


def test_client_ip_behind_trusted_proxy(monkeypatch):
    from starlette.requests import Request

    import sayright_api.main as main

    def req(xff: str | None) -> Request:
        headers = [(b"x-forwarded-for", xff.encode())] if xff else []
        return Request({"type": "http", "headers": headers, "client": ("10.0.0.1", 1234)})

    assert main.client_ip(req("6.6.6.6")) == "10.0.0.1"  # default: header ignored
    monkeypatch.setattr(main, "TRUSTED_PROXIES", 1)
    assert main.client_ip(req("6.6.6.6, 203.0.113.7")) == "203.0.113.7"  # proxy-appended entry
    assert main.client_ip(req(None)) == "10.0.0.1"


def test_rate_limit_sweeps_idle_ips(monkeypatch):
    from collections import defaultdict, deque

    import sayright_api.main as main

    monkeypatch.setattr(main, "_SWEEP_AT", 2)
    # The clock starts at boot, so 0.0 is still recent on a machine that has just started.
    old = float("-inf")
    hits = defaultdict(deque, {"a": deque([old]), "b": deque([old]), "c": deque()})
    from starlette.requests import Request

    main._rate_limit(Request({"type": "http", "headers": [], "client": ("d", 1)}), hits=hits)
    assert set(hits) == {"d"}


def test_azure_store(monkeypatch):
    from azure.core.exceptions import ResourceNotFoundError
    from azure.data.tables import TableServiceClient

    from sayright_api import suggestions

    rows: dict[str, dict] = {}

    class FakeTable:
        def get_entity(self, partition, row):
            if row not in rows:
                raise ResourceNotFoundError("missing")
            return rows[row]

        def upsert_entity(self, entity):
            assert not set(entity["RowKey"]) & set("/\\#?")
            rows[entity["RowKey"]] = entity

        def list_entities(self):
            return iter(rows.values())

    monkeypatch.setattr(TableServiceClient, "create_table_if_not_exists", lambda self, name: FakeTable())
    monkeypatch.setenv("SAYRIGHT_STORE", "azure")
    monkeypatch.setenv(
        "SAYRIGHT_STORAGE", "DefaultEndpointsProtocol=https;AccountName=a;AccountKey=aaaa;EndpointSuffix=core.windows.net"
    )
    monkeypatch.setattr(suggestions, "_store", None)

    suggestions.add("Siobhán", "names", None)
    assert suggestions.add("siobhán", None, "Irish name")["count"] == 2
    suggestions.add("A/B #1?", None, None)
    assert suggestions.stats() == {"words": 2, "suggestions": 3}
    assert suggestions.all_items()[0]["word"] == "Siobhán"
