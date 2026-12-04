"""GET /api/docs?lang=vi|ja – trả về toàn bộ nội dung QA Board (danh sách tab + nội dung từng tab).

Nội dung là file JSON trong backend/content/ (`<tên>.<lang>.json`), được zip lên Lambda cùng code (CodeUri: backend/).
Muốn sửa nội dung: sửa `*.vi.json` → nhờ Claude dịch lại `*.ja.json` theo glossary.md → push main → CI deploy lại.
"""

import json
from pathlib import Path

CONTENT_DIR = Path(__file__).resolve().parents[2] / "content"
LANGS = ("vi", "ja")
DEFAULT_LANG = "vi"


def _read(name, lang):
    return json.loads((CONTENT_DIR / f"{name}.{lang}.json").read_text(encoding="utf-8"))


def load_docs(lang=DEFAULT_LANG):
    """Đọc tabs + file JSON của từng tab theo ngôn ngữ → {"lang", "phases": [...], "docs": {docId: {...}}}."""
    tabs = _read("tabs", lang)
    docs = {tab["docId"]: _read(tab["docId"], lang) for phase in tabs["phases"] for tab in phase["tabs"]}
    return {"lang": lang, "phases": tabs["phases"], "docs": docs}


class DocsApi:
    def on_get(self, req, resp):
        lang = req["query"].get("lang", DEFAULT_LANG)
        if lang not in LANGS:
            lang = DEFAULT_LANG  # ngôn ngữ lạ → trả tiếng Việt thay vì lỗi
        resp["body"] = load_docs(lang)
        return resp
