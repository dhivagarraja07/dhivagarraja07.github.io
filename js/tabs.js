/**
 * Sticky vertical sidebar index controller (desktop) / compact top strip (mobile).
 * Features a smooth gliding active indicator, live item counts, keyboard navigation,
 * and direction-aware enter animations when switching tabs.
 */
(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";
  var DESKTOP_MQ = "(min-width: 960px)";

  function createSvg(elements) {
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "index-rail__icon");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.9");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    elements.forEach(function (def) {
      var el = document.createElementNS(SVG_NS, def.tag);
      Object.keys(def.attrs).forEach(function (k) {
        el.setAttribute(k, def.attrs[k]);
      });
      svg.appendChild(el);
    });
    return svg;
  }

  function getTabIcon(id) {
    if (id === "skills") {
      return createSvg([
        {
          tag: "rect",
          attrs: { x: "6", y: "6", width: "12", height: "12", rx: "2" }
        },
        { tag: "rect", attrs: { x: "9", y: "9", width: "6", height: "6" } },
        {
          tag: "path",
          attrs: {
            d: "M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"
          }
        }
      ]);
    }

    if (id === "certificates") {
      return createSvg([
        {
          tag: "path",
          attrs: { d: "M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" }
        }
      ]);
    }

    if (id === "extracurricular") {
      return createSvg([
        {
          tag: "polygon",
          attrs: {
            points:
              "12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
          }
        }
      ]);
    }

    if (id === "hackathons") {
      return createSvg([
        {
          tag: "polygon",
          attrs: { points: "13 2 3 14 12 14 11 22 21 10 12 10 13 2" }
        }
      ]);
    }

    if (id === "projects") {
      return createSvg([
        {
          tag: "rect",
          attrs: { x: "3", y: "3", width: "7", height: "7", rx: "1.5" }
        },
        {
          tag: "rect",
          attrs: { x: "14", y: "3", width: "7", height: "7", rx: "1.5" }
        },
        {
          tag: "rect",
          attrs: { x: "14", y: "14", width: "7", height: "7", rx: "1.5" }
        },
        {
          tag: "rect",
          attrs: { x: "3", y: "14", width: "7", height: "7", rx: "1.5" }
        }
      ]);
    }

    if (id === "achievements") {
      return createSvg([
        { tag: "path", attrs: { d: "M6 9H4.5a2.5 2.5 0 0 1 0-5H6" } },
        { tag: "path", attrs: { d: "M18 9h1.5a2.5 2.5 0 0 0 0-5H18" } },
        { tag: "path", attrs: { d: "M4 22h16" } },
        {
          tag: "path",
          attrs: { d: "M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" }
        },
        {
          tag: "path",
          attrs: {
            d: "M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"
          }
        },
        { tag: "path", attrs: { d: "M18 2H6v7a6 6 0 0 0 12 0V2Z" } }
      ]);
    }

    if (id === "experience") {
      return createSvg([
        {
          tag: "rect",
          attrs: { x: "2", y: "7", width: "20", height: "14", rx: "2" }
        },
        {
          tag: "path",
          attrs: { d: "M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" }
        }
      ]);
    }

    return createSvg([{ tag: "circle", attrs: { cx: "12", cy: "12", r: "4" } }]);
  }

  var state = {
    tabs: [],
    panels: {},
    counts: {},
    indicator: null,
    activeId: "",
    activeIndex: -1,
    showcaseEl: null
  };

  function moveIndicator(targetBtn, instant) {
    if (!state.indicator || !targetBtn) return;

    var x = targetBtn.offsetLeft;
    var y = targetBtn.offsetTop;
    var w = targetBtn.offsetWidth;
    var h = targetBtn.offsetHeight;

    if (instant) {
      var prev = state.indicator.style.transition;
      state.indicator.style.transition = "none";
      state.indicator.style.width = w + "px";
      state.indicator.style.height = h + "px";
      state.indicator.style.transform = "translate3d(" + x + "px, " + y + "px, 0)";
      void state.indicator.offsetWidth;
      state.indicator.style.transition = prev;
      return;
    }

    state.indicator.style.width = w + "px";
    state.indicator.style.height = h + "px";
    state.indicator.style.transform = "translate3d(" + x + "px, " + y + "px, 0)";
  }

  function updateCount(tabId, value) {
    var badge = state.counts[tabId];
    if (!badge) return;
    badge.textContent = String(Math.max(0, Number(value) || 0));

    var activeBtn = state.tabs.find(function (b) {
      return b.dataset.tab === state.activeId;
    });
    if (activeBtn) {
      window.requestAnimationFrame(function () {
        moveIndicator(activeBtn, true);
      });
    }
  }

  function computeInitialCount(config, tabId) {
    if (!config) return 0;
    if (tabId === "skills") {
      var cats = (config.skills && config.skills.categories) || [];
      return cats.reduce(function (sum, c) {
        return sum + (Array.isArray(c.items) ? c.items.length : 0);
      }, 0);
    }
    if (tabId === "certificates") {
      return Array.isArray(config.certifications && config.certifications.items)
        ? config.certifications.items.length
        : 0;
    }
    if (tabId === "extracurricular") {
      return Array.isArray(config.extracurricular && config.extracurricular.items)
        ? config.extracurricular.items.length
        : 0;
    }
    if (tabId === "hackathons") {
      return Array.isArray(config.hackathons && config.hackathons.items)
        ? config.hackathons.items.length
        : 0;
    }
    if (tabId === "projects") {
      return Array.isArray(config.projects && config.projects.items)
        ? config.projects.items.length
        : 0;
    }
    if (tabId === "achievements") {
      return Array.isArray(config.achievements && config.achievements.items)
        ? config.achievements.items.length
        : 0;
    }
    if (tabId === "experience") {
      return Array.isArray(config.experience && config.experience.items)
        ? config.experience.items.length
        : 0;
    }
    return 0;
  }

  function activateTab(tabId, options) {
    var targetIndex = state.tabs.findIndex(function (btn) {
      return btn.dataset.tab === tabId;
    });
    if (targetIndex < 0) return false;

    var targetBtn = state.tabs[targetIndex];
    var movingUp = state.activeIndex >= 0 && targetIndex < state.activeIndex;
    state.activeId = tabId;
    state.activeIndex = targetIndex;

    state.tabs.forEach(function (btn) {
      var selected = btn.dataset.tab === tabId;
      btn.setAttribute("aria-selected", String(selected));
      btn.tabIndex = selected ? 0 : -1;

      var panel = state.panels[btn.dataset.tab];
      if (!panel) return;

      if (selected) {
        panel.hidden = false;
        panel.classList.remove("is-active", "enter-from-up");
        void panel.offsetWidth;
        if (movingUp) {
          panel.classList.add("enter-from-up");
        }
        panel.classList.add("is-active");
        panel.querySelectorAll(".fade-up").forEach(function (el) {
          el.classList.add("is-visible");
        });
      } else {
        panel.hidden = true;
        panel.classList.remove("is-active", "enter-from-up");
      }
    });

    moveIndicator(targetBtn, Boolean(options && options.instant));

    if (options && options.focus) {
      targetBtn.focus();
    }

    if (
      options &&
      options.scrollTab !== false &&
      !window.matchMedia(DESKTOP_MQ).matches
    ) {
      try {
        targetBtn.scrollIntoView({
          behavior: "smooth",
          inline: "center",
          block: "nearest"
        });
      } catch (_error) {}
    }

    if (options && options.scrollToSection && state.showcaseEl) {
      state.showcaseEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    if (
      window.PortfolioScrollReveal &&
      typeof window.PortfolioScrollReveal.refresh === "function"
    ) {
      window.PortfolioScrollReveal.refresh();
    }
    if (
      window.PortfolioNavbar &&
      typeof window.PortfolioNavbar.refreshActive === "function"
    ) {
      window.PortfolioNavbar.refreshActive();
    }

    return true;
  }

  function handleHash(scrollToSection) {
    var raw = String(window.location.hash || "").replace(/^#/, "").toLowerCase();
    if (!raw) return;

    var alias = raw === "certifications" ? "certificates" : raw;
    if (state.panels[alias]) {
      activateTab(alias, {
        scrollToSection: Boolean(scrollToSection),
        scrollTab: true
      });
    }
  }

  function init(config) {
    var tabList = document.getElementById("showcase-tablist");
    var showcaseEl = document.getElementById("showcase");
    if (!tabList || !showcaseEl) return;

    var items =
      config && Array.isArray(config.tabs)
        ? config.tabs
        : [
            { id: "skills", label: "Skills" },
            { id: "certificates", label: "Certificates" },
            { id: "extracurricular", label: "Extracurricular" },
            { id: "hackathons", label: "Hackathons" },
            { id: "projects", label: "Projects" },
            { id: "achievements", label: "Achievements" },
            { id: "experience", label: "Experience" }
          ];

    state.showcaseEl = showcaseEl;
    state.tabs = [];
    state.panels = {};
    state.counts = {};
    state.activeIndex = -1;
    tabList.textContent = "";

    var indicator = document.createElement("span");
    indicator.className = "index-rail__indicator";
    indicator.setAttribute("aria-hidden", "true");
    tabList.appendChild(indicator);
    state.indicator = indicator;

    items.forEach(function (item, index) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "index-rail__tab";
      btn.id = "tab-" + item.id;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-controls", "panel-" + item.id);
      btn.setAttribute("aria-selected", "false");
      btn.dataset.tab = item.id;
      btn.tabIndex = index === 0 ? 0 : -1;

      var num = document.createElement("span");
      num.className = "index-rail__num";
      num.textContent = String(index + 1).padStart(2, "0");
      btn.appendChild(num);

      btn.appendChild(getTabIcon(item.id));

      var label = document.createElement("span");
      label.className = "index-rail__label";
      label.textContent = item.label;
      btn.appendChild(label);

      var count = document.createElement("span");
      count.className = "index-rail__count";
      count.textContent = String(computeInitialCount(config, item.id));
      btn.appendChild(count);
      state.counts[item.id] = count;

      btn.addEventListener("click", function () {
        activateTab(item.id, { scrollTab: true });
      });

      btn.addEventListener("keydown", function (event) {
        var idx = state.tabs.indexOf(btn);
        var nextIdx = -1;

        if (event.key === "ArrowRight" || event.key === "ArrowDown")
          nextIdx = (idx + 1) % state.tabs.length;
        else if (event.key === "ArrowLeft" || event.key === "ArrowUp")
          nextIdx = (idx - 1 + state.tabs.length) % state.tabs.length;
        else if (event.key === "Home") nextIdx = 0;
        else if (event.key === "End") nextIdx = state.tabs.length - 1;

        if (nextIdx >= 0) {
          event.preventDefault();
          activateTab(state.tabs[nextIdx].dataset.tab, {
            focus: true,
            scrollTab: true
          });
        }
      });

      tabList.appendChild(btn);
      state.tabs.push(btn);

      var panel = document.getElementById("panel-" + item.id);
      if (panel) {
        state.panels[item.id] = panel;
      }
    });

    var initialHash = String(window.location.hash || "")
      .replace(/^#/, "")
      .toLowerCase();
    var normalizedHash =
      initialHash === "certifications" ? "certificates" : initialHash;
    var startId = state.panels[normalizedHash]
      ? normalizedHash
      : items[0] && items[0].id;

    if (startId) {
      activateTab(startId, { scrollTab: false, instant: true });
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        var activeBtn = state.tabs.find(function (b) {
          return b.dataset.tab === state.activeId;
        });
        if (activeBtn) moveIndicator(activeBtn, true);
      });
    }

    window.addEventListener(
      "resize",
      function () {
        var activeBtn = state.tabs.find(function (b) {
          return b.dataset.tab === state.activeId;
        });
        if (activeBtn) moveIndicator(activeBtn, true);
      },
      { passive: true }
    );

    document.addEventListener("click", function (event) {
      var link = event.target.closest('a[href^="#"]');
      if (!link) return;
      var target = link.getAttribute("href").slice(1).toLowerCase();
      var mapped = target === "certifications" ? "certificates" : target;
      if (state.panels[mapped]) {
        event.preventDefault();
        activateTab(mapped, { scrollToSection: true, scrollTab: true });
      }
    });

    window.addEventListener("hashchange", function () {
      handleHash(true);
    });
  }

  window.PortfolioTabs = {
    init: init,
    activate: activateTab,
    updateCount: updateCount
  };
})();
