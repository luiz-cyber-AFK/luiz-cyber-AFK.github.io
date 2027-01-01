/* ==========================================================================
   Jardim do Texugo — Cabeçalho canônico único + moldura persistente (frame)
   + legenda do DNA sempre ABAIXO da barra do cabeçalho.
   - Toda página com header.bar / header.topbar recebe o mesmo cabeçalho:
     [marca] .... [DNA I–X + O (+ 🍰) centralizado] .... [céu · trilha · utilidades]
   - Ao clicar num capítulo do DNA, só o quadro interno (<iframe>) troca; o
     cabeçalho nunca recarrega. A URL muda com history.pushState.
   - Dentro do quadro (window.self !== window.top) o cabeçalho interno some.
   ========================================================================== */
(function () {
  "use strict";
  var EMBEDDED = false;
  try { EMBEDDED = window.self !== window.top; } catch (e) { EMBEDDED = true; }
  var root = document.documentElement;
  if (EMBEDDED) root.classList.add("jardim-embedded");

  var CHAPTER_DIRS = ["", "casulo", "jardim", "custodia", "mielina", "fidelitas", "tempestade", "ancora", "tronco", "ponte", "origem", "painel", "ressonancia", "ressonancia/placa", "abrir"];

  function siteRoot() {
    var sc = document.querySelector('script[src*="jardim-shell.js"]');
    var src = sc ? sc.getAttribute("src") : "/assets/js/jardim-shell.js";
    try { return new URL(src, location.href).href.replace(/assets\/js\/jardim-shell\.js.*$/, ""); } catch (e) { return "/"; }
  }
  var ROOT = siteRoot();

  function relPath(url) {
    var u = new URL(url, location.href);
    var rootPath = new URL(ROOT).pathname;
    var p = u.pathname;
    if (p.indexOf(rootPath) === 0) p = p.slice(rootPath.length);
    return p.replace(/index\.html$/, "");
  }
  function isBolo(url) { return /(^|\/)bolo(\/|$)/.test(new URL(url, location.href).pathname); }
  function isShellable(url) {
    var u;
    try { u = new URL(url, location.href); } catch (e) { return false; }
    if (u.origin !== location.origin) return false;
    if (isBolo(u.href)) return false;
    var p = relPath(u.href).replace(/\/$/, "");
    if (/^en(\/|$)/.test(p)) return false;
    return CHAPTER_DIRS.indexOf(p) >= 0;
  }
  function freezeHref(a) {
    if (!a || a.dataset.jcHref) return;
    try { a.dataset.jcHref = new URL(a.getAttribute("href"), location.href).href; } catch (e) {}
  }
  function hrefOf(a) { freezeHref(a); return (a && a.dataset.jcHref) || (a && a.href); }
  function freezeAll() {
    Array.prototype.forEach.call(document.querySelectorAll("header a[href]"), freezeHref);
  }
  // Relative image paths inside the header would re-resolve after pushState changes the URL.
  function freezeImages() {
    // Every relative URL in the outer document (images, media, srcset, inline CSS url())
    // is pinned to its absolute address, so pushState URL changes never re-resolve it.
    var abs = function (v) {
      v = (v || "").trim();
      if (!v || /^(https?:|data:|blob:|about:|#)/i.test(v)) return null;
      try { return new URL(v, location.href).href; } catch (e) { return null; }
    };
    Array.prototype.forEach.call(document.querySelectorAll("img[src], source[src], video[src], audio[src], video[poster], image"), function (elm) {
      ["src", "poster"].forEach(function (at) {
        if (!elm.hasAttribute(at)) return;
        var a = abs(elm.getAttribute(at));
        if (a && elm.getAttribute(at) !== a) elm.setAttribute(at, a);
      });
      if (elm.hasAttribute("srcset")) {
        var ss = elm.getAttribute("srcset").split(",").map(function (part) {
          var bits = part.trim().split(/\s+/);
          var a = abs(bits[0]);
          return (a || bits[0]) + (bits.length > 1 ? " " + bits.slice(1).join(" ") : "");
        }).join(", ");
        elm.setAttribute("srcset", ss);
      }
    });
    Array.prototype.forEach.call(document.querySelectorAll("[style*='url(']"), function (elm) {
      var st = elm.getAttribute("style");
      var ns = st.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, function (m, q, u) {
        var a = abs(u);
        return a ? "url(" + q + a + q + ")" : m;
      });
      if (ns !== st) elm.setAttribute("style", ns);
    });
    Array.prototype.forEach.call(document.querySelectorAll("link[rel~='icon'][href], link[rel='apple-touch-icon'][href], link[rel='preload'][href]"), function (lnk) {
      var a = abs(lnk.getAttribute("href"));
      if (a && lnk.getAttribute("href") !== a) lnk.setAttribute("href", a);
    });
    Array.prototype.forEach.call(document.querySelectorAll("header img[src]"), function (img) {
      var raw = img.getAttribute("src") || "";
      if (/^(https?:|data:|blob:|\/)/i.test(raw)) return;
      try { img.setAttribute("src", new URL(raw, location.href).href); } catch (e) {}
    });
  }

  function normKey(url) {
    var u = new URL(url, location.href);
    return u.pathname.replace(/index\.html$/, "").replace(/\/$/, "") + "/";
  }

  /* ------------------------------------------------------------ embedded */
  if (EMBEDDED) {
    document.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      var href = hrefOf(a);
      if (!href || /^javascript:/i.test(a.getAttribute("href") || "")) return;
      var u = new URL(href, location.href);
      if (u.origin !== location.origin) return;
      if (isBolo(href)) {
        e.preventDefault();
        try { localStorage.setItem("jardim_bolo_unlocked", "1"); } catch (x) {}
        window.top.location.href = href;
        return;
      }
      if (u.pathname === location.pathname && u.hash) return; // in-page anchor
      if (isShellable(href)) {
        e.preventDefault();
        try { window.top.postMessage({ jardimShell: "navigate", href: href }, location.origin); } catch (x) {}
      } else {
        // other same-origin pages leave the frame entirely
        e.preventDefault();
        window.top.location.href = href;
      }
    }, true);
    // Keep the outer shell's sky in sync if the inner page changes it.
    return;
  }

  /* ------------------------------------------------------ canonical header */
  var header = null;
  function findHeader() {
    return document.querySelector("body > header.bar, body > header.topbar, header.bar, header.topbar");
  }

  var BRAND_SVG = '<img class="jc-brand-img" src="' + ROOT + 'assets/img/texugo.webp" alt="" width="28" height="28">';

  function buildCanonical() {
    header = findHeader();
    if (!header || header.dataset.jcReady === "1") return;
    var nav = header.querySelector("nav.helix-nav");
    if (!nav) return;
    header.dataset.jcReady = "1";
    header.classList.add("jardim-canon");

    var left = document.createElement("div");
    left.className = "jc-left";
    var brand = document.createElement("a");
    brand.className = "jc-brand";
    brand.href = ROOT;
    brand.dataset.jcHref = ROOT;
    try { brand.querySelector("img").src = new URL(ROOT + "assets/img/texugo.webp", location.href).href; } catch (e) {}
    brand.setAttribute("aria-label", "A Água Entre Nós · início");
    brand.title = "A Água Entre Nós";
    brand.innerHTML = BRAND_SVG + '<span class="jc-brand-txt jc-brand-full">Jardim do Texugo</span><span class="jc-brand-txt jc-brand-short">Jardim</span>';
    left.appendChild(brand);

    var right = document.createElement("div");
    right.className = "jc-right";

    // PT/EN switch on every page (created when the page has none)
    var lang = header.querySelector("nav.lang") || makeLang();

    var music = document.createElement("button");
    music.type = "button";
    music.className = "jc-music";
    music.setAttribute("aria-pressed", "false");
    music.setAttribute("aria-label", "Ouvir a trilha");
    music.title = "Trilha sonora";
    music.innerHTML = '<span class="jc-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="jc-music-lbl">Som</span>';
    music.addEventListener("click", function () {
      if (window.JardimMusica && typeof window.JardimMusica.toggle === "function") window.JardimMusica.toggle();
    });

    header.appendChild(left);
    header.appendChild(nav);
    header.appendChild(right);
    // Some pages give the DNA its own flex order; pin the canonical order inline.
    left.style.setProperty("order", "1", "important");
    nav.style.setProperty("order", "2", "important");
    right.style.setProperty("order", "3", "important");
    if (lang) right.appendChild(lang);
    right.appendChild(music);
    arrangeRight();

    // hide everything else that belonged to the old per-page header (kept in DOM for its scripts)
    Array.prototype.forEach.call(header.children, function (ch) {
      if (ch === left || ch === nav || ch === right || ch.classList.contains("meadow-scene")) return;
      ch.classList.add("jc-legacy");
    });
    syncMusic();
  }


  /* ------------------------------------------------------------ PT / EN */
  var EN_OF = { "": "en/", "casulo/": "en/casulo/", "fidelitas/": "en/fidelitas/" };
  var PT_OF = { "en/": "", "en/casulo/": "casulo/", "en/fidelitas/": "fidelitas/" };
  function pageRel(url) {
    var p = relPath(url).replace(/^\/+/, "").replace(/\/$/, "");
    return p ? p + "/" : "";
  }
  function langPref() { try { return localStorage.getItem("jardim_lang"); } catch (e) { return null; } }
  function setLangPref(v) { try { localStorage.setItem("jardim_lang", v); } catch (e) {} }
  function makeLang() {
    var n = document.createElement("nav");
    n.className = "lang jc-lang";
    n.setAttribute("aria-label", "Idioma");
    return n;
  }
  var langNote = null, langNoteTimer = null;
  function showLangNote(anchor, text) {
    if (!langNote) {
      langNote = document.createElement("div");
      langNote.className = "jc-lang-note";
      langNote.setAttribute("role", "status");
      document.body.appendChild(langNote);
    }
    langNote.textContent = text;
    var r = anchor.getBoundingClientRect();
    langNote.classList.add("is-visible");
    var w = langNote.offsetWidth;
    var x = Math.max(6, Math.min(window.innerWidth - w - 6, r.left + r.width / 2 - w / 2));
    langNote.style.left = Math.round(x) + "px";
    var h = findHeader();
    langNote.style.top = Math.round((h ? h.getBoundingClientRect().bottom : 94) + 8) + "px";
    clearTimeout(langNoteTimer);
    langNoteTimer = setTimeout(function () { langNote.classList.remove("is-visible"); }, 2600);
  }
  function currentShownUrl() {
    try { return currentKey ? new URL(currentKey, location.origin).href : location.href; } catch (e) { return location.href; }
  }
  function syncLang(url) {
    if (!header) header = findHeader();
    if (!header) return;
    var lang = header.querySelector(".jc-right > nav.lang") || header.querySelector("nav.lang");
    if (!lang) return;
    var key = pageRel(url || currentShownUrl());
    var isEn = /^en(\/|$)/.test(key);
    var ptHref, enHref, hasPair;
    if (isEn) {
      hasPair = Object.prototype.hasOwnProperty.call(PT_OF, key);
      ptHref = hasPair ? ROOT + PT_OF[key] : null;
      enHref = null;
    } else {
      hasPair = Object.prototype.hasOwnProperty.call(EN_OF, key);
      enHref = hasPair ? ROOT + EN_OF[key] : null;
      ptHref = null;
    }
    var pref = langPref();
    var sig = key + "|" + (pref || "");
    if (lang.dataset.jcSig === sig) return;
    lang.dataset.jcSig = sig;
    lang.setAttribute("aria-label", isEn ? "Language" : "Idioma");
    var ptOn = !isEn, enOn = isEn;
    var pt, en;
    if (ptOn) pt = '<span class="on" lang="pt-BR" aria-current="true">PT</span>';
    else if (ptHref) pt = '<a href="' + ptHref + '" lang="pt-BR" hreflang="pt-BR" data-lang-to="pt" title="Ler em português">PT</a>';
    else pt = '<button type="button" class="jc-lang-btn" lang="pt-BR" data-lang-to="pt" title="Ler em português">PT</button>';
    if (enOn) en = '<span class="on" lang="en" aria-current="true">EN</span>';
    else if (enHref) en = '<a href="' + enHref + '" lang="en" hreflang="en" data-lang-to="en" title="Read in English">EN</a>';
    else en = '<button type="button" class="jc-lang-btn' + (pref === "en" ? " is-pref" : "") + '" lang="en" data-lang-to="en" title="Read in English">EN</button>';
    lang.innerHTML = pt + '<span class="sep" aria-hidden="true">|</span>' + en;
    Array.prototype.forEach.call(lang.querySelectorAll("a[href]"), function (a) {
      a.dataset.jcHref = a.href;
      a.addEventListener("click", function () { setLangPref(a.getAttribute("data-lang-to")); });
    });
    Array.prototype.forEach.call(lang.querySelectorAll("button[data-lang-to]"), function (b) {
      b.addEventListener("click", function () {
        var to = b.getAttribute("data-lang-to");
        setLangPref(to);
        lang.dataset.jcSig = "";
        syncLang();
        if (to === "en") showLangNote(lang, isEn ? "" : "English version of this page is not available yet · preferência salva");
      });
    });
  }

  function arrangeRight() {
    if (!header) return;
    var right = header.querySelector(".jc-right");
    if (!right) return;
    var sky = header.querySelector(".sky-switch");
    var abrir = header.querySelector(".abrir-util-link");
    var res = header.querySelector(".ressonancia-util-link");
    var painel = header.querySelector(".painel-util-link:not(.ressonancia-util-link):not(.abrir-util-link)");
    var music = right.querySelector(".jc-music");
    var lang = right.querySelector("nav.lang");
    [sky, music, res, painel].forEach(function (el) {
      if (el && el.parentNode !== right || (el && el !== right.lastElementChild)) { /* reorder below */ }
    });
    var trackSelector = right.querySelector(".jdm-track-select-wrap");
    var order = [lang, sky, music, trackSelector, abrir, res, painel];
    order.forEach(function (el) { if (el) right.appendChild(el); });
    // any legacy nodes that were inside wrappers and got moved? nothing else.
    Array.prototype.forEach.call(header.querySelectorAll(".bar-l, .bar-r, .top-actions, .bar-actions, .sound"), function (w) {
      if (!w.children.length || Array.prototype.every.call(w.children, function (c) { return c.classList.contains("jc-legacy") || c.closest(".jc-right"); })) w.classList.add("jc-legacy");
    });
  }

  function syncMusic() {
    var b = document.querySelector("header .jc-music");
    if (!b) return;
    var on = !!(window.JardimMusica && window.JardimMusica.isPlaying && window.JardimMusica.isPlaying());
    b.classList.toggle("is-playing", on);
    b.setAttribute("aria-pressed", on ? "true" : "false");
    b.setAttribute("aria-label", on ? "Pausar a trilha" : "Ouvir a trilha");
  }

  /* ------------------------------------------------------ tooltip below bar */
  var tip = null, tipFor = null;
  function ensureTip() {
    if (tip) return tip;
    tip = document.createElement("div");
    tip.className = "helix-tip";
    tip.setAttribute("role", "tooltip");
    tip.setAttribute("aria-hidden", "true");
    document.body.appendChild(tip);
    return tip;
  }
  function showTip(a) {
    var t = ensureTip();
    var num = a.getAttribute("data-gene") || "";
    var title = a.getAttribute("data-title") || "";
    t.innerHTML = '<span class="helix-tip-num"></span><span class="helix-tip-title"></span>';
    t.querySelector(".helix-tip-num").textContent = num;
    t.querySelector(".helix-tip-title").textContent = title;
    t.classList.toggle("is-cake", num === "🍰");
    var h = findHeader();
    var hb = h ? h.getBoundingClientRect().bottom : 64;
    var r = a.getBoundingClientRect();
    var cx = r.left + r.width / 2;
    t.style.top = Math.round(hb + 9) + "px";
    t.style.left = "0px";
    t.classList.add("is-visible");
    var tw = t.offsetWidth;
    var x = Math.max(8, Math.min(window.innerWidth - tw - 8, cx - tw / 2));
    t.style.left = Math.round(x) + "px";
    t.style.setProperty("--tip-arrow", Math.round(cx - x) + "px");
    tipFor = a;
  }
  function hideTip(a) {
    if (a && tipFor && a !== tipFor) return;
    if (tip) tip.classList.remove("is-visible");
    tipFor = null;
  }
  function bindTips() {
    var navs = document.querySelectorAll("header nav.helix-nav");
    Array.prototype.forEach.call(navs, function (nav) {
      if (nav.dataset.tipReady === "1") return;
      nav.dataset.tipReady = "1";
      nav.addEventListener("mouseover", function (e) {
        var a = e.target.closest && e.target.closest("a[data-gene]");
        if (a && nav.contains(a)) showTip(a);
      });
      nav.addEventListener("mouseout", function (e) {
        var a = e.target.closest && e.target.closest("a[data-gene]");
        if (a && !(e.relatedTarget && a.contains(e.relatedTarget))) hideTip(a);
      });
      nav.addEventListener("focusin", function (e) {
        var a = e.target.closest && e.target.closest("a[data-gene]");
        if (a) showTip(a);
      });
      nav.addEventListener("focusout", function () { hideTip(); });
      nav.addEventListener("scroll", function () { hideTip(); }, { passive: true });
      nav.addEventListener("click", function () { hideTip(); });
    });
    window.addEventListener("scroll", function () { hideTip(); }, { passive: true });
    window.addEventListener("resize", function () { hideTip(); });
  }

  /* ------------------------------------------------------ persistent frame */
  var frame = null, frameOn = false;
  var landingKey = normKey(location.href);
  var landingTitle = document.title;
  var currentKey = landingKey;

  function ensureFrame() {
    if (frame) return frame;
    frame = document.createElement("iframe");
    frame.id = "jardim-shell-frame";
    frame.className = "jardim-shell-frame";
    frame.setAttribute("title", "Capítulo");
    frame.setAttribute("loading", "eager");
    document.body.appendChild(frame);
    frame.addEventListener("load", function () {
      if (!frameOn) return;
      try {
        var d = frame.contentDocument;
        if (d && d.title) document.title = d.title;
        // mirror sky chosen inside? outer sky stays authoritative
        var sky = root.getAttribute("data-sky");
        if (d && sky) d.documentElement.setAttribute("data-sky", sky);
      } catch (e) {}
      syncShownMusic("load");
    });
    return frame;
  }

  /* The outer document owns the single soundtrack; follow the chapter being shown. */
  var musicRoute = null;
  var pendingMusicKey = null;
  var observedFrameUrl = null;
  var observedOuterUrl = location.href;
  var observedFrameDoc = null;

  function musicKeyFor(url) {
    var api = window.JardimMusica;
    return api && api.keyForUrl ? api.keyForUrl(url) : null;
  }
  function applyMusicRoute(key) {
    var api = window.JardimMusica;
    if (!key || !api || typeof api.setPage !== "function") return;
    if (musicRoute === key) return; // preserve a manual choice while staying on this page
    musicRoute = key;
    api.setPage(key);
  }
  function beginMusicNavigation(url) {
    var key = musicKeyFor(url);
    if (!key) return;
    pendingMusicKey = key;
    applyMusicRoute(key);
  }
  function syncShownMusic(reason) {
    var api = window.JardimMusica;
    if (!api || typeof api.setPage !== "function") return;
    if (!api.keyForUrl) {
      var legacyKey = window.JardimPage && window.JardimPage.key;
      try { if (frameOn && frame) legacyKey = frame.contentWindow.JardimPage.key; } catch (e) {}
      if (legacyKey) api.setPage(legacyKey);
      return;
    }
    if (!musicRoute) musicRoute = api.keyForUrl(location.href) || api.key;

    var outerUrl = location.href;
    var outerChanged = outerUrl !== observedOuterUrl;
    observedOuterUrl = outerUrl;

    if (!frameOn) {
      pendingMusicKey = null;
      var landing = api.keyForUrl(outerUrl) || (window.JardimPage && window.JardimPage.key);
      applyMusicRoute(landing);
      return;
    }

    var innerUrl = null, innerDoc = null;
    try {
      innerDoc = frame && frame.contentDocument;
      if (innerDoc && innerDoc.URL !== "about:blank") innerUrl = frame.contentWindow.location.href;
    } catch (e) {}
    var innerKey = innerUrl ? api.keyForUrl(innerUrl) : null;
    var innerChanged = !!innerUrl && (innerUrl !== observedFrameUrl || innerDoc !== observedFrameDoc);

    if (pendingMusicKey) {
      if (innerKey === pendingMusicKey) {
        pendingMusicKey = null;
        observedFrameUrl = innerUrl;
        observedFrameDoc = innerDoc;
      }
      // Until the requested chapter loads, the iframe may still contain the previous chapter.
      return;
    }

    if (innerKey && (innerChanged || reason === "load")) {
      observedFrameUrl = innerUrl;
      observedFrameDoc = innerDoc;
      applyMusicRoute(innerKey);
      // A link or history action may navigate the iframe itself.
      if (innerChanged && api.keyForUrl(outerUrl) !== innerKey) {
        try {
          history.replaceState({ jardimShell: true }, "", innerUrl);
          observedOuterUrl = location.href;
          currentKey = normKey(innerUrl);
          setActiveGene(innerUrl);
          syncLang(innerUrl);
        } catch (e) {}
      }
      return;
    }
    if (outerChanged) {
      var outerKey = api.keyForUrl(outerUrl);
      if (outerKey) applyMusicRoute(outerKey);
    }
  }

  function setActiveGene(url) {
    var key = normKey(url);
    var nav = document.querySelector("header nav.helix-nav");
    if (!nav) return;
    Array.prototype.forEach.call(nav.querySelectorAll("a[data-gene]"), function (a) {
      var on = normKey(hrefOf(a)) === key;
      a.classList.toggle("is-active", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    if (typeof nav.__helixRelayout === "function") nav.__helixRelayout();
  }

  function showInFrame(url, push) {
    var f = ensureFrame();
    frameOn = true;
    root.classList.add("jardim-frame-on");
    beginMusicNavigation(url);
    if (f.getAttribute("src") !== url) f.setAttribute("src", url);
    currentKey = normKey(url);
    if (push) history.pushState({ jardimShell: true }, "", url);
    setActiveGene(url);
    syncLang(url);
    hideTip();
    window.scrollTo(0, 0);
    syncShownMusic();
  }
  function showLanding() {
    frameOn = false;
    pendingMusicKey = null;
    observedFrameUrl = null;
    observedFrameDoc = null;
    root.classList.remove("jardim-frame-on");
    currentKey = landingKey;
    document.title = landingTitle;
    setActiveGene(location.href);
    syncLang(location.href);
    hideTip();
    syncShownMusic();
  }

  function navigate(url, push) {
    if (isBolo(url)) { window.location.href = url; return; }
    if (normKey(url) === landingKey) {
      if (push && normKey(location.href) !== landingKey) history.pushState({ jardimShell: true }, "", url);
      if (frameOn) showLanding();
      return;
    }
    if (normKey(url) === currentKey && frameOn) return;
    showInFrame(url, push);
  }

  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
    if (!header || !header.contains(a)) {
      // cake toast or other bolo links: full screen
      return;
    }
    var href = hrefOf(a);
    if (isBolo(href)) { e.preventDefault(); window.location.href = href; return; } // normal navigation, full screen
    if (!isShellable(href)) return;
    var u = new URL(href, location.href);
    if (u.pathname === location.pathname && u.hash && !frameOn) return;
    e.preventDefault();
    navigate(href, true);
  }, true);

  window.addEventListener("popstate", function () {
    if (!frame && !frameOn) return;
    var here = location.href;
    if (normKey(here) === landingKey) showLanding();
    else if (isShellable(here)) showInFrame(here, false);
  });

  window.addEventListener("message", function (e) {
    if (e.origin !== location.origin) return;
    var d = e.data;
    if (d && d.jardimMusic === "page") {
      if (frameOn && frame && e.source === frame.contentWindow) syncShownMusic("message");
      return;
    }
    if (!d || d.jardimShell !== "navigate" || !d.href) return;
    if (frame && e.source !== frame.contentWindow) return;
    if (isBolo(d.href)) { window.location.href = d.href; return; }
    if (!isShellable(d.href)) { window.location.href = d.href; return; }
    navigate(d.href, true);
  });

  // Sky changes in the outer shell propagate into the framed chapter.
  if (window.MutationObserver) {
    new MutationObserver(function () {
      if (!frameOn || !frame) return;
      try {
        var d = frame.contentDocument;
        var sky = root.getAttribute("data-sky");
        if (d && sky) d.documentElement.setAttribute("data-sky", sky);
      } catch (e) {}
    }).observe(root, { attributes: true, attributeFilter: ["data-sky"] });
  }

  function boot() {
    freezeAll();
    freezeImages();
    buildCanonical();
    arrangeRight();
    syncLang(location.href);
    bindTips();
    syncShownMusic("init");
    setInterval(syncMusic, 700);
    setInterval(function () { syncShownMusic("poll"); }, 200);
    ["pushState", "replaceState"].forEach(function (method) {
      var original = history[method];
      history[method] = function () {
        var result = original.apply(this, arguments);
        syncShownMusic("history");
        return result;
      };
    });
    ["popstate", "hashchange", "pageshow"].forEach(function (ev) {
      window.addEventListener(ev, function () { syncShownMusic(ev); });
    });
    // header injections (sky switch, utility links) may land late
    var tries = 0;
    var t = setInterval(function () {
      freezeAll();
      buildCanonical();
      arrangeRight();
      syncLang();
      bindTips();
      if (++tries > 12) clearInterval(t);
    }, 250);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  window.addEventListener("load", function () { buildCanonical(); arrangeRight(); syncLang(); bindTips(); });
})();
