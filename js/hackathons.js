/**
 * Hackathons tab hydration from data.js + direct in-browser uploader.
 * Supports multi-photo galleries (full-size lightbox), PPTX/PDF presentation download,
 * project/team metadata, live sidebar count sync, and IndexedDB persistence.
 */
(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";
  var MAX_DECK_BYTES = 12 * 1024 * 1024; // 12 MB cap for browser storage

  var state = {
    config: null,
    customHackathons: [],
    selectedPhotos: [],
    selectedDeck: null,
    lastTrigger: null
  };

  function isSafeUrl(value) {
    var trimmed = String(value || "").trim();
    if (!trimmed) return false;
    if (
      /^data:(image\/(png|jpeg|jpg|webp|gif)|application\/(pdf|vnd\.openxmlformats-officedocument\.presentationml\.presentation|vnd\.ms-powerpoint));base64,/i.test(
        trimmed
      )
    ) {
      return true;
    }
    return !/^\s*javascript:/i.test(trimmed) && !/^\s*data:/i.test(trimmed);
  }

  function normalizeLinkUrl(value) {
    var trimmed = String(value || "").trim();
    if (!trimmed) return "";
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(trimmed)) return "https://" + trimmed;
    return "";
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

  function createEmptyCard(emptyTitle, emptyText) {
    var card = document.createElement("div");
    card.className = "card empty-card fade-up";

    var status = document.createElement("span");
    status.className = "empty-card__status";
    var dot = document.createElement("span");
    dot.className = "empty-card__dot";
    status.appendChild(dot);
    status.appendChild(document.createTextNode("Coming up"));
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

    var cta = document.createElement("button");
    cta.type = "button";
    cta.className = "tabpanel__add-btn empty-card__cta";
    cta.appendChild(
      createSvg([
        { tag: "path", attrs: { d: "M12 5v14" } },
        { tag: "path", attrs: { d: "M5 12h14" } }
      ])
    );
    cta.appendChild(document.createTextNode("Add Hackathon"));
    cta.addEventListener("click", function () {
      openModal(cta);
    });
    card.appendChild(cta);

    return card;
  }

  function collectPhotos(entry) {
    var list = [];
    if (Array.isArray(entry.photos)) {
      entry.photos.forEach(function (p) {
        if (!p) return;
        var src = typeof p === "string" ? p.trim() : String(p.src || "").trim();
        var caption =
          typeof p === "string" ? "" : String(p.caption || "").trim();
        if (src && isSafeUrl(src)) {
          list.push({ src: src, caption: caption });
        }
      });
    }
    if (!list.length && entry.image && isSafeUrl(entry.image)) {
      list.push({
        src: String(entry.image).trim(),
        caption: String(entry.alt || entry.title || "").trim()
      });
    }
    return list;
  }

  function createHackathonCard(entry, isCustom, index) {
    var photos = collectPhotos(entry);
    var hasGallery = photos.length > 0;

    var card = document.createElement("article");
    card.className = hasGallery
      ? "card hackathon-card hackathon-card--rich fade-up"
      : "card hackathon-card fade-up";
    card.style.setProperty("--reveal-delay", index * 60 + "ms");

    var badgeText = String(entry.badge || "").trim();
    var titleText = String(entry.title || "").trim();
    var organiserText = String(entry.organiser || "").trim();
    var projectText = String(entry.project || "").trim();
    var teamText = String(entry.team || "").trim();
    var dateText = String(entry.date || "").trim();
    var descText = String(entry.description || "").trim();
    var deckUrl = String(entry.presentationUrl || "").trim();
    var deckName = String(entry.presentationName || "").trim();
    var deckLabel = String(
      entry.presentationLabel || "Download Presentation (PPTX)"
    ).trim();
    var url = String(entry.url || "").trim();

    /* Gallery column */
    if (hasGallery) {
      var activeIdx = 0;
      var gallery = document.createElement("div");
      gallery.className = "hackathon-card__gallery";

      var heroBtn = document.createElement("button");
      heroBtn.type = "button";
      heroBtn.className = "hackathon-card__hero-btn";
      heroBtn.setAttribute(
        "aria-label",
        "View full-size photo for " + (titleText || "hackathon")
      );

      var heroImg = document.createElement("img");
      heroImg.className = "hackathon-card__img";
      heroImg.src = photos[0].src;
      heroImg.alt = photos[0].caption || titleText || "Hackathon photo";
      heroImg.loading = "lazy";
      heroImg.decoding = "async";
      heroBtn.appendChild(heroImg);

      if (badgeText) {
        var floatBadge = document.createElement("span");
        floatBadge.className =
          "hackathon-card__badge hackathon-card__badge--floating";
        floatBadge.textContent = badgeText;
        heroBtn.appendChild(floatBadge);
      }

      heroBtn.addEventListener("click", function () {
        if (!window.PortfolioModal) return;
        var current = photos[activeIdx] || photos[0];
        window.PortfolioModal.open(
          {
            badge: badgeText,
            title: titleText,
            meta: current.caption || projectText,
            image: current.src,
            alt: current.caption || titleText || "Hackathon photo",
            description: descText,
            actionUrl: /^data:/i.test(current.src) ? "" : current.src,
            actionLabel: "Open full size"
          },
          heroBtn
        );
      });

      gallery.appendChild(heroBtn);

      if (photos.length > 1) {
        var thumbs = document.createElement("div");
        thumbs.className = "hackathon-card__thumbs";
        var thumbBtns = [];

        photos.forEach(function (photo, idx) {
          var tBtn = document.createElement("button");
          tBtn.type = "button";
          tBtn.className =
            idx === 0
              ? "hackathon-card__thumb-btn is-active"
              : "hackathon-card__thumb-btn";
          tBtn.setAttribute(
            "aria-label",
            photo.caption || "Photo " + (idx + 1)
          );

          var tImg = document.createElement("img");
          tImg.className = "hackathon-card__thumb-img";
          tImg.src = photo.src;
          tImg.alt = photo.caption || "Photo " + (idx + 1);
          tImg.loading = "lazy";
          tBtn.appendChild(tImg);

          tBtn.addEventListener("click", function () {
            activeIdx = idx;
            heroImg.src = photo.src;
            heroImg.alt = photo.caption || titleText || "Hackathon photo";
            thumbBtns.forEach(function (b, bIdx) {
              b.classList.toggle("is-active", bIdx === idx);
            });
          });

          thumbBtns.push(tBtn);
          thumbs.appendChild(tBtn);
        });

        gallery.appendChild(thumbs);

        var hint = document.createElement("p");
        hint.className = "hackathon-card__photo-hint";
        hint.textContent =
          photos.length + " photos · click thumbnail to switch, photo to zoom";
        gallery.appendChild(hint);
      }

      card.appendChild(gallery);
    }

    /* Details column */
    var body = document.createElement("div");
    body.className = "hackathon-card__body";

    if ((!hasGallery && badgeText) || isCustom) {
      var topRow = document.createElement("div");
      topRow.className = "hackathon-card__top-row";

      if (!hasGallery && badgeText) {
        var badge = document.createElement("span");
        badge.className = "hackathon-card__badge";
        badge.textContent = badgeText;
        topRow.appendChild(badge);
      }

      if (isCustom) {
        var pill = document.createElement("span");
        pill.className = "cert-card__local-pill";
        pill.textContent = "Saved in browser";
        topRow.appendChild(pill);
      }

      body.appendChild(topRow);
    }

    if (titleText) {
      var title = document.createElement("h3");
      title.className = "hackathon-card__title";
      title.textContent = titleText;
      body.appendChild(title);
    }

    if (organiserText) {
      var org = document.createElement("p");
      org.className = "hackathon-card__organiser";
      org.textContent = organiserText;
      body.appendChild(org);
    }

    if (dateText) {
      var date = document.createElement("p");
      date.className = "hackathon-card__date";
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

    if (projectText || teamText) {
      var metaBox = document.createElement("div");
      metaBox.className = "hackathon-card__meta-box";

      if (projectText) {
        var pLine = document.createElement("p");
        pLine.className = "hackathon-card__meta-line";
        var pLabel = document.createElement("span");
        pLabel.className = "hackathon-card__meta-label";
        pLabel.textContent = "Project: ";
        pLine.appendChild(pLabel);
        pLine.appendChild(document.createTextNode(projectText));
        metaBox.appendChild(pLine);
      }

      if (teamText) {
        var tLine = document.createElement("p");
        tLine.className = "hackathon-card__meta-line";
        var tLabel = document.createElement("span");
        tLabel.className = "hackathon-card__meta-label";
        tLabel.textContent = "Team: ";
        tLine.appendChild(tLabel);
        tLine.appendChild(document.createTextNode(teamText));
        metaBox.appendChild(tLine);
      }

      body.appendChild(metaBox);
    }

    if (descText) {
      var desc = document.createElement("p");
      desc.className = "hackathon-card__description";
      desc.textContent = descText;
      body.appendChild(desc);
    }

    if (Array.isArray(entry.tools) && entry.tools.length) {
      var ul = document.createElement("ul");
      ul.className = "hackathon-card__tools";
      entry.tools.forEach(function (tool) {
        var t = String(tool || "").trim();
        if (!t) return;
        var li = document.createElement("li");
        li.className = "hackathon-card__tool";
        li.textContent = t;
        ul.appendChild(li);
      });
      if (ul.childNodes.length) body.appendChild(ul);
    }

    var hasDeck = isSafeUrl(deckUrl);
    var hasLink = isSafeUrl(url);

    if (hasDeck || hasLink || isCustom) {
      var footer = document.createElement("div");
      footer.className = "hackathon-card__footer";

      if (hasDeck) {
        var deckLink = document.createElement("a");
        deckLink.className = "hackathon-btn hackathon-btn--primary";
        deckLink.href = deckUrl;
        deckLink.setAttribute("download", deckName || "presentation.pptx");
        deckLink.appendChild(
          createSvg([
            {
              tag: "path",
              attrs: { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }
            },
            { tag: "polyline", attrs: { points: "7 10 12 15 17 10" } },
            { tag: "line", attrs: { x1: "12", y1: "15", x2: "12", y2: "3" } }
          ])
        );
        deckLink.appendChild(document.createTextNode(deckLabel));
        footer.appendChild(deckLink);
      }

      if (hasLink) {
        var extLink = document.createElement("a");
        extLink.className = "hackathon-btn hackathon-btn--secondary";
        extLink.href = url;
        extLink.target = "_blank";
        extLink.rel = "noopener noreferrer";
        extLink.appendChild(document.createTextNode("View Details"));
        extLink.appendChild(
          createSvg([
            { tag: "path", attrs: { d: "M7 17 17 7" } },
            { tag: "path", attrs: { d: "M7 7h10v10" } }
          ])
        );
        footer.appendChild(extLink);
      }

      if (isCustom && entry.id) {
        var removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "hackathon-btn hackathon-btn--delete";
        removeBtn.textContent = "Remove";
        removeBtn.addEventListener("click", function () {
          if (!window.PortfolioCertStore) return;
          window.PortfolioCertStore.removeCustomHackathon(entry.id).then(
            reloadAndRender
          );
        });
        footer.appendChild(removeBtn);
      }

      body.appendChild(footer);
    }

    card.appendChild(body);
    return card;
  }

  function render() {
    var hackathons = (state.config && state.config.hackathons) || {};
    var titleEl = document.getElementById("hackathons-title");
    var subEl = document.getElementById("hackathons-subheading");
    var gridEl = document.getElementById("hackathons-grid");

    if (titleEl && hackathons.heading) {
      titleEl.textContent = hackathons.heading;
    }

    if (subEl) {
      var subText = String(hackathons.subheading || "").trim();
      subEl.textContent = subText;
      subEl.hidden = !subText;
    }

    if (!gridEl) return;

    var baseItems = Array.isArray(hackathons.items) ? hackathons.items : [];
    var combined = baseItems
      .map(function (item) {
        return { data: item, isCustom: false };
      })
      .concat(
        state.customHackathons.map(function (item) {
          return { data: item, isCustom: true };
        })
      );

    gridEl.textContent = "";

    if (
      window.PortfolioTabs &&
      typeof window.PortfolioTabs.updateCount === "function"
    ) {
      window.PortfolioTabs.updateCount("hackathons", combined.length);
    }

    if (!combined.length) {
      gridEl.classList.add("hackathons__grid--empty");
      gridEl.appendChild(
        createEmptyCard(hackathons.emptyTitle, hackathons.emptyText)
      );
    } else {
      gridEl.classList.remove("hackathons__grid--empty");
      combined.forEach(function (entry, idx) {
        gridEl.appendChild(createHackathonCard(entry.data, entry.isCustom, idx));
      });
    }

    if (
      window.PortfolioScrollReveal &&
      typeof window.PortfolioScrollReveal.refresh === "function"
    ) {
      window.PortfolioScrollReveal.refresh();
    }
  }

  function reloadAndRender() {
    if (!window.PortfolioCertStore) {
      render();
      return Promise.resolve();
    }
    return window.PortfolioCertStore.getCustomHackathons().then(function (
      items
    ) {
      state.customHackathons = items || [];
      render();
    });
  }

  /* Add Hackathon modal */
  function getModalEls() {
    return {
      modal: document.getElementById("hackathon-upload-modal"),
      closeBtn: document.getElementById("hackathon-upload-close"),
      cancelBtn: document.getElementById("hackathon-upload-cancel"),
      form: document.getElementById("hackathon-upload-form"),
      dropzone: document.getElementById("hackathon-upload-dropzone"),
      photosInput: document.getElementById("hackathon-upload-photos"),
      thumbs: document.getElementById("hackathon-upload-thumbs"),
      deckInput: document.getElementById("hackathon-upload-deck"),
      deckName: document.getElementById("hackathon-upload-deck-name"),
      title: document.getElementById("hackathon-upload-title"),
      badge: document.getElementById("hackathon-upload-badge"),
      organiser: document.getElementById("hackathon-upload-organiser"),
      date: document.getElementById("hackathon-upload-date"),
      project: document.getElementById("hackathon-upload-project"),
      team: document.getElementById("hackathon-upload-team"),
      tools: document.getElementById("hackathon-upload-tools"),
      url: document.getElementById("hackathon-upload-url"),
      description: document.getElementById("hackathon-upload-description"),
      error: document.getElementById("hackathon-upload-error")
    };
  }

  function setError(message) {
    var els = getModalEls();
    if (!els.error) return;
    els.error.textContent = message || "";
    els.error.hidden = !message;
  }

  function renderSelectedThumbs() {
    var els = getModalEls();
    if (!els.thumbs) return;
    els.thumbs.textContent = "";

    if (!state.selectedPhotos.length) {
      els.thumbs.hidden = true;
      return;
    }

    els.thumbs.hidden = false;
    state.selectedPhotos.forEach(function (photo, idx) {
      var wrap = document.createElement("div");
      wrap.className = "upload-thumb";

      var img = document.createElement("img");
      img.src = photo.src;
      img.alt = photo.caption || "Selected photo " + (idx + 1);
      wrap.appendChild(img);

      var rm = document.createElement("button");
      rm.type = "button";
      rm.className = "upload-thumb__remove";
      rm.setAttribute("aria-label", "Remove photo " + (idx + 1));
      rm.textContent = "×";
      rm.addEventListener("click", function () {
        state.selectedPhotos.splice(idx, 1);
        renderSelectedThumbs();
      });
      wrap.appendChild(rm);

      els.thumbs.appendChild(wrap);
    });
  }

  function resetForm() {
    var els = getModalEls();
    if (els.form) els.form.reset();
    state.selectedPhotos = [];
    state.selectedDeck = null;
    renderSelectedThumbs();
    if (els.deckName) els.deckName.textContent = "";
    setError("");
  }

  function closeModal() {
    var els = getModalEls();
    if (!els.modal || els.modal.hidden) return;
    els.modal.hidden = true;
    document.body.classList.remove("modal-open");
    if (state.lastTrigger && typeof state.lastTrigger.focus === "function") {
      state.lastTrigger.focus();
    }
    state.lastTrigger = null;
  }

  function openModal(triggerEl) {
    var els = getModalEls();
    if (!els.modal) return;
    resetForm();
    state.lastTrigger = triggerEl || null;
    els.modal.hidden = false;
    document.body.classList.add("modal-open");
    if (els.title) els.title.focus();
  }

  function handlePhotoFiles(fileList) {
    if (!fileList || !fileList.length || !window.PortfolioCertStore) return;
    setError("");
    var files = Array.prototype.slice.call(fileList);

    Promise.all(
      files.map(function (file) {
        return window.PortfolioCertStore.compressImage(file, 1400, 0.84).then(
          function (dataUrl) {
            return {
              src: dataUrl,
              caption: file.name.replace(/\.[^.]+$/, "")
            };
          }
        );
      })
    )
      .then(function (results) {
        state.selectedPhotos = state.selectedPhotos.concat(results);
        renderSelectedThumbs();
      })
      .catch(function (err) {
        setError((err && err.message) || "Could not read selected image(s).");
      });
  }

  function handleDeckFile(file) {
    if (!file || !window.PortfolioCertStore) return;
    setError("");
    var els = getModalEls();

    window.PortfolioCertStore.readFileAsDataUrl(file, MAX_DECK_BYTES)
      .then(function (result) {
        state.selectedDeck = result;
        if (els.deckName) els.deckName.textContent = result.name;
      })
      .catch(function (err) {
        state.selectedDeck = null;
        if (els.deckName) els.deckName.textContent = "";
        setError((err && err.message) || "Could not load presentation file.");
      });
  }

  function bindUploadControls() {
    var addBtn = document.getElementById("add-hackathon-btn");
    var els = getModalEls();

    if (addBtn) {
      addBtn.addEventListener("click", function () {
        openModal(addBtn);
      });
    }

    if (!els.modal || els.modal.dataset.bound === "true") return;
    els.modal.dataset.bound = "true";

    if (els.closeBtn) els.closeBtn.addEventListener("click", closeModal);
    if (els.cancelBtn) els.cancelBtn.addEventListener("click", closeModal);

    els.modal.addEventListener("click", function (event) {
      if (event.target === els.modal) closeModal();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && els.modal && !els.modal.hidden) {
        closeModal();
      }
    });

    if (els.photosInput) {
      els.photosInput.addEventListener("change", function () {
        handlePhotoFiles(els.photosInput.files);
        els.photosInput.value = "";
      });
    }

    if (els.deckInput) {
      els.deckInput.addEventListener("change", function () {
        var file = els.deckInput.files && els.deckInput.files[0];
        if (file) handleDeckFile(file);
      });
    }

    if (els.dropzone) {
      ["dragenter", "dragover"].forEach(function (evName) {
        els.dropzone.addEventListener(evName, function (event) {
          event.preventDefault();
          els.dropzone.classList.add("is-dragover");
        });
      });
      ["dragleave", "drop"].forEach(function (evName) {
        els.dropzone.addEventListener(evName, function (event) {
          event.preventDefault();
          els.dropzone.classList.remove("is-dragover");
        });
      });
      els.dropzone.addEventListener("drop", function (event) {
        var files = event.dataTransfer && event.dataTransfer.files;
        if (files && files.length) handlePhotoFiles(files);
      });
    }

    if (els.form) {
      els.form.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!window.PortfolioCertStore) {
          setError("Browser storage is unavailable.");
          return;
        }

        var titleText = els.title ? els.title.value.trim() : "";
        if (!titleText) {
          setError("Please enter a hackathon name.");
          return;
        }

        var toolsList = (els.tools ? els.tools.value : "")
          .split(",")
          .map(function (t) {
            return t.trim();
          })
          .filter(Boolean);

        var deckIsPdf =
          state.selectedDeck && /\.pdf$/i.test(state.selectedDeck.name || "");

        var entry = {
          id: "hack-" + Date.now(),
          badge: els.badge ? els.badge.value.trim() : "Participant",
          title: titleText,
          organiser: els.organiser ? els.organiser.value.trim() : "",
          date: els.date ? els.date.value.trim() : "",
          project: els.project ? els.project.value.trim() : "",
          team: els.team ? els.team.value.trim() : "",
          description: els.description ? els.description.value.trim() : "",
          tools: toolsList,
          photos: state.selectedPhotos.slice(),
          presentationUrl: state.selectedDeck ? state.selectedDeck.dataUrl : "",
          presentationName: state.selectedDeck ? state.selectedDeck.name : "",
          presentationLabel: deckIsPdf
            ? "Download Presentation (PDF)"
            : "Download Presentation (PPTX)",
          url: normalizeLinkUrl(els.url ? els.url.value : "")
        };

        window.PortfolioCertStore.addCustomHackathon(entry)
          .then(function () {
            closeModal();
            return reloadAndRender();
          })
          .then(function () {
            if (window.PortfolioTabs) {
              window.PortfolioTabs.activate("hackathons", { scrollTab: true });
            }
          })
          .catch(function () {
            setError(
              "Could not save hackathon in browser storage. Try fewer or smaller files."
            );
          });
      });
    }
  }

  function init(config) {
    state.config = config || {};
    bindUploadControls();
    render();
    reloadAndRender();
  }

  window.PortfolioHackathons = { init: init };
})();
