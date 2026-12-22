/**
 * Experience tab hydration from data.js.
 * Renders a neat "Coming soon" card while items is empty.
 */
(function () {
  "use strict";

  function createEmptyCard(emptyTitle, emptyText) {
    var card = document.createElement("div");
    card.className = "card empty-card fade-up";

    var status = document.createElement("span");
    status.className = "empty-card__status";
    var dot = document.createElement("span");
    dot.className = "empty-card__dot";
    status.appendChild(dot);
    status.appendChild(document.createTextNode("Open to learn"));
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

  function createExperienceCard(entry) {
    var card = document.createElement("article");
    card.className = "card experience-card fade-up";

    var header = document.createElement("div");
    header.className = "experience-card__header";

    var title = document.createElement("h3");
    title.className = "experience-card__title";
    title.textContent = entry.title || "";
    header.appendChild(title);

    var datesText = String(entry.dates || "").trim();
    if (datesText) {
      var dates = document.createElement("span");
      dates.className = "experience-card__dates";
      dates.textContent = datesText;
      header.appendChild(dates);
    }

    card.appendChild(header);

    var orgText = String(entry.organisation || "").trim();
    if (orgText) {
      var org = document.createElement("p");
      org.className = "experience-card__org";
      org.textContent = orgText;
      card.appendChild(org);
    }

    var descText = String(entry.description || "").trim();
    if (descText) {
      var desc = document.createElement("p");
      desc.className = "experience-card__description";
      desc.textContent = descText;
      card.appendChild(desc);
    }

    return card;
  }

  function init(config) {
    var experience = config && config.experience;
    if (!experience) return;

    var titleEl = document.getElementById("experience-title");
    var listEl = document.getElementById("experience-list");

    if (titleEl && experience.heading) {
      titleEl.textContent = experience.heading;
    }

    if (!listEl) return;

    listEl.textContent = "";
    var items = Array.isArray(experience.items) ? experience.items : [];

    if (!items.length) {
      listEl.appendChild(
        createEmptyCard(experience.emptyTitle, experience.emptyText)
      );
      return;
    }

    items.forEach(function (entry) {
      listEl.appendChild(createExperienceCard(entry));
    });
  }

  window.PortfolioExperience = { init: init };
})();
