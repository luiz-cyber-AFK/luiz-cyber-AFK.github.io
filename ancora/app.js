(() => {
"use strict";
const $ = (s, r=document) => r.querySelector(s), $$ = (s, r=document) => [...r.querySelectorAll(s)];

/* sections */
const chapters = [
  {id:"inicio", n:"", t:"Abertura", s:"fechar sem selar"},
  {id:"s1", n:"I", t:"O caderno que não se fecha", s:"rastros guardados, página seguinte em branco"},
  {id:"s2", n:"II", t:"A promessa escrita antes do fim", s:"guardada para o depois"},
  {id:"s3", n:"III", t:"O tronco e os galhos", s:"retorno quando o galho estagna"},
  {id:"s4", n:"IV", t:"A origem que não se deixa apontar", s:"ondas sem centro apontável"},
  {id:"s5", n:"V", t:"O que sobrevive à troca de forma", s:"a capacidade conservada"},
  {id:"s6", n:"VI", t:"A voz de fora não segura o leme", s:"sugestão em quarentena"},
  {id:"s7", n:"VII", t:"O círculo que não se sela", s:"retorno, não lacre"},
  {id:"s8", n:"·", t:"Referência de fechamento", s:"sete cuidados"},
];
const toc = $("#toc"), rail = $("#rail");
chapters.forEach(c => {
  const li = document.createElement("li");
  li.innerHTML = '<a href="#'+c.id+'"><b>'+(c.n||"·")+'</b><span style="grid-column:2;font-family:var(--serif);font-size:1.15rem;color:inherit">'+c.t+'</span><small>'+c.s+'</small></a>';
  toc.appendChild(li);
  const a = document.createElement("a");
  a.href = "#"+c.id; a.dataset.id = c.id; a.setAttribute("aria-label", c.t);
  a.innerHTML = "<span>"+(c.n?c.n+" · ":"")+c.t+"</span>";
  rail.appendChild(a);
});

/* drawer */
const drawer = $("#drawer"), scrim = $("#scrim"), menu = $("#menu");
function openDrawer(){ drawer.classList.add("open"); scrim.classList.add("open"); menu.setAttribute("aria-expanded","true"); }
function closeDrawer(){ drawer.classList.remove("open"); scrim.classList.remove("open"); menu.setAttribute("aria-expanded","false"); }
menu.addEventListener("click", () => drawer.classList.contains("open") ? closeDrawer() : openDrawer());
$("#closeDrawer").addEventListener("click", closeDrawer);
scrim.addEventListener("click", closeDrawer);
toc.addEventListener("click", e => { if (e.target.closest("a")) closeDrawer(); });

/* warm light */
const warmBtn = $("#warm");
const luzParam = new URLSearchParams(location.search).get("luz");
if (luzParam === "1" || luzParam === "0") {
  try { localStorage.setItem("agua-luz-v2", luzParam); localStorage.setItem("jardim-luz", luzParam); } catch {}
}
const setWarm = on => {
  document.body.classList.toggle("warm", on);
  warmBtn.setAttribute("aria-pressed", String(on));
  warmBtn.textContent = on ? "Luz noturna" : "Luz quente";
  try{localStorage.setItem("agua-luz-v2", on ? "1" : "0"); localStorage.setItem("jardim-luz", on ? "1" : "0")}catch{}
};
setWarm((localStorage.getItem("agua-luz-v2") ?? localStorage.getItem("jardim-luz")) === "1");
warmBtn.addEventListener("click", () => setWarm(!document.body.classList.contains("warm")));

/* scroll reveal */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), {threshold: .12, rootMargin: "0px 0px -6% 0px"});
$$(".reveal").forEach(el => io.observe(el));

/* progress + active section */
const bar = $("#bar"), prog = $("#progress"), now = $("#now");
const chEls = $$("[data-ch]");
const railLinks = $$("#rail a");
function onScroll() {
  const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
  prog.style.transform = "scaleX("+(max>0?Math.min(1,y/max):0)+")";
  bar.classList.toggle("solid", y > 40);
  let cur = chEls[0], curId = "inicio";
  for (const el of chEls) { if (el.getBoundingClientRect().top <= innerHeight * .45) cur = el; }
  if (cur) now.textContent = cur.dataset.ch;
  for (const c of chapters) { const el = document.getElementById(c.id); if (el && el.getBoundingClientRect().top <= innerHeight * .5) curId = c.id; }
  railLinks.forEach(a => a.classList.toggle("on", a.dataset.id === curId));
}
addEventListener("scroll", onScroll, {passive:true}); onScroll();

/* ambient dust canvas */
const cvs = $("#dust"), ctx = cvs.getContext("2d");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
let W, H, pts = [];
function init() {
  W = cvs.width = innerWidth; H = cvs.height = innerHeight;
  const n = Math.min(46, Math.max(18, Math.floor(W*H/36000)));
  pts = Array.from({length:n}, () => ({
    x: Math.random()*W, y: Math.random()*H,
    r: .6 + Math.random()*1.4,
    vx: (Math.random()-.5)*.14, vy: -.06 - Math.random()*.18,
    a: .15 + Math.random()*.35,
    hue: Math.random() < .42 ? "125,211,200" : "226,181,111"
  }));
}
function draw() {
  ctx.clearRect(0,0,W,H);
  for (const p of pts) {
    p.x += p.vx; p.y += p.vy;
    if (p.y < -10) { p.y = H+10; p.x = Math.random()*W; }
    if (p.x < -10) p.x = W+10; if (p.x > W+10) p.x = -10;
    ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
    ctx.fillStyle = "rgba("+p.hue+","+p.a+")"; ctx.fill();
  }
  if (!reduce && !document.documentElement.classList.contains("txg-still")) requestAnimationFrame(draw);
}
  window.addEventListener("jardim:motion", e => { if (!e.detail.still && !reduce) requestAnimationFrame(draw); });
init(); draw();
addEventListener("resize", () => { init(); if (reduce) draw(); });

/* language switch: keep section + reading light */
(() => {
  const link = document.querySelector(".lang a[data-lang-to]");
  if (!link) return;
  const target = link.dataset.langTo;
  const ids = ["inicio","s1","s2","s3","s4","s5"];
  const srcKey = target === "en" ? "agua-luz-v2" : "water-light-en-v1";
  const dstKey = target === "en" ? "water-light-en-v1" : "agua-luz-v2";
  function currentSection(){
    let cur = "inicio";
    for (const id of ids) { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top <= Math.max(120, innerHeight * 0.3)) cur = id; }
    const h = location.hash.slice(1);
    if (h && !ids.includes(h) && document.getElementById(h)) cur = h;
    return cur;
  }
  function build(){
    const warm = document.body.classList.contains("warm") ? "1" : "0";
    return link.getAttribute("href").split("#")[0].split("?")[0] + "?luz=" + warm + "#" + currentSection();
  }
  const refresh = () => link.setAttribute("href", build());
  link.addEventListener("pointerdown", refresh);
  link.addEventListener("focus", refresh);
  link.addEventListener("click", e => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) { refresh(); return; }
    e.preventDefault();
    const warm = document.body.classList.contains("warm") ? "1" : "0";
    try { localStorage.setItem(srcKey, warm); localStorage.setItem(dstKey, warm); localStorage.setItem("jardim-luz", warm); } catch {}
    location.href = build();
  });
  refresh();
})();

/* soundtrack: alchemical ambient loop */
(() => {
  const audio = document.getElementById("bgm");
  const btn = document.getElementById("sound");
  if (!audio || !btn) return;
  const cue = document.getElementById("soundCue");
  const vol = document.getElementById("soundVol");
  const FADE = 900;
  const store = {
    get(k){ try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v){ try { localStorage.setItem(k, v); } catch {} }
  };
  let level = parseFloat(store.get("jardim-som-volume"));
  if (!(level >= 0 && level <= 1)) level = 0.34;
  let want = store.get("jardim-som-playing") === "1";
  let fadeTimer = null, saveTimer = null;
  audio.loop = true;
  audio.volume = 0;
  if (vol) vol.value = String(level);

  const savedT = parseFloat(store.get("casulo-som-time"));
  function restoreTime(){
    if (savedT > 0 && isFinite(audio.duration) && savedT < audio.duration) { try { audio.currentTime = savedT; } catch {} }
  }
  if (savedT > 0) {
    if (audio.readyState >= 1) restoreTime();
    else audio.addEventListener("loadedmetadata", restoreTime, { once: true });
  }
  function ui(playing){
    btn.classList.toggle("playing", playing);
    btn.setAttribute("aria-pressed", String(playing));
    const lbl = playing ? btn.dataset.on : btn.dataset.off;
    btn.setAttribute("aria-label", lbl); btn.title = lbl;
    if (cue) {
      cue.classList.toggle("playing", playing);
      cue.setAttribute("aria-pressed", String(playing));
      const t = cue.querySelector(".cue-off");
      if (t) t.textContent = playing ? "Trilha alquímica ativa" : "Ativar trilha alquímica";
    }
  }
  function fadeTo(target, done){
    clearInterval(fadeTimer);
    const from = audio.volume, t0 = performance.now();
    fadeTimer = setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / FADE);
      const e = 0.5 - 0.5 * Math.cos(Math.PI * k);
      audio.volume = Math.max(0, Math.min(1, from + (target - from) * e));
      if (k >= 1) { clearInterval(fadeTimer); fadeTimer = null; if (done) done(); }
    }, 30);
  }
  function saveTime(){ if (!audio.paused) store.set("casulo-som-time", String(audio.currentTime)); }
  function play(){
    want = true; store.set("jardim-som-playing", "1");
    const p = audio.play();
    const ok = () => { ui(true); fadeTo(level); clearInterval(saveTimer); saveTimer = setInterval(saveTime, 1000); };
    const no = () => { ui(false); document.body.classList.add("sound-resume"); if (cue) cue.classList.add("resume"); };
    if (p && p.then) p.then(ok).catch(no); else ok();
  }
  function pause(remember){
    if (remember) { want = false; store.set("jardim-som-playing", "0"); }
    store.set("casulo-som-time", String(audio.currentTime));
    clearInterval(saveTimer);
    ui(false);
    fadeTo(0, () => audio.pause());
  }
  btn.addEventListener("click", () => { if (audio.paused) { document.body.classList.remove("sound-resume"); play(); } else pause(true); });
  if (cue) cue.addEventListener("click", () => { if (audio.paused) { cue.classList.remove("resume"); play(); } else pause(true); });
  if (vol) vol.addEventListener("input", () => {
    level = parseFloat(vol.value); store.set("jardim-som-volume", String(level));
    if (!audio.paused && !fadeTimer) audio.volume = level;
  });
  addEventListener("pagehide", () => { store.set("casulo-som-time", String(audio.currentTime)); });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") store.set("casulo-som-time", String(audio.currentTime)); });

  ui(false);
  if (want) play();
})();

/* ecossistema de fundo: micélio noturno respirando, pulsos de onda sem centro fixo, esporos quentes perto do fim */
(() => {
  const eco = document.getElementById("eco");
  const main = document.querySelector("main");
  if (!eco || !main) return;
  const ctx = eco.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W = 0, H = 0, dpr = 1;
  let filaments = [], nodes = [], pulses = [], spores = [];
  let seed = 20261228;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

  /* rede de micélio: filamentos finos que se ramificam a partir de pontos espalhados, sem centro único */
  function grow(x, y, ang, len, depth, out, tint) {
    const steps = Math.max(3, Math.round(len / 9));
    const pts = [[x, y]];
    let cx = x, cy = y, a = ang;
    for (let i = 0; i < steps; i++) {
      a += (rnd() - 0.5) * 0.55;
      cx += Math.cos(a) * (len / steps);
      cy += Math.sin(a) * (len / steps);
      pts.push([cx, cy]);
      if (depth > 0 && rnd() < 0.16) {
        const side = rnd() < 0.5 ? -1 : 1;
        grow(cx, cy, a + side * (0.45 + rnd() * 0.6), len * (0.45 + rnd() * 0.25), depth - 1, out, tint);
      }
    }
    out.push({pts, depth, tint, ph: rnd() * Math.PI * 2, sp: 0.25 + rnd() * 0.35});
    if (depth > 0 && rnd() < 0.7) {
      const side = rnd() < 0.5 ? -1 : 1;
      grow(cx, cy, a + side * (0.4 + rnd() * 0.7), len * (0.5 + rnd() * 0.3), depth - 1, out, tint);
    }
  }
  function build() {
    seed = 20261228;
    filaments = []; nodes = [];
    const mobile = W < 700;
    const count = Math.max(6, Math.round(H / (mobile ? 520 : 420)));
    for (let i = 0; i < count; i++) {
      const x = (0.08 + rnd() * 0.84) * W;
      const y = ((i + 0.5) / count) * H + (rnd() - 0.5) * H / count;
      const arms = 3 + Math.floor(rnd() * 3);
      const tint = rnd() < 0.55 ? "125,211,200" : "150,190,235";
      for (let k = 0; k < arms; k++) {
        grow(x, y, (k / arms) * Math.PI * 2 + rnd() * 0.8, (mobile ? 70 : 120) + rnd() * (mobile ? 60 : 110), 3, filaments, tint);
      }
      nodes.push({x, y, ph: rnd() * Math.PI * 2, tint});
    }
    /* pulsos: cada um nasce num ponto que deriva devagar, e o ponto muda a cada ciclo */
    const pn = Math.max(4, Math.round(H / 900));
    pulses = Array.from({length: pn}, (_, i) => ({
      bx: (0.15 + rnd() * 0.7) * W, by: ((i + 0.5) / pn) * H,
      dx: 40 + rnd() * 90, dy: 60 + rnd() * 140,
      ph: rnd() * Math.PI * 2, period: 9 + rnd() * 6,
      t: rnd() * 10, maxR: (mobile ? 150 : 260) + rnd() * 120,
      tint: rnd() < 0.5 ? "140,220,215" : "170,200,255",
      inward: rnd() < 0.5
    }));
    const sn = mobile ? 26 : 46;
    spores = Array.from({length: sn}, () => ({
      u: rnd(), v: rnd(), r: 0.7 + rnd() * 1.6,
      sp: 8 + rnd() * 16, sw: 6 + rnd() * 14, ph: rnd() * Math.PI * 2, a: 0.25 + rnd() * 0.45
    }));
  }
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = main.clientWidth; H = main.scrollHeight;
    eco.width = Math.round(W * dpr); eco.height = Math.round(H * dpr);
    eco.style.width = W + "px"; eco.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    build();
  }

  function draw(now) {
    const t = now / 1000;
    const top = scrollY - main.offsetTop, bot = top + innerHeight;
    ctx.clearRect(0, 0, W, H);
    const y0 = top - 80, y1 = bot + 80;

    /* micélio */
    ctx.lineCap = "round";
    for (const f of filaments) {
      let mn = Infinity, mx = -Infinity;
      for (const q of f.pts) { if (q[1] < mn) mn = q[1]; if (q[1] > mx) mx = q[1]; }
      if (mx < y0 || mn > y1) continue;
      const breath = 0.5 + 0.5 * Math.sin(t * f.sp + f.ph);
      const a = (0.05 + 0.09 * breath) * (0.7 + 0.1 * f.depth);
      ctx.beginPath();
      ctx.moveTo(f.pts[0][0], f.pts[0][1]);
      for (let i = 1; i < f.pts.length; i++) ctx.lineTo(f.pts[i][0], f.pts[i][1]);
      ctx.strokeStyle = "rgba(" + f.tint + "," + a.toFixed(3) + ")";
      ctx.lineWidth = 0.45 + f.depth * 0.22;
      ctx.stroke();
    }
    for (const n of nodes) {
      if (n.y < y0 || n.y > y1) continue;
      const b = 0.5 + 0.5 * Math.sin(t * 0.4 + n.ph);
      const R = 10 + 6 * b;
      const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, R);
      g.addColorStop(0, "rgba(" + n.tint + "," + (0.16 + 0.12 * b).toFixed(3) + ")");
      g.addColorStop(1, "rgba(" + n.tint + ",0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(n.x, n.y, R, 0, Math.PI * 2); ctx.fill();
    }

    /* pulsos de onda: saem e voltam, e o ponto de partida deriva, sem centro fixo */
    for (const p of pulses) {
      const cx = p.bx + Math.sin(t * 0.07 + p.ph) * p.dx;
      const cy = p.by + Math.cos(t * 0.05 + p.ph * 1.3) * p.dy;
      if (cy + p.maxR < y0 || cy - p.maxR > y1) continue;
      const rings = 3;
      for (let k = 0; k < rings; k++) {
        const u = ((t / p.period) + k / rings + p.ph) % 1;
        /* metade dos pulsos expande e recolhe; os outros expandem e recomeçam */
        const e = p.inward ? 1 - Math.abs(2 * u - 1) : u;
        const r = 6 + e * p.maxR;
        const fade = Math.sin(Math.PI * u);
        const a = 0.16 * fade * (1 - 0.5 * e);
        if (a <= 0.003) continue;
        ctx.beginPath();
        ctx.ellipse(cx, cy, r, r * 0.62, 0, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(" + p.tint + "," + a.toFixed(3) + ")";
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
    }

    /* esporos quentes subindo, mais presentes perto do fim da página */
    const endStart = H * 0.62;
    const band = H - endStart;
    for (const s of spores) {
      const y = endStart + ((s.v * band - t * s.sp) % band + band) % band;
      const x = s.u * W + Math.sin(t * 0.6 + s.ph) * s.sw;
      if (y < y0 || y > y1) continue;
      const near = Math.min(1, Math.max(0, (y - endStart) / (band * 0.25)));
      const a = s.a * near * (0.6 + 0.4 * Math.sin(t * 1.7 + s.ph));
      if (a <= 0.01) continue;
      const R = s.r * 4;
      const g = ctx.createRadialGradient(x, y, 0, x, y, R);
      g.addColorStop(0, "rgba(255,214,150," + a.toFixed(3) + ")");
      g.addColorStop(0.35, "rgba(240,150,70," + (a * 0.45).toFixed(3) + ")");
      g.addColorStop(1, "rgba(220,120,40,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.fill();
    }
  }

  let raf = 0, last = 0, running = true;
  function loop(now) {
    raf = 0;
    if (!running || document.documentElement.classList.contains("txg-still")) return;
    if (now - last > 33) { last = now; draw(now); }
    raf = requestAnimationFrame(loop);
  }
  window.addEventListener("jardim:motion", e => { if (!e.detail.still && running && !reduce && !raf) raf = requestAnimationFrame(loop); });
  size();
  draw(performance.now());
  if (!reduce) raf = requestAnimationFrame(loop);
  let rt = 0;
  const resize = () => { clearTimeout(rt); rt = setTimeout(() => { size(); draw(performance.now()); }, 120); };
  addEventListener("resize", resize);
  if (window.ResizeObserver) new ResizeObserver(resize).observe(main);
  document.addEventListener("visibilitychange", () => {
    running = document.visibilityState !== "hidden";
    if (running && !reduce && !raf) raf = requestAnimationFrame(loop);
  });
  /* imagens carregadas mudam a altura da página */
  addEventListener("load", resize);
  window.__ancora = { filaments: () => filaments.length, pulses: () => pulses.length, spores: () => spores.length, size: () => [W, H] };
})();

/* brasas distantes sobre a árvore do fim */
(() => {
  const fig = document.getElementById("arvoreLonge"), cv = document.getElementById("brasas");
  if (!fig || !cv) return;
  const img = fig.querySelector("img");
  const c = cv.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w = 0, h = 0, dpr = 1, parts = [];
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = img.clientWidth; h = img.clientHeight;
    if (!w || !h) return;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    cv.style.width = w + "px"; cv.style.height = h + "px";
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    parts = Array.from({length: 22}, () => spawn({}));
  }
  function spawn(p) {
    p.u = 0.5 + (Math.random() - 0.5) * 0.2;
    p.v = 0.2 + Math.random() * 0.32;
    p.sp = 0.025 + Math.random() * 0.04;
    p.sw = 0.006 + Math.random() * 0.012;
    p.ph = Math.random() * Math.PI * 2;
    p.life = 2.5 + Math.random() * 3;
    p.age = Math.random() * p.life;
    return p;
  }
  let last = performance.now(), raf = 0, visible = true;
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (w && h) {
      c.clearRect(0, 0, w, h);
      const t = now / 1000;
      for (const p of parts) {
        p.age += dt;
        if (p.age > p.life) { spawn(p); p.age = 0; }
        const k = p.age / p.life;
        const x = (p.u + Math.sin(p.age * 1.6 + p.ph) * p.sw) * w;
        const y = (p.v - p.sp * p.age) * h;
        const a = Math.sin(Math.PI * k) * 0.55 * (0.7 + 0.3 * Math.sin(t * 6 + p.ph));
        const R = Math.max(1.2, w * 0.0032);
        const g = c.createRadialGradient(x, y, 0, x, y, R * 3);
        g.addColorStop(0, "rgba(255,220,160," + a.toFixed(3) + ")");
        g.addColorStop(0.4, "rgba(255,140,50," + (a * 0.5).toFixed(3) + ")");
        g.addColorStop(1, "rgba(255,90,20,0)");
        c.fillStyle = g; c.beginPath(); c.arc(x, y, R * 3, 0, Math.PI * 2); c.fill();
      }
    }
    if (!reduce && visible && !document.documentElement.classList.contains("txg-still")) raf = requestAnimationFrame(frame);
  }
  size();
  if (img && !img.complete) img.addEventListener("load", size);
  addEventListener("resize", size);
  if ("IntersectionObserver" in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !raf && !reduce) { last = performance.now(); raf = requestAnimationFrame(frame); } }).observe(fig);
  window.addEventListener("jardim:motion", e => { if (!e.detail.still && visible && !reduce && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } });
  if (!reduce && !document.documentElement.classList.contains("txg-still")) raf = requestAnimationFrame(frame);
})();

})();
