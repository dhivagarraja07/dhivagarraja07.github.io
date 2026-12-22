/**
 * Shared accessible modal / lightbox controller for Certificates and Achievements.
 */
(function () {
  "use strict";

  var lastTrigger = null;
  var galleryItems = [];
  var galleryIndex = 0;
  var touchStart = null;

  function isSafeUrl(value) {
    var trimmed = String(value || "").trim();
    if (!trimmed) return false;
    return !/^\s*javascript:/i.test(trimmed) && !/^\s*data:/i.test(trimmed);
  }

  function isSafeImageUrl(value) {
    var trimmed = String(value || "").trim();
    return (
      /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(trimmed) ||
      isSafeUrl(trimmed)
    );
  }

  function getEls() {
    return {
      root: document.getElementById("media-modal"),
      closeBtn: document.getElementById("media-modal-close"),
      badge: document.getElementById("media-modal-badge"),
      title: document.getElementById("media-modal-title"),
      meta: document.getElementById("media-modal-meta"),
      media: document.getElementById("media-modal-media"),
      img: document.getElementById("media-modal-img"),
      previous: document.getElementById("media-modal-prev"),
      next: document.getElementById("media-modal-next"),
      counter: document.getElementById("media-modal-counter"),
      description: document.getElementById("media-modal-description"),
      footer: document.getElementById("media-modal-footer"),
      action: document.getElementById("media-modal-action")
    };
  }

  function renderItem(item) {
    var els = getEls();
    var opts = item || {};
    var badgeText = String(opts.badge || "").trim();
    var titleText = String(opts.title || "").trim();
    var metaText = String(opts.meta || "").trim();
    var descText = String(opts.description || "").trim();
    var imageUrl = String(opts.image || "").trim();
    var altText = String(opts.alt || titleText || "Preview").trim();
    var actionUrl = String(opts.actionUrl || "").trim();
    var actionLabel = String(opts.actionLabel || "Open full size").trim();

    if (els.badge) {
      els.badge.textContent = badgeText;
      els.badge.hidden = !badgeText;
    }
    if (els.title) {
      els.title.textContent = titleText;
      els.title.hidden = !titleText;
    }
    if (els.meta) {
      els.meta.textContent = metaText;
      els.meta.hidden = !metaText;
    }
    if (els.media && els.img) {
      if (isSafeImageUrl(imageUrl)) {
        els.img.src = imageUrl;
        els.img.alt = altText;
        els.media.hidden = false;
      } else {
        els.img.removeAttribute("src");
        els.img.alt = "";
        els.media.hidden = true;
      }
    }
    if (els.description) {
      els.description.textContent = descText;
      els.description.hidden = !descText;
    }
    if (els.footer && els.action) {
      if (isSafeUrl(actionUrl)) {
        els.action.href = actionUrl;
        els.action.textContent = actionLabel;
        els.footer.hidden = false;
      } else {
        els.footer.hidden = true;
      }
    }

    var hasGallery = galleryItems.length > 1;
    if (els.previous) els.previous.hidden = !hasGallery;
    if (els.next) els.next.hidden = !hasGallery;
    if (els.counter) {
      els.counter.hidden = !hasGallery;
      els.counter.textContent = hasGallery
        ? galleryIndex + 1 + " / " + galleryItems.length
        : "";
    }
  }

  function moveGallery(direction) {
    if (galleryItems.length < 2) return;
    galleryIndex =
      (galleryIndex + direction + galleryItems.length) % galleryItems.length;
    renderItem(galleryItems[galleryIndex]);
  }

  function close() {
    var els = getEls();
    if (!els.root || els.root.hidden) return;

    els.root.hidden = true;
    document.body.classList.remove("modal-open");

    if (els.img) {
      els.img.removeAttribute("src");
      els.img.alt = "";
    }
    galleryItems = [];
    galleryIndex = 0;
    touchStart = null;

    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
    lastTrigger = null;
  }

  function open(options, triggerEl) {
    var els = getEls();
    if (!els.root) return;

    var opts = options || {};

    lastTrigger = triggerEl || null;
    galleryItems = Array.isArray(opts.gallery) ? opts.gallery : [];
    galleryIndex = Math.min(
      Math.max(0, Number(opts.galleryIndex) || 0),
      Math.max(0, galleryItems.length - 1)
    );

    var titleText = String(opts.title || "").trim();
    var altText = String(opts.alt || titleText || "Preview").trim();
    if (titleText) {
      els.root.setAttribute("aria-labelledby", "media-modal-title");
      els.root.removeAttribute("aria-label");
    } else {
      els.root.removeAttribute("aria-labelledby");
      els.root.setAttribute("aria-label", altText);
    }

    renderItem(galleryItems[galleryIndex] || opts);

    els.root.hidden = false;
    document.body.classList.add("modal-open");

    if (els.closeBtn) {
      els.closeBtn.focus();
    }
  }

  function init() {
    var els = getEls();
    if (!els.root || els.root.dataset.bound === "true") return;
    els.root.dataset.bound = "true";

    if (els.closeBtn) {
      els.closeBtn.addEventListener("click", close);
    }

    els.root.addEventListener("click", function (event) {
      if (event.target === els.root) {
        close();
      }
    });

    if (els.previous) {
      els.previous.addEventListener("click", function () {
        moveGallery(-1);
      });
    }
    if (els.next) {
      els.next.addEventListener("click", function () {
        moveGallery(1);
      });
    }
    if (els.media) {
      els.media.addEventListener(
        "touchstart",
        function (event) {
          var touch = event.changedTouches && event.changedTouches[0];
          touchStart = touch
            ? { x: touch.clientX, y: touch.clientY }
            : null;
        },
        { passive: true }
      );
      els.media.addEventListener(
        "touchend",
        function (event) {
          var touch = event.changedTouches && event.changedTouches[0];
          if (!touch || !touchStart) return;
          var deltaX = touch.clientX - touchStart.x;
          var deltaY = touch.clientY - touchStart.y;
          if (Math.abs(deltaX) > 55 && Math.abs(deltaX) > Math.abs(deltaY)) {
            moveGallery(deltaX < 0 ? 1 : -1);
          }
          touchStart = null;
        },
        { passive: true }
      );
    }

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && els.root && !els.root.hidden) {
        close();
        return;
      }
      if (!els.root || els.root.hidden) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        moveGallery(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        moveGallery(1);
      } else if (event.key === "Tab") {
        var focusable = Array.from(
          els.root.querySelectorAll(
            'button:not([disabled]):not([hidden]), a[href]:not([hidden])'
          )
        );
        if (!focusable.length) return;
        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  window.PortfolioModal = {
    init: init,
    open: open,
    close: close
  };
})();
