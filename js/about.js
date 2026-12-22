/**
 * Detailed About section hydration from data.js.
 * Renders the executive lead statement, structured paragraphs, and Profile Snapshot card.
 */
(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  function createSvg(elements) {
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.85");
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

  function createHighlightIcon(iconName) {
    if (iconName === "degree") {
      return createSvg([
        { tag: "path", attrs: { d: "M22 10v6M2 10l10-5 10 5-10 5z" } },
        { tag: "path", attrs: { d: "M6 12v5c3 3 9 3 12 0v-5" } }
      ]);
    }

    if (iconName === "campus") {
      return createSvg([
        { tag: "path", attrs: { d: "M3 21h18" } },
        { tag: "path", attrs: { d: "M5 21V7l7-4 7 4v14" } },
        { tag: "path", attrs: { d: "M9 9h1M14 9h1M9 13h1M14 13h1M9 17h6" } }
      ]);
    }

    if (iconName === "school") {
      return createSvg([
        { tag: "path", attrs: { d: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20" } },
        {
          tag: "path",
          attrs: {
            d: "M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"
          }
        }
      ]);
    }

    if (iconName === "focus") {
      return createSvg([
        { tag: "polyline", attrs: { points: "16 18 22 12 16 6" } },
        { tag: "polyline", attrs: { points: "8 6 2 12 8 18" } }
      ]);
    }

    return createSvg([{ tag: "circle", attrs: { cx: "12", cy: "12", r: "4" } }]);
  }

  function renderHighlight(item) {
    var li = document.createElement("li");
    li.className = "about__highlight-item";

    var iconWrap = document.createElement("span");
    iconWrap.className = "about__highlight-icon";
    iconWrap.appendChild(createHighlightIcon(item.icon));

    var body = document.createElement("div");
    body.className = "about__highlight-body";

    if (item.label) {
      var label = document.createElement("span");
      label.className = "about__highlight-label";
      label.textContent = item.label;
      body.appendChild(label);
    }

    if (item.value) {
      var value = document.createElement("span");
      value.className = "about__highlight-value";
      value.textContent = item.value;
      body.appendChild(value);
    }

    li.appendChild(iconWrap);
    li.appendChild(body);
    return li;
  }

  function init(config) {
    var about = config && config.about;
    if (!about) return;

    var titleEl = document.getElementById("about-title");
    var leadEl = document.getElementById("about-lead");
    var paragraphsEl = document.getElementById("about-paragraphs");
    var snapshotTitleEl = document.getElementById("about-snapshot-title");
    var highlightsEl = document.getElementById("about-highlights");

    if (titleEl && about.heading) {
      titleEl.textContent = about.heading;
    }

    if (leadEl) {
      var leadText = String(about.lead || "").trim();
      leadEl.textContent = leadText;
      leadEl.hidden = !leadText;
    }

    if (paragraphsEl) {
      paragraphsEl.textContent = "";
      var paras = Array.isArray(about.paragraphs)
        ? about.paragraphs
        : about.body
        ? [about.body]
        : [];
      paras.forEach(function (text) {
        var trimmed = String(text || "").trim();
        if (!trimmed) return;
        var p = document.createElement("p");
        p.className = "about__text";
        p.textContent = trimmed;
        paragraphsEl.appendChild(p);
      });
    }

    if (snapshotTitleEl && about.highlightsHeading) {
      snapshotTitleEl.textContent = about.highlightsHeading;
    }

    if (highlightsEl) {
      highlightsEl.textContent = "";
      var items = Array.isArray(about.highlights) ? about.highlights : [];
      items.forEach(function (item) {
        highlightsEl.appendChild(renderHighlight(item));
      });
    }
  }

  window.PortfolioAbout = { init: init };
})();
