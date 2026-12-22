/**
 * Application entry point.
 * Initializes theme, navbar, scroll progress bar, card pointer spotlight,
 * shared modal, all sections, floating pill dock, and staggered scroll reveals.
 */
(function () {
  "use strict";

  var revealObserver = null;
  var dataLoadAttempts = 0;
  var initialized = false;

  function clearDataLoadError() {
    var notice = document.getElementById("portfolio-data-error");
    if (notice) notice.remove();
  }

  function showDataLoadError() {
    if (document.getElementById("portfolio-data-error")) return;

    var notice = document.createElement("div");
    notice.id = "portfolio-data-error";
    notice.className = "portfolio-data-error";
    notice.setAttribute("role", "alert");

    var message = document.createElement("p");
    message.textContent =
      "Portfolio details could not be loaded. Check your connection and try again.";
    notice.appendChild(message);

    var retryButton = document.createElement("button");
    retryButton.className = "portfolio-data-error__retry";
    retryButton.type = "button";
    retryButton.textContent = "Try again";
    retryButton.addEventListener("click", function () {
      dataLoadAttempts = 0;
      clearDataLoadError();
      loadPortfolioData();
    });
    notice.appendChild(retryButton);

    var main = document.getElementById("main") || document.body;
    main.prepend(notice);
  }

  function hasPortfolioData(data) {
    return Boolean(data && data.about && data.skills);
  }

  function loadPortfolioData() {
    if (dataLoadAttempts >= 2) {
      showDataLoadError();
      return;
    }

    dataLoadAttempts += 1;
    var script = document.createElement("script");
    script.src = "data.js?v=4&retry=" + Date.now();
    script.async = true;
    script.onload = function () {
      if (hasPortfolioData(window.PORTFOLIO_DATA)) {
        clearDataLoadError();
        bootstrap();
      } else {
        loadPortfolioData();
      }
    };
    script.onerror = loadPortfolioData;
    document.head.appendChild(script);
  }

  function initScrollProgress() {
    var bar = document.getElementById("scroll-progress");
    if (!bar) return;

    var ticking = false;
    function update() {
      var doc = document.documentElement;
      var maxScroll = doc.scrollHeight - window.innerHeight;
      var ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      bar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
      ticking = false;
    }

    update();
    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
  }

  function initCardSpotlight() {
    var prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || !window.matchMedia("(hover: hover)").matches) return;

    document.addEventListener(
      "pointermove",
      function (event) {
        var card = event.target.closest(".card");
        if (!card) return;
        var rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", event.clientX - rect.left + "px");
        card.style.setProperty("--my", event.clientY - rect.top + "px");
      },
      { passive: true }
    );
  }

  function observeFadeElements() {
    var elements = document.querySelectorAll(".fade-up:not(.is-visible)");
    if (!elements.length) return;

    var prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (
      prefersReducedMotion ||
      typeof window.IntersectionObserver !== "function"
    ) {
      elements.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        function (entries, obs) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              obs.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.08,
          rootMargin: "0px 0px -24px 0px"
        }
      );
    }

    elements.forEach(function (el) {
      if (el.closest("[hidden]")) return;
      revealObserver.observe(el);
    });
  }

  function bootstrap() {
    if (initialized) return;

    var data = window.PORTFOLIO_DATA;
    if (!hasPortfolioData(data)) {
      loadPortfolioData();
      return;
    }
    initialized = true;

    if (window.PortfolioTheme) window.PortfolioTheme.init(data);
    if (window.PortfolioNavbar) window.PortfolioNavbar.init(data);
    if (window.PortfolioModal) window.PortfolioModal.init();
    if (window.PortfolioHero) window.PortfolioHero.init(data);
    if (window.PortfolioAbout) window.PortfolioAbout.init(data);
    if (window.PortfolioProjects) window.PortfolioProjects.init(data);
    if (window.PortfolioAchievements) window.PortfolioAchievements.init(data);
    if (window.PortfolioCertifications)
      window.PortfolioCertifications.init(data);
    if (window.PortfolioSkills) window.PortfolioSkills.init(data);
    if (window.PortfolioHackathons) window.PortfolioHackathons.init(data);
    if (window.PortfolioExperience) window.PortfolioExperience.init(data);
    if (window.PortfolioContact) window.PortfolioContact.init(data);
    if (window.PortfolioFilters) window.PortfolioFilters.init(data);
    if (window.PortfolioExtras) window.PortfolioExtras.init(data);

    window.PortfolioScrollReveal = { refresh: observeFadeElements };

    if (window.PortfolioTabs) window.PortfolioTabs.init(data);
    initScrollProgress();
    initCardSpotlight();
    observeFadeElements();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})();
