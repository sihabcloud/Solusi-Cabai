"""Runner pengujian penerimaan (T01-T10) dan konsistensi basis pengetahuan."""

from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from engine import forward_chaining, load_knowledge_base


def run_all_tests() -> int:
    kb_path = ROOT_DIR / "knowledge_base" / "rules.json"
    kb = load_knowledge_base(kb_path)
    cases_path = ROOT_DIR / "tests" / "test_cases.json"
    with cases_path.open("r", encoding="utf-8") as handle:
        test_cases = json.load(handle)

    passed = 0
    failed = 0

    print("=== Menjalankan Skenario Uji Sistem Pakar Cabai (T01 - T10) ===")
    for case in test_cases:
        output = forward_chaining(case["input"], kb)
        actual_rules = [item["rule_id"] for item in output["results"]]
        errors = []

        if output["status"] != case["expected_status"]:
            errors.append(
                f"status diharapkan {case['expected_status']!r}, didapat {output['status']!r}"
            )
        if actual_rules != case["expected_rules"]:
            errors.append(
                f"aturan diharapkan {case['expected_rules']!r}, didapat {actual_rules!r}"
            )
        if len(output["warnings"]) != case["expected_warnings"]:
            errors.append(
                f"jumlah peringatan diharapkan {case['expected_warnings']}, didapat {len(output['warnings'])}"
            )
        if output["ignored_codes"] != case["expected_ignored"]:
            errors.append(
                f"kode diabaikan diharapkan {case['expected_ignored']!r}, didapat {output['ignored_codes']!r}"
            )

        if errors:
            failed += 1
            print(f"[GAGAL] {case['id']} ({case['name']}): " + "; ".join(errors))
        else:
            passed += 1
            print(
                f"[LULUS] {case['id']} ({case['name']}): status={output['status']}, "
                f"aturan={actual_rules}, peringatan={len(output['warnings'])}"
            )

    # Verifikasi tambahan contoh near-miss dari PRD (G10, G11, G12 -> R04 aktif + R05 cek G13)
    nm_output = forward_chaining(["G10", "G11", "G12"], kb)
    nm_rules = [r["rule_id"] for r in nm_output["results"]]
    nm_candidates = {nm["rule_id"]: nm["missing_conditions"] for nm in nm_output["near_misses"]}
    if nm_rules == ["R04"] and nm_candidates.get("R05") == ["G13"]:
        passed += 1
        print("[LULUS] Cek Near-Miss PRD (G10, G11, G12): R04 aktif & R05 kurang G13")
    else:
        failed += 1
        print(
            f"[GAGAL] Cek Near-Miss PRD: rules={nm_rules}, near_misses={nm_candidates}"
        )

    # Verifikasi sinkronisasi web/kb-data.js dengan knowledge_base/rules.json
    kb_data_js = (ROOT_DIR / "web" / "kb-data.js").read_text(encoding="utf-8")
    expected_js = "/* Auto-synced from knowledge_base/rules.json */\nwindow.CABAI_KB = " + kb_path.read_text(encoding="utf-8").strip() + ";\n"
    if kb_data_js == expected_js:
        passed += 1
        print("[LULUS] Sinkronisasi web/kb-data.js dengan rules.json")
    else:
        failed += 1
        print("[GAGAL] web/kb-data.js tidak sinkron dengan knowledge_base/rules.json")

    # Verifikasi mesin inferensi JavaScript (web/inference.js)
    js_test = subprocess.run(
        ["node", str(ROOT_DIR / "tests" / "test_web_js.js")],
        capture_output=True,
        text=True,
        check=False,
    )
    if js_test.returncode == 0:
        passed += 1
        print(js_test.stdout.strip())
    else:
        failed += 1
        print(f"[GAGAL] Uji web/inference.js:\n{js_test.stdout}\n{js_test.stderr}")

    print(f"\nRingkasan: {passed} lulus, {failed} gagal.")
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    raise SystemExit(run_all_tests())
