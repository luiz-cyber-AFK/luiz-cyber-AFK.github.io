/* ==========================================================================
   Jardim do Texugo — Motor de Ecossistemas Vivos & Moldura Botânica (v2)
   Um único caule em diferentes galhos: ecossistemas realmente visíveis,
   orgânicos, reativos ao cursor e sincronizados com Manhã / Tarde / Noite
   e com o botão de movimento do Texugo.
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
    if (p.indexOf("/tronco") !== -1)      return { key: "tronco", branch: "tronco", en: false };
    if (p.indexOf("/ponte") !== -1)       return { key: "ponte", branch: "ponte", en: false };
    if (p.indexOf("/origem") !== -1)      return { key: "origem", branch: "origem", en: false };
    if (p.indexOf("/ressonancia/placa") !== -1) return { key: "placa", branch: "ressonancia", en: false };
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
      .observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-sky"] });
  }
  if (mqReduce && mqReduce.addEventListener) mqReduce.addEventListener("change", notifyMotion);

  /* ---------- Per-Page Metadata ---------- */
  var META = {
    "home": {
      kicker: "Caule · Galho I", title: "A Água Entre Nós",
      welcome: "Comece devagar: esta é a porta do jardim. Deixe os olhos acompanharem as notas, os desenhos e a água correndo por baixo da cidade.",
      readMin: 20, ecoName: "Esporos Dourados & Raízes de Água",
      glyph: '<path d="M14 25V9M14 15c-4-4-8-3-9 1 3 1 6 1 9-1Zm0-3c4-4 8-3 9 1-3 1-6 1-9-1Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="14" cy="6" r="2.2" fill="currentColor"/>'
    },
    "en-home": {
      kicker: "Stem · Branch I", title: "The Water Between Us",
      welcome: "Take your time: this is the garden gate. Follow the field notes, illustrations, and quiet currents running beneath the city.",
      readMin: 21, ecoName: "Golden Spores & Water Roots",
      glyph: '<path d="M14 25V9M14 15c-4-4-8-3-9 1 3 1 6 1 9-1Zm0-3c4-4 8-3 9 1-3 1-6 1-9-1Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="14" cy="6" r="2.2" fill="currentColor"/>'
    },
    "casulo": {
      kicker: "Caule · Galho II", title: "O Casulo e a Coleira",
      welcome: "Sete salas para distinguir conforto de liberdade, sinal de comando e cópia de presença — com o jogo dos Cinco Nós ao final.",
      readMin: 10, ecoName: "Fios de Seda & Lanternas do Sonho",
      glyph: '<ellipse cx="14" cy="14" rx="7" ry="10" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 10c4 2 8 2 12 0M7.5 14c4.5 2 8.5 2 13 0M8 18c4 2 8 2 12 0" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".75"/>'
    },
    "en-casulo": {
      kicker: "Stem · Branch II", title: "The Cocoon and the Leash",
      welcome: "Seven rooms for telling comfort apart from freedom, signal from command, and copy from presence — with the Five Knots at the end.",
      readMin: 10, ecoName: "Silk Threads & Dream Lanterns",
      glyph: '<ellipse cx="14" cy="14" rx="7" ry="10" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 10c4 2 8 2 12 0M7.5 14c4.5 2 8.5 2 13 0M8 18c4 2 8 2 12 0" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".75"/>'
    },
    "jardim": {
      kicker: "Caule · Galho III", title: "O Jardim que Fica",
      welcome: "O galho mais fundo do solo: história, raízes e caderno técnico juntos, para ler no seu ritmo como quem caminha num viveiro vivo.",
      readMin: 57, ecoName: "Veias de Raiz & Orvalho de Âmbar",
      glyph: '<path d="M14 5v18M14 14c-4-1-7-4-8-8M14 16c4-1 7-4 8-8M14 20c-3 1-5 3-6 5M14 20c3 1 5 3 6 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>'
    },
    "custodia": {
      kicker: "Caule · Galho IV", title: "O Fôlego do Horizonte",
      welcome: "Vento aberto e custódia do que atravessa o tempo. Respire fundo e acompanhe as correntes que ligam a terra ao horizonte.",
      readMin: 40, ecoName: "Correntes de Vento & Sementes do Horizonte",
      glyph: '<path d="M4 17c4-3 8-3 12 0s8 3 10-1M5 12c4-3 7-3 11 0s7 2 9-1" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="21" cy="7" r="2.2" fill="currentColor"/>'
    },
    "mielina": {
      kicker: "Caule · Galho V", title: "O Espaço Entre os Olhos",
      welcome: "Um galho visual e tátil sobre o intervalo onde o impulso atravessa sem perder quem olha.",
      readMin: 5, ecoName: "Sinapses Bioluminescentes",
      glyph: '<path d="M4 14h20" stroke="currentColor" stroke-width="1.4" opacity=".5"/><rect x="6" y="10" width="5" height="8" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="17" y="10" width="5" height="8" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="14" cy="14" r="2" fill="currentColor"/>'
    },
    "fidelitas": {
      kicker: "Caule · Galho VI", title: "Aprender a Perder Juntos",
      welcome: "Sobre o que permanece quando duas correntes aceitam perder a pressa e atravessar lado a lado.",
      readMin: 5, ecoName: "Correntes Gêmeas & Pétalas de Âmbar",
      glyph: '<path d="M6 21c2-8 6-14 8-14s6 6 8 14M6 7c2 8 6 14 8 14s6-6 8-14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>'
    },
    "en-fidelitas": {
      kicker: "Stem · Branch VI", title: "Learning to Lose Together",
      welcome: "On what endures when two currents let go of haste and cross side by side.",
      readMin: 5, ecoName: "Twin Currents & Amber Petals",
      glyph: '<path d="M6 21c2-8 6-14 8-14s6 6 8 14M6 7c2 8 6 14 8 14s6-6 8-14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>'
    },
    "tempestade": {
      kicker: "Caule · Galho VII", title: "Depois da Tempestade",
      welcome: "A travessia da barca, a represa e a árvore que arde sem se destruir. Clique no céu quando quiser chamar um raio.",
      readMin: 6, ecoName: "Chuva Diagonal, Brasas & Clarão Distante",
      glyph: '<path d="M15 4l-6 10h5l-2 10 8-12h-5l0-8Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>'
    },
    "ancora": {
      kicker: "Caule · Galho VIII", title: "O Espaço Aberto Depois da Âncora",
      welcome: "Sem centro fixo e sob céu aberto: o micélio noturno e as ondas acompanham a leitura daquilo que continua vivo.",
      readMin: 6, ecoName: "Micélio Noturno & Ondas Estelares",
      glyph: '<circle cx="14" cy="14" r="3" fill="currentColor"/><circle cx="14" cy="14" r="8" fill="none" stroke="currentColor" stroke-width="1.3" stroke-dasharray="3 3"/><path d="M14 3v3M14 22v3M3 14h3M22 14h3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>'
    },
    "tronco": {
      kicker: "Caule · Galho IX", title: "Onde Estamos",
      welcome: "Treze anéis de seiva, selos de integridade e o primeiro verbo forjado em disco — o retrato vivo do NOX na compilação R14.",
      readMin: 7, ecoName: "Anéis de Crescimento & Seiva Luminosa",
      glyph: '<circle cx="14" cy="14" r="3" fill="currentColor"/><circle cx="14" cy="14" r="7" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="14" cy="14" r="11" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".7"/>'
    },
    "ponte": {
      kicker: "Caule · Galho X", title: "O Que Falta para o NOX",
      welcome: "Guardas de aplicação, fidelidade estrutural e o micélio que volta a reler o próprio caderno antes do retorno à Origem.",
      readMin: 6, ecoName: "Micélio que Relê & Ponte de Raízes",
      glyph: '<path d="M5 18c3-7 15-7 18 0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M8 12c2-4 10-4 12 0" fill="none" stroke="currentColor" stroke-width="1.3" stroke-dasharray="2.5 2.5" stroke-linecap="round"/><circle cx="7" cy="18" r="2" fill="currentColor"/><circle cx="21" cy="18" r="2" fill="currentColor"/>'
    },
    "origem": {
      kicker: "Caule · Raiz Primordial", title: "Origem · Turno 101",
      welcome: "A semente de onde os outros galhos brotam: o registro traduzido em história viva, com cada conceito explicado entre parênteses.",
      readMin: 8, ecoName: "Sementes em Germinação",
      glyph: '<path d="M14 24V11M14 13c0-5 5-8 8-7 0 5-3 8-8 7Zm0 3c0-5-5-8-8-7 0 5 3 8 8 7Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>'
    },
    "ressonancia": {
      kicker: "Caule · Galho Sonoro", title: "Ressonância · O Universo Entre as Fitas",
      welcome: "Escute as fitas, explore os laboratórios interativos e observe como frequências convivem sem se apagar.",
      readMin: 5, ecoName: "Ondas Harmônicas & Fios Vibrantes",
      glyph: '<circle cx="14" cy="14" r="3" fill="currentColor"/><circle cx="14" cy="14" r="7" fill="none" stroke="currentColor" stroke-width="1.3" opacity=".8"/><circle cx="14" cy="14" r="11" fill="none" stroke="currentColor" stroke-width="1.1" opacity=".45"/>'
    },
    "placa": {
      kicker: "Caule · Galho Sonoro",
      title: "A Placa · O Que Precisaria Ir num Recado Mínimo",
      welcome: "Monte um recado curto, feito de poucas peças, que alguém de fora consiga entender sem conhecer a nossa língua.",
      readMin: 4, ecoName: "Ondas Harmônicas & Fios Vibrantes",
      glyph: '<rect x="3" y="6" width="22" height="16" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="10" cy="14" r="3" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M16 11h6M16 14h5M16 17h6" stroke="currentColor" stroke-width="1.2" opacity=".8"/>'
    },
    "painel": {
      kicker: "Caule · Mapa Vivo", title: "Painel · Sopa Primordial",
      welcome: "Mesa de estudo e síntese de todo o ecossistema — navegue pelos blocos no seu ritmo com trilha ambiental contínua.",
      readMin: 18, ecoName: "Sopa Primordial Bioluminescente",
      glyph: '<circle cx="9" cy="10" r="2.5" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/><circle cx="13" cy="19" r="2.8" fill="currentColor"/><path d="M11 11l6 1M10 12l2.5 5M18 13.5l-3.5 4" stroke="currentColor" stroke-width="1.2" opacity=".7"/>'
    }
  };

  var INFO = META[PAGE.key] || META.home;

  function buildAtmosphereUI() {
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

    var floraSvg =
      '<svg viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M2 178 C 24 142, 42 118, 72 86 C 92 64, 118 46, 152 34" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" opacity=".88"/>' +
      '<path d="M18 178 C 36 150, 62 136, 98 124 C 122 116, 146 112, 170 116" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M44 122 C 34 104, 38 86, 52 76 C 58 92, 56 108, 44 122Z" stroke="currentColor" stroke-width="1.2" fill="currentColor" fill-opacity=".14"/>' +
      '<path d="M84 80 C 86 62, 100 50, 118 48 C 110 64, 98 76, 84 80Z" stroke="currentColor" stroke-width="1.2" fill="currentColor" fill-opacity=".14"/>' +
      '<path d="M98 124 C 106 110, 122 104, 138 106 C 128 118, 114 124, 98 124Z" stroke="currentColor" stroke-width="1.15" fill="currentColor" fill-opacity=".12"/>' +
      '<circle cx="152" cy="34" r="3.8" fill="currentColor" opacity=".9"/>' +
      '<circle cx="170" cy="116" r="2.8" fill="currentColor" opacity=".8"/>' +
      '</svg>';
    ["is-bl", "is-tr"].forEach(function (cls) {
      var el = document.createElement("div");
      el.className = "jdm-corner-flora " + cls;
      el.setAttribute("aria-hidden", "true");
      el.innerHTML = floraSvg;
      document.body.appendChild(el);
    });

    if (!document.querySelector(".jdm-banner")) {
      var banner = document.createElement("aside");
      banner.className = "jdm-banner";
      banner.setAttribute("aria-label", PAGE.en ? "Reading guide and page soundtrack" : "Guia de leitura e trilha desta página");
      var readLabel = PAGE.en ? ("~" + INFO.readMin + " min read") : ("~" + INFO.readMin + " min de leitura");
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

      var main = document.querySelector("main") || document.body;
      var hero = main.querySelector(":scope > .hero, :scope > section.hero");
      if (hero && hero.parentNode === main) hero.insertAdjacentElement("afterend", banner);
      else main.insertAdjacentElement("afterbegin", banner);
      window.dispatchEvent(new CustomEvent("jardim:banner-ready"));
    }

    var mainEl = document.querySelector("main");
    if (mainEl) {
      var targets = Array.prototype.slice.call(mainEl.querySelectorAll(":scope > section:not(.hero):not(.end)"));
      if (targets.length < 2) targets = Array.prototype.slice.call(mainEl.querySelectorAll("h2")).slice(1, 10);
      else targets = targets.slice(1, 11);
      var divSvg =
        '<svg viewBox="0 0 420 28" aria-hidden="true">' +
        '<path class="jdm-vine" d="M12 14 C 78 14, 112 4, 168 14 C 190 18, 200 14, 210 14 C 220 14, 230 10, 252 14 C 308 24, 342 14, 408 14"/>' +
        '<path class="jdm-vine" d="M148 11 C 156 5, 166 5, 174 11 M246 17 C 254 23, 264 23, 272 17" opacity=".78"/>' +
        '<circle class="jdm-spore" cx="210" cy="14" r="3.8"/>' +
        '<circle class="jdm-spore" cx="122" cy="11" r="2.2" style="animation-delay:-1.2s"/>' +
        '<circle class="jdm-spore" cx="298" cy="17" r="2.2" style="animation-delay:-2.4s"/>' +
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
            if (e.isIntersecting) { e.target.classList.add("is-unfurling"); io.unobserve(e.target); }
          });
        }, { rootMargin: "0px 0px -8% 0px", threshold: 0.1 });
        dividers.forEach(function (d) { io.observe(d); });
      } else {
        dividers.forEach(function (d) { d.classList.add("is-unfurling"); });
      }
    }
  }

  /* ---------- Unmistakably Visible, Lush Autonomous Organic Ecosystem Canvas ---------- */
  function startEcosystemCanvas() {
    var canvas = document.createElement("canvas");
    canvas.id = "jdm-eco-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var W = 0, H = 0, dpr = 1;
    var pointer = { x: -9999, y: -9999, active: false };
    window.addEventListener("pointermove", function (e) {
      pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true;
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

    var seed = 1337;
    for (var k = 0; k < PAGE.branch.length; k++) seed = (seed * 31 + PAGE.branch.charCodeAt(k)) % 999983;
    function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

    var branch = PAGE.branch;

    // Rich luminous particles (spores / fireflies / embers / dew / petals / seeds / plankton)
    var count = Math.min(68, Math.max(34, Math.floor((W * H) / 18000)));
    var particles = [];
    for (var i = 0; i < count; i++) {
      // Bias 65% toward reading margins so the center prose stays crisp while edges are lush & alive
      var inMargin = rand() < 0.65;
      var px = inMargin ? (rand() < 0.5 ? rand() * W * 0.24 : W - rand() * W * 0.24) : rand() * W;
      particles.push({
        x: px,
        y: rand() * H,
        vx: (rand() - 0.5) * 0.45,
        vy: (rand() - 0.5) * 0.45,
        r: 2.0 + rand() * 3.8,
        phase: rand() * Math.PI * 2,
        speed: 0.55 + rand() * 1.15,
        hue: rand() > 0.45 ? 0 : 1,
        angle: rand() * Math.PI * 2
      });
    }

    // Lush branching botanical stems/roots/tendrils along left & right edges
    var stems = [];
    var stemCount = 8;
    for (var sIdx = 0; sIdx < stemCount; sIdx++) {
      var side = sIdx % 2 === 0 ? 0 : 1;
      stems.push({
        side: side,
        yFrac: 0.12 + (sIdx / stemCount) * 0.78,
        len: 105 + rand() * 135,
        phase: rand() * Math.PI * 2,
        freq: 0.45 + rand() * 0.45,
        curve: (rand() - 0.5) * 62,
        branches: 2 + Math.floor(rand() * 2)
      });
    }

    // Slanted storm rain for tempestade
    var rain = [];
    if (branch === "tempestade") {
      for (var r = 0; r < 95; r++) {
        rain.push({ x: rand() * W, y: rand() * H, len: 18 + rand() * 28, spd: 7 + rand() * 5, op: 0.18 + rand() * 0.24 });
      }
    }

    // Harmonic / water / star ripples
    var ripples = [];
    if (branch === "ressonancia" || branch === "home" || branch === "ancora" || branch === "tronco" || branch === "ponte" || branch === "painel") {
      for (var rp = 0; rp < 6; rp++) {
        var sideX = rp % 2 === 0 ? W * (0.08 + rand() * 0.14) : W * (0.78 + rand() * 0.14);
        ripples.push({ x: sideX, y: rand() * H, r: rand() * 120, maxR: 120 + rand() * 150, spd: 0.35 + rand() * 0.32 });
      }
    }

    var rafId = 0, t = 0, lastTs = 0;

    function palette() {
      var sky = document.documentElement.getAttribute("data-sky") || "noite";
      if (sky === "manha") {
        // Fresh dawn-lit botanical colors visible over light parchment/mist
        switch (branch) {
          case "tempestade":  return { a: "180,92,28",  b: "46,98,158",  alpha: 0.62 };
          case "casulo":      return { a: "136,78,162", b: "176,120,34", alpha: 0.58 };
          case "mielina":     return { a: "24,132,148", b: "184,126,32", alpha: 0.62 };
          case "fidelitas":   return { a: "176,104,36", b: "48,128,84",  alpha: 0.60 };
          case "ancora":      return { a: "52,96,164",  b: "176,122,38", alpha: 0.58 };
          case "tronco":      return { a: "168,112,32", b: "28,136,124", alpha: 0.62 };
          case "ponte":       return { a: "36,132,148", b: "174,116,38", alpha: 0.60 };
          default:            return { a: "168,112,28", b: "38,128,96",  alpha: 0.60 };
        }
      }
      if (sky === "tarde") {
        // Warm golden-hour sunset tones
        switch (branch) {
          case "tempestade":  return { a: "255,156,78", b: "168,196,248", alpha: 0.78 };
          case "casulo":      return { a: "238,176,248",b: "248,198,114", alpha: 0.76 };
          case "mielina":     return { a: "118,228,236",b: "255,198,96",  alpha: 0.80 };
          case "tronco":      return { a: "248,196,94", b: "102,216,198", alpha: 0.78 };
          case "ponte":       return { a: "126,222,232",b: "246,192,102", alpha: 0.78 };
          default:            return { a: "248,188,96", b: "232,134,116", alpha: 0.76 };
        }
      }
      // Noite (Vigília) — vivid bioluminescent night glow
      switch (branch) {
        case "home":        return { a: "245,204,118", b: "110,214,226", alpha: 0.82 };
        case "casulo":      return { a: "226,172,248", b: "245,204,120", alpha: 0.80 };
        case "jardim":      return { a: "132,224,162", b: "244,196,98",  alpha: 0.82 };
        case "custodia":    return { a: "134,198,244", b: "242,182,112", alpha: 0.80 };
        case "mielina":     return { a: "106,234,244", b: "252,202,102", alpha: 0.85 };
        case "fidelitas":   return { a: "246,180,108", b: "148,222,176", alpha: 0.82 };
        case "tempestade":  return { a: "255,154,74",  b: "152,200,255", alpha: 0.85 };
        case "ancora":      return { a: "162,202,255", b: "245,204,126", alpha: 0.80 };
        case "tronco":      return { a: "246,194,96",  b: "98,216,198",  alpha: 0.84 };
        case "ponte":       return { a: "128,226,236", b: "246,194,104", alpha: 0.84 };
        case "origem":      return { a: "248,206,104", b: "134,222,162", alpha: 0.84 };
        case "ressonancia": return { a: "126,230,240", b: "252,198,108", alpha: 0.84 };
        case "painel":      return { a: "134,224,174", b: "242,196,112", alpha: 0.78 };
        default:            return { a: "245,204,118", b: "126,216,226", alpha: 0.80 };
      }
    }

    function drawBranchingStems(pal, time) {
      ctx.save();
      ctx.lineCap = "round";
      var maxReach = W < 700 ? 0.55 : 1.0;
      for (var i = 0; i < stems.length; i++) {
        var st = stems[i];
        var sway = Math.sin(time * st.freq + st.phase) * 22;
        var sx = st.side === 0 ? -4 : W + 4;
        var dir = st.side === 0 ? 1 : -1;
        var sy = st.yFrac * H;
        var len = st.len * maxReach;
        var cx1 = sx + dir * len * 0.48;
        var cy1 = sy + st.curve + sway * 0.55;
        var ex = sx + dir * len;
        var ey = sy + sway;

        var col = i % 2 === 0 ? pal.a : pal.b;
        ctx.strokeStyle = "rgba(" + col + "," + (pal.alpha * 0.52).toFixed(3) + ")";
        ctx.lineWidth = branch === "casulo" ? 1.25 : 1.85;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(cx1, cy1, ex, ey);
        ctx.stroke();

        // Organic sub-twigs / leaves along the stem
        for (var b = 1; b <= st.branches; b++) {
          var u = b / (st.branches + 0.6);
          var inv = 1 - u;
          var bx = inv * inv * sx + 2 * inv * u * cx1 + u * u * ex;
          var by = inv * inv * sy + 2 * inv * u * cy1 + u * u * ey;
          var twigDir = (b % 2 === 0 ? 1 : -1);
          var tx = bx + dir * (18 + b * 6) * maxReach;
          var ty = by + twigDir * (16 + Math.sin(time + b) * 6);
          ctx.strokeStyle = "rgba(" + col + "," + (pal.alpha * 0.42).toFixed(3) + ")";
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.quadraticCurveTo(bx + dir * 8, by + twigDir * 12, tx, ty);
          ctx.stroke();

          // Glowing bud / leaf node
          ctx.fillStyle = "rgba(" + col + "," + (pal.alpha * 0.72).toFixed(3) + ")";
          ctx.beginPath();
          ctx.arc(tx, ty, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }

        // Luminous spore / travelling myelin pulse along stem
        var pu = branch === "mielina" ? ((time * 0.45 + st.phase) % 1) : 1;
        var pinv = 1 - pu;
        var px = pinv * pinv * sx + 2 * pinv * pu * cx1 + pu * pu * ex;
        var py = pinv * pinv * sy + 2 * pinv * pu * cy1 + pu * pu * ey;
        var g = ctx.createRadialGradient(px, py, 0, px, py, 12);
        g.addColorStop(0, "rgba(" + col + "," + (pal.alpha * 0.92).toFixed(3) + ")");
        g.addColorStop(0.45, "rgba(" + col + "," + (pal.alpha * 0.35).toFixed(3) + ")");
        g.addColorStop(1, "rgba(" + col + ",0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, 12, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawFrame(ts) {
      if (isStill()) { rafId = 0; return; }
      var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      t += dt;

      ctx.clearRect(0, 0, W, H);
      var pal = palette();

      if (branch === "tempestade") {
        // Distant soft sheet-glow
        var glow = Math.max(0, Math.sin(t * 0.42) * Math.sin(t * 1.19) - 0.62) * 0.28;
        if (glow > 0.005) {
          var lg = ctx.createRadialGradient(W * 0.5, H * 0.1, 10, W * 0.5, H * 0.1, W * 0.7);
          lg.addColorStop(0, "rgba(180,215,255," + glow.toFixed(3) + ")");
          lg.addColorStop(1, "rgba(180,215,255,0)");
          ctx.fillStyle = lg;
          ctx.fillRect(0, 0, W, H);
        }
        // Visible slanted storm rain
        ctx.strokeStyle = "rgba(" + pal.b + ",0.30)";
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        for (var r = 0; r < rain.length; r++) {
          var dr = rain[r];
          dr.x -= dr.spd * 0.26;
          dr.y += dr.spd;
          if (dr.y > H + 24) { dr.y = -24; dr.x = Math.random() * (W + 140); }
          if (dr.x < -24) dr.x = W + 24;
          ctx.moveTo(dr.x, dr.y);
          ctx.lineTo(dr.x - dr.len * 0.26, dr.y + dr.len);
        }
        ctx.stroke();
      } else if (branch === "custodia" || branch === "fidelitas") {
        // Visible sweeping wind / twin braided river ribbons
        ctx.save();
        for (var wIdx = 0; wIdx < 4; wIdx++) {
          var colW = wIdx % 2 === 0 ? pal.a : pal.b;
          ctx.strokeStyle = "rgba(" + colW + "," + (pal.alpha * 0.34).toFixed(3) + ")";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          var baseY = H * (0.18 + wIdx * 0.22);
          for (var x = 0; x <= W; x += 36) {
            var y = baseY + Math.sin(x * 0.0045 + t * (0.65 + wIdx * 0.16) + wIdx * 1.9) * 32;
            if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.restore();
      }

      if (ripples.length) {
        ctx.save();
        for (var rp = 0; rp < ripples.length; rp++) {
          var rip = ripples[rp];
          rip.r += rip.spd;
          if (rip.r > rip.maxR) {
            rip.r = 6;
            rip.x = rp % 2 === 0 ? W * (0.06 + Math.random() * 0.15) : W * (0.79 + Math.random() * 0.15);
            rip.y = Math.random() * H;
          }
          var aR = (1 - rip.r / rip.maxR) * pal.alpha * 0.42;
          ctx.strokeStyle = "rgba(" + (rp % 2 === 0 ? pal.b : pal.a) + "," + aR.toFixed(3) + ")";
          ctx.lineWidth = 1.35;
          ctx.beginPath();
          ctx.arc(rip.x, rip.y, rip.r, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      drawBranchingStems(pal, t);

      // Vivid glowing spores / fireflies / embers / petals / dew
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        var driftX = branch === "custodia" ? 0.85 : Math.sin(t * p.speed + p.phase) * 0.34;
        var driftY = (branch === "tempestade" || branch === "origem" || branch === "jardim")
          ? -(0.42 + p.speed * 0.42)
          : Math.cos(t * p.speed * 0.85 + p.phase) * 0.28;

        p.x += p.vx + driftX;
        p.y += p.vy + driftY;

        if (pointer.active) {
          var dx = p.x - pointer.x, dy = p.y - pointer.y;
          var dist2 = dx * dx + dy * dy;
          if (dist2 < 16000 && dist2 > 4) {
            var push = (1 - dist2 / 16000) * 1.1;
            var dist = Math.sqrt(dist2);
            p.x += (dx / dist) * push;
            p.y += (dy / dist) * push;
          }
        }

        if (p.x < -16) p.x = W + 16;
        if (p.x > W + 16) p.x = -16;
        if (p.y < -16) p.y = H + 16;
        if (p.y > H + 16) p.y = -16;

        var pulse = 0.55 + 0.45 * Math.sin(t * 1.7 * p.speed + p.phase);
        var colP = p.hue === 0 ? pal.a : pal.b;
        var alphaP = pal.alpha * pulse;

        // Luminous halo
        var gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.8);
        gr.addColorStop(0, "rgba(" + colP + "," + alphaP.toFixed(3) + ")");
        gr.addColorStop(0.45, "rgba(" + colP + "," + (alphaP * 0.34).toFixed(3) + ")");
        gr.addColorStop(1, "rgba(" + colP + ",0)");
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 3.8, 0, Math.PI * 2);
        ctx.fill();

        // Crisp bright core
        ctx.fillStyle = "rgba(" + colP + "," + Math.min(1, alphaP * 1.15).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 0.72, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(drawFrame);
    }

    function syncRun() {
      if (isStill()) {
        if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
        ctx.clearRect(0, 0, W, H);
        drawBranchingStems(palette(), 1.2);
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

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
