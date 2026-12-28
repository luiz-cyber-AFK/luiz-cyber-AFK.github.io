/* ==========================================================================
   Texugo Companion — painel interativo por página
   Usa o Texugo já existente (.txc-root) e abre um painel com:
   dica da seção, mapa rápido + progresso + marcador, leitura confortável,
   bússola do jardim e curiosidades da página.
   ========================================================================== */
(function () {
  "use strict";
  if (window.TexugoPanel) return;

  var LS = {
    fs: "jardim_texugo_fs",
    focus: "jardim_texugo_focus",
    contrast: "jardim_texugo_contrast",
    still: "jardim_texugo_still",
    mark: "jardim_texugo_mark_",
    seen: "jardim_texugo_seen_"
  };

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }

  function isEn() {
    return (document.documentElement.getAttribute("lang") || "").toLowerCase().indexOf("en") === 0;
  }
  function reducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function routeKey() {
    var path = (location.pathname || "/").replace(/\/index\.html$/, "/");
    var en = isEn() || /\/en(\/|$)/.test(path);
    if (path.indexOf("/casulo") >= 0) return en ? "en-casulo" : "casulo";
    if (path.indexOf("/fidelitas") >= 0) return en ? "en-fidelitas" : "fidelitas";
    if (path.indexOf("/jardim") >= 0) return "jardim";
    if (path.indexOf("/custodia") >= 0) return "custodia";
    if (path.indexOf("/mielina") >= 0) return "mielina";
    if (path.indexOf("/painel") >= 0) return "painel";
    if (path.indexOf("/ressonancia") >= 0) return "ressonancia";
    if (path.indexOf("/tempestade") >= 0) return "tempestade";
    if (path.indexOf("/ancora") >= 0) return "ancora";
    if (path.indexOf("/origem") >= 0) return "origem";
    return en ? "en-home" : "home";
  }

  var KEY = routeKey();
  var EN = KEY.indexOf("en-") === 0 || isEn();
  var DATA = (window.TexugoPages && window.TexugoPages.pages[KEY]) || null;
  if (!DATA) return;

  var UI = EN ? {
    name: "Badger", tip: "Tip for this section", map: "Quick page map", read: "Comfortable reading",
    compass: "Garden compass", ask: "Ask the Badger", prev: "Previous tip", next: "Next tip",
    save: "Save my place", go: "Go to saved place", clear: "Clear", saved: "Place saved",
    smaller: "A−", bigger: "A+", focus: "Line focus", contrast: "High contrast", motion: "Page motion",
    home: "Home", panel: "Panel", prevCh: "Previous", nextCh: "Next", close: "Close panel",
    hide: "Hide Badger", progress: "Reading", on: "on", off: "off", noMark: "No saved place yet",
    openLabel: "Badger companion — open the panel", sections: "Sections", here: "you are here"
  } : {
    name: "Texugo", tip: "Dica desta seção", map: "Mapa rápido da página", read: "Modo de leitura confortável",
    compass: "Bússola do Jardim", ask: "Pergunte ao Texugo", prev: "Dica anterior", next: "Próxima dica",
    save: "Guardar onde parei", go: "Voltar onde parei", clear: "Apagar", saved: "Lugar guardado",
    smaller: "A−", bigger: "A+", focus: "Foco na linha", contrast: "Alto contraste", motion: "Movimento da página",
    home: "Início", panel: "Painel", prevCh: "Anterior", nextCh: "Próximo", close: "Fechar painel",
    hide: "Esconder o Texugo", progress: "Leitura", on: "ligado", off: "desligado", noMark: "Nenhum lugar guardado ainda",
    openLabel: "Texugo companheiro — abrir o painel", sections: "Seções", here: "você está aqui"
  };

  /* ---------------- sections ---------------- */
  function textOf(el) {
    var c = el.cloneNode(true);
    Array.prototype.forEach.call(c.querySelectorAll("br"), function (br) { br.parentNode.replaceChild(document.createTextNode(" "), br); });
    return (c.textContent || "").replace(/\s+/g, " ").trim();
  }
  function visible(el) {
    if (!el) return false;
    var r = el.getBoundingClientRect();
    return r.width > 0 || r.height > 0 || el.offsetParent !== null;
  }

  var sections = [];
  function buildSections() {
    sections = [];
    var tip;
    if (DATA.sections) {
      Object.keys(DATA.sections).forEach(function (id) {
        var el = document.getElementById(id);
        if (!el) return;
        var h = el.querySelector("h1, h2");
        var label = h ? textOf(h) : id;
        if (id === "inicio" || id === "gate") label = EN ? "Opening" : "Abertura";
        sections.push({ el: el, label: label, tip: DATA.sections[id] });
      });
    }
    if (DATA.headings) {
      var hs = Array.prototype.slice.call(document.querySelectorAll("h2"));
      DATA.headings.forEach(function (pair) {
        for (var i = 0; i < hs.length; i++) {
          if (textOf(hs[i]).indexOf(pair[0]) >= 0 && !sections.some(function (s) { return s.el === hs[i]; })) {
            sections.push({ el: hs[i], label: textOf(hs[i]), tip: pair[1] });
            break;
          }
        }
      });
    }
    if (DATA.selectors) {
      DATA.selectors.forEach(function (t) {
        var el = document.querySelector(t[0]);
        if (el) sections.push({ el: el, label: t[1], tip: t[2] });
      });
    }
    sections = sections.filter(function (s) { return visible(s.el); });
    sections.forEach(function (s, i) {
      s.top = s.el.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0);
      s.i = i;
    });
    sections.sort(function (a, b) { return a.top - b.top; });
  }

  function currentIndex() {
    if (!sections.length) return -1;
    var y = (window.scrollY || window.pageYOffset || 0) + window.innerHeight * 0.35;
    var idx = 0;
    for (var i = 0; i < sections.length; i++) {
      var top = sections[i].el.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0);
      if (top <= y) idx = i; else break;
    }
    return idx;
  }

  function progressPct() {
    var doc = document.documentElement;
    var max = Math.max(1, (doc.scrollHeight || 0) - window.innerHeight);
    return Math.max(0, Math.min(100, Math.round(((window.scrollY || window.pageYOffset || 0) / max) * 100)));
  }

  /* ---------------- reading aids ---------------- */
  var fsLevel = parseInt(lsGet(LS.fs) || "0", 10) || 0;
  function applyFs() {
    fsLevel = Math.max(-2, Math.min(4, fsLevel));
    var root = document.documentElement;
    if (fsLevel === 0) root.style.fontSize = "";
    else root.style.fontSize = (100 + fsLevel * 8) + "%";
    lsSet(LS.fs, String(fsLevel));
    var out = panel && panel.querySelector("[data-txg-fs]");
    if (out) out.textContent = (100 + fsLevel * 8) + "%";
  }

  var focusOn = lsGet(LS.focus) === "1";
  var focusEl = null, focusY = 0;
  function applyFocus() {
    if (focusOn && !focusEl) {
      focusEl = document.createElement("div");
      focusEl.className = "txg-focus";
      focusEl.setAttribute("aria-hidden", "true");
      document.body.appendChild(focusEl);
      focusY = window.innerHeight * 0.42;
      placeFocus();
    }
    if (focusEl) focusEl.hidden = !focusOn;
    lsSet(LS.focus, focusOn ? "1" : "0");
  }
  function placeFocus() {
    if (focusEl && focusOn) focusEl.style.setProperty("--txg-fy", Math.round(focusY) + "px");
  }
  window.addEventListener("pointermove", function (e) {
    if (!focusOn) return;
    if (e.target && e.target.closest && e.target.closest(".txg-panel, .txc-root")) return;
    focusY = e.clientY; placeFocus();
  }, { passive: true });

  var contrastOn = lsGet(LS.contrast) === "1";
  function applyContrast() {
    document.documentElement.classList.toggle("txg-contrast", contrastOn);
    lsSet(LS.contrast, contrastOn ? "1" : "0");
  }

  var stillPref = lsGet(LS.still);
  var stillOn = stillPref === null ? reducedMotion() : stillPref === "1";
  var pausedMedia = [];
  function applyStill() {
    document.documentElement.classList.toggle("txg-still", stillOn);
    try { window.dispatchEvent(new CustomEvent("jardim:motion", { detail: { still: stillOn } })); } catch (e) {}
    var vids = document.querySelectorAll("video");
    if (stillOn) {
      Array.prototype.forEach.call(vids, function (v) { if (!v.paused) { pausedMedia.push(v); v.pause(); } });
      if (document.getAnimations) {
        document.getAnimations().forEach(function (a) {
          var t = a.effect && a.effect.target;
          if (t && t.closest && t.closest(".txc-root, .txg-panel, .txg-whisper")) return;
          try { a.pause(); } catch (e) {}
        });
      }
    } else {
      pausedMedia.forEach(function (v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); });
      pausedMedia = [];
    }
  }

  /* ---------------- panel ---------------- */
  var panel = null, whisper = null, root = null, avatar = null;
  var tipCursor = -1; // index in sections currently shown in tip card
  var followSection = true;
  var lastSection = -2;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function chapterLinks() {
    var order = (window.TexugoPages && window.TexugoPages.order) || [];
    var baseKey = KEY.replace(/^en-/, "");
    var idx = -1;
    for (var i = 0; i < order.length; i++) if (order[i].key === baseKey) idx = i;
    var depth = (location.pathname.replace(/\/index\.html$/, "/").match(/\//g) || []).length - 1;
    var prefix = "";
    for (var d = 0; d < depth; d++) prefix += "../";
    function hrefFor(item) {
      if (!item) return null;
      if (EN) {
        if (item.key === "home") return prefix + "en/index.html";
        if (item.key === "casulo") return prefix + "en/casulo/";
        if (item.key === "fidelitas") return prefix + "en/fidelitas/";
      }
      return prefix + item.href;
    }
    return {
      prefix: prefix,
      prev: idx > 0 ? { href: hrefFor(order[idx - 1]), label: order[idx - 1].label } : null,
      next: idx >= 0 && idx < order.length - 1 ? { href: hrefFor(order[idx + 1]), label: order[idx + 1].label } : null,
      home: prefix + (EN ? "en/index.html" : "index.html"),
      painel: prefix + "painel/"
    };
  }

  function buildPanel() {
    panel = document.createElement("aside");
    panel.className = "txg-panel";
    panel.id = "txg-panel";
    panel.hidden = true;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", UI.name);
    var links = chapterLinks();
    var ask = (DATA.ask || []).map(function (c, i) {
      return '<button type="button" class="txg-chip" data-txg-ask="' + i + '" aria-expanded="false">' + esc(c.q) + '</button>';
    }).join("");
    panel.innerHTML =
      '<header class="txg-head">' +
        '<span class="txg-title"><span class="txg-dot"></span>' + esc(UI.name) + ' <small>' + esc(DATA.label || "") + '</small></span>' +
        '<button type="button" class="txg-x" data-txg="close" aria-label="' + esc(UI.close) + '">×</button>' +
      '</header>' +
      '<div class="txg-body">' +
        '<p class="txg-welcome"></p>' +
        '<section class="txg-card" aria-label="' + esc(UI.tip) + '">' +
          '<div class="txg-card-h"><span>' + esc(UI.tip) + '</span><span class="txg-secname" data-txg-secname></span></div>' +
          '<p class="txg-tip" data-txg-tip aria-live="polite"></p>' +
          '<div class="txg-row">' +
            '<button type="button" class="txg-btn" data-txg="tip-prev">‹ ' + esc(UI.prev) + '</button>' +
            '<span class="txg-count" data-txg-count></span>' +
            '<button type="button" class="txg-btn" data-txg="tip-next">' + esc(UI.next) + ' ›</button>' +
          '</div>' +
        '</section>' +
        '<section class="txg-card" aria-label="' + esc(UI.map) + '">' +
          '<div class="txg-card-h"><span>' + esc(UI.map) + '</span><span data-txg-pct>0%</span></div>' +
          '<div class="txg-bar" aria-hidden="true"><i data-txg-bar></i></div>' +
          '<ol class="txg-toc" data-txg-toc></ol>' +
          '<div class="txg-row">' +
            '<button type="button" class="txg-btn gold" data-txg="save">' + esc(UI.save) + '</button>' +
            '<button type="button" class="txg-btn" data-txg="go">' + esc(UI.go) + '</button>' +
          '</div>' +
          '<p class="txg-note" data-txg-mark></p>' +
        '</section>' +
        '<section class="txg-card" aria-label="' + esc(UI.read) + '">' +
          '<div class="txg-card-h"><span>' + esc(UI.read) + '</span></div>' +
          '<div class="txg-row">' +
            '<button type="button" class="txg-btn" data-txg="fs-down" aria-label="' + (EN ? "Smaller text" : "Diminuir letra") + '">' + UI.smaller + '</button>' +
            '<span class="txg-count" data-txg-fs>100%</span>' +
            '<button type="button" class="txg-btn" data-txg="fs-up" aria-label="' + (EN ? "Bigger text" : "Aumentar letra") + '">' + UI.bigger + '</button>' +
          '</div>' +
          '<div class="txg-row wrap">' +
            '<button type="button" class="txg-toggle" data-txg="focus" aria-pressed="false">' + esc(UI.focus) + '</button>' +
            '<button type="button" class="txg-toggle" data-txg="contrast" aria-pressed="false">' + esc(UI.contrast) + '</button>' +
            '<button type="button" class="txg-toggle" data-txg="still" aria-pressed="false">' + esc(UI.motion) + '</button>' +
          '</div>' +
        '</section>' +
        '<section class="txg-card" aria-label="' + esc(UI.compass) + '">' +
          '<div class="txg-card-h"><span>' + esc(UI.compass) + '</span></div>' +
          '<div class="txg-compass">' +
            (links.prev ? '<a class="txg-btn" href="' + esc(links.prev.href) + '">‹ ' + esc(links.prev.label) + '</a>' : '<span></span>') +
            (links.next ? '<a class="txg-btn gold" href="' + esc(links.next.href) + '">' + esc(links.next.label) + ' ›</a>' : '<span></span>') +
          '</div>' +
          '<div class="txg-row center">' +
            '<a class="txg-btn" href="' + esc(links.home) + '">' + esc(UI.home) + '</a>' +
            (KEY === "painel" ? "" : '<a class="txg-btn" href="' + esc(links.painel) + '">' + esc(UI.panel) + '</a>') +
          '</div>' +
        '</section>' +
        (ask ? '<section class="txg-card" aria-label="' + esc(UI.ask) + '">' +
          '<div class="txg-card-h"><span>' + esc(UI.ask) + '</span></div>' +
          '<div class="txg-chips">' + ask + '</div>' +
          '<p class="txg-answer" data-txg-answer hidden></p>' +
        '</section>' : '') +
        ((DATA.secrets && DATA.secrets.length) ? '<section class="txg-card" aria-label="' + (EN ? "Page secrets" : "Segredos da página") + '">' +
          '<div class="txg-card-h"><span>' + (EN ? "Segredos & interações" : "Segredos & interações") + '</span></div>' +
          '<ul class="txg-secrets">' + DATA.secrets.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + '</ul>' +
        '</section>' : '') +
        '<div class="txg-row center"><button type="button" class="txg-btn ghost" data-txg="hide">' + esc(UI.hide) + '</button></div>' +
      '</div>';
    panel.querySelector(".txg-welcome").textContent = DATA.welcome || "";
    document.body.appendChild(panel);

    var toc = panel.querySelector("[data-txg-toc]");
    sections.forEach(function (s, i) {
      var li = document.createElement("li");
      var b = document.createElement("button");
      b.type = "button";
      b.className = "txg-toc-btn";
      b.textContent = s.label;
      b.setAttribute("data-txg-jump", String(i));
      li.appendChild(b);
      toc.appendChild(li);
    });
    if (!sections.length) toc.innerHTML = "";

    panel.addEventListener("click", onPanelClick);
    updateMarkNote();
    syncToggles();
    applyFs();
  }

  function syncToggles() {
    if (!panel) return;
    function set(name, on, label) {
      var b = panel.querySelector('[data-txg="' + name + '"]');
      if (!b) return;
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.classList.toggle("is-on", on);
    }
    set("focus", focusOn);
    set("contrast", contrastOn);
    var m = panel.querySelector('[data-txg="still"]');
    if (m) {
      m.setAttribute("aria-pressed", stillOn ? "false" : "true");
      m.classList.toggle("is-on", !stillOn);
      m.textContent = UI.motion + ": " + (stillOn ? UI.off : UI.on);
    }
  }

  function showTip(i) {
    if (!panel) return;
    var tipEl = panel.querySelector("[data-txg-tip]");
    var nameEl = panel.querySelector("[data-txg-secname]");
    var countEl = panel.querySelector("[data-txg-count]");
    if (!sections.length) {
      tipEl.textContent = DATA.welcome || "";
      nameEl.textContent = "";
      countEl.textContent = "";
      return;
    }
    i = ((i % sections.length) + sections.length) % sections.length;
    tipCursor = i;
    tipEl.textContent = sections[i].tip;
    nameEl.textContent = sections[i].label;
    countEl.textContent = (i + 1) + "/" + sections.length;
  }

  function updateLive() {
    if (!panel) return;
    var pct = progressPct();
    panel.querySelector("[data-txg-pct]").textContent = pct + "%";
    panel.querySelector("[data-txg-bar]").style.width = pct + "%";
    var cur = currentIndex();
    var btns = panel.querySelectorAll("[data-txg-jump]");
    Array.prototype.forEach.call(btns, function (b) {
      var on = parseInt(b.getAttribute("data-txg-jump"), 10) === cur;
      b.classList.toggle("is-current", on);
      if (on) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
    });
    if (followSection && cur !== lastSection) showTip(cur < 0 ? 0 : cur);
    lastSection = cur;
  }

  function markKey() { return LS.mark + KEY; }
  function updateMarkNote(msg) {
    if (!panel) return;
    var el = panel.querySelector("[data-txg-mark]");
    if (msg) { el.textContent = msg; return; }
    var raw = lsGet(markKey());
    if (!raw) { el.textContent = UI.noMark; return; }
    try {
      var m = JSON.parse(raw);
      el.textContent = UI.saved + (m.label ? ": " + m.label : "") + " (" + (m.pct || 0) + "%)";
    } catch (e) { el.textContent = UI.noMark; }
  }

  function jumpTo(el) {
    if (!el) return;
    var top = el.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0) - 72;
    window.scrollTo({ top: Math.max(0, top), behavior: reducedMotion() || stillOn ? "auto" : "smooth" });
  }

  function onPanelClick(e) {
    var t = e.target.closest("[data-txg], [data-txg-jump], [data-txg-ask]");
    if (!t) return;
    var jump = t.getAttribute("data-txg-jump");
    if (jump !== null) {
      var s = sections[parseInt(jump, 10)];
      if (s) { jumpTo(s.el); followSection = true; showTip(s.i !== undefined ? sections.indexOf(s) : 0); }
      return;
    }
    var ask = t.getAttribute("data-txg-ask");
    if (ask !== null) {
      var ans = panel.querySelector("[data-txg-answer]");
      var wasOpen = t.getAttribute("aria-expanded") === "true";
      Array.prototype.forEach.call(panel.querySelectorAll("[data-txg-ask]"), function (c) { c.setAttribute("aria-expanded", "false"); c.classList.remove("is-on"); });
      if (wasOpen) { ans.hidden = true; return; }
      t.setAttribute("aria-expanded", "true");
      t.classList.add("is-on");
      ans.textContent = (DATA.ask[parseInt(ask, 10)] || {}).a || "";
      ans.hidden = false;
      react("happy");
      return;
    }
    var act = t.getAttribute("data-txg");
    if (act === "close") { closePanel(); avatar && avatar.focus(); }
    else if (act === "tip-next") { followSection = false; showTip(tipCursor + 1); }
    else if (act === "tip-prev") { followSection = false; showTip(tipCursor - 1); }
    else if (act === "save") {
      var cur = currentIndex();
      var m = { y: Math.round(window.scrollY || window.pageYOffset || 0), pct: progressPct(), label: cur >= 0 ? sections[cur].label : "" };
      lsSet(markKey(), JSON.stringify(m));
      updateMarkNote();
      react("happy");
    } else if (act === "go") {
      var raw = lsGet(markKey());
      if (!raw) { updateMarkNote(UI.noMark); return; }
      try {
        var mk = JSON.parse(raw);
        window.scrollTo({ top: mk.y || 0, behavior: reducedMotion() || stillOn ? "auto" : "smooth" });
      } catch (err) {}
    } else if (act === "fs-down") { fsLevel--; applyFs(); }
    else if (act === "fs-up") { fsLevel++; applyFs(); }
    else if (act === "focus") { focusOn = !focusOn; applyFocus(); syncToggles(); }
    else if (act === "contrast") { contrastOn = !contrastOn; applyContrast(); syncToggles(); }
    else if (act === "still") { stillOn = !stillOn; lsSet(LS.still, stillOn ? "1" : "0"); applyStill(); syncToggles(); }
    else if (act === "hide") {
      closePanel();
      if (root) { root.classList.add("is-min"); lsSet("jardim_texugo_clippy_min", "1"); }
    }
  }

  function openPanel() {
    if (!panel) buildPanel();
    buildSections();
    var toc = panel.querySelector("[data-txg-toc]");
    if (toc.children.length !== sections.length) {
      toc.innerHTML = "";
      sections.forEach(function (s, i) {
        var li = document.createElement("li");
        var b = document.createElement("button");
        b.type = "button"; b.className = "txg-toc-btn"; b.textContent = s.label;
        b.setAttribute("data-txg-jump", String(i));
        li.appendChild(b); toc.appendChild(li);
      });
    }
    followSection = true;
    lastSection = -2;
    panel.hidden = false;
    panel.classList.remove("is-in");
    void panel.offsetWidth;
    panel.classList.add("is-in");
    if (avatar) avatar.setAttribute("aria-expanded", "true");
    if (root) root.classList.add("txg-open");
    hideWhisper();
    var old = root && root.querySelector(".txc-bubble");
    if (old) old.hidden = true;
    updateLive();
  }
  function closePanel() {
    if (!panel) return;
    panel.hidden = true;
    if (avatar) avatar.setAttribute("aria-expanded", "false");
    if (root) root.classList.remove("txg-open");
  }
  function togglePanel() {
    if (panel && !panel.hidden) closePanel(); else openPanel();
  }

  /* ---------------- whisper (small speech) ---------------- */
  var whisperTimer = 0;
  function showWhisper(html, ms) {
    if (!whisper) {
      whisper = document.createElement("div");
      whisper.className = "txg-whisper";
      whisper.setAttribute("role", "status");
      document.body.appendChild(whisper);
    }
    whisper.innerHTML = html;
    whisper.hidden = false;
    if (whisperTimer) clearTimeout(whisperTimer);
    if (ms) whisperTimer = setTimeout(hideWhisper, ms);
  }
  function hideWhisper() { if (whisper) whisper.hidden = true; }

  function react(pose) {
    if (!root || reducedMotion()) return;
    root.setAttribute("data-pose", pose);
    setTimeout(function () { if (root && root.getAttribute("data-pose") === pose) root.setAttribute("data-pose", "idle"); }, 1100);
  }

  /* ---------------- organic reactions ---------------- */
  var petIdx = 0;
  function pet() {
    var pets = DATA.pets || [];
    react("happy");
    if (panel && !panel.hidden) {
      var w = panel.querySelector(".txg-welcome");
      if (pets.length && w) {
        w.textContent = pets[petIdx % pets.length];
        petIdx++;
        w.classList.remove("is-pet"); void w.offsetWidth; w.classList.add("is-pet");
      }
    }
  }

  var idleTimer = 0;
  function resetIdle() {
    if (root) root.classList.remove("txg-idle");
    if (idleTimer) clearTimeout(idleTimer);
    idleTimer = setTimeout(function () { if (root) root.classList.add("txg-idle"); }, 9000);
  }

  var endShown = false;
  var lastY = 0, scrollStop = 0;
  function onScroll() {
    var y = window.scrollY || window.pageYOffset || 0;
    if (root && !reducedMotion()) {
      root.classList.toggle("txg-down", y > lastY + 2);
      root.classList.toggle("txg-up", y < lastY - 2);
      if (scrollStop) clearTimeout(scrollStop);
      scrollStop = setTimeout(function () { if (root) root.classList.remove("txg-down", "txg-up"); }, 260);
    }
    lastY = y;
    if (panel && !panel.hidden) updateLive();
    else {
      var cur = currentIndex();
      if (cur !== lastSection && cur >= 0 && lastSection >= 0 && sections[cur]) {
        // subtle section change: ear twitch via pose
        if (root && !reducedMotion()) { root.classList.remove("txg-twitch"); void root.offsetWidth; root.classList.add("txg-twitch"); }
      }
      lastSection = cur;
    }
    resetIdle();
    if (!endShown && progressPct() >= 97 && y > 200) {
      endShown = true;
      var links = chapterLinks();
      var html = '<span>' + esc(DATA.end || "") + '</span>';
      if (links.next) html += ' <a class="txg-whisper-link" href="' + esc(links.next.href) + '">' + esc(links.next.label) + ' ›</a>';
      html += ' <button type="button" class="txg-whisper-x" aria-label="' + esc(UI.close) + '">×</button>';
      if (!(panel && !panel.hidden)) {
        showWhisper(html, 12000);
        react("happy");
      }
    }
  }

  /* ---------------- mount ---------------- */
  function attach() {
    root = document.querySelector(".txc-root");
    if (!root) return false;
    avatar = root.querySelector(".txc-avatar-btn");
    if (!avatar) return false;
    root.classList.add("txg-companion");
    avatar.setAttribute("aria-haspopup", "dialog");
    avatar.setAttribute("aria-controls", "txg-panel");
    avatar.setAttribute("aria-expanded", "false");
    avatar.setAttribute("aria-label", UI.openLabel);
    avatar.setAttribute("title", UI.name);

    var downAt = null;
    avatar.addEventListener("pointerdown", function (e) { downAt = { x: e.clientX, y: e.clientY }; }, true);
    avatar.addEventListener("pointerup", function (e) {
      if (root.classList.contains("is-roaming-gag")) return;
      var moved = downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 6;
      downAt = null;
      if (moved) return;
      e.stopImmediatePropagation();
      if (root.classList.contains("is-min")) {
        root.classList.remove("is-min");
        lsSet("jardim_texugo_clippy_min", "0");
      }
      var wasOpen = panel && !panel.hidden;
      togglePanel();
      if (wasOpen) pet(); else react("happy");
    }, true);
    avatar.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (root.classList.contains("is-min")) { root.classList.remove("is-min"); lsSet("jardim_texugo_clippy_min", "0"); }
        togglePanel();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && panel && !panel.hidden) { closePanel(); avatar.focus(); }
    });
    document.addEventListener("pointerdown", function (e) {
      if (!panel || panel.hidden) return;
      if (panel.contains(e.target) || root.contains(e.target)) return;
      closePanel();
    }, true);
    document.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest(".txg-whisper-x")) hideWhisper();
    });

    buildSections();
    applyFs(); applyFocus(); applyContrast(); applyStill();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", function () { buildSections(); if (panel && !panel.hidden) updateLive(); }, { passive: true });
    ["pointerdown", "keydown", "touchstart"].forEach(function (ev) { window.addEventListener(ev, resetIdle, { passive: true }); });
    resetIdle();

    // greeting once per session per page
    var seenKey = LS.seen + KEY;
    var seen = false;
    try { seen = sessionStorage.getItem(seenKey) === "1"; } catch (e) {}
    if (!seen && !root.classList.contains("is-min")) {
      try { sessionStorage.setItem(seenKey, "1"); } catch (e) {}
      setTimeout(function () {
        if (panel && !panel.hidden) return;
        if (root.classList.contains("is-roaming-gag")) return;
        showWhisper('<span>' + esc(DATA.welcome || "") + '</span> <button type="button" class="txg-whisper-x" aria-label="' + esc(UI.close) + '">×</button>', 8000);
      }, 1400);
    }
    // offer saved place
    var raw = lsGet(markKey());
    if (raw) {
      try {
        var mk = JSON.parse(raw);
        if (mk.y > 300 && (window.scrollY || 0) < 50) {
          setTimeout(function () {
            if (panel && !panel.hidden) return;
            showWhisper('<span>' + esc(UI.saved) + (mk.label ? ": " + esc(mk.label) : "") + '</span> <button type="button" class="txg-whisper-link" data-txg-resume="1">' + esc(UI.go) + '</button> <button type="button" class="txg-whisper-x" aria-label="' + esc(UI.close) + '">×</button>', 10000);
          }, seen ? 1200 : 9800);
        }
      } catch (e) {}
    }
    document.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest("[data-txg-resume]")) {
        try { var mk2 = JSON.parse(lsGet(markKey()) || "{}"); window.scrollTo({ top: mk2.y || 0, behavior: reducedMotion() ? "auto" : "smooth" }); } catch (err) {}
        hideWhisper();
      }
    });
    return true;
  }

  function waitForRoot(tries) {
    if (attach()) return;
    if (tries > 80) return;
    setTimeout(function () { waitForRoot(tries + 1); }, 100);
  }

  function boot() {
    // apply saved reading aids even before the panel opens
    applyFs(); applyContrast();
    waitForRoot(0);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  window.TexugoPanel = { open: openPanel, close: closePanel, key: KEY };
})();
