/* ==========================================================================
   Texugo Companion — painel compacto por página (Guia · Leitura · Curiosidades)
   Usa o Texugo existente (.txc-root) e funciona tanto em páginas abertas
   diretamente quanto dentro do quadro persistente do cabeçalho (iframe).
   ========================================================================== */
(function () {
  "use strict";
  if (window.TexugoPanel) return;

  var LS = {
    fs: "jardim_texugo_fs",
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
    if (path.indexOf("/ressonancia/placa") >= 0) return "placa";
    if (path.indexOf("/ressonancia") >= 0) return "ressonancia";
    if (path.indexOf("/casulo") >= 0) return en ? "en-casulo" : "casulo";
    if (path.indexOf("/fidelitas") >= 0) return en ? "en-fidelitas" : "fidelitas";
    if (path.indexOf("/abrir") >= 0) return "abrir";
    if (path.indexOf("/jardim") >= 0) return "jardim";
    if (path.indexOf("/custodia") >= 0) return "custodia";
    if (path.indexOf("/mielina") >= 0) return "mielina";
    if (path.indexOf("/tempestade") >= 0) return "tempestade";
    if (path.indexOf("/ancora") >= 0) return "ancora";
    if (path.indexOf("/tronco") >= 0) return "tronco";
    if (path.indexOf("/ponte") >= 0) return "ponte";
    if (path.indexOf("/origem") >= 0) return "origem";
    if (path.indexOf("/painel") >= 0) return "painel";
    return en ? "en-home" : "home";
  }

  var KEY = routeKey();
  var EN = KEY.indexOf("en-") === 0 || isEn();
  var DATA = (window.TexugoPages && window.TexugoPages.pages[KEY]) || null;
  if (!DATA) return;

  var UI = EN ? {
    name: "Badger",
    tabGuide: "Guide",
    tabRead: "Reading",
    tabAsk: "Curiosities",
    tip: "Section tip",
    map: "Page map",
    prev: "Previous",
    next: "Next",
    save: "Save place",
    go: "Go back",
    clear: "Clear",
    saved: "Saved",
    noMark: "No saved place yet",
    textSize: "Text size",
    resetSize: "Reset text size to 100%",
    smaller: "A−",
    bigger: "A+",
    motion: "Page motion",
    motionOn: "ON",
    motionOff: "OFF",
    motionDescOn: "Animations and slow openings run normally.",
    motionDescOff: "Animations paused (skips slow openings like Origem).",
    motionBadgeTitle: "Page motion is off",
    askTitle: "Ask the Badger",
    close: "Close panel",
    hide: "Hide Badger",
    openLabel: "Badger companion — open panel"
  } : {
    name: "Texugo",
    tabGuide: "Guia",
    tabRead: "Leitura",
    tabAsk: "Curiosidades",
    tip: "Dica desta seção",
    map: "Mapa da página",
    prev: "Anterior",
    next: "Próxima",
    save: "Guardar lugar",
    go: "Voltar",
    clear: "Apagar",
    saved: "Guardado",
    noMark: "Nenhum lugar guardado",
    textSize: "Tamanho da letra",
    resetSize: "Voltar tamanho da letra para 100%",
    smaller: "A−",
    bigger: "A+",
    motion: "Movimento da página",
    motionOn: "LIGADO",
    motionOff: "DESLIGADO",
    motionDescOn: "Animações e aberturas rodando normalmente.",
    motionDescOff: "Animações pausadas (acelera aberturas como a da Origem).",
    motionBadgeTitle: "Movimento da página está desligado",
    askTitle: "Pergunte ao Texugo",
    close: "Fechar painel",
    hide: "Esconder o Texugo",
    openLabel: "Texugo companheiro — abrir painel"
  };

  var PRETTY_IDS = EN ? {
    inicio: "Opening",
    gate: "Opening",
    prologo: "Prologue",
    "universe-stage": "3D Universe",
    "jornada-bar": "Journey",
    "sound-labs": "Sound labs"
  } : {
    inicio: "Abertura",
    gate: "Abertura",
    prologo: "Prólogo",
    "universe-stage": "Universo 3D",
    "jornada-bar": "Jornada",
    "sound-labs": "Laboratórios de som"
  };

  function niceId(id) {
    if (PRETTY_IDS[id]) return PRETTY_IDS[id];
    var s = String(id || "").replace(/[-_]+/g, " ").trim();
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
  }

  /* ---------------- sections ---------------- */
  function textOf(el) {
    var c = el.cloneNode(true);
    Array.prototype.forEach.call(c.querySelectorAll("br"), function (br) {
      br.parentNode.replaceChild(document.createTextNode(" "), br);
    });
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
    if (DATA.sections) {
      Object.keys(DATA.sections).forEach(function (id) {
        var el = document.getElementById(id);
        if (!el) return;
        var h = el.querySelector("h1, h2");
        var label = PRETTY_IDS[id] || (h ? textOf(h) : niceId(id));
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
    var rootEl = document.documentElement;
    if (fsLevel === 0) rootEl.style.fontSize = "";
    else rootEl.style.fontSize = (100 + fsLevel * 8) + "%";
    lsSet(LS.fs, String(fsLevel));
    if (panel) {
      var out = panel.querySelector("[data-txg-fs]");
      if (out) out.textContent = (100 + fsLevel * 8) + "%";
      var down = panel.querySelector('[data-txg="fs-down"]');
      var up = panel.querySelector('[data-txg="fs-up"]');
      if (down) down.disabled = fsLevel <= -2;
      if (up) up.disabled = fsLevel >= 4;
    }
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
      if (document.getAnimations) {
        document.getAnimations().forEach(function (a) {
          var t = a.effect && a.effect.target;
          if (t && t.closest && t.closest(".txc-root, .txg-panel, .txg-whisper")) return;
          try { if (a.playState === "paused") a.play(); } catch (e) {}
        });
      }
    }
  }

  /* ---------------- panel ---------------- */
  var panel = null, whisper = null, root = null, avatar = null;
  var tipCursor = -1;
  var followSection = true;
  var lastSection = -2;
  var activeTab = "guide";

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function hasAsk() {
    return !!(DATA.ask && DATA.ask.length);
  }

  function setTab(name) {
    if (name === "ask" && !hasAsk()) name = "guide";
    activeTab = name;
    if (!panel) return;
    Array.prototype.forEach.call(panel.querySelectorAll("[data-txg-tab]"), function (b) {
      var on = b.getAttribute("data-txg-tab") === name;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    Array.prototype.forEach.call(panel.querySelectorAll("[data-txg-pane]"), function (p) {
      p.hidden = p.getAttribute("data-txg-pane") !== name;
    });
  }

  function buildPanel() {
    panel = document.createElement("aside");
    panel.className = "txg-panel";
    panel.id = "txg-panel";
    panel.hidden = true;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", UI.name);

    var askChips = (DATA.ask || []).map(function (c, i) {
      return '<button type="button" class="txg-chip" data-txg-ask="' + i + '" aria-expanded="false">' + esc(c.q) + '</button>';
    }).join("");

    panel.innerHTML =
      '<header class="txg-head">' +
        '<span class="txg-title"><span class="txg-dot"></span><strong>' + esc(UI.name) + '</strong> <small>' + esc(DATA.label || "") + '</small></span>' +
        '<button type="button" class="txg-x" data-txg="close" aria-label="' + esc(UI.close) + '">×</button>' +
      '</header>' +
      '<nav class="txg-tabs" role="tablist" aria-label="' + esc(UI.name) + '">' +
        '<button type="button" class="txg-tab is-active" role="tab" aria-selected="true" data-txg-tab="guide">' + esc(UI.tabGuide) + '</button>' +
        '<button type="button" class="txg-tab" role="tab" aria-selected="false" data-txg-tab="read">' + esc(UI.tabRead) + '<span class="txg-tab-alert" data-txg-motion-dot hidden title="' + esc(UI.motionBadgeTitle) + '"></span></button>' +
        (hasAsk() ? '<button type="button" class="txg-tab" role="tab" aria-selected="false" data-txg-tab="ask">' + esc(UI.tabAsk) + '</button>' : '') +
      '</nav>' +
      '<div class="txg-body">' +
        '<div class="txg-pane" data-txg-pane="guide">' +
          '<section class="txg-card" aria-label="' + esc(UI.tip) + '">' +
            '<div class="txg-card-h"><span>' + esc(UI.tip) + '</span><span class="txg-secname" data-txg-secname></span></div>' +
            '<p class="txg-tip" data-txg-tip aria-live="polite"></p>' +
            '<div class="txg-row" data-txg-tipnav>' +
              '<button type="button" class="txg-btn" data-txg="tip-prev">‹ ' + esc(UI.prev) + '</button>' +
              '<span class="txg-count" data-txg-count></span>' +
              '<button type="button" class="txg-btn" data-txg="tip-next">' + esc(UI.next) + ' ›</button>' +
            '</div>' +
          '</section>' +
          '<section class="txg-card" aria-label="' + esc(UI.map) + '">' +
            '<div class="txg-card-h"><span>' + esc(UI.map) + '</span><span class="txg-pct" data-txg-pct>0%</span></div>' +
            '<div class="txg-bar" aria-hidden="true"><i data-txg-bar></i></div>' +
            '<ol class="txg-toc" data-txg-toc></ol>' +
            '<div class="txg-row txg-mark-row">' +
              '<button type="button" class="txg-btn gold" data-txg="save">' + esc(UI.save) + '</button>' +
              '<button type="button" class="txg-btn" data-txg="go">' + esc(UI.go) + '</button>' +
              '<button type="button" class="txg-btn ghost" data-txg="clear" hidden>' + esc(UI.clear) + '</button>' +
            '</div>' +
            '<p class="txg-note" data-txg-mark></p>' +
          '</section>' +
        '</div>' +
        '<div class="txg-pane" data-txg-pane="read" hidden>' +
          '<section class="txg-card" aria-label="' + esc(UI.textSize) + '">' +
            '<div class="txg-card-h"><span>' + esc(UI.textSize) + '</span></div>' +
            '<div class="txg-fs-row">' +
              '<button type="button" class="txg-btn" data-txg="fs-down" aria-label="' + (EN ? "Smaller text" : "Diminuir letra") + '">' + UI.smaller + '</button>' +
              '<button type="button" class="txg-fs-val" data-txg="fs-reset" title="' + esc(UI.resetSize) + '" data-txg-fs>100%</button>' +
              '<button type="button" class="txg-btn" data-txg="fs-up" aria-label="' + (EN ? "Bigger text" : "Aumentar letra") + '">' + UI.bigger + '</button>' +
            '</div>' +
          '</section>' +
          '<section class="txg-card txg-motion-card" data-txg-motion-card aria-label="' + esc(UI.motion) + '">' +
            '<button type="button" class="txg-switch-row" data-txg="still" role="switch" aria-checked="true">' +
              '<span class="txg-switch-meta">' +
                '<span class="txg-switch-label">' + esc(UI.motion) + '</span>' +
                '<span class="txg-switch-pill" data-txg-motion-pill>' + esc(UI.motionOn) + '</span>' +
              '</span>' +
              '<span class="txg-switch-track" aria-hidden="true"><span class="txg-switch-knob"></span></span>' +
            '</button>' +
            '<p class="txg-note txg-motion-desc" data-txg-motion-desc>' + esc(UI.motionDescOn) + '</p>' +
          '</section>' +
          '<div class="txg-row center">' +
            '<button type="button" class="txg-btn ghost" data-txg="hide">' + esc(UI.hide) + '</button>' +
          '</div>' +
        '</div>' +
        (hasAsk() ? '<div class="txg-pane" data-txg-pane="ask" hidden>' +
          '<p class="txg-welcome"></p>' +
          '<section class="txg-card" aria-label="' + esc(UI.askTitle) + '">' +
            '<div class="txg-card-h"><span>' + esc(UI.askTitle) + '</span></div>' +
            '<div class="txg-chips">' + askChips + '</div>' +
            '<p class="txg-answer" data-txg-answer hidden></p>' +
          '</section>' +
        '</div>' : '') +
      '</div>';

    var welcomeEl = panel.querySelector(".txg-welcome");
    if (welcomeEl) welcomeEl.textContent = DATA.welcome || "";
    document.body.appendChild(panel);

    populateToc();
    panel.addEventListener("click", onPanelClick);
    updateMarkNote();
    syncToggles();
    applyFs();
    setTab(activeTab);
  }

  function populateToc() {
    if (!panel) return;
    var toc = panel.querySelector("[data-txg-toc]");
    if (!toc) return;
    toc.innerHTML = "";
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
    var nav = panel.querySelector("[data-txg-tipnav]");
    if (nav) nav.hidden = sections.length <= 1;
  }

  function syncToggles() {
    if (!panel) return;
    var motionOn = !stillOn;
    var sw = panel.querySelector('[data-txg="still"]');
    var pill = panel.querySelector("[data-txg-motion-pill]");
    var desc = panel.querySelector("[data-txg-motion-desc]");
    var card = panel.querySelector("[data-txg-motion-card]");
    var dot = panel.querySelector("[data-txg-motion-dot]");
    if (sw) {
      sw.setAttribute("aria-checked", motionOn ? "true" : "false");
      sw.classList.toggle("is-on", motionOn);
      sw.classList.toggle("is-off", !motionOn);
    }
    if (card) card.classList.toggle("is-motion-off", !motionOn);
    if (pill) pill.textContent = motionOn ? UI.motionOn : UI.motionOff;
    if (desc) desc.textContent = motionOn ? UI.motionDescOn : UI.motionDescOff;
    if (dot) dot.hidden = motionOn;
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
    var goBtn = panel.querySelector('[data-txg="go"]');
    var clrBtn = panel.querySelector('[data-txg="clear"]');
    var raw = lsGet(markKey());
    if (goBtn) goBtn.disabled = !raw;
    if (clrBtn) clrBtn.hidden = !raw;
    if (msg) { el.textContent = msg; return; }
    if (!raw) { el.textContent = UI.noMark; return; }
    try {
      var m = JSON.parse(raw);
      el.textContent = UI.saved + (m.label ? ": " + m.label : "") + " (" + (m.pct || 0) + "%)";
    } catch (e) { el.textContent = UI.noMark; }
  }

  function jumpTo(el) {
    if (!el) return;
    var embedded = document.documentElement.classList.contains("jardim-embedded");
    var offset = embedded ? 18 : 72;
    var top = el.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0) - offset;
    window.scrollTo({ top: Math.max(0, top), behavior: reducedMotion() || stillOn ? "auto" : "smooth" });
  }

  function onPanelClick(e) {
    var t = e.target.closest("[data-txg], [data-txg-jump], [data-txg-ask], [data-txg-tab]");
    if (!t) return;
    var tab = t.getAttribute("data-txg-tab");
    if (tab) { setTab(tab); return; }

    var jump = t.getAttribute("data-txg-jump");
    if (jump !== null) {
      var idx = parseInt(jump, 10);
      var s = sections[idx];
      if (s) { jumpTo(s.el); followSection = true; showTip(idx); }
      return;
    }

    var ask = t.getAttribute("data-txg-ask");
    if (ask !== null) {
      var ans = panel.querySelector("[data-txg-answer]");
      var wasOpen = t.getAttribute("aria-expanded") === "true";
      Array.prototype.forEach.call(panel.querySelectorAll("[data-txg-ask]"), function (c) {
        c.setAttribute("aria-expanded", "false");
        c.classList.remove("is-on");
      });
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
      var m = {
        y: Math.round(window.scrollY || window.pageYOffset || 0),
        pct: progressPct(),
        label: cur >= 0 ? sections[cur].label : ""
      };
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
    } else if (act === "clear") {
      lsDel(markKey());
      updateMarkNote();
    } else if (act === "fs-down") { fsLevel--; applyFs(); }
    else if (act === "fs-up") { fsLevel++; applyFs(); }
    else if (act === "fs-reset") { fsLevel = 0; applyFs(); }
    else if (act === "still") {
      stillOn = !stillOn;
      lsSet(LS.still, stillOn ? "1" : "0");
      applyStill();
      syncToggles();
    } else if (act === "hide") {
      closePanel();
      if (root) { root.classList.add("is-min"); lsSet("jardim_texugo_clippy_min", "1"); }
    }
  }

  function openPanel() {
    buildSections();
    if (!panel) buildPanel();
    else populateToc();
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
    syncToggles();
    updateMarkNote();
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
    if (!root || reducedMotion() || stillOn) return;
    root.setAttribute("data-pose", pose);
    setTimeout(function () {
      if (root && root.getAttribute("data-pose") === pose) root.setAttribute("data-pose", "idle");
    }, 1100);
  }

  /* ---------------- organic reactions ---------------- */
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
    if (root && !reducedMotion() && !stillOn) {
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
        if (root && !reducedMotion() && !stillOn) {
          root.classList.remove("txg-twitch");
          void root.offsetWidth;
          root.classList.add("txg-twitch");
        }
      }
      lastSection = cur;
    }
    resetIdle();
    if (!endShown && progressPct() >= 97 && y > 200) {
      endShown = true;
      var html = '<span>' + esc(DATA.end || "") + '</span> <button type="button" class="txg-whisper-x" aria-label="' + esc(UI.close) + '">×</button>';
      if (DATA.end && !(panel && !panel.hidden)) {
        showWhisper(html, 10000);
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
      togglePanel();
      if (panel && !panel.hidden) react("happy");
    }, true);
    avatar.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (root.classList.contains("is-min")) {
          root.classList.remove("is-min");
          lsSet("jardim_texugo_clippy_min", "0");
        }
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
    applyFs();
    applyStill();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", function () {
      buildSections();
      if (panel && !panel.hidden) updateLive();
    }, { passive: true });
    ["pointerdown", "keydown", "touchstart"].forEach(function (ev) {
      window.addEventListener(ev, resetIdle, { passive: true });
    });
    resetIdle();

    // Offer saved place when reopening at top of page
    var raw = lsGet(markKey());
    if (raw) {
      try {
        var mk = JSON.parse(raw);
        if (mk.y > 300 && (window.scrollY || 0) < 50) {
          setTimeout(function () {
            if (panel && !panel.hidden) return;
            showWhisper(
              '<span>' + esc(UI.saved) + (mk.label ? ": " + esc(mk.label) : "") + '</span> ' +
              '<button type="button" class="txg-whisper-link" data-txg-resume="1">' + esc(UI.go) + '</button> ' +
              '<button type="button" class="txg-whisper-x" aria-label="' + esc(UI.close) + '">×</button>',
              9000
            );
          }, 1600);
        }
      } catch (e) {}
    }
    document.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest("[data-txg-resume]")) {
        try {
          var mk2 = JSON.parse(lsGet(markKey()) || "{}");
          window.scrollTo({ top: mk2.y || 0, behavior: reducedMotion() || stillOn ? "auto" : "smooth" });
        } catch (err) {}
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
    document.documentElement.classList.remove("txg-contrast");
    applyFs();
    applyStill();
    waitForRoot(0);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  window.TexugoPanel = { open: openPanel, close: closePanel, key: KEY };
})();
