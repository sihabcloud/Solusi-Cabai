(function () {
  "use strict";

  const KB = window.SOLUSI_CABAI_KB;
  const Engine = window.SolusiCabaiEngine;

  if (!KB || !Engine) {
    console.error("knowledge-data.js atau engine.js gagal dimuat.");
    return;
  }

  const STORAGE_HISTORY_KEY = "solusi_cabai_cf_history_v1";

  const state = {
    currentView: "beranda",
    activeCategory: KB.categories[0]?.id || "buah",
    visitedCategories: new Set([KB.categories[0]?.id || "buah"]),
    searchQuery: "",
    catalogFilter: "all",
    catalogSearch: "",
    answers: {}, // { G01: 0.8, ... }
    lastPrediction: null,
    history: [],
    isSpeaking: false,
    activeModalDisease: null,
  };

  const symptomMap = new Map(KB.symptoms.map((s) => [s.id, s]));
  const optionLabelMap = new Map(KB.certainty_options.map((o) => [Number(o.value), o.label]));

  function escapeHtml(text) {
    return String(text ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function stopSpeech() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    state.isSpeaking = false;
    const label = document.getElementById("speak-label");
    if (label) label.textContent = "Bacakan Suara";
  }

  // ==================== PREFERENSI KENYAMANAN (25+ & LANSIA) ====================

  function applyFontSize(size) {
    const allowed = ["normal", "large", "xlarge"];
    const chosen = allowed.includes(size) ? size : "normal";
    document.documentElement.setAttribute("data-font-size", chosen);
    try {
      localStorage.setItem("solusi_cabai_font", chosen);
    } catch (_) {}

    document.querySelectorAll("[data-font]").forEach((btn) => {
      const active = btn.getAttribute("data-font") === chosen;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  function applyTheme(theme) {
    const chosen = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", chosen);
    try {
      localStorage.setItem("solusi_cabai_theme", chosen);
    } catch (_) {}

    const icon = document.getElementById("theme-icon");
    if (icon) {
      icon.textContent = chosen === "dark" ? "light_mode" : "dark_mode";
    }
  }

  function loadHistoryFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_HISTORY_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      state.history = Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      state.history = [];
    }
  }

  function saveHistoryToStorage() {
    try {
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(state.history));
    } catch (_) {}
  }

  function initPreferences() {
    let savedFont = "normal";
    let savedTheme = "light";
    try {
      savedFont = localStorage.getItem("solusi_cabai_font") || "normal";
      savedTheme = localStorage.getItem("solusi_cabai_theme") || "light";
    } catch (_) {}

    applyFontSize(savedFont);
    applyTheme(savedTheme);
    loadHistoryFromStorage();

    document.querySelectorAll("[data-font]").forEach((btn) => {
      btn.addEventListener("click", () => applyFontSize(btn.getAttribute("data-font")));
    });

    document.getElementById("theme-toggle")?.addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme");
      applyTheme(cur === "dark" ? "light" : "dark");
    });
  }

  // ==================== NAVIGASI ANTAR LAYAR ====================

  function switchView(viewName) {
    stopSpeech();
    state.currentView = viewName;

    document.querySelectorAll(".view-section").forEach((sec) => {
      const match = sec.id === `view-${viewName}`;
      sec.hidden = !match;
      sec.classList.toggle("active", match);
    });

    document.querySelectorAll("[data-nav]").forEach((btn) => {
      const match = btn.getAttribute("data-nav") === viewName;
      btn.classList.toggle("active", match);
      btn.setAttribute("aria-current", match ? "page" : "false");
    });

    if (viewName === "hasil") {
      if (!state.lastPrediction && getAnsweredCount() > 0) {
        state.lastPrediction = Engine.predictCertaintyFactor(state.answers, KB);
      }
      renderResultView();
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ==================== BERANDA: KATALOG 8 PENYAKIT ====================

  function openCatalogModal(disease) {
    const modal = document.getElementById("catalog-modal");
    if (!modal || !disease) return;
    state.activeModalDisease = disease;

    const badge = document.getElementById("modal-type-badge");
    if (badge) {
      badge.className = "badge-pill badge-penyakit";
      badge.textContent = disease.category;
    }

    const titleEl = document.getElementById("modal-title");
    const subEl = document.getElementById("modal-subtitle");
    if (titleEl) titleEl.textContent = `${disease.name} (${disease.scientific_name})`;
    if (subEl) subEl.textContent = disease.cause;

    const modalImg = document.getElementById("modal-img");
    if (modalImg) {
      modalImg.src = disease.image;
      modalImg.alt = disease.image_caption || disease.name;
    }

    const chipsWrap = document.getElementById("modal-symptoms-chips");
    if (chipsWrap) {
      chipsWrap.innerHTML = Object.entries(disease.weights)
        .map(([sid, weight]) => {
          const s = symptomMap.get(sid);
          return `<span class="reason-chip"><strong>${escapeHtml(sid)}</strong> · ${escapeHtml(s ? s.name : sid)} (bobot ${weight})</span>`;
        })
        .join("");
    }

    const treatBox = document.getElementById("modal-treatment-container");
    const t = disease.treatments || {};
    if (treatBox) {
      treatBox.innerHTML = `
        <p style="margin:0 0 0.45rem;"><strong>Segera dilakukan:</strong> ${escapeHtml((t.segera || []).join(" "))}</p>
        <p style="margin:0 0 0.45rem;"><strong>Budidaya/sanitasi:</strong> ${escapeHtml((t.budidaya || []).join(" "))}</p>
        <p style="margin:0 0 0.45rem;"><strong>Hayati/organik:</strong> ${escapeHtml((t.hayati || []).join(" "))}</p>
        <p style="margin:0;"><strong>Kimia (bahan aktif):</strong> ${escapeHtml((t.kimia || []).join(" "))}</p>
      `;
    }

    modal.hidden = false;
    document.getElementById("close-catalog-modal")?.focus();
  }

  function closeCatalogModal() {
    const modal = document.getElementById("catalog-modal");
    if (modal) modal.hidden = true;
  }

  function renderCatalog() {
    const grid = document.getElementById("catalog-grid");
    const emptyEl = document.getElementById("catalog-empty");
    const countEl = document.getElementById("catalog-count");
    if (!grid) return;

    const q = state.catalogSearch.trim().toLowerCase();
    const filtered = KB.diseases.filter((d) => {
      if (state.catalogFilter !== "all" && d.category !== state.catalogFilter) return false;
      if (!q) return true;
      const symptomNames = Object.keys(d.weights)
        .map((sid) => symptomMap.get(sid)?.name || "")
        .join(" ");
      const hay = `${d.id} ${d.name} ${d.scientific_name} ${d.category} ${d.summary} ${symptomNames}`.toLowerCase();
      return hay.includes(q);
    });

    if (countEl) {
      countEl.textContent = `Menampilkan ${filtered.length} dari ${KB.diseases.length} penyakit`;
    }

    if (filtered.length === 0) {
      grid.innerHTML = "";
      if (emptyEl) emptyEl.hidden = false;
      return;
    }

    if (emptyEl) emptyEl.hidden = true;
    grid.innerHTML = filtered
      .map(
        (d) => `
          <button type="button" class="catalog-card" data-disease-id="${escapeHtml(d.id)}" aria-label="Lihat detail ${escapeHtml(d.name)}">
            <div>
              <div class="catalog-card-art">
                <img src="${escapeHtml(d.image)}" alt="${escapeHtml(d.image_caption || d.name)}" class="catalog-card-photo" loading="lazy" />
              </div>
              <div class="catalog-card-head" style="margin-top: 0.9rem;">
                <div>
                  <h3>${escapeHtml(d.name)}</h3>
                  <p class="catalog-subtype">${escapeHtml(d.scientific_name)}</p>
                </div>
                <span class="badge-pill badge-penyakit">${escapeHtml(d.category)}</span>
              </div>
              <p class="catalog-summary" style="margin-top: 0.55rem;">${escapeHtml(d.summary)}</p>
            </div>
            <div class="catalog-card-foot">
              <span class="rule-mono-tag">${escapeHtml(d.id)} • ${Object.keys(d.weights).length} gejala</span>
              <span class="card-action-link">
                <span>Lihat Solusi</span>
                <span class="material-symbols-outlined" aria-hidden="true" style="font-size:1.05rem;">arrow_forward</span>
              </span>
            </div>
          </button>
        `
      )
      .join("");
  }

  function bindCatalogGridDelegation() {
    const grid = document.getElementById("catalog-grid");
    if (!grid) return;
    grid.addEventListener("click", (e) => {
      const card = e.target.closest(".catalog-card");
      if (!card) return;
      const found = KB.diseases.find((d) => d.id === card.getAttribute("data-disease-id"));
      openCatalogModal(found);
    });
  }

  // ==================== KUESIONER GEJALA + PROGRESS BAR ====================

  function getAnsweredEntries() {
    return Object.entries(state.answers).filter(([, val]) => Number(val) > 0);
  }

  function getAnsweredCount() {
    return getAnsweredEntries().length;
  }

  function updateProgressAndDock() {
    const answered = getAnsweredEntries();
    const count = answered.length;

    const desktopBadge = document.getElementById("nav-count-desktop");
    const mobileBadge = document.getElementById("nav-count-mobile");
    [desktopBadge, mobileBadge].forEach((b) => {
      if (!b) return;
      b.hidden = count === 0;
      b.textContent = String(count);
    });

    const clearTopBtn = document.getElementById("btn-clear-top");
    if (clearTopBtn) clearTopBtn.hidden = count === 0;

    // Progress bar berdasarkan bagian tanaman yang sedang/sudah diperiksa
    const totalParts = KB.categories.length;
    const currentIdx = KB.categories.findIndex((c) => c.id === state.activeCategory);
    const stepLabel = document.getElementById("progress-step-label");
    const answeredLabel = document.getElementById("progress-answered-label");
    const barFill = document.getElementById("progress-bar-fill");
    const barTrack = document.getElementById("questionnaire-progressbar");

    let pct = 100;
    if (state.activeCategory === "all") {
      if (stepLabel) stepLabel.textContent = `Semua Bagian (20 Pertanyaan Gejala)`;
      pct = Math.max(20, Math.round((count / KB.symptoms.length) * 100));
    } else {
      const stepNum = currentIdx >= 0 ? currentIdx + 1 : 1;
      const catObj = KB.categories[currentIdx] || KB.categories[0];
      if (stepLabel) {
        stepLabel.textContent = `Bagian ${stepNum} dari ${totalParts}: ${catObj.label}`;
      }
      pct = Math.round((state.visitedCategories.size / totalParts) * 100);
    }

    if (answeredLabel) answeredLabel.textContent = `${count} dari ${KB.symptoms.length} gejala dipilih`;
    if (barFill) barFill.style.width = `${pct}%`;
    if (barTrack) barTrack.setAttribute("aria-valuenow", String(pct));

    // Sticky dock
    const badge = document.getElementById("selected-count-badge");
    const hint = document.getElementById("selected-preview-text");
    const chipsBox = document.getElementById("dock-selected-chips");

    if (badge) badge.textContent = `${count} gejala dipilih`;
    if (hint) {
      hint.textContent =
        count === 0
          ? "Pilih minimal 1 gejala untuk menghitung prediksi."
          : "Ketuk × untuk mengembalikan gejala ke Tidak (0).";
    }

    if (chipsBox) {
      if (count === 0) {
        chipsBox.innerHTML = "";
      } else {
        chipsBox.innerHTML = answered
          .map(([sid, val]) => {
            const sym = symptomMap.get(sid);
            const lbl = optionLabelMap.get(Number(val)) || val;
            return `
              <button type="button" class="dock-chip-remove" data-remove-id="${escapeHtml(sid)}" title="Reset ${escapeHtml(sym?.name || sid)}">
                <span>${escapeHtml(sid)}: ${escapeHtml(lbl)}</span>
                <span aria-hidden="true">×</span>
              </button>
            `;
          })
          .join("");

        chipsBox.querySelectorAll("[data-remove-id]").forEach((btn) => {
          btn.addEventListener("click", () => {
            delete state.answers[btn.getAttribute("data-remove-id")];
            updateProgressAndDock();
            renderCategoryTabs();
            renderQuestionnaire();
          });
        });
      }
    }

    if (count > 0) {
      const emptyAlert = document.getElementById("empty-alert");
      if (emptyAlert) emptyAlert.hidden = true;
    }

    // Step Next / Prev buttons
    const prevBtn = document.getElementById("btn-prev-part");
    const nextBtn = document.getElementById("btn-next-part");
    if (prevBtn && nextBtn) {
      if (state.activeCategory === "all") {
        prevBtn.hidden = true;
        nextBtn.hidden = true;
      } else {
        prevBtn.hidden = currentIdx <= 0;
        const isLast = currentIdx >= totalParts - 1;
        nextBtn.hidden = isLast;
      }
    }
  }

  function renderCategoryTabs() {
    const container = document.getElementById("category-tabs");
    if (!container) return;

    const tabs = [
      ...KB.categories.map((c, idx) => ({
        id: c.id,
        label: `${idx + 1}. ${c.label}`,
        icon: c.icon || "eco",
      })),
      { id: "all", label: "Semua Pertanyaan", icon: "apps" },
    ];

    container.innerHTML = tabs
      .map((tab) => {
        const syms = KB.symptoms.filter((s) => tab.id === "all" || s.category === tab.id);
        const chosenCount = syms.filter((s) => Number(state.answers[s.id] || 0) > 0).length;
        const active = state.activeCategory === tab.id;

        return `
          <button
            type="button"
            role="tab"
            aria-selected="${active}"
            class="cat-tab ${active ? "active" : ""}"
            data-category="${escapeHtml(tab.id)}"
          >
            <span class="material-symbols-outlined" aria-hidden="true">${escapeHtml(tab.icon)}</span>
            <span>${escapeHtml(tab.label)} (${syms.length})</span>
            ${chosenCount > 0 ? `<span class="cat-selected-count">${chosenCount}</span>` : ""}
          </button>
        `;
      })
      .join("");

    container.querySelectorAll(".cat-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        const catId = tab.getAttribute("data-category");
        state.activeCategory = catId;
        if (catId !== "all") {
          state.visitedCategories.add(catId);
        }
        renderCategoryTabs();
        renderQuestionnaire();
        updateProgressAndDock();
      });
    });
  }

  function getOptionActiveClass(val) {
    if (val === 0) return "active-zero";
    if (val <= 0.4) return "active-low";
    if (val <= 0.6) return "active-mid";
    if (val <= 0.8) return "active-high";
    return "active-max";
  }

  function renderQuestionnaire() {
    const listEl = document.getElementById("questionnaire-list");
    if (!listEl) return;

    const q = state.searchQuery.trim().toLowerCase();
    const filtered = KB.symptoms.filter((s) => {
      if (!q && state.activeCategory !== "all" && s.category !== state.activeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        s.id.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.visual_cue.toLowerCase().includes(q)
      );
    });

    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div class="alert-banner alert-info">
          <span class="material-symbols-outlined" aria-hidden="true">search_off</span>
          <div>
            <strong>Gejala tidak ditemukan</strong>
            <p>Coba kata kunci lain atau pilih tab <em>Semua Pertanyaan</em>.</p>
          </div>
        </div>
      `;
      return;
    }

    listEl.innerHTML = filtered
      .map((s) => {
        const currentVal = Number(state.answers[s.id] ?? 0);
        const hasAnswer = currentVal > 0;

        const buttonsHtml = KB.certainty_options
          .map((opt) => {
            const isSelected = currentVal === Number(opt.value);
            const activeCls = isSelected ? getOptionActiveClass(Number(opt.value)) : "";
            return `
              <button
                type="button"
                class="cf-pill ${activeCls}"
                data-symptom-id="${escapeHtml(s.id)}"
                data-cf-value="${opt.value}"
                aria-pressed="${isSelected}"
              >
                <span>${escapeHtml(opt.label)}</span>
                <small>(${opt.value})</small>
              </button>
            `;
          })
          .join("");

        return `
          <article class="question-card ${hasAnswer ? "has-answer" : ""}">
            <div class="question-head">
              <div>
                <h2 class="question-title">Apakah terlihat: ${escapeHtml(s.name)}?</h2>
                <p class="question-cue">
                  <span class="material-symbols-outlined" aria-hidden="true" style="font-size:1rem;">visibility</span>
                  <span>${escapeHtml(s.visual_cue)}</span>
                </p>
              </div>
              <span class="symptom-code">${escapeHtml(s.id)}</span>
            </div>
            <div class="certainty-options-grid" role="group" aria-label="Tingkat keyakinan untuk ${escapeHtml(s.name)}">
              ${buttonsHtml}
            </div>
          </article>
        `;
      })
      .join("");

    listEl.querySelectorAll(".cf-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sid = btn.getAttribute("data-symptom-id");
        const val = Number(btn.getAttribute("data-cf-value"));
        if (val <= 0) {
          delete state.answers[sid];
        } else {
          state.answers[sid] = val;
        }
        updateProgressAndDock();
        renderCategoryTabs();
        renderQuestionnaire();
      });
    });
  }

  function runPrediction() {
    const result = Engine.predictCertaintyFactor(state.answers, KB);
    if (result.status === "empty") {
      const emptyAlert = document.getElementById("empty-alert");
      if (emptyAlert) {
        emptyAlert.hidden = false;
        emptyAlert.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    state.lastPrediction = result;
    const now = new Date();
    const top = result.top_diseases[0];
    state.history.unshift({
      id: Date.now(),
      timestamp: now.toLocaleString("id-ID", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }),
      status: result.status,
      topName:
        result.status === "insufficient"
          ? "Gejala belum cukup (<30%)"
          : `${top.name} (${top.percent}%)`,
      answers: { ...state.answers },
      prediction: result,
    });
    if (state.history.length > 10) state.history.length = 10;
    saveHistoryToStorage();

    renderResultView();
    switchView("hasil");
  }

  // ==================== HASIL PREDIKSI & 4 TAB PENANGANAN ====================

  function getLevelClasses(level) {
    if (level === "Tinggi") return { badge: "level-tinggi", gauge: "cf-gauge-fill-tinggi" };
    if (level === "Sedang") return { badge: "level-sedang", gauge: "cf-gauge-fill-sedang" };
    return { badge: "level-rendah", gauge: "cf-gauge-fill-rendah" };
  }

  function renderLocalHistory() {
    const list = document.getElementById("local-history-list");
    const countEl = document.getElementById("history-strip-count");
    const clearBtn = document.getElementById("btn-clear-history");
    if (!list) return;

    if (countEl) countEl.textContent = `${state.history.length} riwayat`;
    if (clearBtn) clearBtn.hidden = state.history.length === 0;

    if (state.history.length === 0) {
      list.innerHTML = `<p style="margin:0; color:var(--on-surface-variant);">Belum ada riwayat diagnosis tersimpan di perangkat ini.</p>`;
      return;
    }

    list.innerHTML = state.history
      .map((item, idx) => {
        const countSyms = Object.keys(item.answers || {}).length;
        return `
          <article class="history-mini-card">
            <div>
              <strong style="display:block;">${escapeHtml(item.topName)}</strong>
              <span style="font-size:0.86rem; color:var(--on-surface-variant);">
                ${escapeHtml(item.timestamp)} • ${countSyms} gejala dipilih
              </span>
            </div>
            <button type="button" class="btn btn-secondary btn-sm btn-open-history" data-hidx="${idx}">
              Buka
            </button>
          </article>
        `;
      })
      .join("");

    list.querySelectorAll(".btn-open-history").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = state.history[Number(btn.getAttribute("data-hidx"))];
        if (!item) return;
        state.answers = { ...item.answers };
        state.lastPrediction = item.prediction;
        updateProgressAndDock();
        renderCategoryTabs();
        renderQuestionnaire();
        renderResultView();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
  }

  function renderResultView() {
    const container = document.getElementById("result-container");
    const subtitle = document.getElementById("result-status-subtitle");
    const warningEl = document.getElementById("mandatory-warning-text");
    if (warningEl) warningEl.textContent = KB.metadata.warning_disclaimer;
    if (!container) return;

    const pred = state.lastPrediction;
    if (!pred || pred.status === "empty") {
      if (subtitle) subtitle.textContent = "Belum ada kuesioner yang dijalankan.";
      container.innerHTML = `
        <div class="alert-banner alert-info">
          <span class="material-symbols-outlined alert-ico" aria-hidden="true">quiz</span>
          <div>
            <strong>Belum Ada Data Pemeriksaan</strong>
            <p>Silakan isi kuesioner gejala tanaman cabai terlebih dahulu untuk melihat hasil prediksi.</p>
            <div style="margin-top: 0.9rem;">
              <button type="button" class="btn btn-chili" id="btn-go-pick">Isi Kuesioner Sekarang →</button>
            </div>
          </div>
        </div>
      `;
      document.getElementById("btn-go-pick")?.addEventListener("click", () => switchView("kuesioner"));
      renderLocalHistory();
      return;
    }

    if (subtitle) subtitle.textContent = pred.message;

    let topBanner = "";
    if (pred.status === "insufficient") {
      topBanner = `
        <div class="alert-banner alert-warning" role="alert">
          <span class="material-symbols-outlined alert-ico" aria-hidden="true">support_agent</span>
          <div>
            <strong>${escapeHtml(pred.message)}</strong>
            <p>Keyakinan tertinggi saat ini di bawah 30% sehingga belum cukup kuat untuk menyimpulkan penyakit secara pasti. Berikut tetap ditampilkan perkiraan teratas sebagai catatan awal.</p>
          </div>
        </div>
      `;
    }

    const userSymptomChips = pred.selected_symptoms
      .map(
        (s) =>
          `<span class="reason-chip"><strong>${escapeHtml(s.id)}</strong> · ${escapeHtml(s.name)} (${escapeHtml(s.cf_user_label)} ${s.cf_user})</span>`
      )
      .join("");

    const cardsHtml = pred.top_diseases
      .map((d, index) => {
        const cls = getLevelClasses(d.level);
        const matchedChips = d.matched_symptoms
          .map(
            (m) =>
              `<span class="reason-chip">✓ <strong>${escapeHtml(m.id)}</strong> · ${escapeHtml(m.name)} (Anda: ${escapeHtml(m.cf_user_label)} ${m.cf_user}, Pakar: ${m.cf_pakar})</span>`
          )
          .join("");

        const t = d.treatments || {};
        const tabDefs = [
          { key: "segera", label: "a. Segera Dilakukan", items: t.segera || [] },
          { key: "budidaya", label: "b. Budidaya / Sanitasi", items: t.budidaya || [] },
          { key: "hayati", label: "c. Hayati / Organik", items: t.hayati || [] },
          { key: "kimia", label: "d. Kimia (Bahan Aktif)", items: t.kimia || [] },
        ];

        const tabButtonsHtml = tabDefs
          .map(
            (tb, ti) => `
              <button
                type="button"
                class="treatment-tab-btn ${ti === 0 ? "active" : ""}"
                data-card-idx="${index}"
                data-tab-key="${tb.key}"
              >
                ${escapeHtml(tb.label)}
              </button>
            `
          )
          .join("");

        const tabPanelsHtml = tabDefs
          .map(
            (tb, ti) => `
              <div
                class="treatment-panel"
                data-panel-card="${index}"
                data-panel-key="${tb.key}"
                ${ti === 0 ? "" : "hidden"}
              >
                <ul>
                  ${tb.items.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}
                </ul>
              </div>
            `
          )
          .join("");

        return `
          <article class="diag-primary-card" style="margin-bottom: 1.35rem;">
            <div class="diag-badges-row">
              <span class="rank-pill">Peringkat #${index + 1}</span>
              <span class="badge-pill badge-penyakit">${escapeHtml(d.category)}</span>
              <span class="badge-pill ${cls.badge}">Tingkat: ${escapeHtml(d.level)}</span>
            </div>

            <div class="disease-result-grid">
              <div>
                <img src="${escapeHtml(d.image)}" alt="${escapeHtml(d.image_caption)}" class="disease-result-photo" />
              </div>
              <div>
                <h2 class="diag-title-lg">${escapeHtml(d.name)} <span style="font-size:0.72em; color:var(--on-surface-variant);">(${escapeHtml(d.scientific_name)})</span></h2>
                <p class="diag-summary-text" style="margin-top:0.4rem;"><strong>Penyebab:</strong> ${escapeHtml(d.cause)}</p>

                <div class="cf-gauge-box">
                  <div class="cf-gauge-head">
                    <span>Persentase Keyakinan (Certainty Factor)</span>
                    <span class="cf-percent-big">${d.percent}%</span>
                  </div>
                  <div class="cf-gauge-track">
                    <div class="${cls.gauge}" style="width: ${Math.min(100, d.percent)}%;"></div>
                  </div>
                </div>
              </div>
            </div>

            <div class="diag-divider-block">
              <h3 class="card-heading-sm">Gejala yang Cocok dengan Jawaban Anda</h3>
              <div class="chip-wrap">${matchedChips}</div>
            </div>

            <div class="diag-divider-block" style="margin-top: 1rem;">
              <h3 class="card-heading-sm" style="margin-bottom:0.25rem;">Panduan Penanganan</h3>
              <div class="treatment-tabs-bar">${tabButtonsHtml}</div>
              ${tabPanelsHtml}
            </div>

            <div class="prevention-callout">
              <strong>Pencegahan Jangka Panjang:</strong> ${escapeHtml(d.prevention)}
            </div>
          </article>
        `;
      })
      .join("");

    container.innerHTML = `
      ${topBanner}
      <section class="surface-card" style="margin-bottom: 1.25rem;">
        <h2 class="card-heading-sm">Ringkasan Jawaban Gejala Anda (${pred.selected_symptoms.length})</h2>
        <div class="chip-wrap">${userSymptomChips}</div>
      </section>
      ${cardsHtml}
    `;

    // Interaksi 4 tab penanganan di tiap kartu penyakit
    container.querySelectorAll(".treatment-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cardIdx = btn.getAttribute("data-card-idx");
        const tabKey = btn.getAttribute("data-tab-key");

        container
          .querySelectorAll(`.treatment-tab-btn[data-card-idx="${cardIdx}"]`)
          .forEach((b) => b.classList.toggle("active", b === btn));

        container
          .querySelectorAll(`.treatment-panel[data-panel-card="${cardIdx}"]`)
          .forEach((panel) => {
            panel.hidden = panel.getAttribute("data-panel-key") !== tabKey;
          });
      });
    });

    renderLocalHistory();
  }

  // ==================== BACA SUARA (RAMAH USIA 25+ & LANSIA) ====================

  function toggleSpeakResult() {
    if (!("speechSynthesis" in window)) return;
    if (state.isSpeaking) {
      stopSpeech();
      return;
    }

    const pred = state.lastPrediction;
    if (!pred) return;

    const parts = [pred.message];
    if (pred.top_diseases && pred.top_diseases.length > 0) {
      const top = pred.top_diseases[0];
      parts.push(
        `Kemungkinan paling tinggi adalah ${top.name}, dengan keyakinan ${top.percent} persen, kategori ${top.level}.`
      );
      if (top.treatments?.segera?.length) {
        parts.push(`Tindakan segera: ${top.treatments.segera.join(" ")}`);
      }
    }

    const utter = new SpeechSynthesisUtterance(parts.join(" "));
    utter.lang = "id-ID";
    utter.rate = 0.92;
    utter.onend = () => stopSpeech();
    utter.onerror = () => stopSpeech();

    state.isSpeaking = true;
    const label = document.getElementById("speak-label");
    if (label) label.textContent = "Hentikan Suara";
    window.speechSynthesis.speak(utter);
  }

  // ==================== RESET & INISIALISASI ====================

  function resetAnswers() {
    state.answers = {};
    state.lastPrediction = null;
    state.activeCategory = KB.categories[0]?.id || "buah";
    state.visitedCategories = new Set([state.activeCategory]);
    updateProgressAndDock();
    renderCategoryTabs();
    renderQuestionnaire();
  }

  function init() {
    initPreferences();
    bindCatalogGridDelegation();
    renderCatalog();
    renderCategoryTabs();
    renderQuestionnaire();
    updateProgressAndDock();
    renderLocalHistory();

    document.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.getAttribute("data-nav")));
    });

    document.getElementById("btn-header-check")?.addEventListener("click", () => switchView("kuesioner"));
    document.getElementById("btn-start-check")?.addEventListener("click", () => switchView("kuesioner"));
    document.getElementById("btn-back-to-gejala")?.addEventListener("click", () => switchView("kuesioner"));

    const jumpCatalog = () => {
      if (state.currentView !== "beranda") switchView("beranda");
      setTimeout(() => {
        document.getElementById("katalog-section")?.scrollIntoView({ behavior: "smooth" });
      }, 60);
    };
    document.getElementById("btn-jump-catalog")?.addEventListener("click", jumpCatalog);
    document.getElementById("nav-katalog-jump")?.addEventListener("click", jumpCatalog);

    // Katalog filter & search
    document.querySelectorAll("[data-catalog-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.catalogFilter = btn.getAttribute("data-catalog-filter");
        document.querySelectorAll("[data-catalog-filter]").forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        renderCatalog();
      });
    });

    const catSearch = document.getElementById("catalog-search");
    const clearCatSearch = document.getElementById("btn-clear-catalog-search");
    catSearch?.addEventListener("input", () => {
      state.catalogSearch = catSearch.value;
      if (clearCatSearch) clearCatSearch.hidden = catSearch.value.length === 0;
      renderCatalog();
    });
    clearCatSearch?.addEventListener("click", () => {
      catSearch.value = "";
      state.catalogSearch = "";
      clearCatSearch.hidden = true;
      renderCatalog();
      catSearch.focus();
    });
    document.getElementById("btn-reset-catalog")?.addEventListener("click", () => {
      if (catSearch) catSearch.value = "";
      if (clearCatSearch) clearCatSearch.hidden = true;
      state.catalogSearch = "";
      state.catalogFilter = "all";
      document.querySelectorAll("[data-catalog-filter]").forEach((b) => {
        const active = b.getAttribute("data-catalog-filter") === "all";
        b.classList.toggle("active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      renderCatalog();
    });

    // Modal Katalog
    document.getElementById("close-catalog-modal")?.addEventListener("click", closeCatalogModal);
    document.getElementById("catalog-modal")?.addEventListener("click", (e) => {
      if (e.target.id === "catalog-modal") closeCatalogModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeCatalogModal();
    });
    document.getElementById("modal-go-check-btn")?.addEventListener("click", () => {
      closeCatalogModal();
      switchView("kuesioner");
    });

    // Pencarian gejala kuesioner
    const symSearch = document.getElementById("symptom-search");
    const clearSymSearch = document.getElementById("btn-clear-search");
    symSearch?.addEventListener("input", () => {
      state.searchQuery = symSearch.value;
      if (clearSymSearch) clearSymSearch.hidden = symSearch.value.length === 0;
      renderQuestionnaire();
    });
    clearSymSearch?.addEventListener("click", () => {
      symSearch.value = "";
      state.searchQuery = "";
      clearSymSearch.hidden = true;
      renderQuestionnaire();
      symSearch.focus();
    });

    // Tombol Lanjut / Sebelumnya antar kelompok
    document.getElementById("btn-prev-part")?.addEventListener("click", () => {
      const idx = KB.categories.findIndex((c) => c.id === state.activeCategory);
      if (idx > 0) {
        state.activeCategory = KB.categories[idx - 1].id;
        state.visitedCategories.add(state.activeCategory);
        renderCategoryTabs();
        renderQuestionnaire();
        updateProgressAndDock();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
    document.getElementById("btn-next-part")?.addEventListener("click", () => {
      const idx = KB.categories.findIndex((c) => c.id === state.activeCategory);
      if (idx >= 0 && idx < KB.categories.length - 1) {
        state.activeCategory = KB.categories[idx + 1].id;
        state.visitedCategories.add(state.activeCategory);
        renderCategoryTabs();
        renderQuestionnaire();
        updateProgressAndDock();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });

    // Tombol Reset, Prediksi, Ulangi, Cetak, Hapus Riwayat
    document.getElementById("btn-clear-top")?.addEventListener("click", resetAnswers);
    document.getElementById("btn-diagnose")?.addEventListener("click", runPrediction);
    document.getElementById("btn-diagnose-again")?.addEventListener("click", () => {
      resetAnswers();
      switchView("kuesioner");
    });
    document.getElementById("btn-edit-symptoms")?.addEventListener("click", () => switchView("kuesioner"));
    document.getElementById("btn-print-result")?.addEventListener("click", () => window.print());
    document.getElementById("btn-clear-history")?.addEventListener("click", () => {
      state.history = [];
      saveHistoryToStorage();
      renderLocalHistory();
    });

    const speakBtn = document.getElementById("btn-speak-result");
    if (speakBtn) {
      if (!("speechSynthesis" in window)) {
        speakBtn.hidden = true;
      } else {
        speakBtn.addEventListener("click", toggleSpeakResult);
      }
    }
  }

  init();
})();
