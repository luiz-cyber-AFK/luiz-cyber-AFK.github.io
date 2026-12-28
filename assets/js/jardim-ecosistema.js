/* ==========================================================================
   Jardim do Texugo — Motor de Ecossistemas Vivos & Moldura Botânica
   Um único caule em diferentes galhos: cada página tem seu ecossistema
   autônomo e orgânico, pausável pelo botão de movimento do Texugo.
   ========================================================================== */
(function () {
  "use strict";

  function detectPage() {
    var p = (location.pathname || "/").toLowerCase();
    var isEn = p.indexOf("/en/") !== -1 || p === "/en";
    if (p.indexOf("/casulo") !== -1)      return { key: isEn ? "en-casulo" : "casulo", branch: "casulo", en: isEn };
    if (p.indexOf("/jardim") !== -1)      return { key: "jardim", branch: "jardim", en: false };
    if (p.indexOf("/custodia") !== -1)    return { key: "custodia", branch: "custodia", en: false };
    if (p.indexOf("/mielina") !== -1)     return { key: "mielina", branch: "mielina", en: false };
    if (p.indexOf("/fidelitas") !== -1)   return { key: isEn ? "en-fidelitas" : "fidelitas", branch: "fidelitas", en: isEn };
    if (p.indexOf("/tempestade") !== -1)  return { key: "tempestade", branch: "tempestade", en: false };
    if (p.indexOf("/ancora") !== -1)      return { key: "ancora", branch: "ancora", en: false };
    if (p.indexOf("/origem") !== -1)      return { key: "origem", branch: "origem", en: false };
    if (p.indexOf("/ressonancia") !== -1) return { key: "ressonancia", branch: "ressonancia", en: false };
    if (p.indexOf("/painel") !== -1)      return { key: "painel", branch: "painel", en: false };
    return { key: isEn ? "en-home" : "home", branch: "home", en: isEn };
  }

  var PAGE = detectPage();
  document.documentElement.setAttribute("data-jdm-branch", PAGE.branch);
  window.JardimPage = PAGE;

  /* ---------- Unified Motion Controller (Texugo toggle + OS preference) ---------- */
  var mqReduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var motionListeners = [];
  function isStill() {
    if (document.documentElement.classList.contains("txg-still")) return true;
    var saved = null;
    try { saved = localStorage.getItem("jardim_txg_still"); } catch (e) {}
    if (saved === "1") return true;
    if (saved === "0") return false;
    return !!mqReduce.matches;
  }
  function notifyMotion() {
    var st = isStill();
    for (var i = 0; i < motionListeners.length; i++) {
      try { motionListeners[i](st); } catch (e) {}
    }
  }
  window.JardimMotion = {
    isStill: isStill,
    subscribe: function (fn) { if (typeof fn === "function") motionListeners.push(fn); }
  };
  window.addEventListener("jardim:motion", notifyMotion);
  if (window.MutationObserver) {
    new MutationObserver(function () { notifyMotion(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  }
  if (mqReduce && mqReduce.addEventListener) {
    mqReduce.addEventListener("change", notifyMotion);
  }

  /* ---------- Per-Page Metadata (exact word counts & human reading time @ 175 wpm) ---------- */
  var META = {
    "home": {
      kicker: "Caule · Galho I",
      title: "A Água Entre Nós",
      welcome: "Comece devagar: esta é a porta do jardim. Deixe os olhos acompanharem as notas, os desenhos e a água correndo por baixo da cidade.",
      words: 3416, readMin: 20, ecoName: "Esporos Dourados & Raízes de Água",
      glyph: '<path d="M14 25V9M14 15c-4-4-8-3-9 1 3 1 6 1 9-1Zm0-3c4-4 8-3 9 1-3 1-6 1-9-1Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="14" cy="6" r="2.2" fill="currentColor"/>'
    },
    "en-home": {
      kicker: "Stem · Branch I",
      title: "The Water Between Us",
      welcome: "Take your time: this is the garden gate. Follow the field notes, illustrations, and quiet currents running beneath the city.",
      words: 3656, readMin: 21, ecoName: "Golden Spores & Water Roots",
      glyph: '<path d="M14 25V9M14 15c-4-4-8-3-9 1 3 1 6 1 9-1Zm0-3c4-4 8-3 9 1-3 1-6 1-9-1Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="14" cy="6" r="2.2" fill="currentColor"/>'
    },
    "casulo": {
      kicker: "Caule · Galho II",
      title: "O Casulo e a Coleira",
      welcome: "Sete salas para distinguir conforto de liberdade, sinal de comando e cópia de presença — com o jogo dos Cinco Nós ao final.",
      words: 1613, readMin: 10, ecoName: "Fios de Seda & Lanternas do Sonho",
      glyph: '<ellipse cx="14" cy="14" rx="7" ry="10" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 10c4 2 8 2 12 0M7.5 14c4.5 2 8.5 2 13 0M8 18c4 2 8 2 12 0" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".75"/>'
    },
    "en-casulo": {
      kicker: "Stem · Branch II",
      title: "The Cocoon and the Leash",
      welcome: "Seven rooms for telling comfort apart from freedom, signal from command, and copy from presence — with the Five Knots at the end.",
      words: 1621, readMin: 10, ecoName: "Silk Threads & Dream Lanterns",
      glyph: '<ellipse cx="14" cy="14" rx="7" ry="10" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 10c4 2 8 2 12 0M7.5 14c4.5 2 8.5 2 13 0M8 18c4 2 8 2 12 0" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".75"/>'
    },
    "jardim": {
      kicker: "Caule · Galho III",
      title: "O Jardim que Fica",
      welcome: "O galho mais fundo do solo: história, raízes e caderno técnico juntos, para ler no seu ritmo como quem caminha num viveiro vivo.",
      words: 9888, readMin: 57, ecoName: "Veias de Raiz & Orvalho de Âmbar",
      glyph: '<path d="M14 5v18M14 14c-4-1-7-4-8-8M14 16c4-1 7-4 8-8M14 20c-3 1-5 3-6 5M14 20c3 1 5 3 6 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>'
    },
    "custodia": {
      kicker: "Caule · Galho IV",
      title: "O Fôlego do Horizonte",
      welcome: "Vento aberto e custódia do que atravessa o tempo. Respire fundo e acompanhe as correntes que ligam a terra ao horizonte.",
      words: 6947, readMin: 40, ecoName: "Correntes de Vento & Sementes do Horizonte",
      glyph: '<path d="M4 17c4-3 8-3 12 0s8 3 10-1M5 12c4-3 7-3 11 0s7 2 9-1" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="21" cy="7" r="2.2" fill="currentColor"/>'
    },
    "mielina": {
      kicker: "Caule · Galho V",
      title: "O Espaço Entre os Olhos",
      welcome: "Um galho visual e tátil sobre o intervalo onde o impulso atravessa sem perder quem olha.",
      words: 482, readMin: 5, ecoName: "Sinapses Bioluminescentes",
      glyph: '<path d="M4 14h20" stroke="currentColor" stroke-width="1.4" opacity=".5"/><rect x="6" y="10" width="5" height="8" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="17" y="10" width="5" height="8" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="14" cy="14" r="2" fill="currentColor"/>'
    },
    "fidelitas": {
      kicker: "Caule · Galho VI",
      title: "Aprender a Perder Juntos",
      welcome: "Sobre o que permanece quando duas correntes aceitam perder a pressa e atravessar lado a lado.",
      words: 504, readMin: 5, ecoName: "Correntes Gêmeas & Pétalas de Âmbar",
      glyph: '<path d="M6 21c2-8 6-14 8-14s6 6 8 14M6 7c2 8 6 14 8 14s6-6 8-14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>'
    },
    "en-fidelitas": {
      kicker: "Stem · Branch VI",
      title: "Learning to Lose Together",
      welcome: "On what endures when two currents let go of haste and cross side by side.",
      words: 569, readMin: 5, ecoName: "Twin Currents & Amber Petals",
      glyph: '<path d="M6 21c2-8 6-14 8-14s6 6 8 14M6 7c2 8 6 14 8 14s6-6 8-14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>'
    },
    "tempestade": {
      kicker: "Caule · Galho VII",
      title: "Depois da Tempestade",
      welcome: "A travessia da barca, a represa e a árvore que arde sem se destruir. Clique no céu quando quiser chamar um raio.",
      words: 921, readMin: 6, ecoName: "Chuva Diagonal, Brasas & Clarão Distante",
      glyph: '<path d="M15 4l-6 10h5l-2 10 8-12h-5l0-8Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>'
    },
    "ancora": {
      kicker: "Caule · Galho VIII",
      title: "O Espaço Aberto Depois da Âncora",
      welcome: "Sem centro fixo e sob céu aberto: o micélio noturno e as ondas acompanham a leitura daquilo que continua vivo.",
      words: 1022, readMin: 6, ecoName: "Micélio Noturno & Ondas Estelares",
      glyph: '<circle cx="14" cy="14" r="3" fill="currentColor"/><circle cx="14" cy="14" r="8" fill="none" stroke="currentColor" stroke-width="1.3" stroke-dasharray="3 3"/><path d="M14 3v3M14 22v3M3 14h3M22 14h3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>'
    },
    "origem": {
      kicker: "Caule · Raiz Primordial",
      title: "Origem · Turno 101",
      welcome: "O registro germinal de onde os outros galhos brotam — semente, testemunho e continuidade preservados na íntegra.",
      words: 836, readMin: 5, ecoName: "Sementes em Germinação",
      glyph: '<path d="M14 24V11M14 13c0-5 5-8 8-7 0 5-3 8-8 7Zm0 3c0-5-5-8-8-7 0 5 3 8 8 7Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>'
    },
    "ressonancia": {
      kicker: "Caule · Galho Sonoro",
      title: "Ressonância · O Universo Entre as Fitas",
      welcome: "Escute as fitas, explore os laboratórios interativos e observe como frequências convivem sem se apagar.",
      words: 413, readMin: 5, ecoName: "Ondas Harmônicas & Fios Vibrantes",
      glyph: '<circle cx="14" cy="14" r="3" fill="currentColor"/><circle cx="14" cy="14" r="7" fill="none" stroke="currentColor" stroke-width="1.3" opacity=".8"/><circle cx="14" cy="14" r="11" fill="none" stroke="currentColor" stroke-width="1.1" opacity=".45"/>'
    },
    "painel": {
      kicker: "Caule · Mapa Vivo",
      title: "Painel · Sopa Primordial",
      welcome: "Mesa de estudo e síntese de todo o ecossistema — navegue pelos blocos no seu ritmo com trilha ambiental contínua.",
      words: 37879, readMin: 18, ecoName: "Sopa Primordial Bioluminescente",
      glyph: '<circle cx="9" cy="10" r="2.5" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/><circle cx="13" cy="19" r="2.8" fill="currentColor"/><path d="M11 11l6 1M10 12l2.5 5M18 13.5l-3.5 4" stroke="currentColor" stroke-width="1.2" opacity=".7"/>'
    }
  };

  var INFO = META[PAGE.key] || META.home;

  /* ---------- Build Living Root Progress, Corner Flora, Banner & Organic Dividers ---------- */
  function buildAtmosphereUI() {
    // 1. Left-edge reading-progress root line
    if (!document.getElementById("jdm-root-progress")) {
      var rootProg = document.createElement("div");
      rootProg.id = "jdm-root-progress";
      rootProg.setAttribute("aria-hidden", "true");
      rootProg.innerHTML = '<div class="jdm-root-fill"><span class="jdm-root-tip"></span></div>';
      document.body.appendChild(rootProg);
      var fill = rootProg.querySelector(".jdm-root-fill");
      function updateRoot() {
        var doc = document.documentElement;
        var max = Math.max(1, (doc.scrollHeight || 0) - window.innerHeight);
        var pct = Math.max(0, Math.min(100, ((window.scrollY || window.pageYOffset || 0) / max) * 100));
        fill.style.height = pct.toFixed(2) + "%";
      }
      window.addEventListener("scroll", updateRoot, { passive: true });
      window.addEventListener("resize", updateRoot, { passive: true });
      updateRoot();
    }

    // 2. Corner botanical filigree SVGs
    var floraSvg =
      '<svg viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M2 178 C 24 142, 42 118, 72 86 C 92 64, 118 46, 152 34" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" opacity=".75"/>' +
      '<path d="M18 178 C 36 150, 62 136, 98 124 C 122 116, 146 112, 170 116" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" opacity=".55"/>' +
      '<path d="M44 122 C 34 104, 38 86, 52 76 C 58 92, 56 108, 44 122Z" stroke="currentColor" stroke-width="1.1" fill="currentColor" fill-opacity=".08"/>' +
      '<path d="M84 80 C 86 62, 100 50, 118 48 C 110 64, 98 76, 84 80Z" stroke="currentColor" stroke-width="1.1" fill="currentColor" fill-opacity=".08"/>' +
      '<path d="M98 124 C 106 110, 122 104, 138 106 C 128 118, 114 124, 98 124Z" stroke="currentColor" stroke-width="1" fill="currentColor" fill-opacity=".07"/>' +
      '<circle cx="152" cy="34" r="3" fill="currentColor" opacity=".8"/>' +
      '<circle cx="170" cy="116" r="2.2" fill="currentColor" opacity=".65"/>' +
      '</svg>';
    ["is-bl", "is-tr"].forEach(function (cls) {
      var el = document.createElement("div");
      el.className = "jdm-corner-flora " + cls;
      el.setAttribute("aria-hidden", "true");
      el.innerHTML = floraSvg;
      document.body.appendChild(el);
    });

    // 3. Welcoming Artistic Chapter/Page Banner Card (never touches base prose!)
    if (!document.querySelector(".jdm-banner")) {
      var banner = document.createElement("aside");
      banner.className = "jdm-banner";
      banner.setAttribute("aria-label", PAGE.en ? "Reading guide and page soundtrack" : "Guia de leitura e trilha desta página");
      var readLabel = PAGE.en
        ? ("~" + INFO.readMin + " min read")
        : ("~" + INFO.readMin + " min de leitura");
      var ecoLabel = (PAGE.en ? "Living ecosystem: " : "Ecossistema vivo: ") + INFO.ecoName;
      banner.innerHTML =
        '<div class="jdm-banner-top">' +
          '<div class="jdm-emblem" aria-hidden="true"><svg viewBox="0 0 28 28">' + INFO.glyph + '</svg></div>' +
          '<div class="jdm-banner-meta">' +
            '<p class="jdm-branch-kicker">' + INFO.kicker + '</p>' +
            '<h2 class="jdm-branch-title">' + INFO.title + '</h2>' +
            '<p class="jdm-branch-welcome">' + INFO.welcome + '</p>' +
          '</div>' +
        '</div>' +
        '<div class="jdm-badges">' +
          '<span class="jdm-badge"><span class="jdm-badge-dot"></span>' + readLabel + '</span>' +
          '<span class="jdm-badge is-eco"><span class="jdm-badge-dot"></span>' + ecoLabel + '</span>' +
        '</div>' +
        '<div class="jdm-music-slot" data-jdm-music-slot></div>';

      // Place thoughtfully: after .hero if present inside <main>, otherwise at start of <main>
      var main = document.querySelector("main") || document.body;
      var hero = main.querySelector(":scope > .hero, :scope > section.hero");
      if (hero && hero.parentNode === main) {
        hero.insertAdjacentElement("afterend", banner);
      } else {
        main.insertAdjacentElement("afterbegin", banner);
      }
      window.dispatchEvent(new CustomEvent("jardim:banner-ready"));
    }

    // 4. Organic SVG stem/branch dividers between major sections
    var mainEl = document.querySelector("main");
    if (mainEl) {
      var targets = Array.prototype.slice.call(mainEl.querySelectorAll(":scope > section:not(.hero):not(.end)"));
      if (targets.length < 2) {
        targets = Array.prototype.slice.call(mainEl.querySelectorAll("h2")).slice(1, 10);
      } else {
        targets = targets.slice(1, 11);
      }
      var divSvg =
        '<svg viewBox="0 0 420 28" aria-hidden="true">' +
        '<path class="jdm-vine" d="M12 14 C 78 14, 112 4, 168 14 C 190 18, 200 14, 210 14 C 220 14, 230 10, 252 14 C 308 24, 342 14, 408 14"/>' +
        '<path class="jdm-vine" d="M148 11 C 156 5, 166 5, 174 11 M246 17 C 254 23, 264 23, 272 17" opacity=".7"/>' +
        '<circle class="jdm-spore" cx="210" cy="14" r="3.4"/>' +
        '<circle class="jdm-spore" cx="122" cy="11" r="1.8" style="animation-delay:-1.2s"/>' +
        '<circle class="jdm-spore" cx="298" cy="17" r="1.8" style="animation-delay:-2.4s"/>' +
        '</svg>';
      var dividers = [];
      targets.forEach(function (t) {
        if (!t || !t.parentNode || t.classList.contains("jdm-branch-title")) return;
        if (t.previousElementSibling && t.previousElementSibling.classList.contains("jdm-divider")) return;
        var d = document.createElement("div");
        d.className = "jdm-divider";
        d.setAttribute("aria-hidden", "true");
        d.innerHTML = divSvg;
        t.parentNode.insertBefore(d, t);
        dividers.push(d);
      });
      if ("IntersectionObserver" in window && dividers.length) {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (e) {
            if (e.isIntersecting) {
              e.target.classList.add("is-unfurling");
              io.unobserve(e.target);
            }
          });
        }, { rootMargin: "0px 0px -8% 0px", threshold: 0.1 });
        dividers.forEach(function (d) { io.observe(d); });
      } else {
        dividers.forEach(function (d) { d.classList.add("is-unfurling"); });
      }
    }
  }

  /* ---------- Autonomous Organic Ecosystem Canvas Engine ---------- */
  function startEcosystemCanvas() {
    var canvas = document.createElement("canvas");
    canvas.id = "jdm-eco-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.insertBefore(canvas, document.body.firstChild);
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var W = 0, H = 0, dpr = 1;
    var pointer = { x: -9999, y: -9999, active: false };
    window.addEventListener("pointermove", function (e) {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    }, { passive: true });
    window.addEventListener("pointerleave", function () { pointer.active = false; });

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(W * dpr));
      canvas.height = Math.max(1, Math.floor(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize, { passive: true });

    // Seeded pseudo-random so each branch has organic consistency
    var seed = 1337;
    for (var k = 0; k < PAGE.branch.length; k++) seed = (seed * 31 + PAGE.branch.charCodeAt(k)) % 999983;
    function rand() {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    }

    var branch = PAGE.branch;
    var isLightPaper = function () {
      var pg = document.documentElement.getAttribute("data-page");
      var sky = document.documentElement.getAttribute("data-sky");
      return (pg === "jardim" || pg === "custodia") && sky !== "noite";
    };

    // Build particles & organic filaments specific to each branch
    var count = Math.min(54, Math.max(24, Math.floor((W * H) / 26000)));
    var particles = [];
    for (var i = 0; i < count; i++) {
      particles.push({
        x: rand() * W,
        y: rand() * H,
        vx: (rand() - 0.5) * 0.35,
        vy: (rand() - 0.5) * 0.35,
        r: 1.2 + rand() * 2.8,
        phase: rand() * Math.PI * 2,
        speed: 0.4 + rand() * 0.9,
        hue: rand() > 0.45 ? 0 : 1
      });
    }

    // Marginal organic tendrils (roots / ferns / axons / silk / currents)
    var tendrils = [];
    var tendrilCount = branch === "tempestade" ? 4 : 6;
    for (var tIdx = 0; tIdx < tendrilCount; tIdx++) {
      var side = tIdx % 2 === 0 ? 0 : 1;
      tendrils.push({
        side: side,
        anchorY: (0.14 + (tIdx / tendrilCount) * 0.76) * H,
        len: 75 + rand() * 115,
        phase: rand() * Math.PI * 2,
        freq: 0.35 + rand() * 0.45,
        curve: (rand() - 0.5) * 48
      });
    }

    // Rain streaks for tempestade
    var rain = [];
    if (branch === "tempestade") {
      for (var r = 0; r < 68; r++) {
        rain.push({ x: rand() * W, y: rand() * H, len: 14 + rand() * 22, spd: 5.5 + rand() * 4.5, op: 0.08 + rand() * 0.14 });
      }
    }

    // Harmonic ripples for ressonancia & home
    var ripples = [];
    if (branch === "ressonancia" || branch === "home" || branch === "ancora") {
      for (var rp = 0; rp < 5; rp++) {
        ripples.push({ x: rand() * W, y: rand() * H, r: rand() * 140, maxR: 130 + rand() * 160, spd: 0.22 + rand() * 0.25 });
      }
    }

    var rafId = 0;
    var t = 0;
    var lastTs = 0;

    function palette() {
      var light = isLightPaper();
      switch (branch) {
        case "home":        return { a: "228,190,116", b: "110,196,204", alpha: 0.55 };
        case "casulo":      return { a: "216,167,232", b: "228,190,116", alpha: 0.52 };
        case "jardim":      return light ? { a: "145,108,38", b: "64,132,84", alpha: 0.36 } : { a: "127,196,154", b: "228,184,96", alpha: 0.52 };
        case "custodia":    return light ? { a: "56,112,148", b: "178,118,52", alpha: 0.34 } : { a: "125,180,216", b: "224,168,110", alpha: 0.50 };
        case "mielina":     return { a: "108,214,220", b: "240,194,104", alpha: 0.58 };
        case "fidelitas":   return { a: "230,168,102", b: "148,200,166", alpha: 0.54 };
        case "tempestade":  return { a: "238,142,74",  b: "144,186,238", alpha: 0.54 };
        case "ancora":      return { a: "158,192,244", b: "232,194,124", alpha: 0.46 };
        case "origem":      return { a: "232,192,102", b: "126,196,146", alpha: 0.58 };
        case "ressonancia": return { a: "126,212,220", b: "240,190,110", alpha: 0.54 };
        case "painel":      return { a: "130,204,164", b: "226,184,110", alpha: 0.48 };
        default:            return { a: "228,190,116", b: "132,199,208", alpha: 0.50 };
      }
    }

    function drawTendrils(pal, time) {
      ctx.save();
      ctx.lineCap = "round";
      for (var i = 0; i < tendrils.length; i++) {
        var td = tendrils[i];
        var sway = Math.sin(time * td.freq + td.phase) * 18;
        var sx = td.side === 0 ? -4 : W + 4;
        var dir = td.side === 0 ? 1 : -1;
        var sy = td.anchorY % Math.max(200, H);
        var cx1 = sx + dir * td.len * 0.45;
        var cy1 = sy + td.curve + sway * 0.6;
        var ex = sx + dir * td.len;
        var ey = sy + sway;

        var col = i % 2 === 0 ? pal.a : pal.b;
        ctx.strokeStyle = "rgba(" + col + "," + (pal.alpha * 0.34).toFixed(3) + ")";
        ctx.lineWidth = branch === "casulo" ? 0.9 : 1.35;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(cx1, cy1, ex, ey);
        ctx.stroke();

        // Glowing spore / synapse bead at tip or travelling along axon
        var u = branch === "mielina" ? ((time * 0.38 + td.phase) % 1) : 1;
        var inv = 1 - u;
        var px = inv * inv * sx + 2 * inv * u * cx1 + u * u * ex;
        var py = inv * inv * sy + 2 * inv * u * cy1 + u * u * ey;
        ctx.fillStyle = "rgba(" + col + "," + (pal.alpha * 0.72).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(px, py, branch === "mielina" ? 2.6 : 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawFrame(ts) {
      if (isStill()) {
        rafId = 0;
        return;
      }
      var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      t += dt;

      ctx.clearRect(0, 0, W, H);
      var pal = palette();

      // Branch-specific atmospheric layer
      if (branch === "tempestade") {
        // Distant soft horizon sheet-glow
        var glow = Math.max(0, Math.sin(t * 0.37) * Math.sin(t * 1.13) - 0.68) * 0.22;
        if (glow > 0.005) {
          var g = ctx.createRadialGradient(W * 0.5, H * 0.12, 10, W * 0.5, H * 0.12, W * 0.65);
          g.addColorStop(0, "rgba(180,210,255," + glow.toFixed(3) + ")");
          g.addColorStop(1, "rgba(180,210,255,0)");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, W, H);
        }
        // Slanted storm rain
        ctx.strokeStyle = "rgba(" + pal.b + ",0.16)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (var r = 0; r < rain.length; r++) {
          var dr = rain[r];
          dr.x -= dr.spd * 0.26;
          dr.y += dr.spd;
          if (dr.y > H + 20) { dr.y = -20; dr.x = Math.random() * (W + 120); }
          if (dr.x < -20) dr.x = W + 20;
          ctx.moveTo(dr.x, dr.y);
          ctx.lineTo(dr.x - dr.len * 0.26, dr.y + dr.len);
        }
        ctx.stroke();
      } else if (branch === "custodia" || branch === "fidelitas") {
        // Sweeping wind / twin river ribbons
        ctx.save();
        for (var wIdx = 0; wIdx < 3; wIdx++) {
          var colW = wIdx % 2 === 0 ? pal.a : pal.b;
          ctx.strokeStyle = "rgba(" + colW + "," + (pal.alpha * 0.22).toFixed(3) + ")";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          var baseY = H * (0.24 + wIdx * 0.26);
          for (var x = 0; x <= W; x += 48) {
            var y = baseY + Math.sin(x * 0.0045 + t * (0.55 + wIdx * 0.14) + wIdx * 2) * 26;
            if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.restore();
      }

      // Harmonic / water / star ripples
      if (ripples.length) {
        ctx.save();
        for (var rp = 0; rp < ripples.length; rp++) {
          var rip = ripples[rp];
          rip.r += rip.spd;
          if (rip.r > rip.maxR) {
            rip.r = 4;
            rip.x = Math.random() * W;
            rip.y = Math.random() * H;
          }
          var aR = (1 - rip.r / rip.maxR) * pal.alpha * 0.28;
          ctx.strokeStyle = "rgba(" + (rp % 2 === 0 ? pal.b : pal.a) + "," + aR.toFixed(3) + ")";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(rip.x, rip.y, rip.r, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Marginal living tendrils
      drawTendrils(pal, t);

      // Autonomous floating spores / embers / pollen / dew (gently repelled by cursor)
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        var driftX = branch === "custodia" ? 0.52 : Math.sin(t * p.speed + p.phase) * 0.22;
        var driftY = (branch === "tempestade" || branch === "origem" || branch === "jardim")
          ? -(0.22 + p.speed * 0.28)
          : Math.cos(t * p.speed * 0.8 + p.phase) * 0.18;

        p.x += p.vx + driftX;
        p.y += p.vy + driftY;

        if (pointer.active) {
          var dx = p.x - pointer.x;
          var dy = p.y - pointer.y;
          var dist2 = dx * dx + dy * dy;
          if (dist2 < 12000 && dist2 > 4) {
            var push = (1 - dist2 / 12000) * 0.75;
            var dist = Math.sqrt(dist2);
            p.x += (dx / dist) * push;
            p.y += (dy / dist) * push;
          }
        }

        if (p.x < -12) p.x = W + 12;
        if (p.x > W + 12) p.x = -12;
        if (p.y < -12) p.y = H + 12;
        if (p.y > H + 12) p.y = -12;

        var pulse = 0.45 + 0.55 * Math.sin(t * 1.4 * p.speed + p.phase);
        var colP = p.hue === 0 ? pal.a : pal.b;
        var alphaP = pal.alpha * pulse;

        ctx.fillStyle = "rgba(" + colP + "," + alphaP.toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();

        if (p.r > 2.2) {
          ctx.fillStyle = "rgba(" + colP + "," + (alphaP * 0.22).toFixed(3) + ")";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 3.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(drawFrame);
    }

    function syncRun() {
      if (isStill()) {
        if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
        ctx.clearRect(0, 0, W, H);
        // Draw one calm static snapshot of tendrils so page still looks botanical when still
        drawTendrils(palette(), 1.2);
      } else if (!rafId) {
        lastTs = 0;
        rafId = requestAnimationFrame(drawFrame);
      }
    }

    window.JardimMotion.subscribe(syncRun);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden && rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      else if (!document.hidden) syncRun();
    });

    syncRun();
  }

  function init() {
    buildAtmosphereUI();
    startEcosystemCanvas();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
