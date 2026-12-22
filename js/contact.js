/**
 * Contact section hydration from data.js.
 * Renders clickable contact cards for email, phone, GitHub, and LinkedIn.
 */
(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  function isSafeHref(value) {
    var trimmed = String(value || "").trim();
    if (!trimmed) return false;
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
      Object.keys(def.attrs).forEach(function (key) {
        el.setAttribute(key, def.attrs[key]);
      });
      svg.appendChild(el);
    });

    return svg;
  }

  function createContactIcon(type) {
    if (type === "email") {
      return createSvg([
        {
          tag: "rect",
          attrs: { x: "3", y: "5", width: "18", height: "14", rx: "2" }
        },
        { tag: "path", attrs: { d: "m3 7 9 6 9-6" } }
      ]);
    }

    if (type === "phone") {
      return createSvg([
        {
          tag: "path",
          attrs: {
            d: "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"
          }
        }
      ]);
    }

    if (type === "github") {
      return createSvg([
        {
          tag: "path",
          attrs: {
            d: "M9 19c-4.5 1.4-4.5-2.5-6-3m12 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 19 4.77 5.07 5.07 0 0 0 18.91 1S17.73.65 15 2.48a13.38 13.38 0 0 0-6 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"
          }
        }
      ]);
    }

    if (type === "linkedin") {
      return createSvg([
        {
          tag: "path",
          attrs: {
            d: "M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"
          }
        },
        { tag: "rect", attrs: { x: "2", y: "9", width: "4", height: "12" } },
        { tag: "circle", attrs: { cx: "4", cy: "4", r: "2" } }
      ]);
    }

    return createSvg([
      { tag: "path", attrs: { d: "M7 17 17 7" } },
      { tag: "path", attrs: { d: "M7 7h10v10" } }
    ]);
  }

  function createContactCard(item) {
    if (!item || !isSafeHref(item.href) || !String(item.value || "").trim()) {
      return null;
    }

    var link = document.createElement("a");
    link.className = "card contact-card fade-up";
    link.href = item.href;

    if (item.external) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }

    var iconWrap = document.createElement("span");
    iconWrap.className = "contact-card__icon";
    iconWrap.appendChild(createContactIcon(item.type));

    var body = document.createElement("span");
    body.className = "contact-card__body";

    var label = document.createElement("span");
    label.className = "contact-card__label";
    label.textContent = item.label || "";

    var value = document.createElement("span");
    value.className = "contact-card__value";
    value.textContent = item.value;

    body.appendChild(label);
    body.appendChild(value);
    link.appendChild(iconWrap);
    link.appendChild(body);
    return link;
  }

  function initContactForm(contact) {
    var form = document.getElementById("contact-form");
    var status = document.getElementById("contact-form-status");
    if (!form || !status) return;

    var formId = String(contact.formspreeId || "").trim();
    var messages = contact.formMessages || {};
    var labels = contact.formLabels || {};
    var nameInput = form.elements.namedItem("name");
    var emailInput = form.elements.namedItem("email");
    var messageInput = form.elements.namedItem("message");
    var honeypot = form.elements.namedItem("_gotcha");
    var submitButton = form.querySelector('[type="submit"]');
    var fields = [nameInput, emailInput, messageInput];
    [
      { name: "name", label: labels.name },
      { name: "email", label: labels.email },
      { name: "message", label: labels.message }
    ].forEach(function (entry) {
      var field = form.elements.namedItem(entry.name);
      var wrapper = field && field.closest("label");
      var text = wrapper && wrapper.querySelector("span");
      if (text && entry.label) text.textContent = entry.label;
    });
    var honeypotLabel = form.querySelector(".contact-form__honeypot span");
    if (honeypotLabel && labels.honeypot) {
      honeypotLabel.textContent = labels.honeypot;
    }
    if (submitButton && labels.submit) {
      submitButton.textContent = labels.submit;
    }

    if (/^[A-Za-z0-9_-]+$/.test(formId)) {
      form.action = "https://formspree.io/f/" + encodeURIComponent(formId);
    }

    function setStatus(text, isError) {
      status.textContent = text || "";
      status.classList.toggle("is-error", Boolean(isError));
    }

    fields.forEach(function (field) {
      if (!field) return;
      field.addEventListener("input", function () {
        field.setCustomValidity("");
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      if (!nameInput.value.trim()) {
        nameInput.setCustomValidity("Enter your name.");
      }
      if (!emailInput.value.trim() || !emailInput.validity.valid) {
        emailInput.setCustomValidity("Enter a valid email address.");
      }
      if (!messageInput.value.trim()) {
        messageInput.setCustomValidity("Enter a message.");
      }
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      if (!formId || formId === "YOUR_FORMSPREE_FORM_ID") {
        setStatus(
          messages.configure ||
            "Add your Formspree form ID in data.js before sending.",
          true
        );
        return;
      }

      if (honeypot && honeypot.value.trim()) {
        setStatus(messages.error || "Your message could not be sent.", true);
        return;
      }

      setStatus(messages.sending || "Sending your message…", false);
      if (submitButton) submitButton.disabled = true;

      fetch(form.action, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: nameInput.value.trim(),
          email: emailInput.value.trim(),
          message: messageInput.value.trim(),
          _gotcha: ""
        })
      })
        .then(function (response) {
          if (!response.ok) {
            throw new Error("Formspree returned HTTP " + response.status);
          }
          form.reset();
          setStatus(messages.success || "Your message has been sent.", false);
        })
        .catch(function (error) {
          setStatus(
            messages.error ||
              "Your message could not be sent. Please try again later.",
            true
          );
          console.error("Contact form submission failed.", error);
        })
        .then(function () {
          if (submitButton) submitButton.disabled = false;
        });
    });
  }

  function init(config) {
    var contact = config && config.contact;
    if (!contact) return;

    var titleEl = document.getElementById("contact-title");
    var gridEl = document.getElementById("contact-grid");

    if (titleEl && contact.heading) {
      titleEl.textContent = contact.heading;
    }

    if (gridEl && Array.isArray(contact.items)) {
      gridEl.textContent = "";
      contact.items.forEach(function (item) {
        var card = createContactCard(item);
        if (card) gridEl.appendChild(card);
      });
    }

    initContactForm(contact);
  }

  window.PortfolioContact = { init: init };
})();
