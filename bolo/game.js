/* ==========================================================================
   O Jardim Fechado (/bolo/) — Closed-Garden Ecological Farm Game
   Ciclo da Chuva · Ciclo do Carbono · Ciclo do Nitrogênio
   Coruja (obedece cada clique) + Texugo (pede comida e guarda o equilíbrio)
   ========================================================================== */
(function () {
  "use strict";

  const SAVE_KEY = "jardim_bolo_state_v1";
  const SKY_KEY = "jardim_sky";

  const canvas = document.getElementById("gardenCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  // HUD refs
  const barRain = document.getElementById("barRain");
  const barCarbon = document.getElementById("barCarbon");
  const barNitrogen = document.getElementById("barNitrogen");
  const checkRain = document.getElementById("checkRain");
  const checkCarbon = document.getElementById("checkCarbon");
  const checkNitrogen = document.getElementById("checkNitrogen");
  const texugoMealsEl = document.getElementById("texugoMeals");
  const cakeBadge = document.getElementById("cakeBadge");
  const cycleTip = document.getElementById("cycleTip");
  const hoverHint = document.getElementById("hoverHint");
  const soundToggle = document.getElementById("soundToggle");
  const soundIco = document.getElementById("soundIco");
  const resetBtn = document.getElementById("resetBtn");

  // Viewport
  let W = window.innerWidth;
  let H = window.innerHeight;
  let DPR = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
  }
  resize();
  window.addEventListener("resize", resize);

  // Sky mood (Manhã / Tarde / Noite)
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
    btn.addEventListener("click", function () {
      setSky(btn.getAttribute("data-sky-choice"));
    });
  });

  // Unified sound toggle (JardimMusica only — zero duplicate audio)
  function syncSoundUI() {
    const on = !!(window.JardimMusica && window.JardimMusica.isPlaying());
    if (soundToggle) soundToggle.setAttribute("aria-pressed", on ? "true" : "false");
    if (soundIco) soundIco.textContent = on ? "🔊" : "🔇";
  }
  if (soundToggle) {
    soundToggle.addEventListener("click", function () {
      if (window.JardimMusica) window.JardimMusica.toggle();
      syncSoundUI();
    });
  }
  window.addEventListener("jardim:music-state", syncSoundUI);

  // Active planting/interaction tool
  let activeTool = "auto";
  document.querySelectorAll("[data-tool]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeTool = btn.getAttribute("data-tool") || "auto";
      document.querySelectorAll("[data-tool]").forEach(function (b) {
        b.classList.toggle("is-active", b === btn);
      });
    });
  });

  // Cycle info tooltips
  const CYCLE_TIPS = {
    rain: "🌧️ Ciclo da Chuva: clique na lagoa para a coruja subir vapor até a nuvem; depois clique na nuvem cheia para chover, molhar os canteiros e retornar água pelo subsolo.",
    carbon: "🌿 Ciclo do Carbono: as plantas crescem e soltam folhas caídas; clique nas folhas para a coruja levá-las ao micélio da composteira, devolvendo húmus e CO₂ ao jardim.",
    nitrogen: "🌱 Ciclo do Nitrogênio: plante e regue um Trevo (🍀) até seus nódulos brilharem na raiz; clique no trevo para a coruja espalhar nitratos pelo solo e turbinar a comida."
  };
  let openTipKey = null;
  document.querySelectorAll("[data-cycle]").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      const k = btn.getAttribute("data-cycle");
      if (openTipKey === k) {
        openTipKey = null;
        cycleTip.hidden = true;
        btn.setAttribute("aria-expanded", "false");
      } else {
        openTipKey = k;
        cycleTip.textContent = CYCLE_TIPS[k] || "";
        cycleTip.hidden = false;
        document.querySelectorAll("[data-cycle]").forEach(function (b) {
          b.setAttribute("aria-expanded", b === btn ? "true" : "false");
        });
      }
    });
  });

  // ---------- Game State ----------
  function defaultState() {
    return {
      // Ecological meters (0..100)
      rainLevel: 26,
      carbonLevel: 24,
      nitrogenLevel: 22,
      rainDone: false,
      carbonDone: false,
      nitrogenDone: false,
      // World reservoirs
      pondWater: 0.78,
      cloudMoisture: 0.34,
      rainingTimer: 0,
      compostGlow: 0.25,
      soilWater: 0.42,
      soilHumus: 0.38,
      soilNitrogen: 0.32,
      // 5 planting plots
      plots: [
        { type: "clover", growth: 0.62, noduleCharge: 0.55, fruitReady: false },
        { type: null, growth: 0, noduleCharge: 0, fruitReady: false },
        { type: "berry", growth: 0.56, noduleCharge: 0, fruitReady: false },
        { type: null, growth: 0, noduleCharge: 0, fruitReady: false },
        { type: "mushroom", growth: 0.48, noduleCharge: 0, fruitReady: false }
      ],
      // Fallen leaves ready to compost
      leaves: [
        { id: 1, nx: 0.41, ny: 0.675, rot: -0.35, hue: 28 },
        { id: 2, nx: 0.56, ny: 0.682, rot: 0.42, hue: 38 }
      ],
      nextLeafId: 3,
      // Texugo
      texugoMeals: 0,
      equilibrium: false,
      speech: "Oi! Clica na lagoa pra coruja subir vapor, ou cuida do trevo e das folhas — tô com fome de fruta do jardim!",
      speechTimer: 10
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      if (!parsed || !Array.isArray(parsed.plots) || parsed.plots.length !== 5) return base;
      return Object.assign(base, parsed);
    } catch (e) {
      return defaultState();
    }
  }

  let state = loadState();
  function saveState() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      state = defaultState();
      owl.queue = [];
      owl.task = null;
      owl.carry = null;
      particles = [];
      rings = [];
      saveState();
      updateHUD();
    });
  }

  // ---------- Responsive Layout Geometry (in screen pixels) ----------
  function getLayout() {
    const narrow = W < 620;
    const groundY = Math.round(H * (narrow ? 0.64 : 0.66));
    const domeTopY = Math.round(H * (narrow ? 0.14 : 0.09));
    const domePadX = Math.round(W * (narrow ? 0.03 : 0.045));
    const pond = {
      x: W * (narrow ? 0.15 : 0.145),
      y: groundY + H * 0.038,
      rx: W * (narrow ? 0.115 : 0.095),
      ry: H * 0.042
    };
    const compost = {
      x: W * (narrow ? 0.27 : 0.265),
      y: groundY + H * 0.042,
      r: Math.max(24, Math.min(38, W * 0.032))
    };
    const cloud1 = {
      x: W * 0.34 + Math.sin(clock * 0.22) * W * 0.035,
      y: H * (narrow ? 0.27 : 0.24),
      rx: Math.max(46, Math.min(78, W * 0.068)),
      ry: Math.max(22, Math.min(34, H * 0.038))
    };
    const cloud2 = {
      x: W * 0.62 + Math.cos(clock * 0.18) * W * 0.03,
      y: H * (narrow ? 0.31 : 0.27),
      rx: Math.max(40, Math.min(68, W * 0.058)),
      ry: Math.max(19, Math.min(30, H * 0.032))
    };
    const plotStart = W * (narrow ? 0.34 : 0.34);
    const plotEnd = W * (narrow ? 0.72 : 0.71);
    const plots = [];
    for (let i = 0; i < 5; i++) {
      const t = i / 4;
      plots.push({
        idx: i,
        x: plotStart + (plotEnd - plotStart) * t,
        y: groundY + (i % 2 === 0 ? 4 : 10),
        r: Math.max(24, Math.min(44, (plotEnd - plotStart) / 9.2))
      });
    }
    const texugo = {
      x: W * (narrow ? 0.855 : 0.845),
      y: groundY + H * 0.025,
      r: Math.max(30, Math.min(48, W * 0.042))
    };
    const perch = {
      x: W * (narrow ? 0.86 : 0.855),
      y: H * (narrow ? 0.42 : 0.39)
    };
    const cake = {
      x: texugo.x - texugo.r * 1.38,
      y: groundY + H * 0.032
    };
    return { narrow, groundY, domeTopY, domePadX, pond, compost, cloud1, cloud2, plots, texugo, perch, cake };
  }

  // ---------- Owl (Coruja) — Click-Order Executor ----------
  const owl = {
    x: W * 0.855,
    y: H * 0.39,
    vx: 0,
    vy: 0,
    facing: -1,
    wingPhase: 0,
    state: "perched", // perched | flying | working | returning
    task: null,
    queue: [],
    carry: null, // null | "mist" | "leaf" | "seed" | "nitrate" | "berry" | "mushroom"
    workTimer: 0
  };

  // Visual effects
  let particles = [];
  let rings = [];
  let floatingTexts = [];
  let clock = 0;
  let texugoHappyTimer = 0;
  let pointer = { x: -999, y: -999, inside: false };

  function spawnRing(x, y, color) {
    rings.push({ x, y, r: 8, maxR: 38, alpha: 0.95, color: color || "#ffe39a" });
  }

  function spawnFloat(x, y, text, color) {
    floatingTexts.push({ x, y, text, color: color || "#fff6dc", alpha: 1, vy: -28 });
  }

  function spawnBurst(x, y, color, count, opts) {
    const o = opts || {};
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const spd = (o.speed || 55) * (0.5 + Math.random() * 0.8);
      particles.push({
        x: x + (Math.random() - 0.5) * (o.spread || 10),
        y: y + (Math.random() - 0.5) * (o.spread || 10),
        vx: o.vx !== undefined ? o.vx + (Math.random() - 0.5) * 20 : Math.cos(ang) * spd,
        vy: o.vy !== undefined ? o.vy + (Math.random() - 0.5) * 20 : Math.sin(ang) * spd,
        size: (o.size || 3.5) * (0.7 + Math.random() * 0.6),
        color: color,
        life: o.life || 1.2,
        maxLife: o.life || 1.2,
        gravity: o.gravity || 0,
        kind: o.kind || "dot"
      });
    }
  }

  function setTexugoSpeech(msg, duration) {
    state.speech = msg;
    state.speechTimer = duration || 7.5;
  }

  function suggestNextHint() {
    if (state.equilibrium) {
      return "🍰 Jardim em equilíbrio! Os três ciclos giram sozinhos — pode continuar cuidando comigo e a coruja.";
    }
    const ripePlot = state.plots.find(function (p) { return p.fruitReady; });
    if (ripePlot) {
      return "Olha! Tem comida madura no canteiro — clica nela pra coruja trazer pra mim! 🦡";
    }
    if (!state.rainDone) {
      if (state.cloudMoisture >= 0.45) {
        return "A nuvem já tá carregada! Clica na nuvem pra coruja abrir a chuva! 🌧️";
      }
      return "O solo tá pedindo água — clica na lagoa pra coruja levantar vapor até a nuvem! 💧";
    }
    if (!state.nitrogenDone) {
      const clover = state.plots.find(function (p) { return p.type === "clover"; });
      if (!clover) return "Falta nitrogênio no solo — escolhe 🍀 Trevo ou clica num canteiro vazio!";
      if (clover.noduleCharge >= 0.45) return "As raízes do trevo tão brilhando! Clica no trevo pra espalhar nitrogênio! 🌱";
      return "Rega o trevo pra carregar os nódulos de nitrogênio nas raízes! 🍀";
    }
    if (!state.carbonDone) {
      if (state.leaves.length > 0) return "Tem folha caída no chão — clica nela pra coruja levar pro micélio fechar o carbono! 🍂";
      return "Faz as plantas crescerem pra soltar folhas e alimentar o micélio do carbono! 🌿";
    }
    if (state.texugoMeals < 3) {
      return "Faltam " + (3 - state.texugoMeals) + " refeições pra eu ficar cheio! Colhe amoras 🫐 ou cogumelos 🍄 pra mim!";
    }
    return "Estamos quase no equilíbrio completo!";
  }

  function checkEquilibrium() {
    if (!state.equilibrium && state.rainDone && state.carbonDone && state.nitrogenDone && state.texugoMeals >= 3) {
      state.equilibrium = true;
      const lay = getLayout();
      setTexugoSpeech("🍰 O bolo não é mentira — todos os ciclos fecharam e o jardim se sustenta!", 14);
      spawnBurst(lay.cake.x, lay.cake.y - 16, "#ffe082", 26, { speed: 95, life: 2.2, size: 4.5 });
      spawnBurst(lay.texugo.x, lay.texugo.y - 26, "#9af5b2", 18, { speed: 80, life: 1.9, size: 4 });
      saveState();
      updateHUD();
    }
  }

  // ---------- Enqueue Owl Task ----------
  function enqueueTask(task) {
    if (owl.queue.length >= 6) owl.queue.shift();
    owl.queue.push(task);
    spawnRing(task.x, task.y, task.ringColor || "#ffe39a");
  }

  function startNextTask() {
    if (!owl.queue.length) {
      owl.task = null;
      owl.state = "returning";
      return;
    }
    owl.task = owl.queue.shift();
    owl.state = "flying";
  }

  function executeTaskArrival(task) {
    const lay = getLayout();
    if (task.kind === "evaporate") {
      // Lift mist from pond up to cloud1
      owl.carry = "mist";
      spawnBurst(lay.pond.x, lay.pond.y - 6, "#88ddff", 14, { vy: -65, life: 1.3, size: 4 });
      spawnFloat(lay.pond.x, lay.pond.y - 22, "Vapor ↑", "#a8ebff");
      owl.queue.unshift({
        kind: "deliverMist",
        x: lay.cloud1.x,
        y: lay.cloud1.y + 8,
        ringColor: "#88ddff"
      });
    } else if (task.kind === "deliverMist") {
      owl.carry = null;
      state.cloudMoisture = Math.min(1, state.cloudMoisture + 0.36);
      state.pondWater = Math.max(0.32, state.pondWater - 0.08);
      state.rainLevel = Math.min(100, Math.max(state.rainLevel, Math.round(state.cloudMoisture * 55)));
      spawnBurst(lay.cloud1.x, lay.cloud1.y, "#c6f1ff", 16, { speed: 45, life: 1.1 });
      if (state.cloudMoisture >= 0.45) {
        setTexugoSpeech("Nuvem carregada! Agora clica na nuvem pra coruja chamar a chuva! 🌧️", 6.5);
      }
      saveState();
      updateHUD();
    } else if (task.kind === "rain") {
      if (state.cloudMoisture < 0.38) {
        spawnFloat(task.x, task.y - 16, "Pouco vapor — clique na lagoa", "#cbeeff");
        setTexugoSpeech("A nuvem ainda tá seca! Manda a coruja buscar vapor na lagoa primeiro! 💧", 6);
        return;
      }
      state.rainingTimer = 5.2;
      state.cloudMoisture = Math.max(0.18, state.cloudMoisture - 0.45);
      state.soilWater = 1;
      state.pondWater = Math.min(1, state.pondWater + 0.25);
      state.rainLevel = 100;
      const newlyDone = !state.rainDone;
      state.rainDone = true;
      spawnBurst(task.x, task.y + 10, "#7cd2ff", 24, { vy: 85, gravity: 90, life: 1.5, size: 3.5 });
      spawnFloat(task.x, task.y - 12, "🌧️ Ciclo da Chuva!", "#9ae6ff");
      // Boost all plots & clover nodules
      state.plots.forEach(function (p) {
        if (p.type) {
          p.growth = Math.min(1, p.growth + 0.28);
          if (p.type === "clover") p.noduleCharge = Math.min(1, p.noduleCharge + 0.42);
          if ((p.type === "berry" || p.type === "mushroom") && p.growth >= 0.92) p.fruitReady = true;
        }
      });
      // Groundwater droplets returning to pond
      for (let i = 0; i < 12; i++) {
        particles.push({
          x: lay.plots[i % 5].x,
          y: lay.groundY + 34 + Math.random() * 28,
          vx: -62 - Math.random() * 28,
          vy: (Math.random() - 0.5) * 8,
          size: 3.5,
          color: "#67ccff",
          life: 2.2,
          maxLife: 2.2,
          gravity: 0,
          kind: "groundwater"
        });
      }
      if (newlyDone) {
        setTexugoSpeech("🌧️ Chuva linda! A água caiu, molhou as raízes e voltou pra lagoa — Ciclo da Chuva fechado!", 8);
      }
      saveState();
      updateHUD();
      checkEquilibrium();
    } else if (task.kind === "pickupLeaf") {
      const idx = state.leaves.findIndex(function (l) { return l.id === task.leafId; });
      if (idx < 0) return;
      state.leaves.splice(idx, 1);
      owl.carry = "leaf";
      spawnFloat(task.x, task.y - 14, "🍂 Para o micélio", "#ffd68a");
      owl.queue.unshift({
        kind: "deliverCompost",
        x: lay.compost.x,
        y: lay.compost.y - 6,
        ringColor: "#f5c26b"
      });
    } else if (task.kind === "deliverCompost") {
      owl.carry = null;
      state.compostGlow = 1;
      state.soilHumus = Math.min(1, state.soilHumus + 0.34);
      state.carbonLevel = Math.min(100, state.carbonLevel + 42);
      const newlyDone = !state.carbonDone && state.carbonLevel >= 95;
      if (state.carbonLevel >= 95) state.carbonDone = true;
      // Rising golden CO2 bubbles + underground humus wave
      spawnBurst(lay.compost.x, lay.compost.y - 8, "#ffd97d", 16, { vy: -48, life: 1.8, size: 4, kind: "co2" });
      spawnFloat(lay.compost.x, lay.compost.y - 24, "CO₂ ↑ + Húmus", "#ffe18c");
      state.plots.forEach(function (p, i) {
        if (p.type) {
          p.growth = Math.min(1, p.growth + 0.2);
          if ((p.type === "berry" || p.type === "mushroom") && p.growth >= 0.92) p.fruitReady = true;
        }
        particles.push({
          x: lay.compost.x,
          y: lay.groundY + 38 + i * 5,
          vx: (lay.plots[i].x - lay.compost.x) * 0.75,
          vy: 0,
          size: 4,
          color: "#f7c768",
          life: 1.4,
          maxLife: 1.4,
          gravity: 0,
          kind: "humus"
        });
      });
      if (newlyDone) {
        setTexugoSpeech("🌿 Ciclo do Carbono fechado! O micélio virou húmus e devolveu CO₂ pro ar das plantas!", 8);
      } else {
        setTexugoSpeech("Boa! O micélio adorou a folha — traz mais uma pra fechar o Ciclo do Carbono! 🌿", 6);
      }
      saveState();
      updateHUD();
      checkEquilibrium();
    } else if (task.kind === "plant") {
      const p = state.plots[task.plotIdx];
      if (!p || p.type) return;
      p.type = task.plantType;
      p.growth = 0.22;
      p.noduleCharge = task.plantType === "clover" ? 0.35 : 0;
      p.fruitReady = false;
      const label = task.plantType === "clover" ? "🍀 Trevo plantado" : (task.plantType === "berry" ? "🫐 Amoreira plantada" : "🍄 Cogumelo plantado");
      spawnBurst(task.x, task.y, "#9bf0a8", 12, { speed: 46, life: 0.9 });
      spawnFloat(task.x, task.y - 18, label, "#c8ffcf");
      saveState();
      updateHUD();
    } else if (task.kind === "tendClover") {
      const p = state.plots[task.plotIdx];
      if (!p || p.type !== "clover") return;
      p.noduleCharge = Math.max(0.15, p.noduleCharge - 0.55);
      state.soilNitrogen = Math.min(1, state.soilNitrogen + 0.45);
      state.nitrogenLevel = Math.min(100, state.nitrogenLevel + 46);
      const newlyDone = !state.nitrogenDone && state.nitrogenLevel >= 95;
      if (state.nitrogenLevel >= 95) state.nitrogenDone = true;
      spawnBurst(task.x, task.y + 18, "#56f0b0", 18, { speed: 62, life: 1.4, size: 4 });
      spawnFloat(task.x, task.y - 22, "🌱 NO₃⁻ Nitratos!", "#8ffad0");
      // Send emerald nitrate pulses sideways underground to all plots
      state.plots.forEach(function (other, i) {
        if (other.type && other.type !== "clover") {
          other.growth = Math.min(1, other.growth + 0.32);
          if (other.growth >= 0.9) other.fruitReady = true;
        }
        if (i !== task.plotIdx) {
          particles.push({
            x: task.x,
            y: lay.groundY + 34 + (i % 3) * 8,
            vx: (lay.plots[i].x - task.x) * 0.85,
            vy: 0,
            size: 4.5,
            color: "#52f0b4",
            life: 1.3,
            maxLife: 1.3,
            gravity: 0,
            kind: "nitrate"
          });
        }
      });
      if (newlyDone) {
        setTexugoSpeech("🌱 Ciclo do Nitrogênio fechado! As raízes do trevo encheram o solo de nitratos pras frutas!", 8);
      } else {
        setTexugoSpeech("Nitratos correndo nas raízes! Clica no trevo de novo quando brilhar pra fechar o Nitrogênio! 🌱", 6);
      }
      saveState();
      updateHUD();
      checkEquilibrium();
    } else if (task.kind === "harvest") {
      const p = state.plots[task.plotIdx];
      if (!p || !p.fruitReady) return;
      const foodType = p.type === "mushroom" ? "mushroom" : "berry";
      p.fruitReady = false;
      p.growth = 0.45;
      owl.carry = foodType;
      // Drop a fallen leaf when harvesting to keep Carbon cycle alive!
      if (state.leaves.length < 4) {
        state.leaves.push({
          id: state.nextLeafId++,
          nx: Math.max(0.32, Math.min(0.70, (task.x / W) + (Math.random() - 0.5) * 0.08)),
          ny: 0.67 + Math.random() * 0.02,
          rot: (Math.random() - 0.5) * 1.4,
          hue: 22 + Math.floor(Math.random() * 24)
        });
      }
      spawnBurst(task.x, task.y - 16, foodType === "mushroom" ? "#ffe07d" : "#c694ff", 14, { speed: 50, life: 1.0 });
      owl.queue.unshift({
        kind: "feedTexugo",
        foodType: foodType,
        x: lay.texugo.x - 16,
        y: lay.texugo.y - 24,
        ringColor: "#ffcf78"
      });
      saveState();
    } else if (task.kind === "feedTexugo") {
      owl.carry = null;
      state.texugoMeals += 1;
      texugoHappyTimer = 3.2;
      const foodName = task.foodType === "mushroom" ? "Cogumelo Dourado 🍄" : "Amora da Chuva 🫐";
      spawnBurst(lay.texugo.x, lay.texugo.y - 20, "#ffdd88", 18, { speed: 68, life: 1.4, size: 4 });
      spawnFloat(lay.texugo.x, lay.texugo.y - 44, "♥ " + foodName, "#ffe89e");
      if (state.texugoMeals === 1) {
        setTexugoSpeech("Mmm! " + foodName + "! Primeira refeição — que delícia, quero mais!", 7);
      } else if (state.texugoMeals === 2) {
        setTexugoSpeech("Nham! " + foodName + "! Só falta mais uma refeição pra eu ficar satisfeito!", 7);
      } else if (!state.equilibrium) {
        setTexugoSpeech("Tô de barriga cheia! Agora fecha os ciclos que faltam pro jardim se sustentar sozinho! 🍰", 8);
      } else {
        setTexugoSpeech("Mmm! " + foodName + " no jardim em equilíbrio! Obrigado, parceiro e coruja!", 7);
      }
      saveState();
      updateHUD();
      checkEquilibrium();
    } else if (task.kind === "talkTexugo") {
      texugoHappyTimer = 1.6;
      setTexugoSpeech(suggestNextHint(), 8.5);
    }
  }

  // ---------- Hit Testing ----------
  function hitTest(px, py) {
    const lay = getLayout();

    // 1. Fallen leaves (high priority so easy to pick up)
    for (let i = state.leaves.length - 1; i >= 0; i--) {
      const lf = state.leaves[i];
      const lx = lf.nx * W;
      const ly = lay.groundY + (lf.ny - 0.65) * H;
      if (Math.hypot(px - lx, py - ly) < 26) {
        return {
          kind: "pickupLeaf",
          leafId: lf.id,
          x: lx,
          y: ly,
          hint: "🍂 Levar folha caída ao micélio (Ciclo do Carbono)",
          ringColor: "#f5c26b"
        };
      }
    }

    // 2. Clouds (trigger rain)
    const clouds = [lay.cloud1, lay.cloud2];
    for (let c = 0; c < clouds.length; c++) {
      const cl = clouds[c];
      const dx = (px - cl.x) / (cl.rx * 1.15);
      const dy = (py - cl.y) / (cl.ry * 1.35);
      if (dx * dx + dy * dy <= 1) {
        return {
          kind: "rain",
          x: cl.x,
          y: cl.y,
          hint: state.cloudMoisture >= 0.42
            ? "🌧️ Mandar a coruja fazer chover!"
            : "☁️ Nuvem seca (" + Math.round(state.cloudMoisture * 100) + "%) — clique na lagoa antes",
          ringColor: "#7dd3ff"
        };
      }
    }

    // 3. Pond (evaporation)
    const pdx = (px - lay.pond.x) / (lay.pond.rx * 1.18);
    const pdy = (py - lay.pond.y) / (lay.pond.ry * 1.65);
    if (pdx * pdx + pdy * pdy <= 1) {
      return {
        kind: "evaporate",
        x: lay.pond.x,
        y: lay.pond.y - 4,
        hint: "💧 Subir vapor da lagoa para a nuvem (Ciclo da Chuva)",
        ringColor: "#88ddff"
      };
    }

    // 4. Compost / Mycelium Hollow
    if (Math.hypot(px - lay.compost.x, py - lay.compost.y) < lay.compost.r * 1.25) {
      if (state.leaves.length > 0) {
        const lf = state.leaves[0];
        return {
          kind: "pickupLeaf",
          leafId: lf.id,
          x: lf.nx * W,
          y: lay.groundY + (lf.ny - 0.65) * H,
          hint: "🌿 Trazer folha caída para a composteira de micélio",
          ringColor: "#f5c26b"
        };
      }
      return {
        kind: "deliverCompost",
        x: lay.compost.x,
        y: lay.compost.y,
        hint: "🌿 Revirar o micélio e liberar CO₂ + Húmus",
        ringColor: "#ffd97d"
      };
    }

    // 5. Texugo
    if (Math.hypot(px - lay.texugo.x, py - lay.texugo.y) < lay.texugo.r * 1.35) {
      return {
        kind: "talkTexugo",
        x: lay.texugo.x - 10,
        y: lay.texugo.y - 18,
        hint: "🦡 Perguntar ao Texugo o que falta no jardim",
        ringColor: "#ffe099"
      };
    }

    // 6. Plots (harvest / tend clover / plant)
    for (let i = 0; i < lay.plots.length; i++) {
      const pt = lay.plots[i];
      const p = state.plots[i];
      if (Math.hypot(px - pt.x, py - (pt.y - 12)) < pt.r * 1.25) {
        if (!p.type) {
          let choose = activeTool === "auto" ? pickSmartSeed() : activeTool;
          const labelMap = {
            clover: "🍀 Plantar Trevo Fixador (Nitrogênio)",
            berry: "🫐 Plantar Amoreira da Chuva (Comida)",
            mushroom: "🍄 Plantar Cogumelo Dourado (Comida)"
          };
          return {
            kind: "plant",
            plotIdx: i,
            plantType: choose,
            x: pt.x,
            y: pt.y - 6,
            hint: labelMap[choose],
            ringColor: "#9bf0a8"
          };
        }
        if (p.type === "clover") {
          return {
            kind: "tendClover",
            plotIdx: i,
            x: pt.x,
            y: pt.y - 10,
            hint: "🌱 Cuidar das raízes do Trevo e liberar Nitratos (Nitrogênio)",
            ringColor: "#56f0b0"
          };
        }
        if (p.fruitReady) {
          return {
            kind: "harvest",
            plotIdx: i,
            x: pt.x,
            y: pt.y - 16,
            hint: p.type === "mushroom"
              ? "🍄 Colher Cogumelo Dourado e levar ao Texugo!"
              : "🫐 Colher Amora da Chuva e levar ao Texugo!",
            ringColor: "#ffcf78"
          };
        }
        // Growing berry/mushroom: give helpful hint & gentle tending
        return {
          kind: "tendGrowing",
          plotIdx: i,
          x: pt.x,
          y: pt.y - 12,
          hint: "🌱 Crescendo (" + Math.round(p.growth * 100) + "%) — regue ou libere nitratos do trevo",
          ringColor: "#b6f0a6"
        };
      }
    }

    return null;
  }

  function pickSmartSeed() {
    const hasClover = state.plots.some(function (p) { return p.type === "clover"; });
    if (!hasClover) return "clover";
    const berries = state.plots.filter(function (p) { return p.type === "berry"; }).length;
    const shrooms = state.plots.filter(function (p) { return p.type === "mushroom"; }).length;
    return berries <= shrooms ? "berry" : "mushroom";
  }

  // ---------- Pointer Events ----------
  function handleCanvasClick(px, py) {
    if (openTipKey) {
      openTipKey = null;
      cycleTip.hidden = true;
      document.querySelectorAll("[data-cycle]").forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
    }
    const hit = hitTest(px, py);
    if (!hit) {
      // Gentle fly-to-inspect order so the Owl always responds to clicks
      enqueueTask({ kind: "inspect", x: px, y: Math.min(py, getLayout().groundY - 12), ringColor: "rgba(255,240,196,0.65)" });
      return;
    }
    if (hit.kind === "tendGrowing") {
      // Still send the owl to rustle & slightly speed growth!
      const p = state.plots[hit.plotIdx];
      enqueueTask({ kind: "inspect", x: hit.x, y: hit.y - 8, ringColor: "#b6f0a6" });
      if (p) {
        p.growth = Math.min(1, p.growth + 0.14);
        if (p.growth >= 0.92) p.fruitReady = true;
        spawnFloat(hit.x, hit.y - 24, "+crescimento", "#c5ffc9");
        saveState();
      }
      return;
    }
    enqueueTask(hit);
  }

  canvas.addEventListener("pointerdown", function (e) {
    if (e.button && e.button !== 0) return;
    const rect = canvas.getBoundingClientRect();
    handleCanvasClick(e.clientX - rect.left, e.clientY - rect.top);
  });

  canvas.addEventListener("pointermove", function (e) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
    pointer.inside = true;
    const hit = hitTest(pointer.x, pointer.y);
    if (hit && hit.hint && e.pointerType !== "touch") {
      hoverHint.textContent = hit.hint;
      hoverHint.style.left = Math.max(120, Math.min(W - 120, pointer.x)) + "px";
      hoverHint.style.top = Math.max(92, pointer.y) + "px";
      hoverHint.hidden = false;
    } else {
      hoverHint.hidden = true;
    }
  });

  canvas.addEventListener("pointerleave", function () {
    pointer.inside = false;
    hoverHint.hidden = true;
  });

  // ---------- Update HUD ----------
  function updateHUD() {
    if (barRain) barRain.style.width = Math.max(8, Math.round(state.rainLevel)) + "%";
    if (barCarbon) barCarbon.style.width = Math.max(8, Math.round(state.carbonLevel)) + "%";
    if (barNitrogen) barNitrogen.style.width = Math.max(8, Math.round(state.nitrogenLevel)) + "%";
    if (checkRain) checkRain.hidden = !state.rainDone;
    if (checkCarbon) checkCarbon.hidden = !state.carbonDone;
    if (checkNitrogen) checkNitrogen.hidden = !state.nitrogenDone;

    document.querySelector('[data-cycle="rain"]')?.classList.toggle("is-done", state.rainDone);
    document.querySelector('[data-cycle="carbon"]')?.classList.toggle("is-done", state.carbonDone);
    document.querySelector('[data-cycle="nitrogen"]')?.classList.toggle("is-done", state.nitrogenDone);

    if (texugoMealsEl) {
      texugoMealsEl.textContent = state.equilibrium
        ? "Equilíbrio (" + state.texugoMeals + ")"
        : Math.min(state.texugoMeals, 3) + "/3";
    }
    if (cakeBadge) cakeBadge.hidden = !state.equilibrium;
  }
  updateHUD();

  // ---------- Simulation Step ----------
  function step(dt) {
    clock += dt;
    const lay = getLayout();

    // Gentle ecological tick
    if (state.rainingTimer > 0) {
      state.rainingTimer = Math.max(0, state.rainingTimer - dt);
      // Spawn falling rain streaks
      if (Math.random() < 0.85) {
        particles.push({
          x: lay.domePadX + 30 + Math.random() * (W - lay.domePadX * 2 - 60),
          y: lay.cloud1.y + 16,
          vx: -18,
          vy: 260 + Math.random() * 80,
          size: 2.2,
          color: "rgba(155, 224, 255, 0.78)",
          life: 1.15,
          maxLife: 1.15,
          gravity: 0,
          kind: "rain"
        });
      }
    }

    // Compost glow fades gently unless Equilibrium
    state.compostGlow = Math.max(state.equilibrium ? 0.68 : 0.2, state.compostGlow - dt * 0.04);

    // Plants grow steadily when Water + Humus + Nitrogen are present
    const fertility = 0.25 + state.soilWater * 0.35 + state.soilHumus * 0.2 + state.soilNitrogen * 0.3;
    for (let i = 0; i < state.plots.length; i++) {
      const p = state.plots[i];
      if (!p.type) continue;
      if (p.growth < 1) {
        p.growth = Math.min(1, p.growth + dt * 0.022 * fertility);
      }
      if (p.type === "clover" && p.noduleCharge < 1) {
        p.noduleCharge = Math.min(1, p.noduleCharge + dt * 0.045 * (0.4 + state.soilWater));
      }
      if ((p.type === "berry" || p.type === "mushroom") && p.growth >= 0.96 && !p.fruitReady) {
        p.fruitReady = true;
      }
    }

    // Gently spawn a fallen leaf if fewer than 2 exist so Carbon cycle is never stuck
    if (state.leaves.length < 2 && Math.random() < dt * 0.14) {
      state.leaves.push({
        id: state.nextLeafId++,
        nx: 0.34 + Math.random() * 0.36,
        ny: 0.665 + Math.random() * 0.025,
        rot: (Math.random() - 0.5) * 1.4,
        hue: 22 + Math.floor(Math.random() * 26)
      });
    }

    // Ambient fireflies at night or during Equilibrium
    if ((skyMode === "noite" || state.equilibrium) && particles.length < 140 && Math.random() < dt * 2.4) {
      particles.push({
        x: lay.domePadX + 40 + Math.random() * (W - lay.domePadX * 2 - 80),
        y: lay.domeTopY + 80 + Math.random() * (lay.groundY - lay.domeTopY - 90),
        vx: (Math.random() - 0.5) * 16,
        vy: -8 - Math.random() * 12,
        size: 2.6 + Math.random() * 1.8,
        color: state.equilibrium ? "#ffe794" : "#b9ff9e",
        life: 3.4,
        maxLife: 3.4,
        gravity: 0,
        kind: "firefly"
      });
    }

    // Speech timer
    if (state.speechTimer > 0) {
      state.speechTimer = Math.max(0, state.speechTimer - dt);
    }
    if (texugoHappyTimer > 0) {
      texugoHappyTimer = Math.max(0, texugoHappyTimer - dt);
    }

    // Owl movement & queue
    if (!owl.task && owl.queue.length > 0) {
      startNextTask();
    }
    if (owl.state === "flying" && owl.task) {
      const dx = owl.task.x - owl.x;
      const dy = owl.task.y - owl.y;
      const dist = Math.hypot(dx, dy);
      const speed = Math.max(300, Math.min(540, W * 0.42));
      owl.wingPhase += dt * 16;
      if (Math.abs(dx) > 4) owl.facing = dx > 0 ? 1 : -1;
      if (dist <= speed * dt + 6) {
        owl.x = owl.task.x;
        owl.y = owl.task.y;
        const doneTask = owl.task;
        owl.task = null;
        if (doneTask.kind !== "inspect") executeTaskArrival(doneTask);
        startNextTask();
      } else {
        owl.x += (dx / dist) * speed * dt;
        owl.y += (dy / dist) * speed * dt + Math.sin(owl.wingPhase * 0.5) * 0.6;
        if (Math.random() < 0.35) {
          particles.push({
            x: owl.x,
            y: owl.y + 6,
            vx: (Math.random() - 0.5) * 12,
            vy: 8 + Math.random() * 10,
            size: 2.2,
            color: "rgba(255, 236, 186, 0.7)",
            life: 0.55,
            maxLife: 0.55,
            gravity: 0,
            kind: "dot"
          });
        }
      }
    } else if (owl.state === "returning") {
      const dx = lay.perch.x - owl.x;
      const dy = lay.perch.y - owl.y;
      const dist = Math.hypot(dx, dy);
      const speed = Math.max(250, W * 0.34);
      owl.wingPhase += dt * 13;
      if (Math.abs(dx) > 4) owl.facing = dx > 0 ? 1 : -1;
      if (dist <= speed * dt + 5) {
        owl.x = lay.perch.x;
        owl.y = lay.perch.y;
        owl.state = "perched";
        owl.facing = -1;
      } else {
        owl.x += (dx / dist) * speed * dt;
        owl.y += (dy / dist) * speed * dt;
      }
    } else {
      // Gently stay anchored on perch across resizes
      owl.x += (lay.perch.x - owl.x) * Math.min(1, dt * 8);
      owl.y += (lay.perch.y - owl.y) * Math.min(1, dt * 8);
      owl.wingPhase += dt * 2.2;
    }

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.life -= dt;
      if (pt.life <= 0 || (pt.kind === "rain" && pt.y > lay.groundY + 12)) {
        particles.splice(i, 1);
        continue;
      }
      pt.vy += (pt.gravity || 0) * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
    }

    // Update click rings
    for (let i = rings.length - 1; i >= 0; i--) {
      const rg = rings[i];
      rg.r += dt * 70;
      rg.alpha -= dt * 1.9;
      if (rg.alpha <= 0) rings.splice(i, 1);
    }

    // Update floating labels
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.y += ft.vy * dt;
      ft.alpha -= dt * 0.65;
      if (ft.alpha <= 0) floatingTexts.splice(i, 1);
    }
  }

  // ---------- Render Helpers ----------
  function skyPalette() {
    if (skyMode === "tarde") {
      return {
        bgTop: "#2f1b3d",
        bgMid: "#8c3d59",
        bgBot: "#e9965c",
        glassTint: "rgba(255, 212, 168, 0.10)",
        hillBack: "#486843",
        hillFront: "#355834",
        soilTop: "#493322",
        soilDeep: "#24180f"
      };
    }
    if (skyMode === "noite") {
      return {
        bgTop: "#091326",
        bgMid: "#132944",
        bgBot: "#1f4254",
        glassTint: "rgba(130, 210, 255, 0.08)",
        hillBack: "#1b3d35",
        hillFront: "#153229",
        soilTop: "#2c221b",
        soilDeep: "#140f0c"
      };
    }
    return {
      bgTop: "#4da3dc",
      bgMid: "#94d4f2",
      bgBot: "#e6f6ec",
      glassTint: "rgba(255, 255, 255, 0.13)",
      hillBack: "#6ab360",
      hillFront: "#4e9447",
      soilTop: "#5c4028",
      soilDeep: "#2d1e12"
    };
  }

  function drawDomeAndSky(lay, pal) {
    // Backdrop outside dome (dark botanical greenhouse wall)
    const outGrad = ctx.createLinearGradient(0, 0, 0, H);
    outGrad.addColorStop(0, skyMode === "noite" ? "#070d16" : (skyMode === "tarde" ? "#1d1324" : "#182c22"));
    outGrad.addColorStop(1, "#0d1712");
    ctx.fillStyle = outGrad;
    ctx.fillRect(0, 0, W, H);

    // Clip inside the enclosed glass terrarium dome
    ctx.save();
    ctx.beginPath();
    const left = lay.domePadX;
    const right = W - lay.domePadX;
    const top = lay.domeTopY;
    const archR = Math.min((right - left) * 0.42, H * 0.36);
    ctx.moveTo(left, H);
    ctx.lineTo(left, top + archR);
    ctx.quadraticCurveTo(left, top, left + archR, top);
    ctx.lineTo(right - archR, top);
    ctx.quadraticCurveTo(right, top, right, top + archR);
    ctx.lineTo(right, H);
    ctx.closePath();
    ctx.clip();

    // Sky gradient inside dome
    const skyGrad = ctx.createLinearGradient(0, top, 0, lay.groundY);
    skyGrad.addColorStop(0, pal.bgTop);
    skyGrad.addColorStop(0.58, pal.bgMid);
    skyGrad.addColorStop(1, pal.bgBot);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, lay.groundY + 10);

    // Sun / Moon / Stars
    if (skyMode === "noite") {
      // Twinkling stars
      for (let s = 0; s < 32; s++) {
        const sx = left + ((s * 97) % 100) / 100 * (right - left);
        const sy = top + 18 + ((s * 53) % 100) / 100 * (lay.groundY - top) * 0.55;
        const tw = 0.4 + 0.6 * Math.sin(clock * 2.1 + s);
        ctx.fillStyle = "rgba(235, 245, 255, " + (tw * 0.85).toFixed(2) + ")";
        ctx.beginPath();
        ctx.arc(sx, sy, 1.3 + (s % 2) * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
      // Crescent moon
      const mx = W * 0.76, my = top + H * 0.14;
      const mg = ctx.createRadialGradient(mx, my, 4, mx, my, 44);
      mg.addColorStop(0, "rgba(220, 238, 255, 0.35)");
      mg.addColorStop(1, "rgba(220, 238, 255, 0)");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(mx, my, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f2f6ff";
      ctx.beginPath();
      ctx.arc(mx, my, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal.bgTop;
      ctx.beginPath();
      ctx.arc(mx + 7, my - 3, 15, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const sx = W * (skyMode === "tarde" ? 0.74 : 0.22);
      const sy = top + H * (skyMode === "tarde" ? 0.22 : 0.15);
      const sg = ctx.createRadialGradient(sx, sy, 6, sx, sy, 68);
      sg.addColorStop(0, skyMode === "tarde" ? "rgba(255, 190, 110, 0.9)" : "rgba(255, 248, 196, 0.95)");
      sg.addColorStop(0.45, skyMode === "tarde" ? "rgba(255, 130, 80, 0.35)" : "rgba(255, 235, 150, 0.3)");
      sg.addColorStop(1, "rgba(255, 235, 150, 0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sx, sy, 68, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = skyMode === "tarde" ? "#ffbe73" : "#fff6c2";
      ctx.beginPath();
      ctx.arc(sx, sy, 20, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant lush rolling hills inside dome
    ctx.fillStyle = pal.hillBack;
    ctx.beginPath();
    ctx.moveTo(0, lay.groundY + 10);
    ctx.quadraticCurveTo(W * 0.25, lay.groundY - H * 0.12, W * 0.52, lay.groundY - H * 0.03);
    ctx.quadraticCurveTo(W * 0.78, lay.groundY - H * 0.14, W, lay.groundY - H * 0.01);
    ctx.lineTo(W, lay.groundY + 20);
    ctx.lineTo(0, lay.groundY + 20);
    ctx.closePath();
    ctx.fill();

    // Foreground meadow strip
    ctx.fillStyle = pal.hillFront;
    ctx.beginPath();
    ctx.moveTo(0, lay.groundY + 4);
    ctx.quadraticCurveTo(W * 0.32, lay.groundY - 14, W * 0.68, lay.groundY - 6);
    ctx.quadraticCurveTo(W * 0.86, lay.groundY - 12, W, lay.groundY + 4);
    ctx.lineTo(W, lay.groundY + 34);
    ctx.lineTo(0, lay.groundY + 34);
    ctx.closePath();
    ctx.fill();

    // Underground living soil cross-section
    const soilGrad = ctx.createLinearGradient(0, lay.groundY + 12, 0, H);
    soilGrad.addColorStop(0, pal.soilTop);
    soilGrad.addColorStop(0.55, "#362518");
    soilGrad.addColorStop(1, pal.soilDeep);
    ctx.fillStyle = soilGrad;
    ctx.fillRect(0, lay.groundY + 14, W, H - lay.groundY);

    // Organic soil strata lines
    ctx.strokeStyle = "rgba(255, 224, 175, 0.07)";
    ctx.lineWidth = 1.5;
    for (let st = 0; st < 3; st++) {
      const sy = lay.groundY + 44 + st * 38;
      ctx.beginPath();
      ctx.moveTo(0, sy);
      ctx.bezierCurveTo(W * 0.33, sy + 10, W * 0.66, sy - 10, W, sy + 6);
      ctx.stroke();
    }

    // Underground Mycelium Network (Carbon Cycle visual!)
    drawMyceliumNetwork(lay);

    // Pond (Lagoa)
    drawPond(lay);

    // Compost Hollow
    drawCompost(lay);

    // Plots + Underground Roots & Nitrogen Nodules
    drawPlots(lay);

    // Fallen leaves
    drawLeaves(lay);

    // Texugo's Mossy Burrow & Texugo
    drawTexugo(lay);

    // Cake (🍰) when Equilibrium reached!
    if (state.equilibrium) drawGardenCake(lay);

    // Owl Perch Branch
    drawPerchBranch(lay);

    // Clouds (above ground)
    drawCloud(lay.cloud1, state.cloudMoisture, true);
    drawCloud(lay.cloud2, Math.max(0.2, state.cloudMoisture * 0.8), false);

    // Particles (rain, mist, CO2, humus, nitrates, groundwater, fireflies)
    drawParticles();

    // Owl (Coruja)
    drawOwl();

    // Click rings & floating feedback labels
    drawRingsAndFloats();

    // Texugo speech bubble (always legible on top)
    if (state.speech && state.speechTimer > 0) {
      drawSpeechBubble(lay);
    }

    ctx.restore();

    // Glass dome specular frame arch (drawn crisp over everything)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(left, H);
    ctx.lineTo(left, top + archR);
    ctx.quadraticCurveTo(left, top, left + archR, top);
    ctx.lineTo(right - archR, top);
    ctx.quadraticCurveTo(right, top, right, top + archR);
    ctx.lineTo(right, H);
    ctx.strokeStyle = "rgba(220, 245, 232, 0.28)";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = pal.glassTint;
    ctx.lineWidth = 9;
    ctx.stroke();
    ctx.restore();
  }

  function drawMyceliumNetwork(lay) {
    const glow = 0.22 + state.compostGlow * 0.55 + (state.carbonDone ? 0.2 : 0);
    ctx.save();
    ctx.strokeStyle = "rgba(248, 214, 130, " + Math.min(0.85, glow).toFixed(2) + ")";
    ctx.lineWidth = 1.6;
    for (let i = 0; i < lay.plots.length; i++) {
      const pt = lay.plots[i];
      ctx.beginPath();
      ctx.moveTo(lay.compost.x, lay.compost.y + 18);
      const midX = (lay.compost.x + pt.x) * 0.5;
      const midY = lay.groundY + 52 + (i % 2) * 18 + Math.sin(clock * 1.4 + i) * 3;
      ctx.quadraticCurveTo(midX, midY, pt.x, pt.y + 30);
      ctx.stroke();
      // Tiny glowing fungal nodes along hyphae
      ctx.fillStyle = "rgba(255, 232, 160, " + (0.35 + 0.35 * Math.sin(clock * 2.5 + i)).toFixed(2) + ")";
      ctx.beginPath();
      ctx.arc(midX, midY - 2, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPond(lay) {
    const p = lay.pond;
    ctx.save();
    // Stone/moss rim
    ctx.fillStyle = "#3f5b3a";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 3, p.rx + 7, p.ry + 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Water basin
    const wg = ctx.createRadialGradient(p.x - p.rx * 0.2, p.y - p.ry * 0.3, 6, p.x, p.y, p.rx);
    wg.addColorStop(0, skyMode === "noite" ? "#4eb8d6" : "#89e2ff");
    wg.addColorStop(0.65, skyMode === "noite" ? "#1e6788" : "#3da6d6");
    wg.addColorStop(1, "#184e6e");
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Animated ripples
    ctx.strokeStyle = "rgba(220, 248, 255, 0.38)";
    ctx.lineWidth = 1.2;
    const rr = ((clock * 14) % 18) + 8;
    ctx.beginPath();
    ctx.ellipse(p.x - p.rx * 0.12, p.y, rr * 1.4, rr * 0.45, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Lily pad & tiny blossom
    ctx.fillStyle = "#48a359";
    ctx.beginPath();
    ctx.ellipse(p.x + p.rx * 0.32, p.y + 2, 11, 5.5, -0.2, 0.3, Math.PI * 2 - 0.1);
    ctx.lineTo(p.x + p.rx * 0.32, p.y + 2);
    ctx.fill();
    ctx.fillStyle = "#ffbfd9";
    ctx.beginPath();
    ctx.arc(p.x + p.rx * 0.34, p.y - 1, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Subtle rising mist shimmer cue
    const mistAlpha = 0.22 + 0.16 * Math.sin(clock * 2.2);
    ctx.strokeStyle = "rgba(205, 242, 255, " + mistAlpha.toFixed(2) + ")";
    ctx.lineWidth = 1.5;
    for (let m = -1; m <= 1; m++) {
      const mx = p.x + m * (p.rx * 0.32);
      const my = p.y - p.ry - 6 - ((clock * 12 + m * 7) % 16);
      ctx.beginPath();
      ctx.moveTo(mx, my + 8);
      ctx.quadraticCurveTo(mx + 4, my + 3, mx - 2, my - 4);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCompost(lay) {
    const c = lay.compost;
    ctx.save();
    // Mossy hollow mound
    ctx.fillStyle = "#3f2b1b";
    ctx.beginPath();
    ctx.ellipse(c.x, c.y + 2, c.r * 1.05, c.r * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();
    // Glowing golden mycelium spores inside
    const g = ctx.createRadialGradient(c.x, c.y, 2, c.x, c.y, c.r * 0.9);
    g.addColorStop(0, "rgba(255, 224, 130, " + (0.45 + state.compostGlow * 0.45).toFixed(2) + ")");
    g.addColorStop(1, "rgba(255, 200, 90, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r * 0.9, 0, Math.PI * 2);
    ctx.fill();
    // Tiny decorative compost mushroom caps
    ctx.fillStyle = "#f2c672";
    ctx.beginPath();
    ctx.arc(c.x - 8, c.y - 4, 5, Math.PI, 0);
    ctx.arc(c.x + 7, c.y - 2, 4, Math.PI, 0);
    ctx.fill();
    ctx.restore();
  }

  function drawPlots(lay) {
    for (let i = 0; i < lay.plots.length; i++) {
      const pt = lay.plots[i];
      const p = state.plots[i];
      ctx.save();

      // Fertile soil mound
      ctx.fillStyle = state.soilWater > 0.6 ? "#422c1b" : "#5c3f28";
      ctx.beginPath();
      ctx.ellipse(pt.x, pt.y + 6, pt.r * 0.95, pt.r * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 232, 180, 0.16)";
      ctx.lineWidth = 1;
      ctx.stroke();

      if (!p.type) {
        // Subtle dashed ring showing empty plantable plot
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = "rgba(206, 245, 186, 0.35)";
        ctx.beginPath();
        ctx.ellipse(pt.x, pt.y + 4, pt.r * 0.62, pt.r * 0.22, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        continue;
      }

      // Underground roots
      ctx.strokeStyle = p.type === "clover" ? "rgba(130, 242, 184, 0.65)" : "rgba(196, 162, 118, 0.55)";
      ctx.lineWidth = 1.6;
      const rootLen = 18 + p.growth * 24;
      for (let r = -1; r <= 1; r++) {
        ctx.beginPath();
        ctx.moveTo(pt.x, pt.y + 10);
        ctx.quadraticCurveTo(pt.x + r * 12, pt.y + 12 + rootLen * 0.5, pt.x + r * 18, pt.y + 12 + rootLen);
        ctx.stroke();
      }

      // Nitrogen-fixing glowing nodules on Clover roots!
      if (p.type === "clover") {
        const pulse = 0.55 + 0.45 * Math.sin(clock * 4 + i);
        const nodR = 2.6 + p.noduleCharge * 2.4;
        ctx.fillStyle = "rgba(88, 248, 186, " + (0.45 + p.noduleCharge * 0.55 * pulse).toFixed(2) + ")";
        const pts = [[-11, 24], [0, 32], [12, 26], [-5, 38]];
        pts.forEach(function (off) {
          ctx.beginPath();
          ctx.arc(pt.x + off[0], pt.y + off[1], nodR, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // Above-ground plant
      const scale = 0.45 + p.growth * 0.72;
      const sway = Math.sin(clock * 2 + i * 1.3) * 2.5;

      if (p.type === "clover") {
        ctx.strokeStyle = "#4cc978";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(pt.x, pt.y + 2);
        ctx.quadraticCurveTo(pt.x + sway * 0.5, pt.y - 14 * scale, pt.x + sway, pt.y - 24 * scale);
        ctx.stroke();
        const cx = pt.x + sway, cy = pt.y - 26 * scale;
        ctx.fillStyle = "#5ee08a";
        [[-7, -2], [7, -2], [0, -9]].forEach(function (o) {
          ctx.beginPath();
          ctx.arc(cx + o[0] * scale, cy + o[1] * scale, 6.8 * scale, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (p.type === "berry") {
        // Lush Rain-Berry Bush
        ctx.fillStyle = "#2f7d46";
        ctx.beginPath();
        ctx.arc(pt.x + sway * 0.4, pt.y - 18 * scale, 18 * scale, 0, Math.PI * 2);
        ctx.arc(pt.x - 12 * scale + sway * 0.3, pt.y - 10 * scale, 13 * scale, 0, Math.PI * 2);
        ctx.arc(pt.x + 12 * scale + sway * 0.3, pt.y - 10 * scale, 13 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#4eb366";
        ctx.beginPath();
        ctx.arc(pt.x - 4 + sway * 0.4, pt.y - 22 * scale, 11 * scale, 0, Math.PI * 2);
        ctx.fill();
        if (p.fruitReady) {
          const glow = 0.5 + 0.5 * Math.sin(clock * 4.5 + i);
          const berries = [[-8, -16], [6, -21], [11, -10], [-2, -9]];
          berries.forEach(function (b) {
            ctx.fillStyle = "#9c6eff";
            ctx.beginPath();
            ctx.arc(pt.x + b[0] * scale + sway * 0.4, pt.y + b[1] * scale, 4.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "rgba(235, 220, 255, " + (0.65 + glow * 0.35).toFixed(2) + ")";
            ctx.beginPath();
            ctx.arc(pt.x + b[0] * scale + sway * 0.4 - 1.4, pt.y + b[1] * scale - 1.4, 1.5, 0, Math.PI * 2);
            ctx.fill();
          });
        }
      } else if (p.type === "mushroom") {
        // Golden Mycelium Mushroom
        const mh = 26 * scale;
        ctx.fillStyle = "#f2e7d0";
        ctx.beginPath();
        ctx.roundRect(pt.x - 4.5 * scale, pt.y - mh + 6, 9 * scale, mh - 4, 4);
        ctx.fill();
        ctx.fillStyle = p.fruitReady ? "#f5b841" : "#c7893b";
        ctx.beginPath();
        ctx.ellipse(pt.x + sway * 0.2, pt.y - mh + 6, 16 * scale, 10 * scale, 0, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        // Glowing golden spots
        ctx.fillStyle = p.fruitReady ? "#fff6c2" : "#f2d699";
        [[-6, -2], [1, -5], [7, -1]].forEach(function (sp) {
          ctx.beginPath();
          ctx.arc(pt.x + sp[0] * scale, pt.y - mh + 5 + sp[1] * scale, 2.2 * scale, 0, Math.PI * 2);
          ctx.fill();
        });
        if (p.fruitReady) {
          ctx.strokeStyle = "rgba(255, 232, 130, " + (0.4 + 0.35 * Math.sin(clock * 4 + i)).toFixed(2) + ")";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y - mh + 4, 19 * scale, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      ctx.restore();
    }
  }

  function drawLeaves(lay) {
    for (let i = 0; i < state.leaves.length; i++) {
      const lf = state.leaves[i];
      const lx = lf.nx * W;
      const ly = lay.groundY + (lf.ny - 0.65) * H;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(lf.rot + Math.sin(clock * 1.8 + lf.id) * 0.08);
      ctx.fillStyle = "hsl(" + lf.hue + ", 78%, 54%)";
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(90, 48, 12, 0.65)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-9, 0);
      ctx.lineTo(9, 0);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawCloud(cl, moisture, primary) {
    ctx.save();
    const dark = Math.round(248 - moisture * 92);
    const blue = Math.round(255 - moisture * 30);
    ctx.fillStyle = skyMode === "tarde"
      ? "rgb(" + Math.min(255, dark + 25) + "," + Math.max(150, dark - 25) + "," + Math.max(145, blue - 45) + ")"
      : "rgb(" + dark + "," + Math.min(255, dark + 8) + "," + blue + ")";
    const puffs = [
      [cl.x, cl.y, cl.rx * 0.72, cl.ry * 0.78],
      [cl.x - cl.rx * 0.42, cl.y + 5, cl.rx * 0.48, cl.ry * 0.62],
      [cl.x + cl.rx * 0.44, cl.y + 4, cl.rx * 0.5, cl.ry * 0.64]
    ];
    for (let i = 0; i < puffs.length; i++) {
      ctx.beginPath();
      ctx.ellipse(puffs[i][0], puffs[i][1], puffs[i][2], puffs[i][3], 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Shimmering raindrop cues when ready to rain
    if (primary && moisture >= 0.45) {
      const pulse = 0.5 + 0.5 * Math.sin(clock * 4.2);
      ctx.fillStyle = "rgba(130, 224, 255, " + (0.45 + pulse * 0.5).toFixed(2) + ")";
      [-18, 0, 18].forEach(function (ox, idx) {
        const dy = ((clock * 20 + idx * 7) % 14);
        ctx.beginPath();
        ctx.arc(cl.x + ox, cl.y + cl.ry * 0.75 + dy, 2.6, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.restore();
  }

  function drawTexugo(lay) {
    const t = lay.texugo;
    const bounce = texugoHappyTimer > 0 ? Math.abs(Math.sin(clock * 12)) * 7 : Math.sin(clock * 2) * 1.4;
    ctx.save();
    // Cozy mossy burrow arch behind Texugo
    ctx.fillStyle = "#2b4228";
    ctx.beginPath();
    ctx.arc(t.x + 8, t.y + 8, t.r * 1.15, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = "#171411";
    ctx.beginPath();
    ctx.arc(t.x + 6, t.y + 8, t.r * 0.82, Math.PI, 0);
    ctx.fill();

    // Texugo body
    ctx.translate(t.x, t.y - bounce);
    ctx.fillStyle = "#5b5854";
    ctx.beginPath();
    ctx.ellipse(6, 2, 24, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    // Paws
    ctx.fillStyle = "#29292c";
    ctx.beginPath();
    ctx.ellipse(-6, 13, 6, 3.6, 0, 0, Math.PI * 2);
    ctx.ellipse(12, 13, 6, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ears
    ctx.fillStyle = "#262629";
    ctx.beginPath();
    ctx.arc(-18, -14, 5, 0, Math.PI * 2);
    ctx.arc(-4, -15, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fbf7ee";
    ctx.beginPath();
    ctx.arc(-18, -14, 2.2, 0, Math.PI * 2);
    ctx.arc(-4, -15, 2, 0, Math.PI * 2);
    ctx.fill();

    // White badger head
    ctx.fillStyle = "#fbf8f1";
    ctx.beginPath();
    ctx.ellipse(-12, -4, 16, 12.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Iconic black badger stripes
    ctx.fillStyle = "#222326";
    ctx.beginPath();
    ctx.ellipse(-18, -5, 3.5, 8.5, 0.25, 0, Math.PI * 2);
    ctx.ellipse(-7, -5, 3.5, 8.5, -0.25, 0, Math.PI * 2);
    ctx.fill();

    // Friendly eyes (blink occasionally)
    const blinking = (clock % 4.6) > 4.46;
    if (blinking) {
      ctx.strokeStyle = "#111";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-20, -6); ctx.lineTo(-16, -6);
      ctx.moveTo(-9, -6); ctx.lineTo(-5, -6);
      ctx.stroke();
    } else {
      ctx.fillStyle = "#111";
      ctx.beginPath();
      ctx.arc(-18, -6, 2.1, 0, Math.PI * 2);
      ctx.arc(-7, -6, 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(-18.6, -6.7, 0.7, 0, Math.PI * 2);
      ctx.arc(-7.6, -6.7, 0.7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Nose & smile
    ctx.fillStyle = "#1e1e20";
    ctx.beginPath();
    ctx.ellipse(-13.5, 1.5, 3.6, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#333";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(-13.5, 4.2, 3.2, 0.15, Math.PI - 0.15);
    ctx.stroke();
    ctx.restore();
  }

  function drawGardenCake(lay) {
    const ck = lay.cake;
    ctx.save();
    // Mossy stump table
    ctx.fillStyle = "#5c3d24";
    ctx.beginPath();
    ctx.roundRect(ck.x - 16, ck.y - 2, 32, 16, 4);
    ctx.fill();
    // Golden aura
    const ag = ctx.createRadialGradient(ck.x, ck.y - 14, 4, ck.x, ck.y - 14, 34);
    ag.addColorStop(0, "rgba(255, 224, 128, 0.55)");
    ag.addColorStop(1, "rgba(255, 224, 128, 0)");
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.arc(ck.x, ck.y - 14, 34, 0, Math.PI * 2);
    ctx.fill();
    // Cake layers
    ctx.fillStyle = "#f4d299";
    ctx.beginPath();
    ctx.roundRect(ck.x - 13, ck.y - 16, 26, 15, 4);
    ctx.fill();
    ctx.fillStyle = "#fff8eb";
    ctx.beginPath();
    ctx.roundRect(ck.x - 14, ck.y - 18, 28, 6, 3);
    ctx.fill();
    // Berry & candle glow on top
    ctx.fillStyle = "#b55ef8";
    ctx.beginPath();
    ctx.arc(ck.x, ck.y - 20, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawPerchBranch(lay) {
    ctx.save();
    ctx.strokeStyle = "#6e4b30";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(W - lay.domePadX + 4, lay.perch.y - 18);
    ctx.quadraticCurveTo(lay.perch.x + 20, lay.perch.y + 8, lay.perch.x - 28, lay.perch.y + 10);
    ctx.stroke();
    // Small twig leaves
    ctx.fillStyle = "#52a85a";
    ctx.beginPath();
    ctx.ellipse(lay.perch.x - 26, lay.perch.y + 4, 8, 4, -0.5, 0, Math.PI * 2);
    ctx.ellipse(lay.perch.x + 26, lay.perch.y - 6, 8, 4, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawOwl() {
    ctx.save();
    ctx.translate(owl.x, owl.y);
    const flying = owl.state === "flying" || owl.state === "returning";
    const bank = flying ? owl.facing * 0.16 : 0;
    ctx.rotate(bank);
    ctx.scale(owl.facing, 1);

    const flap = flying ? Math.sin(owl.wingPhase) * 18 : Math.sin(owl.wingPhase) * 1.2;

    // Back wing
    ctx.fillStyle = "#76502e";
    ctx.beginPath();
    ctx.ellipse(-8, -2 - flap * 0.4, flying ? 18 : 7, flying ? 8 : 11, -0.35 - flap * 0.03, 0, Math.PI * 2);
    ctx.fill();

    // Rounded feathered body
    ctx.fillStyle = "#9b6f45";
    ctx.beginPath();
    ctx.ellipse(0, 0, 12.5, 14.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cream belly
    ctx.fillStyle = "#f2e4cc";
    ctx.beginPath();
    ctx.ellipse(2, 3, 7.5, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Front wing
    ctx.fillStyle = "#7e5633";
    ctx.beginPath();
    ctx.ellipse(-4, 1 + flap * 0.45, flying ? 19 : 7.5, flying ? 8.5 : 11.5, 0.35 + flap * 0.035, 0, Math.PI * 2);
    ctx.fill();

    // Ear tufts
    ctx.fillStyle = "#76502e";
    ctx.beginPath();
    ctx.moveTo(-6, -11); ctx.lineTo(-9, -18); ctx.lineTo(-2, -13);
    ctx.moveTo(5, -11); ctx.lineTo(9, -18); ctx.lineTo(2, -13);
    ctx.fill();

    // Facial disc & amber eyes
    ctx.fillStyle = "#faf2e4";
    ctx.beginPath();
    ctx.arc(-2, -7, 5.2, 0, Math.PI * 2);
    ctx.arc(5.5, -7, 5.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#e8a229";
    ctx.beginPath();
    ctx.arc(-2, -7, 3.1, 0, Math.PI * 2);
    ctx.arc(5.5, -7, 3.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#181512";
    ctx.beginPath();
    ctx.arc(-1.6, -7, 1.6, 0, Math.PI * 2);
    ctx.arc(5.9, -7, 1.6, 0, Math.PI * 2);
    ctx.fill();

    // Beak
    ctx.fillStyle = "#f2b84b";
    ctx.beginPath();
    ctx.moveTo(1.8, -5.5); ctx.lineTo(4.2, -3.2); ctx.lineTo(1.6, -1.5);
    ctx.closePath();
    ctx.fill();

    // Carried cargo in talons
    if (owl.carry) {
      if (owl.carry === "mist") {
        ctx.fillStyle = "rgba(148, 228, 255, 0.88)";
        ctx.beginPath();
        ctx.arc(2, 16, 6.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (owl.carry === "leaf") {
        ctx.fillStyle = "#e89235";
        ctx.beginPath();
        ctx.ellipse(2, 16, 8, 4.2, 0.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (owl.carry === "berry") {
        ctx.fillStyle = "#9c6eff";
        ctx.beginPath();
        ctx.arc(0, 16, 4.5, 0, Math.PI * 2);
        ctx.arc(5, 17, 4.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (owl.carry === "mushroom") {
        ctx.fillStyle = "#f5b841";
        ctx.beginPath();
        ctx.arc(2, 16, 6, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = "#f2e7d0";
        ctx.fillRect(0, 16, 4, 4);
      }
    }

    ctx.restore();
  }

  function drawParticles() {
    for (let i = 0; i < particles.length; i++) {
      const pt = particles[i];
      const a = Math.max(0, Math.min(1, pt.life / pt.maxLife));
      ctx.save();
      ctx.globalAlpha = a;
      if (pt.kind === "rain") {
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(pt.x, pt.y);
        ctx.lineTo(pt.x - 3, pt.y + 12);
        ctx.stroke();
      } else {
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawRingsAndFloats() {
    for (let i = 0; i < rings.length; i++) {
      const rg = rings[i];
      ctx.save();
      ctx.globalAlpha = Math.max(0, rg.alpha);
      ctx.strokeStyle = rg.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    ctx.font = "600 13px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    for (let i = 0; i < floatingTexts.length; i++) {
      const ft = floatingTexts[i];
      ctx.globalAlpha = Math.max(0, ft.alpha);
      ctx.fillStyle = "rgba(12, 20, 16, 0.72)";
      ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.restore();
  }

  function drawSpeechBubble(lay) {
    const t = lay.texugo;
    const maxW = Math.min(265, W * 0.62);
    ctx.save();
    ctx.font = "600 12.5px system-ui, -apple-system, sans-serif";
    // Word wrap
    const words = state.speech.split(" ");
    const lines = [];
    let cur = "";
    for (let i = 0; i < words.length; i++) {
      const test = cur ? cur + " " + words[i] : words[i];
      if (ctx.measureText(test).width > maxW - 22 && cur) {
        lines.push(cur);
        cur = words[i];
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);

    const lh = 17;
    const bw = maxW;
    const bh = lines.length * lh + 16;
    const bx = Math.max(lay.domePadX + 12, Math.min(W - lay.domePadX - bw - 12, t.x - bw * 0.78));
    const by = Math.max(lay.narrow ? 106 : 92, t.y - t.r - bh - (lay.narrow ? 54 : 38));

    ctx.fillStyle = "rgba(18, 28, 22, 0.88)";
    ctx.strokeStyle = "rgba(248, 214, 130, 0.55)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 14);
    ctx.fill();
    ctx.stroke();

    // Tail toward Texugo
    ctx.beginPath();
    ctx.moveTo(Math.min(bx + bw - 18, t.x - 10), by + bh);
    ctx.lineTo(Math.min(bx + bw - 8, t.x - 2), by + bh + 9);
    ctx.lineTo(Math.min(bx + bw - 26, t.x - 18), by + bh);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#fdf6e4";
    ctx.textAlign = "left";
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], bx + 11, by + 20 + i * lh);
    }
    ctx.restore();
  }

  // ---------- Main Loop ----------
  let lastTs = performance.now();
  function frame(ts) {
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    step(dt);
    const lay = getLayout();
    const pal = skyPalette();
    ctx.save();
    ctx.scale(DPR, DPR);
    drawDomeAndSky(lay, pal);
    ctx.restore();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // Clean inspection hook for automated verification
  window.JardimBolo = {
    getState: function () { return state; },
    getLayout: getLayout,
    getOwl: function () { return { x: owl.x, y: owl.y, state: owl.state, queueLen: owl.queue.length, carry: owl.carry }; }
  };
})();
