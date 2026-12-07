import json

import pytest

from api.common.docs import CONTENT_DIR, LANGS, load_docs
from lambda_function import lambda_handler

QA_ROW_KEYS = {"no", "type", "check", "expected", "actual", "status", "source", "reqIds", "memo", "where"}
REQ_ROW_KEYS = {"id", "group", "requirement", "source", "fn", "status", "current", "qa", "todo"}
STATUS_CODES = {"OK", "NG", "Pending", "TODO"}


def _get_docs(query=None):
    event = {"httpMethod": "GET", "path": "/api/docs", "queryStringParameters": query, "body": None}
    resp = lambda_handler(event, None)
    return resp["statusCode"], json.loads(resp["body"])


# ---------- API ----------
@pytest.mark.parametrize("lang", LANGS)
def test_docs_api_returns_tabs_and_docs(lang):
    status, body = _get_docs({"lang": lang})
    assert status == 200
    assert body["lang"] == lang
    assert [p["id"] for p in body["phases"]] == ["P1", "P2"]
    assert set(body["docs"]) == {"p1-requirements", "p1-fn001-qa", "p1-fn002-qa", "p2-api-list"}
    assert all(doc["lang"] == lang for doc in body["docs"].values())


@pytest.mark.parametrize("query", [None, {"lang": "en"}])
def test_docs_api_defaults_to_vi(query):
    _, body = _get_docs(query)
    assert body["lang"] == "vi"


def test_docs_api_method_not_allowed():
    event = {"httpMethod": "POST", "path": "/api/docs", "queryStringParameters": None, "body": None}
    assert lambda_handler(event, None)["statusCode"] == 405


# ---------- Nội dung JSON (sai → CI đỏ, không deploy) ----------
@pytest.mark.parametrize("lang", LANGS)
def test_every_tab_has_matching_doc(lang):
    data = load_docs(lang)
    for phase in data["phases"]:
        for tab in phase["tabs"]:
            doc = data["docs"][tab["docId"]]
            assert doc["docId"] == tab["docId"]
            assert doc["type"] == tab["type"]


def test_no_unused_content_files():
    used = {f"{name}.{lang}.json" for lang in LANGS for name in ["tabs", *load_docs(lang)["docs"]]}
    assert {p.name for p in CONTENT_DIR.glob("*.json")} == used


@pytest.mark.parametrize("lang", LANGS)
def test_qa_docs_are_valid(lang):
    for doc in load_docs(lang)["docs"].values():
        if doc["type"] != "qa":
            continue
        assert {s["code"] for s in doc["statuses"]} == STATUS_CODES
        numbers = [r["no"] for r in doc["rows"]]
        assert len(numbers) == len(set(numbers)), f"{doc['docId']}: NO bị trùng"
        for row in doc["rows"]:
            assert set(row) == QA_ROW_KEYS, f"{doc['docId']} {row['no']}: sai key"
            assert row["status"] in STATUS_CODES, f"{doc['docId']} {row['no']}: status lạ {row['status']}"


@pytest.mark.parametrize("lang", LANGS)
def test_req_docs_are_valid(lang):
    for doc in load_docs(lang)["docs"].values():
        if doc["type"] != "req":
            continue
        assert {s["code"] for s in doc["statuses"]} == STATUS_CODES
        group_ids = {g["id"] for g in doc["groups"]}
        ids = [r["id"] for r in doc["rows"]]
        assert len(ids) == len(set(ids)), f"{doc['docId']}: ID bị trùng"
        for row in doc["rows"]:
            assert set(row) == REQ_ROW_KEYS, f"{doc['docId']} {row['id']}: sai key"
            assert row["status"] in STATUS_CODES, f"{doc['docId']} {row['id']}: status lạ {row['status']}"
            assert row["group"] in group_ids, f"{doc['docId']} {row['id']}: nhóm lạ {row['group']}"


@pytest.mark.parametrize("lang", LANGS)
def test_qa_req_ids_exist(lang):
    """Nhãn yêu cầu ở tab QA phải trỏ tới ID có thật trong tab 要件一覧 cùng Phase."""
    data = load_docs(lang)
    for phase in data["phases"]:
        docs = [data["docs"][t["docId"]] for t in phase["tabs"]]
        req_ids = {r["id"] for d in docs if d["type"] == "req" for r in d["rows"]}
        for doc in docs:
            if doc["type"] != "qa":
                continue
            for row in doc["rows"]:
                unknown = set(row["reqIds"]) - req_ids
                assert not unknown, f"{doc['docId']} {row['no']}: không có yêu cầu {unknown}"


@pytest.mark.parametrize("lang", LANGS)
def test_html_docs_have_html(lang):
    for doc in load_docs(lang)["docs"].values():
        if doc["type"] == "html":
            assert doc["html"].strip()


def test_ja_matches_vi():
    """Bản dịch phải cùng cấu trúc với bản gốc: sửa vi mà quên dịch lại ja → CI đỏ."""
    vi, ja = load_docs("vi"), load_docs("ja")
    assert [[t["docId"] for t in p["tabs"]] for p in vi["phases"]] == [
        [t["docId"] for t in p["tabs"]] for p in ja["phases"]
    ]
    for doc_id, vi_doc in vi["docs"].items():
        ja_doc = ja["docs"][doc_id]
        if vi_doc["type"] == "qa":
            keys = ("no", "status", "where", "reqIds")
        elif vi_doc["type"] == "req":
            keys = ("id", "status", "group")
            assert [g["id"] for g in vi_doc["groups"]] == [g["id"] for g in ja_doc["groups"]]
        else:
            continue
        pick = [[r[k] for k in keys] for r in vi_doc["rows"]]
        assert pick == [[r[k] for k in keys] for r in ja_doc["rows"]], f"{doc_id}: vi / ja lệch nhau"
