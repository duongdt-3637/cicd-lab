"""GET /api/docs – trả về toàn bộ nội dung QA Board (danh sách tab + nội dung từng tab).

Nội dung là file JSON trong backend/content/, được zip lên Lambda cùng code (CodeUri: backend/).
Muốn sửa nội dung: sửa JSON → push main → CI deploy lại.
"""

import json
from pathlib import Path

CONTENT_DIR = Path(__file__).resolve().parents[2] / "content"


def load_docs():
    """Đọc tabs.json + file JSON của từng tab trong đó → {"phases": [...], "docs": {docId: {...}}}."""
    tabs = json.loads((CONTENT_DIR / "tabs.json").read_text(encoding="utf-8"))
    docs = {}
    for phase in tabs["phases"]:
        for tab in phase["tabs"]:
            doc_id = tab["docId"]
            docs[doc_id] = json.loads((CONTENT_DIR / f"{doc_id}.json").read_text(encoding="utf-8"))
    return {"phases": tabs["phases"], "docs": docs}


class DocsApi:
    def on_get(self, req, resp):
        resp["body"] = load_docs()
        return resp
