/**
 * Detailed Skills bento grid hydration from data.js.
 * Computes live category/skill totals directly from data.js with no percentage bars.
 */
(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  function createSvg(elements) {
    var svg = document.createElementNS(SVG_NS, "svg");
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

  function createCategoryIcon(iconName) {
    if (iconName === "code") {
      return createSvg([
        { tag: "polyline", attrs: { points: "16 18 22 12 16 6" } },
        { tag: "polyline", attrs: { points: "8 6 2 12 8 18" } }
      ]);
    }

    if (iconName === "spark") {
      return createSvg([
        {
          tag: "path",
          attrs: {
            d: "m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"
          }
        }
      ]);
    }

    if (iconName === "shield") {
      return createSvg([
        {
          tag: "path",
          attrs: { d: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" }
        },
        { tag: "path", attrs: { d: "m9 12 2 2 4-4" } }
      ]);
    }

    if (iconName === "users") {
      return createSvg([
        {
          tag: "path",
          attrs: { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" }
        },
        { tag: "circle", attrs: { cx: "9", cy: "7", r: "4" } },
        { tag: "path", attrs: { d: "M22 21v-2a4 4 0 0 0-3-3.87" } },
        { tag: "path", attrs: { d: "M16 3.13a4 4 0 0 1 0 7.75" } }
      ]);
    }

    return createSvg([
      {
        tag: "polygon",
        attrs: { points: "12 2 2 7 12 12 22 7 12 2" }
      },
      { tag: "polyline", attrs: { points: "2 17 12 22 22 17" } },
      { tag: "polyline", attrs: { points: "2 12 12 17 22 12" } }
    ]);
  }

  function createEmptyCard(emptyTitle, emptyText) {
    var card = document.createElement("div");
    card.className = "card empty-card fade-up";

    var status = document.createElement("span");
    status.className = "empty-card__status";
    var dot = document.createElement("span");
    dot.className = "empty-card__dot";
    status.appendChild(dot);
    status.appendChild(document.createTextNode("In progress"));
    card.appendChild(status);

    var title = document.createElement("p");
    title.className = "empty-card__title";
    title.textContent = emptyTitle || "Coming soon";
    card.appendChild(title);

    if (emptyText && String(emptyText).trim()) {
      var text = document.createElement("p");
      text.className = "empty-card__text";
      text.textContent = emptyText;
      card.appendChild(text);
    }

    return card;
  }

  function createSkillItem(entry) {
    var isString = typeof entry === "string";
    var nameText = isString
      ? entry.trim()
      : String((entry && entry.name) || "").trim();
    if (!nameText) return null;

    var levelText = isString ? "" : String((entry && entry.level) || "").trim();
    var noteText = isString ? "" : String((entry && entry.note) || "").trim();
    var badgeText = isString ? "" : String((entry && entry.badge) || "").trim();

    var li = document.createElement("li");
    li.className = "skill-item";

    if (badgeText) {
      var badge = document.createElement("span");
      badge.className = "skill-item__badge";
      badge.setAttribute("aria-hidden", "true");
      badge.textContent = badgeText;
      li.appendChild(badge);
    }

    var body = document.createElement("div");
    body.className = "skill-item__body";

    var top = document.createElement("div");
    top.className = "skill-item__top";

    var nameSpan = document.createElement("span");
    nameSpan.className = "skill-item__name";
    nameSpan.textContent = nameText;
    top.appendChild(nameSpan);

    if (levelText) {
      var levelSpan = document.createElement("span");
      levelSpan.className = "skill-item__level";
      levelSpan.textContent = levelText;
      top.appendChild(levelSpan);
    }

    body.appendChild(top);

    if (noteText) {
      var note = document.createElement("p");
      note.className = "skill-item__note";
      note.textContent = noteText;
      body.appendChild(note);
    }

    li.appendChild(body);
    return li;
  }

  function createCategoryCard(cat, index) {
    var card = document.createElement("article");
    card.className = cat.featured
      ? "card skill-card skill-card--featured fade-up"
      : "card skill-card fade-up";
    card.style.setProperty("--reveal-delay", index * 70 + "ms");

    var head = document.createElement("div");
    head.className = "skill-card__head";

    var headLeft = document.createElement("div");
    headLeft.className = "skill-card__head-left";

    var iconWrap = document.createElement("span");
    iconWrap.className = "skill-card__icon";
    iconWrap.appendChild(createCategoryIcon(cat.icon));
    headLeft.appendChild(iconWrap);

    var titles = document.createElement("div");
    titles.className = "skill-card__titles";

    if (cat.category && String(cat.category).trim()) {
      var heading = document.createElement("h3");
      heading.className = "skill-card__title";
      heading.textContent = String(cat.category).trim();
      titles.appendChild(heading);
    }

    if (cat.summary && String(cat.summary).trim()) {
      var summary = document.createElement("p");
      summary.className = "skill-card__summary";
      summary.textContent = String(cat.summary).trim();
      titles.appendChild(summary);
    }

    headLeft.appendChild(titles);
    head.appendChild(headLeft);

    var idxLabel = document.createElement("span");
    idxLabel.className = "skill-card__index";
    idxLabel.textContent = String(index + 1).padStart(2, "0");
    head.appendChild(idxLabel);

    card.appendChild(head);

    var items = Array.isArray(cat.items) ? cat.items : [];
    if (items.length) {
      var list = document.createElement("ul");
      list.className = "skill-card__items";
      items.forEach(function (entry) {
        var el = createSkillItem(entry);
        if (el) list.appendChild(el);
      });
      card.appendChild(list);
    }

    return card;
  }

  function init(config) {
    var skills = config && config.skills;
    if (!skills) return;

    var titleEl = document.getElementById("skills-title");
    var subEl = document.getElementById("skills-subheading");
    var metaEl = document.getElementById("skills-meta");
    var gridEl = document.getElementById("skills-grid");

    if (titleEl && skills.heading) {
      titleEl.textContent = skills.heading;
    }

    if (subEl) {
      var subText = String(skills.subheading || "").trim();
      subEl.textContent = subText;
      subEl.hidden = !subText;
    }

    if (!gridEl) return;

    gridEl.textContent = "";
    var categories = Array.isArray(skills.categories) ? skills.categories : [];

    if (metaEl) {
      metaEl.textContent = "";
      if (categories.length) {
        var totalSkills = categories.reduce(function (sum, cat) {
          return sum + (Array.isArray(cat.items) ? cat.items.length : 0);
        }, 0);

        [
          { num: categories.length, label: "Focus Areas" },
          { num: totalSkills, label: "Listed Skills & Topics" }
        ].forEach(function (stat) {
          var pill = document.createElement("span");
          pill.className = "skills__stat-pill";
          var strong = document.createElement("strong");
          strong.textContent = String(stat.num);
          pill.appendChild(strong);
          pill.appendChild(document.createTextNode(" " + stat.label));
          metaEl.appendChild(pill);
        });
      }
      metaEl.hidden = !categories.length;
    }

    if (!categories.length) {
      gridEl.classList.add("skills__grid--empty");
      gridEl.appendChild(
        createEmptyCard(skills.emptyTitle, skills.emptyText)
      );
      return;
    }

    gridEl.classList.remove("skills__grid--empty");
    categories.forEach(function (cat, idx) {
      gridEl.appendChild(createCategoryCard(cat, idx));
    });
  }

  window.PortfolioSkills = { init: init };
})();
