/**
 * Achievements tab hydration from data.js.
 * Renders a neat "Coming soon" card while empty.
 */
(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  function isSafeUrl(value) {
    var trimmed = String(value || "").trim();
    if (!trimmed) return false;
    return !/^\s*javascript:/i.test(trimmed) && !/^\s*data:/i.test(trimmed);
  }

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

  function createBadge(badgeText, floating) {
    var badge = document.createElement("span");
    badge.className = floating
      ? "achievement-card__badge achievement-card__badge--floating"
      : "achievement-card__badge";

    badge.appendChild(
      createSvg([
        { tag: "circle", attrs: { cx: "12", cy: "8", r: "5" } },
        {
          tag: "path",
          attrs: { d: "M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" }
        }
      ])
    );
    badge.appendChild(document.createTextNode(badgeText));
    return badge;
  }

  function createEmptyCard(emptyTitle, emptyText) {
    var card = document.createElement("div");
    card.className = "card empty-card fade-up";

    var status = document.createElement("span");
    status.className = "empty-card__status";
    var dot = document.createElement("span");
    dot.className = "empty-card__dot";
    status.appendChild(dot);
    status.appendChild(document.createTextNode("Updates ahead"));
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

  function createAchievementCard(item, gallery, galleryIndex) {
    var card = document.createElement("article");
    card.className = "card achievement-card fade-up";

    var badgeText = String(item.badge || "").trim();
    var titleText = String(item.title || "").trim();
    var dateText = String(item.date || "").trim();
    var descText = String(item.description || "").trim();
    var fullDescText = String(item.fullDescription || descText).trim();
    var imageUrl = String(item.image || "").trim();
    var detailsUrl = String(item.url || "").trim();
    var hasImage = isSafeUrl(imageUrl);

    var body = document.createElement("div");
    body.className = "achievement-card__body";

    function openDetails(trigger) {
      if (!window.PortfolioModal) return;
      window.PortfolioModal.open(
        {
          badge: badgeText,
          title: titleText,
          meta: dateText,
          image: hasImage ? imageUrl : "",
          alt: String(item.alt || titleText || "Achievement photo").trim(),
          description: fullDescText,
          gallery: hasImage ? gallery : [],
          galleryIndex: hasImage ? galleryIndex : 0
        },
        trigger
      );
    }

    if (hasImage) {
      var media = document.createElement("button");
      media.type = "button";
      media.className = "achievement-card__media";
      media.setAttribute(
        "aria-label",
        "View full-size image: " + (titleText || "Achievement")
      );

      var img = document.createElement("img");
      img.className = "achievement-card__img";
      img.src = imageUrl;
      img.alt = String(item.alt || titleText || "Achievement photo").trim();
      img.loading = "lazy";
      img.decoding = "async";
      img.addEventListener(
        "error",
        function () {
          media.remove();
          if (badgeText) {
            body.insertBefore(createBadge(badgeText, false), body.firstChild);
          }
        },
        { once: true }
      );

      media.appendChild(img);
      if (badgeText) {
        media.appendChild(createBadge(badgeText, true));
      }
      media.addEventListener("click", function () {
        openDetails(media);
      });
      card.appendChild(media);
    } else if (badgeText) {
      body.appendChild(createBadge(badgeText, false));
    }

    if (titleText) {
      var title = document.createElement("h3");
      title.className = "achievement-card__title";
      title.textContent = titleText;
      body.appendChild(title);
    }

    if (dateText) {
      var date = document.createElement("p");
      date.className = "achievement-card__date";
      date.appendChild(
        createSvg([
          {
            tag: "rect",
            attrs: { x: "3", y: "4", width: "18", height: "18", rx: "2" }
          },
          { tag: "path", attrs: { d: "M16 2v4M8 2v4M3 10h18" } }
        ])
      );
      date.appendChild(document.createTextNode(dateText));
      body.appendChild(date);
    }

    if (descText) {
      var text = document.createElement("p");
      text.className = "achievement-card__text";
      text.textContent = descText;
      body.appendChild(text);
    }

    var canOpenModal = hasImage || Boolean(fullDescText);
    var arrowIcon = function () {
      return createSvg([
        { tag: "path", attrs: { d: "M5 12h14" } },
        { tag: "path", attrs: { d: "m12 5 7 7-7 7" } }
      ]);
    };

    if (isSafeUrl(detailsUrl)) {
      var link = document.createElement("a");
      link.className = "achievement-card__action";
      link.href = detailsUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.appendChild(document.createTextNode("View details"));
      link.appendChild(arrowIcon());
      body.appendChild(link);
    } else if (canOpenModal && window.PortfolioModal) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "achievement-card__action";
      btn.appendChild(document.createTextNode("View details"));
      btn.appendChild(arrowIcon());
      btn.addEventListener("click", function () {
        openDetails(btn);
      });
      body.appendChild(btn);
    }

    card.appendChild(body);
    if (hasImage) {
      card.addEventListener("click", function (event) {
        if (event.target.closest("a, button")) return;
        openDetails(card);
      });
    }
    return card;
  }

  function init(config) {
    var achievements = config && config.achievements;
    if (!achievements) return;

    var titleEl = document.getElementById("achievements-panel-title");
    var gridEl = document.getElementById("achievements-grid");

    if (titleEl && achievements.heading) {
      titleEl.textContent = achievements.heading;
    }

    if (!gridEl) return;

    gridEl.textContent = "";
    var items = Array.isArray(achievements.items)
      ? achievements.items.filter(function (entry) {
          return Boolean(
            entry &&
              (String(entry.title || "").trim() ||
                String(entry.image || "").trim())
          );
        })
      : [];

    if (!items.length) {
      gridEl.classList.add("achievements__grid--empty");
      gridEl.appendChild(
        createEmptyCard(achievements.emptyTitle, achievements.emptyText)
      );
      return;
    }

    gridEl.classList.remove("achievements__grid--empty");
    var gallery = items
      .filter(function (item) {
        return isSafeUrl(String(item.image || "").trim());
      })
      .map(function (item) {
        return {
          id: String(item.id || ""),
          badge: String(item.badge || "").trim(),
          title: String(item.title || "").trim(),
          meta: String(item.date || "").trim(),
          image: String(item.image || "").trim(),
          alt: String(item.alt || item.title || "Achievement photo").trim(),
          description: String(
            item.fullDescription || item.description || ""
          ).trim()
        };
      });

    items.forEach(function (item) {
      var itemId = String(item.id || "");
      var index = gallery.findIndex(function (entry) {
        return (
          (itemId && entry.id === itemId) ||
          entry.image === String(item.image || "").trim()
        );
      });
      gridEl.appendChild(createAchievementCard(item, gallery, index));
    });
  }

  window.PortfolioAchievements = { init: init };
})();
