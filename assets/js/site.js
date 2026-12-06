/**
 * APH Labs — Shared UI Controller
 * - Hydrates product names/subtitles from APH_CONFIG.products
 * - Desktop dropdowns & mobile accordion navigation
 * - Contact & Extruder notify form handlers (info@aph-labs.com)
 */
(function () {
  "use strict";

  const cfg = window.APH_CONFIG || {};
  const isEn = document.documentElement.lang === "en";

  function hydrateProducts() {
    if (!cfg.products) return;
    document.querySelectorAll("[data-product-name]").forEach((el) => {
      const p = cfg.products[el.dataset.productName];
      if (!p) return;
      el.textContent = isEn ? p.nameEn : p.nameTr;
    });
    document.querySelectorAll("[data-product-sub]").forEach((el) => {
      const p = cfg.products[el.dataset.productSub];
      if (!p) return;
      el.textContent = isEn ? p.subtitleEn : p.subtitleTr;
    });
  }

  function initNavigation() {
    const dropdowns = document.querySelectorAll(".nav-dropdown");

    const closeAllDropdowns = (except) => {
      dropdowns.forEach((dd) => {
        if (dd === except) return;
        dd.classList.remove("is-open");
        const btn = dd.querySelector(".nav-dropdown-btn");
        if (btn) btn.setAttribute("aria-expanded", "false");
      });
    };

    dropdowns.forEach((dd) => {
      const btn = dd.querySelector(".nav-dropdown-btn");
      if (!btn) return;
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const willOpen = !dd.classList.contains("is-open");
        closeAllDropdowns(dd);
        dd.classList.toggle("is-open", willOpen);
        btn.setAttribute("aria-expanded", String(willOpen));
      });
    });

    document.addEventListener("click", () => closeAllDropdowns(null));

    // Mobile drawer + accordion
    const menuBtn = document.getElementById("mobileMenuBtn");
    const drawer = document.getElementById("mobileDrawer");

    const setDrawer = (open) => {
      if (!drawer || !menuBtn) return;
      drawer.classList.toggle("is-open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    };

    if (menuBtn && drawer) {
      menuBtn.addEventListener("click", () => {
        setDrawer(!drawer.classList.contains("is-open"));
      });
      drawer.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => setDrawer(false));
      });
    }

    document.querySelectorAll(".mobile-acc-trigger").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".mobile-acc-item");
        if (!item) return;
        const open = item.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", String(open));
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeAllDropdowns(null);
        setDrawer(false);
      }
    });
  }

  function initSimpleForms() {
    document.querySelectorAll("[data-aph-form]").forEach((form) => {
      const formType = form.dataset.aphForm;
      const statusEl = form.querySelector(".form-status");
      const submitBtn = form.querySelector('button[type="submit"]');

      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!submitBtn) return;
        const origLabel = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = isEn ? "Sending..." : "Gönderiliyor...";
        if (statusEl) {
          statusEl.classList.remove("is-visible");
          statusEl.textContent = "";
        }

        const fd = new FormData(form);
        const payload = {
          _subject:
            formType === "extruder-notify"
              ? `APH Labs — Extruder Launch Notification [${fd.get("organization") || fd.get("name") || ""}]`
              : `APH Labs — Contact Inquiry [${fd.get("organization") || fd.get("name") || ""}]`,
          _replyto: fd.get("email") || "",
          _template: "table",
          _captcha: "false",
          "Form Type": formType,
          "Source Page": window.location.pathname
        };

        fd.forEach((val, key) => {
          payload[key] = val;
        });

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
            statusEl.textContent =
              formType === "extruder-notify"
                ? isEn
                  ? "Thank you. We will notify you when the Filament Extruder is ready."
                  : "Kaydınız alındı. Filament Ekstrüder hazır olduğunda size haber vereceğiz."
                : isEn
                  ? "Your message has been received. Our engineering team will reply within one business day."
                  : "Mesajınız alındı. Mühendislik ekibimiz bir iş günü içinde size dönüş yapacaktır.";
            statusEl.classList.add("is-visible");
          }
          form.reset();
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
  }

  function initHeroSlideshow() {
    document.querySelectorAll("[data-hero-slideshow]").forEach((root) => {
      const slides = Array.from(root.querySelectorAll(".hero-slide"));
      const dots = Array.from(root.querySelectorAll(".hero-slide-dot"));
      const titleEl = root.querySelector("[data-slide-title]");
      const subEl = root.querySelector("[data-slide-sub]");
      const linkEl = root.querySelector("[data-slide-link]");
      const prevBtn = root.querySelector("[data-slide-prev]");
      const nextBtn = root.querySelector("[data-slide-next]");
      if (!slides.length) return;

      let idx = 0;
      let timer = null;

      const show = (nextIdx) => {
        idx = (nextIdx + slides.length) % slides.length;
        slides.forEach((s, i) => s.classList.toggle("is-active", i === idx));
        dots.forEach((d, i) => d.setAttribute("aria-selected", String(i === idx)));
        const active = slides[idx];
        if (titleEl) titleEl.textContent = active.dataset.title || "";
        if (subEl) subEl.textContent = active.dataset.sub || "";
        if (linkEl) linkEl.href = active.dataset.href || "#";
      };

      const start = () => {
        stop();
        timer = setInterval(() => show(idx + 1), 4500);
      };

      const stop = () => {
        if (timer) {
          clearInterval(timer);
          timer = null;
        }
      };

      if (prevBtn) prevBtn.addEventListener("click", () => { show(idx - 1); start(); });
      if (nextBtn) nextBtn.addEventListener("click", () => { show(idx + 1); start(); });
      dots.forEach((d, i) => d.addEventListener("click", () => { show(i); start(); }));

      root.addEventListener("mouseenter", stop);
      root.addEventListener("mouseleave", start);
      root.addEventListener("focusin", stop);
      root.addEventListener("focusout", start);

      show(0);
      start();
    });
  }

  function initHeroVideoShowcase() {
    document.querySelectorAll("[data-hero-videos]").forEach((root) => {
      const video = root.querySelector("video");
      const tabs = Array.from(root.querySelectorAll("[data-video-src]"));
      const titleEl = root.querySelector("[data-slide-title]");
      const subEl = root.querySelector("[data-slide-sub]");
      const linkEl = root.querySelector("[data-slide-link]");
      if (!video || !tabs.length) return;

      let idx = 0;
      let switching = false;
      let rafId = null;

      video.loop = false;

      const resetBars = () => {
        tabs.forEach((btn) => {
          const bar = btn.querySelector(".hero-dock-progress");
          if (bar) bar.style.width = "0%";
        });
      };

      const updateProgress = () => {
        if (video.duration && Number.isFinite(video.duration) && video.duration > 0) {
          const pct = Math.min(100, (video.currentTime / video.duration) * 100);
          const bar = tabs[idx]?.querySelector(".hero-dock-progress");
          if (bar) bar.style.width = `${pct.toFixed(1)}%`;
        }
        rafId = requestAnimationFrame(updateProgress);
      };

      const playIdx = (nextIdx, animateFade) => {
        switching = true;
        if (rafId) cancelAnimationFrame(rafId);
        idx = (nextIdx + tabs.length) % tabs.length;
        const t = tabs[idx];
        tabs.forEach((btn, i) => {
          btn.setAttribute("aria-pressed", String(i === idx));
        });
        resetBars();
        if (titleEl) titleEl.textContent = t.dataset.title || "";
        if (subEl) subEl.textContent = t.dataset.sub || "";
        if (linkEl) linkEl.href = t.dataset.href || "#";

        const swap = () => {
          video.pause();
          video.poster = t.dataset.poster || "";
          video.src = t.dataset.videoSrc;
          video.currentTime = 0;
          video.load();
          const onReady = () => {
            switching = false;
            video.play().catch(() => {});
            requestAnimationFrame(() => video.classList.remove("is-fading"));
            rafId = requestAnimationFrame(updateProgress);
          };
          video.addEventListener("canplay", onReady, { once: true });
        };

        if (animateFade) {
          video.classList.add("is-fading");
          setTimeout(swap, 220);
        } else {
          swap();
        }
      };

      video.addEventListener("ended", () => {
        if (switching) return;
        const bar = tabs[idx]?.querySelector(".hero-dock-progress");
        if (bar) bar.style.width = "100%";
        playIdx(idx + 1, true);
      });

      tabs.forEach((btn, i) => {
        btn.addEventListener("click", (e) => {
          if (e.target.closest("a")) return;
          playIdx(i, true);
        });
      });

      playIdx(0, false);
    });
  }

  function initScrollReveal() {
    const els = document.querySelectorAll(".reveal");
    if (!els.length) return;
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    els.forEach((el) => obs.observe(el));
  }

  document.addEventListener("DOMContentLoaded", () => {
    hydrateProducts();
    initNavigation();
    initSimpleForms();
    initHeroSlideshow();
    initHeroVideoShowcase();
    initScrollReveal();
  });
})();
