/**
 * Projects tab hydration from data.js + direct in-browser project uploader
 * (photo, name, description, tools, GitHub URL, live URL) persisted in IndexedDB.
 */
(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";
  var state = {
    config: null,
    customProjects: [],
    selectedImageData: "",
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

  function shareProject(project, labelEl) {
    var shareUrl = String(
      project.liveUrl || project.githubUrl || window.location.href
    ).trim();
    var shareTitle = String(project.name || document.title).trim();

    if (navigator.share && typeof navigator.share === "function") {
      navigator
        .share({
          title: shareTitle,
          text: String(project.description || "").trim() || shareTitle,
          url: shareUrl
        })
        .catch(function () {});
      return;
    }

    function markCopied() {
      if (!labelEl) return;
      var original = labelEl.textContent;
      labelEl.textContent = "Copied!";
      window.setTimeout(function () {
        labelEl.textContent = original;
      }, 1800);
    }

    if (
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === "function"
    ) {
      navigator.clipboard
        .writeText(shareUrl)
        .then(markCopied)
        .catch(function () {});
      return;
    }

    var temp = document.createElement("input");
    temp.value = shareUrl;
    document.body.appendChild(temp);
    temp.select();
    try {
      document.execCommand("copy");
      markCopied();
    } catch (_error) {}
    document.body.removeChild(temp);
  }

  function createEmptyCard(emptyTitle, emptyText) {
    var card = document.createElement("div");
    card.className = "card empty-card fade-up";

    var status = document.createElement("span");
    status.className = "empty-card__status";
    var dot = document.createElement("span");
    dot.className = "empty-card__dot";
    status.appendChild(dot);
    status.appendChild(document.createTextNode("Building next"));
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
    cta.appendChild(document.createTextNode("Add Project"));
    cta.addEventListener("click", function () {
      openModal(cta);
    });
    card.appendChild(cta);

    return card;
  }

  function createProjectCard(project, isCustom, index) {
    var card = document.createElement("article");
    card.className = "card project-card fade-up";
    card.style.setProperty("--reveal-delay", index * 60 + "ms");
    card.dataset.category = String(project.category || "").trim();

    var imageUrl = String(project.image || "").trim();
    var hasImage = isSafeUrl(imageUrl);
    var nameText = String(project.name || "").trim();
    var descText = String(project.description || "").trim();

    if (hasImage) {
      var mediaBtn = document.createElement("button");
      mediaBtn.type = "button";
      mediaBtn.className =
        project.imageFit === "contain"
          ? "project-card__media"
          : "project-card__media project-card__media--cover";
      mediaBtn.setAttribute(
        "aria-label",
        nameText ? "Preview project: " + nameText : "Preview project image"
      );

      var img = document.createElement("img");
      img.className = "project-card__img";
      img.src = imageUrl;
      img.alt = String(project.alt || nameText || "Project preview").trim();
      img.loading = "lazy";
      img.decoding = "async";
      img.addEventListener(
        "error",
        function () {
          mediaBtn.remove();
        },
        { once: true }
      );

      mediaBtn.appendChild(img);
      mediaBtn.addEventListener("click", function () {
        if (!window.PortfolioModal) return;
        window.PortfolioModal.open(
          {
            title: nameText,
            image: imageUrl,
            alt: String(project.alt || nameText || "Project preview").trim(),
            description: descText,
            actionUrl: isSafeUrl(project.liveUrl)
              ? project.liveUrl
              : isSafeUrl(project.githubUrl)
              ? project.githubUrl
              : "",
            actionLabel: isSafeUrl(project.liveUrl) ? "Open Live" : "Open GitHub"
          },
          mediaBtn
        );
      });
      card.appendChild(mediaBtn);
    }

    var body = document.createElement("div");
    body.className = "project-card__body";

    if (isCustom) {
      var pill = document.createElement("span");
      pill.className = "cert-card__local-pill";
      pill.textContent = "Saved in browser";
      body.appendChild(pill);
    }

    if (nameText) {
      var name = document.createElement("h3");
      name.className = "project-card__name";
      name.textContent = nameText;
      body.appendChild(name);
    }

    if (descText) {
      var desc = document.createElement("p");
      desc.className = "project-card__description";
      desc.textContent = descText;
      body.appendChild(desc);
    }

    var toolsList = Array.isArray(project.tools)
      ? project.tools
          .map(function (t) {
            return String(t || "").trim();
          })
          .filter(Boolean)
      : [];

    if (toolsList.length) {
      var ul = document.createElement("ul");
      ul.className = "project-card__tools-list";
      ul.setAttribute("aria-label", "Tools used");
      toolsList.forEach(function (tool) {
        var li = document.createElement("li");
        li.className = "project-card__tool";
        li.textContent = tool;
        ul.appendChild(li);
      });
      body.appendChild(ul);
    }

    var actions = document.createElement("div");
    actions.className = "project-card__actions";

    var githubUrl = String(project.githubUrl || "").trim();
    if (isSafeUrl(githubUrl)) {
      var ghLink = document.createElement("a");
      ghLink.className = "project-btn project-btn--github";
      ghLink.href = githubUrl;
      ghLink.target = "_blank";
      ghLink.rel = "noopener noreferrer";
      ghLink.appendChild(
        createSvg([
          {
            tag: "path",
            attrs: {
              d: "M9 19c-4.5 1.4-4.5-2.5-6-3m12 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 19 4.77 5.07 5.07 0 0 0 18.91 1S17.73.65 15 2.48a13.38 13.38 0 0 0-6 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"
            }
          }
        ])
      );
      ghLink.appendChild(document.createTextNode("GitHub"));
      actions.appendChild(ghLink);
    }

    var liveUrl = String(project.liveUrl || "").trim();
    if (isSafeUrl(liveUrl)) {
      var liveLink = document.createElement("a");
      liveLink.className = "project-btn project-btn--live";
      liveLink.href = liveUrl;
      liveLink.target = "_blank";
      liveLink.rel = "noopener noreferrer";
      liveLink.appendChild(document.createTextNode("Live"));
      liveLink.appendChild(
        createSvg([
          { tag: "path", attrs: { d: "M7 17 17 7" } },
          { tag: "path", attrs: { d: "M7 7h10v10" } }
        ])
      );
      actions.appendChild(liveLink);
    }

    var shareBtn = document.createElement("button");
    shareBtn.type = "button";
    shareBtn.className = "project-btn project-btn--share";
    shareBtn.appendChild(
      createSvg([
        { tag: "circle", attrs: { cx: "18", cy: "5", r: "3" } },
        { tag: "circle", attrs: { cx: "6", cy: "12", r: "3" } },
        { tag: "circle", attrs: { cx: "18", cy: "19", r: "3" } },
        {
          tag: "path",
          attrs: { d: "m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98" }
        }
      ])
    );
    var shareLabel = document.createElement("span");
    shareLabel.textContent = "Share";
    shareBtn.appendChild(shareLabel);
    shareBtn.addEventListener("click", function () {
      shareProject(project, shareLabel);
    });
    actions.appendChild(shareBtn);

    if (isCustom && project.id) {
      var removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "project-btn project-btn--delete";
      removeBtn.textContent = "Remove";
      removeBtn.addEventListener("click", function () {
        if (!window.PortfolioCertStore) return;
        window.PortfolioCertStore.removeCustomProject(project.id).then(
          reloadAndRender
        );
      });
      actions.appendChild(removeBtn);
    }

    body.appendChild(actions);
    card.appendChild(body);
    return card;
  }

  function render() {
    var projects = (state.config && state.config.projects) || {};
    var titleEl = document.getElementById("projects-title");
    var gridEl = document.getElementById("projects-grid");

    if (titleEl && projects.heading) {
      titleEl.textContent = projects.heading;
    }

    if (!gridEl) return;

    var baseItems = Array.isArray(projects.items) ? projects.items : [];
    var combined = baseItems
      .map(function (item) {
        return { data: item, isCustom: false };
      })
      .concat(
        state.customProjects.map(function (item) {
          return { data: item, isCustom: true };
        })
      );

    gridEl.textContent = "";

    if (window.PortfolioTabs && typeof window.PortfolioTabs.updateCount === "function") {
      window.PortfolioTabs.updateCount("projects", combined.length);
    }

    if (!combined.length) {
      gridEl.classList.add("projects__grid--empty");
      gridEl.appendChild(
        createEmptyCard(projects.emptyTitle, projects.emptyText)
      );
    } else {
      gridEl.classList.remove("projects__grid--empty");
      combined.forEach(function (entry, idx) {
        gridEl.appendChild(createProjectCard(entry.data, entry.isCustom, idx));
      });
    }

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
      render();
      return Promise.resolve();
    }
    return window.PortfolioCertStore.getCustomProjects().then(function (items) {
      state.customProjects = items || [];
      render();
    });
  }

  /* Add Project modal */
  function getModalEls() {
    return {
      modal: document.getElementById("project-upload-modal"),
      closeBtn: document.getElementById("project-upload-close"),
      cancelBtn: document.getElementById("project-upload-cancel"),
      form: document.getElementById("project-upload-form"),
      dropzone: document.getElementById("project-upload-dropzone"),
      fileInput: document.getElementById("project-upload-file"),
      previewWrap: document.getElementById("project-upload-preview"),
      previewImg: document.getElementById("project-upload-preview-img"),
      name: document.getElementById("project-upload-name"),
      tools: document.getElementById("project-upload-tools"),
      category: document.getElementById("project-upload-category"),
      github: document.getElementById("project-upload-github"),
      live: document.getElementById("project-upload-live"),
      description: document.getElementById("project-upload-description"),
      error: document.getElementById("project-upload-error")
    };
  }

  function setError(message) {
    var els = getModalEls();
    if (!els.error) return;
    els.error.textContent = message || "";
    els.error.hidden = !message;
  }

  function resetForm() {
    var els = getModalEls();
    if (els.form) els.form.reset();
    state.selectedImageData = "";
    if (els.previewImg) els.previewImg.removeAttribute("src");
    if (els.previewWrap) els.previewWrap.hidden = true;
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
    if (els.name) els.name.focus();
  }

  function handleSelectedFile(file) {
    if (!file || !window.PortfolioCertStore) return;
    setError("");
    window.PortfolioCertStore.compressImage(file, 1400, 0.85)
      .then(function (dataUrl) {
        state.selectedImageData = dataUrl;
        var els = getModalEls();
        if (els.previewImg) els.previewImg.src = dataUrl;
        if (els.previewWrap) els.previewWrap.hidden = false;
      })
      .catch(function (err) {
        setError((err && err.message) || "Could not load that image.");
      });
  }

  function bindUploadControls() {
    var addBtn = document.getElementById("add-project-btn");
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
          setError("Browser storage is unavailable.");
          return;
        }

        var nameText = els.name ? els.name.value.trim() : "";
        if (!nameText) {
          setError("Please enter a project name.");
          return;
        }

        var toolsList = (els.tools ? els.tools.value : "")
          .split(",")
          .map(function (t) {
            return t.trim();
          })
          .filter(Boolean);

        var project = {
          id: "proj-" + Date.now(),
          name: nameText,
          description: els.description ? els.description.value.trim() : "",
          category: els.category ? els.category.value.trim() : "",
          tools: toolsList,
          image: state.selectedImageData,
          imageFit: "cover",
          alt: nameText,
          githubUrl: normalizeLinkUrl(els.github ? els.github.value : ""),
          liveUrl: normalizeLinkUrl(els.live ? els.live.value : "")
        };

        window.PortfolioCertStore.addCustomProject(project)
          .then(function () {
            closeModal();
            return reloadAndRender();
          })
          .then(function () {
            if (window.PortfolioTabs) {
              window.PortfolioTabs.activate("projects", { scrollTab: true });
            }
          })
          .catch(function () {
            setError(
              "Could not save project in browser storage. Try a smaller image."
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

  window.PortfolioProjects = { init: init };
})();
