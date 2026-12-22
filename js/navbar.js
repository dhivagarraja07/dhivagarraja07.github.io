/**
 * Sticky navbar hydration from data.js and accessible mobile menu behavior.
 */
(function () {
  "use strict";

  var DESKTOP_BREAKPOINT = "(min-width: 768px)";
  var refreshActiveNav = null;

  function bindActiveNavigation(links, header) {
    var navLinks = Array.prototype.slice.call(
      document.querySelectorAll(".navbar__link, .mobile-menu__link")
    );
    var ticking = false;

    function update() {
      var sections = Array.prototype.filter.call(
        document.querySelectorAll("#main > section"),
        function (section) {
          return !section.hidden;
        }
      );
      var offset = (header ? header.offsetHeight : 0) + 96;
      var activeSection = sections[0] || null;

      sections.forEach(function (section) {
        if (section.getBoundingClientRect().top <= offset) {
          activeSection = section;
        }
      });

      var activeHref = "";
      if (
        activeSection &&
        (activeSection.id === "home" || activeSection.id === "about")
      ) {
        activeHref = "#about";
      } else if (activeSection && activeSection.id === "contact") {
        activeHref = "#contact";
      } else {
        var activeTab = document.querySelector(
          '.index-rail__tab[aria-selected="true"]'
        );
        if (activeTab) activeHref = "#" + activeTab.dataset.tab;
      }

      if (!activeHref && links.length) activeHref = links[0].href;
      navLinks.forEach(function (link) {
        var selected = link.getAttribute("href") === activeHref;
        link.classList.toggle("is-active", selected);
        if (selected) {
          link.setAttribute("aria-current", "page");
        } else {
          link.removeAttribute("aria-current");
        }
      });
      ticking = false;
    }

    function scheduleUpdate() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    refreshActiveNav = scheduleUpdate;
    update();
  }

  function createNavListItem(item, linkClass, onClick) {
    var li = document.createElement("li");
    var link = document.createElement("a");
    link.className = linkClass;
    link.href = item.href;
    link.textContent = item.label;

    if (typeof onClick === "function") {
      link.addEventListener("click", onClick);
    }

    li.appendChild(link);
    return li;
  }

  function init(config) {
    var data = config || {};
    var site = data.site || {};
    var ui = data.ui || {};
    var links = Array.isArray(data.navigation) ? data.navigation : [];

    var header = document.getElementById("site-header");
    var skipLink = document.getElementById("skip-link");
    var brandMark = document.getElementById("brand-mark");
    var brandName = document.getElementById("brand-name");
    var desktopNav = document.getElementById("desktop-nav");
    var desktopList = document.getElementById("desktop-nav-list");
    var mobileMenu = document.getElementById("mobile-menu");
    var mobileList = document.getElementById("mobile-nav-list");
    var menuToggle = document.getElementById("menu-toggle");
    var scrim = document.getElementById("mobile-scrim");

    // Populate metadata and brand strictly from data.js
    if (site.documentTitle) {
      document.title = site.documentTitle;
    }

    var metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription && site.metaDescription) {
      metaDescription.setAttribute("content", site.metaDescription);
    }
    if (site.url) {
      var canonicalUrl = new URL(site.url, document.baseURI).href;
      var canonicalLink = document.querySelector('link[rel="canonical"]');
      var openGraphUrl = document.querySelector('meta[property="og:url"]');
      if (canonicalLink) canonicalLink.href = canonicalUrl;
      if (openGraphUrl) openGraphUrl.content = canonicalUrl;
    }
    if (site.documentTitle) {
      [
        'meta[property="og:title"]',
        'meta[name="twitter:title"]'
      ].forEach(function (selector) {
        var meta = document.querySelector(selector);
        if (meta) meta.setAttribute("content", site.documentTitle);
      });
    }
    if (site.metaDescription) {
      [
        'meta[property="og:description"]',
        'meta[name="twitter:description"]'
      ].forEach(function (selector) {
        var meta = document.querySelector(selector);
        if (meta) meta.setAttribute("content", site.metaDescription);
      });
    }
    if (site.socialImage) {
      var socialImageUrl = new URL(site.socialImage, document.baseURI).href;
      [
        'meta[property="og:image"]',
        'meta[name="twitter:image"]'
      ].forEach(function (selector) {
        var meta = document.querySelector(selector);
        if (meta) meta.setAttribute("content", socialImageUrl);
      });
    }

    if (skipLink && ui.skipToContent) {
      skipLink.textContent = ui.skipToContent;
    }
    if (brandMark && site.brandMark) {
      brandMark.textContent = site.brandMark;
    }
    if (brandName && site.name) {
      brandName.textContent = site.name;
    }
    if (desktopNav && ui.navAriaLabel) {
      desktopNav.setAttribute("aria-label", ui.navAriaLabel);
    }
    if (mobileMenu && ui.mobileNavAriaLabel) {
      mobileMenu.setAttribute("aria-label", ui.mobileNavAriaLabel);
    }

    var isOpen = false;
    var openLabel = ui.openMenuLabel || "Open navigation menu";
    var closeLabel = ui.closeMenuLabel || "Close navigation menu";

    function setMenuState(open, options) {
      if (!menuToggle || !mobileMenu || !scrim) return;

      isOpen = Boolean(open);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? closeLabel : openLabel);
      mobileMenu.classList.toggle("is-open", isOpen);
      mobileMenu.setAttribute("aria-hidden", String(!isOpen));
      scrim.classList.toggle("is-open", isOpen);
      scrim.setAttribute("aria-hidden", String(!isOpen));
      document.body.classList.toggle("menu-open", isOpen);

      if (isOpen) {
        var firstLink = mobileMenu.querySelector("a");
        if (firstLink && !(options && options.skipFocus)) {
          window.requestAnimationFrame(function () {
            firstLink.focus();
          });
        }
      } else if (options && options.returnFocus) {
        menuToggle.focus();
      }
    }

    // Render navigation links
    if (desktopList) {
      desktopList.textContent = "";
      links.forEach(function (item) {
        desktopList.appendChild(createNavListItem(item, "navbar__link"));
      });
    }

    if (mobileList) {
      mobileList.textContent = "";
      links.forEach(function (item) {
        mobileList.appendChild(
          createNavListItem(item, "mobile-menu__link", function () {
            setMenuState(false);
          })
        );
      });
    }

    bindActiveNavigation(links, header);

    // Mobile toggle interactions
    if (menuToggle && mobileMenu && scrim) {
      setMenuState(false, { skipFocus: true });

      menuToggle.addEventListener("click", function () {
        setMenuState(!isOpen);
      });

      scrim.addEventListener("click", function () {
        setMenuState(false, { returnFocus: true });
      });

      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && isOpen) {
          setMenuState(false, { returnFocus: true });
        }
      });

      var desktopQuery = window.matchMedia(DESKTOP_BREAKPOINT);
      var handleBreakpointChange = function (event) {
        if (event.matches && isOpen) {
          setMenuState(false);
        }
      };

      if (typeof desktopQuery.addEventListener === "function") {
        desktopQuery.addEventListener("change", handleBreakpointChange);
      } else if (typeof desktopQuery.addListener === "function") {
        desktopQuery.addListener(handleBreakpointChange);
      }
    }

    // Subtle scrolled state on sticky header
    if (header) {
      var updateScrollState = function () {
        header.classList.toggle("is-scrolled", window.scrollY > 8);
      };

      updateScrollState();
      window.addEventListener("scroll", updateScrollState, { passive: true });
    }
  }

  window.PortfolioNavbar = {
    init: init,
    refreshActive: function () {
      if (refreshActiveNav) refreshActiveNav();
    }
  };
})();
