/* ==========================================================================
   Texugo Companion — Free-standing Character + Cursor Clean / Banana Gag
   ========================================================================== */
(function () {
  "use strict";
  if (window.TexugoClippy) return;

  var KEY_ON = "jardim_texugo_clippy";
  var KEY_MIN = "jardim_texugo_clippy_min";
  var KEY_POS = "jardim_texugo_clippy_pos";

  function isEn() {
    return (document.documentElement.getAttribute("lang") || "").toLowerCase().indexOf("en") === 0;
  }

  function reducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function routeKey() {
    var path = (location.pathname || "/").replace(/\/index\.html$/, "/");
    var en = isEn() || path.indexOf("/en/") === 0;
    if (path.indexOf("/casulo") >= 0) return en ? "en-casulo" : "casulo";
    if (path.indexOf("/jardim") >= 0) return "jardim";
    if (path.indexOf("/custodia") >= 0) return "custodia";
    if (path.indexOf("/mielina") >= 0) return "mielina";
    if (path.indexOf("/painel") >= 0) return "painel";
    if (path.indexOf("/ressonancia") >= 0) return "ressonancia";
    return en ? "en-home" : "home";
  }

  var TIPS = {
    home: [
      "Na Fonte, ajuste frequência e fase até a onda dourada dançar junto com o ciano — nenhuma apaga a outra.",
      "Você pode trocar o céu no topo (Manhã, Tarde, Noite) ou deixar em Auto para cada história escolher o seu.",
      "Os botões dourados no texto abrem notas do meu caderno de campo."
    ],
    "en-home": [
      "At the Fountain, tune frequency and phase until the amber wave locks into cadence with the cyan current.",
      "You can switch the sky mood in the header (Morning, Afternoon, Night) or leave Auto on for each story.",
      "The highlighted artifacts in the text open notes from my field notebook."
    ],
    casulo: [
      "Nos Cinco Nós (S₅), passe o mouse sobre cada nó: nota clara e brilho quente indicam o próximo clique certo.",
      "Se quiser resolver de ouvido sem as cores de guia, experimente alternar o botão Guia: Livre.",
      "A trilha alquímica do capítulo e o sintetizador do S₅ funcionam em canais independentes."
    ],
    "en-casulo": [
      "In the Five Nodes (S₅), hover over each node: a bright chime and warm halo mark the exact next click.",
      "Want a pure puzzle challenge? Switch Guide: Free anytime to hide the per-node hints.",
      "The chapter's alchemy soundtrack and the S₅ synthesizer run on separate audio channels."
    ],
    jardim: [
      "No Jardim que Fica, cada traço em aquarela guarda o que sobrevive depois que a pressa passa.",
      "Repare no céu de Manhã lá em cima: eu acordo para cavar enquanto a Coruja tira um cochilo.",
      "Pode me arrastar para qualquer canto da tela se eu ficar em cima de alguma frase."
    ],
    custodia: [
      "No Fôlego do Horizonte, a tarde acende a beira-mar e a Coruja sai para planar no alto.",
      "Observe o ritmo entre ir até o limite e voltar inteiro — custódia é cuidar sem prender.",
      "Se quiser que eu me esconda na grama do canto, clique em Esconder aqui embaixo."
    ],
    mielina: [
      "Em O Espaço Entre os Olhos, repare nos intervalos: é no vão entre um salto e outro que o sinal ganha velocidade.",
      "O céu claro da manhã ajuda a ler os diagramas sem cansar a vista.",
      "Pode clicar em mim em qualquer página do site que eu mudo as pistas conforme a história."
    ],
    painel: [
      "Aqui no Painel estão os 36 registros consolidados em ordem — use os filtros para cruzar temas rapidamente.",
      "O céu noturno deixa os gráficos e conexões da sopa primordial mais nítidos.",
      "Se precisar de mais espaço na tela, clique em Esconder para eu me encolher no cantinho."
    ],
    ressonancia: [
      "No Ressonância, gire o dial de fase e observe as ondas de recorrência sem forçar o centro.",
      "Arraste o espaço 3D para enxergar as órbitas de outro ângulo — cada fase revela uma simetria.",
      "Pode me arrastar para o canto que menos atrapalhar suas órbitas."
    ]
  };

  // Live pointer tracking
  var lastX = Math.round(window.innerWidth * 0.5);
  var lastY = Math.round(window.innerHeight * 0.48);
  var hasPointer = false;
  function onPointerTrack(e) {
    if (typeof e.clientX === "number" && typeof e.clientY === "number") {
      lastX = e.clientX;
      lastY = e.clientY;
      hasPointer = true;
    }
  }
  window.addEventListener("pointermove", onPointerTrack, { passive: true });
  window.addEventListener("mousemove", onPointerTrack, { passive: true });

  // Strict OS cursor grab safety guard (max 750ms, never stuck hidden)
  var grabSafetyTimer = 0;
  function releaseRealCursor() {
    if (grabSafetyTimer) { clearTimeout(grabSafetyTimer); grabSafetyTimer = 0; }
    document.documentElement.classList.remove("txc-cursor-grabbed");
  }
  function grabRealCursor(ms) {
    releaseRealCursor();
    document.documentElement.classList.add("txc-cursor-grabbed");
    grabSafetyTimer = setTimeout(releaseRealCursor, Math.min(ms || 560, 750));
  }
  window.addEventListener("keydown", function (e) { if (e.key === "Escape") releaseRealCursor(); });
  window.addEventListener("blur", releaseRealCursor);
  window.addEventListener("pagehide", releaseRealCursor);
  document.addEventListener("visibilitychange", function () { if (document.hidden) releaseRealCursor(); });

  // Full free-standing Texugo SVG (no icon circle!)
  function badgerSvg(cls) {
    return (
      '<svg class="' + cls + '" viewBox="0 0 80 68" aria-hidden="true">' +
      '<ellipse cx="38" cy="61" rx="24" ry="4.4" fill="rgba(0,0,0,0.28)"/>' +
      // Wagging charcoal tail
      '<path class="txc-tail" d="M16 44 Q6 39 9 32 Q15 35 20 42 Z" fill="#43413F"/>' +
      // Rounded charcoal-grey body
      '<ellipse cx="33" cy="46" rx="18" ry="12.5" fill="#5B5854"/>' +
      '<path d="M18 43 Q32 33 46 39.5 Q35 39 21 46.5 Z" fill="#8D8982" opacity="0.72"/>' +
      // Scarf accent
      '<path d="M36 45.5 Q45 49.5 55 45 Q51 51.5 39 50.8 Z" fill="#7FD6D2" opacity="0.9"/>' +
      // Back & front paws
      '<ellipse cx="23" cy="57" rx="4.8" ry="2.8" fill="#2D2D30"/>' +
      '<ellipse cx="36" cy="57.8" rx="4.8" ry="2.8" fill="#2D2D30"/>' +
      '<ellipse cx="49" cy="56.5" rx="4.6" ry="2.7" fill="#2D2D30"/>' +
      // Ears
      '<g class="txc-ear-l"><circle cx="40.5" cy="25.5" r="4.4" fill="#2B2B2E"/><circle cx="40.8" cy="25.5" r="1.9" fill="#FBF9F4"/></g>' +
      '<circle cx="53.5" cy="26.2" r="4.0" fill="#2B2B2E"/><circle cx="53.2" cy="26.2" r="1.7" fill="#FBF9F4"/>' +
      // Cream-white head
      '<ellipse cx="48.5" cy="36.5" rx="13.8" ry="10.4" fill="#FBF9F4"/>' +
      // Iconic charcoal badger stripes
      '<path d="M39.2 27.6 Q43.2 34.4 43.6 42 Q46.3 42 46.6 35.5 Q45.6 30 42 26.8 Z" fill="#232427"/>' +
      '<path d="M51.6 27.4 Q55.2 33.2 55.5 40.4 Q58.1 40.4 57.9 34.2 Q56.7 29.4 53.9 27 Z" fill="#232427"/>' +
      // Expressive eyes
      '<circle cx="44.4" cy="34.8" r="1.75" fill="#111"/>' +
      '<circle cx="45.0" cy="34.1" r="0.6" fill="#FFF"/>' +
      '<circle cx="54.4" cy="34.8" r="1.75" fill="#111"/>' +
      '<circle cx="55.0" cy="34.1" r="0.6" fill="#FFF"/>' +
      // Blinking eyelids
      '<ellipse class="txc-lid" cx="44.4" cy="34.8" rx="2.5" ry="2.1" fill="#232427"/>' +
      '<ellipse class="txc-lid" cx="54.4" cy="34.8" rx="2.5" ry="2.1" fill="#232427"/>' +
      // Nose & warm smile
      '<ellipse cx="50.4" cy="41.2" rx="3.0" ry="2.1" fill="#222"/>' +
      '<path d="M48.2 44.1 Q50.4 46 52.6 44.1" fill="none" stroke="#3A3835" stroke-width="1.3" stroke-linecap="round"/>' +
      // Retro arrow cursor held briefly in paw during grab
      '<g class="txc-held-cursor" transform="translate(56, 36) rotate(14)">' +
        '<path d="M0 0 L0 17 L4.5 13 L8 20 L10.6 18.7 L7.2 11.8 L12.5 11.2 Z" fill="#FFFFFF" stroke="#111111" stroke-width="1.5" stroke-linejoin="round"/>' +
      '</g>' +
      // Sparkle cloth shimmer during scrub
      '<g class="txc-scrub-spark" fill="#FFE28A">' +
        '<path d="M66 28 L68 33 L73 35 L68 37 L66 42 L64 37 L59 35 L64 33 Z"/>' +
        '<circle cx="71" cy="24" r="2.2" fill="#7FD6D2"/>' +
      '</g>' +
      // Sleepy night Z
      '<text class="txc-zzz" x="61" y="18" font-size="10">z</text>' +
      '</svg>'
    );
  }

  // Cute grass-tuft peek SVG when hidden
  function peekSvg() {
    return (
      '<svg class="txc-peek-svg" viewBox="0 0 46 30" aria-hidden="true">' +
      '<circle cx="17" cy="14" r="3.6" fill="#2B2B2E"/><circle cx="17.2" cy="14" r="1.4" fill="#FBF9F4"/>' +
      '<circle cx="29" cy="14" r="3.6" fill="#2B2B2E"/><circle cx="28.8" cy="14" r="1.4" fill="#FBF9F4"/>' +
      '<ellipse cx="23" cy="20" rx="10" ry="7" fill="#FBF9F4"/>' +
      '<path d="M16 14.5 Q18.5 19 18.5 24 L20.5 24 Q20.5 18 18 14 Z" fill="#232427"/>' +
      '<path d="M30 14.5 Q27.5 19 27.5 24 L25.5 24 Q25.5 18 28 14 Z" fill="#232427"/>' +
      '<circle cx="19.5" cy="19.5" r="1.2" fill="#111"/><circle cx="26.5" cy="19.5" r="1.2" fill="#111"/>' +
      '<path d="M4 29 Q9 18 13 29 Q17 20 22 29 Q27 19 32 29 Q37 18 42 29 Z" fill="#4E9443"/>' +
      '</svg>'
    );
  }

  function retroArrowSvg() {
    return '<svg viewBox="0 0 24 28" width="24" height="28" aria-hidden="true"><path d="M3 2 L3 21 L8.2 16.2 L12.4 24.6 L15.4 23.1 L11.2 14.7 L17.6 14 Z" fill="#FFFFFF" stroke="#111111" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  }

  function trashCanSvg() {
    return (
      '<svg viewBox="0 0 56 62" width="56" height="62" aria-hidden="true">' +
      '<ellipse cx="28" cy="57" rx="18" ry="3.6" fill="rgba(0,0,0,0.28)"/>' +
      // Open tilted lid
      '<g transform="translate(4,-2) rotate(-18 24 14)">' +
        '<rect x="9" y="10" width="38" height="5.5" rx="2.5" fill="#9AA4AE" stroke="#2F3840" stroke-width="1.6"/>' +
        '<path d="M22 10 V7.2 C22 5.6 34 5.6 34 7.2 V10" fill="none" stroke="#2F3840" stroke-width="1.8"/>' +
      '</g>' +
      // Metal bin body
      '<path d="M12 19 L44 19 L40 54 C39.8 55.6 38.4 56.5 36.8 56.5 L19.2 56.5 C17.6 56.5 16.2 55.6 16 54 Z" fill="#CBD4DC" stroke="#2F3840" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<ellipse cx="28" cy="19" rx="16" ry="3.5" fill="#46515B" stroke="#2F3840" stroke-width="1.5"/>' +
      '<line x1="21" y1="25" x2="22.5" y2="51" stroke="#6F7C88" stroke-width="2" stroke-linecap="round"/>' +
      '<line x1="28" y1="25" x2="28" y2="51" stroke="#6F7C88" stroke-width="2" stroke-linecap="round"/>' +
      '<line x1="35" y1="25" x2="33.5" y2="51" stroke="#6F7C88" stroke-width="2" stroke-linecap="round"/>' +
      '</svg>'
    );
  }

  function bananaPeelSvg() {
    return (
      '<svg viewBox="0 0 46 42" width="46" height="42" aria-hidden="true">' +
      // Stem
      '<path d="M22 5 L25 11 L20 11 Z" fill="#6E5228"/>' +
      // Back peel flap
      '<path d="M22 10 Q32 14 39 27 Q31 28 24 20 Z" fill="#E6B81E" stroke="#7A5A10" stroke-width="1.3" stroke-linejoin="round"/>' +
      // Left curled peel
      '<path d="M21 10 Q9 14 5 28 Q13 31 21 21 Z" fill="#FFE047" stroke="#7A5A10" stroke-width="1.3" stroke-linejoin="round"/>' +
      // Center front peel
      '<path d="M22 10 Q23 24 17 34 Q26 35 28 21 Z" fill="#FFD12E" stroke="#7A5A10" stroke-width="1.3" stroke-linejoin="round"/>' +
      // Highlight
      '<path d="M12 23 Q15 17 19 14" fill="none" stroke="#FFF7C2" stroke-width="1.4" stroke-linecap="round"/>' +
      '</svg>'
    );
  }

  function starSvg(col) {
    return '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M8 1 L9.7 6.3 L15 8 L9.7 9.7 L8 15 L6.3 9.7 L1 8 L6.3 6.3 Z" fill="' + col + '"/></svg>';
  }

  function playTwinkleChime() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ctx = new AC();
      if (ctx.state === "suspended") ctx.resume().catch(function () {});
      var notes = [659.25, 880.00, 1174.66, 1318.51];
      notes.forEach(function (f, i) {
        var now = ctx.currentTime + i * 0.065;
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.08, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
        o.connect(g); g.connect(ctx.destination);
        o.start(now); o.stop(now + 0.32);
      });
      setTimeout(function () { try { ctx.close(); } catch (e) {} }, 800);
    } catch (e) {}
  }

  var rootEl = null, bubbleEl = null, fxLayer = null;
  var tipIdx = 0;
  var gagBusy = false;
  var activeCleanups = [];

  function setStateAttr(val) {
    if (val) document.documentElement.setAttribute("data-txc-state", val);
    else document.documentElement.removeAttribute("data-txc-state");
  }

  function setPose(pose) {
    if (rootEl) rootEl.setAttribute("data-pose", pose || "idle");
  }

  function clearFx() {
    while (activeCleanups.length) {
      try { activeCleanups.pop()(); } catch (e) {}
    }
    releaseRealCursor();
    setStateAttr(null);
    if (fxLayer && fxLayer.parentNode) fxLayer.remove();
    fxLayer = null;
  }

  function ensureFxLayer() {
    if (!fxLayer) {
      fxLayer = document.createElement("div");
      fxLayer.className = "txc-fx-layer";
      document.body.appendChild(fxLayer);
    }
    return fxLayer;
  }

  function clampPos(x, y, w, h) {
    var pad = 10;
    var maxX = Math.max(pad, window.innerWidth - w - pad);
    var maxY = Math.max(pad, window.innerHeight - h - pad);
    return { x: Math.max(pad, Math.min(maxX, x)), y: Math.max(pad, Math.min(maxY, y)) };
  }

  function dockToCorner(animate) {
    if (!rootEl) return;
    rootEl.classList.remove("is-roaming-gag");
    var saved = null;
    try {
      var raw = localStorage.getItem(KEY_POS);
      if (raw) saved = JSON.parse(raw);
    } catch (e) {}
    if (saved && typeof saved.x === "number" && typeof saved.y === "number") {
      var c = clampPos(saved.x, saved.y, 78, 66);
      if (animate && !reducedMotion()) {
        leapTo(c.x, c.y, 440, function () {
          rootEl.classList.add("is-custom-pos");
          rootEl.style.left = c.x + "px";
          rootEl.style.top = c.y + "px";
          setPose("idle");
        });
      } else {
        rootEl.classList.add("is-custom-pos");
        rootEl.style.left = c.x + "px";
        rootEl.style.top = c.y + "px";
        setPose("idle");
      }
      return;
    }
    var defX = window.innerWidth - 96;
    var defY = window.innerHeight - 80;
    if (animate && !reducedMotion()) {
      leapTo(defX, defY, 440, function () {
        rootEl.classList.remove("is-custom-pos");
        rootEl.style.left = "";
        rootEl.style.top = "";
        setPose("idle");
      });
    } else {
      rootEl.classList.remove("is-custom-pos");
      rootEl.style.left = "";
      rootEl.style.top = "";
      setPose("idle");
    }
  }

  function leapTo(tx, ty, durMs, done) {
    if (!rootEl) { if (done) done(); return; }
    var r = rootEl.getBoundingClientRect();
    var sx = r.left, sy = r.top;
    rootEl.classList.add("is-custom-pos");
    if (reducedMotion() || durMs <= 0) {
      rootEl.style.left = tx + "px";
      rootEl.style.top = ty + "px";
      if (done) done();
      return;
    }
    setPose("leap");
    var start = performance.now();
    var arcH = Math.min(86, Math.max(36, Math.hypot(tx - sx, ty - sy) * 0.28));
    function step(now) {
      var u = Math.min(1, (now - start) / durMs);
      var e = 1 - Math.pow(1 - u, 3);
      var x = sx + (tx - sx) * e;
      var y = sy + (ty - sy) * e - Math.sin(u * Math.PI) * arcH;
      rootEl.style.left = x.toFixed(1) + "px";
      rootEl.style.top = y.toFixed(1) + "px";
      if (u < 1) requestAnimationFrame(step);
      else if (done) done();
    }
    requestAnimationFrame(step);
  }

  function currentTips() {
    return TIPS[routeKey()] || TIPS.home;
  }

  function renderTipBubble() {
    if (!bubbleEl) return;
    var en = isEn();
    var arr = currentTips();
    bubbleEl.classList.remove("is-compact");
    bubbleEl.innerHTML =
      '<div class="txc-bubble-head">' +
        '<span class="txc-bubble-name">' + (en ? "Badger · Guide" : "Texugo · Guia") + '</span>' +
        '<button type="button" class="txc-bubble-x" aria-label="' + (en ? "Close" : "Fechar") + '">×</button>' +
      '</div>' +
      '<p class="txc-bubble-text"></p>' +
      '<div class="txc-bubble-actions">' +
        '<button type="button" class="txc-b-btn" data-txc="next">' + (en ? "Next tip" : "Outra pista") + '</button>' +
        '<button type="button" class="txc-b-btn" data-txc="clean">' + (en ? "Clean cursor" : "Limpar cursor") + '</button>' +
        '<button type="button" class="txc-b-btn ghost" data-txc="hide">' + (en ? "Hide" : "Esconder") + '</button>' +
      '</div>';
    bubbleEl.querySelector(".txc-bubble-text").textContent = arr[tipIdx % arr.length];
    bubbleEl.querySelector(".txc-bubble-x").addEventListener("click", function () { bubbleEl.hidden = true; });
    bubbleEl.querySelector('[data-txc="next"]').addEventListener("click", function () {
      tipIdx = (tipIdx + 1) % currentTips().length;
      renderTipBubble();
    });
    bubbleEl.querySelector('[data-txc="clean"]').addEventListener("click", function () {
      bubbleEl.hidden = true;
      runCursorGag(null);
    });
    bubbleEl.querySelector('[data-txc="hide"]').addEventListener("click", function () {
      bubbleEl.hidden = true;
      rootEl.classList.add("is-min");
      try { localStorage.setItem(KEY_MIN, "1"); } catch (e) {}
    });
  }

  function showBriefLine(msg, ms) {
    if (!bubbleEl) return;
    var en = isEn();
    bubbleEl.classList.add("is-compact");
    bubbleEl.innerHTML =
      '<div class="txc-bubble-head">' +
        '<span class="txc-bubble-name">' + (en ? "Badger" : "Texugo") + '</span>' +
        '<button type="button" class="txc-bubble-x" aria-label="' + (en ? "Close" : "Fechar") + '">×</button>' +
      '</div>' +
      '<p class="txc-bubble-text" style="margin-bottom:0"></p>';
    bubbleEl.querySelector(".txc-bubble-text").textContent = msg;
    bubbleEl.querySelector(".txc-bubble-x").addEventListener("click", function () { bubbleEl.hidden = true; });
    bubbleEl.hidden = false;
    var t = setTimeout(function () { if (bubbleEl) bubbleEl.hidden = true; }, ms || 1800);
    activeCleanups.push(function () { clearTimeout(t); });
  }

  // Choice SIM (Yes): 5-second sparkling cursor
  function startSparkleEffect() {
    clearFx();
    setStateAttr("sparkle");
    setPose("scrub");
    playTwinkleChime();
    showBriefLine(isEn() ? "All shiny!" : "Pronto — brilhando!", 1700);

    var layer = ensureFxLayer();
    var halo = document.createElement("div");
    halo.className = "txc-spark-halo";
    layer.appendChild(halo);

    var colors = ["#FFE28A", "#7FD6D2", "#FFFDF5", "#F7B267"];
    var endAt = Date.now() + 5000;
    var lastStar = 0;
    var alive = true;

    function posHalo() {
      halo.style.setProperty("--txc-xy", "translate3d(" + lastX + "px," + lastY + "px,0)");
      halo.style.transform = "translate3d(" + lastX + "px," + lastY + "px,0)";
    }
    function spawnStar(x, y) {
      if (!alive || !fxLayer) return;
      var s = document.createElement("div");
      s.className = "txc-star";
      s.innerHTML = starSvg(colors[Math.floor(Math.random() * colors.length)]);
      var ang = Math.random() * Math.PI * 2;
      var dist = 16 + Math.random() * 28;
      var ox = x + (Math.random() - 0.5) * 14;
      var oy = y + (Math.random() - 0.5) * 14;
      s.style.setProperty("--txc-s0", "translate3d(" + ox.toFixed(1) + "px," + oy.toFixed(1) + "px,0)");
      s.style.setProperty("--txc-s1", "translate3d(" + (ox + Math.cos(ang) * dist).toFixed(1) + "px," + (oy + Math.sin(ang) * dist - 10).toFixed(1) + "px,0)");
      fxLayer.appendChild(s);
      setTimeout(function () { if (s.parentNode) s.remove(); }, 650);
    }

    posHalo();
    for (var i = 0; i < 6; i++) spawnStar(lastX, lastY);

    var rafId = 0;
    function tick() {
      if (!alive) return;
      posHalo();
      var now = Date.now();
      if (now - lastStar >= 85 && !reducedMotion()) {
        lastStar = now;
        spawnStar(lastX, lastY);
      }
      if (now >= endAt) {
        alive = false;
        halo.style.opacity = "0";
        setTimeout(function () {
          setStateAttr(null);
          if (fxLayer && fxLayer.parentNode) fxLayer.remove();
          fxLayer = null;
          gagBusy = false;
        }, 240);
        return;
      }
      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);

    var scrubDone = setTimeout(function () {
      setPose("happy");
      dockToCorner(true);
    }, 620);

    activeCleanups.push(function () {
      alive = false;
      cancelAnimationFrame(rafId);
      clearTimeout(scrubDone);
    });
  }

  // Choice NÃO (No): Toss cursor in trash + banana peel slips off on movement
  function startTrashBananaEffect() {
    clearFx();
    setPose("toss");
    showBriefLine(isEn() ? "Okay, into the bin it goes… move the mouse!" : "Tá bem, foi pro lixo… mexe o mouse!", 2500);

    var layer = ensureFxLayer();
    var r = rootEl.getBoundingClientRect();
    var startX = r.left + r.width * 0.65;
    var startY = r.top + r.height * 0.55;

    // Place little retro trash can nearby, safely clamped inside viewport
    var dir = (startX > window.innerWidth * 0.55) ? -1 : 1;
    var binX = Math.max(46, Math.min(window.innerWidth - 46, startX + dir * 150));
    var binY = Math.max(96, Math.min(window.innerHeight - 62, startY + 20));

    var bin = document.createElement("div");
    bin.className = "txc-trash-can";
    bin.setAttribute("data-txc-trash", "1");
    bin.style.transform = "translate3d(" + binX + "px," + binY + "px,0)";
    bin.innerHTML = trashCanSvg();
    layer.appendChild(bin);

    // Flying retro cursor arrow arcing into the bin
    var fly = document.createElement("div");
    fly.className = "txc-flying-cursor";
    fly.innerHTML = retroArrowSvg();
    layer.appendChild(fly);

    var flyStart = performance.now();
    var flyDur = reducedMotion() ? 120 : 460;
    function flyStep(now) {
      var u = Math.min(1, (now - flyStart) / flyDur);
      var x = startX + (binX - startX) * u;
      var y = startY + (binY - startY) * u - Math.sin(u * Math.PI) * 95;
      fly.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) rotate(" + (u * 380).toFixed(0) + "deg)";
      if (u < 1) {
        requestAnimationFrame(flyStep);
      } else {
        if (fly.parentNode) fly.remove();
        bin.classList.add("is-rattle");
      }
    }
    requestAnimationFrame(flyStep);

    // Attach cute yellow banana peel to the live cursor (real cursor stays visible & clickable!)
    setStateAttr("banana");
    var banana = document.createElement("div");
    banana.className = "txc-banana";
    banana.setAttribute("data-txc-banana", "1");
    banana.innerHTML = bananaPeelSvg();
    layer.appendChild(banana);

    var bx = lastX, by = lastY;
    var riding = true, falling = false;
    var readyAt = Date.now() + 280;
    var prevX = lastX, prevY = lastY, movedDist = 0;

    function placeBanana(x, y, deg) {
      banana.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) rotate(" + (deg || 0).toFixed(0) + "deg)";
    }
    placeBanana(bx, by, -12);

    function triggerSlip() {
      if (!riding || falling) return;
      riding = false;
      falling = true;
      setStateAttr("banana-falling");
      banana.setAttribute("data-txc-falling", "1");

      var vx = (Math.random() > 0.5 ? 1 : -1) * (55 + Math.random() * 55);
      var vy = -135;
      var ang = -12;
      var vr = (vx > 0 ? 1 : -1) * 340;
      var lastT = performance.now();

      function fallTick(now) {
        var dt = Math.min(0.05, (now - lastT) / 1000);
        lastT = now;
        vy += 1180 * dt;
        bx += vx * dt;
        by += vy * dt;
        ang += vr * dt;
        placeBanana(bx, by, ang);
        if (by < window.innerHeight + 70) {
          requestAnimationFrame(fallTick);
        } else {
          if (banana.parentNode) banana.remove();
          bin.classList.add("is-out");
          setTimeout(function () {
            setStateAttr(null);
            if (fxLayer && fxLayer.parentNode) fxLayer.remove();
            fxLayer = null;
            gagBusy = false;
            dockToCorner(true);
          }, 420);
        }
      }
      requestAnimationFrame(fallTick);
    }

    function onMoveBanana(e) {
      if (!riding) return;
      var cx = e.clientX, cy = e.clientY;
      bx = cx; by = cy;
      placeBanana(bx, by, -12);
      if (Date.now() < readyAt) {
        prevX = cx; prevY = cy;
        return;
      }
      movedDist += Math.hypot(cx - prevX, cy - prevY);
      prevX = cx; prevY = cy;
      if (movedDist >= 36) triggerSlip();
    }
    function onTapBanana(e) {
      if (!riding || Date.now() < readyAt) return;
      if (rootEl && rootEl.contains(e.target)) return;
      triggerSlip();
    }

    window.addEventListener("pointermove", onMoveBanana, { passive: true });
    window.addEventListener("mousemove", onMoveBanana, { passive: true });
    window.addEventListener("pointerdown", onTapBanana, { passive: true });

    activeCleanups.push(function () {
      riding = false;
      window.removeEventListener("pointermove", onMoveBanana);
      window.removeEventListener("mousemove", onMoveBanana);
      window.removeEventListener("pointerdown", onTapBanana);
    });
  }

  // Main emergence / replay cursor grab gag
  function runCursorGag(stageEl) {
    try {
      localStorage.setItem(KEY_ON, "1");
      localStorage.setItem(KEY_MIN, "0");
    } catch (e) {}
    clearFx();
    gagBusy = true;
    mountCompanion(false);
    rootEl.classList.remove("is-min");
    rootEl.classList.add("is-roaming-gag");
    if (bubbleEl) bubbleEl.hidden = true;

    // Starting point: center of S5 stage if provided, otherwise current Texugo position
    if (stageEl && stageEl.getBoundingClientRect) {
      var sr = stageEl.getBoundingClientRect();
      var ox = Math.max(10, Math.min(window.innerWidth - 88, sr.left + sr.width * 0.5 - 39));
      var oy = Math.max(68, Math.min(window.innerHeight - 80, sr.top + sr.height * 0.5 - 33));
      rootEl.classList.add("is-custom-pos");
      rootEl.style.left = ox + "px";
      rootEl.style.top = oy + "px";
      if (!hasPointer) {
        lastX = sr.left + sr.width * 0.5;
        lastY = sr.top + sr.height * 0.5;
      }
    }

    // Target beside live pointer, clamped safely inside viewport
    var targetX = Math.max(118, Math.min(window.innerWidth - 238, lastX - 58));
    var targetY = Math.max(118, Math.min(window.innerHeight - 92, lastY - 34));

    leapTo(targetX, targetY, 540, function () {
      // Brief grab & immediate release!
      setPose("grab");
      grabRealCursor(560);
      var releaseT = setTimeout(function () {
        releaseRealCursor();
        setPose("happy");
        setStateAttr("asking");
        var en = isEn();
        bubbleEl.classList.add("is-compact");
        bubbleEl.innerHTML =
          '<div class="txc-bubble-head">' +
            '<span class="txc-bubble-name">' + (en ? "Badger" : "Texugo") + '</span>' +
            '<button type="button" class="txc-bubble-x" aria-label="' + (en ? "Close" : "Fechar") + '">×</button>' +
          '</div>' +
          '<p class="txc-bubble-text">' + (en ? "Can I clean it?" : "Posso limpar?") + '</p>' +
          '<div class="txc-bubble-actions">' +
            '<button type="button" class="txc-b-btn yes" data-txc-ans="yes">' + (en ? "Yes" : "Sim") + '</button>' +
            '<button type="button" class="txc-b-btn ghost" data-txc-ans="no">' + (en ? "No" : "Não") + '</button>' +
          '</div>';
        bubbleEl.hidden = false;
        bubbleEl.querySelector(".txc-bubble-x").addEventListener("click", function () {
          bubbleEl.hidden = true;
          setStateAttr(null);
          gagBusy = false;
          dockToCorner(true);
        });
        bubbleEl.querySelector('[data-txc-ans="yes"]').addEventListener("click", startSparkleEffect);
        bubbleEl.querySelector('[data-txc-ans="no"]').addEventListener("click", startTrashBananaEffect);
      }, 560);
      activeCleanups.push(function () { clearTimeout(releaseT); });
    });
  }

  function mountCompanion(openBubble) {
    if (rootEl) {
      rootEl.classList.remove("is-min");
      try { localStorage.setItem(KEY_MIN, "0"); } catch (e) {}
      if (openBubble && bubbleEl) { renderTipBubble(); bubbleEl.hidden = false; }
      return rootEl;
    }
    var en = isEn();
    var min = false;
    try { min = localStorage.getItem(KEY_MIN) === "1"; } catch (e) {}

    rootEl = document.createElement("div");
    rootEl.className = "txc-root is-sleepy" + (min && !openBubble ? " is-min" : "");
    rootEl.setAttribute("data-texugo-clippy", "1");
    rootEl.setAttribute("data-pose", "idle");

    bubbleEl = document.createElement("div");
    bubbleEl.className = "txc-bubble";
    bubbleEl.setAttribute("role", "dialog");
    bubbleEl.setAttribute("aria-label", en ? "Badger companion" : "Texugo companheiro");
    bubbleEl.hidden = !openBubble;

    var avatarBtn = document.createElement("button");
    avatarBtn.type = "button";
    avatarBtn.className = "txc-avatar-btn";
    avatarBtn.setAttribute("aria-label", en ? "Badger companion — click for tips or drag to move" : "Texugo companheiro — clique para pistas ou arraste para mover");
    avatarBtn.setAttribute("title", en ? "Badger" : "Texugo");
    avatarBtn.innerHTML = badgerSvg("txc-avatar-svg") + peekSvg();

    rootEl.appendChild(bubbleEl);
    rootEl.appendChild(avatarBtn);
    document.body.appendChild(rootEl);
    renderTipBubble();
    dockToCorner(false);

    // Pointer drag vs click
    var drag = null;
    avatarBtn.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      var r = rootEl.getBoundingClientRect();
      drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: r.left, oy: r.top, moved: false };
      try { avatarBtn.setPointerCapture(e.pointerId); } catch (err) {}
    });
    avatarBtn.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (!drag.moved && Math.hypot(dx, dy) > 6) drag.moved = true;
      if (drag.moved) {
        var r = rootEl.getBoundingClientRect();
        var c = clampPos(drag.ox + dx, drag.oy + dy, r.width, r.height);
        rootEl.classList.add("is-custom-pos");
        rootEl.style.left = c.x + "px";
        rootEl.style.top = c.y + "px";
      }
    });
    avatarBtn.addEventListener("pointerup", function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var wasMoved = drag.moved;
      drag = null;
      if (wasMoved) {
        var r = rootEl.getBoundingClientRect();
        try { localStorage.setItem(KEY_POS, JSON.stringify({ x: Math.round(r.left), y: Math.round(r.top) })); } catch (err) {}
      } else if (!gagBusy) {
        if (rootEl.classList.contains("is-min")) {
          rootEl.classList.remove("is-min");
          try { localStorage.setItem(KEY_MIN, "0"); } catch (err) {}
          renderTipBubble();
          bubbleEl.hidden = false;
        } else {
          renderTipBubble();
          bubbleEl.hidden = !bubbleEl.hidden;
        }
      }
    });

    window.addEventListener("resize", function () {
      if (!rootEl || !rootEl.classList.contains("is-custom-pos")) return;
      var r = rootEl.getBoundingClientRect();
      var c = clampPos(r.left, r.top, r.width, r.height);
      rootEl.style.left = c.x + "px";
      rootEl.style.top = c.y + "px";
    });

    return rootEl;
  }

  window.TexugoClippy = {
    emergeFrom: function (stageEl) { runCursorGag(stageEl); },
    playCursorGag: function () { runCursorGag(null); },
    summon: function () {
      try { localStorage.setItem(KEY_ON, "1"); localStorage.setItem(KEY_MIN, "0"); } catch (e) {}
      mountCompanion(true);
    },
    isUnlocked: function () {
      try { return localStorage.getItem(KEY_ON) === "1"; } catch (e) { return false; }
    }
  };

  function loadPanelAsset(tag, attrs) {
    var el = document.createElement(tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    document.head.appendChild(el);
  }
  function loadPanel() {
    var scripts = document.querySelectorAll('script[src*="texugo-clippy.js"]');
    var src = scripts.length ? scripts[scripts.length - 1].getAttribute("src") : "";
    var base = src ? src.split("texugo-clippy.js")[0] : "/assets/";
    if (!document.querySelector('link[href*="texugo-companion.css"]')) {
      loadPanelAsset("link", { rel: "stylesheet", href: base + "texugo-companion.css?v=txp1" });
    }
    if (window.TexugoPages) {
      if (!document.querySelector('script[src*="texugo-companion.js"]')) loadPanelAsset("script", { src: base + "js/texugo-companion.js?v=txp1", defer: "defer" });
      return;
    }
    if (document.querySelector('script[src*="texugo-pages.js"]')) return;
    var pg = document.createElement("script");
    pg.src = base + "js/texugo-pages.js?v=txp1";
    pg.onload = function () {
      if (!document.querySelector('script[src*="texugo-companion.js"]')) loadPanelAsset("script", { src: base + "js/texugo-companion.js?v=txp1", defer: "defer" });
    };
    document.head.appendChild(pg);
  }

  function boot() {
    // O Texugo companheiro aparece em todas as páginas de leitura.
    mountCompanion(false);
    loadPanel();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
