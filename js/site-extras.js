/**
 * Lightweight site enhancements: resume availability, repositories, hobbies,
 * the Home subtitle typing effect, and the floating back-to-top control.
 */
(function () {
  "use strict";

  function initResume(config) {
    var resume = config.resume || {};
    var path = String(resume.path || "").trim();
    if (!path) return;

    var url = new URL(path, document.baseURI);
    if (url.origin !== window.location.origin) return;

    fetch(url.href, { method: "HEAD", cache: "no-store" })
      .then(function (response) {
        if (!response.ok) return;
        var links = [
          document.getElementById("navbar-resume-btn"),
          document.getElementById("hero-resume-btn")
        ];
        links.forEach(function (link) {
          if (!link) return;
          link.href = url.href;
          link.textContent = resume.label || "Download Resume";
          link.hidden = false;
        });
        var navbar = document.querySelector(".navbar");
        if (navbar) navbar.classList.add("navbar--with-resume");
      })
      .catch(function () {
        // Network or missing-file failures keep the optional link hidden.
      });
  }

  function createRepositoryCard(repository, settings) {
    var card = document.createElement("article");
    card.className = "card github-repository fade-up";

    var link = document.createElement("a");
    link.className = "github-repository__name";
    link.href = repository.html_url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = repository.name;
    card.appendChild(link);

    var description = document.createElement("p");
    description.className = "github-repository__description";
    description.textContent =
      repository.description ||
      settings.noDescriptionText ||
      "No description has been added on GitHub yet.";
    card.appendChild(description);

    var details = document.createElement("ul");
    details.className = "github-repository__details";

    function addDetail(label, value, className) {
      var item = document.createElement("li");
      item.className = className || "github-repository__detail";
      item.textContent = label ? label + ": " + value : value;
      details.appendChild(item);
    }

    addDetail(
      "",
      repository.language ||
        settings.noLanguageText ||
        "Language not detected",
      "github-repository__detail github-repository__language"
    );

    if (repository.default_branch) {
      addDetail(settings.branchLabel || "Branch", repository.default_branch);
    }

    if (repository.updated_at) {
      var updatedAt = new Date(repository.updated_at);
      if (!Number.isNaN(updatedAt.getTime())) {
        addDetail(
          settings.updatedLabel || "Updated",
          updatedAt.toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
            year: "numeric",
            timeZone: "UTC"
          })
        );
      }
    }

    if (typeof repository.stargazers_count === "number") {
      addDetail(settings.starsLabel || "Stars", repository.stargazers_count);
    }

    if (typeof repository.forks_count === "number") {
      addDetail(settings.forksLabel || "Forks", repository.forks_count);
    }

    card.appendChild(details);

    var repositoryLink = document.createElement("a");
    repositoryLink.className = "github-repository__link";
    repositoryLink.href = repository.html_url;
    repositoryLink.target = "_blank";
    repositoryLink.rel = "noopener noreferrer";
    repositoryLink.textContent =
      settings.repositoryLinkLabel || "View repository";
    card.appendChild(repositoryLink);

    return card;
  }

  function isPublicGitHubUrl(value) {
    try {
      var url = new URL(value);
      return url.protocol === "https:" && url.hostname === "github.com";
    } catch (_error) {
      return false;
    }
  }

  function initRepositories(config) {
    var settings = config.github || {};
    var username = String(settings.username || "").trim();
    var section = document.getElementById("github-repositories");
    var title = document.getElementById("github-repositories-title");
    var status = document.getElementById("github-repositories-status");
    var grid = document.getElementById("github-repositories-grid");
    var profileLink = document.getElementById("github-profile-link");
    var eyebrow = section && section.querySelector(".section__eyebrow");

    if (!section || !status || !grid || !/^[A-Za-z0-9-]+$/.test(username)) {
      return;
    }

    if (title && settings.heading) title.textContent = settings.heading;
    if (eyebrow && settings.eyebrow) eyebrow.textContent = settings.eyebrow;
    if (profileLink) {
      profileLink.href =
        "https://github.com/" +
        encodeURIComponent(username) +
        "?tab=repositories";
      profileLink.textContent =
        settings.profileLinkLabel || "View all repositories on GitHub";
      profileLink.hidden = false;
    }
    section.hidden = false;
    section.setAttribute("aria-busy", "true");
    status.textContent = settings.loadingText || "Loading public repositories…";

    var endpoint =
      "https://api.github.com/users/" +
      encodeURIComponent(username) +
      "/repos?sort=updated&direction=desc&per_page=100&type=owner";

    fetch(endpoint, {
      headers: { Accept: "application/vnd.github+json" }
    })
      .then(function (response) {
        if (!response.ok) {
          throw new Error("GitHub returned HTTP " + response.status);
        }
        return response.json();
      })
      .then(function (repositories) {
        if (!Array.isArray(repositories)) {
          throw new Error("GitHub returned an unexpected repository list.");
        }

        var ownRepositories = repositories
          .filter(function (repository) {
            return (
              repository &&
              !repository.fork &&
              repository.private !== true &&
              repository.name &&
              isPublicGitHubUrl(repository.html_url)
            );
          })
          .slice(0, 6);

        grid.textContent = "";
        if (!ownRepositories.length) {
          status.textContent =
            settings.emptyText || "No public repositories found.";
          return;
        }

        status.textContent = "";
        ownRepositories.forEach(function (repository) {
          grid.appendChild(createRepositoryCard(repository, settings));
        });
        if (
          window.PortfolioScrollReveal &&
          typeof window.PortfolioScrollReveal.refresh === "function"
        ) {
          window.PortfolioScrollReveal.refresh();
        }
      })
      .catch(function (error) {
        grid.textContent = "";
        status.textContent =
          settings.errorText || "Repositories could not be loaded right now.";
        console.error("Could not load public GitHub repositories.", error);
      })
      .then(function () {
        section.removeAttribute("aria-busy");
      });
  }

  function initHobbies(config) {
    var settings = config.hobbies || {};
    var items = Array.isArray(settings.items)
      ? settings.items.filter(function (item) {
          return Boolean(
            item &&
              String(item.category || "").trim() &&
              String(item.image || "").trim()
          );
        })
      : [];
    var section = document.getElementById("beyond-code");
    var title = document.getElementById("hobbies-title");
    var grid = document.getElementById("hobbies-grid");
    var eyebrow = section && section.querySelector(".section__eyebrow");

    if (!section || !grid || !items.length) return;
    if (title && settings.heading) title.textContent = settings.heading;
    if (eyebrow && settings.eyebrow) eyebrow.textContent = settings.eyebrow;
    section.hidden = false;

    var gallery = items.map(function (item) {
      var category = String(item.category || "").trim();
      return {
        title: category,
        image: String(item.image || "").trim(),
        alt: String(item.alt || category).trim(),
        description: String(item.description || "").trim()
      };
    });

    gallery.forEach(function (item, index) {
      var card = document.createElement("article");
      card.className = "card hobby-card fade-up";

      var button = document.createElement("button");
      button.type = "button";
      button.className = "hobby-card__image-button";
      button.setAttribute("aria-label", "View full-size photo: " + item.title);

      var image = document.createElement("img");
      image.className = "hobby-card__image";
      image.src = item.image;
      image.alt = item.alt;
      image.loading = "lazy";
      image.decoding = "async";
      image.addEventListener(
        "error",
        function () {
          card.remove();
          if (!grid.children.length) section.hidden = true;
        },
        { once: true }
      );
      button.appendChild(image);
      button.addEventListener("click", function () {
        if (!window.PortfolioModal) return;
        window.PortfolioModal.open(
          {
            title: item.title,
            image: item.image,
            alt: item.alt,
            description: item.description,
            gallery: gallery,
            galleryIndex: index
          },
          button
        );
      });
      card.appendChild(button);

      var heading = document.createElement("h3");
      heading.className = "hobby-card__title";
      heading.textContent = item.title;
      card.appendChild(heading);
      grid.appendChild(card);
    });
  }

  function initTypingEffect(config) {
    var subtitle = document.getElementById("hero-subtitle");
    var text = String((config.hero && config.hero.subtitle) || "");
    if (!subtitle || !text) return;

    subtitle.setAttribute("aria-label", text);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      subtitle.textContent = text;
      return;
    }

    var visibleText = document.createElement("span");
    visibleText.setAttribute("aria-hidden", "true");
    subtitle.textContent = "";
    subtitle.appendChild(visibleText);

    var position = 0;
    var timer = window.setInterval(function () {
      position += 1;
      visibleText.textContent = text.slice(0, position);
      if (position >= text.length) window.clearInterval(timer);
    }, 32);
  }

  function initBackToTop() {
    var button = document.getElementById("back-to-top");
    if (!button) return;

    var ticking = false;
    function update() {
      button.hidden = window.scrollY < 480;
      ticking = false;
    }

    window.addEventListener(
      "scroll",
      function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(update);
      },
      { passive: true }
    );
    button.addEventListener("click", function () {
      window.scrollTo({
        top: 0,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth"
      });
    });
    update();
  }

  function init(config) {
    var data = config || {};
    initResume(data);
    initRepositories(data);
    initHobbies(data);
    initTypingEffect(data);
    initBackToTop();
  }

  window.PortfolioExtras = { init: init };
})();
