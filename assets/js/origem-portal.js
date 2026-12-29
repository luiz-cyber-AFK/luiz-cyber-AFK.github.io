/* ==========================================================================
   Origem — Portal de Convergência
   Os dois lados vivos das margens (plantas, raízes e conectores) avançam até o
   centro, viram as duas fitas do DNA, pareiam as bases nitrogenadas; a hélice unida se
   desenrola em duas fitas paralelas que seguem até as bordas, abrindo a tela
   para o Jardim Fechado (🍰).
   ========================================================================== */
(function () {
  "use strict";

  var BOLO_URL = "../bolo/index.html";
  var UNLOCK_KEY = "jardim_bolo_unlocked";
  var TAU = Math.PI * 2;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function easeOut(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
  function easeInOut(t) { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  // smootherstep: começa e termina devagar, sem salto de velocidade
  function easeSmooth(t) { t = clamp(t, 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function rgba(c, a) { return "rgba(" + c + "," + clamp(a, 0, 1).toFixed(3) + ")"; }

  function sky() {
    var s = document.documentElement.getAttribute("data-sky");
    return s === "manha" || s === "tarde" ? s : "noite";
  }

  function palette() {
    var s = sky();
    if (s === "manha") {
      return {
        sky: s, light: true,
        bg0: "255,251,242", bg1: "236,226,204",
        left: "150,96,20", right: "26,116,86",
        leafL: "122,140,40", leafR: "34,128,92",
        pairA1: "176,104,18", pairA2: "22,124,78",
        pairB1: "18,112,134", pairB2: "170,112,16",
        bond: "120,86,30", spark: "196,132,28",
        bloom: "214,160,52", dew: "40,130,150", ink: "30,39,46"
      };
    }
    if (s === "tarde") {
      return {
        sky: s, light: false,
        bg0: "48,26,36", bg1: "24,12,18",
        left: "250,190,100", right: "236,140,120",
        leafL: "255,206,120", leafR: "180,214,150",
        pairA1: "255,190,92", pairA2: "150,226,160",
        pairB1: "130,222,232", pairB2: "255,208,120",
        bond: "255,226,180", spark: "255,236,190",
        bloom: "255,200,110", dew: "160,226,232", ink: "247,236,226"
      };
    }
    return {
      sky: "noite", light: false,
      bg0: "12,20,40", bg1: "4,7,14",
      left: "248,206,104", right: "134,222,162",
      leafL: "236,214,120", leafR: "120,214,160",
      pairA1: "255,196,92", pairA2: "120,230,160",
      pairB1: "110,222,240", pairB2: "255,214,120",
      bond: "226,236,255", spark: "255,244,210",
      bloom: "255,214,120", dew: "140,226,236", ink: "238,242,250"
    };
  }

  function reducedMotion() {
    try {
      if (document.documentElement.classList.contains("txg-still")) return true;
      var saved = localStorage.getItem("jardim_txg_still");
      if (saved === "1") return true;
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches && saved !== "0") return true;
    } catch (e) {}
    return false;
  }

  /* ---------------------------------------------------------------- card */
  function buildCard() {
    var selo = document.querySelector(".origem-selo");
    if (!selo || document.getElementById("origem-portal")) return null;
    var sec = document.createElement("section");
    sec.className = "origem-portal";
    sec.id = "origem-portal";
    sec.setAttribute("aria-labelledby", "origem-portal-title");
    sec.innerHTML =
      '<canvas class="origem-portal-tendrils" aria-hidden="true"></canvas>' +
      '<p class="origem-portal-kicker">Os dois lados · as duas fitas</p>' +
      '<h2 class="origem-portal-title" id="origem-portal-title">Onde as margens se encontram</h2>' +
      '<p class="origem-portal-note">As plantas e os conectores das duas bordas caminham até o centro, se pareiam como as bases do DNA e, da fita unida, abre-se o Jardim.</p>' +
      '<button type="button" class="origem-portal-cta" id="origem-portal-cta">' +
        '<span aria-hidden="true">🍰</span><span>Unir os dois lados e abrir o Jardim</span>' +
      '</button>';
    var endLinks = selo.parentNode.querySelector(".end-links");
    if (endLinks && endLinks.parentNode === selo.parentNode) selo.parentNode.insertBefore(sec, endLinks);
    else selo.parentNode.insertBefore(sec, selo.nextSibling);
    return sec;
  }

  function wireCake() {
    var selo = document.querySelector(".origem-selo");
    if (!selo || selo.querySelector(".origem-selo-cake")) return;
    var walker = document.createTreeWalker(selo, NodeFilter.SHOW_TEXT, null);
    var node;
    while ((node = walker.nextNode())) {
      var idx = node.nodeValue.indexOf("🍰");
      if (idx < 0) continue;
      var after = node.splitText(idx);
      after.nodeValue = after.nodeValue.slice("🍰".length);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "origem-selo-cake";
      btn.textContent = "🍰";
      btn.title = "Unir os dois lados e abrir o Jardim";
      btn.setAttribute("aria-label", "🍰 — unir os dois lados e abrir o Jardim");
      after.parentNode.insertBefore(btn, after);
      btn.addEventListener("click", function () { startPortal(); });
      break;
    }
  }

  /* ------------------------------------------------- idle inward tendrils */
  function startTendrils(sec) {
    var canvas = sec.querySelector(".origem-portal-tendrils");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    var W = 0, H = 0, dpr = 1, raf = 0, t0 = performance.now();
    var reach = 0;

    function size() {
      var r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      canvas.width = Math.floor(W * dpr); canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size();
    window.addEventListener("resize", size, { passive: true });

    function progress() {
      var r = sec.getBoundingClientRect();
      var vh = window.innerHeight || 1;
      // 0 when the card is below the fold, 1 when it sits in the lower-middle of the screen
      return clamp((vh - r.top) / (vh * 0.72), 0, 1);
    }

    function leaf(x, y, ang, len, col, a) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.fillStyle = rgba(col, a);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(len * 0.5, -len * 0.42, len, 0);
      ctx.quadraticCurveTo(len * 0.5, len * 0.42, 0, 0);
      ctx.fill();
      ctx.restore();
    }

    function draw(now) {
      raf = 0;
      var time = (now - t0) / 1000;
      var target = progress();
      reach += (target - reach) * 0.08;
      ctx.clearRect(0, 0, W, H);
      if (reach > 0.01) {
        var pal = palette();
        var card = sec.getBoundingClientRect();
        var cr = canvas.getBoundingClientRect();
        var cardL = card.left - cr.left, cardR = card.right - cr.left;
        var cardCy = card.top - cr.top + card.height / 2;
        var still = reducedMotion();
        for (var side = 0; side < 2; side++) {
          var dir = side === 0 ? 1 : -1;
          var sx = side === 0 ? -6 : W + 6;
          var goal = side === 0 ? cardL + 26 : cardR - 26;
          var col = side === 0 ? pal.left : pal.right;
          var leafCol = side === 0 ? pal.leafL : pal.leafR;
          for (var k = 0; k < 3; k++) {
            var y0 = cardCy + (k - 1) * card.height * 0.34;
            var sway = still ? 0 : Math.sin(time * 0.9 + k * 1.7 + side) * 7;
            var ex = lerp(sx, goal, easeOut(reach) * (0.72 + k * 0.1));
            var ey = y0 + sway + (k - 1) * -10 * reach;
            var cx = sx + dir * Math.abs(ex - sx) * 0.55;
            var cy = y0 + (k - 1) * 26 + sway;
            ctx.strokeStyle = rgba(col, (pal.light ? 0.55 : 0.62) * reach);
            ctx.lineWidth = 1.8;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(sx, y0);
            ctx.quadraticCurveTo(cx, cy, ex, ey);
            ctx.stroke();
            // connector filament glow running along the tendril
            var u = still ? 1 : (time * 0.35 + k * 0.3 + side * 0.5) % 1;
            var px = (1 - u) * (1 - u) * sx + 2 * (1 - u) * u * cx + u * u * ex;
            var py = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * ey;
            var g = ctx.createRadialGradient(px, py, 0, px, py, 11);
            g.addColorStop(0, rgba(col, 0.75 * reach));
            g.addColorStop(1, rgba(col, 0));
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.arc(px, py, 11, 0, TAU); ctx.fill();
            for (var b = 1; b <= 2; b++) {
              var uu = b / 3;
              var bx = (1 - uu) * (1 - uu) * sx + 2 * (1 - uu) * uu * cx + uu * uu * ex;
              var by = (1 - uu) * (1 - uu) * y0 + 2 * (1 - uu) * uu * cy + uu * uu * ey;
              leaf(bx, by, (b % 2 ? -1 : 1) * 0.9 + (dir < 0 ? Math.PI : 0), 16, leafCol, 0.5 * reach);
            }
            // glowing tip reaching toward the card
            ctx.fillStyle = rgba(col, 0.85 * reach);
            ctx.beginPath(); ctx.arc(ex, ey, 3, 0, TAU); ctx.fill();
          }
        }
      }
      if (!document.hidden) raf = requestAnimationFrame(draw);
    }
    function kick() { if (!raf && !document.hidden) raf = requestAnimationFrame(draw); }
    window.addEventListener("scroll", kick, { passive: true });
    document.addEventListener("visibilitychange", kick);
    new MutationObserver(kick).observe(document.documentElement, { attributes: true, attributeFilter: ["data-sky"] });
    kick();
  }

  /* ------------------------------------------------ full-screen sequence */
  var running = false;

  function unlock() {
    try { localStorage.setItem(UNLOCK_KEY, "1"); } catch (e) {}
  }

  function goGarden() {
    unlock();
    (window.top || window).location.href = BOLO_URL; // full-screen garden, even when Origem is inside the shell frame
  }

  function startPortal() {
    if (running) return;
    running = true;
    var cta = document.getElementById("origem-portal-cta");
    if (cta) cta.disabled = true;

    var stage = document.createElement("div");
    stage.className = "origem-portal-stage";
    stage.setAttribute("role", "dialog");
    stage.setAttribute("aria-label", "Os dois lados se unem e o Jardim se abre");
    stage.setAttribute("data-sky-stage", sky());
    var canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    var caption = document.createElement("p");
    caption.className = "origem-portal-caption";
    caption.setAttribute("aria-live", "polite");
    var skip = document.createElement("button");
    skip.type = "button";
    skip.className = "origem-portal-skip";
    skip.textContent = "Pular e entrar no Jardim →";
    stage.appendChild(canvas);
    stage.appendChild(caption);
    stage.appendChild(skip);
    document.body.appendChild(stage);
    document.documentElement.classList.add("origem-portal-lock");
    requestAnimationFrame(function () { stage.classList.add("is-on"); });

    var ctx = canvas.getContext("2d");
    var W = 0, H = 0, dpr = 1;
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = Math.floor(W * dpr); canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    var finished = false;
    var holding = false;
    var bloomFade = 0;

    // Revealed garden stays open: the glowing cake waits for a click.
    var cakeBtn = document.createElement("button");
    cakeBtn.type = "button";
    cakeBtn.className = "origem-portal-cake";
    cakeBtn.setAttribute("aria-label", "🍰 — clique no bolo para entrar no jardim");
    cakeBtn.title = "Clique no bolo para entrar no jardim";
    cakeBtn.hidden = true;
    var cakeLabel = document.createElement("p");
    cakeLabel.className = "origem-portal-cake-label";
    cakeLabel.textContent = "Clique no bolo para entrar no jardim";
    cakeLabel.hidden = true;
    stage.appendChild(cakeBtn);
    stage.appendChild(cakeLabel);

    function goGardenFromCake() {
      if (finished) return;
      finished = true;
      unlock();
      stage.classList.add("is-leaving");
      setTimeout(goGarden, 180);
    }
    cakeBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      goGardenFromCake();
    });

    // End of the animation (or Skip): hold the revealed screen, never auto-navigate.
    function holdRevealed() {
      if (holding || finished) return;
      holding = true;
      stage.classList.add("is-revealed");
      stage.setAttribute("data-revealed", "1");
      cakeBtn.hidden = false;
      cakeLabel.hidden = false;
      skip.classList.remove("is-shown");
      skip.hidden = true;
      caption.textContent = "O Jardim se abriu";
      try { cakeBtn.focus({ preventScroll: true }); } catch (x) { cakeBtn.focus(); }
    }
    skip.addEventListener("click", function (e) {
      e.stopPropagation();
      holdRevealed();
    });
    // Clicks on the stage never navigate; only the cake does.
    window.addEventListener("keydown", function (e) {
      if (!holding && (e.key === "Escape")) holdRevealed();
    });

    // Abertura pedida pelo usuário: sempre roda inteira e devagar, mesmo com o
    // "Movimento da página" desligado ou com prefers-reduced-motion. O botão Pular continua.
    // Timeline (seconds): 0–9.4 convergência · 9.4–19.0 pareamento · 19.0–21.6 pausa luminosa
    // · 21.6–30.2 desenrolar em duas fitas paralelas · 30.2–38.5 as fitas abrem a tela.
    var T1 = 9.4, T2 = 19.0, TH = 21.6, T3 = 30.2, T4 = 38.5;
    var MOTION = 1 / 1.7; // balanço, giro e partículas acompanham o ritmo mais lento
    var start = performance.now();
    setTimeout(function () { skip.classList.add("is-shown"); }, 900);

    // deterministic decoration
    var seeds = [];
    for (var i = 0; i < 110; i++) {
      seeds.push({ a: Math.random() * TAU, d: Math.random(), s: 0.6 + Math.random() * 1.4, r: 1.2 + Math.random() * 2.6, ph: Math.random() * TAU });
    }

    function geom() {
      var narrow = W < 640;
      var amp = Math.min(W * (narrow ? 0.17 : 0.11), 130);
      var turns = narrow ? 2.2 : 2.6;
      var top = H * 0.06, bot = H * 0.94;
      var gap = Math.min(W * (narrow ? 0.24 : 0.15), 170); // separation of the two parallel strands
      return { amp: amp, turns: turns, top: top, bot: bot, cx: W / 2, gap: gap };
    }

    // Animation state shared by the drawing helpers.
    var S = { unwind: 0, open: 0, twist: 0, vine: 1, glow: 0 };

    function helixX(g, side, y) {
      var u = (y - g.top) / (g.bot - g.top);
      var th = u * g.turns * TAU + S.twist;
      return g.cx + Math.sin(th + (side === 0 ? 0 : Math.PI)) * g.amp;
    }
    function helixDepth(g, side, y) {
      var u = (y - g.top) / (g.bot - g.top);
      var th = u * g.turns * TAU + S.twist;
      return Math.cos(th + (side === 0 ? 0 : Math.PI));
    }
    // Backbone x: helix → straight parallel line (unwind) → outward to the page edge (open).
    function strandX(g, side, y) {
      var par = g.cx + (side === 0 ? -g.gap / 2 : g.gap / 2);
      var x = lerp(helixX(g, side, y), par, S.unwind);
      var edge = side === 0 ? 0 : W;
      return lerp(x, edge, S.open);
    }
    // left/right ordered positions of the two parallel strands (after unwinding)
    function curtainEdges(g) {
      var l = lerp(g.cx - g.gap / 2, 0, S.open);
      var r = lerp(g.cx + g.gap / 2, W, S.open);
      return { l: l, r: r };
    }

    function drawLeaf(x, y, ang, len, col, a) {
      if (a <= 0.01 || len <= 0.5) return;
      ctx.save();
      ctx.translate(x, y); ctx.rotate(ang);
      ctx.fillStyle = rgba(col, a);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(len * 0.5, -len * 0.45, len, 0);
      ctx.quadraticCurveTo(len * 0.5, len * 0.45, 0, 0);
      ctx.fill();
      ctx.strokeStyle = rgba(col, a * 0.7);
      ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len * 0.9, 0); ctx.stroke();
      ctx.restore();
    }

    function glowDot(x, y, r, col, a) {
      if (a <= 0.01 || r <= 0) return;
      var g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, rgba(col, a));
      g.addColorStop(0.4, rgba(col, a * 0.4));
      g.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    }

    // A living vine from the screen edge that becomes the DNA backbone.
    function drawSide(pal, g, side, p1, time, fade) {
      var dir = side === 0 ? 1 : -1;
      var col = side === 0 ? pal.left : pal.right;
      var leafCol = side === 0 ? pal.leafL : pal.leafR;
      var edge = side === 0 ? -10 : W + 10;
      var steps = 110;
      var reveal = easeSmooth(p1);
      var glowBoost = 1 + S.glow * 0.6;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      function bx(y, f, pass) {
        var mid = Math.abs(f - 0.5) * 2;
        var target = strandX(g, side, y);
        var slide = easeSmooth(clamp(p1 * 1.15 - mid * 0.15, 0, 1));
        var x = lerp(edge + dir * W * 0.06, target, slide);
        x += Math.sin(f * 9 + time * 0.9 * MOTION + side) * (1 - slide) * 14;
        if (pass === 1) x += helixDepth(g, side, y) * 4.5 * (1 - S.unwind) + (side === 0 ? -4.5 : 4.5) * S.unwind;
        return x;
      }

      for (var pass = 0; pass < 2; pass++) {
        ctx.beginPath();
        var started = false;
        for (var i = 0; i <= steps; i++) {
          var f = i / steps;
          var y = lerp(-4, H + 4, f);
          // map y into the helix band for reveal purposes
          var fb = clamp((y - g.top) / (g.bot - g.top), 0, 1);
          var mid = Math.abs(fb - 0.5) * 2;
          if (mid > reveal * 1.05) { started = false; continue; }
          var x = bx(y, fb, pass);
          if (!started) { ctx.moveTo(x, y); started = true; }
          else ctx.lineTo(x, y);
        }
        var depthA = pass === 0 ? 0.95 : 0.5;
        ctx.strokeStyle = rgba(col, depthA * fade);
        ctx.lineWidth = pass === 0 ? (W < 640 ? 4.6 : 6) : 1.8;
        ctx.shadowColor = rgba(col, 0.85 * fade);
        ctx.shadowBlur = (pal.light ? 6 : 16) * glowBoost;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // leaves and small roots sprouting from the backbone
      var leafN = W < 640 ? 9 : 13;
      for (var L = 0; L < leafN; L++) {
        var lf = (L + 0.5) / leafN;
        var ly = lerp(g.top, g.bot, lf);
        var lmid = Math.abs(lf - 0.5) * 2;
        if (lmid > reveal * 1.05) continue;
        var lx = bx(ly, lf, 0);
        var outward = side === 0 ? Math.PI : 0;
        var up = L % 2 === 0 ? -0.75 : 0.75;
        var grow = easeSmooth(clamp((reveal - lmid) * 2.2, 0, 1));
        drawLeaf(lx, ly, outward + up * dir * (side === 0 ? 1 : -1) * 0.6, (W < 640 ? 16 : 24) * grow, leafCol, 0.78 * fade);
        glowDot(lx, ly, 9, col, 0.55 * fade * grow);
      }

      // sweeping vines / roots from the edge toward the strand during phase 1
      if (S.vine > 0.01) {
        var vines = 5;
        for (var v = 0; v < vines; v++) {
          var vf = 0.12 + v * 0.19;
          var vy = lerp(g.top, g.bot, vf);
          var arrive = strandX(g, side, vy);
          var vp = easeSmooth(clamp(p1 * 1.25 - v * 0.05, 0, 1));
          var vx1 = lerp(edge, arrive, vp);
          var bend = (v % 2 ? 1 : -1) * H * 0.08;
          ctx.strokeStyle = rgba(col, 0.82 * fade * S.vine);
          ctx.lineWidth = W < 640 ? 2.6 : 3.4;
          ctx.beginPath();
          ctx.moveTo(edge, vy + bend * 1.6);
          ctx.bezierCurveTo(edge + dir * W * 0.18, vy + bend * 2.2, lerp(edge, arrive, 0.6), vy - bend, vx1, vy);
          ctx.stroke();
          for (var h = 1; h <= 3; h++) {
            var hu = h / 4;
            if (hu > vp) break;
            var hx = lerp(edge, vx1, hu);
            var hy = vy + bend * 1.6 * (1 - hu) * (1 - hu) + Math.sin(hu * Math.PI) * bend * 0.6;
            ctx.strokeStyle = rgba(leafCol, 0.7 * fade * S.vine);
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(hx, hy);
            ctx.quadraticCurveTo(hx + dir * 6, hy + (h % 2 ? -14 : 14), hx + dir * 16, hy + (h % 2 ? -20 : 20));
            ctx.stroke();
            drawLeaf(hx, hy, (h % 2 ? -1 : 1) * 1.15 + (dir < 0 ? Math.PI : 0), (W < 640 ? 18 : 28) * vp, leafCol, 0.72 * fade * S.vine);
          }
          glowDot(vx1, vy, 14, side === 0 ? pal.pairB1 : pal.pairB2, 0.7 * fade * vp * S.vine);
        }
      }
    }

    var PAIRS = ["A·T", "C·G", "T·A", "G·C", "A·T", "G·C", "C·G", "T·A", "A·T", "C·G", "T·A"];

    function drawRungs(pal, g, p2, time, fade) {
      var n = W < 640 ? 9 : 11;
      var part = easeSmooth(clamp(S.open / 0.35, 0, 1)); // rungs part in the middle as the curtains open
      for (var i = 0; i < n; i++) {
        var f = (i + 0.5) / n;
        var y = lerp(g.top + 10, g.bot - 10, f);
        var xa = strandX(g, 0, y);
        var xb = strandX(g, 1, y);
        var xl = Math.min(xa, xb), xr = Math.max(xa, xb);
        var span = xr - xl;
        if (span < 10 && S.unwind < 0.5) continue; // crossing point of the helix, rung seen edge-on
        var local = clamp((p2 * (n + 3.2) - i * 0.82) / 1.5, 0, 1);
        if (local <= 0) continue;
        var e = easeSmooth(local);
        var kind = i % 2;
        // colour follows the strand the half is attached to
        var aIsLeft = xa <= xb;
        var cA = kind === 0 ? pal.pairA1 : pal.pairB1;
        var cB = kind === 0 ? pal.pairA2 : pal.pairB2;
        var cL = aIsLeft ? cA : cB;
        var cR = aIsLeft ? cB : cA;
        var midX = (xl + xr) / 2;
        var lEnd = lerp(xl, midX, e);
        var rEnd = lerp(xr, midX, e);
        var joined = local >= 0.98;
        var rungFade = fade * (1 - easeSmooth(clamp((S.open - 0.25) / 0.6, 0, 1)) * 0.85);

        if (joined && part > 0) {
          // the bond seam opens: each half retracts toward its own strand
          lEnd = lerp(midX, xl + span * 0.18, part);
          rEnd = lerp(midX, xr - span * 0.18, part);
        }

        ctx.lineCap = "round";
        ctx.lineWidth = W < 640 ? 3.2 : 4.2;
        ctx.strokeStyle = rgba(cL, 0.92 * rungFade);
        ctx.shadowColor = rgba(cL, 0.8 * rungFade); ctx.shadowBlur = (pal.light ? 4 : 12) * (1 + S.glow);
        ctx.beginPath(); ctx.moveTo(xl, y); ctx.lineTo(lEnd, y); ctx.stroke();
        ctx.strokeStyle = rgba(cR, 0.92 * rungFade);
        ctx.shadowColor = rgba(cR, 0.8 * rungFade);
        ctx.beginPath(); ctx.moveTo(xr, y); ctx.lineTo(rEnd, y); ctx.stroke();
        ctx.shadowBlur = 0;

        var bodyW = Math.min(span * 0.34, 46);
        capsule(xl + 3, y, Math.min(bodyW, Math.max(0, lEnd - xl - 2)), cL, rungFade);
        capsule(xr - 3, y, -Math.min(bodyW, Math.max(0, xr - rEnd - 2)), cR, rungFade);

        glowDot(lEnd, y, 10, cL, 0.85 * rungFade);
        glowDot(rEnd, y, 10, cR, 0.85 * rungFade);

        if (joined) {
          var seam = 1 - part;
          if (seam > 0.01) {
            var bonds = kind === 0 ? 2 : 3;
            for (var b = 0; b < bonds; b++) {
              var by = y + (b - (bonds - 1) / 2) * 5;
              ctx.strokeStyle = rgba(pal.bond, 0.8 * rungFade * seam);
              ctx.lineWidth = 1.3;
              ctx.setLineDash([3, 3]);
              ctx.beginPath(); ctx.moveTo(midX - 9, by); ctx.lineTo(midX + 9, by); ctx.stroke();
              ctx.setLineDash([]);
            }
          }
          var sparkAge = clamp((p2 * (n + 2) - i - 2.2) / 1.6, 0, 1);
          var sparkA = ((1 - sparkAge) * 0.95 + 0.25 + S.glow * 0.35) * seam;
          glowDot(midX, y, 16 + sparkAge * 18, pal.spark, sparkA * rungFade);
          ctx.strokeStyle = rgba(pal.spark, sparkA * rungFade);
          ctx.lineWidth = 1.2;
          var sr = 6 + sparkAge * 10;
          ctx.beginPath();
          ctx.moveTo(midX - sr, y); ctx.lineTo(midX + sr, y);
          ctx.moveTo(midX, y - sr); ctx.lineTo(midX, y + sr);
          ctx.stroke();

          if (span > 70 && seam > 0.05) {
            ctx.font = (W < 640 ? "600 10px " : "600 12px ") + "system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "bottom";
            ctx.fillStyle = rgba(pal.ink, 0.82 * rungFade * seam);
            ctx.fillText(PAIRS[i % PAIRS.length], midX, y - 7);
          }
        }
      }
    }

    function capsule(x, y, w, col, fade) {
      if (Math.abs(w) < 4 || fade <= 0.01) return;
      var h = W < 640 ? 9 : 12;
      var x0 = w > 0 ? x : x + w;
      var ww = Math.abs(w);
      ctx.fillStyle = rgba(col, 0.34 * fade);
      ctx.strokeStyle = rgba(col, 0.85 * fade);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      var r = h / 2;
      ctx.moveTo(x0 + r, y - r);
      ctx.lineTo(x0 + ww - r, y - r);
      ctx.arc(x0 + ww - r, y, r, -Math.PI / 2, Math.PI / 2);
      ctx.lineTo(x0 + r, y + r);
      ctx.arc(x0 + r, y, r, Math.PI / 2, Math.PI * 1.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // The radiant closed-garden sanctuary revealed between the opening strands.
    function drawGarden(pal, g, reveal, time) {
      if (reveal <= 0) return;
      var e = easeSmooth(reveal);
      var cx = g.cx, cy = H / 2;
      var R = Math.hypot(W, H) * 0.7;

      // sunlit green-gold ground
      var base = ctx.createLinearGradient(0, 0, 0, H);
      if (pal.light) {
        base.addColorStop(0, "rgb(226,238,196)");
        base.addColorStop(0.55, "rgb(196,222,160)");
        base.addColorStop(1, "rgb(168,200,130)");
      } else if (pal.sky === "tarde") {
        base.addColorStop(0, "rgb(92,62,40)");
        base.addColorStop(0.55, "rgb(58,70,40)");
        base.addColorStop(1, "rgb(34,52,34)");
      } else {
        base.addColorStop(0, "rgb(30,58,52)");
        base.addColorStop(0.55, "rgb(22,52,40)");
        base.addColorStop(1, "rgb(12,36,30)");
      }
      ctx.globalAlpha = e;
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;

      var grd = ctx.createRadialGradient(cx, cy * 0.9, 0, cx, cy * 0.9, Math.max(1, R));
      grd.addColorStop(0, rgba(pal.bloom, (pal.light ? 0.7 : 0.62) * e));
      grd.addColorStop(0.4, rgba(pal.leafR, 0.26 * e));
      grd.addColorStop(1, rgba(pal.bloom, 0));
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);

      // sunlit rays from above
      ctx.save();
      ctx.globalAlpha = 0.16 * e;
      for (var ry = 0; ry < 7; ry++) {
        var a0 = -Math.PI / 2 + (ry - 3) * 0.2 + Math.sin(time * 0.3 * MOTION) * 0.02;
        ctx.fillStyle = rgba(pal.bloom, 0.8);
        ctx.beginPath();
        ctx.moveTo(cx, -20);
        ctx.lineTo(cx + Math.cos(a0 - 0.05) * R * 1.6, -20 + Math.sin(a0 - 0.05) * -R * 1.6);
        ctx.lineTo(cx + Math.cos(a0 + 0.05) * R * 1.6, -20 + Math.sin(a0 + 0.05) * -R * 1.6);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // lush foliage: rings of leaves opening outward
      var rings = 5;
      for (var r = 0; r < rings; r++) {
        var rr = R * (0.12 + r * 0.15);
        var count = 9 + r * 4;
        var open = easeSmooth(clamp(reveal * 1.5 - r * 0.1, 0, 1));
        for (var k = 0; k < count; k++) {
          var ang = (k / count) * TAU + r * 0.35 + time * 0.08 * MOTION * (r % 2 ? -1 : 1);
          var lx = cx + Math.cos(ang) * rr * open;
          var ly = cy + Math.sin(ang) * rr * open * 0.82;
          var col = (k + r) % 2 ? pal.leafL : pal.leafR;
          drawLeaf(lx, ly, ang, (26 + r * 12) * open * (W < 640 ? 0.8 : 1.1), col, 0.85 * e * open);
        }
      }

      // golden spores and sunlit dew
      for (var s = 0; s < seeds.length; s++) {
        var sd = seeds[s];
        var dist = sd.d * R * (0.4 + 0.6 * e);
        var sx = cx + Math.cos(sd.a + time * 0.12 * MOTION * sd.s) * dist;
        var sy = cy + Math.sin(sd.a + time * 0.12 * MOTION * sd.s) * dist * 0.85 - reveal * 30 * sd.s;
        var col2 = s % 3 === 0 ? pal.dew : pal.bloom;
        glowDot(sx, sy, sd.r * 4, col2, 0.7 * e);
        ctx.fillStyle = rgba(col2, 0.9 * e);
        ctx.beginPath(); ctx.arc(sx, sy, sd.r, 0, TAU); ctx.fill();
      }

      // the cake at the heart of the garden
      var cakeA = easeSmooth(clamp((reveal - 0.2) / 0.5, 0, 1));
      if (cakeA > 0) {
        var size = (W < 640 ? 72 : 104) * (0.6 + 0.4 * cakeA);
        glowDot(cx, cy, size * 1.7, pal.bloom, 0.6 * cakeA);
        ctx.save();
        ctx.globalAlpha = cakeA;
        ctx.font = size + "px system-ui, 'Apple Color Emoji', 'Segoe UI Emoji', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("🍰", cx, cy);
        ctx.restore();
      }
    }

    // Dark backdrop curtain that splits right along the two parallel strands.
    function drawCurtain(pal, g) {
      var ce = curtainEdges(g);
      var bgL = ctx.createLinearGradient(0, 0, W, 0);
      function veil(x0, x1) {
        if (x1 - x0 <= 0.5) return;
        var bg = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.hypot(W, H) / 2);
        bg.addColorStop(0, "rgb(" + pal.bg0 + ")");
        bg.addColorStop(1, "rgb(" + pal.bg1 + ")");
        ctx.fillStyle = bg;
        ctx.fillRect(x0, 0, x1 - x0, H);
      }
      if (S.open <= 0) { veil(0, W); return; }
      veil(0, ce.l);
      veil(ce.r, W);
      // soft shadow cast by each curtain edge onto the garden
      var sw = Math.min(60, W * 0.08);
      if (ce.l > 0.5) {
        var gl = ctx.createLinearGradient(ce.l, 0, ce.l + sw, 0);
        gl.addColorStop(0, "rgba(0,0,0,0.28)"); gl.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = gl; ctx.fillRect(ce.l, 0, sw, H);
      }
      if (ce.r < W - 0.5) {
        var gr = ctx.createLinearGradient(ce.r, 0, ce.r - sw, 0);
        gr.addColorStop(0, "rgba(0,0,0,0.28)"); gr.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = gr; ctx.fillRect(ce.r - sw, 0, sw, H);
      }
    }

    function frame(now) {
      if (finished) return;
      var t = (now - start) / 1000;
      // Skip (or the end) holds the fully opened garden instead of navigating away.
      if (holding && t < T4) { start = now - T4 * 1000; t = T4; }
      var pal = palette();
      stage.setAttribute("data-sky-stage", pal.sky);
      var g = geom();
      var time = t;

      var p1 = clamp(t / T1, 0, 1);
      var p2 = clamp((t - T1) / (T2 - T1), 0, 1);
      var unwind = easeSmooth(clamp((t - TH) / (T3 - TH), 0, 1));
      var open = easeSmooth(clamp((t - T3) / (T4 - T3), 0, 1));
      S.unwind = unwind;
      S.open = open;
      // gentle rotation while the helix is alive; frozen once it starts to unwind
      S.twist = Math.min(t, TH) * 0.13 * MOTION;
      S.vine = 1 - easeSmooth(clamp((t - T2) / (TH - T2 + 1.0), 0, 1));
      // glowing hold once the double helix is united
      S.glow = t > T2 && t < TH + 0.3 ? Math.sin(clamp((t - T2) / (TH - T2 + 0.3), 0, 1) * Math.PI) : 0;

      var reveal = easeSmooth(clamp(open / 0.85, 0, 1));
      if (open > 0) drawGarden(pal, g, Math.max(reveal, 0.15), time);
      drawCurtain(pal, g);

      var helixFade = 1;
      drawSide(pal, g, 0, p1, time, helixFade);
      drawSide(pal, g, 1, p1, time, helixFade);
      if (p2 > 0) drawRungs(pal, g, p2, time, 1);

      // warm glow breathing over the united helix during the hold
      if (S.glow > 0.01) {
        glowDot(g.cx, H / 2, Math.min(W, H) * 0.45, pal.spark, 0.16 * S.glow);
      }

      var label = t < T1 ? "Os dois lados avançam ao centro"
        : t < TH ? "As bases nitrogenadas se pareiam"
        : t < T3 ? "A hélice se desenrola em duas fitas paralelas"
        : "As duas fitas abrem a tela para o Jardim";
      if (caption.textContent !== label) caption.textContent = label;

      if (!holding && t >= T4) holdRevealed();
      if (holding && caption.textContent !== "O Jardim se abriu") caption.textContent = "O Jardim se abriu";
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function init() {
    var sec = buildCard();
    wireCake();
    if (sec) {
      var cta = document.getElementById("origem-portal-cta");
      if (cta) cta.addEventListener("click", function () { startPortal(); });
      startTendrils(sec);
    }
    window.addEventListener("pageshow", function (e) {
      if (!e.persisted) return;
      var st = document.querySelector(".origem-portal-stage");
      if (st) st.parentNode.removeChild(st);
      document.documentElement.classList.remove("origem-portal-lock");
      running = false;
      var cta2 = document.getElementById("origem-portal-cta");
      if (cta2) cta2.disabled = false;
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
