"""Pemuat dan validator basis pengetahuan (knowledge_base/rules.json)."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Dict


DEFAULT_KB_PATH = Path(__file__).resolve().parent.parent / "knowledge_base" / "rules.json"


class KnowledgeBaseError(ValueError):
    """Kesalahan validasi struktur atau isi basis pengetahuan."""


def validate_knowledge_base(data: Dict[str, Any]) -> Dict[str, Any]:
    """Memvalidasi konsistensi gejala, kategori, konflik, dan aturan."""
    if not isinstance(data, dict):
        raise KnowledgeBaseError("Basis pengetahuan harus berupa objek JSON.")

    for required_key in ("categories", "symptoms", "rules"):
        if required_key not in data or not isinstance(data[required_key], list):
            raise KnowledgeBaseError(f"Kunci '{required_key}' wajib ada dan berupa daftar.")

    category_ids = set()
    for cat in data["categories"]:
        cid = cat.get("id")
        if not cid or cid in category_ids:
            raise KnowledgeBaseError(f"ID kategori tidak valid atau ganda: {cid!r}")
        category_ids.add(cid)

    symptom_map: Dict[str, Dict[str, Any]] = {}
    for symptom in data["symptoms"]:
        sid = symptom.get("id")
        if not sid or sid in symptom_map:
            raise KnowledgeBaseError(f"ID gejala tidak valid atau ganda: {sid!r}")
        if symptom.get("category") not in category_ids:
            raise KnowledgeBaseError(
                f"Gejala {sid} merujuk kategori tidak dikenal: {symptom.get('category')!r}"
            )
        symptom_map[sid] = symptom

    rule_ids = set()
    for rule in data["rules"]:
        rid = rule.get("id")
        if not rid or rid in rule_ids:
            raise KnowledgeBaseError(f"ID aturan tidak valid atau ganda: {rid!r}")
        rule_ids.add(rid)

        conditions = rule.get("conditions")
        if not isinstance(conditions, list) or not conditions:
            raise KnowledgeBaseError(f"Aturan {rid} harus memiliki minimal 1 syarat.")
        for cond in conditions:
            if cond not in symptom_map:
                raise KnowledgeBaseError(
                    f"Aturan {rid} merujuk gejala tidak terdaftar: {cond!r}"
                )

    for conflict in data.get("conflicts", []):
        for sid in conflict.get("symptoms", []):
            if sid not in symptom_map:
                raise KnowledgeBaseError(
                    f"Konflik merujuk gejala tidak terdaftar: {sid!r}"
                )

    return data


def load_knowledge_base(kb_path: str | Path | None = None) -> Dict[str, Any]:
    """Membaca dan memvalidasi berkas JSON basis pengetahuan."""
    path = Path(kb_path) if kb_path else DEFAULT_KB_PATH
    if not path.exists():
        raise KnowledgeBaseError(f"Berkas basis pengetahuan tidak ditemukan: {path}")

    with path.open("r", encoding="utf-8") as handle:
        data = json.load(handle)

    return validate_knowledge_base(data)
