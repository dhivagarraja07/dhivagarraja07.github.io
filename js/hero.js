/**
 * Home / Hero section hydration from data.js.
 * Renders the circular monogram by default, or a photo when avatar.photoUrl is set.
 */
(function () {
  "use strict";

  function renderAvatar(container, avatarConfig) {
    if (!container) return;

    var initials = (avatarConfig && avatarConfig.initials) || "";
    var photoUrl =
      avatarConfig && typeof avatarConfig.photoUrl === "string"
        ? avatarConfig.photoUrl.trim()
        : "";
    var photoAlt = (avatarConfig && avatarConfig.photoAlt) || initials;

    function showMonogram() {
      container.textContent = "";
      var monogram = document.createElement("span");
      monogram.className = "hero__monogram";
      monogram.textContent = initials;
      monogram.setAttribute("role", "img");
      monogram.setAttribute("aria-label", photoAlt);
      container.appendChild(monogram);
    }

    if (photoUrl) {
      container.textContent = "";
      var img = document.createElement("img");
      img.className = "hero__photo";
      img.src = photoUrl;
      img.alt = photoAlt;
      img.loading = "eager";
      img.decoding = "async";
      img.fetchPriority = "high";
      img.addEventListener("error", showMonogram, { once: true });
      container.appendChild(img);
      return;
    }

    showMonogram();
  }

  function init(config) {
    var hero = config && config.hero;
    if (!hero) return;

    var eyebrowEl = document.getElementById("hero-eyebrow-text");
    var titleEl = document.getElementById("hero-title");
    var subtitleEl = document.getElementById("hero-subtitle");
    var taglineEl = document.getElementById("hero-tagline");
    var primaryBtn = document.getElementById("hero-cta-primary");
    var secondaryBtn = document.getElementById("hero-cta-secondary");
    var avatarEl = document.getElementById("hero-avatar");

    if (eyebrowEl && hero.eyebrow) {
      eyebrowEl.textContent = hero.eyebrow;
    }

    if (titleEl) {
      titleEl.textContent = "";
      if (hero.greeting) {
        titleEl.appendChild(document.createTextNode(hero.greeting + " "));
      }
      if (hero.name) {
        var nameSpan = document.createElement("span");
        nameSpan.className = "hero__name";
        nameSpan.textContent = hero.name;
        titleEl.appendChild(nameSpan);
      }
    }

    if (subtitleEl && hero.subtitle) {
      subtitleEl.textContent = hero.subtitle;
    }

    if (taglineEl && hero.tagline) {
      taglineEl.textContent = hero.tagline;
    }

    if (primaryBtn && hero.buttons && hero.buttons.primary) {
      primaryBtn.textContent = hero.buttons.primary.label;
      primaryBtn.href = hero.buttons.primary.href;
    }

    if (secondaryBtn && hero.buttons && hero.buttons.secondary) {
      secondaryBtn.textContent = hero.buttons.secondary.label;
      secondaryBtn.href = hero.buttons.secondary.href;
    }

    renderAvatar(avatarEl, hero.avatar);
  }

  window.PortfolioHero = { init: init };
})();
