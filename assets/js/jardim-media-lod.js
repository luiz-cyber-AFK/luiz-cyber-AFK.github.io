/* jardim-media-lod.js — viewport-aware, DPR-tiered lazy loader for videos */
(function () {
  "use strict";
  var STILL_KEY = "jardim_texugo_still";

  function isStill() {
    if (document.documentElement.classList.contains("txg-still")) return true;
    try {
      var p = localStorage.getItem(STILL_KEY);
      if (p === "1") return true;
      if (p === "0") return false;
    } catch (e) {}
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function pickTier(v) {
    var sm = v.getAttribute("data-lod-sm");
    var mid = v.getAttribute("data-lod-mid");
    var full = v.getAttribute("data-lod-full");
    try {
      var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      if (conn && (conn.saveData || /^(slow-2g|2g|3g)$/.test(conn.effectiveType || ""))) {
        return sm || mid || full;
      }
    } catch (e) {}
    var rect = v.getBoundingClientRect();
    var w = rect.width || window.innerWidth || 800;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var need = w * dpr;
    if (need <= 640 && sm) return sm;
    if (need <= 1440 && mid) return mid;
    return full || mid || sm;
  }

  function ensurePoster(v) {
    var p = v.getAttribute("data-lod-poster");
    if (p && !v.getAttribute("poster")) {
      v.setAttribute("poster", p);
    }
  }

  function ensureLoaded(v) {
    ensurePoster(v);
    if (v._lodLoaded) return;
    var url = pickTier(v);
    if (!url) return;
    v._lodLoaded = true;
    v.preload = "metadata";
    v.src = url;
    try { v.load(); } catch (e) {}
  }

  function tryPlay(v) {
    ensurePoster(v);
    if (isStill() || document.hidden) {
      if (!v.paused) { try { v.pause(); } catch (e) {} }
      return;
    }
    ensureLoaded(v);
    if (v.paused) {
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    }
  }

  function init() {
    var vids = Array.prototype.slice.call(document.querySelectorAll("video[data-lod-full]"));
    if (!vids.length) return;

    vids.forEach(function (v) {
      v.muted = true;
      v.playsInline = true;
      v.addEventListener("play", function () {
        if (isStill() || document.hidden) {
          try { v.pause(); } catch (e) {}
        }
      });
      v.addEventListener("error", function () {
        if (v._lodFallback) return;
        var full = v.getAttribute("data-lod-full");
        if (full && v.getAttribute("src") !== full) {
          v._lodFallback = true;
          v.src = full;
          try { v.load(); } catch (e) {}
          if (v._lodVis && !isStill() && !document.hidden) {
            var p = v.play();
            if (p && p.catch) p.catch(function () {});
          }
        }
      });
    });

    function syncAll() {
      var blocked = isStill() || document.hidden;
      vids.forEach(function (v) {
        if (blocked) {
          if (!v.paused) { try { v.pause(); } catch (e) {} }
        } else if (v._lodVis) {
          tryPlay(v);
        }
      });
    }

    if ("IntersectionObserver" in window) {
      var posterIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            ensurePoster(e.target);
            posterIO.unobserve(e.target);
          }
        });
      }, { rootMargin: "800px 0px 800px 0px", threshold: 0.01 });

      var loadIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            if (!isStill()) ensureLoaded(e.target);
            loadIO.unobserve(e.target);
          }
        });
      }, { rootMargin: "120px 0px 120px 0px", threshold: 0.01 });

      var playIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          var v = e.target;
          v._lodVis = e.isIntersecting;
          if (e.isIntersecting) {
            tryPlay(v);
          } else {
            if (!v.paused) { try { v.pause(); } catch (err) {} }
          }
        });
      }, { threshold: 0.05 });

      vids.forEach(function (v) {
        if (v.getAttribute("data-lod-poster")) posterIO.observe(v);
        loadIO.observe(v);
        playIO.observe(v);
      });
    } else {
      vids.forEach(function (v) {
        v._lodVis = true;
        tryPlay(v);
      });
    }

    window.addEventListener("jardim:motion", syncAll);
    document.addEventListener("visibilitychange", syncAll);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
