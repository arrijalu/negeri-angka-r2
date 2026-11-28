/* Archipelago Figures — router, theme, boot. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var view = $("#view");

  var ROUTES = {
    "/": "cover",
    "/population": "population",
    "/economy": "economy",
    "/society": "society",
    "/data": "data",
    "/provinces": "provinces",
    "/sources": "sources"
  };

  function current() {
    var h = location.hash.replace(/^#/, "");
    if (!h || h === "/") return "/";
    return h.replace(/\/+$/, "") || "/";
  }

  function render() {
    var route = current();
    var name = ROUTES[route] || "cover";
    try {
      window.PAGES[name]();
    } catch (err) {
      view.innerHTML = '<div class="wrap section"><h1>Something went wrong</h1><p>The page could not be drawn. <a href="#/">Return to the cover</a>.</p></div>';
      if (window.console) console.error(err);
    }
    $$(".nav a").forEach(function (a) {
      if (a.getAttribute("data-route") === route) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    document.title = name === "cover"
      ? "Archipelago Figures — Indonesia in numbers"
      : ($$(".nav a").filter(function (a) { return a.getAttribute("data-route") === route; })[0] || {}).textContent + " — Archipelago Figures";
    document.documentElement.setAttribute("data-page", name);
  }

  window.addEventListener("hashchange", render);
  window.addEventListener("DOMContentLoaded", function () {
    /* theme */
    var root = document.documentElement;
    var btn = $("#themeToggle");
    var stored = null;
    try { stored = localStorage.getItem("af-theme"); } catch (e) {}
    if (stored === "dark") setTheme("dark", false);
    else if (stored === "light") setTheme("light", false);
    else if (window.matchMedia("(prefers-color-scheme: dark)").matches) setTheme("dark", false);
    function setTheme(t, persist) {
      root.setAttribute("data-theme", t);
      btn.setAttribute("aria-pressed", t === "dark" ? "true" : "false");
      btn.setAttribute("aria-label", t === "dark" ? "Switch to light reading mode" : "Switch to dark reading mode");
      $(".theme-toggle__label", btn).textContent = t === "dark" ? "Light" : "Dark";
      if (persist) { try { localStorage.setItem("af-theme", t); } catch (e) {} }
    }
    btn.addEventListener("click", function () {
      setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark", true);
    });
    render();
  });
})();
