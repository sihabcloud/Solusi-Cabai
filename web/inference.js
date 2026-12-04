/**
 * Mesin inferensi Forward Chaining untuk identifikasi hama & penyakit cabai.
 * Mendukung eksekusi di browser maupun Node.js (untuk pengujian otomatis).
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.CabaiInference = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function normalizeInputs(selectedSymptoms, symptomMap) {
    const validCodes = [];
    const ignoredCodes = [];
    const seen = new Set();

    if (!Array.isArray(selectedSymptoms)) {
      return { validCodes, ignoredCodes };
    }

    for (const raw of selectedSymptoms) {
      const code = String(raw || "").trim().toUpperCase();
      if (!code || seen.has(code)) {
        continue;
      }
      seen.add(code);
      if (Object.prototype.hasOwnProperty.call(symptomMap, code)) {
        validCodes.push(code);
      } else {
        ignoredCodes.push(code);
      }
    }

    return { validCodes, ignoredCodes };
  }

  function detectConflicts(workingMemory, conflicts) {
    const warnings = [];
    if (!Array.isArray(conflicts)) {
      return warnings;
    }

    for (const conflict of conflicts) {
      const required = Array.isArray(conflict.symptoms) ? conflict.symptoms : [];
      if (required.length > 0 && required.every((code) => workingMemory.has(code))) {
        warnings.push({
          code: conflict.code || "CONFLICT",
          title: conflict.title || "Peringatan Gejala",
          message: conflict.message || "Terdapat gejala yang saling bertentangan.",
          symptoms: [...required],
        });
      }
    }
    return warnings;
  }

  function forwardChaining(selectedSymptoms, kb) {
    const symptomMap = {};
    for (const symptom of kb.symptoms || []) {
      symptomMap[symptom.id] = symptom;
    }

    const { validCodes, ignoredCodes } = normalizeInputs(selectedSymptoms, symptomMap);

    if (validCodes.length === 0) {
      return {
        status: "kosong",
        message: "Pilih minimal 1 gejala terlebih dahulu untuk memulai diagnosa.",
        selected_symptoms: [],
        ignored_codes: ignoredCodes,
        warnings: [],
        results: [],
        near_misses: [],
        trace: [],
      };
    }

    const workingMemory = new Set(validCodes);
    const warnings = detectConflicts(workingMemory, kb.conflicts);
    const firedRuleIds = new Set();
    const results = [];
    const trace = [];

    let iteration = 0;
    while (true) {
      iteration += 1;
      const newlyFired = [];
      const ruleEvaluations = [];

      for (const rule of kb.rules || []) {
        const rid = rule.id;
        if (firedRuleIds.has(rid)) {
          continue;
        }

        const conditions = rule.conditions || [];
        const matched = conditions.filter((c) => workingMemory.has(c));
        const missing = conditions.filter((c) => !workingMemory.has(c));

        let status = "tidak_aktif";
        if (missing.length === 0) {
          firedRuleIds.add(rid);
          newlyFired.push(rid);
          workingMemory.add(`RULE:${rid}`);
          status = "aktif";

          results.push({
            rule_id: rid,
            conclusion: rule.conclusion,
            type: rule.type || "OPT",
            subtype: rule.subtype || "",
            summary: rule.summary || "",
            matched_conditions: matched,
            matched_symptoms: matched.map((c) => symptomMap[c]),
            suggestions: Array.isArray(rule.suggestions) ? [...rule.suggestions] : [],
            reference: rule.reference || "",
          });
        }

        ruleEvaluations.push({
          rule_id: rid,
          conclusion: rule.conclusion,
          status,
          matched_conditions: matched,
          missing_conditions: missing,
        });
      }

      trace.push({
        iteration,
        working_memory: Array.from(workingMemory)
          .filter((item) => !item.startsWith("RULE:"))
          .sort(),
        newly_fired: newlyFired,
        rules: ruleEvaluations,
      });

      if (newlyFired.length === 0) {
        break;
      }
    }

    const nearMisses = [];
    for (const rule of kb.rules || []) {
      const rid = rule.id;
      if (firedRuleIds.has(rid)) {
        continue;
      }

      const conditions = rule.conditions || [];
      const matched = conditions.filter((c) => workingMemory.has(c));
      const missing = conditions.filter((c) => !workingMemory.has(c));
      const total = conditions.length;

      if (total > 0 && matched.length > 0 && matched.length / total >= 0.5) {
        const ratio = matched.length / total;
        nearMisses.push({
          rule_id: rid,
          conclusion: rule.conclusion,
          type: rule.type || "OPT",
          matched_conditions: matched,
          matched_symptoms: matched.map((c) => symptomMap[c]),
          missing_conditions: missing,
          missing_symptoms: missing.map((c) => symptomMap[c]),
          match_ratio: ratio,
          match_percent: Math.round(ratio * 100),
        });
      }
    }

    nearMisses.sort((a, b) => {
      if (b.match_ratio !== a.match_ratio) {
        return b.match_ratio - a.match_ratio;
      }
      return a.rule_id.localeCompare(b.rule_id);
    });

    const hasResults = results.length > 0;
    return {
      status: hasResults ? "ok" : "tidak_cocok",
      message: hasResults
        ? `Ditemukan ${results.length} kemungkinan utama berdasarkan gejala yang dipilih.`
        : "Belum ada yang cocok secara pasti dengan aturan hama atau penyakit yang tersedia. Silakan periksa bagian kemungkinan lain di bawah atau konsultasikan langsung dengan Penyuluh Pertanian Lapangan (PPL) setempat.",
      selected_symptoms: validCodes.map((c) => symptomMap[c]),
      ignored_codes: ignoredCodes,
      warnings,
      results,
      near_misses: nearMisses,
      trace,
    };
  }

  return { forwardChaining };
});
