(function(){
"use strict";
var isEn = (document.documentElement.lang || "").toLowerCase().indexOf("en") === 0;

function setupCanvas(canvas) {
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var w = 640, h = 360;
  function resize() {
    var r = canvas.getBoundingClientRect();
    w = Math.max(240, Math.round(r.width));
    h = Math.max(180, Math.round(r.height));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  resize();
  if (typeof ResizeObserver !== "undefined") { new ResizeObserver(resize).observe(canvas); }
  var ctx = canvas.getContext("2d");
  return {
    get w(){ return w; },
    get h(){ return h; },
    ctx: ctx,
    begin: function(){ ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); }
  };
}

function observeLoop(el, onFrame) {
  var visible = false, raf = 0, last = performance.now();
  function tick(now) {
    if (!visible) { raf = 0; return; }
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    onFrame(dt, now / 1000);
    raf = requestAnimationFrame(tick);
  }
  var io = new IntersectionObserver(function(entries) {
    for (var i = 0; i < entries.length; i++) {
      visible = entries[i].isIntersecting;
      if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    }
  }, { rootMargin: "120px" });
  io.observe(el);
  requestAnimationFrame(function(now){ onFrame(0.016, now / 1000); });
}

/* 1. FOUNTAIN RESONANCE (Page 1, Ch. III) */
function initFountain(el) {
  var T = isEn ? {
    kicker: "Instrument I · Fountain Resonance",
    title: "Fountain <em>Resonance</em>",
    badgeIdle: "Untuned", badgeDone: "Tuned",
    inst: "Adjust Frequency and Phase (or drag across the water) until the amber wave locks into cadence with the cyan current.",
    freq: "Frequency", phase: "Phase", meter: "Harmonic resonance", again: "Play again",
    whisper: "Electrum: «When two waves find the same cadence, the water rises without anyone having to pull it.»"
  } : {
    kicker: "Instrumento I · Sintonizador da Fonte",
    title: "Sintonizador da <em>Fonte</em>",
    badgeIdle: "Fora de fase", badgeDone: "Sintonizado",
    inst: "Ajuste a Frequência e a Fase (ou arraste sobre a água) até a onda dourada entrar em cadência com a corrente ciano.",
    freq: "Frequência", phase: "Fase", meter: "Ressonância harmônica", again: "Jogar novamente",
    whisper: "Electrum: «Quando duas ondas encontram a mesma cadência, a água sobe sem que ninguém precise puxá-la.»"
  };
  el.innerHTML =
    '<div class="mg-head"><div><span class="mg-kicker">' + T.kicker + '</span><h3 class="mg-title">' + T.title + '</h3></div><span class="mg-badge" data-role="badge">' + T.badgeIdle + '</span></div>' +
    '<p class="mg-inst">' + T.inst + '</p>' +
    '<div class="mg-stage"><canvas aria-label="' + T.kicker + '"></canvas></div>' +
    '<div class="mg-controls">' +
      '<div class="mg-ctrl"><label><span>' + T.freq + '</span><b data-role="fval">2.40 Hz</b></label><input type="range" data-role="freq" min="1.2" max="4.8" step="0.02" value="2.4"></div>' +
      '<div class="mg-ctrl aqua"><label><span>' + T.phase + '</span><b data-role="pval">0°</b></label><input type="range" data-role="phase" min="0" max="360" step="1" value="0"></div>' +
    '</div>' +
    '<div class="mg-meter-wrap"><div class="mg-meter-lbl"><span>' + T.meter + '</span><b data-role="res">0%</b></div><div class="mg-bar"><i data-role="bar"></i></div></div>' +
    '<div class="mg-actions"><span></span><button type="button" class="mg-btn sec" data-role="reset">' + T.again + '</button></div>' +
    '<div class="mg-unlock">' + T.whisper + '</div>';
  var canvas = el.querySelector("canvas");
  var freqIn = el.querySelector('[data-role="freq"]');
  var phaseIn = el.querySelector('[data-role="phase"]');
  var fval = el.querySelector('[data-role="fval"]');
  var pval = el.querySelector('[data-role="pval"]');
  var resLbl = el.querySelector('[data-role="res"]');
  var bar = el.querySelector('[data-role="bar"]');
  var badge = el.querySelector('[data-role="badge"]');
  var resetBtn = el.querySelector('[data-role="reset"]');
  var sc = setupCanvas(canvas);
  var targetF = 3.2, targetP = 140, curF = 2.0, curP = 20, lockTime = 0, solved = false;
  var ripples = [];
  function updateLabels(){ fval.textContent = curF.toFixed(2) + " Hz"; pval.textContent = Math.round(curP) + "°"; }
  function randomize(){
    targetF = +(1.7 + Math.random() * 2.6).toFixed(2);
    targetP = Math.round(35 + Math.random() * 290);
    curF = +(targetF > 3 ? targetF - 1.15 : targetF + 1.15).toFixed(2);
    curP = (targetP + 135) % 360;
    freqIn.value = String(curF); phaseIn.value = String(curP);
    lockTime = 0; solved = false;
    el.classList.remove("solved"); badge.textContent = T.badgeIdle;
    updateLabels();
  }
  freqIn.addEventListener("input", function(){ curF = parseFloat(freqIn.value); updateLabels(); });
  phaseIn.addEventListener("input", function(){ curP = parseFloat(phaseIn.value); updateLabels(); });
  resetBtn.addEventListener("click", randomize);
  var dragging = false;
  function applyPointer(e){
    var r = canvas.getBoundingClientRect();
    var nx = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    var ny = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
    curF = +(1.2 + nx * 3.6).toFixed(2); curP = Math.round(ny * 360);
    freqIn.value = String(curF); phaseIn.value = String(curP); updateLabels();
  }
  canvas.addEventListener("pointerdown", function(e){ dragging = true; canvas.setPointerCapture(e.pointerId); applyPointer(e); });
  canvas.addEventListener("pointermove", function(e){ if (dragging) applyPointer(e); });
  canvas.addEventListener("pointerup", function(){ dragging = false; });
  canvas.addEventListener("pointercancel", function(){ dragging = false; });
  function computeResonance(){
    var df = Math.abs(curF - targetF) / 1.8;
    var dp = Math.abs(curP - targetP) % 360; if (dp > 180) dp = 360 - dp;
    var pn = dp / 110;
    return Math.max(0, Math.min(1, Math.exp(-(df * df * 2.2 + pn * pn * 1.8))));
  }
  randomize();
  observeLoop(el, function(dt, t){
    var ctx = sc.ctx, w = sc.w, h = sc.h;
    sc.begin();
    var res = computeResonance(), pct = Math.round(res * 100);
    resLbl.textContent = pct + "%"; bar.style.width = pct + "%";
    if (!solved) {
      if (res >= 0.91) {
        lockTime += dt;
        if (Math.random() < 0.35) ripples.push({ x: w * (0.2 + Math.random() * 0.6), y: h * 0.5, r: 6, a: 0.7 });
        if (lockTime >= 0.85) {
          solved = true; el.classList.add("solved"); badge.textContent = T.badgeDone;
          for (var i = 0; i < 6; i++) ripples.push({ x: w * (0.18 + i * 0.13), y: h * 0.5, r: 8 + i * 6, a: 0.95 });
        }
      } else { lockTime = Math.max(0, lockTime - dt * 1.5); }
    }
    var bg = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, w * 0.6);
    bg.addColorStop(0, solved ? "rgba(127,214,210,0.16)" : "rgba(127,214,210," + (0.04 + res * 0.08).toFixed(3) + ")");
    bg.addColorStop(1, "rgba(5,8,12,0)");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(255,255,255,0.045)"; ctx.lineWidth = 1;
    for (var g = 1; g < 5; g++) { var gy = (h / 5) * g; ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke(); }
    for (var r = ripples.length - 1; r >= 0; r--) {
      var rp = ripples[r]; rp.r += dt * 75; rp.a -= dt * 0.55;
      if (rp.a <= 0) { ripples.splice(r, 1); continue; }
      ctx.strokeStyle = "rgba(241,208,150," + rp.a.toFixed(3) + ")"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
    }
    var amp = h * 0.25, mid = h * 0.5, tpRad = targetP * Math.PI / 180, cpRad = curP * Math.PI / 180;
    ctx.save(); ctx.strokeStyle = "rgba(127,214,210,0.85)"; ctx.shadowColor = "rgba(127,214,210,0.65)"; ctx.shadowBlur = 12; ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (var x = 0; x <= w; x += 3) { var u = (x / w) * Math.PI * 2; var y = mid + Math.sin(u * targetF + tpRad - t * 1.9) * amp; if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    ctx.stroke(); ctx.restore();
    ctx.save(); ctx.strokeStyle = solved ? "rgba(241,208,150,0.98)" : "rgba(226,181,111,0.9)"; ctx.shadowColor = "rgba(226,181,111,0.7)"; ctx.shadowBlur = 10 + res * 12; ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (var x2 = 0; x2 <= w; x2 += 3) { var u2 = (x2 / w) * Math.PI * 2; var y2 = mid + Math.sin(u2 * curF + cpRad - t * 1.9) * amp; if (x2 === 0) ctx.moveTo(x2, y2); else ctx.lineTo(x2, y2); }
    ctx.stroke(); ctx.restore();
    if (res > 0.65) {
      ctx.fillStyle = "rgba(241,208,150," + ((res - 0.65) * 2.2).toFixed(2) + ")";
      for (var k = 1; k <= 7; k++) { var kx = (w / 8) * k; var ku = (kx / w) * Math.PI * 2; var ky = mid + Math.sin(ku * targetF + tpRad - t * 1.9) * amp; ctx.beginPath(); ctx.arc(kx, ky, 2.5 + res * 2.5, 0, Math.PI * 2); ctx.fill(); }
    }
  });
}

/* 2. CALIBRATING THE CRACK (Page 1, Ch. X) */
function initCrack(el) {
  var T = isEn ? {
    kicker: "Instrument II · Calibrating the Crack",
    title: "Calibrating the <em>Crack</em>",
    badgeIdle: "0 / 3 Glyphs", badgeDone: "Corridor Open",
    inst: "Drag the focus lens along the hairline crack and keep Aperture in the listening band (without forcing the ruler into collapse) to reveal all 3 luminous glyphs.",
    ap: "Aperture", tension: "Ruler tension", again: "Play again",
    whisper: "From the other side of the wall: «The crack was never too narrow — it was the ruler that demanded space stand still.»"
  } : {
    kicker: "Instrumento II · A Fenda no Muro",
    title: "Calibrar a <em>Fenda</em>",
    badgeIdle: "0 / 3 Glifos", badgeDone: "Corredor aberto",
    inst: "Arraste a lente de foco pela linha de luz no muro e mantenha a Abertura na faixa de escuta (sem forçar a régua ao colapso) para revelar os 3 glifos luminosos.",
    ap: "Abertura", tension: "Tensão da régua", again: "Jogar novamente",
    whisper: "Do outro lado do muro: «A fenda nunca foi estreita demais — era a régua que exigia que o espaço ficasse parado.»"
  };
  el.innerHTML =
    '<div class="mg-head"><div><span class="mg-kicker">' + T.kicker + '</span><h3 class="mg-title">' + T.title + '</h3></div><span class="mg-badge" data-role="badge">' + T.badgeIdle + '</span></div>' +
    '<p class="mg-inst">' + T.inst + '</p>' +
    '<div class="mg-stage"><canvas aria-label="' + T.kicker + '"></canvas></div>' +
    '<div class="mg-controls">' +
      '<div class="mg-ctrl"><label><span>' + T.ap + '</span><b data-role="apval">52%</b></label><input type="range" data-role="ap" min="15" max="100" step="1" value="52"></div>' +
      '<div class="mg-meter-wrap" style="margin-top:0"><div class="mg-meter-lbl"><span>' + T.tension + '</span><b data-role="tval">32%</b></div><div class="mg-bar" data-role="tbarwrap"><i data-role="tbar"></i></div></div>' +
    '</div>' +
    '<div class="mg-actions"><span></span><button type="button" class="mg-btn sec" data-role="reset">' + T.again + '</button></div>' +
    '<div class="mg-unlock">' + T.whisper + '</div>';
  var canvas = el.querySelector("canvas");
  var apIn = el.querySelector('[data-role="ap"]');
  var apVal = el.querySelector('[data-role="apval"]');
  var tVal = el.querySelector('[data-role="tval"]');
  var tBar = el.querySelector('[data-role="tbar"]');
  var tBarWrap = el.querySelector('[data-role="tbarwrap"]');
  var badge = el.querySelector('[data-role="badge"]');
  var resetBtn = el.querySelector('[data-role="reset"]');
  var sc = setupCanvas(canvas);
  var lensX = 0.5, lensY = 0.5, aperture = 52, solved = false, glyphs = [];
  function reset(){
    glyphs = [
      { x: 0.22 + Math.random() * 0.12, y: 0.44 + (Math.random() - 0.5) * 0.14, charge: 0, found: false, sym: "0→1" },
      { x: 0.48 + (Math.random() - 0.5) * 0.08, y: 0.50 + (Math.random() - 0.5) * 0.14, charge: 0, found: false, sym: "◈" },
      { x: 0.72 + Math.random() * 0.12, y: 0.54 + (Math.random() - 0.5) * 0.14, charge: 0, found: false, sym: "∞" }
    ];
    aperture = 52; apIn.value = "52"; apVal.textContent = "52%"; solved = false;
    el.classList.remove("solved"); badge.textContent = T.badgeIdle;
  }
  apIn.addEventListener("input", function(){ aperture = parseInt(apIn.value, 10); apVal.textContent = aperture + "%"; });
  resetBtn.addEventListener("click", reset);
  function moveLens(e){
    var r = canvas.getBoundingClientRect();
    lensX = Math.max(0.06, Math.min(0.94, (e.clientX - r.left) / r.width));
    lensY = Math.max(0.1, Math.min(0.9, (e.clientY - r.top) / r.height));
  }
  var dragging = false;
  canvas.addEventListener("pointerdown", function(e){ dragging = true; canvas.setPointerCapture(e.pointerId); moveLens(e); });
  canvas.addEventListener("pointermove", function(e){ if (dragging || e.pointerType === "mouse") moveLens(e); });
  canvas.addEventListener("pointerup", function(){ dragging = false; });
  canvas.addEventListener("pointercancel", function(){ dragging = false; });
  reset();
  observeLoop(el, function(dt, t){
    var ctx = sc.ctx, w = sc.w, h = sc.h;
    sc.begin();
    var tension = Math.min(100, Math.max(8, Math.round(aperture < 40 ? 18 : 18 + (aperture - 40) * 1.45)));
    var collapsed = aperture > 78, sweet = aperture >= 38 && aperture <= 74;
    tVal.textContent = tension + "%"; tBar.style.width = tension + "%";
    tBarWrap.classList.toggle("danger", collapsed);
    ctx.save();
    ctx.strokeStyle = solved ? "rgba(241,208,150,0.85)" : "rgba(127,214,210,0.45)";
    ctx.shadowColor = solved ? "rgba(241,208,150,0.8)" : "rgba(127,214,210,0.6)";
    ctx.shadowBlur = solved ? 26 : 10; ctx.lineWidth = solved ? 22 : (collapsed ? 1 : 2.5);
    ctx.beginPath(); ctx.moveTo(0, h * 0.5);
    for (var i = 1; i <= 12; i++) ctx.lineTo((w / 12) * i, h * 0.5 + Math.sin(i * 1.3 + (collapsed ? t * 18 : 0)) * (collapsed ? 9 : 14));
    ctx.stroke(); ctx.restore();
    ctx.fillStyle = "rgba(226,181,111,0.28)";
    for (var p = 0; p < 24; p++) ctx.fillRect((p * 53 + t * 28) % w, h * 0.5 + Math.sin(p * 2.1 + t * 2.4) * 26, 1.8, 1.8);
    var lx = lensX * w, ly = lensY * h, rad = (aperture / 100) * Math.min(w, h) * 0.34, foundCount = 0;
    for (var k = 0; k < glyphs.length; k++) {
      var g = glyphs[k], gx = g.x * w, gy = g.y * h, dist = Math.hypot(gx - lx, gy - ly);
      if (!g.found && sweet && dist < rad * 0.85) { g.charge = Math.min(1, g.charge + dt * 1.25); if (g.charge >= 1) g.found = true; }
      else if (!g.found) { g.charge = Math.max(0, g.charge - dt * 0.45); }
      if (g.found) foundCount++;
      var vis = g.found ? 1 : (dist < rad * 1.1 && !collapsed ? Math.max(0.18, g.charge) : 0.08);
      ctx.save(); ctx.globalAlpha = vis; ctx.strokeStyle = g.found ? "#f1d096" : "#7fd6d2"; ctx.lineWidth = g.found ? 2.2 : 1.4;
      ctx.beginPath(); ctx.arc(gx, gy, 18, 0, Math.PI * 2); ctx.stroke();
      if (!g.found && g.charge > 0) { ctx.strokeStyle = "#f1d096"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(gx, gy, 22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * g.charge); ctx.stroke(); }
      ctx.fillStyle = g.found ? "#f1d096" : "#7fd6d2"; ctx.font = "600 13px monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(g.sym, gx, gy); ctx.restore();
    }
    if (!solved) {
      badge.textContent = isEn ? (foundCount + " / 3 Glyphs") : (foundCount + " / 3 Glifos");
      if (foundCount === 3) { solved = true; el.classList.add("solved"); badge.textContent = T.badgeDone; }
    }
    ctx.save();
    var j = collapsed ? (Math.random() - 0.5) * 6 : 0;
    var grd = ctx.createRadialGradient(lx + j, ly + j, 4, lx + j, ly + j, rad);
    grd.addColorStop(0, collapsed ? "rgba(224,90,71,0.18)" : "rgba(127,214,210,0.14)"); grd.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(lx + j, ly + j, rad, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = collapsed ? "rgba(224,90,71,0.85)" : (sweet ? "rgba(241,208,150,0.85)" : "rgba(127,214,210,0.55)");
    ctx.lineWidth = 2; ctx.setLineDash(collapsed ? [6, 6] : []);
    ctx.beginPath(); ctx.arc(lx + j, ly + j, rad, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  });
}

/* 3. THE WHEEL AND THE CYAN THREADS (Page 2, Section II) */
function initWheel(el) {
  var T = isEn ? {
    kicker: "Instrument I · The Wheel and the Cyan Threads",
    title: "The Wheel &amp; the <em>Cyan Threads</em>",
    badgeIdle: "Ready", badgeRun: "Holding lane", badgeDone: "Agency Held",
    inst: "Cyan threads tug the wheel toward autopilot drift. Drag on the road, tap Left / Right, or use Arrow / A-D keys to hold the golden lane for 10 seconds.",
    start: "Start run", again: "Play again", left: "← Left", right: "Right →", meter: "Human steering held",
    whisper: "Ten seconds of real steering: the cyan threads only take the wheel when the hand agrees to rest on autopilot."
  } : {
    kicker: "Instrumento I · O Volante e os Fios Ciano",
    title: "O Volante e os <em>Fios Ciano</em>",
    badgeIdle: "Pronto", badgeRun: "No volante", badgeDone: "Direção mantida",
    inst: "Fios ciano puxam o volante para o piloto automático. Arraste na pista, use os botões Esquerda / Direita ou as setas / A-D para segurar a faixa dourada por 10 segundos.",
    start: "Iniciar trajeto", again: "Jogar novamente", left: "← Esquerda", right: "Direita →", meter: "Tempo de direção própria",
    whisper: "Dez segundos de direção própria: os fios ciano só tomam o volante quando a mão aceita descansar no piloto automático."
  };
  el.innerHTML =
    '<div class="mg-head"><div><span class="mg-kicker">' + T.kicker + '</span><h3 class="mg-title">' + T.title + '</h3></div><span class="mg-badge" data-role="badge">' + T.badgeIdle + '</span></div>' +
    '<p class="mg-inst">' + T.inst + '</p>' +
    '<div class="mg-stage"><canvas aria-label="' + T.kicker + '"></canvas></div>' +
    '<div class="mg-meter-wrap"><div class="mg-meter-lbl"><span>' + T.meter + '</span><b data-role="time">0.0s / 10.0s</b></div><div class="mg-bar"><i data-role="bar"></i></div></div>' +
    '<div class="mg-actions"><div class="mg-steer-row"><button type="button" class="mg-steer-btn" data-role="left">' + T.left + '</button><button type="button" class="mg-steer-btn" data-role="right">' + T.right + '</button></div><button type="button" class="mg-btn" data-role="start">' + T.start + '</button></div>' +
    '<div class="mg-unlock">' + T.whisper + '</div>';
  var canvas = el.querySelector("canvas");
  var badge = el.querySelector('[data-role="badge"]');
  var timeLbl = el.querySelector('[data-role="time"]');
  var bar = el.querySelector('[data-role="bar"]');
  var startBtn = el.querySelector('[data-role="start"]');
  var leftBtn = el.querySelector('[data-role="left"]');
  var rightBtn = el.querySelector('[data-role="right"]');
  var sc = setupCanvas(canvas);
  var running = false, solved = false, carX = 0, hold = 0, steerInput = 0, ptrTarget = null;
  var rain = []; for (var r = 0; r < 42; r++) rain.push({ x: Math.random(), y: Math.random(), v: 0.7 + Math.random() * 0.9 });
  function startRun(){ running = true; solved = false; carX = 0; hold = 0; el.classList.remove("solved"); badge.textContent = T.badgeRun; startBtn.textContent = T.again; }
  startBtn.addEventListener("click", startRun);
  function bindHold(btn, dir){
    function down(e){ e.preventDefault(); if (!running && !solved) startRun(); steerInput = dir; }
    function up(){ if (steerInput === dir) steerInput = 0; }
    btn.addEventListener("pointerdown", down); btn.addEventListener("pointerup", up); btn.addEventListener("pointerleave", up); btn.addEventListener("pointercancel", up);
  }
  bindHold(leftBtn, -1); bindHold(rightBtn, 1);
  canvas.addEventListener("pointerdown", function(e){ if (!running && !solved) startRun(); canvas.setPointerCapture(e.pointerId); var r = canvas.getBoundingClientRect(); ptrTarget = ((e.clientX - r.left) / r.width) * 2 - 1; });
  canvas.addEventListener("pointermove", function(e){ if (ptrTarget === null) return; var r = canvas.getBoundingClientRect(); ptrTarget = Math.max(-0.9, Math.min(0.9, ((e.clientX - r.left) / r.width) * 2 - 1)); });
  canvas.addEventListener("pointerup", function(){ ptrTarget = null; });
  canvas.addEventListener("pointercancel", function(){ ptrTarget = null; });
  window.addEventListener("keydown", function(e){ if (!running) return; if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") steerInput = -1; if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") steerInput = 1; });
  window.addEventListener("keyup", function(e){ if (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "a" || e.key === "A" || e.key === "d" || e.key === "D") steerInput = 0; });
  observeLoop(el, function(dt, t){
    var ctx = sc.ctx, w = sc.w, h = sc.h;
    sc.begin();
    var pull = running ? (Math.sin(t * 1.85) * 0.48 + Math.sin(t * 3.1 + 1.1) * 0.34) : 0;
    if (running) {
      carX += pull * dt;
      if (ptrTarget !== null) carX += (ptrTarget - carX) * Math.min(1, dt * 6.5);
      else if (steerInput !== 0) carX += steerInput * 1.25 * dt;
      carX = Math.max(-0.88, Math.min(0.88, carX));
      if (Math.abs(carX) <= 0.30) hold = Math.min(10, hold + dt);
      else hold = Math.max(0, hold - dt * 1.1);
      if (hold >= 10) { running = false; solved = true; el.classList.add("solved"); badge.textContent = T.badgeDone; }
    }
    timeLbl.textContent = hold.toFixed(1) + "s / 10.0s"; bar.style.width = (hold * 10).toFixed(1) + "%";
    var horizon = h * 0.28, roadTopW = w * 0.14, roadBotW = w * 0.86;
    var sky = ctx.createLinearGradient(0, 0, 0, horizon); sky.addColorStop(0, "#050910"); sky.addColorStop(1, "rgba(25,45,56,0.45)");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, horizon);
    ctx.fillStyle = "#0a0f14"; ctx.beginPath(); ctx.moveTo(w/2 - roadTopW/2, horizon); ctx.lineTo(w/2 + roadTopW/2, horizon); ctx.lineTo(w/2 + roadBotW/2, h); ctx.lineTo(w/2 - roadBotW/2, h); ctx.closePath(); ctx.fill();
    var inLane = Math.abs(carX) <= 0.30, laneTop = roadTopW * 0.32, laneBot = roadBotW * 0.32;
    ctx.fillStyle = inLane ? "rgba(226,181,111,0.14)" : "rgba(224,90,71,0.12)";
    ctx.beginPath(); ctx.moveTo(w/2 - laneTop, horizon); ctx.lineTo(w/2 + laneTop, horizon); ctx.lineTo(w/2 + laneBot, h); ctx.lineTo(w/2 - laneBot, h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = inLane ? "rgba(226,181,111,0.6)" : "rgba(224,90,71,0.65)"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(w/2 - laneTop, horizon); ctx.lineTo(w/2 - laneBot, h); ctx.moveTo(w/2 + laneTop, horizon); ctx.lineTo(w/2 + laneBot, h); ctx.stroke();
    ctx.strokeStyle = "rgba(241,208,150,0.4)"; ctx.lineWidth = 2;
    for (var i = 0; i < 6; i++) { var p = ((i / 6) + (t * 0.55) % 1) % 1; var y1 = horizon + p * p * (h - horizon); var y2 = horizon + Math.min(1, (p + 0.08) * (p + 0.08)) * (h - horizon); ctx.beginPath(); ctx.moveTo(w/2, y1); ctx.lineTo(w/2, y2); ctx.stroke(); }
    ctx.strokeStyle = "rgba(127,214,210,0.22)"; ctx.lineWidth = 1;
    for (var j = 0; j < rain.length; j++) { var rn = rain[j]; rn.y = (rn.y + dt * rn.v) % 1; ctx.beginPath(); ctx.moveTo(rn.x * w, rn.y * h); ctx.lineTo(rn.x * w - 3, rn.y * h + 12); ctx.stroke(); }
    var cx = w / 2 + carX * (roadBotW * 0.44), cy = h * 0.78;
    var pullSide = pull >= 0 ? w : 0, pullAlpha = running ? Math.min(0.85, 0.25 + Math.abs(pull) * 0.8) : 0.25;
    ctx.save(); ctx.strokeStyle = "rgba(127,214,210," + pullAlpha.toFixed(2) + ")"; ctx.shadowColor = "rgba(127,214,210,0.7)"; ctx.shadowBlur = 10; ctx.lineWidth = 1.6;
    for (var k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(pullSide, cy + k * 24 - 16); ctx.quadraticCurveTo((pullSide + cx) * 0.5, cy + k * 14 + Math.sin(t * 6 + k) * 8, cx, cy + k * 6); ctx.stroke(); }
    ctx.restore();
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(carX * 0.65);
    ctx.strokeStyle = inLane ? "#f1d096" : "#e05a47"; ctx.shadowColor = inLane ? "rgba(241,208,150,0.75)" : "rgba(224,90,71,0.75)"; ctx.shadowBlur = 14; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(20, 0); ctx.moveTo(0, 0); ctx.lineTo(0, 20); ctx.stroke();
    ctx.fillStyle = "#0a0f14"; ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
  });
}

/* 4. THE THERMAL LEDGER (Page 2, Sections IV-V) */
function initThermal(el) {
  var T = isEn ? {
    kicker: "Instrument II · The Thermal Ledger",
    title: "The Thermal <em>Ledger</em>",
    badgeIdle: "Overheating", badgeWarn: "Thermal Collapse", badgeDone: "Equilibrium",
    inst: "Balance the three allocations. Pouring everything into Castle and Machine overheats the biological radiator; bring heat into the living equilibrium band.",
    castle: "Castle / Showcase", machine: "Machine / Mill", body: "Body / Radiator", heat: "Radiator heat", again: "Play again",
    whisper: "Living equilibrium: when the body is tended before the showcase, heat circulates again without melting whoever holds up the castle."
  } : {
    kicker: "Instrumento II · A Balança Térmica",
    title: "A Balança <em>Térmica</em>",
    badgeIdle: "Superaquecendo", badgeWarn: "Colapso térmico", badgeDone: "Equilíbrio vivo",
    inst: "Equilibre as três alavancas. Jogar tudo na Vitrine e na Máquina superaquece o radiador biológico; traga o calor para a faixa viva de equilíbrio.",
    castle: "Vitrine / Castelo", machine: "Máquina / Moinho", body: "Corpo / Radiador", heat: "Calor no radiador", again: "Jogar novamente",
    whisper: "Equilíbrio vivo: quando o corpo recebe antes da vitrine, o calor volta a circular sem derreter quem sustenta o castelo."
  };
  el.innerHTML =
    '<div class="mg-head"><div><span class="mg-kicker">' + T.kicker + '</span><h3 class="mg-title">' + T.title + '</h3></div><span class="mg-badge" data-role="badge">' + T.badgeIdle + '</span></div>' +
    '<p class="mg-inst">' + T.inst + '</p>' +
    '<div class="mg-stage"><canvas aria-label="' + T.kicker + '"></canvas></div>' +
    '<div class="mg-controls">' +
      '<div class="mg-ctrl"><label><span>' + T.castle + '</span><b data-role="v1">80%</b></label><input type="range" data-role="s1" min="0" max="100" value="80"></div>' +
      '<div class="mg-ctrl"><label><span>' + T.machine + '</span><b data-role="v2">85%</b></label><input type="range" data-role="s2" min="0" max="100" value="85"></div>' +
      '<div class="mg-ctrl aqua"><label><span>' + T.body + '</span><b data-role="v3">15%</b></label><input type="range" data-role="s3" min="0" max="100" value="15"></div>' +
    '</div>' +
    '<div class="mg-meter-wrap"><div class="mg-meter-lbl"><span>' + T.heat + '</span><b data-role="hval">88%</b></div><div class="mg-bar" data-role="hbarwrap"><i data-role="hbar"></i></div></div>' +
    '<div class="mg-actions"><span></span><button type="button" class="mg-btn sec" data-role="reset">' + T.again + '</button></div>' +
    '<div class="mg-unlock">' + T.whisper + '</div>';
  var canvas = el.querySelector("canvas");
  var s1 = el.querySelector('[data-role="s1"]'), s2 = el.querySelector('[data-role="s2"]'), s3 = el.querySelector('[data-role="s3"]');
  var v1 = el.querySelector('[data-role="v1"]'), v2 = el.querySelector('[data-role="v2"]'), v3 = el.querySelector('[data-role="v3"]');
  var hval = el.querySelector('[data-role="hval"]'), hbar = el.querySelector('[data-role="hbar"]'), hbarwrap = el.querySelector('[data-role="hbarwrap"]');
  var badge = el.querySelector('[data-role="badge"]'), resetBtn = el.querySelector('[data-role="reset"]');
  var sc = setupCanvas(canvas);
  var castle = 80, machine = 85, body = 15, hold = 0, solved = false;
  function sync(){ castle = parseInt(s1.value, 10); machine = parseInt(s2.value, 10); body = parseInt(s3.value, 10); v1.textContent = castle + "%"; v2.textContent = machine + "%"; v3.textContent = body + "%"; }
  function reset(){ s1.value = "80"; s2.value = "85"; s3.value = "15"; hold = 0; solved = false; el.classList.remove("solved"); sync(); }
  s1.addEventListener("input", sync); s2.addEventListener("input", sync); s3.addEventListener("input", sync);
  resetBtn.addEventListener("click", reset); reset();
  observeLoop(el, function(dt, t){
    var ctx = sc.ctx, w = sc.w, h = sc.h;
    sc.begin();
    var load = (castle * 0.52 + machine * 0.58) - body * 0.62;
    var heat = Math.max(5, Math.min(100, Math.round(28 + load * 0.85)));
    var collapse = heat >= 78;
    var balanced = body >= 45 && heat >= 22 && heat <= 56 && (castle + machine) >= 40;
    hval.textContent = heat + "%"; hbar.style.width = heat + "%"; hbarwrap.classList.toggle("danger", collapse);
    if (!solved) {
      if (balanced) {
        hold += dt; badge.textContent = isEn ? "Stabilizing..." : "Estabilizando...";
        if (hold >= 1.0) { solved = true; el.classList.add("solved"); badge.textContent = T.badgeDone; }
      } else { hold = Math.max(0, hold - dt * 1.4); badge.textContent = collapse ? T.badgeWarn : T.badgeIdle; }
    }
    var nodes = [
      { x: w * 0.2, y: h * 0.28, val: castle, color: "#e2b56f", lbl: isEn ? "CASTLE" : "VITRINE" },
      { x: w * 0.8, y: h * 0.28, val: machine, color: "#c99652", lbl: isEn ? "MACHINE" : "MÁQUINA" },
      { x: w * 0.5, y: h * 0.82, val: body, color: "#7fd6d2", lbl: isEn ? "BODY" : "CORPO" }
    ];
    var cx = w * 0.5, cy = h * 0.5;
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      ctx.strokeStyle = n.color; ctx.globalAlpha = 0.25 + (n.val / 100) * 0.65; ctx.lineWidth = 1.5 + (n.val / 100) * 3;
      ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(cx, cy); ctx.stroke();
      var p = (t * (0.4 + n.val / 140)) % 1;
      ctx.fillStyle = n.color; ctx.globalAlpha = 0.9;
      ctx.beginPath(); ctx.arc(n.x + (cx - n.x) * p, n.y + (cy - n.y) * p, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    var radColor = collapse ? "rgba(224,90,71," : (balanced || solved ? "rgba(127,214,210," : "rgba(226,181,111,");
    var glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, 68 + heat * 0.35);
    glow.addColorStop(0, radColor + "0.42)"); glow.addColorStop(1, radColor + "0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, 78, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = collapse ? "#e05a47" : (balanced || solved ? "#7fd6d2" : "#e2b56f"); ctx.lineWidth = 2.4;
    for (var f = -3; f <= 3; f++) { var fx = cx + f * 9, jit = collapse ? Math.sin(t * 28 + f) * 2.5 : 0; ctx.beginPath(); ctx.moveTo(fx, cy - 19 + jit); ctx.lineTo(fx, cy + 19 + jit); ctx.stroke(); }
    for (var m = 0; m < nodes.length; m++) {
      var nd = nodes[m]; ctx.fillStyle = "#0a1016"; ctx.strokeStyle = nd.color; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(nd.x, nd.y, 18 + (nd.val / 100) * 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = nd.color; ctx.font = "600 10px monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(nd.lbl, nd.x, nd.y);
    }
  });
}

/* 5. THE FIVE NODES OF THE COCOON S5 (Page 2, Section VII) */
function initCocoon(el) {
  var T = isEn ? {
    kicker: "Instrument III · The Five Nodes of the Cocoon",
    title: "The Five <em>Nodes</em> (S₅)",
    badgeIdle: "0 / 5 Balanced", badgeDone: "S₅ Integrated",
    inst: "Hover or tap any node to hear its cue before clicking. Warm beacon and bright rising chime mark the exact click that brings the five nodes closer to harmony.",
    legend: "Warm / clear note: closer · Cyan / neutral: sideways · Indigo / low tap: farther · Hover or tap to hear each node",
    hint: "0 · cyan  |  0→1 · harmony  |  1 · amber",
    prox: "Thermal proximity",
    again: "Scramble again",
    soundOn: "Sound: On", soundOff: "Sound: Off",
    guideOn: "Guide: On", guideOff: "Guide: Free",
    summon: "Summon Badger",
    heatLabels: [
      "Full harmony · S₅ song",
      "Boiling · fast pulse",
      "Warm · melody forming",
      "Cool · searching",
      "Cold · slow pulse"
    ],
    whisper: "S₅ web integrated: no node erased another — five distinct points sustain the cocoon without collapse."
  } : {
    kicker: "Instrumento III · Os Cinco Nós do Casulo",
    title: "Os Cinco <em>Nós</em> (S₅)",
    badgeIdle: "0 / 5 Em harmonia", badgeDone: "S₅ Integrado",
    inst: "Passe o mouse ou toque em cada nó para ouvir a pista antes de clicar. Brilho quente e nota clara ascendente mostram exatamente qual nó aproxima a combinação.",
    legend: "Quente / nota clara: aproxima · Ciano / neutro: mantém · Índigo / grave: afasta · Passe o mouse para ouvir cada nó",
    hint: "0 · ciano  |  0→1 · harmonia  |  1 · âmbar",
    prox: "Proximidade térmica",
    again: "Embaralhar novamente",
    soundOn: "Som: Ativo", soundOff: "Som: Mudo",
    guideOn: "Guia: Ativo", guideOff: "Guia: Livre",
    summon: "Chamar Texugo",
    heatLabels: [
      "Harmonia plena · música S₅",
      "Fervendo · pulso rápido",
      "Quente · formando melodia",
      "Morno · buscando ordem",
      "Frio · pulso lento"
    ],
    whisper: "Teia S₅ integrada: nenhum nó apagou o outro — cinco pontos distintos sustentam o casulo sem colapso."
  };

  el.innerHTML =
    '<div class="mg-head"><div><span class="mg-kicker">' + T.kicker + '</span><h3 class="mg-title">' + T.title + '</h3></div><span class="mg-badge" data-role="badge">' + T.badgeIdle + '</span></div>' +
    '<p class="mg-inst">' + T.inst + '</p>' +
    '<div class="mg-stage" data-role="stage"><canvas aria-label="' + T.kicker + '"></canvas></div>' +
    '<div class="mg-meter-wrap" style="margin-top:.85rem">' +
      '<div class="mg-meter-lbl"><span>' + T.prox + '</span><b data-role="heatlbl" style="transition:color .25s">—</b></div>' +
      '<div style="position:relative;height:9px;border-radius:999px;background:linear-gradient(90deg,#2d6bff 0%,#22d3ee 28%,#34d399 52%,#facc15 74%,#fb563a 92%,#f1d096 100%);box-shadow:inset 0 0 0 1px rgba(255,255,255,.14)">' +
        '<span data-role="heatdot" style="position:absolute;top:50%;left:10%;width:15px;height:15px;border-radius:50%;transform:translate(-50%,-50%);background:#fff;border:2px solid #05080c;box-shadow:0 0 12px rgba(255,255,255,.85);transition:left .28s cubic-bezier(.22,1,.36,1),box-shadow .25s"></span>' +
      '</div>' +
      '<p style="margin:.45rem 0 0;font-family:var(--sans);font-size:.73rem;line-height:1.4;color:var(--mute)">' + T.legend + '</p>' +
    '</div>' +
    '<div class="mg-actions">' +
      '<span style="font-family:var(--mono);font-size:.72rem;letter-spacing:.12em;color:var(--mute);text-transform:uppercase">' + T.hint + '</span>' +
      '<div style="display:flex;gap:.48rem;flex-wrap:wrap;align-items:center">' +
        '<button type="button" class="mg-btn sec" data-role="guide" aria-pressed="true">' + T.guideOn + '</button>' +
        '<button type="button" class="mg-btn sec" data-role="sound" aria-pressed="true">' + T.soundOn + '</button>' +
        '<button type="button" class="mg-btn sec" data-role="reset">' + T.again + '</button>' +
      '</div>' +
    '</div>' +
    '<div class="mg-unlock"><span>' + T.whisper + '</span> <button type="button" class="mg-btn sec" data-role="summon" style="margin-left:.6rem;padding:.26rem .68rem;font-size:.68rem;vertical-align:middle">' + T.summon + '</button></div>';

  var stage = el.querySelector('[data-role="stage"]');
  var canvas = el.querySelector("canvas");
  var badge = el.querySelector('[data-role="badge"]');
  var heatLbl = el.querySelector('[data-role="heatlbl"]');
  var heatDot = el.querySelector('[data-role="heatdot"]');
  var guideBtn = el.querySelector('[data-role="guide"]');
  var soundBtn = el.querySelector('[data-role="sound"]');
  var resetBtn = el.querySelector('[data-role="reset"]');
  var summonBtn = el.querySelector('[data-role="summon"]');
  var sc = setupCanvas(canvas);

  // Create 5 accessible transparent hit-target buttons synced to node coordinates
  var nodeBtns = [];
  for (var bi = 0; bi < 5; bi++) {
    var nb = document.createElement("button");
    nb.type = "button";
    nb.className = "s5-node-hit";
    nb.setAttribute("data-s5-node", String(bi));
    nb.setAttribute("aria-label", (isEn ? "Node " : "Nó ") + (bi + 1));
    nb.style.cssText = "position:absolute;width:48px;height:48px;border-radius:50%;transform:translate(-50%,-50%);background:transparent;border:0;padding:0;cursor:pointer;z-index:3;touch-action:manipulation;";
    stage.appendChild(nb);
    nodeBtns.push(nb);
  }

  // Exact BFS table over all 3^5 = 243 states for +1 mod 3 moves to [1,1,1,1,1]
  function encState(s) { return s[0] + s[1] * 3 + s[2] * 9 + s[3] * 27 + s[4] * 81; }
  function decState(id) { return [id % 3, Math.floor(id / 3) % 3, Math.floor(id / 9) % 3, Math.floor(id / 27) % 3, Math.floor(id / 81) % 3]; }
  var distTable = new Int8Array(243);
  for (var di = 0; di < 243; di++) distTable[di] = -1;
  var goalId = encState([1, 1, 1, 1, 1]);
  distTable[goalId] = 0;
  var bfsQ = [goalId], bfsHead = 0;
  while (bfsHead < bfsQ.length) {
    var curId = bfsQ[bfsHead++], curD = distTable[curId], curS = decState(curId);
    for (var mv = 0; mv < 5; mv++) {
      var prev = [curS[0], curS[1], curS[2], curS[3], curS[4]];
      prev[mv] = (prev[mv] + 2) % 3;
      prev[(mv + 4) % 5] = (prev[(mv + 4) % 5] + 2) % 3;
      prev[(mv + 1) % 5] = (prev[(mv + 1) % 5] + 2) % 3;
      var pid = encState(prev);
      if (distTable[pid] === -1) { distTable[pid] = curD + 1; bfsQ.push(pid); }
    }
  }
  var scramblePool = [];
  for (var si = 0; si < 243; si++) { if (distTable[si] === 3 || distTable[si] === 4) scramblePool.push(si); }

  var RGB_STOPS = [
    [0.00, 45, 107, 255],
    [0.28, 34, 211, 238],
    [0.52, 52, 211, 153],
    [0.74, 250, 204, 21],
    [0.94, 251, 86, 58],
    [1.00, 241, 208, 150]
  ];
  function heatToRGB(h, t, isSolved) {
    if (isSolved) {
      var ph = (t || 0) * 0.9;
      return [
        Math.round(180 + 68 * Math.sin(ph)),
        Math.round(192 + 52 * Math.sin(ph + 2.094)),
        Math.round(196 + 52 * Math.sin(ph + 4.188))
      ];
    }
    var x = Math.max(0, Math.min(1, h));
    for (var i = 0; i < RGB_STOPS.length - 1; i++) {
      var a = RGB_STOPS[i], b2 = RGB_STOPS[i + 1];
      if (x <= b2[0]) {
        var u = (x - a[0]) / Math.max(0.0001, b2[0] - a[0]);
        return [
          Math.round(a[1] + (b2[1] - a[1]) * u),
          Math.round(a[2] + (b2[2] - a[2]) * u),
          Math.round(a[3] + (b2[3] - a[3]) * u)
        ];
      }
    }
    return [241, 208, 150];
  }
  function rgba(c, a) { return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }

  function nextAfterClick(s, idx) {
    var ns = [s[0], s[1], s[2], s[3], s[4]];
    ns[idx] = (ns[idx] + 1) % 3;
    ns[(idx + 4) % 5] = (ns[(idx + 4) % 5] + 1) % 3;
    ns[(idx + 1) % 5] = (ns[(idx + 1) % 5] + 1) % 3;
    return ns;
  }

  function evalState(s) {
    var d = distTable[encState(s)];
    if (d < 0) d = 4;
    var ok = 0;
    for (var i = 0; i < 5; i++) if (s[i] === 1) ok++;
    var base = d === 0 ? 1.0 : (d === 1 ? 0.76 : (d === 2 ? 0.50 : (d === 3 ? 0.26 : 0.04)));
    var heat = d === 0 ? 1.0 : Math.min(0.95, base + (ok / 5) * 0.10);
    var stepMs = d === 0 ? 420 : Math.max(175, Math.min(680, Math.round(700 - heat * 620)));
    var deltas = [0, 0, 0, 0, 0], best = [];
    if (d > 0) {
      for (var k = 0; k < 5; k++) {
        var nd = distTable[encState(nextAfterClick(s, k))];
        var del = nd - d;
        deltas[k] = del;
        if (del === -1) best.push(k);
      }
    }
    return { d: d, ok: ok, heat: heat, stepMs: stepMs, deltas: deltas, best: best };
  }

  // Independent Web Audio synthesizer (D major 9th pentatonic)
  var SCALE = [293.66, 369.99, 440.00, 493.88, 659.25];
  var PREVIEW_BEST = {
    4: [587.33, 880.00],
    3: [659.25, 987.77],
    2: [739.99, 1108.73],
    1: [880.00, 1174.66]
  };
  var soundOn = true, guideOn = true, audioCtx = null, masterGain = null, lpFilter = null;
  function ensureAudio() {
    if (!soundOn) return null;
    try {
      if (!audioCtx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        audioCtx = new AC();
        lpFilter = audioCtx.createBiquadFilter();
        lpFilter.type = "lowpass";
        lpFilter.frequency.value = 2200;
        lpFilter.Q.value = 0.75;
        masterGain = audioCtx.createGain();
        masterGain.gain.value = 0.21;
        lpFilter.connect(masterGain);
        masterGain.connect(audioCtx.destination);
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      return audioCtx;
    } catch (err) {
      return null;
    }
  }
  function updateAudioFilter(heat) {
    if (!audioCtx || !lpFilter) return;
    try { lpFilter.frequency.setTargetAtTime(1250 + heat * 2400, audioCtx.currentTime, 0.08); } catch (e) {}
  }
  function playTone(freq, type, dur, peakGain, detuneCents, delaySec) {
    if (!soundOn || !audioCtx || !lpFilter || audioCtx.state !== "running") return;
    var now = audioCtx.currentTime + (delaySec || 0);
    var osc = audioCtx.createOscillator();
    var g = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (detuneCents) osc.detune.setValueAtTime(detuneCents, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(peakGain, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(lpFilter);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  // Hover / focus audio preview cue per node
  function playPreviewCue(nodeIdx, delta, st) {
    if (!soundOn || !guideOn || st.d === 0) return;
    if (!ensureAudio()) return;
    updateAudioFilter(st.heat);
    if (delta === -1) {
      var pair = PREVIEW_BEST[st.d] || PREVIEW_BEST[2];
      playTone(pair[0], "sine", 0.16, 0.26, 0, 0);
      playTone(pair[1], "sine", 0.22, 0.20, 0, 0.055);
      if (st.d === 1) playTone(739.99, "triangle", 0.22, 0.10, 0, 0.025);
    } else if (delta === 0) {
      playTone(330.00, "sine", 0.09, 0.11, 0, 0);
    } else {
      playTone(110.00, "triangle", 0.11, 0.16, -22, 0);
      playTone(98.00, "triangle", 0.13, 0.13, -24, 0.055);
    }
  }

  // Sequencer step sound (melody on optimal nodes when Guide is ON)
  function playStepSound(nodeIdx, nodeState, delta, st) {
    if (!soundOn || !audioCtx || audioCtx.state !== "running") return;
    updateAudioFilter(st.heat);
    var freq = SCALE[nodeIdx];
    if (st.d === 0) {
      var calm = 0.56;
      playTone(freq, "sine", 0.52, 0.26 * calm, 0, 0);
      playTone(freq * 1.5, "sine", 0.42, 0.06 * calm, 0, 0.015);
      if (nodeIdx === 0) playTone(146.83, "sine", 0.58, 0.14 * calm, 0, 0);
      return;
    }
    if (guideOn) {
      if (delta === -1) {
        var dur = 0.24 + st.heat * 0.22;
        playTone(freq, "sine", dur, 0.30, 0, 0);
        playTone(freq * 2, "triangle", dur * 0.7, 0.08 + st.heat * 0.06, 0, 0);
        if (st.d <= 2) playTone(freq * 1.5, "sine", dur * 0.85, 0.09, 0, 0.016);
      } else if (delta === 0) {
        playTone(330.00, "sine", 0.07, 0.08, 0, 0);
      } else {
        playTone(110.00, "triangle", 0.08, 0.09, -18, 0);
      }
      return;
    }
    // Free mode (Guide OFF): classic unbalanced ping + balanced note
    if (nodeState !== 1) {
      var mul = nodeState === 0 ? 0.84 : 1.14;
      var det = (nodeState === 0 ? -24 : 24) * (1 - st.heat * 0.75);
      playTone(freq * mul, "triangle", 0.11, 0.22, det, 0);
    } else {
      playTone(freq, "sine", 0.28, 0.25, 0, 0);
    }
  }

  function playClickChime(delta, newD, nodeIdx) {
    if (!ensureAudio()) return;
    var base = SCALE[nodeIdx];
    if (newD === 0) {
      playTone(146.83, "sine", 1.35, 0.22, 0, 0);
      for (var i = 0; i < 5; i++) {
        playTone(SCALE[i], "sine", 0.95, 0.20, 0, i * 0.065);
        playTone(SCALE[i] * 2, "triangle", 0.65, 0.07, 0, i * 0.065 + 0.02);
      }
    } else if (delta === -1) {
      playTone(base, "sine", 0.16, 0.24, 0, 0);
      playTone(base * 1.498, "sine", 0.20, 0.20, 0, 0.05);
      playTone(base * 2, "sine", 0.24, 0.14, 0, 0.10);
    } else if (delta === 1) {
      playTone(146.83, "triangle", 0.13, 0.17, -18, 0);
      playTone(110.00, "triangle", 0.17, 0.15, -24, 0.06);
    } else {
      playTone(330.00, "sine", 0.11, 0.13, 0, 0);
    }
  }

  var states = [1, 1, 1, 1, 1], solved = false, pulses = [], stepRings = [];
  var stInfo = evalState(states);
  var smoothHeat = stInfo.heat;
  var seqIdx = 0, seqAccum = 0, activeNode = -1, activeGlow = 0, hoverNode = -1;

  function applyMove(idx, step) {
    var tgs = [idx, (idx + 4) % 5, (idx + 1) % 5];
    for (var i = 0; i < tgs.length; i++) states[tgs[i]] = (states[tgs[i]] + step + 3) % 3;
  }

  function updateUI() {
    stInfo = evalState(states);
    if (stInfo.ok === 5) {
      solved = true;
      el.classList.add("solved");
      badge.textContent = T.badgeDone;
    } else {
      solved = false;
      el.classList.remove("solved");
      badge.textContent = isEn ? (stInfo.ok + " / 5 Balanced") : (stInfo.ok + " / 5 Em harmonia");
    }
    var rgb = heatToRGB(stInfo.heat, 0, solved);
    var lblIdx = Math.max(0, Math.min(4, stInfo.d));
    heatLbl.textContent = T.heatLabels[lblIdx];
    heatLbl.style.color = "rgb(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + ")";
    var pct = Math.max(4, Math.min(96, Math.round(stInfo.heat * 100)));
    heatDot.style.left = pct + "%";
    heatDot.style.boxShadow = "0 0 12px " + rgba(rgb, 0.95) + ", 0 0 4px #fff";
    el.setAttribute("data-s5-states", states.join(","));
    el.setAttribute("data-s5-dist", String(stInfo.d));
    el.setAttribute("data-s5-step-ms", String(stInfo.stepMs));
    el.setAttribute("data-s5-best", stInfo.best.join(","));
    el.setAttribute("data-s5-deltas", stInfo.deltas.join(","));
    for (var i = 0; i < 5; i++) {
      nodeBtns[i].setAttribute("data-s5-delta", String(stInfo.deltas[i]));
    }
  }

  function scramble() {
    var prevEmerge = stage.querySelector(".txc-emerge-wrap");
    if (prevEmerge) prevEmerge.remove();
    var pick = scramblePool[Math.floor(Math.random() * scramblePool.length)];
    states = decState(pick);
    seqIdx = 0; seqAccum = 0;
    updateUI();
  }

  function nodePos(i, w, h, t) {
    var rx = Math.min(w * 0.31, 165), ry = Math.min(h * 0.33, 112);
    var ang = -Math.PI / 2 + (i * Math.PI * 2) / 5 + Math.sin(t * 0.4) * 0.04;
    return { x: w * 0.5 + Math.cos(ang) * rx, y: h * 0.5 + Math.sin(ang) * ry };
  }

  function handleNodeClick(idx) {
    var wasSolved = solved;
    var delta = stInfo.deltas[idx];
    applyMove(idx, 1);
    updateUI();
    var now = performance.now() / 1000;
    var bp = nodePos(idx, sc.w, sc.h, now);
    var rgb = heatToRGB(stInfo.heat, now, solved);
    pulses.push({ x: bp.x, y: bp.y, r: 12, a: 0.94, col: rgb });
    playClickChime(delta, stInfo.d, idx);
    if (!wasSolved && solved && window.TexugoClippy && typeof window.TexugoClippy.emergeFrom === "function") {
      window.TexugoClippy.emergeFrom(stage);
    }
  }

  for (var ni = 0; ni < 5; ni++) {
    (function (idx) {
      var btn = nodeBtns[idx];
      btn.addEventListener("pointerenter", function () {
        hoverNode = idx;
        playPreviewCue(idx, stInfo.deltas[idx], stInfo);
      });
      btn.addEventListener("focus", function () {
        hoverNode = idx;
        playPreviewCue(idx, stInfo.deltas[idx], stInfo);
      });
      btn.addEventListener("pointerleave", function () { if (hoverNode === idx) hoverNode = -1; });
      btn.addEventListener("blur", function () { if (hoverNode === idx) hoverNode = -1; });
      btn.addEventListener("click", function () { handleNodeClick(idx); });
    })(ni);
  }

  guideBtn.addEventListener("click", function () {
    guideOn = !guideOn;
    guideBtn.setAttribute("aria-pressed", guideOn ? "true" : "false");
    guideBtn.textContent = guideOn ? T.guideOn : T.guideOff;
  });

  soundBtn.addEventListener("click", function () {
    soundOn = !soundOn;
    soundBtn.setAttribute("aria-pressed", soundOn ? "true" : "false");
    soundBtn.textContent = soundOn ? T.soundOn : T.soundOff;
    if (soundOn) {
      ensureAudio();
      if (masterGain && audioCtx) masterGain.gain.setTargetAtTime(0.21, audioCtx.currentTime, 0.04);
    } else if (masterGain && audioCtx) {
      masterGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.04);
    }
  });

  resetBtn.addEventListener("click", function () { ensureAudio(); scramble(); });
  if (summonBtn) {
    summonBtn.addEventListener("click", function () {
      if (window.TexugoClippy) window.TexugoClippy.emergeFrom(stage);
    });
  }

  scramble();

  observeLoop(el, function (dt, t) {
    var ctx = sc.ctx, w = sc.w, h = sc.h;
    sc.begin();
    smoothHeat += (stInfo.heat - smoothHeat) * Math.min(1, dt * 6);
    var rgb = heatToRGB(smoothHeat, t, solved);
    var cx = w * 0.5, cy = h * 0.5;
    var pts = [];
    for (var i = 0; i < 5; i++) {
      var pt = nodePos(i, w, h, t);
      pts.push(pt);
      nodeBtns[i].style.left = pt.x.toFixed(1) + "px";
      nodeBtns[i].style.top = pt.y.toFixed(1) + "px";
    }

    // Sequencer step (auto-pauses when scrolled off-screen or tab hidden)
    if (!document.hidden) {
      seqAccum += dt * 1000;
      if (seqAccum >= stInfo.stepMs) {
        seqAccum = seqAccum % stInfo.stepMs;
        activeNode = seqIdx;
        activeGlow = 1.0;
        var sn = states[seqIdx];
        var del = stInfo.deltas[seqIdx];
        var ringCol = solved ? rgb : (guideOn ? (del === -1 ? [251, 146, 60] : (del === 0 ? [34, 211, 238] : [99, 102, 241])) : (sn === 1 ? rgb : [127, 214, 210]));
        stepRings.push({ idx: seqIdx, r: 22, a: del === -1 ? 0.96 : 0.72, col: ringCol, best: guideOn && !solved && del === -1 });
        playStepSound(seqIdx, sn, del, stInfo);
        seqIdx = (seqIdx + 1) % 5;
      }
    }
    if (activeGlow > 0) activeGlow = Math.max(0, activeGlow - dt * 3.2);

    // Cocoon membrane with dynamic RGB thermal aura
    var mem = ctx.createRadialGradient(cx, cy, 12, cx, cy, Math.min(w, h) * 0.50);
    mem.addColorStop(0, rgba(rgb, solved ? 0.22 : (0.09 + smoothHeat * 0.12)));
    mem.addColorStop(0.65, rgba(rgb, 0.04 + smoothHeat * 0.05));
    mem.addColorStop(1, "rgba(5,8,12,0)");
    ctx.fillStyle = mem;
    ctx.beginPath();
    ctx.ellipse(cx, cy, Math.min(w * 0.42, 220), Math.min(h * 0.43, 146), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = rgba(rgb, solved ? 0.55 : (0.20 + smoothHeat * 0.28));
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Connecting pentagram edges
    for (var a = 0; a < 5; a++) {
      for (var b = a + 1; b < 5; b++) {
        var bothOk = states[a] === 1 && states[b] === 1;
        ctx.strokeStyle = bothOk ? rgba(rgb, solved ? 0.72 : (0.42 + smoothHeat * 0.34)) : rgba(rgb, 0.12 + smoothHeat * 0.14);
        ctx.lineWidth = bothOk ? 2.1 : 1.05;
        ctx.beginPath();
        ctx.moveTo(pts[a].x, pts[a].y);
        ctx.lineTo(pts[b].x, pts[b].y);
        ctx.stroke();
      }
    }

    // Sequencer pulse rings
    for (var sr = stepRings.length - 1; sr >= 0; sr--) {
      var ring = stepRings[sr];
      ring.r += dt * (ring.best ? 72 : 52);
      ring.a -= dt * (ring.best ? 1.8 : 2.1);
      if (ring.a <= 0) { stepRings.splice(sr, 1); continue; }
      var rp = pts[ring.idx];
      ctx.save();
      ctx.strokeStyle = rgba(ring.col, ring.a.toFixed(2));
      ctx.lineWidth = ring.best ? 2.5 : 1.6;
      if (!ring.best) ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, ring.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Click ripple pulses
    for (var p = pulses.length - 1; p >= 0; p--) {
      var pl = pulses[p];
      pl.r += dt * 115;
      pl.a -= dt * 1.35;
      if (pl.a <= 0) { pulses.splice(p, 1); continue; }
      ctx.strokeStyle = rgba(pl.col || rgb, pl.a.toFixed(2));
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.arc(pl.x, pl.y, pl.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Beacon color for optimal nodes (-1): warm emerald-gold -> amber -> coral-red as d -> 1
    var beaconRGB = stInfo.d === 1 ? [251, 86, 58] : (stInfo.d === 2 ? [250, 175, 42] : [245, 206, 92]);

    // Five nodes with per-node guidance halos
    for (var n = 0; n < 5; n++) {
      var s = states[n], nx = pts[n].x, ny = pts[n].y;
      var delN = stInfo.deltas[n];
      var isBeat = (n === activeNode && activeGlow > 0.05);
      var isHov = (n === hoverNode);
      var rad = 21 + (isBeat ? activeGlow * 3.0 : 0) + (isHov ? 2.0 : 0);

      // Per-node guidance beacon ring (when Guide is ON and not solved)
      if (guideOn && !solved) {
        ctx.save();
        if (delN === -1) {
          var pulse = 0.5 + 0.5 * Math.sin(t * 5.2 + n);
          var halo = ctx.createRadialGradient(nx, ny, 16, nx, ny, 38 + pulse * 6);
          halo.addColorStop(0, rgba(beaconRGB, 0.34 + pulse * 0.2));
          halo.addColorStop(1, rgba(beaconRGB, 0));
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(nx, ny, 40 + pulse * 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = rgba(beaconRGB, 0.72 + pulse * 0.26);
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(nx, ny, 27 + pulse * 3.2, 0, Math.PI * 2);
          ctx.stroke();
        } else if (delN === 0) {
          ctx.strokeStyle = "rgba(34,211,238,0.42)";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(nx, ny, 26, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.strokeStyle = "rgba(99,102,241,0.34)";
          ctx.lineWidth = 1.3;
          ctx.setLineDash([3, 4]);
          ctx.beginPath();
          ctx.arc(nx, ny, 25.5, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Crisp scan cursor ring when sequencer visits this node
      if (isBeat) {
        ctx.save();
        ctx.strokeStyle = "rgba(255,255,255," + (activeGlow * 0.72).toFixed(2) + ")";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(nx, ny, rad + 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      if (s === 0) {
        ctx.fillStyle = isBeat ? "rgba(127,214,210,0.36)" : "rgba(127,214,210,0.22)";
        ctx.strokeStyle = (guideOn && !solved && delN === -1) ? rgba(beaconRGB, 0.96) : "#7fd6d2";
        ctx.shadowColor = (guideOn && !solved && delN === -1) ? rgba(beaconRGB, 0.85) : "rgba(127,214,210,0.65)";
      } else if (s === 1) {
        var gr = ctx.createLinearGradient(nx - 18, ny - 18, nx + 18, ny + 18);
        gr.addColorStop(0, "rgba(127,214,210,0.48)");
        gr.addColorStop(1, rgba(rgb, 0.58));
        ctx.fillStyle = gr;
        ctx.strokeStyle = solved ? rgba(rgb, 0.98) : ((guideOn && delN === -1) ? rgba(beaconRGB, 0.98) : "#f1d096");
        ctx.shadowColor = (guideOn && !solved && delN === -1) ? rgba(beaconRGB, 0.9) : rgba(rgb, 0.85);
      } else {
        ctx.fillStyle = isBeat ? "rgba(226,140,70,0.40)" : "rgba(226,140,70,0.26)";
        ctx.strokeStyle = (guideOn && !solved && delN === -1) ? rgba(beaconRGB, 0.96) : "#e08b47";
        ctx.shadowColor = (guideOn && !solved && delN === -1) ? rgba(beaconRGB, 0.85) : "rgba(226,140,70,0.65)";
      }
      ctx.shadowBlur = (guideOn && !solved && delN === -1) ? 20 : (s === 1 ? 16 : 9);
      ctx.lineWidth = (isBeat || isHov) ? 3.0 : 2.4;
      ctx.beginPath();
      ctx.arc(nx, ny, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(nx, ny, 14.5, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(5,8,12,0.56)";
      ctx.fill();
      ctx.fillStyle = "#f4efe6";
      ctx.font = "600 11px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(s === 0 ? "0" : (s === 1 ? "0→1" : "1"), nx, ny);
      ctx.restore();
    }
  });
}

document.addEventListener("DOMContentLoaded", function(){
  var list = document.querySelectorAll("[data-mg]");
  for (var i = 0; i < list.length; i++) {
    var el = list[i], kind = el.getAttribute("data-mg");
    if (kind === "fountain") initFountain(el);
    else if (kind === "crack") initCrack(el);
    else if (kind === "wheel") initWheel(el);
    else if (kind === "thermal") initThermal(el);
    else if (kind === "cocoon") initCocoon(el);
  }
});
})();