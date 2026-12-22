/**
 * Search and category filters for the Certificates and Projects panels.
 */
(function () {
  "use strict";

  var groups = [];

  function apply(group) {
    var query = group.search.value.trim().toLowerCase();
    var visibleCount = 0;

    group.cards.forEach(function (card) {
      var category = String(card.dataset.category || "").toLowerCase();
      var matchesCategory =
        !group.activeCategory || category === group.activeCategory.toLowerCase();
      var matchesQuery =
        !query || card.textContent.toLowerCase().indexOf(query) !== -1;
      var visible = matchesCategory && matchesQuery;
      card.hidden = !visible;
      if (visible) visibleCount += 1;
    });

    group.noResults.hidden = visibleCount > 0;
    group.noResults.textContent = group.noResultsText;
  }

  function refreshGroup(group) {
    var grid = document.getElementById(group.gridId);
    if (!grid) return;

    group.cards = Array.prototype.filter.call(grid.children, function (card) {
      return !card.classList.contains("empty-card");
    });
    group.controls.hidden = group.cards.length === 0;
    group.noResults.hidden = true;

    if (!group.cards.length) return;

    var categories = group.cards
      .map(function (card) {
        return String(card.dataset.category || "").trim();
      })
      .filter(Boolean)
      .filter(function (category, index, all) {
        return all.indexOf(category) === index;
      })
      .sort(function (first, second) {
        return first.localeCompare(second);
      });

    group.chips.textContent = "";
    [group.allLabel].concat(categories).forEach(function (category) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "content-filters__chip";
      button.textContent = category;
      var isActive =
        (category === group.allLabel && !group.activeCategory) ||
        category === group.activeCategory;
      button.setAttribute("aria-pressed", String(isActive));
      if (isActive) {
        button.classList.add("is-active");
      }
      button.addEventListener("click", function () {
        group.activeCategory = category === group.allLabel ? "" : category;
        group.chips.querySelectorAll("button").forEach(function (chip) {
          var active = chip === button;
          chip.classList.toggle("is-active", active);
          chip.setAttribute("aria-pressed", String(active));
        });
        apply(group);
      });
      group.chips.appendChild(button);
    });
    apply(group);
  }

  function init(config) {
    var data = config || {};
    var ui = data.ui || {};
    groups = [
      {
        controlsId: "certificates-filters",
        gridId: "certifications-grid",
        searchId: "certificates-search",
        chipsId: "certificates-chips",
        noResultsId: "certificates-no-results",
        label: ui.filterCertificatesLabel || "Filter certificates by category",
        noResultsText:
          ui.noCertificateResults || "No certificates match your search.",
        searchLabel: ui.certificateSearchLabel || "Search certificates",
        allLabel: ui.filterAllLabel || "All",
        activeCategory: ""
      },
      {
        controlsId: "projects-filters",
        gridId: "projects-grid",
        searchId: "projects-search",
        chipsId: "projects-chips",
        noResultsId: "projects-no-results",
        label: ui.filterProjectsLabel || "Filter projects by category",
        noResultsText: ui.noProjectResults || "No projects match your search.",
        searchLabel: ui.projectSearchLabel || "Search projects",
        allLabel: ui.filterAllLabel || "All",
        activeCategory: ""
      }
    ]
      .map(function (group) {
        group.controls = document.getElementById(group.controlsId);
        group.search = document.getElementById(group.searchId);
        group.chips = document.getElementById(group.chipsId);
        group.noResults = document.getElementById(group.noResultsId);
        if (
          !group.controls ||
          !group.search ||
          !group.chips ||
          !group.noResults
        ) {
          return null;
        }
        group.controls.setAttribute("aria-label", group.label);
        group.search.placeholder = ui.searchPlaceholder || "Search";
        var searchLabel = group.search
          .closest("label")
          .querySelector(".sr-only");
        if (searchLabel) searchLabel.textContent = group.searchLabel;
        group.chips.setAttribute("role", "group");
        group.chips.setAttribute("aria-label", group.label);
        group.search.addEventListener("input", function () {
          apply(group);
        });
        return group;
      })
      .filter(Boolean);

    refresh();
  }

  function refresh() {
    groups.forEach(refreshGroup);
  }

  window.PortfolioFilters = { init: init, refresh: refresh };
})();
