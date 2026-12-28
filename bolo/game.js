/* ==========================================================================
   O Jardim Fechado (/bolo/) — jogo incremental
   Fase 1: fazer o próprio espaço acreditar que a abundância é normal (~5 min)
   Clímax: o Bolo Verdadeiro na tela inteira para o Texugo
   Fase 2: construir a própria vila ao redor do santuário
   Áudio: somente o player unificado jardim-musica.js (nenhum <audio> extra)
   ========================================================================== */
(function () {
  "use strict";

  const SAVE_KEY = "jardim_bolo_jogo_v2";
  const SKY_KEY = "jardim_sky";
  const MIN = { water: 450, carbon: 450, nitrogen: 450, normal: 100 };

  const canvas = document.getElementById("gardenCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const $ = function (id) { return document.getElementById(id); };

  let W = window.innerWidth, H = window.innerHeight;
  let DPR = Math.min(window.devicePixelRatio || 1, 2);
  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
  }
  resize();
  window.addEventListener("resize", resize);

  // ---------- Sky ----------
  let skyMode = document.documentElement.getAttribute("data-sky") || "manha";
  function setSky(mode) {
    if (mode !== "manha" && mode !== "tarde" && mode !== "noite") return;
    skyMode = mode;
    document.documentElement.setAttribute("data-sky", mode);
    try { localStorage.setItem(SKY_KEY, mode); } catch (e) {}
    document.querySelectorAll("[data-sky-choice]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-sky-choice") === mode ? "true" : "false");
    });
  }
  setSky(skyMode);
  document.querySelectorAll("[data-sky-choice]").forEach(function (btn) {
    btn.addEventListener("click", function () { setSky(btn.getAttribute("data-sky-choice")); });
  });

  // ---------- Unified sound ----------
  const soundToggle = $("soundToggle"), soundIco = $("soundIco");
  function syncSoundUI() {
    const on = !!(window.JardimMusica && window.JardimMusica.isPlaying());
    if (soundToggle) soundToggle.setAttribute("aria-pressed", on ? "true" : "false");
    if (soundIco) soundIco.textContent = on ? "🔊" : "🔇";
  }
  if (soundToggle) soundToggle.addEventListener("click", function () {
    if (window.JardimMusica) window.JardimMusica.toggle();
    syncSoundUI();
  });
  window.addEventListener("jardim:music-state", syncSoundUI);

  // ---------- Upgrades ----------
  const UPGRADES = [
    { id: "regador", shop: "click", ico: "🚿", name: "Regador de Orvalho", desc: "Cada clique rende +1 de Água.", base: { water: 14 }, growth: 1.5, max: 12 },
    { id: "estufa", shop: "click", ico: "🔆", name: "Luz de Estufa", desc: "Cada clique rende +1 de Carbono.", base: { carbon: 14 }, growth: 1.5, max: 12 },
    { id: "trevo", shop: "click", ico: "🍀", name: "Raízes de Trevo", desc: "Cada clique rende +1 de Nitrogênio.", base: { nitrogen: 14 }, growth: 1.5, max: 12 },
    { id: "voo", shop: "click", ico: "🦉", name: "Voo da Coruja", desc: "Coruja mais rápida; +1 em tudo por clique.", base: { water: 10, carbon: 10, nitrogen: 10 }, growth: 1.5, max: 8 },
    { id: "condensador", shop: "auto", ico: "☁️", name: "Condensador de Nuvens", desc: "+0,5 Água por segundo, sozinho.", base: { water: 20 }, growth: 1.42, max: 20 },
    { id: "trigal", shop: "auto", ico: "🌾", name: "Trigal & Frutíferas", desc: "+0,5 Carbono por segundo, sozinho.", base: { carbon: 20 }, growth: 1.42, max: 20 },
    { id: "micelio", shop: "auto", ico: "🕸️", name: "Rede de Micélio", desc: "+0,5 Nitrogênio por segundo, sozinho.", base: { nitrogen: 20 }, growth: 1.42, max: 20 },
    { id: "patrulha", shop: "auto", ico: "🪶", name: "Patrulha da Coruja", desc: "A coruja cuida sozinha: +0,25/s em cada ciclo.", base: { water: 30, carbon: 30, nitrogen: 30 }, growth: 1.45, max: 10 },
    { id: "harmonia", shop: "auto", ico: "🎶", name: "Harmonia dos Ciclos", desc: "Tudo produz +15% e o espaço aceita mais rápido.", base: { water: 45, carbon: 45, nitrogen: 45 }, growth: 1.6, max: 6 }
  ];
  const UP_BY_ID = {};
  UPGRADES.forEach(function (u) { UP_BY_ID[u.id] = u; });

  // ---------- Village buildings ----------
  const BUILDINGS = [
    { id: "toca", ico: "🦡", name: "Toca do Texugo", desc: "A casa quentinha do Texugo, com porta redonda e janelinha acesa.", cost: { carbon: 30, joy: 6 }, nx: 0.2, ny: 0.7 },
    { id: "torre", ico: "🦉", name: "Torre da Coruja", desc: "De onde a coruja parte para entregar recados entre as casas.", cost: { carbon: 26, nitrogen: 18 }, nx: 0.8, ny: 0.66 },
    { id: "moinho", ico: "💧", name: "Moinho de Orvalho", desc: "Recolhe o orvalho da manhã e faz a Água da vila render mais.", cost: { water: 40 }, nx: 0.1, ny: 0.42 },
    { id: "estufa", ico: "🌿", name: "Estufa Comunitária", desc: "Vidro morno cheio de mudas: mais Carbono para todos.", cost: { carbon: 40, water: 14 }, nx: 0.32, ny: 0.36 },
    { id: "micelio", ico: "🍄", name: "Casa do Micélio", desc: "Uma casa-cogumelo onde a rede subterrânea guarda Nitrogênio.", cost: { nitrogen: 40 }, nx: 0.68, ny: 0.35 },
    { id: "padaria", ico: "🥖", name: "Padaria do Jardim", desc: "O cheiro de pão lembra o bolo e espalha Alegria pela vila.", cost: { carbon: 30, joy: 10 }, nx: 0.9, ny: 0.42 },
    { id: "fogueira", ico: "🔥", name: "Praça da Fogueira", desc: "O centro onde todo mundo se encontra ao cair da tarde.", cost: { water: 16, carbon: 16, nitrogen: 16 }, nx: 0.5, ny: 0.8 },
    { id: "observatorio", ico: "🔭", name: "Observatório de Sementes", desc: "Olha as estrelas e guarda sementes para as próximas estações.", cost: { nitrogen: 26, joy: 12 }, nx: 0.6, ny: 0.3 }
  ];
  const B_BY_ID = {};
  BUILDINGS.forEach(function (b) { B_BY_ID[b.id] = b; });
  const RES_ICO = { water: "💧", carbon: "🌿", nitrogen: "🍄", joy: "🍰" };

  // ---------- State ----------
  function defaultState() {
    const ups = {};
    UPGRADES.forEach(function (u) { ups[u.id] = 0; });
    const builds = {};
    BUILDINGS.forEach(function (b) { builds[b.id] = 0; });
    return {
      v: 2,
      water: 0, carbon: 0, nitrogen: 0,
      normal: 0,
      ups: ups,
      tool: "regar",
      clicks: 0,
      playTime: 0,
      baked: false,
      bites: 0,
      phase2: false,
      scene: "fase1",
      joy: 0,
      vres: { water: 0, carbon: 0, nitrogen: 0, joy: 0 },
      builds: builds,
      texugoFed: 0
    };
  }
  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultState();
      const p = JSON.parse(raw);
      const base = defaultState();
      if (!p || p.v !== 2) return base;
      const s = Object.assign(base, p);
      s.ups = Object.assign(base.ups, p.ups || {});
      s.builds = Object.assign(base.builds, p.builds || {});
      s.vres = Object.assign(base.vres, p.vres || {});
      if (["fase1", "final", "vila"].indexOf(s.scene) < 0) s.scene = "fase1";
      if (!s.baked && s.scene !== "fase1") s.scene = "fase1";
      if (!s.phase2 && s.scene === "vila") s.scene = "final";
      return s;
    } catch (e) { return defaultState(); }
  }
  let state = loadState();
  let saveTimer = 0;
  function saveState() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  // ---------- Economy ----------
  function lvl(id) { return state.ups[id] || 0; }
  function harmonyMult() { return 1 + 0.15 * lvl("harmonia"); }
  function rates() {
    const h = harmonyMult();
    const patrol = 0.25 * lvl("patrulha");
    return {
      water: (0.5 * lvl("condensador") + patrol) * h,
      carbon: (0.5 * lvl("trigal") + patrol) * h,
      nitrogen: (0.5 * lvl("micelio") + patrol) * h
    };
  }
  function clickYield(tool) {
    const y = { water: 0.5, carbon: 0.5, nitrogen: 0.5 };
    y[tool] += 1.5;
    y.water += 1 * lvl("regador");
    y.carbon += 1 * lvl("estufa");
    y.nitrogen += 1 * lvl("trevo");
    const v = 0.5 * lvl("voo");
    y.water += v; y.carbon += v; y.nitrogen += v;
    const h = harmonyMult() * (synergy > 0 ? 1.5 : 1);
    y.water *= h; y.carbon *= h; y.nitrogen *= h;
    return y;
  }
  function costOf(u) {
    const l = lvl(u.id);
    const c = {};
    Object.keys(u.base).forEach(function (k) { c[k] = Math.ceil(u.base[k] * Math.pow(u.growth, l)); });
    return c;
  }
  function canAfford(c, pool) {
    return Object.keys(c).every(function (k) { return (pool[k] || 0) >= c[k]; });
  }
  function selfSustaining() {
    const r = rates();
    return r.water > 0 && r.carbon > 0 && r.nitrogen > 0;
  }
  function cakeReady() {
    return state.water >= MIN.water && state.carbon >= MIN.carbon && state.nitrogen >= MIN.nitrogen && state.normal >= MIN.normal - 0.001;
  }

  // ---------- Visual FX ----------
  let particles = [], rings = [], floats = [];
  let clock = 0;
  let synergy = 0;
  let texugoHappy = 0;
  let speech = "Esse vidro é fechado... um bolo aqui? Não combina com este lugar.";
  let speechTimer = 9;
  let lastWhisperBand = -1;
  function say(msg, dur) { speech = msg; speechTimer = dur || 6; }
  function ring(x, y, color) { rings.push({ x: x, y: y, r: 6, maxR: 42, a: 0.95, color: color || "#ffe39a" }); }
  function floatText(x, y, text, color, size) { floats.push({ x: x, y: y, text: text, color: color || "#fff6dc", a: 1, vy: -34, size: size || 14 }); }
  function burst(x, y, color, n, o) {
    o = o || {};
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (o.speed || 70) * (0.4 + Math.random() * 0.8);
      particles.push({
        x: x, y: y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - (o.up || 0),
        size: (o.size || 3.5) * (0.6 + Math.random() * 0.8), color: color,
        life: o.life || 1.1, maxLife: o.life || 1.1, g: o.g || 40, kind: o.kind || "dot"
      });
    }
  }

  // ---------- Owl ----------
  const owl = { x: 0, y: 0, facing: -1, wing: 0, queue: [], target: null, init: false, patrolT: 0, carry: null };

  // ---------- Texugo in garden ----------
  const tex = { x: 0, y: 0, r: 34 };

  // ======================================================================
  //  DRAW HELPERS
  // ======================================================================
  function palette() {
    if (skyMode === "tarde") return { top: "#f29a62", mid: "#f6c58c", bot: "#f9e2bf", hillB: "#6f7a45", hillF: "#4f6338", soil: "#5a3b26", deep: "#2c1c12", out: "#241626" };
    if (skyMode === "noite") return { top: "#0a1630", mid: "#162c4c", bot: "#23465a", hillB: "#1d3f37", hillF: "#16332a", soil: "#2e231c", deep: "#140f0c", out: "#060b14" };
    return { top: "#55a9e0", mid: "#9ad7f3", bot: "#e8f7ee", hillB: "#6cb562", hillF: "#4f9648", soil: "#5e4229", deep: "#2e1f13", out: "#14261d" };
  }

  function rr(x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
  }

  function drawTexugoAt(x, y, s, happy, faceLeft) {
    const bounce = happy ? Math.abs(Math.sin(clock * 11)) * 6 * s : Math.sin(clock * 2) * 1.2 * s;
    ctx.save();
    ctx.translate(x, y - bounce);
    ctx.scale(faceLeft === false ? -s : s, s);
    // body
    ctx.fillStyle = "#5b5854";
    ctx.beginPath(); ctx.ellipse(6, 2, 25, 16, 0, 0, Math.PI * 2); ctx.fill();
    // paws
    ctx.fillStyle = "#29292c";
    ctx.beginPath(); ctx.ellipse(-6, 14, 6, 3.6, 0, 0, Math.PI * 2); ctx.ellipse(12, 14, 6, 3.6, 0, 0, Math.PI * 2); ctx.fill();
    // ears
    ctx.fillStyle = "#262629";
    ctx.beginPath(); ctx.arc(-18, -14, 5, 0, Math.PI * 2); ctx.arc(-4, -15, 4.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fbf7ee";
    ctx.beginPath(); ctx.arc(-18, -14, 2.2, 0, Math.PI * 2); ctx.arc(-4, -15, 2, 0, Math.PI * 2); ctx.fill();
    // head
    ctx.fillStyle = "#fbf8f1";
    ctx.beginPath(); ctx.ellipse(-12, -4, 16, 12.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#222326";
    ctx.beginPath(); ctx.ellipse(-18, -5, 3.5, 8.5, 0.25, 0, Math.PI * 2); ctx.ellipse(-7, -5, 3.5, 8.5, -0.25, 0, Math.PI * 2); ctx.fill();
    const blink = (clock % 4.6) > 4.46;
    if (blink) {
      ctx.strokeStyle = "#111"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-20, -6); ctx.lineTo(-16, -6); ctx.moveTo(-9, -6); ctx.lineTo(-5, -6); ctx.stroke();
    } else {
      ctx.fillStyle = "#111";
      ctx.beginPath(); ctx.arc(-18, -6, 2.1, 0, Math.PI * 2); ctx.arc(-7, -6, 2.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.arc(-18.6, -6.7, 0.7, 0, Math.PI * 2); ctx.arc(-7.6, -6.7, 0.7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#1e1e20";
    ctx.beginPath(); ctx.ellipse(-13.5, 1.5, 3.6, 2.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#333"; ctx.lineWidth = 1.3;
    ctx.beginPath();
    if (happy) ctx.arc(-13.5, 3.4, 4.2, 0.1, Math.PI - 0.1);
    else ctx.arc(-13.5, 4.6, 3, 0.2, Math.PI - 0.2);
    ctx.stroke();
    // blush when happy
    if (happy) {
      ctx.fillStyle = "rgba(255, 140, 150, 0.45)";
      ctx.beginPath(); ctx.ellipse(-23, 0, 3, 1.8, 0, 0, Math.PI * 2); ctx.ellipse(-3, 0, 3, 1.8, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawOwlAt(x, y, s, facing, flying, carry) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing * s, s);
    const flap = flying ? Math.sin(owl.wing) * 18 : Math.sin(owl.wing) * 1.2;
    ctx.fillStyle = "#76502e";
    ctx.beginPath(); ctx.ellipse(-8, -2 - flap * 0.4, flying ? 18 : 7, flying ? 8 : 11, -0.35 - flap * 0.03, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#9b6f45";
    ctx.beginPath(); ctx.ellipse(0, 0, 12.5, 14.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f2e4cc";
    ctx.beginPath(); ctx.ellipse(2, 3, 7.5, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#7e5633";
    ctx.beginPath(); ctx.ellipse(-4, 1 + flap * 0.45, flying ? 19 : 7.5, flying ? 8.5 : 11.5, 0.35 + flap * 0.035, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#76502e";
    ctx.beginPath();
    ctx.moveTo(-6, -11); ctx.lineTo(-9, -18); ctx.lineTo(-2, -13);
    ctx.moveTo(5, -11); ctx.lineTo(9, -18); ctx.lineTo(2, -13);
    ctx.fill();
    ctx.fillStyle = "#faf2e4";
    ctx.beginPath(); ctx.arc(-2, -7, 5.2, 0, Math.PI * 2); ctx.arc(5.5, -7, 5.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e8a229";
    ctx.beginPath(); ctx.arc(-2, -7, 3.1, 0, Math.PI * 2); ctx.arc(5.5, -7, 3.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#181512";
    ctx.beginPath(); ctx.arc(-1.6, -7, 1.6, 0, Math.PI * 2); ctx.arc(5.9, -7, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f2b84b";
    ctx.beginPath(); ctx.moveTo(1.8, -5.5); ctx.lineTo(4.2, -3.2); ctx.lineTo(1.6, -1.5); ctx.closePath(); ctx.fill();
    if (carry) {
      ctx.fillStyle = carry;
      ctx.beginPath(); ctx.arc(2, 16, 5.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawHeart(x, y, s, color) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = color || "#ff7f9f";
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.bezierCurveTo(-8, -2, -4, -8, 0, -3);
    ctx.bezierCurveTo(4, -8, 8, -2, 0, 4);
    ctx.fill();
    ctx.restore();
  }

  // ======================================================================
  //  PHASE 1 — GARDEN
  // ======================================================================
  function gardenLayout() {
    const narrow = W < 700;
    const mobile = W < 981;
    const groundY = Math.round(H * (narrow ? 0.66 : 0.64));
    const top = Math.round(H * (narrow ? 0.2 : 0.1));
    const pad = Math.round(W * (narrow ? 0.025 : 0.035));
    // playable horizontal span avoids the right drawer on desktop
    const rightLimit = mobile ? W - pad : W - 340;
    const left = pad;
    const span = rightLimit - left;
    return {
      narrow: narrow, mobile: mobile, groundY: groundY, top: top, pad: pad, left: left, right: rightLimit, span: span,
      pond: { x: left + span * 0.16, y: groundY + H * 0.05, rx: Math.max(40, span * 0.12), ry: H * 0.045 },
      compost: { x: left + span * 0.36, y: groundY + H * 0.07, r: Math.max(22, span * 0.035) },
      texugo: { x: left + span * 0.84, y: groundY + 2 },
      perch: { x: left + span * 0.9, y: top + (groundY - top) * 0.42 }
    };
  }

  function domePath(L) {
    const left = L.pad, right = W - L.pad, top = L.top;
    const archR = Math.min((right - left) * 0.42, H * 0.34);
    ctx.beginPath();
    ctx.moveTo(left, H);
    ctx.lineTo(left, top + archR);
    ctx.quadraticCurveTo(left, top, left + archR, top);
    ctx.lineTo(right - archR, top);
    ctx.quadraticCurveTo(right, top, right, top + archR);
    ctx.lineTo(right, H);
    ctx.closePath();
  }

  function drawGarden(dt) {
    const L = gardenLayout();
    const pal = palette();
    const lush = Math.min(1, (state.water + state.carbon + state.nitrogen) / (MIN.water + MIN.carbon + MIN.nitrogen));
    const nm = Math.min(1, state.normal / 100);

    // outside
    const og = ctx.createLinearGradient(0, 0, 0, H);
    og.addColorStop(0, pal.out);
    og.addColorStop(1, "#0a120e");
    ctx.fillStyle = og;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    domePath(L);
    ctx.clip();

    // sky
    const sg = ctx.createLinearGradient(0, L.top, 0, L.groundY);
    sg.addColorStop(0, pal.top); sg.addColorStop(0.6, pal.mid); sg.addColorStop(1, pal.bot);
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, W, L.groundY + 4);

    if (skyMode === "noite") {
      for (let s = 0; s < 40; s++) {
        const sx = (s * 97.3) % W, sy = L.top + ((s * 53.7) % Math.max(40, L.groundY - L.top - 40));
        ctx.globalAlpha = 0.4 + 0.5 * Math.abs(Math.sin(clock * 1.3 + s));
        ctx.fillStyle = "#fff8dc";
        ctx.beginPath(); ctx.arc(sx, sy, 1.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#f4efd8";
      ctx.beginPath(); ctx.arc(L.left + L.span * 0.2, L.top + 60, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = pal.top;
      ctx.beginPath(); ctx.arc(L.left + L.span * 0.2 + 8, L.top + 54, 17, 0, Math.PI * 2); ctx.fill();
    } else {
      const sunX = L.left + L.span * (skyMode === "tarde" ? 0.72 : 0.22);
      const sunY = L.top + (skyMode === "tarde" ? 90 : 60);
      const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 90);
      glow.addColorStop(0, skyMode === "tarde" ? "rgba(255, 210, 120, 0.95)" : "rgba(255, 250, 210, 0.95)");
      glow.addColorStop(1, "rgba(255, 230, 150, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(sunX, sunY, 90, 0, Math.PI * 2); ctx.fill();
    }

    // warm dome aura grows with normality
    if (nm > 0.05) {
      const ag = ctx.createRadialGradient(L.left + L.span * 0.5, L.groundY, 20, L.left + L.span * 0.5, L.groundY, L.span * 0.7);
      ag.addColorStop(0, "rgba(255, 214, 130," + (0.32 * nm).toFixed(3) + ")");
      ag.addColorStop(1, "rgba(255, 214, 130, 0)");
      ctx.fillStyle = ag;
      ctx.fillRect(0, 0, W, H);
    }

    // clouds (fuller with condenser)
    const cloudN = 2 + Math.min(3, lvl("condensador"));
    for (let c = 0; c < cloudN; c++) {
      const cx = L.left + ((c * 0.27 + clock * 0.012) % 1.1) * L.span - L.span * 0.05;
      const cy = L.top + 50 + (c % 3) * 34 + Math.sin(clock * 0.5 + c) * 4;
      const cs = 0.8 + Math.min(0.8, lvl("condensador") * 0.08);
      ctx.fillStyle = skyMode === "noite" ? "rgba(190, 205, 230, 0.55)" : "rgba(255, 255, 255, 0.82)";
      ctx.beginPath();
      ctx.ellipse(cx, cy, 40 * cs, 15 * cs, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - 20 * cs, cy + 4, 22 * cs, 11 * cs, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 22 * cs, cy + 3, 24 * cs, 12 * cs, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // rain mist when condenser owned
    if (lvl("condensador") > 0) {
      ctx.strokeStyle = "rgba(170, 220, 255, 0.45)";
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 10 + lvl("condensador") * 4; i++) {
        const rx = L.left + ((i * 71.3 + clock * 30) % L.span);
        const ry = L.top + 90 + ((i * 47.1 + clock * 160) % Math.max(60, L.groundY - L.top - 80));
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 2, ry + 10); ctx.stroke();
      }
    }

    // hills
    ctx.fillStyle = pal.hillB;
    ctx.beginPath();
    ctx.moveTo(0, L.groundY);
    for (let x = 0; x <= W; x += 20) ctx.lineTo(x, L.groundY - 40 - Math.sin(x * 0.008 + 1) * 22);
    ctx.lineTo(W, L.groundY); ctx.closePath(); ctx.fill();
    ctx.fillStyle = pal.hillF;
    ctx.beginPath();
    ctx.moveTo(0, L.groundY + 6);
    for (let x = 0; x <= W; x += 20) ctx.lineTo(x, L.groundY - 14 - Math.cos(x * 0.011) * 14);
    ctx.lineTo(W, L.groundY + 6); ctx.closePath(); ctx.fill();

    // ground + soil cross-section
    ctx.fillStyle = lush > 0.3 ? "#4f8d43" : "#6d7a4a";
    ctx.fillRect(0, L.groundY, W, 16);
    const soilG = ctx.createLinearGradient(0, L.groundY + 16, 0, H);
    soilG.addColorStop(0, pal.soil); soilG.addColorStop(1, pal.deep);
    ctx.fillStyle = soilG;
    ctx.fillRect(0, L.groundY + 16, W, H - L.groundY);

    // mycelium network underground
    const myc = Math.min(1, lvl("micelio") / 6 + state.nitrogen / 900);
    if (myc > 0.02) {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 226, 150," + (0.25 + 0.5 * myc).toFixed(3) + ")";
      ctx.shadowColor = "rgba(255, 220, 120, 0.8)";
      ctx.shadowBlur = 8 * myc;
      ctx.lineWidth = 1.4;
      const roots = 4 + Math.round(myc * 10);
      for (let i = 0; i < roots; i++) {
        const sx = L.left + (i / roots) * L.span + 10;
        ctx.beginPath();
        ctx.moveTo(sx, L.groundY + 18);
        let px = sx, py = L.groundY + 18;
        for (let k = 1; k <= 4; k++) {
          px += Math.sin(i * 3.1 + k * 1.7) * 26;
          py += 16 + (k % 2) * 8;
          ctx.lineTo(px, py);
          if (k === 2) { ctx.moveTo(px, py); ctx.lineTo(px + 18, py + 10); ctx.moveTo(px, py); }
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    // pond
    const P = L.pond;
    ctx.fillStyle = "#3d6f86";
    ctx.beginPath(); ctx.ellipse(P.x, P.y + 3, P.rx + 6, P.ry + 5, 0, 0, Math.PI * 2); ctx.fill();
    const pg = ctx.createRadialGradient(P.x - P.rx * 0.3, P.y - 4, 2, P.x, P.y, P.rx);
    pg.addColorStop(0, "#9fe3ff"); pg.addColorStop(1, "#2f7fb0");
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.ellipse(P.x, P.y, P.rx, P.ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.45)"; ctx.lineWidth = 1.2;
    for (let k = 0; k < 3; k++) {
      const rr2 = ((clock * 0.35 + k / 3) % 1);
      ctx.globalAlpha = 1 - rr2;
      ctx.beginPath(); ctx.ellipse(P.x, P.y, P.rx * rr2, P.ry * rr2, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // reeds
    ctx.strokeStyle = "#3f7d3a"; ctx.lineWidth = 2.5;
    for (let k = 0; k < 4; k++) {
      const rx = P.x - P.rx - 4 + k * 5;
      ctx.beginPath(); ctx.moveTo(rx, P.y + 4); ctx.quadraticCurveTo(rx + Math.sin(clock + k) * 3, P.y - 16, rx + 2, P.y - 30 - k * 3); ctx.stroke();
    }

    // compost / mycelium mound
    const C = L.compost;
    ctx.fillStyle = "#4a3322";
    ctx.beginPath(); ctx.ellipse(C.x, C.y, C.r * 1.3, C.r * 0.7, 0, Math.PI, 0); ctx.fill();
    const shroomN = 1 + Math.min(5, lvl("micelio"));
    for (let k = 0; k < shroomN; k++) {
      const mx = C.x - C.r + (k / Math.max(1, shroomN - 1)) * C.r * 2 * (shroomN > 1 ? 1 : 0) + (shroomN === 1 ? C.r : 0);
      const mh = 10 + (k % 3) * 4;
      ctx.fillStyle = "#f1e3c8";
      ctx.fillRect(mx - 2, C.y - mh, 4, mh);
      ctx.fillStyle = k % 2 ? "#e8a33d" : "#c8643c";
      ctx.beginPath(); ctx.ellipse(mx, C.y - mh, 8, 5, 0, Math.PI, 0); ctx.fill();
    }

    // plants across beds
    const beds = 7;
    const carbL = Math.min(1, state.carbon / MIN.carbon);
    const wheatL = lvl("trigal");
    for (let b = 0; b < beds; b++) {
      const bx = L.left + L.span * (0.44 + (b / (beds - 1)) * 0.3);
      const by = L.groundY + 6 + (b % 2) * 6;
      // soil mound
      ctx.fillStyle = "rgba(40, 26, 16, 0.45)";
      ctx.beginPath(); ctx.ellipse(bx, by + 4, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
      const kind = b % 3;
      const grow = 0.25 + 0.75 * Math.min(1, carbL + wheatL * 0.08 + b * 0.02);
      if (kind === 0 || wheatL > 0 && kind === 2) {
        // wheat
        const stalks = 3 + Math.min(3, wheatL);
        for (let s = 0; s < stalks; s++) {
          const sx = bx - 12 + s * (24 / Math.max(1, stalks - 1));
          const hgt = (34 + (s % 2) * 8) * grow;
          const sway = Math.sin(clock * 1.6 + b + s) * 3;
          ctx.strokeStyle = wheatL > 0 ? "#d9b24a" : "#8fae55";
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(sx, by); ctx.quadraticCurveTo(sx + sway, by - hgt * 0.6, sx + sway * 1.4, by - hgt); ctx.stroke();
          ctx.fillStyle = wheatL > 0 ? "#f0cc62" : "#b9cf72";
          for (let g = 0; g < 4; g++) {
            ctx.beginPath(); ctx.ellipse(sx + sway * 1.4 + (g % 2 ? 3 : -3), by - hgt + g * 5, 2.4, 4, g % 2 ? 0.5 : -0.5, 0, Math.PI * 2); ctx.fill();
          }
        }
      } else if (kind === 1) {
        // berry bush
        const r = 20 * grow + 6;
        ctx.fillStyle = "#3d7f3c";
        ctx.beginPath(); ctx.arc(bx, by - r * 0.7, r, 0, Math.PI * 2); ctx.arc(bx - r * 0.6, by - r * 0.4, r * 0.7, 0, Math.PI * 2); ctx.arc(bx + r * 0.6, by - r * 0.4, r * 0.7, 0, Math.PI * 2); ctx.fill();
        if (carbL > 0.15 || lvl("estufa") > 0) {
          ctx.fillStyle = "#6b3fa0";
          for (let k = 0; k < 5; k++) {
            ctx.beginPath(); ctx.arc(bx + Math.cos(k * 1.3) * r * 0.7, by - r * 0.6 + Math.sin(k * 1.7) * r * 0.5, 3.2, 0, Math.PI * 2); ctx.fill();
          }
        }
      } else {
        // clover / leafy plant
        const hgt = 30 * grow;
        ctx.strokeStyle = "#4c9a45"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by - hgt); ctx.stroke();
        ctx.fillStyle = lvl("trevo") > 0 ? "#6fd06a" : "#5aae52";
        for (let k = 0; k < 3; k++) {
          const a = -Math.PI / 2 + (k - 1) * 0.9;
          ctx.beginPath(); ctx.ellipse(bx + Math.cos(a) * 7, by - hgt + Math.sin(a) * 7, 7, 5, a, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    // greenhouse lamp glow
    if (lvl("estufa") > 0) {
      const lx = L.left + L.span * 0.58, ly = L.top + (L.groundY - L.top) * 0.3;
      const lg = ctx.createRadialGradient(lx, ly, 4, lx, ly, 160);
      lg.addColorStop(0, "rgba(255, 236, 160, 0.38)"); lg.addColorStop(1, "rgba(255, 236, 160, 0)");
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.arc(lx, ly, 160, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#3a2c20"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(lx, L.top); ctx.lineTo(lx, ly - 8); ctx.stroke();
      ctx.fillStyle = "#ffe7a0";
      ctx.beginPath(); ctx.arc(lx, ly, 7, 0, Math.PI * 2); ctx.fill();
    }

    // flowers as normality rises
    const flowers = Math.round(nm * 16);
    for (let f = 0; f < flowers; f++) {
      const fx = L.left + L.span * (0.05 + ((f * 0.618) % 1) * 0.9);
      const fy = L.groundY + 2 + (f % 3) * 4;
      ctx.strokeStyle = "#3f7d3a"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(fx, fy + 6); ctx.lineTo(fx, fy - 6); ctx.stroke();
      ctx.fillStyle = ["#ff9fc0", "#ffe07a", "#ffffff", "#c9a0ff"][f % 4];
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2 + clock * 0.2;
        ctx.beginPath(); ctx.arc(fx + Math.cos(a) * 3.2, fy - 7 + Math.sin(a) * 3.2, 2.4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "#f2b134";
      ctx.beginPath(); ctx.arc(fx, fy - 7, 1.8, 0, Math.PI * 2); ctx.fill();
    }

    // fireflies / pollinators
    const flies = Math.round(nm * 14) + (lvl("harmonia") > 0 ? 4 : 0);
    for (let f = 0; f < flies; f++) {
      const fx = L.left + ((f * 0.137 + clock * 0.02 * (f % 2 ? 1 : -1) + 1) % 1) * L.span;
      const fy = L.groundY - 30 - ((f * 37) % 120) + Math.sin(clock * 2 + f) * 8;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(clock * 3 + f * 1.7));
      ctx.fillStyle = skyMode === "noite" ? "rgba(230, 255, 150," + tw.toFixed(2) + ")" : "rgba(255, 220, 90," + (tw * 0.9).toFixed(2) + ")";
      ctx.beginPath(); ctx.arc(fx, fy, 2.4, 0, Math.PI * 2); ctx.fill();
    }

    // perch + burrow
    const T = L.texugo;
    tex.x = T.x; tex.y = T.y; tex.r = Math.max(28, Math.min(44, L.span * 0.05));
    // burrow mound behind Texugo, with a dark round door
    ctx.fillStyle = "#3b5a33";
    ctx.beginPath(); ctx.ellipse(T.x + tex.r * 0.9, T.y + 4, tex.r * 1.25, tex.r * 0.95, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "#14110e";
    ctx.beginPath(); ctx.ellipse(T.x + tex.r * 0.95, T.y + 4, tex.r * 0.62, tex.r * 0.62, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.beginPath(); ctx.ellipse(T.x, T.y + tex.r * 0.48, tex.r * 0.95, tex.r * 0.16, 0, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = "#6e4b30"; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(W - L.pad + 4, L.perch.y - 18);
    ctx.quadraticCurveTo(L.perch.x + 20, L.perch.y + 8, L.perch.x - 28, L.perch.y + 10);
    ctx.stroke();

    drawTexugoAt(T.x, T.y, Math.max(1, tex.r / 30), texugoHappy > 0 || synergy > 0, true);

    // owl
    if (!owl.init) { owl.x = L.perch.x; owl.y = L.perch.y; owl.init = true; }
    const flying = !!owl.target;
    drawOwlAt(owl.x, owl.y, 1.05, owl.facing, flying, owl.carry);

    // glass highlights
    ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(L.pad + 26, L.groundY - 20);
    ctx.lineTo(L.pad + 70, L.top + 80);
    ctx.stroke();
    ctx.restore();

    // dome outline
    domePath(L);
    ctx.strokeStyle = nm > 0.6 ? "rgba(255, 226, 160, 0.75)" : "rgba(220, 240, 255, 0.45)";
    ctx.lineWidth = 4;
    ctx.stroke();

    drawSpeech(L);
    return L;
  }

  function wrapText(text, maxW) {
    const words = String(text).split(" ");
    const lines = [];
    let cur = "";
    for (let i = 0; i < words.length; i++) {
      const t = cur ? cur + " " + words[i] : words[i];
      if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = words[i]; }
      else cur = t;
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function drawSpeech(L) {
    if (speechTimer <= 0 || !speech) return;
    const maxW = Math.min(280, L.span * 0.6);
    ctx.save();
    ctx.font = "600 12.5px system-ui, -apple-system, sans-serif";
    const lines = wrapText(speech, maxW - 22);
    const lh = 17;
    const bw = maxW, bh = lines.length * lh + 16;
    let bx = Math.max(L.left + 6, Math.min(L.right - bw - 6, tex.x - bw - tex.r * 0.9));
    let by = tex.y - tex.r - bh - 30;
    if (L.mobile) by = Math.max(150, by);
    else by = Math.max(130, by);
    ctx.globalAlpha = Math.min(1, speechTimer / 0.6);
    ctx.fillStyle = "rgba(18, 28, 22, 0.9)";
    ctx.strokeStyle = "rgba(248, 214, 130, 0.6)";
    ctx.lineWidth = 1.4;
    rr(bx, by, bw, bh, 14); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    const tx = Math.max(bx + 16, Math.min(bx + bw - 14, bx + bw - 22));
    ctx.moveTo(tx - 8, by + bh); ctx.lineTo(tx, by + bh + 10); ctx.lineTo(tx + 8, by + bh); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fdf6e4";
    ctx.textAlign = "left";
    for (let i = 0; i < lines.length; i++) ctx.fillText(lines[i], bx + 11, by + 20 + i * lh);
    ctx.restore();
  }

  const WHISPERS = [
    [0, "O espaço ainda desconfia.", "Esse vidro é fechado... um bolo aqui? Não combina com este lugar."],
    [15, "A chuva voltou. Talvez seja visita.", "Olha, a água tá circulando. O espaço ainda acha que é só uma visita."],
    [35, "As plantas crescem; o vidro hesita.", "O trigo e as amoras tão ficando altos. Continua, ele ainda hesita."],
    [55, "O micélio conversa sob a terra.", "Sente? O micélio conversa embaixo. A abundância começa a parecer costume."],
    [75, "A abundância já não assusta.", "Quase lá! O espaço já não estranha tanta fartura."],
    [100, "O espaço acreditou.", "O espaço acreditou que isso é normal! Agora o bolo verdadeiro pode nascer. 🍰"]
  ];
  function whisperBand() {
    let b = 0;
    for (let i = 0; i < WHISPERS.length; i++) if (state.normal >= WHISPERS[i][0] - 0.001) b = i;
    return b;
  }

  function updateGarden(dt) {
    state.playTime += dt;
    const r = rates();
    state.water += r.water * dt;
    state.carbon += r.carbon * dt;
    state.nitrogen += r.nitrogen * dt;

    // Normality: the weakest cycle sets how abundant things look; self-sustaining cycles convince the space.
    const prog = Math.min(1, Math.min(state.water / MIN.water, state.carbon / MIN.carbon, state.nitrogen / MIN.nitrogen));
    const self = selfSustaining();
    let target = prog * (self ? 100 : 70);
    if (!(self && prog >= 1)) target = Math.min(target, 99);
    const speed = 0.35 + 0.08 * lvl("harmonia");
    if (state.normal < target) state.normal = Math.min(target, state.normal + Math.max(0.6, (target - state.normal) * speed) * dt * 3);
    if (prog >= 1 && self) state.normal = Math.min(100, state.normal + 8 * dt);
    state.normal = Math.min(100, state.normal);

    const band = whisperBand();
    if (band !== lastWhisperBand) {
      if (lastWhisperBand >= 0) say(WHISPERS[band][2], 7);
      lastWhisperBand = band;
    }

    // owl movement
    const L = gardenLayout();
    owl.wing += dt * (owl.target ? 16 : 3);
    if (!owl.target && owl.queue.length) owl.target = owl.queue.shift();
    if (!owl.target && lvl("patrulha") > 0) {
      owl.patrolT -= dt;
      if (owl.patrolT <= 0) {
        owl.patrolT = Math.max(1.6, 4 - lvl("patrulha") * 0.25);
        const spots = [L.pond, { x: L.left + L.span * 0.58, y: L.groundY - 10 }, L.compost];
        const s = spots[Math.floor(Math.random() * spots.length)];
        owl.queue.push({ x: s.x, y: s.y - 26, patrol: true });
      }
    }
    const goal = owl.target || { x: L.perch.x, y: L.perch.y + Math.sin(clock * 2) * 1.5 };
    const dx = goal.x - owl.x, dy = goal.y - owl.y;
    const dist = Math.hypot(dx, dy);
    const spd = (320 + 60 * lvl("voo")) * (W < 700 ? 0.8 : 1);
    if (dist > 3) {
      const step = Math.min(dist, spd * dt);
      owl.x += (dx / dist) * step;
      owl.y += (dy / dist) * step + Math.sin(clock * 9) * (owl.target ? 0.6 : 0);
      if (Math.abs(dx) > 2) owl.facing = dx > 0 ? 1 : -1;
    } else if (owl.target) {
      const t = owl.target;
      owl.target = null;
      ring(t.x, t.y + 10, t.color || "#ffe39a");
      if (t.patrol) burst(t.x, t.y + 10, t.color || "#bfe8ff", 6, { speed: 40, life: 0.8 });
      owl.carry = null;
    }

    if (synergy > 0) synergy -= dt;
    if (texugoHappy > 0) texugoHappy -= dt;
    if (speechTimer > 0) speechTimer -= dt;
  }

  function gardenClick(px, py) {
    const L = gardenLayout();
    const T = L.texugo;
    if (Math.hypot(px - T.x, py - (T.y - 6)) < tex.r * 1.5) {
      state.texugoFed++;
      synergy = 8;
      texugoHappy = 3;
      const bonus = 6 + state.clicks * 0.02;
      state.water += bonus; state.carbon += bonus; state.nitrogen += bonus;
      ring(T.x, T.y, "#ffb3c8");
      burst(T.x, T.y - 20, "#ff8fb0", 10, { speed: 60, kind: "heart", life: 1.3 });
      floatText(T.x, T.y - 40, "+" + Math.round(bonus) + " em tudo · sinergia ×1,5", "#ffd1de");
      const lines = ["Hmm, carinho! Agora tudo rende mais por uns segundos. 💛", "Obrigado! A coruja e eu vamos com tudo!", "Que bom ter você aqui cuidando com a gente."];
      say(lines[state.texugoFed % lines.length], 5);
      owl.queue.push({ x: T.x - 30, y: T.y - 50, color: "#ffb3c8" });
      return;
    }
    const tool = state.tool;
    const y = clickYield(tool);
    state.clicks++;
    state.water += y.water; state.carbon += y.carbon; state.nitrogen += y.nitrogen;
    const colors = { regar: "#8fdcff", cultivar: "#b6f08a", adubar: "#f3cf7a" };
    ring(px, py, colors[tool]);
    burst(px, py, colors[tool], 12, { speed: 80, life: 0.9 });
    if (tool === "regar") burst(px, py - 10, "#bfeaff", 8, { speed: 50, up: 30, g: 120, life: 0.9 });
    const parts = [];
    parts.push("💧+" + fmt(y.water));
    parts.push("🌿+" + fmt(y.carbon));
    parts.push("🍄+" + fmt(y.nitrogen));
    floatText(px, py - 14, parts.join("  "), "#fff6dc", 13);
    if (synergy > 0) floatText(px + 20, py - 32, "sinergia!", "#ffb3c8", 12);
    if (owl.queue.length < 8) owl.queue.push({ x: px, y: py - 24, color: colors[tool] });
    owl.carry = colors[tool];
  }

  function fmt(n) {
    if (n >= 1000) return (n / 1000).toFixed(1) + "k";
    return (Math.round(n * 10) / 10).toString().replace(".", ",");
  }

  // ======================================================================
  //  FINALE — full-screen cake
  // ======================================================================
  let finaleT = 0;
  const biteMarks = [];
  function cakeGeom() {
    const narrow = W < 700;
    const baseY0 = H * (narrow ? 0.66 : 0.7);
    const cw = Math.min(W * (narrow ? 0.98 : 0.8), 1040, (baseY0 - (narrow ? 56 : 64)) / 0.8);
    const baseY = baseY0;
    return { cx: W * 0.5, cw: cw, baseY: baseY, narrow: narrow };
  }
  function drawFinale() {
    const pal = palette();
    const g = ctx.createLinearGradient(0, 0, 0, H);
    if (skyMode === "noite") { g.addColorStop(0, "#1a1230"); g.addColorStop(1, "#3a2230"); }
    else if (skyMode === "tarde") { g.addColorStop(0, "#f6a36a"); g.addColorStop(1, "#7a3f3a"); }
    else { g.addColorStop(0, "#8fd0f2"); g.addColorStop(1, "#f7d9b0"); }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // warm glow behind cake
    const G = cakeGeom();
    const glow = ctx.createRadialGradient(G.cx, G.baseY - G.cw * 0.3, 10, G.cx, G.baseY - G.cw * 0.3, G.cw * 0.9);
    glow.addColorStop(0, "rgba(255, 226, 150, 0.55)");
    glow.addColorStop(1, "rgba(255, 226, 150, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // falling petals
    for (let i = 0; i < 34; i++) {
      const px = ((i * 0.0731 + finaleT * 0.03 * (i % 3 === 0 ? 1.4 : 1)) % 1) * W;
      const py = ((i * 0.137 + finaleT * (0.05 + (i % 4) * 0.012)) % 1.1) * H - H * 0.05;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(finaleT * 1.5 + i);
      ctx.fillStyle = ["#ffb3c8", "#ffe29a", "#fff4f0", "#d7b3ff"][i % 4];
      ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.ellipse(0, 0, 7, 3.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;

    const appear = Math.min(1, finaleT / 1.2);
    const ease = 1 - Math.pow(1 - appear, 3);
    ctx.save();
    ctx.translate(G.cx, G.baseY);
    ctx.scale(0.6 + 0.4 * ease, 0.6 + 0.4 * ease);
    ctx.globalAlpha = appear;
    drawBigCake(G);
    ctx.restore();
    ctx.globalAlpha = 1;

    // table cloth
    ctx.fillStyle = skyMode === "noite" ? "#3b2a3a" : "#f4e3c8";
    ctx.fillRect(0, G.baseY + 18, W, H - G.baseY);
    ctx.fillStyle = "rgba(0,0,0,0.08)";
    for (let x = 0; x < W; x += 40) ctx.fillRect(x, G.baseY + 18, 20, H - G.baseY);

    // Texugo in front of the cake
    const ts = Math.max(1.6, Math.min(3.2, W / 380));
    const tx = G.cx - G.cw * (G.narrow ? 0.0 : 0.02);
    const ty = Math.min(H - 150, G.baseY + 70);
    drawTexugoAt(tx, ty, ts, true, true);
    if (biteAnim > 0) {
      biteAnim -= 0.016;
    }
  }
  let biteAnim = 0;

  function drawBigCake(G) {
    const cw = G.cw;
    const layers = [
      { w: cw, h: cw * 0.2, color: "#e8b46a", cream: "#fff3dc" },
      { w: cw * 0.78, h: cw * 0.18, color: "#f0c27e", cream: "#fff6e6" },
      { w: cw * 0.56, h: cw * 0.16, color: "#f5cf92", cream: "#fff9ee" }
    ];
    // plate
    ctx.fillStyle = "#f8f4ea";
    ctx.beginPath(); ctx.ellipse(0, 16, cw * 0.62, cw * 0.07, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e2d8c4";
    ctx.beginPath(); ctx.ellipse(0, 20, cw * 0.62, cw * 0.06, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fbf8f0";
    ctx.beginPath(); ctx.ellipse(0, 14, cw * 0.6, cw * 0.06, 0, 0, Math.PI * 2); ctx.fill();

    let y = 8;
    layers.forEach(function (Ly, idx) {
      const top = y - Ly.h;
      // body
      const lg = ctx.createLinearGradient(-Ly.w / 2, 0, Ly.w / 2, 0);
      lg.addColorStop(0, shade(Ly.color, -18)); lg.addColorStop(0.5, Ly.color); lg.addColorStop(1, shade(Ly.color, -10));
      ctx.fillStyle = lg;
      rr(-Ly.w / 2, top, Ly.w, Ly.h, 10); ctx.fill();
      // sponge stripe
      ctx.fillStyle = "rgba(180, 90, 110, 0.55)";
      ctx.fillRect(-Ly.w / 2 + 4, top + Ly.h * 0.52, Ly.w - 8, Ly.h * 0.1);
      // cream top
      ctx.fillStyle = Ly.cream;
      ctx.beginPath(); ctx.ellipse(0, top, Ly.w / 2, Ly.h * 0.2, 0, 0, Math.PI * 2); ctx.fill();
      // drips
      const drips = Math.round(Ly.w / 46);
      for (let d = 0; d < drips; d++) {
        const dx = -Ly.w / 2 + (d + 0.5) * (Ly.w / drips);
        const dh = Ly.h * (0.25 + 0.35 * Math.abs(Math.sin(d * 2.3 + idx)));
        ctx.fillStyle = idx === 1 ? "#b8324f" : Ly.cream;
        ctx.beginPath();
        ctx.moveTo(dx - 9, top + 2);
        ctx.lineTo(dx + 9, top + 2);
        ctx.quadraticCurveTo(dx + 6, top + dh, dx, top + dh + 4);
        ctx.quadraticCurveTo(dx - 6, top + dh, dx - 9, top + 2);
        ctx.fill();
      }
      // honey-dew drizzle on bottom layer
      if (idx === 0) {
        ctx.strokeStyle = "rgba(255, 206, 92, 0.85)"; ctx.lineWidth = 3;
        ctx.beginPath();
        for (let x = -Ly.w / 2 + 10; x < Ly.w / 2 - 10; x += 6) {
          const yy = top + Ly.h * 0.3 + Math.sin(x * 0.05) * 4;
          if (x === -Ly.w / 2 + 10) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
        }
        ctx.stroke();
      }
      y = top;
    });

    // berries and botanical flowers on top
    const topY = y;
    const topW = layers[2].w;
    for (let b = 0; b < 7; b++) {
      const bx = -topW / 2 + 18 + (b / 6) * (topW - 36);
      ctx.fillStyle = b % 2 ? "#7a2f8f" : "#c2254a";
      ctx.beginPath(); ctx.arc(bx, topY - 6, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.beginPath(); ctx.arc(bx - 2.5, topY - 9, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    for (let f = 0; f < 4; f++) {
      const fx = -topW / 2 + 40 + f * ((topW - 80) / 3);
      const fy = topY - 16;
      ctx.fillStyle = ["#ffd1e0", "#ffffff", "#ffe9a8", "#e3ccff"][f];
      for (let p = 0; p < 6; p++) {
        const a = (p / 6) * Math.PI * 2;
        ctx.beginPath(); ctx.ellipse(fx + Math.cos(a) * 6, fy + Math.sin(a) * 6, 5, 3, a, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "#f0b429";
      ctx.beginPath(); ctx.arc(fx, fy, 3, 0, Math.PI * 2); ctx.fill();
    }
    // leaves
    ctx.fillStyle = "#5aa552";
    for (let l = 0; l < 6; l++) {
      const lx = -topW / 2 + 26 + l * ((topW - 52) / 5);
      ctx.beginPath(); ctx.ellipse(lx + 8, topY - 8, 8, 3, -0.5, 0, Math.PI * 2); ctx.fill();
    }

    // candles
    const candles = 5;
    for (let c = 0; c < candles; c++) {
      const cx = -topW / 2 + 30 + (c / (candles - 1)) * (topW - 60);
      const ch = cw * 0.11;
      ctx.fillStyle = ["#ff9fbe", "#9fd8ff", "#fff1a8", "#bdf0b0", "#d9b8ff"][c];
      rr(cx - 4, topY - 22 - ch, 8, ch, 3); ctx.fill();
      ctx.strokeStyle = "#4a3a2a"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(cx, topY - 22 - ch); ctx.lineTo(cx, topY - 27 - ch); ctx.stroke();
      const fl = 1 + Math.sin(finaleT * 12 + c * 1.9) * 0.18;
      const fy = topY - 34 - ch;
      const fg = ctx.createRadialGradient(cx, fy, 1, cx, fy, 22);
      fg.addColorStop(0, "rgba(255, 220, 120, 0.8)"); fg.addColorStop(1, "rgba(255, 180, 60, 0)");
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.arc(cx, fy, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffcf4a";
      ctx.beginPath(); ctx.ellipse(cx, fy, 4 * fl, 9 * fl, Math.sin(finaleT * 9 + c) * 0.12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff7d0";
      ctx.beginPath(); ctx.ellipse(cx, fy + 2, 2, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    }

    // rising sweet steam
    for (let s = 0; s < 6; s++) {
      const t = (finaleT * 0.25 + s / 6) % 1;
      const sx = -cw * 0.3 + s * cw * 0.12 + Math.sin(finaleT + s) * 8;
      ctx.strokeStyle = "rgba(255, 250, 240," + (0.45 * (1 - t)).toFixed(3) + ")";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sx, topY - 10 - t * 40);
      ctx.quadraticCurveTo(sx + 10, topY - 30 - t * 60, sx - 4, topY - 50 - t * 90);
      ctx.stroke();
    }

    // bite marks
    // bites: scalloped nibbles taken from the front edge of the bottom layer
    biteMarks.forEach(function (m, i) {
      const bx = -cw * 0.46 + (i % 6) * cw * 0.17 + (i >= 6 ? cw * 0.08 : 0);
      const by = i >= 6 ? -cw * 0.2 + cw * 0.0 : 8;
      ctx.fillStyle = "#fff1d6";
      ctx.beginPath(); ctx.arc(bx, by, m.r * 1.15, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "#e7a9b4";
      ctx.beginPath(); ctx.arc(bx, by, m.r * 0.72, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "#c9657a";
      ctx.fillRect(bx - m.r * 0.72, by - m.r * 0.2, m.r * 1.44, m.r * 0.2);
    });
  }
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.max(0, Math.min(255, (n >> 16) + amt));
    const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
    const b = Math.max(0, Math.min(255, (n & 255) + amt));
    return "rgb(" + r + "," + g + "," + b + ")";
  }

  const BITE_LINES = [
    "O espaço acreditou. O bolo agora é real.",
    "Mmm! Tem gosto de chuva, trigo e terra boa.",
    "Cada mordida é um ciclo que aprendeu a girar sozinho.",
    "Obrigado por cuidar até o vidro acreditar!",
    "Guarda um pedaço... a vila vai querer provar também!"
  ];
  function bite() {
    if (state.scene !== "final") return;
    state.bites++;
    state.joy += 2;
    biteAnim = 1;
    const G = cakeGeom();
    const k = biteMarks.length;
    if (k < 9) biteMarks.push({ x: -G.cw * 0.42 + (k % 5) * G.cw * 0.2, y: -G.cw * 0.08 - (k >= 5 ? G.cw * 0.02 : 0), r: G.cw * 0.045 });
    const tx = G.cx, ty = Math.min(H - 150, G.baseY + 40);
    burst(tx, ty, "#d9a05a", 14, { speed: 90, g: 160, life: 1.1 });
    burst(tx, ty - 30, "#ff8fb0", 6, { speed: 50, up: 40, life: 1.6, kind: "heart" });
    floatText(tx, ty - 90, BITE_LINES[(state.bites - 1) % BITE_LINES.length], "#fff3d6", W < 600 ? 14 : 18);
    const cap = $("finaleCaption");
    if (cap) cap.textContent = BITE_LINES[(state.bites - 1) % BITE_LINES.length];
    saveState();
  }

  // ======================================================================
  //  PHASE 2 — VILLAGE
  // ======================================================================
  let selectedBuild = null;
  const villagers = [];
  for (let i = 0; i < 6; i++) villagers.push({ t: Math.random(), sp: 0.02 + Math.random() * 0.03, lane: i % 3, kind: i % 3 });
  const vOwl = { t: 0, from: 0, to: 1 };
  const vTex = { t: 0.1, dir: 1 };

  function villageLayout() {
    const narrow = W < 700;
    return { narrow: narrow, cx: W * 0.5, cy: H * (narrow ? 0.56 : 0.55) };
  }
  function plotPos(b) {
    const narrow = W < 700;
    // remap normalized coords to screen, leaving room for top HUD
    const topPad = narrow ? 100 : 110;
    const botPad = narrow ? 70 : 50;
    const x = W * (narrow ? 0.1 + b.nx * 0.8 : 0.08 + b.nx * 0.84);
    const y = topPad + b.ny * (H - topPad - botPad) * 0.95;
    return { x: x, y: y };
  }

  function villageRates() {
    const b = state.builds;
    return {
      water: 0.6 + 0.9 * b.moinho + 0.2 * b.fogueira,
      carbon: 0.6 + 0.9 * b.estufa + 0.3 * b.padaria,
      nitrogen: 0.6 + 0.9 * b.micelio + 0.2 * b.observatorio,
      joy: 0.15 + 0.35 * b.padaria + 0.25 * b.toca + 0.2 * b.fogueira + 0.15 * b.torre
    };
  }
  function buildCost(b) {
    const l = state.builds[b.id] || 0;
    const c = {};
    Object.keys(b.cost).forEach(function (k) { c[k] = Math.ceil(b.cost[k] * Math.pow(1.7, l)); });
    return c;
  }

  function drawTree(x, y, s, hue) {
    ctx.fillStyle = "#6b472c";
    ctx.fillRect(x - 3 * s, y - 22 * s, 6 * s, 22 * s);
    const sway = Math.sin(clock * 1.2 + x) * 2 * s;
    ctx.fillStyle = hue || "#4f9448";
    ctx.beginPath(); ctx.arc(x + sway, y - 34 * s, 16 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.beginPath(); ctx.arc(x - 5 * s + sway, y - 39 * s, 7 * s, 0, Math.PI * 2); ctx.fill();
  }

  function litWindow(x, y, w, h, night) {
    ctx.fillStyle = night ? "#ffd978" : "#bfe3f2";
    rr(x, y, w, h, 2); ctx.fill();
    if (night) {
      ctx.save();
      ctx.shadowColor = "rgba(255, 210, 110, 0.9)"; ctx.shadowBlur = 12;
      ctx.fillStyle = "rgba(255, 220, 130, 0.9)";
      rr(x, y, w, h, 2); ctx.fill();
      ctx.restore();
    }
    ctx.strokeStyle = "#5a3b24"; ctx.lineWidth = 1.2;
    ctx.strokeRect(x, y, w, h);
  }

  function chimney(x, y, s) {
    ctx.fillStyle = "#7a4a36";
    ctx.fillRect(x, y, 7 * s, 14 * s);
    for (let k = 0; k < 3; k++) {
      const t = (clock * 0.4 + k / 3) % 1;
      ctx.fillStyle = "rgba(230, 230, 230," + (0.5 * (1 - t)).toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(x + 3.5 * s + Math.sin(t * 6 + k) * 4, y - t * 30 * s, (3 + t * 6) * s, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawBuilding(b, x, y, level, s) {
    const night = skyMode === "noite";
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    // shadow
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.beginPath(); ctx.ellipse(0, 4, 40, 9, 0, 0, Math.PI * 2); ctx.fill();
    const L = Math.max(1, level);
    if (b.id === "toca") {
      ctx.fillStyle = "#6f8f4a";
      ctx.beginPath(); ctx.arc(0, 0, 34, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "#7a5234";
      ctx.beginPath(); ctx.arc(0, 0, 15, Math.PI, 0); ctx.fill();
      litWindow(16, -22, 9, 9, night);
      if (L >= 2) { ctx.fillStyle = "#c8503c"; ctx.beginPath(); ctx.moveTo(-4, -34); ctx.lineTo(-4, -52); ctx.lineTo(14, -46); ctx.lineTo(-4, -40); ctx.fill(); }
      if (L >= 3) { drawFlowerSmall(-26, -4); drawFlowerSmall(28, -2); }
    } else if (b.id === "torre") {
      ctx.fillStyle = "#8a8178";
      ctx.fillRect(-16, -70, 32, 70);
      ctx.fillStyle = "#6e665e";
      for (let k = 0; k < 4; k++) ctx.fillRect(-16, -64 + k * 16, 32, 2);
      ctx.fillStyle = "#4d6f8f";
      ctx.beginPath(); ctx.moveTo(-22, -70); ctx.lineTo(0, -96); ctx.lineTo(22, -70); ctx.closePath(); ctx.fill();
      litWindow(-6, -56, 12, 14, night);
      litWindow(-6, -30, 12, 12, night);
      if (L >= 2) { ctx.strokeStyle = "#ddd"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, -96); ctx.lineTo(0, -110); ctx.stroke(); ctx.fillStyle = "#e8c35a"; ctx.beginPath(); ctx.moveTo(0, -110); ctx.lineTo(12, -106); ctx.lineTo(0, -102); ctx.fill(); }
    } else if (b.id === "moinho") {
      ctx.fillStyle = "#d9c7a4";
      ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(-14, -50); ctx.lineTo(14, -50); ctx.lineTo(20, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#5b7fa6";
      ctx.beginPath(); ctx.moveTo(-18, -50); ctx.lineTo(0, -66); ctx.lineTo(18, -50); ctx.closePath(); ctx.fill();
      ctx.save();
      ctx.translate(0, -44);
      ctx.rotate(clock * (0.6 + L * 0.2));
      ctx.fillStyle = "rgba(240, 248, 255, 0.9)";
      for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(6, -34); ctx.lineTo(-6, -34); ctx.closePath(); ctx.fill(); }
      ctx.restore();
      ctx.fillStyle = "#6b4a30";
      ctx.beginPath(); ctx.arc(0, -44, 3.5, 0, Math.PI * 2); ctx.fill();
      litWindow(-5, -24, 10, 10, night);
    } else if (b.id === "estufa") {
      ctx.fillStyle = "rgba(200, 240, 230, 0.75)";
      ctx.strokeStyle = "#e8f6f0"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(-34, -26); ctx.quadraticCurveTo(0, -56, 34, -26); ctx.lineTo(34, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 1.2;
      for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * 13, 0); ctx.lineTo(k * 13, -30 - (2 - Math.abs(k)) * 6); ctx.stroke(); }
      ctx.fillStyle = "#4f9a48";
      for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.arc(k * 12, -8, 6 + (L > 1 ? 2 : 0), 0, Math.PI * 2); ctx.fill(); }
      if (night) { ctx.fillStyle = "rgba(255, 220, 130, 0.25)"; ctx.fill(); }
    } else if (b.id === "micelio") {
      ctx.fillStyle = "#f0e2c8";
      rr(-18, -30, 36, 30, 6); ctx.fill();
      ctx.fillStyle = "#c8503c";
      ctx.beginPath(); ctx.ellipse(0, -30, 34, 22, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "#fff4e0";
      [[-16, -38], [0, -46], [15, -37], [-6, -34]].forEach(function (p) { ctx.beginPath(); ctx.arc(p[0], p[1], 4, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = "#6b4a30";
      rr(-6, -18, 12, 18, [6, 6, 0, 0]); ctx.fill();
      litWindow(9, -20, 7, 7, night);
      if (L >= 2) { ctx.fillStyle = "#d8664a"; ctx.beginPath(); ctx.ellipse(28, -8, 10, 7, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = "#f0e2c8"; ctx.fillRect(26, -8, 4, 8); }
    } else if (b.id === "padaria") {
      ctx.fillStyle = "#f2d7b0";
      ctx.fillRect(-30, -36, 60, 36);
      ctx.fillStyle = "#b5563c";
      ctx.beginPath(); ctx.moveTo(-36, -36); ctx.lineTo(0, -58); ctx.lineTo(36, -36); ctx.closePath(); ctx.fill();
      chimney(16, -56, 1);
      // awning
      for (let k = 0; k < 6; k++) { ctx.fillStyle = k % 2 ? "#fff4e0" : "#e26d5a"; ctx.fillRect(-30 + k * 10, -26, 10, 7); }
      litWindow(-22, -16, 12, 12, night);
      ctx.fillStyle = "#6b4a30"; rr(4, -20, 14, 20, [5, 5, 0, 0]); ctx.fill();
      if (L >= 2) { ctx.fillStyle = "#e8b46a"; ctx.beginPath(); ctx.ellipse(-2, -62, 8, 5, 0, 0, Math.PI * 2); ctx.fill(); }
    } else if (b.id === "fogueira") {
      ctx.fillStyle = "#b9ad98";
      for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 20, 2 + Math.sin(a) * 7, 6, 4, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.strokeStyle = "#6b472c"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-12, 2); ctx.lineTo(12, -4); ctx.moveTo(12, 2); ctx.lineTo(-12, -4); ctx.stroke();
      const fl = 1 + Math.sin(clock * 10) * 0.12;
      ctx.fillStyle = "#ff9a3c";
      ctx.beginPath(); ctx.moveTo(-10, 0); ctx.quadraticCurveTo(-6, -20 * fl, 0, -32 * fl); ctx.quadraticCurveTo(8, -18 * fl, 10, 0); ctx.fill();
      ctx.fillStyle = "#ffe08a";
      ctx.beginPath(); ctx.moveTo(-5, 0); ctx.quadraticCurveTo(-2, -12 * fl, 0, -20 * fl); ctx.quadraticCurveTo(4, -10 * fl, 5, 0); ctx.fill();
      if (night) { const fg = ctx.createRadialGradient(0, -10, 2, 0, -10, 70); fg.addColorStop(0, "rgba(255, 170, 80, 0.35)"); fg.addColorStop(1, "rgba(255, 170, 80, 0)"); ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(0, -10, 70, 0, Math.PI * 2); ctx.fill(); }
      if (L >= 2) { ctx.fillStyle = "#8a5a36"; ctx.fillRect(-40, -8, 16, 5); ctx.fillRect(26, -8, 16, 5); }
    } else if (b.id === "observatorio") {
      ctx.fillStyle = "#cfc6dc";
      ctx.fillRect(-20, -40, 40, 40);
      ctx.fillStyle = "#5a6fa6";
      ctx.beginPath(); ctx.arc(0, -40, 22, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = "#3a3a48"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(2, -56); ctx.lineTo(18, -74); ctx.stroke();
      litWindow(-6, -26, 12, 12, night);
      if (L >= 2) { ctx.fillStyle = "#ffe9a0"; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(-30 + k * 4, -50 - k * 8, 1.6, 0, Math.PI * 2); ctx.fill(); } }
    }
    // level pips
    for (let k = 0; k < level; k++) {
      ctx.fillStyle = "#ffe08a";
      ctx.beginPath(); ctx.arc(-8 + k * 8, 12, 2.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  function drawFlowerSmall(x, y) {
    ctx.fillStyle = "#ff9fc0";
    for (let p = 0; p < 5; p++) { const a = (p / 5) * Math.PI * 2; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 3, y - 6 + Math.sin(a) * 3, 2.2, 0, Math.PI * 2); ctx.fill(); }
  }

  function drawEmptyPlot(b, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = "rgba(120, 90, 55, 0.55)";
    ctx.beginPath(); ctx.ellipse(0, 0, 36, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = "rgba(255, 236, 180, " + (0.55 + 0.3 * Math.sin(clock * 3)).toFixed(2) + ")";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 0, 36, 13, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = "#f4e2b0"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(10, -4); ctx.lineTo(10, -34); ctx.stroke();
    ctx.fillStyle = "rgba(30, 22, 14, 0.8)";
    rr(-22, -52, 64, 20, 5); ctx.fill();
    ctx.font = "700 11px system-ui, sans-serif";
    ctx.fillStyle = "#fff1cf";
    ctx.textAlign = "center";
    ctx.fillText(b.ico + " construir", 10, -38);
    ctx.restore();
  }

  function drawVillage(dt) {
    const pal = palette();
    const narrow = W < 700;
    // sky
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, pal.top); g.addColorStop(0.55, pal.mid); g.addColorStop(1, pal.hillB);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    if (skyMode === "noite") {
      for (let s = 0; s < 50; s++) {
        ctx.globalAlpha = 0.4 + 0.5 * Math.abs(Math.sin(clock * 1.2 + s));
        ctx.fillStyle = "#fff8dc";
        ctx.beginPath(); ctx.arc((s * 131.7) % W, (s * 47.3) % (H * 0.4), 1.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    // distant hills
    ctx.fillStyle = pal.hillB;
    ctx.beginPath(); ctx.moveTo(0, H * 0.36);
    for (let x = 0; x <= W; x += 24) ctx.lineTo(x, H * 0.32 - Math.sin(x * 0.006) * 26);
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    // meadow
    const mg = ctx.createLinearGradient(0, H * 0.38, 0, H);
    mg.addColorStop(0, pal.hillF); mg.addColorStop(1, skyMode === "noite" ? "#0f241c" : "#3f7d3a");
    ctx.fillStyle = mg;
    ctx.beginPath(); ctx.moveTo(0, H * 0.42);
    for (let x = 0; x <= W; x += 24) ctx.lineTo(x, H * 0.4 + Math.cos(x * 0.009) * 10);
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();

    const VL = villageLayout();
    // paths from plaza to each plot
    const plaza = plotPos(B_BY_ID.fogueira);
    ctx.strokeStyle = skyMode === "noite" ? "rgba(190, 170, 130, 0.55)" : "rgba(226, 200, 150, 0.85)";
    ctx.lineWidth = narrow ? 10 : 16;
    ctx.lineCap = "round";
    BUILDINGS.forEach(function (b) {
      if (b.id === "fogueira") return;
      const p = plotPos(b);
      ctx.beginPath(); ctx.moveTo(plaza.x, plaza.y);
      ctx.quadraticCurveTo((plaza.x + p.x) / 2, (plaza.y + p.y) / 2 + 20, p.x, p.y);
      ctx.stroke();
    });
    // plaza circle
    ctx.fillStyle = skyMode === "noite" ? "rgba(190, 170, 130, 0.55)" : "rgba(226, 200, 150, 0.9)";
    ctx.beginPath(); ctx.ellipse(plaza.x, plaza.y, narrow ? 50 : 80, narrow ? 20 : 30, 0, 0, Math.PI * 2); ctx.fill();

    // central sanctuary: the closed terrarium dome
    const sanct = { x: VL.cx, y: VL.cy };
    const dw = Math.min(W * (narrow ? 0.34 : 0.2), 230);
    const dh = dw * 0.9;
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.beginPath(); ctx.ellipse(sanct.x, sanct.y + dh * 0.48, dw * 0.62, dw * 0.12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(sanct.x - dw / 2, sanct.y + dh * 0.45);
    ctx.lineTo(sanct.x - dw / 2, sanct.y - dh * 0.1);
    ctx.quadraticCurveTo(sanct.x - dw / 2, sanct.y - dh * 0.55, sanct.x, sanct.y - dh * 0.55);
    ctx.quadraticCurveTo(sanct.x + dw / 2, sanct.y - dh * 0.55, sanct.x + dw / 2, sanct.y - dh * 0.1);
    ctx.lineTo(sanct.x + dw / 2, sanct.y + dh * 0.45);
    ctx.closePath();
    ctx.clip();
    const dg = ctx.createLinearGradient(0, sanct.y - dh * 0.55, 0, sanct.y + dh * 0.45);
    dg.addColorStop(0, "rgba(190, 235, 255, 0.75)"); dg.addColorStop(1, "rgba(120, 190, 140, 0.8)");
    ctx.fillStyle = dg;
    ctx.fillRect(sanct.x - dw, sanct.y - dh, dw * 2, dh * 2);
    ctx.fillStyle = "#4e8a40";
    ctx.fillRect(sanct.x - dw / 2, sanct.y + dh * 0.2, dw, dh * 0.3);
    // tiny plants inside
    for (let k = 0; k < 5; k++) {
      const px = sanct.x - dw * 0.35 + k * dw * 0.17;
      ctx.strokeStyle = "#d9b24a"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(px, sanct.y + dh * 0.22); ctx.lineTo(px + Math.sin(clock + k) * 2, sanct.y + dh * 0.02); ctx.stroke();
    }
    // tiny cake inside
    ctx.fillStyle = "#f4d299";
    rr(sanct.x - 12, sanct.y + dh * 0.08, 24, 12, 3); ctx.fill();
    ctx.fillStyle = "#fff8eb";
    ctx.fillRect(sanct.x - 13, sanct.y + dh * 0.07, 26, 4);
    ctx.restore();
    ctx.strokeStyle = "rgba(255, 240, 210, 0.85)"; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(sanct.x - dw / 2, sanct.y + dh * 0.45);
    ctx.lineTo(sanct.x - dw / 2, sanct.y - dh * 0.1);
    ctx.quadraticCurveTo(sanct.x - dw / 2, sanct.y - dh * 0.55, sanct.x, sanct.y - dh * 0.55);
    ctx.quadraticCurveTo(sanct.x + dw / 2, sanct.y - dh * 0.55, sanct.x + dw / 2, sanct.y - dh * 0.1);
    ctx.lineTo(sanct.x + dw / 2, sanct.y + dh * 0.45);
    ctx.stroke();
    const aura = ctx.createRadialGradient(sanct.x, sanct.y, dw * 0.3, sanct.x, sanct.y, dw * 1.1);
    aura.addColorStop(0, "rgba(255, 220, 140, 0.18)"); aura.addColorStop(1, "rgba(255, 220, 140, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath(); ctx.arc(sanct.x, sanct.y, dw * 1.1, 0, Math.PI * 2); ctx.fill();

    // trees around edges
    const ts = narrow ? 0.8 : 1.1;
    [[0.04, 0.62], [0.96, 0.6], [0.03, 0.9], [0.97, 0.92], [0.42, 0.2], [0.6, 0.2]].forEach(function (t, i) {
      drawTree(W * t[0], H * t[1], ts, i % 2 ? "#4a8c44" : "#5a9e4c");
    });

    // buildings sorted by y
    const bs = narrow ? 0.78 : 1.05;
    const order = BUILDINGS.slice().sort(function (a, b) { return plotPos(a).y - plotPos(b).y; });
    order.forEach(function (b) {
      const p = plotPos(b);
      const l = state.builds[b.id] || 0;
      if (l > 0) drawBuilding(b, p.x, p.y, l, bs);
      else drawEmptyPlot(b, p.x, p.y, bs);
      if (selectedBuild === b.id) {
        ctx.strokeStyle = "#ffe08a"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(p.x, p.y + 2, 46 * bs, 18 * bs, 0, 0, Math.PI * 2); ctx.stroke();
      }
      if (l > 0) {
        ctx.font = "700 " + (narrow ? 10 : 12) + "px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(14, 22, 17, 0.7)";
        const tw = ctx.measureText(b.name).width + 12;
        rr(p.x - tw / 2, p.y + 16 * bs, tw, 16, 8); ctx.fill();
        ctx.fillStyle = "#fff3d6";
        ctx.fillText(b.name, p.x, p.y + 16 * bs + 12);
      }
    });

    // roaming Texugo along the plaza path
    vTex.t += dt * 0.05 * vTex.dir;
    if (vTex.t > 1) { vTex.t = 1; vTex.dir = -1; }
    if (vTex.t < 0) { vTex.t = 0; vTex.dir = 1; }
    const toca = plotPos(B_BY_ID.toca);
    const tx = toca.x + (plaza.x - toca.x) * vTex.t;
    const ty = toca.y + (plaza.y - toca.y) * vTex.t + 14;
    drawTexugoAt(tx, ty, narrow ? 0.8 : 1, false, vTex.dir < 0);

    // villagers wander if fogueira or houses exist
    const built = BUILDINGS.filter(function (b) { return state.builds[b.id] > 0; }).length;
    const vn = Math.min(villagers.length, built + 1);
    for (let i = 0; i < vn; i++) {
      const v = villagers[i];
      v.t = (v.t + dt * v.sp) % 1;
      const a = v.t * Math.PI * 2;
      const rx = (narrow ? 60 : 110) + v.lane * 14;
      const ry = (narrow ? 24 : 40) + v.lane * 6;
      const vx = plaza.x + Math.cos(a) * rx;
      const vy = plaza.y + Math.sin(a) * ry + 6;
      ctx.fillStyle = ["#e8c9a0", "#c9a0e8", "#a0d8e8"][v.kind];
      ctx.beginPath(); ctx.ellipse(vx, vy - 8, 6, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#f3d6b8";
      ctx.beginPath(); ctx.arc(vx, vy - 20, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = ["#8a5a36", "#5a3a6a", "#3a5a6a"][v.kind];
      ctx.beginPath(); ctx.arc(vx, vy - 22, 5, Math.PI, 0); ctx.fill();
    }

    // owl delivering between built buildings
    const stops = BUILDINGS.filter(function (b) { return state.builds[b.id] > 0; });
    owl.wing += dt * 14;
    if (stops.length >= 1) {
      vOwl.t += dt * 0.25;
      if (vOwl.t >= 1) { vOwl.t = 0; vOwl.from = vOwl.to; vOwl.to = (vOwl.to + 1) % Math.max(1, stops.length); }
      const a = plotPos(stops[vOwl.from % stops.length]);
      const b = plotPos(stops[vOwl.to % stops.length]);
      const ox = a.x + (b.x - a.x) * vOwl.t;
      const oy = a.y - 60 + (b.y - a.y) * vOwl.t - Math.sin(vOwl.t * Math.PI) * 50;
      drawOwlAt(ox, oy, narrow ? 0.8 : 1, b.x >= a.x ? 1 : -1, true, "#f3cf7a");
    } else {
      const tp = plotPos(B_BY_ID.torre);
      drawOwlAt(tp.x + 30, tp.y - 30 + Math.sin(clock * 2) * 2, narrow ? 0.8 : 1, -1, false, null);
    }

    // fireflies
    for (let f = 0; f < 12 + built * 2; f++) {
      const fx = ((f * 0.173 + clock * 0.015) % 1) * W;
      const fy = H * 0.45 + ((f * 53) % Math.max(40, H * 0.45)) + Math.sin(clock * 2 + f) * 6;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(clock * 3 + f));
      ctx.fillStyle = skyMode === "noite" ? "rgba(230, 255, 150," + tw.toFixed(2) + ")" : "rgba(255, 230, 120," + (tw * 0.8).toFixed(2) + ")";
      ctx.beginPath(); ctx.arc(fx, fy, 2.3, 0, Math.PI * 2); ctx.fill();
    }
  }

  function villageClick(px, py) {
    let best = null, bestD = 1e9;
    BUILDINGS.forEach(function (b) {
      const p = plotPos(b);
      const d = Math.hypot(px - p.x, py - (p.y - 20));
      if (d < (W < 700 ? 52 : 64) && d < bestD) { best = b; bestD = d; }
    });
    if (!best) { closeBuild(); return; }
    selectedBuild = best.id;
    ring(plotPos(best).x, plotPos(best).y, "#ffe08a");
    renderBuildPanel();
  }

  function closeBuild() {
    selectedBuild = null;
    const bp = $("buildPanel");
    if (bp) bp.hidden = true;
  }

  function renderBuildPanel() {
    const bp = $("buildPanel");
    if (!bp) return;
    if (!selectedBuild || state.scene !== "vila") { bp.hidden = true; return; }
    const b = B_BY_ID[selectedBuild];
    const l = state.builds[b.id] || 0;
    bp.hidden = false;
    $("buildIco").textContent = b.ico;
    $("buildName").textContent = b.name;
    $("buildLvl").textContent = l === 0 ? "Terreno vazio" : "Nível " + l + (l >= 5 ? " · máximo" : "");
    $("buildDesc").textContent = b.desc;
    const btn = $("buildBtn");
    const costEl = $("buildCost");
    if (l >= 5) {
      costEl.innerHTML = "<span>Construção completa ✨</span>";
      btn.disabled = true; btn.textContent = "Nível máximo";
      return;
    }
    const c = buildCost(b);
    costEl.innerHTML = Object.keys(c).map(function (k) {
      const lack = (state.vres[k] || 0) < c[k];
      return '<span class="' + (lack ? "lack" : "") + '">' + RES_ICO[k] + " " + c[k] + "</span>";
    }).join("");
    btn.disabled = !canAfford(c, state.vres);
    btn.textContent = l === 0 ? "Construir" : "Melhorar para nível " + (l + 1);
  }

  function doBuild() {
    if (!selectedBuild) return;
    const b = B_BY_ID[selectedBuild];
    const l = state.builds[b.id] || 0;
    if (l >= 5) return;
    const c = buildCost(b);
    if (!canAfford(c, state.vres)) return;
    Object.keys(c).forEach(function (k) { state.vres[k] -= c[k]; });
    state.builds[b.id] = l + 1;
    const p = plotPos(b);
    burst(p.x, p.y - 20, "#ffe08a", 22, { speed: 110, life: 1.3 });
    burst(p.x, p.y - 30, "#ff9fc0", 8, { speed: 60, up: 30, kind: "heart", life: 1.4 });
    floatText(p.x, p.y - 60, l === 0 ? b.name + " construída!" : b.name + " · nível " + (l + 1), "#fff3d6", 15);
    ring(p.x, p.y, "#ffe08a");
    saveState();
    renderBuildPanel();
    updateVillageHUD();
  }

  // ======================================================================
  //  HUD
  // ======================================================================
  let shopTab = "click";
  const shopList = $("shopList");
  function renderShop() {
    if (!shopList) return;
    shopList.innerHTML = "";
    UPGRADES.filter(function (u) { return u.shop === shopTab; }).forEach(function (u) {
      const l = lvl(u.id);
      const maxed = l >= u.max;
      const c = costOf(u);
      const afford = !maxed && canAfford(c, state);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "upg" + (afford ? " can-buy" : "");
      btn.disabled = !afford;
      btn.setAttribute("data-upg", u.id);
      const costTxt = maxed ? "máx." : Object.keys(c).map(function (k) { return RES_ICO[k] + c[k]; }).join("<br>");
      btn.innerHTML = '<span class="upg-ico" aria-hidden="true">' + u.ico + '</span>' +
        '<span><span class="upg-name">' + u.name + '</span><span class="upg-lvl">Nv ' + l + '</span><span class="upg-desc" style="display:block">' + u.desc + '</span></span>' +
        '<span class="upg-cost">' + costTxt + "</span>";
      btn.addEventListener("click", function () { buy(u.id); });
      shopList.appendChild(btn);
    });
  }
  function buy(id) {
    const u = UP_BY_ID[id];
    if (!u || lvl(id) >= u.max) return false;
    const c = costOf(u);
    if (!canAfford(c, state)) return false;
    Object.keys(c).forEach(function (k) { state[k] -= c[k]; });
    state.ups[id] = lvl(id) + 1;
    const L = gardenLayout();
    burst(L.left + L.span * 0.5, L.groundY - 40, "#ffe08a", 16, { speed: 90, life: 1.1 });
    const lines = {
      regador: "O orvalho cai certinho. Regar ficou mais gostoso!",
      estufa: "A luz da estufa acordou as folhas. 🔆",
      trevo: "As raízes de trevo se espalharam pelo solo.",
      voo: "A coruja bate as asas mais rápido agora!",
      condensador: "As nuvens começaram a trabalhar sozinhas. ☁️",
      trigal: "O trigal dourado cresceu no jardim. 🌾",
      micelio: "A rede de micélio brilha embaixo da terra.",
      patrulha: "A coruja agora faz a ronda sem precisar de ordem.",
      harmonia: "Os três ciclos estão cantando juntos. 🎶"
    };
    say(lines[id] || "Ficou melhor!", 5);
    saveState();
    renderShop();
    updateHUD();
    return true;
  }

  function updateHUD() {
    const r = rates();
    const set = function (id, v) { const el = $(id); if (el) el.textContent = v; };
    set("valWater", Math.floor(state.water) + "/" + MIN.water);
    set("valCarbon", Math.floor(state.carbon) + "/" + MIN.carbon);
    set("valNitrogen", Math.floor(state.nitrogen) + "/" + MIN.nitrogen);
    set("valNormal", Math.floor(state.normal) + "%");
    const bw = $("barWater"); if (bw) bw.style.width = Math.min(100, state.water / MIN.water * 100) + "%";
    const bc = $("barCarbon"); if (bc) bc.style.width = Math.min(100, state.carbon / MIN.carbon * 100) + "%";
    const bn = $("barNitrogen"); if (bn) bn.style.width = Math.min(100, state.nitrogen / MIN.nitrogen * 100) + "%";
    const bno = $("barNormal"); if (bno) bno.style.width = Math.min(100, state.normal) + "%";
    set("rateWater", "+" + fmt(r.water) + "/s");
    set("rateCarbon", "+" + fmt(r.carbon) + "/s");
    set("rateNitrogen", "+" + fmt(r.nitrogen) + "/s");
    set("whisperNormal", WHISPERS[whisperBand()][1]);
    document.querySelectorAll(".pillar").forEach(function (p) {
      const k = p.getAttribute("data-pillar");
      const met = k === "normal" ? state.normal >= 100 - 0.001 : state[k] >= MIN[k];
      p.classList.toggle("is-met", met);
    });
    const t = Math.floor(state.playTime);
    set("clockTxt", Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0"));

    const rl = $("recipeList");
    if (rl) {
      const rows = [
        ["💧 Água", state.water, MIN.water, false],
        ["🌿 Carbono", state.carbon, MIN.carbon, false],
        ["🍄 Nitrogênio", state.nitrogen, MIN.nitrogen, false],
        ["✨ Normalidade", state.normal, 100, true]
      ];
      rl.innerHTML = rows.map(function (row) {
        const met = row[1] >= row[2] - 0.001;
        return '<li class="' + (met ? "is-met" : "") + '"><span>' + (met ? "✓ " : "○ ") + row[0] + "</span><span>" + Math.floor(row[1]) + (row[3] ? "%" : "") + " / " + row[2] + (row[3] ? "%" : "") + "</span></li>";
      }).join("") + (selfSustaining() ? "" : '<li><span>○ Os três ciclos precisam girar sozinhos</span><span></span></li>');
    }
    const bake = $("bakeBtn");
    if (bake) {
      const ready = cakeReady();
      bake.disabled = !ready;
      bake.classList.toggle("is-ready", ready);
      bake.textContent = ready ? "🍰 Assar o Bolo Verdadeiro" : "🔒 Assar o Bolo Verdadeiro";
    }
    // refresh shop affordability cheaply
    if (shopList) {
      shopList.querySelectorAll(".upg").forEach(function (btn) {
        const u = UP_BY_ID[btn.getAttribute("data-upg")];
        const maxed = lvl(u.id) >= u.max;
        const afford = !maxed && canAfford(costOf(u), state);
        btn.disabled = !afford;
        btn.classList.toggle("can-buy", afford);
      });
    }
  }

  function updateVillageHUD() {
    const set = function (id, v) { const el = $(id); if (el) el.textContent = v; };
    set("vWater", Math.floor(state.vres.water));
    set("vCarbon", Math.floor(state.vres.carbon));
    set("vNitrogen", Math.floor(state.vres.nitrogen));
    set("vJoy", Math.floor(state.vres.joy));
    if (selectedBuild) renderBuildPanel();
  }

  function setScene(scene) {
    if (scene === "final" && !state.baked) return;
    if (scene === "vila" && !state.phase2) return;
    if (scene === "fase1" && state.baked) scene = "final";
    state.scene = scene;
    document.body.setAttribute("data-scene", scene);
    $("finaleUI").hidden = scene !== "final";
    $("vilaRes").hidden = scene !== "vila";
    $("vilaHint").hidden = scene !== "vila";
    if (scene !== "vila") closeBuild();
    const tabs = $("phaseTabs");
    tabs.hidden = !state.phase2;
    tabs.querySelectorAll(".tab-btn").forEach(function (b) { b.classList.toggle("is-active", b.getAttribute("data-scene") === scene); });
    if (scene === "final") finaleT = Math.max(finaleT, 1.2);
    saveState();
    updateHUD();
    updateVillageHUD();
  }

  function bake() {
    if (!cakeReady() || state.baked) return false;
    state.baked = true;
    finaleT = 0;
    biteMarks.length = 0;
    setScene("final");
    saveState();
    return true;
  }

  function enterVillage() {
    if (!state.baked) return;
    if (!state.phase2) {
      state.phase2 = true;
      state.vres.water = Math.max(0, Math.floor(state.water - MIN.water)) + 70;
      state.vres.carbon = Math.max(0, Math.floor(state.carbon - MIN.carbon)) + 70;
      state.vres.nitrogen = Math.max(0, Math.floor(state.nitrogen - MIN.nitrogen)) + 70;
      state.vres.joy = 24 + state.joy;
    }
    setScene("vila");
  }

  // ---------- UI wiring ----------
  document.querySelectorAll("[data-tool]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.tool = btn.getAttribute("data-tool") || "regar";
      document.querySelectorAll("[data-tool]").forEach(function (b) { b.classList.toggle("is-active", b === btn); });
    });
  });
  document.querySelectorAll("[data-tool]").forEach(function (b) { b.classList.toggle("is-active", b.getAttribute("data-tool") === state.tool); });

  document.querySelectorAll(".shop-tab").forEach(function (btn) {
    btn.addEventListener("click", function () {
      shopTab = btn.getAttribute("data-shop");
      document.querySelectorAll(".shop-tab").forEach(function (b) { b.classList.toggle("is-active", b === btn); });
      renderShop();
    });
  });

  const drawer = $("drawer");
  const drawerHandle = $("drawerHandle");
  if (window.innerWidth < 981) drawer.classList.add("is-collapsed");
  drawerHandle.addEventListener("click", function () {
    const c = drawer.classList.toggle("is-collapsed");
    drawerHandle.setAttribute("aria-expanded", c ? "false" : "true");
  });

  $("bakeBtn").addEventListener("click", bake);
  $("biteBtn").addEventListener("click", bite);
  $("toVillageBtn").addEventListener("click", enterVillage);
  $("buildBtn").addEventListener("click", doBuild);
  $("buildClose").addEventListener("click", closeBuild);
  $("phaseTabs").querySelectorAll(".tab-btn").forEach(function (b) {
    b.addEventListener("click", function () { setScene(b.getAttribute("data-scene")); });
  });

  const resetModal = $("resetModal");
  $("resetBtn").addEventListener("click", function () { resetModal.hidden = false; });
  $("resetCancel").addEventListener("click", function () { resetModal.hidden = true; });
  $("resetConfirm").addEventListener("click", function () {
    state = defaultState();
    owl.queue = []; owl.target = null;
    particles = []; rings = []; floats = [];
    biteMarks.length = 0;
    lastWhisperBand = -1;
    say(WHISPERS[0][2], 8);
    resetModal.hidden = true;
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
    saveState();
    renderShop();
    setScene("fase1");
  });

  canvas.addEventListener("pointerdown", function (e) {
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left, py = e.clientY - rect.top;
    if (state.scene === "fase1") gardenClick(px, py);
    else if (state.scene === "final") bite();
    else if (state.scene === "vila") villageClick(px, py);
    updateHUD();
  });

  // ---------- FX update/draw ----------
  function updateFX(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.r += (r.maxR - r.r) * dt * 6 + 20 * dt;
      r.a -= dt * 1.4;
      if (r.a <= 0) rings.splice(i, 1);
    }
    for (let i = floats.length - 1; i >= 0; i--) {
      const f = floats[i];
      f.y += f.vy * dt; f.a -= dt * 0.7;
      if (f.a <= 0) floats.splice(i, 1);
    }
    if (particles.length > 400) particles.splice(0, particles.length - 400);
  }
  function drawFX() {
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      if (p.kind === "heart") drawHeart(p.x, p.y, p.size / 3, p.color);
      else { ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    rings.forEach(function (r) {
      ctx.save(); ctx.globalAlpha = Math.max(0, r.a); ctx.strokeStyle = r.color; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    });
    ctx.save();
    ctx.textAlign = "center";
    floats.forEach(function (f) {
      ctx.globalAlpha = Math.max(0, f.a);
      ctx.font = "800 " + f.size + "px system-ui, -apple-system, sans-serif";
      ctx.lineWidth = 3; ctx.strokeStyle = "rgba(10, 16, 12, 0.7)";
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    });
    ctx.restore();
  }

  // ---------- Loop ----------
  let lastTs = performance.now();
  let hudTick = 0;
  function frame(ts) {
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    clock += dt;
    if (state.scene === "fase1") updateGarden(dt);
    else if (state.scene === "final") finaleT += dt;
    else if (state.scene === "vila") {
      const vr = villageRates();
      state.vres.water += vr.water * dt;
      state.vres.carbon += vr.carbon * dt;
      state.vres.nitrogen += vr.nitrogen * dt;
      state.vres.joy += vr.joy * dt;
    }
    updateFX(dt);
    ctx.save();
    ctx.scale(DPR, DPR);
    if (state.scene === "fase1") drawGarden(dt);
    else if (state.scene === "final") drawFinale();
    else drawVillage(dt);
    drawFX();
    ctx.restore();

    hudTick += dt;
    if (hudTick > 0.2) {
      hudTick = 0;
      if (state.scene === "fase1") updateHUD();
      if (state.scene === "vila") updateVillageHUD();
    }
    saveTimer += dt;
    if (saveTimer > 3) { saveTimer = 0; saveState(); }
    requestAnimationFrame(frame);
  }

  renderShop();
  setScene(state.scene);
  if (state.scene === "fase1" && state.clicks > 0) lastWhisperBand = whisperBand();
  requestAnimationFrame(frame);
  window.addEventListener("pagehide", saveState);

  // Inspection hook for verification
  window.JardimBolo = {
    getState: function () { return state; },
    seed: function (patch) {
      Object.keys(patch || {}).forEach(function (k) {
        if (k === "ups") Object.assign(state.ups, patch.ups);
        else if (k === "vres") Object.assign(state.vres, patch.vres);
        else state[k] = patch[k];
      });
      updateHUD(); renderShop();
    },
    cakeReady: cakeReady,
    bake: bake,
    buy: buy,
    rates: rates,
    min: MIN,
    setScene: setScene
  };
})();
