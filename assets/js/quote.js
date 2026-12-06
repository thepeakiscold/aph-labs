/**
 * APH Labs — Multi-Product Quote Controller (/teklif/ and /en/quote/)
 * Supports ?urun= / ?product=, ?konfig= / ?config=, and ?opsiyon= / ?addon= preselection.
 */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("quoteForm");
    if (!form) return;

    const isEn = document.documentElement.lang === "en";
    const cfg = window.APH_CONFIG || {};
    const aeroOptionsPanel = document.getElementById("quoteAeroOptions");
    const flowSelect = document.getElementById("quoteFlowSelect");
    const flowSummaryInput = document.getElementById("quoteFlowConfig");
    const statusEl = form.querySelector(".form-status");
    const submitBtn = form.querySelector('button[type="submit"]');

    const productChecks = Array.from(form.querySelectorAll('input[name="products"]'));
    const addonChecks = Array.from(form.querySelectorAll('input[name="addons"]'));
    const flowCheck = form.querySelector('input[data-product-key="flow"]');

    const params = new URLSearchParams(window.location.search);
    const rawUrun = (params.get("urun") || params.get("product") || "").toLowerCase();
    const rawKonfig = (params.get("konfig") || params.get("config") || "").toLowerCase();
    const rawOpsiyon = (params.get("opsiyon") || params.get("addon") || "").toLowerCase();

    const aliasMap = {
      blackbox: "gauge",
      filament: "gauge",
      gauge: "gauge",
      parcalayici: "shredder",
      shredder: "shredder",
      "akis-jeneratoru": "flow",
      "flow-generator": "flow",
      aero: "flow",
      flow: "flow",
      ozel: "custom",
      custom: "custom"
    };

    if (rawUrun) {
      rawUrun.split(",").forEach((token) => {
        const key = aliasMap[token.trim()];
        if (!key) return;
        const cb = form.querySelector(`input[data-product-key="${key}"]`);
        if (cb && !cb.disabled) cb.checked = true;
      });
    } else if ((rawKonfig || rawOpsiyon) && flowCheck) {
      flowCheck.checked = true;
    }

    if (rawKonfig && flowSelect) {
      const opt = Array.from(flowSelect.options).find((o) => o.value === rawKonfig);
      if (opt) flowSelect.value = rawKonfig;
    }

    if (rawOpsiyon) {
      rawOpsiyon.split(",").forEach((tok) => {
        const cb = form.querySelector(`input[data-addon-key="${tok.trim()}"]`);
        if (cb) {
          cb.checked = true;
          if (flowCheck) flowCheck.checked = true;
        }
      });
    }

    function getFlowSummary() {
      if (!flowCheck?.checked || !flowSelect) return "";
      const id = flowSelect.value;
      const match = (cfg.flowConfigs || []).find((c) => c.id === id);
      if (!match) return id;
      const fans = match.rows * match.cols;
      return isEn
        ? `Configuration: ${match.rows}×${match.cols} (${fans} fans · ${match.outletSize} · ${match.totalPower})`
        : `Konfigürasyon: ${match.rows}×${match.cols} (${fans} fan · ${match.outletSize} · ${match.totalPower})`;
    }

    function syncUI() {
      productChecks.forEach((cb) => {
        const card = cb.closest(".check-card");
        if (card) card.classList.toggle("is-checked", cb.checked);
      });
      addonChecks.forEach((cb) => {
        const card = cb.closest(".check-card");
        if (card) card.classList.toggle("is-checked", cb.checked);
      });
      const flowSelected = Boolean(flowCheck && flowCheck.checked);
      if (aeroOptionsPanel) aeroOptionsPanel.hidden = !flowSelected;
      if (flowSummaryInput) flowSummaryInput.value = getFlowSummary();
    }

    productChecks.forEach((cb) => cb.addEventListener("change", syncUI));
    addonChecks.forEach((cb) => cb.addEventListener("change", syncUI));
    if (flowSelect) flowSelect.addEventListener("change", syncUI);
    syncUI();

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const selectedProducts = productChecks.filter((cb) => cb.checked).map((cb) => cb.value);
      if (!selectedProducts.length) {
        if (statusEl) {
          statusEl.textContent = isEn
            ? "Please select at least one product or custom engineering service."
            : "Lütfen en az bir ürün veya özel mühendislik seçeneği işaretleyin.";
          statusEl.classList.add("is-visible");
        }
        return;
      }

      const selectedAddons = flowCheck?.checked
        ? addonChecks.filter((cb) => cb.checked).map((cb) => cb.value)
        : [];

      const origLabel = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = isEn ? "Sending..." : "Gönderiliyor...";
      if (statusEl) {
        statusEl.classList.remove("is-visible");
        statusEl.textContent = "";
      }

      const fd = new FormData(form);
      const payload = {
        _subject: `APH Labs Quote Request: ${selectedProducts.join(", ")} [${fd.get("organization") || fd.get("name") || ""}]`,
        _replyto: fd.get("email") || "",
        _template: "table",
        _captcha: "false",
        "Selected Products": selectedProducts.join(" | "),
        "Flow Generator Config": getFlowSummary() || "-",
        "Optional Probes & Accessories": selectedAddons.length ? selectedAddons.join(" | ") : "-",
        "Quantity": fd.get("quantity") || "1",
        "Name": fd.get("name") || "",
        "Organization": fd.get("organization") || "",
        "Email": fd.get("email") || "",
        "Notes": fd.get("notes") || "",
        "Source Page": window.location.pathname
      };

      try {
        const res = await fetch(cfg.formEndpoint || "https://formsubmit.co/ajax/info@aph-labs.com", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload)
        });
        const data = await res.json().catch(() => null);
        const ok = res.ok && (!data || (data.success !== false && data.success !== "false"));
        if (!ok) throw new Error(data?.message || `HTTP ${res.status}`);

        if (statusEl) {
          statusEl.textContent = isEn
            ? "Your quote request has been received. Our engineering team will respond within one business day."
            : "Teklif talebiniz alındı. Mühendislik ekibimiz bir iş günü içinde size dönüş yapacaktır.";
          statusEl.classList.add("is-visible");
        }
        form.reset();
        syncUI();
      } catch (_) {
        if (statusEl) {
          statusEl.textContent = isEn
            ? "Unable to send right now. Please email info@aph-labs.com directly."
            : "Talebiniz şu anda gönderilemedi. Lütfen doğrudan info@aph-labs.com adresine e-posta gönderin.";
          statusEl.classList.add("is-visible");
        }
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = origLabel;
      }
    });
  });
})();
