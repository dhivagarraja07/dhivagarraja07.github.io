/**
 * Certificates & Extracurricular hydration from data.js + direct in-browser
 * certificate image uploads persisted in IndexedDB.
 * Renders preview thumbnails (full-size lightbox on click), hides empty fields,
 * and allows adding/attaching/removing certificate photos directly in the web UI.
 */
(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";
  var state = {
    config: null,
    customItems: [],
    cardPhotos: {},
    selectedImageData: "",
    activeTargetCardId: "",
    lastTrigger: null
  };

  function isSafeUrl(value) {
    var trimmed = String(value || "").trim();
    if (!trimmed) return false;
    if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(trimmed)) {
      return true;
    }
    return !/^\s*javascript:/i.test(trimmed) && !/^\s*data:/i.test(trimmed);
  }

  function createSvg(elements) {
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.8");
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

  function triggerQuickPhotoPicker(cardId) {
    var input = document.getElementById("quick-photo-input");
    if (!input || !window.PortfolioCertStore) return;
    state.activeTargetCardId = cardId;
    input.value = "";
    input.click();
  }

  function createCertificateCard(cert, options) {
    var opts = options || {};
    var card = document.createElement("article");
    card.className = "card cert-card fade-up";

    var cardId = String(cert.id || "").trim();
    var titleText = String(cert.title || "").trim();
    var descText = String(cert.description || "").trim();
    var issuerText = String(cert.issuer || "").trim();
    var dateText = String(cert.date || "").trim();
    var categoryText = String(cert.category || "").trim();
    card.dataset.category = categoryText;
    var localPhoto = cardId ? state.cardPhotos[cardId] || "" : "";
    var imageUrl = localPhoto || String(cert.image || "").trim();
    var fileUrl = String(cert.fileUrl || "").trim();
    var fileLabel = String(cert.fileLabel || "View Certificate").trim();
    var altText = String(cert.alt || titleText || "Certificate preview").trim();
    var skillsList = Array.isArray(cert.skills)
      ? cert.skills
          .map(function (s) {
            return String(s || "").trim();
          })
          .filter(Boolean)
      : [];

    var hasImage = isSafeUrl(imageUrl);
    var hasFile = isSafeUrl(fileUrl);
    var isCustom = Boolean(opts.isCustom);

    var body = document.createElement("div");
    body.className = "cert-card__body";

    function openPreview(trigger) {
      if (!window.PortfolioModal || !hasImage) return;
      var metaParts = [];
      if (issuerText) metaParts.push("Issued by: " + issuerText);
      if (dateText) metaParts.push("Issued on: " + dateText);

      var actionUrl = hasFile
        ? fileUrl
        : /^data:/i.test(imageUrl)
        ? ""
        : imageUrl;

      window.PortfolioModal.open(
        {
          title: titleText,
          meta: metaParts.join(" · "),
          image: imageUrl,
          alt: altText,
          description: descText,
          actionUrl: actionUrl,
          actionLabel: hasFile ? fileLabel : "Open full size",
          gallery: opts.gallery,
          galleryIndex: opts.galleryIndex
        },
        trigger
      );
    }

    function appendUploadPlaceholder() {
      var placeholder = document.createElement("button");
      placeholder.type = "button";
      placeholder.className = "cert-card__photo-placeholder";
      placeholder.appendChild(
        createSvg([
          {
            tag: "path",
            attrs: { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }
          },
          { tag: "polyline", attrs: { points: "17 8 12 3 7 8" } },
          { tag: "line", attrs: { x1: "12", y1: "3", x2: "12", y2: "15" } }
        ])
      );
      var label = document.createElement("span");
      label.textContent = "Add Certificate Photo";
      placeholder.appendChild(label);
      placeholder.addEventListener("click", function () {
        if (cardId) {
          triggerQuickPhotoPicker(cardId);
        } else {
          openUploadModal(opts.section || "certificates", placeholder);
        }
      });
      card.insertBefore(placeholder, card.firstChild);
    }

    if (hasImage) {
      var previewBtn = document.createElement("button");
      previewBtn.type = "button";
      previewBtn.className = "cert-card__preview-btn";
      previewBtn.setAttribute(
        "aria-label",
        titleText
          ? "Preview certificate: " + titleText
          : "Preview certificate full size"
      );

      var img = document.createElement("img");
      img.className = "cert-card__preview-img";
      img.src = imageUrl;
      img.alt = altText;
      img.loading = "lazy";
      img.decoding = "async";
      img.addEventListener(
        "error",
        function () {
          previewBtn.remove();
          appendUploadPlaceholder();
        },
        { once: true }
      );

      previewBtn.appendChild(img);
      previewBtn.addEventListener("click", function () {
        openPreview(previewBtn);
      });
      card.appendChild(previewBtn);

      card.addEventListener("click", function (event) {
        if (event.target.closest("a, button")) return;
        openPreview(card);
      });
    } else {
      appendUploadPlaceholder();
    }

    if (isCustom || localPhoto) {
      var pill = document.createElement("span");
      pill.className = "cert-card__local-pill";
      pill.textContent = "Saved in browser";
      body.appendChild(pill);
    }

    if (titleText) {
      var title = document.createElement("h3");
      title.className = "cert-card__title";
      title.textContent = titleText;
      body.appendChild(title);
    }

    if (descText) {
      var desc = document.createElement("p");
      desc.className = "cert-card__description";
      desc.textContent = descText;
      body.appendChild(desc);
    }

    if (issuerText) {
      var issuer = document.createElement("p");
      issuer.className = "cert-card__issuer";
      var labelSpan = document.createElement("span");
      labelSpan.className = "cert-card__issuer-label";
      labelSpan.textContent = "Issued by: ";
      issuer.appendChild(labelSpan);
      issuer.appendChild(document.createTextNode(issuerText));
      body.appendChild(issuer);
    }

    if (skillsList.length) {
      var ul = document.createElement("ul");
      ul.className = "cert-card__skills";
      ul.setAttribute("aria-label", "Skills covered");
      skillsList.forEach(function (skill) {
        var li = document.createElement("li");
        li.className = "cert-card__skill";
        li.textContent = skill;
        ul.appendChild(li);
      });
      body.appendChild(ul);
    }

    if (dateText) {
      var datePill = document.createElement("span");
      datePill.className = "cert-card__date";
      datePill.appendChild(
        createSvg([
          {
            tag: "rect",
            attrs: { x: "3", y: "4", width: "18", height: "18", rx: "2" }
          },
          { tag: "path", attrs: { d: "M16 2v4M8 2v4M3 10h18" } }
        ])
      );
      datePill.appendChild(document.createTextNode("Issued on: " + dateText));
      body.appendChild(datePill);
    }

    if (hasFile || hasImage || isCustom || localPhoto) {
      var footer = document.createElement("div");
      footer.className = "cert-card__footer";

      if (isCustom || localPhoto) {
        var removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className =
          "cert-card__secondary-btn cert-card__delete-btn";
        removeBtn.textContent = isCustom ? "Remove" : "Remove Photo";
        removeBtn.addEventListener("click", function () {
          if (!window.PortfolioCertStore) return;
          var promise = isCustom
            ? window.PortfolioCertStore.removeCustomItem(cardId)
            : window.PortfolioCertStore.removeCardPhoto(cardId);
          promise.then(reloadAndRender);
        });
        footer.appendChild(removeBtn);
      }

      if (hasFile) {
        var link = document.createElement("a");
        link.className = "cert-card__btn";
        link.href = fileUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = fileLabel;
        footer.appendChild(link);
      } else if (hasImage) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cert-card__btn";
        btn.textContent = fileLabel;
        btn.addEventListener("click", function () {
          openPreview(btn);
        });
        footer.appendChild(btn);
      }

      body.appendChild(footer);
    }

    card.appendChild(body);
    return card;
  }

  function renderSectionGrid(gridId, titleId, sectionConfig, sectionKey) {
    var titleEl = document.getElementById(titleId);
    var gridEl = document.getElementById(gridId);
    if (!gridEl || !sectionConfig) return;

    if (titleEl && sectionConfig.heading) {
      titleEl.textContent = sectionConfig.heading;
    }

    var baseItems = Array.isArray(sectionConfig.items)
      ? sectionConfig.items
      : [];
    var extraItems = state.customItems.filter(function (item) {
      return (item.section || "certificates") === sectionKey;
    });

    var combined = baseItems
      .map(function (item) {
        return { data: item, isCustom: false };
      })
      .concat(
        extraItems.map(function (item) {
          return { data: item, isCustom: true };
        })
      )
      .filter(function (entry) {
        var d = entry.data || {};
        return Boolean(
          String(d.title || "").trim() ||
            String(d.image || "").trim() ||
            (d.id && state.cardPhotos[d.id])
        );
      });

    gridEl.textContent = "";

    if (
      window.PortfolioTabs &&
      typeof window.PortfolioTabs.updateCount === "function"
    ) {
      window.PortfolioTabs.updateCount(sectionKey, combined.length);
    }

    if (!combined.length) {
      gridEl.classList.add("certifications__grid--empty");
      gridEl.appendChild(
        createEmptyCard(sectionConfig.emptyTitle, sectionConfig.emptyText)
      );
      return;
    }

    gridEl.classList.remove("certifications__grid--empty");
    var gallery = combined
      .map(function (entry) {
        var item = entry.data || {};
        var image = state.cardPhotos[item.id] || String(item.image || "").trim();
        if (!isSafeUrl(image)) return null;
        var meta = [];
        if (item.issuer) meta.push("Issued by: " + item.issuer);
        if (item.date) meta.push("Issued on: " + item.date);
        return {
          id: String(item.id || ""),
          title: String(item.title || "").trim(),
          meta: meta.join(" · "),
          image: image,
          alt: String(item.alt || item.title || "Certificate preview").trim(),
          description: String(item.description || "").trim(),
          actionUrl: isSafeUrl(item.fileUrl) ? String(item.fileUrl).trim() : "",
          actionLabel: String(item.fileLabel || "View Certificate").trim()
        };
      })
      .filter(Boolean);

    combined.forEach(function (entry, idx) {
      var entryId = String(entry.data.id || "");
      var entryImage =
        state.cardPhotos[entryId] || String(entry.data.image || "").trim();
      var card = createCertificateCard(entry.data, {
        isCustom: entry.isCustom,
        section: sectionKey,
        gallery: gallery,
        galleryIndex: gallery.findIndex(function (item) {
          return (
            (entryId && item.id === entryId) || item.image === entryImage
          );
        })
      });
      card.style.setProperty("--reveal-delay", idx * 70 + "ms");
      gridEl.appendChild(card);
    });
  }

  function renderAll() {
    if (!state.config) return;
    renderSectionGrid(
      "certifications-grid",
      "certificates-title",
      state.config.certifications,
      "certificates"
    );
    renderSectionGrid(
      "extracurricular-grid",
      "extracurricular-title",
      state.config.extracurricular,
      "extracurricular"
    );

    if (
      window.PortfolioScrollReveal &&
      typeof window.PortfolioScrollReveal.refresh === "function"
    ) {
      window.PortfolioScrollReveal.refresh();
    }
    if (window.PortfolioFilters) window.PortfolioFilters.refresh();
  }

  function reloadAndRender() {
    if (!window.PortfolioCertStore) {
      renderAll();
      return Promise.resolve();
    }

    return Promise.all([
      window.PortfolioCertStore.getCustomItems(),
      window.PortfolioCertStore.getCardPhotos()
    ]).then(function (results) {
      state.customItems = results[0] || [];
      state.cardPhotos = results[1] || {};
      renderAll();
    });
  }

  /* Upload modal logic */
  function getUploadEls() {
    return {
      modal: document.getElementById("cert-upload-modal"),
      closeBtn: document.getElementById("cert-upload-close"),
      cancelBtn: document.getElementById("cert-upload-cancel"),
      form: document.getElementById("cert-upload-form"),
      dropzone: document.getElementById("cert-upload-dropzone"),
      fileInput: document.getElementById("cert-upload-file"),
      previewWrap: document.getElementById("cert-upload-preview"),
      previewImg: document.getElementById("cert-upload-preview-img"),
      section: document.getElementById("cert-upload-section"),
      title: document.getElementById("cert-upload-title-input"),
      issuer: document.getElementById("cert-upload-issuer"),
      date: document.getElementById("cert-upload-date"),
      category: document.getElementById("cert-upload-category"),
      skills: document.getElementById("cert-upload-skills"),
      description: document.getElementById("cert-upload-description"),
      error: document.getElementById("cert-upload-error")
    };
  }

  function setUploadError(message) {
    var els = getUploadEls();
    if (!els.error) return;
    els.error.textContent = message || "";
    els.error.hidden = !message;
  }

  function resetUploadForm() {
    var els = getUploadEls();
    if (els.form) els.form.reset();
    state.selectedImageData = "";
    if (els.previewImg) els.previewImg.removeAttribute("src");
    if (els.previewWrap) els.previewWrap.hidden = true;
    setUploadError("");
  }

  function closeUploadModal() {
    var els = getUploadEls();
    if (!els.modal || els.modal.hidden) return;
    els.modal.hidden = true;
    document.body.classList.remove("modal-open");
    if (state.lastTrigger && typeof state.lastTrigger.focus === "function") {
      state.lastTrigger.focus();
    }
    state.lastTrigger = null;
  }

  function openUploadModal(defaultSection, triggerEl) {
    var els = getUploadEls();
    if (!els.modal) return;

    resetUploadForm();
    if (els.section && defaultSection) {
      els.section.value = defaultSection;
    }
    state.lastTrigger = triggerEl || null;
    els.modal.hidden = false;
    document.body.classList.add("modal-open");

    if (els.title) els.title.focus();
  }

  function handleSelectedFile(file) {
    if (!file || !window.PortfolioCertStore) return;
    setUploadError("");

    window.PortfolioCertStore.compressImage(file, 1600, 0.86)
      .then(function (dataUrl) {
        state.selectedImageData = dataUrl;
        var els = getUploadEls();
        if (els.previewImg) els.previewImg.src = dataUrl;
        if (els.previewWrap) els.previewWrap.hidden = false;
      })
      .catch(function (err) {
        setUploadError(
          (err && err.message) || "Could not load that image file."
        );
      });
  }

  function bindUploadControls() {
    var addCertBtn = document.getElementById("add-certificate-btn");
    var addExtraBtn = document.getElementById("add-extracurricular-btn");
    var quickInput = document.getElementById("quick-photo-input");
    var els = getUploadEls();

    if (addCertBtn) {
      addCertBtn.addEventListener("click", function () {
        openUploadModal("certificates", addCertBtn);
      });
    }

    if (addExtraBtn) {
      addExtraBtn.addEventListener("click", function () {
        openUploadModal("extracurricular", addExtraBtn);
      });
    }

    if (quickInput) {
      quickInput.addEventListener("change", function () {
        var file = quickInput.files && quickInput.files[0];
        var targetId = state.activeTargetCardId;
        state.activeTargetCardId = "";
        if (!file || !targetId || !window.PortfolioCertStore) return;

        window.PortfolioCertStore.compressImage(file, 1600, 0.86)
          .then(function (dataUrl) {
            return window.PortfolioCertStore.setCardPhoto(targetId, dataUrl);
          })
          .then(reloadAndRender)
          .catch(function () {});
      });
    }

    if (!els.modal || els.modal.dataset.bound === "true") return;
    els.modal.dataset.bound = "true";

    if (els.closeBtn) {
      els.closeBtn.addEventListener("click", closeUploadModal);
    }
    if (els.cancelBtn) {
      els.cancelBtn.addEventListener("click", closeUploadModal);
    }

    els.modal.addEventListener("click", function (event) {
      if (event.target === els.modal) closeUploadModal();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && els.modal && !els.modal.hidden) {
        closeUploadModal();
      }
    });

    if (els.fileInput) {
      els.fileInput.addEventListener("change", function () {
        var file = els.fileInput.files && els.fileInput.files[0];
        if (file) handleSelectedFile(file);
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
        var file =
          event.dataTransfer &&
          event.dataTransfer.files &&
          event.dataTransfer.files[0];
        if (file) handleSelectedFile(file);
      });
    }

    if (els.form) {
      els.form.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!window.PortfolioCertStore) {
          setUploadError("Browser storage is unavailable.");
          return;
        }

        var titleText = els.title ? els.title.value.trim() : "";
        if (!state.selectedImageData && !titleText) {
          setUploadError("Please choose a certificate image or enter a title.");
          return;
        }

        var skillsRaw = els.skills ? els.skills.value : "";
        var skillsList = skillsRaw
          .split(",")
          .map(function (s) {
            return s.trim();
          })
          .filter(Boolean);

        var targetSection = els.section ? els.section.value : "certificates";
        var newItem = {
          id: "local-" + Date.now(),
          section: targetSection,
          title: titleText,
          issuer: els.issuer ? els.issuer.value.trim() : "",
          date: els.date ? els.date.value.trim() : "",
          category: els.category ? els.category.value.trim() : "",
          description: els.description ? els.description.value.trim() : "",
          skills: skillsList,
          image: state.selectedImageData,
          alt: titleText || "Uploaded certificate",
          fileUrl: "",
          fileLabel: "View Certificate"
        };

        window.PortfolioCertStore.addCustomItem(newItem)
          .then(function () {
            closeUploadModal();
            return reloadAndRender();
          })
          .then(function () {
            if (window.PortfolioTabs) {
              window.PortfolioTabs.activate(targetSection, {
                scrollTab: true
              });
            }
          })
          .catch(function () {
            setUploadError(
              "Could not save in browser storage. Try a smaller image."
            );
          });
      });
    }
  }

  function init(config) {
    state.config = config || {};
    bindUploadControls();
    renderAll();
    reloadAndRender();
  }

  window.PortfolioCertifications = { init: init };
})();
