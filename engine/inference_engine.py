"""Mesin inferensi Forward Chaining untuk identifikasi hama dan penyakit cabai."""

from __future__ import annotations

from typing import Any, Dict, Iterable, List, Set


def _normalize_inputs(
    selected_symptoms: Iterable[str] | None,
    symptom_map: Dict[str, Dict[str, Any]],
) -> tuple[List[str], List[str]]:
    """Menormalisasi input gejala menjadi kode valid unik dan daftar kode diabaikan."""
    valid_codes: List[str] = []
    ignored_codes: List[str] = []
    seen: Set[str] = set()

    if not selected_symptoms:
        return valid_codes, ignored_codes

    for raw in selected_symptoms:
        code = str(raw).strip().upper()
        if not code or code in seen:
            continue
        seen.add(code)
        if code in symptom_map:
            valid_codes.append(code)
        else:
            ignored_codes.append(code)

    return valid_codes, ignored_codes


def _detect_conflicts(
    working_memory: Set[str], conflicts: List[Dict[str, Any]]
) -> List[Dict[str, Any]]:
    """Mendeteksi pasangan/kelompok gejala yang saling bertentangan."""
    warnings: List[Dict[str, Any]] = []
    for conflict in conflicts:
        required = conflict.get("symptoms", [])
        if required and all(code in working_memory for code in required):
            warnings.append(
                {
                    "code": conflict.get("code", "CONFLICT"),
                    "title": conflict.get("title", "Peringatan Gejala"),
                    "message": conflict.get("message", "Terdapat gejala bertentangan."),
                    "symptoms": list(required),
                }
            )
    return warnings


def forward_chaining(
    selected_symptoms: Iterable[str] | None,
    kb: Dict[str, Any],
) -> Dict[str, Any]:
    """Menjalankan inferensi Forward Chaining dengan jejak penalaran dan near-miss."""
    symptom_map: Dict[str, Dict[str, Any]] = {s["id"]: s for s in kb["symptoms"]}
    valid_codes, ignored_codes = _normalize_inputs(selected_symptoms, symptom_map)

    if not valid_codes:
        return {
            "status": "kosong",
            "message": "Pilih minimal 1 gejala terlebih dahulu untuk memulai diagnosa.",
            "selected_symptoms": [],
            "ignored_codes": ignored_codes,
            "warnings": [],
            "results": [],
            "near_misses": [],
            "trace": [],
        }

    working_memory: Set[str] = set(valid_codes)
    warnings = _detect_conflicts(working_memory, kb.get("conflicts", []))

    fired_rule_ids: Set[str] = set()
    results: List[Dict[str, Any]] = []
    trace: List[Dict[str, Any]] = []

    iteration = 0
    while True:
        iteration += 1
        newly_fired: List[str] = []
        rule_evaluations: List[Dict[str, Any]] = []

        for rule in kb["rules"]:
            rid = rule["id"]
            if rid in fired_rule_ids:
                continue

            conditions = rule["conditions"]
            matched = [c for c in conditions if c in working_memory]
            missing = [c for c in conditions if c not in working_memory]

            if not missing:
                fired_rule_ids.add(rid)
                newly_fired.append(rid)
                working_memory.add(f"RULE:{rid}")

                results.append(
                    {
                        "rule_id": rid,
                        "conclusion": rule["conclusion"],
                        "type": rule.get("type", "OPT"),
                        "subtype": rule.get("subtype", ""),
                        "summary": rule.get("summary", ""),
                        "matched_conditions": matched,
                        "matched_symptoms": [symptom_map[c] for c in matched],
                        "suggestions": list(rule.get("suggestions", [])),
                        "reference": rule.get("reference", ""),
                    }
                )
                status = "aktif"
            else:
                status = "tidak_aktif"

            rule_evaluations.append(
                {
                    "rule_id": rid,
                    "conclusion": rule["conclusion"],
                    "status": status,
                    "matched_conditions": matched,
                    "missing_conditions": missing,
                }
            )

        trace.append(
            {
                "iteration": iteration,
                "working_memory": sorted(
                    item for item in working_memory if not item.startswith("RULE:")
                ),
                "newly_fired": newly_fired,
                "rules": rule_evaluations,
            }
        )

        if not newly_fired:
            break

    near_misses: List[Dict[str, Any]] = []
    for rule in kb["rules"]:
        rid = rule["id"]
        if rid in fired_rule_ids:
            continue

        conditions = rule["conditions"]
        matched = [c for c in conditions if c in working_memory]
        missing = [c for c in conditions if c not in working_memory]
        total = len(conditions)

        if total > 0 and matched and (len(matched) / total) >= 0.5:
            ratio = len(matched) / total
            near_misses.append(
                {
                    "rule_id": rid,
                    "conclusion": rule["conclusion"],
                    "type": rule.get("type", "OPT"),
                    "matched_conditions": matched,
                    "matched_symptoms": [symptom_map[c] for c in matched],
                    "missing_conditions": missing,
                    "missing_symptoms": [symptom_map[c] for c in missing],
                    "match_ratio": ratio,
                    "match_percent": round(ratio * 100),
                }
            )

    near_misses.sort(key=lambda item: (-item["match_ratio"], item["rule_id"]))

    if results:
        status = "ok"
        message = f"Ditemukan {len(results)} kemungkinan utama berdasarkan gejala yang dipilih."
    else:
        status = "tidak_cocok"
        message = (
            "Belum ada yang cocok secara pasti dengan aturan hama atau penyakit yang tersedia. "
            "Silakan periksa bagian kemungkinan lain di bawah atau konsultasikan langsung dengan "
            "Penyuluh Pertanian Lapangan (PPL) setempat."
        )

    return {
        "status": status,
        "message": message,
        "selected_symptoms": [symptom_map[c] for c in valid_codes],
        "ignored_codes": ignored_codes,
        "warnings": warnings,
        "results": results,
        "near_misses": near_misses,
        "trace": trace,
    }
