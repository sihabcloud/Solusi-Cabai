"""Antarmuka baris perintah (CLI) untuk Sistem Pakar Identifikasi Hama & Penyakit Cabai."""

from __future__ import annotations

import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from engine import forward_chaining, load_knowledge_base


def run_cli() -> None:
    kb = load_knowledge_base()
    print("=== Solusi Cabai (CLI Forward Chaining) ===")
    print("Daftar Gejala:")
    for sym in kb["symptoms"]:
        print(f"  {sym['id']} - {sym['name']} ({sym['category']})")

    raw = input("\nMasukkan kode gejala dipisah koma (misal G10, G11): ").strip()
    codes = [c.strip() for c in raw.split(",") if c.strip()]
    output = forward_chaining(codes, kb)

    print(f"\nStatus : {output['status']}")
    print(f"Pesan  : {output['message']}")

    if output["ignored_codes"]:
        print(f"Kode diabaikan: {', '.join(output['ignored_codes'])}")

    for warn in output["warnings"]:
        print(f"[PERINGATAN] {warn['title']}: {warn['message']}")

    for res in output["results"]:
        print(f"\n-> [{res['rule_id']}] {res['conclusion']} ({res['type']})")
        print(f"   Alasan: {', '.join(res['matched_conditions'])}")
        for i, s in enumerate(res["suggestions"], start=1):
            print(f"   {i}. {s}")

    if output["near_misses"]:
        print("\nKemungkinan lain (perlu dicek):")
        for nm in output["near_misses"]:
            missing = ", ".join(nm["missing_conditions"])
            print(f"  - [{nm['rule_id']}] {nm['conclusion']} ({nm['match_percent']}%) -> cek {missing}")


if __name__ == "__main__":
    run_cli()
