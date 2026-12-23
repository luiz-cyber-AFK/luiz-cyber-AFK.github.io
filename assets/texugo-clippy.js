/* ==========================================================================
   Texugo Clippy — Emerging S5 Mascot & Persistent Site Companion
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
      "Se quiser me recolher num ícone pequeno, clique em Esconder aqui embaixo."
    ],
    mielina: [
      "Em O Espaço Entre os Olhos, repare nos intervalos: é no vão entre um salto e outro que o sinal ganha velocidade.",
      "O céu claro da manhã ajuda a ler os diagramas sem cansar a vista.",
      "Pode clicar em mim em qualquer página do site que eu mudo as pistas conforme a história."
    ],
    painel: [
      "Aqui no Painel estão os 36 registros consolidados em ordem — use os filtros para cruzar temas rapidamente.",
      "O céu noturno deixa os gráficos e conexões da sopa primordial mais nítidos.",
      "Se precisar de mais espaço na tela, clique em Esconder para eu virar um broche discreto no canto."
    ],
    ressonancia: [
      "No Ressonância, gire o dial de fase e observe as ondas de recorrência sem forçar o centro.",
      "Arraste o espaço 3D para enxergar as órbitas de outro ângulo — cada fase revela uma simetria.",
      "Pode me arrastar para o canto que menos atrapalhar suas órbitas."
    ]
  };

  function badgerSvg(cls) {
    return (
      '<svg class="' + cls + '" viewBox="0 0 64 54" aria-hidden="true">' +
      '<ellipse cx="32" cy="49" rx="19" ry="3.5" fill="rgba(0,0,0,0.22)"/>' +
      // Rounded charcoal-grey body (exact match to meadow-texugo)
      '<ellipse cx="26" cy="37" rx="15" ry="10.5" fill="#5B5854"/>' +
      '<path d="M14 34.5 Q25 26.5 37 32 Q28 31.5 16 37.5 Z" fill="#8D8982" opacity="0.72"/>' +
      // Subtle scarf accent
      '<path d="M29 37 Q37 40.5 45 36.5 Q42 42 32 41.5 Z" fill="#7FD6D2" opacity="0.88"/>' +
      // Paws
      '<ellipse cx="21" cy="46" rx="4" ry="2.4" fill="#2D2D30"/>' +
      '<ellipse cx="36" cy="46" rx="4" ry="2.4" fill="#2D2D30"/>' +
      // Ears
      '<g class="txc-ear-l"><circle cx="33" cy="21" r="3.6" fill="#2B2B2E"/><circle cx="33.3" cy="21" r="1.5" fill="#FBF9F4"/></g>' +
      '<circle cx="44" cy="21.6" r="3.3" fill="#2B2B2E"/><circle cx="43.8" cy="21.6" r="1.4" fill="#FBF9F4"/>' +
      // Cream-white head
      '<ellipse cx="39.5" cy="30.2" rx="11.6" ry="8.8" fill="#FBF9F4"/>' +
      // Iconic charcoal face stripes
      '<path d="M31.8 22.8 Q35.2 28.4 35.5 34.8 Q37.8 34.8 38 29.4 Q37.2 24.8 34.2 22.1 Z" fill="#232427"/>' +
      '<path d="M42.2 22.6 Q45.2 27.5 45.4 33.4 Q47.6 33.4 47.4 28.2 Q46.4 24.2 44.1 22.2 Z" fill="#232427"/>' +
      // Expressive eyes
      '<circle cx="36.2" cy="28.8" r="1.45" fill="#111"/>' +
      '<circle cx="36.7" cy="28.2" r="0.5" fill="#FFF"/>' +
      '<circle cx="44.6" cy="28.8" r="1.45" fill="#111"/>' +
      '<circle cx="45.1" cy="28.2" r="0.5" fill="#FFF"/>' +
      // Blinking eyelids
      '<ellipse class="txc-lid" cx="36.2" cy="28.8" rx="2.1" ry="1.8" fill="#232427"/>' +
      '<ellipse class="txc-lid" cx="44.6" cy="28.8" rx="2.1" ry="1.8" fill="#232427"/>' +
      // Nose & warm smile
      '<ellipse cx="41.2" cy="34.2" rx="2.5" ry="1.75" fill="#222"/>' +
      '<path d="M39.4 36.7 Q41.2 38.2 43 36.7" fill="none" stroke="#3A3835" stroke-width="1.15" stroke-linecap="round"/>' +
      // Sleepy night Z
      '<text class="txc-zzz" x="50" y="15" font-size="9">z</text>' +
      '</svg>'
    );
  }

  var rootEl = null;
  var bubbleEl = null;
  var textEl = null;
  var tipIdx = 0;

  function clampPos(x, y, w, h) {
    var pad = 8;
    var maxX = Math.max(pad, window.innerWidth - w - pad);
    var maxY = Math.max(pad, window.innerHeight - h - pad);
    return { x: Math.max(pad, Math.min(maxX, x)), y: Math.max(pad, Math.min(maxY, y)) };
  }

  function applySavedPos() {
    if (!rootEl) return;
    try {
      var raw = localStorage.getItem(KEY_POS);
      if (!raw) return;
      var pos = JSON.parse(raw);
      if (typeof pos.x === "number" && typeof pos.y === "number") {
        var r = rootEl.getBoundingClientRect();
        var c = clampPos(pos.x, pos.y, r.width || 64, r.height || 64);
        rootEl.classList.add("is-custom-pos");
        rootEl.style.left = c.x + "px";
        rootEl.style.top = c.y + "px";
      }
    } catch (e) {}
  }

  function currentTips() {
    return TIPS[routeKey()] || TIPS.home;
  }

  function setTipText() {
    if (!textEl) return;
    var arr = currentTips();
    textEl.textContent = arr[tipIdx % arr.length];
  }

  function mountCompanion(openBubble) {
    if (rootEl) {
      rootEl.classList.remove("is-min");
      try { localStorage.setItem(KEY_MIN, "0"); } catch (e) {}
      if (openBubble && bubbleEl) { setTipText(); bubbleEl.hidden = false; }
      return rootEl;
    }
    var en = isEn();
    var min = false;
    try { min = localStorage.getItem(KEY_MIN) === "1"; } catch (e) {}

    rootEl = document.createElement("div");
    rootEl.className = "txc-root is-sleepy" + (min && !openBubble ? " is-min" : "");
    rootEl.setAttribute("data-texugo-clippy", "1");

    bubbleEl = document.createElement("div");
    bubbleEl.className = "txc-bubble";
    bubbleEl.setAttribute("role", "dialog");
    bubbleEl.setAttribute("aria-label", en ? "Badger companion tip" : "Pista do Texugo");
    bubbleEl.hidden = !openBubble;
    bubbleEl.innerHTML =
      '<div class="txc-bubble-head">' +
        '<span class="txc-bubble-name">' + (en ? "Badger · Guide" : "Texugo · Guia") + '</span>' +
        '<button type="button" class="txc-bubble-x" aria-label="' + (en ? "Close" : "Fechar") + '">×</button>' +
      '</div>' +
      '<p class="txc-bubble-text"></p>' +
      '<div class="txc-bubble-actions">' +
        '<button type="button" class="txc-b-btn" data-txc="next">' + (en ? "Next tip" : "Outra pista") + '</button>' +
        '<button type="button" class="txc-b-btn ghost" data-txc="hide">' + (en ? "Hide" : "Esconder") + '</button>' +
      '</div>';
    textEl = bubbleEl.querySelector(".txc-bubble-text");
    setTipText();

    var avatarBtn = document.createElement("button");
    avatarBtn.type = "button";
    avatarBtn.className = "txc-avatar-btn";
    avatarBtn.setAttribute("aria-label", en ? "Badger companion — click for tips or drag to move" : "Texugo companheiro — clique para pistas ou arraste para mover");
    avatarBtn.setAttribute("title", en ? "Badger companion" : "Texugo");
    avatarBtn.innerHTML = badgerSvg("txc-avatar-svg");

    rootEl.appendChild(bubbleEl);
    rootEl.appendChild(avatarBtn);
    document.body.appendChild(rootEl);
    applySavedPos();

    bubbleEl.querySelector(".txc-bubble-x").addEventListener("click", function () {
      bubbleEl.hidden = true;
    });
    bubbleEl.querySelector('[data-txc="next"]').addEventListener("click", function () {
      tipIdx = (tipIdx + 1) % currentTips().length;
      setTipText();
    });
    bubbleEl.querySelector('[data-txc="hide"]').addEventListener("click", function () {
      bubbleEl.hidden = true;
      rootEl.classList.add("is-min");
      try { localStorage.setItem(KEY_MIN, "1"); } catch (e) {}
    });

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
      } else {
        if (rootEl.classList.contains("is-min")) {
          rootEl.classList.remove("is-min");
          try { localStorage.setItem(KEY_MIN, "0"); } catch (err) {}
          setTipText();
          bubbleEl.hidden = false;
        } else {
          setTipText();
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

  function emergeFrom(stageEl) {
    try {
      localStorage.setItem(KEY_ON, "1");
      localStorage.setItem(KEY_MIN, "0");
    } catch (e) {}
    if (!stageEl) { mountCompanion(true); return; }

    var prev = stageEl.querySelector(".txc-emerge-wrap");
    if (prev) prev.remove();

    var en = isEn();
    var wrap = document.createElement("div");
    wrap.className = "txc-emerge-wrap";
    wrap.setAttribute("data-txc-emerge", "1");
    wrap.innerHTML =
      '<div class="txc-emerge-puff"></div>' +
      '<div class="txc-emerge-card">' +
        badgerSvg("txc-emerge-svg") +
        '<div class="txc-emerge-bubble">' +
          '<p>' + (en
            ? "Out of the cocoon! I'll stay with you across the garden — click me anytime for a clue."
            : "Saí do casulo. Agora posso te acompanhar pelo jardim — clica em mim quando quiser uma pista.") + '</p>' +
          '<button type="button" class="txc-emerge-btn">' + (en ? "Keep in corner" : "Acompanhar no canto") + '</button>' +
        '</div>' +
      '</div>';

    stageEl.appendChild(wrap);
    var docked = false;
    function dockNow() {
      if (docked) return;
      docked = true;
      if (wrap.parentNode) wrap.remove();
      mountCompanion(false);
    }
    wrap.querySelector(".txc-emerge-btn").addEventListener("click", dockNow);
    setTimeout(dockNow, 4500);
  }

  window.TexugoClippy = {
    emergeFrom: emergeFrom,
    summon: function () {
      try { localStorage.setItem(KEY_ON, "1"); localStorage.setItem(KEY_MIN, "0"); } catch (e) {}
      mountCompanion(true);
    },
    isUnlocked: function () {
      try { return localStorage.getItem(KEY_ON) === "1"; } catch (e) { return false; }
    }
  };

  function boot() {
    try {
      if (localStorage.getItem(KEY_ON) === "1") mountCompanion(false);
    } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
