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
