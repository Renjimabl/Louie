(() => {
  // 1. Browse All Models: Live Search & Shape Filter
  const searchInput = document.getElementById("modelSearchInput");
  const shapeChips = document.querySelectorAll(".shape-chip");
  const modelCards = document.querySelectorAll("#modelsGrid .collection-product-card");
  const noMatchMsg = document.getElementById("noModelsMatch");

  let activeShape = "all";

  const shapeKeywords = {
    all: [],
    rectangle: ["rectangle", "bevel", "horizon"],
    arch: ["arch", "arched"],
    round: ["round", "eclipse", "circle"],
    pill: ["pill", "capsule"],
    wide: ["double", "twin", "wide", "1500", "1800"],
    dressing: ["dressing", "full-length", "full-height", "2100", "walk-in"],
  };

  const filterModels = () => {
    if (!modelCards.length) return;
    const q = (searchInput?.value || "").trim().toLowerCase();
    const keywords = shapeKeywords[activeShape] || [];
    let visibleCount = 0;

    modelCards.forEach((card) => {
      const hay = `${card.dataset.title || ""} ${card.dataset.series || ""}`.toLowerCase();
      const matchesQuery = !q || hay.includes(q);
      const matchesShape =
        activeShape === "all" || keywords.some((word) => hay.includes(word));

      const show = matchesQuery && matchesShape;
      card.hidden = !show;
      if (show) visibleCount += 1;
    });

    if (noMatchMsg) {
      noMatchMsg.hidden = visibleCount > 0;
    }
  };

  if (searchInput) {
    searchInput.addEventListener("input", filterModels);
  }

  shapeChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      activeShape = chip.dataset.shape || "all";
      shapeChips.forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      filterModels();
    });
  });

  // 2. Interactive Bespoke Mirror Customizer
  const preview = document.getElementById("customMirrorPreview");
  const seriesPill = document.getElementById("previewSeriesPill");
  const dimLabel = document.getElementById("previewDimensionLabel");
  const finishLabel = document.getElementById("previewFinishLabel");
  const summaryBox = document.getElementById("customSpecSummary");
  const quoteLink = document.getElementById("customQuoteLink");

  const widthInput = document.getElementById("customWidth");
  const heightInput = document.getElementById("customHeight");

  if (!preview || !widthInput || !heightInput) return;

  const state = {
    shape: "arch",
    shapeName: "Arched",
    series: "Premium Series",
    width: 800,
    height: 1200,
    finish: "brass",
    finishName: "Brushed Champagne Brass",
    cct: "warm",
    cctName: "3000K Warm",
    baseModel: "",
  };

  const getSelectedAddons = () =>
    Array.from(document.querySelectorAll("#addonOptions input[type='checkbox']:checked"))
      .map((cb) => cb.value);

  const syncCustomizerUI = () => {
    const w = Math.max(400, Math.min(2400, Number(widthInput.value) || 800));
    const h = Math.max(400, Math.min(2400, Number(heightInput.value) || 1200));
    state.width = w;
    state.height = h;

    preview.dataset.shape = state.shape;
    preview.dataset.finish = state.finish;
    preview.dataset.cct = state.cct;

    if (seriesPill) seriesPill.textContent = state.series;
    if (dimLabel) dimLabel.textContent = `${w} × ${h} mm`;
    if (finishLabel) finishLabel.textContent = `${state.finishName} • ${state.cctName}`;

    const addons = getSelectedAddons();
    const addonsText = addons.length ? addons.join(", ") : "Standard LED only";
    const modelPrefix = state.baseModel ? `Based on ${state.baseModel} — ` : "";
    const summary = `${modelPrefix}${state.series}, ${state.shapeName} (${w} × ${h} mm), ${state.finishName}, ${state.cctName}, Add-ons: ${addonsText}.`;

    if (summaryBox) summaryBox.textContent = summary;
    if (quoteLink) {
      const params = new URLSearchParams({
        series: state.series,
        spec: summary,
      });
      quoteLink.href = `/contact/?${params.toString()}`;
    }
  };

  const bindPillGroup = (containerId, onSelect) => {
    const container = document.getElementById(containerId);
    if (!container) return;
    const buttons = container.querySelectorAll(".opt-pill");
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        buttons.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        onSelect(btn);
        syncCustomizerUI();
      });
    });
  };

  bindPillGroup("shapeOptions", (btn) => {
    state.shape = btn.dataset.shape || "arch";
    state.shapeName = btn.textContent.trim();
  });

  bindPillGroup("seriesOptionsGroup", (btn) => {
    state.series = btn.dataset.series || "Premium Series";
  });

  bindPillGroup("sizePresets", (btn) => {
    widthInput.value = btn.dataset.w || "800";
    heightInput.value = btn.dataset.h || "1200";
  });

  bindPillGroup("finishOptions", (btn) => {
    state.finish = btn.dataset.finish || "brass";
    state.finishName = btn.dataset.finishName || btn.textContent.trim();
  });

  bindPillGroup("lightingOptions", (btn) => {
    state.cct = btn.dataset.cct || "warm";
    state.cctName = btn.dataset.cctName || btn.textContent.trim();
  });

  widthInput.addEventListener("input", syncCustomizerUI);
  heightInput.addEventListener("input", syncCustomizerUI);
  document.querySelectorAll("#addonOptions input[type='checkbox']").forEach((cb) => {
    cb.addEventListener("change", syncCustomizerUI);
  });

  const selectSeriesInCustomizer = (seriesName) => {
    if (!seriesName) return;
    state.series = seriesName;
    document.querySelectorAll("#seriesOptionsGroup .opt-pill").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.series === seriesName);
    });
  };

  // Jump from any Series or Model card into Customizer
  document.querySelectorAll(".js-open-customizer, .js-customize-model").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectSeriesInCustomizer(btn.dataset.series || "");
      state.baseModel = btn.dataset.model || "";

      const lower = state.baseModel.toLowerCase();
      if (lower.includes("round") || lower.includes("eclipse")) {
        state.shape = "round";
        state.shapeName = "Round";
      } else if (lower.includes("pill") || lower.includes("capsule")) {
        state.shape = "pill";
        state.shapeName = "Pill / Capsule";
      } else if (lower.includes("dressing")) {
        state.shape = "dressing";
        state.shapeName = "Full-Length";
      } else if (lower.includes("arch")) {
        state.shape = "arch";
        state.shapeName = "Arched";
      } else if (lower.includes("rectangle") || lower.includes("double") || lower.includes("twin")) {
        state.shape = "rectangle";
        state.shapeName = "Rectangle";
      }

      document.querySelectorAll("#shapeOptions .opt-pill").forEach((b) => {
        b.classList.toggle("is-active", b.dataset.shape === state.shape);
      });

      syncCustomizerUI();
      const target = document.getElementById("customizer");
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  syncCustomizerUI();
})();
