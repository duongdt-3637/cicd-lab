import json

from api.common.docs import CONTENT_DIR, load_docs
from lambda_function import lambda_handler

QA_ROW_KEYS = {"no", "type", "check", "expected", "actual", "status", "source", "memo", "where"}


def _get_docs():
    event = {"httpMethod": "GET", "path": "/api/docs", "queryStringParameters": None, "body": None}
    resp = lambda_handler(event, None)
    return resp["statusCode"], json.loads(resp["body"])


# ---------- API ----------
def test_docs_api_returns_tabs_and_docs():
    status, body = _get_docs()
    assert status == 200
    assert [p["id"] for p in body["phases"]] == ["P1", "P2"]
    assert set(body["docs"]) == {"p1-fn001-qa", "p1-fn002-qa", "p2-api-list"}


def test_docs_api_method_not_allowed():
    event = {"httpMethod": "POST", "path": "/api/docs", "queryStringParameters": None, "body": None}
    assert lambda_handler(event, None)["statusCode"] == 405


# ---------- Nội dung JSON (sai → CI đỏ, không deploy) ----------
def test_every_tab_has_matching_doc():
    data = load_docs()
    for phase in data["phases"]:
        for tab in phase["tabs"]:
            doc = data["docs"][tab["docId"]]
            assert doc["docId"] == tab["docId"]
            assert doc["type"] == tab["type"]


def test_no_unused_content_files():
    used = {"tabs.json"} | {f"{doc_id}.json" for doc_id in load_docs()["docs"]}
    assert {p.name for p in CONTENT_DIR.glob("*.json")} == used


def test_qa_docs_are_valid():
    for doc in load_docs()["docs"].values():
        if doc["type"] != "qa":
            continue
        statuses = {s["name"] for s in doc["statuses"]}
        numbers = [r["no"] for r in doc["rows"]]
        assert len(numbers) == len(set(numbers)), f"{doc['docId']}: NO bị trùng"
        for row in doc["rows"]:
            assert set(row) == QA_ROW_KEYS, f"{doc['docId']} {row['no']}: sai key"
            assert row["status"] in statuses, f"{doc['docId']} {row['no']}: status lạ {row['status']}"


def test_html_docs_have_html():
    for doc in load_docs()["docs"].values():
        if doc["type"] == "html":
            assert doc["html"].strip()
