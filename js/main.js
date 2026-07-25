/* =========================================================
   RECIBO — behavior layer
   1. Theme toggle (light / dark), persisted, respects OS pref
   2. Early-access forms — Netlify Forms via fetch, no reload
   3. Small currency-ticker count-up on the signature receipt
   ========================================================= */

(function () {
  "use strict";

  /* ---------- 1. Theme ---------- */

  var root = document.documentElement;
  var toggle = document.getElementById("themeToggle");
  var STORAGE_KEY = "recibo-theme";

  function systemPrefersDark() {
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (toggle) {
      var isDark = theme === "dark";
      toggle.setAttribute("aria-pressed", String(isDark));
      toggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
    }
  }

  function getStoredTheme() {
    try {
      return window.localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }

  function storeTheme(theme) {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {
      /* private browsing / storage disabled — theme just won't persist */
    }
  }

  var initialTheme = getStoredTheme() || (systemPrefersDark() ? "dark" : "light");
  applyTheme(initialTheme);

  if (toggle) {
    toggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      storeTheme(next);
    });
  }

  // Follow the OS setting live, but only until the user picks explicitly.
  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function (e) {
      if (!getStoredTheme()) applyTheme(e.matches ? "dark" : "light");
    });
  }

  /* ---------- 2. Early-access forms (Netlify Forms, AJAX) ---------- */

  function encode(data) {
    return Object.keys(data)
      .map(function (key) {
        return encodeURIComponent(key) + "=" + encodeURIComponent(data[key]);
      })
      .join("&");
  }

  var modal = document.getElementById("confirmModal");

  function openModal() {
    if (modal) modal.hidden = false;
  }

  function closeModal() {
    if (modal) modal.hidden = true;
  }

  if (modal) {
    Array.prototype.forEach.call(modal.querySelectorAll("[data-modal-dismiss]"), function (el) {
      el.addEventListener("click", closeModal);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeModal();
    });
  }

  function wireForm(formId, noteId) {
    var form = document.getElementById(formId);
    var note = document.getElementById(noteId);
    if (!form) return;

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var emailInput = form.querySelector('input[type="email"]');
      var button = form.querySelector('button[type="submit"]');
      var formName = form.getAttribute("name");
      var payload = {
        "form-name": formName,
        email: emailInput ? emailInput.value : "",
      };

      if (button) {
        button.disabled = true;
        button.textContent = "Sending…";
      }

      fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: encode(payload),
      })
        .then(function (response) {
          if (!response.ok) throw new Error("Form submission failed");
          if (button) {
            button.disabled = false;
            button.textContent = "Notify me";
          }
          if (emailInput) emailInput.value = "";
          if (note) {
            note.textContent = "You're on the list — we'll email you the day Recibo launches.";
          }
          openModal();
        })
        .catch(function () {
          if (button) {
            button.disabled = false;
            button.textContent = "Notify me";
          }
          if (note) {
            note.textContent = "Something went wrong — please try again in a moment.";
          }
        });
    });
  }

  wireForm("heroForm", "heroNote");
  wireForm("ctaForm", "ctaNote");

  /* ---------- 3. Currency ticker count-up ---------- */

  var convertEl = document.getElementById("convertAmount");
  if (convertEl && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var target = 6.32;
    var duration = 700;
    var startDelay = 2400; // sync roughly with the receipt line-in animation
    var startTime = null;

    function step(timestamp) {
      if (startTime === null) startTime = timestamp;
      var elapsed = timestamp - startTime;
      var progress = Math.min(elapsed / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = (target * eased).toFixed(2);
      convertEl.textContent = "$" + value;
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    }

    convertEl.textContent = "$0.00";
    window.setTimeout(function () {
      window.requestAnimationFrame(step);
    }, startDelay);
  }
})();
