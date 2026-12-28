/* ==========================================================================
   Origem — Portal de Convergência
   Os dois lados vivos das margens (plantas, raízes e conectores) avançam até o
   centro, viram as duas fitas do DNA, pareiam as bases nitrogenadas e, da
   hélice unida, nasce o Jardim Fechado (🍰).
   ========================================================================== */
(function () {
  "use strict";

  var BOLO_URL = "../bolo/index.html";
  var UNLOCK_KEY = "jardim_bolo_unlocked";
  var TAU = Math.PI * 2;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function easeOut(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
  function easeInOut(t) { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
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
    window.location.href = BOLO_URL;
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
    var bloomFade = 0;
    function finish() {
      if (finished) return;
      finished = true;
      unlock();
      stage.classList.add("is-leaving");
      setTimeout(goGarden, 180);
    }
    skip.addEventListener("click", finish);
    stage.addEventListener("click", function (e) { if (e.target !== skip) finish(); });
    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") finish();
    });

    var reduce = reducedMotion();
    var T1 = 1.0, T2 = 2.2, T3 = 3.05;
    if (reduce) { T1 = 0.12; T2 = 0.3; T3 = 0.62; }
    var start = performance.now();
    setTimeout(function () { skip.classList.add("is-shown"); }, reduce ? 80 : 650);

    // deterministic decoration
    var seeds = [];
    for (var i = 0; i < 90; i++) {
      seeds.push({ a: Math.random() * TAU, d: Math.random(), s: 0.6 + Math.random() * 1.4, r: 1.2 + Math.random() * 2.6, ph: Math.random() * TAU });
    }

    function geom() {
      var narrow = W < 640;
      var amp = Math.min(W * (narrow ? 0.17 : 0.11), 130);
      var turns = narrow ? 2.2 : 2.6;
      var top = H * 0.06, bot = H * 0.94;
      return { amp: amp, turns: turns, top: top, bot: bot, cx: W / 2 };
    }

    // strand position: side 0 left, 1 right. theta offset pi between strands.
    function strandX(g, side, y, twist) {
      var u = (y - g.top) / (g.bot - g.top);
      var th = u * g.turns * TAU + twist;
      var s = Math.sin(th + (side === 0 ? 0 : Math.PI));
      return g.cx + s * g.amp;
    }
    function strandDepth(g, side, y, twist) {
      var u = (y - g.top) / (g.bot - g.top);
      var th = u * g.turns * TAU + twist;
      return Math.cos(th + (side === 0 ? 0 : Math.PI));
    }

    function drawLeaf(x, y, ang, len, col, a) {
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
      var twist = time * 0.55;
      var steps = 90;

      // backbone reveal: grows from the vertical middle outward as the side arrives
      var reveal = easeInOut(p1);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // main backbone + two companion filaments (sugar-phosphate double line look)
      for (var pass = 0; pass < 2; pass++) {
        ctx.beginPath();
        var started = false;
        for (var i = 0; i <= steps; i++) {
          var f = i / steps;
          var y = lerp(g.top, g.bot, f);
          var mid = Math.abs(f - 0.5) * 2; // 0 at middle, 1 at ends
          if (mid > reveal * 1.05) { started = false; continue; }
          var bx = strandX(g, side, y, twist);
          // before arriving, the strand is still out near its edge and slides inward
          var slide = easeInOut(clamp(p1 * 1.15 - mid * 0.15, 0, 1));
          var x = lerp(edge + dir * W * 0.06, bx, slide);
          var wob = Math.sin(f * 9 + time * 1.3 + side) * (1 - slide) * 14;
          x += wob;
          if (pass === 1) x += Math.cos(((y - g.top) / (g.bot - g.top)) * g.turns * TAU + twist + (side ? Math.PI : 0)) * 4.5;
          if (!started) { ctx.moveTo(x, y); started = true; }
          else ctx.lineTo(x, y);
        }
        var depthA = pass === 0 ? 0.95 : 0.45;
        ctx.strokeStyle = rgba(col, depthA * fade);
        ctx.lineWidth = pass === 0 ? (W < 640 ? 4.2 : 5.4) : 1.6;
        ctx.shadowColor = rgba(col, 0.8 * fade);
        ctx.shadowBlur = pal.light ? 6 : 16;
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
        var lslide = easeInOut(clamp(p1 * 1.15 - lmid * 0.15, 0, 1));
        var lx = lerp(edge + dir * W * 0.06, strandX(g, side, ly, twist), lslide);
        var outward = side === 0 ? Math.PI : 0;
        var up = L % 2 === 0 ? -0.75 : 0.75;
        var grow = easeOut(clamp((reveal - lmid) * 2.2, 0, 1));
        drawLeaf(lx, ly, outward + up * dir * (side === 0 ? 1 : -1) * 0.6, (W < 640 ? 16 : 24) * grow, leafCol, 0.78 * fade);
        // tiny glowing node (connector bud)
        glowDot(lx, ly, 9, col, 0.55 * fade * grow);
      }

      // sweeping vines / roots from the edge toward the strand during phase 1
      var vines = 5;
      for (var v = 0; v < vines; v++) {
        var vf = 0.12 + v * 0.19;
        var vy = lerp(g.top, g.bot, vf);
        var arrive = strandX(g, side, vy, twist);
        var vp = easeOut(clamp(p1 * 1.25 - v * 0.05, 0, 1));
        var vx1 = lerp(edge, arrive, vp);
        var bend = (v % 2 ? 1 : -1) * H * 0.08;
        ctx.strokeStyle = rgba(col, 0.82 * fade * (1 - bloomFade));
        ctx.lineWidth = W < 640 ? 2.6 : 3.4;
        ctx.beginPath();
        ctx.moveTo(edge, vy + bend * 1.6);
        ctx.bezierCurveTo(edge + dir * W * 0.18, vy + bend * 2.2, lerp(edge, arrive, 0.6), vy - bend, vx1, vy);
        ctx.stroke();
        // root hairs
        for (var h = 1; h <= 3; h++) {
          var hu = h / 4;
          if (hu > vp) break;
          var hx = lerp(edge, vx1, hu);
          var hy = vy + bend * 1.6 * (1 - hu) * (1 - hu) + (vy - bend) * 0 + Math.sin(hu * Math.PI) * bend * 0.6;
          ctx.strokeStyle = rgba(leafCol, 0.7 * fade * (1 - bloomFade));
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(hx, hy);
          ctx.quadraticCurveTo(hx + dir * 6, hy + (h % 2 ? -14 : 14), hx + dir * 16, hy + (h % 2 ? -20 : 20));
          ctx.stroke();
          drawLeaf(hx, hy, (h % 2 ? -1 : 1) * 1.15 + (dir < 0 ? Math.PI : 0), (W < 640 ? 18 : 28) * vp, leafCol, 0.72 * fade * (1 - bloomFade));
        }
        // luminous connector tip
        glowDot(vx1, vy, 14, side === 0 ? pal.pairB1 : pal.pairB2, 0.7 * fade * vp);
      }
    }

    var PAIRS = ["A·T", "C·G", "T·A", "G·C", "A·T", "G·C", "C·G", "T·A", "A·T", "C·G", "T·A"];

    function drawRungs(pal, g, p2, time, fade) {
      var twist = time * 0.55;
      var n = W < 640 ? 9 : 11;
      for (var i = 0; i < n; i++) {
        var f = (i + 0.5) / n;
        var y = lerp(g.top + 10, g.bot - 10, f);
        var xl = strandX(g, 0, y, twist);
        var xr = strandX(g, 1, y, twist);
        if (xl > xr) { var tmp = xl; xl = xr; xr = tmp; }
        var span = xr - xl;
        if (span < 14) continue; // crossing point of the helix, rung seen edge-on
        // sequential zip from top to bottom
        var local = clamp((p2 * (n + 3.2) - i * 0.82) / 1.5, 0, 1);
        if (local <= 0) continue;
        var e = easeOut(local);
        var kind = i % 2;
        var cL = kind === 0 ? pal.pairA1 : pal.pairB1;
        var cR = kind === 0 ? pal.pairA2 : pal.pairB2;
        var midX = (xl + xr) / 2;
        var lEnd = lerp(xl, midX, e);
        var rEnd = lerp(xr, midX, e);
        var joined = local >= 0.98;

        ctx.lineCap = "round";
        ctx.lineWidth = W < 640 ? 3.2 : 4.2;
        ctx.strokeStyle = rgba(cL, 0.92 * fade);
        ctx.shadowColor = rgba(cL, 0.8 * fade); ctx.shadowBlur = pal.light ? 4 : 12;
        ctx.beginPath(); ctx.moveTo(xl, y); ctx.lineTo(lEnd, y); ctx.stroke();
        ctx.strokeStyle = rgba(cR, 0.92 * fade);
        ctx.shadowColor = rgba(cR, 0.8 * fade);
        ctx.beginPath(); ctx.moveTo(xr, y); ctx.lineTo(rEnd, y); ctx.stroke();
        ctx.shadowBlur = 0;

        // molecular base bodies: rounded capsules near each strand
        var bodyW = Math.min(span * 0.34, 46);
        capsule(xl + 3, y, Math.min(bodyW, Math.max(0, lEnd - xl - 2)), cL, fade);
        capsule(xr - 3, y, -Math.min(bodyW, Math.max(0, xr - rEnd - 2)), cR, fade);

        // glowing tips
        glowDot(lEnd, y, 10, cL, 0.85 * fade);
        glowDot(rEnd, y, 10, cR, 0.85 * fade);

        if (joined) {
          // hydrogen-bond sparks: two or three short dashes across the seam
          var bonds = kind === 0 ? 2 : 3;
          for (var b = 0; b < bonds; b++) {
            var by = y + (b - (bonds - 1) / 2) * 5;
            ctx.strokeStyle = rgba(pal.bond, 0.8 * fade);
            ctx.lineWidth = 1.3;
            ctx.setLineDash([3, 3]);
            ctx.beginPath(); ctx.moveTo(midX - 9, by); ctx.lineTo(midX + 9, by); ctx.stroke();
            ctx.setLineDash([]);
          }
          var sparkAge = clamp((p2 * (n + 2) - i - 2.2) / 1.6, 0, 1);
          var sparkA = (1 - sparkAge) * 0.95 + 0.25;
          glowDot(midX, y, 16 + sparkAge * 18, pal.spark, sparkA * fade);
          // star sparkle
          ctx.strokeStyle = rgba(pal.spark, sparkA * fade);
          ctx.lineWidth = 1.2;
          var sr = 6 + sparkAge * 10;
          ctx.beginPath();
          ctx.moveTo(midX - sr, y); ctx.lineTo(midX + sr, y);
          ctx.moveTo(midX, y - sr); ctx.lineTo(midX, y + sr);
          ctx.stroke();

          // botanical-molecular glyph
          if (span > 70) {
            ctx.font = (W < 640 ? "600 10px " : "600 12px ") + "system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "bottom";
            ctx.fillStyle = rgba(pal.ink, 0.82 * fade);
            ctx.fillText(PAIRS[i % PAIRS.length], midX, y - 7);
          }
        }
      }
    }

    function capsule(x, y, w, col, fade) {
      if (Math.abs(w) < 4) return;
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

    function drawBloom(pal, g, p3, time, fade) {
      if (p3 <= 0) return;
      var e = easeOut(p3);
      var cx = g.cx, cy = H / 2;
      var R = Math.hypot(W, H) * 0.62 * e;

      // radiant dew light
      var grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(1, R));
      grd.addColorStop(0, rgba(pal.bloom, (pal.light ? 0.55 : 0.62) * fade));
      grd.addColorStop(0.35, rgba(pal.right, 0.28 * e * fade));
      grd.addColorStop(1, rgba(pal.bloom, 0));
      ctx.fillStyle = grd;
      ctx.beginPath(); ctx.arc(cx, cy, Math.max(1, R), 0, TAU); ctx.fill();

      // closed-garden canopy: rings of leaves opening outward
      var rings = 4;
      for (var r = 0; r < rings; r++) {
        var rr = R * (0.16 + r * 0.17);
        var count = 8 + r * 4;
        var open = easeOut(clamp(p3 * 1.4 - r * 0.12, 0, 1));
        for (var k = 0; k < count; k++) {
          var ang = (k / count) * TAU + r * 0.35 + time * 0.15 * (r % 2 ? -1 : 1);
          var lx = cx + Math.cos(ang) * rr * open;
          var ly = cy + Math.sin(ang) * rr * open * 0.82;
          var col = (k + r) % 2 ? pal.leafL : pal.leafR;
          drawLeaf(lx, ly, ang, (26 + r * 12) * open * (W < 640 ? 0.75 : 1), col, 0.8 * fade * open);
        }
      }

      // golden spores and dew
      for (var s = 0; s < seeds.length; s++) {
        var sd = seeds[s];
        var dist = sd.d * R * (0.4 + 0.6 * e);
        var sx = cx + Math.cos(sd.a + time * 0.2 * sd.s) * dist;
        var sy = cy + Math.sin(sd.a + time * 0.2 * sd.s) * dist * 0.85 - p3 * 30 * sd.s;
        var col2 = s % 3 === 0 ? pal.dew : pal.bloom;
        glowDot(sx, sy, sd.r * 4, col2, 0.7 * fade * e);
        ctx.fillStyle = rgba(col2, 0.9 * fade * e);
        ctx.beginPath(); ctx.arc(sx, sy, sd.r, 0, TAU); ctx.fill();
      }

      // the cake at the heart of the garden
      var cakeA = easeOut(clamp((p3 - 0.25) / 0.5, 0, 1));
      if (cakeA > 0) {
        var size = (W < 640 ? 64 : 92) * (0.6 + 0.4 * cakeA);
        glowDot(cx, cy, size * 1.6, pal.bloom, 0.55 * cakeA * fade);
        ctx.save();
        ctx.globalAlpha = cakeA * fade;
        ctx.font = size + "px system-ui, 'Apple Color Emoji', 'Segoe UI Emoji', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("🍰", cx, cy);
        ctx.restore();
      }
    }

    function frame(now) {
      if (finished) return;
      var t = (now - start) / 1000;
      var pal = palette();
      stage.setAttribute("data-sky-stage", pal.sky);
      var g = geom();
      var time = t;

      // background veil
      var bg = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.hypot(W, H) / 2);
      bg.addColorStop(0, "rgb(" + pal.bg0 + ")");
      bg.addColorStop(1, "rgb(" + pal.bg1 + ")");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      var p1 = clamp(t / T1, 0, 1);
      var p2 = clamp((t - T1) / (T2 - T1), 0, 1);
      var p3 = clamp((t - T2) / (T3 - T2), 0, 1);
      bloomFade = p3;

      var helixFade = 1 - easeInOut(clamp((p3 - 0.55) / 0.45, 0, 1)) * 0.55;
      drawSide(pal, g, 0, p1, time, helixFade);
      drawSide(pal, g, 1, p1, time, helixFade);
      if (p2 > 0) drawRungs(pal, g, reduce ? 1 : p2, time, helixFade);
      drawBloom(pal, g, p3, time, 1);

      var label = t < T1 ? "Os dois lados avançam ao centro"
        : t < T2 ? "As bases nitrogenadas se pareiam"
        : "O Jardim nasce";
      if (caption.textContent !== label) caption.textContent = label;

      if (t >= T3) { finish(); return; }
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
