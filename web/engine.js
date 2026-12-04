/**
 * Mesin Prediksi Certainty Factor (CF) — Solusi Cabai
 * Terpisah sepenuhnya dari data penyakit (knowledge_base/knowledge.json).
 *
 * Rumus:
 *   CF_gejala = CF_pakar * CF_user
 *   CF_baru   = CF_lama + CF_gejala * (1 - CF_lama)
 *   Persentase = CF_akhir * 100
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.SolusiCabaiEngine = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function getCertaintyLabel(percent) {
    if (percent < 40) return "Rendah";
    if (percent <= 70) return "Sedang";
    return "Tinggi";
  }

  function sanitizeUserInputs(rawInputs, symptomMap) {
    const valid = {};
    const ignored = [];

    if (!rawInputs || typeof rawInputs !== "object") {
      return { valid, ignored };
    }

    const entries = Array.isArray(rawInputs)
      ? rawInputs.map((item) => [item?.id, item?.value ?? item?.cf ?? 1])
      : Object.entries(rawInputs);

    for (const [rawCode, rawVal] of entries) {
      const code = String(rawCode || "").trim().toUpperCase();
      if (!code) continue;

      if (!Object.prototype.hasOwnProperty.call(symptomMap, code)) {
        ignored.push(code);
        continue;
      }

      const num = Number(rawVal);
      if (!Number.isFinite(num) || num <= 0) {
        continue;
      }
      valid[code] = Math.min(1, Math.max(0, num));
    }

    return { valid, ignored };
  }

  function predictCertaintyFactor(rawUserInputs, kb) {
    if (!kb || !Array.isArray(kb.symptoms) || !Array.isArray(kb.diseases)) {
      throw new Error("Basis pengetahuan (knowledge.json) tidak valid atau belum dimuat.");
    }

    const symptomMap = {};
    for (const s of kb.symptoms) {
      symptomMap[s.id] = s;
    }

    const optionLabelMap = new Map();
    for (const opt of kb.certainty_options || []) {
      optionLabelMap.set(Number(opt.value), opt.label);
    }

    const { valid, ignored } = sanitizeUserInputs(rawUserInputs, symptomMap);
    const activeCodes = Object.keys(valid);

    if (activeCodes.length === 0) {
      return {
        status: "empty",
        message:
          "Belum ada gejala yang dipilih. Pilih minimal 1 gejala dengan keyakinan selain 'Tidak (0)' untuk memulai prediksi.",
        selected_symptoms: [],
        ignored_codes: ignored,
        top_diseases: [],
        all_ranked: [],
      };
    }

    const selectedSymptoms = activeCodes.map((code) => ({
      id: code,
      name: symptomMap[code].name,
      category: symptomMap[code].category,
      cf_user: valid[code],
      cf_user_label: optionLabelMap.get(valid[code]) || `${valid[code]}`,
    }));

    const evaluated = [];
    for (const disease of kb.diseases) {
      const weights = disease.weights || {};
      let cfCombined = 0;
      const matchedSymptoms = [];

      for (const [symptomId, rawPakar] of Object.entries(weights)) {
        const cfUser = valid[symptomId] || 0;
        if (cfUser <= 0) continue;

        const cfPakar = Number(rawPakar);
        if (!Number.isFinite(cfPakar) || cfPakar <= 0) continue;

        const cfGejala = cfPakar * cfUser;
        const cfNext = cfCombined + cfGejala * (1 - cfCombined);

        matchedSymptoms.push({
          id: symptomId,
          name: symptomMap[symptomId]?.name || symptomId,
          cf_pakar: cfPakar,
          cf_user: cfUser,
          cf_user_label: optionLabelMap.get(cfUser) || `${cfUser}`,
          cf_gejala: Number(cfGejala.toFixed(4)),
          cf_after: Number(cfNext.toFixed(4)),
        });

        cfCombined = cfNext;
      }

      const percent = Number((cfCombined * 100).toFixed(1));
      evaluated.push({
        id: disease.id,
        name: disease.name,
        scientific_name: disease.scientific_name || "",
        category: disease.category || "",
        cause: disease.cause || "",
        summary: disease.summary || "",
        image: disease.image || "images/hero-cabai.jpg",
        image_caption: disease.image_caption || disease.name,
        cf: Number(cfCombined.toFixed(4)),
        percent,
        level: getCertaintyLabel(percent),
        matched_symptoms: matchedSymptoms,
        treatments: disease.treatments || {},
        prevention: disease.prevention || "",
      });
    }

    const positive = evaluated
      .filter((d) => d.cf > 0)
      .sort((a, b) => {
        if (b.cf !== a.cf) return b.cf - a.cf;
        if (b.matched_symptoms.length !== a.matched_symptoms.length) {
          return b.matched_symptoms.length - a.matched_symptoms.length;
        }
        return a.id.localeCompare(b.id);
      });

    const topDiseases = positive.slice(0, 3);
    const threshold = Number(kb.metadata?.threshold_percent ?? 30);
    const insufficientMsg =
      kb.metadata?.insufficient_message ||
      "Gejala belum cukup untuk menyimpulkan, hubungi penyuluh pertanian setempat";

    const highestPercent = topDiseases.length > 0 ? topDiseases[0].percent : 0;
    const isInsufficient = topDiseases.length === 0 || highestPercent < threshold;

    return {
      status: isInsufficient ? "insufficient" : "ok",
      message: isInsufficient
        ? insufficientMsg
        : `Ditemukan ${topDiseases.length} kemungkinan penyakit teratas berdasarkan perhitungan Certainty Factor.`,
      selected_symptoms: selectedSymptoms,
      ignored_codes: ignored,
      top_diseases: topDiseases,
      all_ranked: positive,
    };
  }

  return {
    predictCertaintyFactor,
    getCertaintyLabel,
  };
});
