/**
 * APH Labs — Modular Flow Generator Configurator
 * Displays the fixed original studio product render while letting users select
 * matrix configuration (2x1–4x4) and optional probes, passing all choices to /teklif/.
 */
(function () {
  "use strict";

  const ORIGINAL_PHOTO = "/assets/img/studio/wind-generator.png";

  const PROBES = {
    tr: [
      { id: "pitot", title: "Pitot-Statik Hız Probu", sub: "Fark basınç sensörlü referans hız ölçümü & kapalı çevrim hız tutma", img: "/assets/img/probes/probe-pitot.jpg" },
      { id: "hotwire", title: "Sıcak Tel (Hot-Wire) Anemometre", sub: "Sınır tabaka hız profili ve türbülans yoğunluğu haritalaması", img: "/assets/img/probes/probe-hotwire.jpg" },
      { id: "smoke", title: "Sis / Duman Jeneratörü (Smoke Rake)", sub: "Akım çizgisi ve girdap görselleştirme aparatı", img: "/assets/img/probes/probe-smoke.jpg" },
      { id: "loadcell", title: "6 Eksenli Yük Hücresi & İtki Düzeneği", sub: "Taşıma, sürükleme, pervane itki ve tork sensör kiti", img: "/assets/img/probes/probe-loadcell.jpg" },
      { id: "ambient", title: "Sıcaklık, Nem & Barometrik Sensör", sub: "Gerçek zamanlı hava yoğunluğu (ρ) kompanzasyonu", img: "/assets/img/probes/probe-ambient.jpg" }
    ],
    en: [
      { id: "pitot", title: "Pitot-Static Velocity Probe", sub: "Differential-pressure reference airspeed & closed-loop velocity hold", img: "/assets/img/probes/probe-pitot.jpg" },
      { id: "hotwire", title: "Hot-Wire Anemometer Probe", sub: "Boundary-layer velocity profile & turbulence intensity mapping", img: "/assets/img/probes/probe-hotwire.jpg" },
      { id: "smoke", title: "Fog / Smoke Generator (Smoke Rake)", sub: "Streamline and vortex flow visualization manifold", img: "/assets/img/probes/probe-smoke.jpg" },
      { id: "loadcell", title: "6-Axis Load Cell & Thrust Rig", sub: "Lift, drag, propeller thrust, and torque sensor fixture", img: "/assets/img/probes/probe-loadcell.jpg" },
      { id: "ambient", title: "Temperature, Humidity & Barometric Probe", sub: "Real-time air density (ρ) compensation kit", img: "/assets/img/probes/probe-ambient.jpg" }
    ]
  };

  function formatLabel(cfg) {
    return `${cfg.rows}×${cfg.cols}`;
  }

  function buildDotGrid(rows, cols) {
    const grid = document.createElement("span");
    grid.className = "dot-grid";
    grid.setAttribute("aria-hidden", "true");
    grid.style.gridTemplateColumns = `repeat(${cols}, 4px)`;
    for (let i = 0; i < rows * cols; i++) {
      grid.appendChild(document.createElement("span"));
    }
    return grid;
  }

  function initFlowConfigurator(root) {
    const configs = window.APH_CONFIG?.flowConfigs || [];
    if (!configs.length) return;

    const lang = root.dataset.lang === "en" || document.documentElement.lang === "en" ? "en" : "tr";
    const quoteUrl = root.dataset.quoteUrl || (lang === "en" ? "/en/quote/" : "/teklif/");
    const probes = PROBES[lang] || PROBES.tr;

    const copy =
      lang === "en"
        ? {
            steps: ["01. Matrix", "02. Probes & Quote"],
            rowGroups: { 2: "2 ROWS", 3: "3 ROWS", 4: "4 ROWS" },
            layoutLbl: "Configuration",
            fansLbl: "Fan count",
            speedLbl: "Laminar airspeed",
            speedVal: "Up to 40 m/s",
            outletLbl: "Outlet size",
            powerLbl: "Total power",
            supplyLbl: "Power supply",
            fansUnit: "fans",
            next: "Continue to Probes →",
            back: "← Back",
            ctaPrefix: "Request a quote",
            altText: "Modular Ducted Aerodynamic Flow Generator"
          }
        : {
            steps: ["01. Matris", "02. Problar & Teklif"],
            rowGroups: { 2: "2 SIRA", 3: "3 SIRA", 4: "4 SIRA" },
            layoutLbl: "Konfigürasyon",
            fansLbl: "Fan sayısı",
            speedLbl: "Laminer hız",
            speedVal: "40 m/s'ye kadar",
            outletLbl: "Çıkış boyutu",
            powerLbl: "Toplam güç",
            supplyLbl: "Elektrik beslemesi",
            fansUnit: "fan",
            next: "Problara geç →",
            back: "← Geri",
            ctaPrefix: "Bu konfigürasyon için teklif al",
            altText: "Modüler Kanallı Aerodinamik Akış Jeneratörü"
          };

    const params = new URLSearchParams(window.location.search);
    const paramId = (params.get("konfig") || params.get("config") || "2x2").toLowerCase();
    let current = configs.find((c) => c.id === paramId) || configs.find((c) => c.id === "2x2") || configs[0];
    const selectedProbes = new Set();

    root.classList.add("flow-configurator", "is-stepped");
    root.innerHTML = `
      <div class="viewer-stage">
        <div class="viewer-canvas-wrap" style="display:flex;align-items:center;justify-content:center;overflow:hidden;background:var(--color-dark);">
          <img
            data-flow-img
            src="${current.poster || ORIGINAL_PHOTO}"
            alt="${copy.altText}"
            style="width:100%;height:420px;object-fit:cover;display:block;transition:opacity 0.2s ease;"
          />
        </div>
        <div class="viewer-toolbar">
          <span class="viewer-hint" data-flow-caption style="font-weight:600;color:var(--color-dark);"></span>
          <span class="viewer-hint" data-flow-subcaption></span>
        </div>
        <div class="cfg-live-chips" data-live-chips></div>
      </div>

      <div class="config-panel">
        <div class="cfg-steps-nav" style="grid-template-columns:repeat(2,minmax(0,1fr));" role="tablist" aria-label="Configuration steps">
          ${copy.steps
            .map(
              (lbl, i) =>
                `<button type="button" class="cfg-step-tab" role="tab" data-step-idx="${i}" aria-selected="${i === 0 ? "true" : "false"}">${lbl}</button>`
            )
            .join("")}
        </div>

        <div class="cfg-step-pane is-active" data-pane="0">
          <div class="config-groups"></div>
          <div class="config-specs">
            <div class="config-spec-item"><span class="config-spec-label">${copy.layoutLbl}</span><span class="config-spec-val" data-spec="layout"></span></div>
            <div class="config-spec-item"><span class="config-spec-label">${copy.fansLbl}</span><span class="config-spec-val" data-spec="fans"></span></div>
            <div class="config-spec-item"><span class="config-spec-label">${copy.speedLbl}</span><span class="config-spec-val">${copy.speedVal}</span></div>
            <div class="config-spec-item"><span class="config-spec-label">${copy.outletLbl}</span><span class="config-spec-val" data-spec="outlet"></span></div>
            <div class="config-spec-item"><span class="config-spec-label">${copy.powerLbl}</span><span class="config-spec-val" data-spec="power"></span></div>
            <div class="config-spec-item"><span class="config-spec-label">${copy.supplyLbl}</span><span class="config-spec-val" data-spec="supply"></span></div>
          </div>
          <div class="cfg-step-footer">
            <button type="button" class="btn btn-secondary btn-sm" data-goto="1">${copy.next}</button>
            <a class="btn btn-primary" data-quote-cta-1 href="${quoteUrl}" style="flex:1;"></a>
          </div>
        </div>

        <div class="cfg-step-pane" data-pane="1">
          <div class="cfg-option-list" data-probe-list></div>
          <div class="cfg-step-footer">
            <button type="button" class="btn btn-secondary btn-sm" data-goto="0">${copy.back}</button>
            <a class="btn btn-primary" data-quote-cta-2 href="${quoteUrl}" style="flex:1;"></a>
          </div>
        </div>
      </div>
    `;

    const imgEl = root.querySelector("[data-flow-img]");
    const captionEl = root.querySelector("[data-flow-caption]");
    const subCaptionEl = root.querySelector("[data-flow-subcaption]");
    const liveChipsEl = root.querySelector("[data-live-chips]");
    const groupsContainer = root.querySelector(".config-groups");
    const probeListEl = root.querySelector("[data-probe-list]");
    const cta1 = root.querySelector("[data-quote-cta-1]");
    const cta2 = root.querySelector("[data-quote-cta-2]");
    const stepTabs = Array.from(root.querySelectorAll(".cfg-step-tab"));
    const stepPanes = Array.from(root.querySelectorAll(".cfg-step-pane"));

    // Matrix buttons
    const grouped = new Map();
    configs.forEach((c) => {
      if (!grouped.has(c.rows)) grouped.set(c.rows, []);
      grouped.get(c.rows).push(c);
    });

    const buttonsById = new Map();
    grouped.forEach((list, rowCount) => {
      const grp = document.createElement("div");
      grp.className = "config-group";
      const lbl = document.createElement("div");
      lbl.className = "config-group-label";
      lbl.textContent = copy.rowGroups[rowCount] || `${rowCount} ${lang === "en" ? "ROWS" : "SIRA"}`;
      grp.appendChild(lbl);

      const row = document.createElement("div");
      row.className = "config-btn-row";
      list.forEach((item) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "layout-btn";
        btn.dataset.configId = item.id;
        btn.setAttribute("aria-pressed", String(item.id === current.id));
        btn.appendChild(buildDotGrid(item.rows, item.cols));
        const txt = document.createElement("span");
        txt.textContent = formatLabel(item);
        btn.appendChild(txt);
        btn.addEventListener("click", () => selectLayout(item, true));
        row.appendChild(btn);
        buttonsById.set(item.id, btn);
      });
      grp.appendChild(row);
      groupsContainer.appendChild(grp);
    });

    // Probe checkboxes
    probes.forEach((p) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cfg-opt-card";
      btn.setAttribute("aria-pressed", "false");
      btn.innerHTML = `
        <div style="display:flex;align-items:center;gap:12px;">
          <img src="${p.img}" alt="${p.title}" style="width:64px;height:44px;object-fit:cover;border-radius:6px;flex-shrink:0;border:1px solid var(--color-line);" />
          <div>
            <div style="font-weight:600;font-size:14px;">${p.title}</div>
            <div class="text-muted" style="font-size:12.5px;margin-top:2px;">${p.sub}</div>
          </div>
        </div>
        <span class="cfg-opt-check" aria-hidden="true">✓</span>
      `;
      btn.addEventListener("click", () => {
        if (selectedProbes.has(p.id)) {
          selectedProbes.delete(p.id);
          btn.setAttribute("aria-pressed", "false");
        } else {
          selectedProbes.add(p.id);
          btn.setAttribute("aria-pressed", "true");
        }
        updateSummaryAndLinks();
      });
      probeListEl.appendChild(btn);
    });

    function setStep(idx) {
      stepTabs.forEach((t, i) => t.setAttribute("aria-selected", String(i === idx)));
      stepPanes.forEach((p, i) => p.classList.toggle("is-active", i === idx));
    }

    stepTabs.forEach((t) => t.addEventListener("click", () => setStep(parseInt(t.dataset.stepIdx, 10) || 0)));
    root.querySelectorAll("[data-goto]").forEach((b) => {
      b.addEventListener("click", () => setStep(parseInt(b.dataset.goto, 10) || 0));
    });

    function updateSummaryAndLinks() {
      const fans = current.rows * current.cols;
      const supply = lang === "en" ? current.powerSupplyEn : current.powerSupplyTr;

      captionEl.textContent = `${formatLabel(current)} (${fans} ${copy.fansUnit})`;
      subCaptionEl.textContent = `${current.outletSize} · ${current.totalPower}`;

      root.querySelector('[data-spec="layout"]').textContent = formatLabel(current);
      root.querySelector('[data-spec="fans"]').textContent = `${fans} ${copy.fansUnit}`;
      root.querySelector('[data-spec="outlet"]').textContent = current.outletSize;
      root.querySelector('[data-spec="power"]').textContent = current.totalPower;
      root.querySelector('[data-spec="supply"]').textContent = supply;

      const probeNames = probes.filter((p) => selectedProbes.has(p.id)).map((p) => p.title);
      const pills = [`${formatLabel(current)} · ${fans} ${copy.fansUnit}`, supply, ...probeNames];
      liveChipsEl.innerHTML = pills.map((txt) => `<span class="cfg-live-chip">${txt}</span>`).join("");

      const addonKeys = Array.from(selectedProbes);
      const baseParam = lang === "en" ? "product=flow-generator" : "urun=akis-jeneratoru";
      const qs = [baseParam, `konfig=${encodeURIComponent(current.id)}`];
      if (addonKeys.length) qs.push(`opsiyon=${encodeURIComponent(addonKeys.join(","))}`);

      const href = `${quoteUrl}?${qs.join("&")}`;
      const label = `${copy.ctaPrefix} (${formatLabel(current)})`;
      if (cta1) { cta1.href = href; cta1.textContent = label; }
      if (cta2) { cta2.href = href; cta2.textContent = label; }
    }

    function syncUrl(cfgItem) {
      try {
        const url = new URL(window.location.href);
        url.searchParams.set("konfig", cfgItem.id);
        url.searchParams.delete("config");
        window.history.replaceState({}, "", url.toString());
      } catch (_) {}
    }

    function updateImageFor(cfgItem) {
      if (!imgEl) return;
      const targetSrc = cfgItem.poster || ORIGINAL_PHOTO;
      imgEl.style.opacity = "0.25";
      const probe = new Image();
      probe.onload = () => {
        if (current.id === cfgItem.id) {
          imgEl.src = targetSrc;
          imgEl.style.opacity = "1";
        }
      };
      probe.onerror = () => {
        if (current.id === cfgItem.id) {
          imgEl.src = ORIGINAL_PHOTO;
          imgEl.style.opacity = "1";
        }
      };
      probe.src = targetSrc;
    }

    function selectLayout(cfgItem, updateUrlFlag) {
      current = cfgItem;
      buttonsById.forEach((btn, id) => {
        btn.setAttribute("aria-pressed", String(id === cfgItem.id));
      });
      updateImageFor(cfgItem);
      updateSummaryAndLinks();
      if (updateUrlFlag) syncUrl(cfgItem);
    }

    updateImageFor(current);
    updateSummaryAndLinks();
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-flow-configurator]").forEach(initFlowConfigurator);
  });
})();
