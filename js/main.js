/* ============================================================
   Git Navigator — main.js
   Shared behavior for every page: the mobile navigation menu.
   ============================================================ */

(function () {
  "use strict";

  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("primary-nav");

  if (!toggle || !nav) {
    return;
  }

  // Keep this in sync with the mobile breakpoint in css/base.css.
  var MOBILE_BREAKPOINT = 860;

  function isOpen() {
    return toggle.getAttribute("aria-expanded") === "true";
  }

  function setOpen(open) {
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  }

  toggle.addEventListener("click", function () {
    setOpen(!isOpen());
  });

  // Close the menu after a link is chosen.
  nav.addEventListener("click", function (event) {
    if (event.target.closest("a")) {
      setOpen(false);
    }
  });

  // Close with the Escape key and return focus to the menu button.
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && isOpen()) {
      setOpen(false);
      toggle.focus();
    }
  });

  // Close when clicking outside the header.
  document.addEventListener("click", function (event) {
    if (isOpen() && !event.target.closest(".site-header")) {
      setOpen(false);
    }
  });

  // Close automatically if the window is widened to desktop size.
  window.addEventListener("resize", function () {
    if (window.innerWidth > MOBILE_BREAKPOINT && isOpen()) {
      setOpen(false);
    }
  });
})();
