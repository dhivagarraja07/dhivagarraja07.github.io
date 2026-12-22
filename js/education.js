/**
 * Education timeline hydration from data.js.
 * Renders period badges only when provided.
 */
(function () {
  "use strict";

  function createTimelineItem(entry) {
    var li = document.createElement("li");
    li.className = "timeline__item fade-up";

    var card = document.createElement("article");
    card.className = "card timeline__card";

    var meta = document.createElement("div");
    meta.className = "timeline__meta";

    var title = document.createElement("h3");
    title.className = "timeline__title";
    title.textContent = entry.title;
    meta.appendChild(title);

    if (entry.period && String(entry.period).trim()) {
      var period = document.createElement("span");
      period.className = "timeline__period";
      period.textContent = entry.period;
      meta.appendChild(period);
    }

    card.appendChild(meta);

    if (entry.institution) {
      var institution = document.createElement("p");
      institution.className = "timeline__institution";
      institution.textContent = entry.institution;
      card.appendChild(institution);
    }

    li.appendChild(card);
    return li;
  }

  function init(config) {
    var education = config && config.education;
    if (!education) return;

    var titleEl = document.getElementById("education-title");
    var listEl = document.getElementById("education-timeline");

    if (titleEl && education.heading) {
      titleEl.textContent = education.heading;
    }

    if (listEl && Array.isArray(education.items)) {
      listEl.textContent = "";
      education.items.forEach(function (entry) {
        listEl.appendChild(createTimelineItem(entry));
      });
    }
  }

  window.PortfolioEducation = { init: init };
})();
