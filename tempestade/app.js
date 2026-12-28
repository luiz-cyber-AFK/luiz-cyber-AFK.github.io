(() => {
"use strict";
const $ = (s, r=document) => r.querySelector(s), $$ = (s, r=document) => [...r.querySelectorAll(s)];

/* sections */
const chapters = [
  {id:"inicio", n:"", t:"Abertura", s:"depois da tempestade"},
  {id:"s1", n:"I", t:"Leme e deriva", s:"sustentação contínua do rumo"},
  {id:"s2", n:"II", t:"Selo e prova", s:"etiqueta não é validação"},
  {id:"s3", n:"III", t:"Âncora sem represa", s:"sintaxe é transcrição"},
  {id:"s4", n:"IV", t:"Anel de micélio", s:"centro preservado, borda ativa"},
  {id:"s5", n:"V", t:"Referência operacional", s:"cinco invariantes para NOX"},
  {id:"s6", n:"VI", t:"A árvore", s:"o ponto onde o raio termina"},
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

/* relâmpagos: clique em qualquer ponto da página; só a árvore permanece acesa */
(() => {
  const bolt = $("#raio"), flash = $("#clarao"), tree = $("#arvore"), fire = $("#fogo");
  if (!bolt || !tree || !fire) return;
  const bc = bolt.getContext("2d"), fc = fire.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W = 0, H = 0, dpr = 1;
  function sizeBolt(){
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    bolt.width = Math.round(W*dpr); bolt.height = Math.round(H*dpr);
    bc.setTransform(dpr,0,0,dpr,0,0);
  }
  sizeBolt(); addEventListener("resize", sizeBolt);

  /* geometria do raio: deslocamento de ponto médio com ramificações */
  function jag(x0,y0,x1,y1,disp,depth,out){
    if (depth === 0) { out.push([x1,y1]); return; }
    const mx = (x0+x1)/2 + (Math.random()-0.5)*disp;
    const my = (y0+y1)/2 + (Math.random()-0.5)*disp*0.35;
    jag(x0,y0,mx,my,disp*0.55,depth-1,out);
    jag(mx,my,x1,y1,disp*0.55,depth-1,out);
  }
  function makeBolt(tx, ty){
    const sx = tx + (Math.random()-0.5)*Math.min(W*0.35, 260);
    const main = [[sx, -10]];
    jag(sx, -10, tx, ty, Math.max(60, ty*0.28), 6, main);
    const forks = [];
    const n = 3 + Math.floor(Math.random()*3);
    for (let k=0;k<n;k++){
      const idx = Math.floor(main.length*(0.25 + Math.random()*0.55));
      const [fx, fy] = main[idx];
      const len = (ty - fy) * (0.25 + Math.random()*0.35);
      const dir = (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random()*0.6);
      const ex = fx + dir*len, ey = fy + len;
      const f = [[fx, fy]];
      jag(fx, fy, ex, ey, len*0.5, 4, f);
      forks.push(f);
      if (Math.random() < 0.5 && f.length > 4) {
        const j = Math.floor(f.length*0.5), [gx, gy] = f[j];
        const g = [[gx, gy]];
        jag(gx, gy, gx + dir*len*0.5, gy + len*0.45, len*0.3, 3, g);
        forks.push(g);
      }
    }
    return {main, forks, tx, ty};
  }
  function stroke(pts, w, color, blur){
    bc.beginPath(); bc.moveTo(pts[0][0], pts[0][1]);
    for (let i=1;i<pts.length;i++) bc.lineTo(pts[i][0], pts[i][1]);
    bc.lineWidth = w; bc.strokeStyle = color; bc.shadowColor = "rgba(170,200,255,.95)"; bc.shadowBlur = blur;
    bc.lineJoin = "round"; bc.lineCap = "round"; bc.stroke();
  }
  let bolts = [], boltRAF = 0;
  function drawBolts(now){
    bc.clearRect(0,0,W,H);
    bolts = bolts.filter(b => now - b.t0 < b.life);
    for (const b of bolts){
      const u = (now - b.t0) / b.life;
      // flicker: bright, dip, bright again, then fade
      let a = u < 0.12 ? 1 : u < 0.22 ? 0.35 : u < 0.38 ? 0.9 : Math.max(0, 1 - (u-0.38)/0.62);
      a *= a;
      bc.globalAlpha = a;
      stroke(b.main, 7, `rgba(120,160,255,${0.35})`, 34);
      stroke(b.main, 3.2, `rgba(190,215,255,${0.85})`, 18);
      stroke(b.main, 1.3, "rgba(255,255,255,1)", 6);
      for (const f of b.forks){
        stroke(f, 3.5, "rgba(130,170,255,.3)", 18);
        stroke(f, 1.4, "rgba(200,220,255,.8)", 10);
        stroke(f, 0.7, "rgba(255,255,255,.95)", 3);
      }
      const g = bc.createRadialGradient(b.tx, b.ty, 0, b.tx, b.ty, 70);
      g.addColorStop(0, `rgba(255,250,235,${0.9*a})`); g.addColorStop(0.25, `rgba(190,210,255,${0.45*a})`); g.addColorStop(1, "rgba(120,150,255,0)");
      bc.globalAlpha = 1; bc.shadowBlur = 0; bc.fillStyle = g;
      bc.beginPath(); bc.arc(b.tx, b.ty, 70, 0, Math.PI*2); bc.fill();
    }
    bc.globalAlpha = 1; bc.shadowBlur = 0;
    if (bolts.length) boltRAF = requestAnimationFrame(drawBolts); else { boltRAF = 0; bc.clearRect(0,0,W,H); }
  }
  function flashSky(){
    if (!flash) return;
    flash.style.transition = "none"; flash.style.opacity = "1";
    requestAnimationFrame(() => { flash.style.transition = "opacity .55s ease-out"; flash.style.opacity = "0"; });
  }
  function strike(x, y, onTree){
    bolts.push({...makeBolt(x, y), t0: performance.now(), life: reduce ? 380 : 620});
    if (!boltRAF) boltRAF = requestAnimationFrame(drawBolts);
    flashSky();
    if (onTree) ignite();
  }

  /* área da árvore: copa, tronco e raízes, em frações da imagem */
  function hitsTree(cx, cy){
    const img = tree.querySelector("img");
    const r = img.getBoundingClientRect();
    if (!r.width || cx < r.left || cx > r.right || cy < r.top || cy > r.bottom) return false;
    const u = (cx - r.left) / r.width, v = (cy - r.top) / r.height;
    const crown = ((u-0.5)/0.19)**2 + ((v-0.36)/0.27)**2 <= 1;
    const trunk = Math.abs(u-0.5) <= 0.075 && v >= 0.45 && v <= 0.72;
    const roots = ((u-0.5)/0.27)**2 + ((v-0.76)/0.15)**2 <= 1;
    return crown || trunk || roots;
  }
  const IGNORE = "a, button, input, select, textarea, label, summary, header, nav, .drawer, .scrim, .rail, .sound, audio, video, [role=button], .txc-root, .txg-panel, .txg-whisper";
  document.addEventListener("click", (e) => {
    if (e.target.closest && e.target.closest(IGNORE)) return;
    const dr = document.getElementById("drawer"); if (dr && dr.classList.contains("open")) return;
    const sel = getSelection && getSelection();
    if (sel && !sel.isCollapsed && String(sel).length > 0) return;
    const on = hitsTree(e.clientX, e.clientY);
    let x = e.clientX, y = e.clientY;
    if (on) {
      // o raio termina no alto da copa
      const r = tree.querySelector("img").getBoundingClientRect();
      x = r.left + r.width*0.5; y = r.top + r.height*0.2;
    }
    strike(x, y, on);
  });

  /* fogo contínuo sobre a árvore, sem consumi-la */
  let burning = false, fireRAF = 0, fw = 0, fh = 0, flames = [], embers = [], litAt = 0;
  function sizeFire(){
    const img = tree.querySelector("img");
    const w = img.clientWidth, h = img.clientHeight;
    if (!w || !h) return;
    const d = Math.min(devicePixelRatio || 1, 2);
    fw = w; fh = h;
    fire.width = Math.round(w*d); fire.height = Math.round(h*d);
    fire.style.width = w + "px"; fire.style.height = h + "px";
    fc.setTransform(d,0,0,d,0,0);
  }
  addEventListener("resize", () => { if (burning) sizeFire(); });
  function spawnFlame(){
    // nasce ao longo do tronco, das raízes e dos galhos da copa
    const zone = Math.random();
    let u, v;
    if (zone < 0.32) { u = 0.5 + (Math.random()-0.5)*0.07; v = 0.5 + Math.random()*0.2; }
    else if (zone < 0.52) { u = 0.5 + (Math.random()-0.5)*0.4; v = 0.73 + Math.random()*0.09; }
    else { const a = Math.random()*Math.PI*2, rr = Math.sqrt(Math.random()); u = 0.5 + Math.cos(a)*0.16*rr; v = 0.34 + Math.sin(a)*0.23*rr; }
    flames.push({u, v, age: 0, life: 0.55 + Math.random()*0.7, w: 0.006 + Math.random()*0.009, h: 0.035 + Math.random()*0.05, ph: Math.random()*6.28, rise: 0.03 + Math.random()*0.05, lean: (Math.random()-0.5)*0.6});
  }
  function spawnEmber(){
    const u = 0.5 + (Math.random()-0.5)*0.34, v = 0.3 + Math.random()*0.5;
    embers.push({u, v, age: 0, life: 2.2 + Math.random()*2.4, ph: Math.random()*6.28, sp: 0.05 + Math.random()*0.06, sw: 0.006 + Math.random()*0.012});
  }
  // língua de chama: base larga, ponta afilada que oscila
  function tongue(x, y, w, h, sway, color0, color1, a){
    const tipx = x + sway*w*2.2;
    const g = fc.createLinearGradient(x, y, x, y - h);
    g.addColorStop(0, color0.replace("A", String(a)));
    g.addColorStop(0.55, color1.replace("A", String(0.55*a)));
    g.addColorStop(1, color1.replace("A", "0"));
    fc.fillStyle = g;
    fc.beginPath();
    fc.moveTo(x - w, y);
    fc.bezierCurveTo(x - w*1.05, y - h*0.45, tipx - w*0.5, y - h*0.7, tipx, y - h);
    fc.bezierCurveTo(tipx + w*0.5, y - h*0.7, x + w*1.05, y - h*0.45, x + w, y);
    fc.quadraticCurveTo(x, y + w*0.6, x - w, y);
    fc.fill();
  }
  let last = 0;
  function drawFire(now){
    if (!burning) { fireRAF = 0; return; }
    const dt = Math.min(0.05, (now - last)/1000 || 0.016); last = now;
    const t = (now - litAt)/1000;
    const grow = Math.min(1, t/1.6);
    fc.clearRect(0,0,fw,fh);
    fc.globalCompositeOperation = "lighter";
    // brilho quente pulsando em volta da árvore, sem cobri-la
    const pulse = 0.8 + 0.2*Math.sin(t*3.1) * Math.sin(t*1.7+1);
    const gx = fw*0.5, gy = fh*0.55;
    const halo = fc.createRadialGradient(gx, gy, 0, gx, gy, fw*0.3);
    halo.addColorStop(0, `rgba(255,120,30,${0.16*grow*pulse})`);
    halo.addColorStop(0.5, `rgba(220,70,15,${0.06*grow*pulse})`);
    halo.addColorStop(1, "rgba(120,30,0,0)");
    fc.fillStyle = halo; fc.fillRect(0,0,fw,fh);
    const rate = reduce ? 0.5 : 1;
    const nf = Math.round(7*rate*grow) + (Math.random() < 0.5 ? 1 : 0);
    for (let i=0;i<nf;i++) spawnFlame();
    if (Math.random() < 0.6*rate*grow) spawnEmber();
    flames = flames.filter(f => f.age < f.life);
    for (const f of flames){
      f.age += dt;
      const k = f.age / f.life;
      const x = f.u * fw;
      const y = (f.v - f.rise*k) * fh;
      const env = Math.sin(Math.PI*Math.min(1, k*1.05)) ;
      const w = f.w * fw * (0.6 + 0.4*env);
      const h = f.h * fh * (0.5 + 0.7*env) * (1 - 0.3*k);
      const sway = Math.sin(t*7 + f.ph) * 0.6 + f.lean;
      const a = (0.25 + 0.55*env) * grow;
      tongue(x, y, w*1.5, h*1.15, sway, "rgba(230,70,12,A)", "rgba(200,40,8,A)", 0.45*a);
      tongue(x, y, w, h, sway, "rgba(255,150,40,A)", "rgba(255,90,15,A)", 0.7*a);
      tongue(x, y, w*0.45, h*0.6, sway*0.6, "rgba(255,240,190,A)", "rgba(255,190,80,A)", 0.8*a);
    }
    embers = embers.filter(e => e.age < e.life);
    for (const e of embers){
      e.age += dt;
      const k = e.age / e.life;
      const x = (e.u + Math.sin(e.age*2.2 + e.ph)*e.sw) * fw;
      const y = (e.v - e.sp*e.age) * fh;
      const a = (1-k) * Math.min(1, k*8) * grow * (0.6 + 0.4*Math.sin(e.age*11 + e.ph));
      const R = Math.max(1, fw*0.0018);
      const g = fc.createRadialGradient(x, y, 0, x, y, R*4);
      g.addColorStop(0, `rgba(255,225,160,${a})`); g.addColorStop(0.3, `rgba(255,130,40,${0.6*a})`); g.addColorStop(1, "rgba(255,80,10,0)");
      fc.fillStyle = g; fc.beginPath(); fc.arc(x, y, R*4, 0, Math.PI*2); fc.fill();
    }
    fc.globalCompositeOperation = "source-over";
    if (!document.documentElement.classList.contains("txg-still")) fireRAF = requestAnimationFrame(drawFire); else fireRAF = 0;
  }
  function ignite(){
    if (burning) return;
    burning = true; litAt = performance.now(); last = litAt;
    sizeFire();
    tree.classList.add("acesa");
    tree.dataset.burning = "1";
    const cap = tree.querySelector("figcaption");
    if (cap) cap.textContent = "árvore · acesa, intacta";
    window.addEventListener("jardim:motion", e => { if (!e.detail.still && !fireRAF) fireRAF = requestAnimationFrame(drawFire); });
    if (!document.documentElement.classList.contains("txg-still")) fireRAF = requestAnimationFrame(drawFire);
  }
  const img = tree.querySelector("img");
  if (img && !img.complete) img.addEventListener("load", () => { if (burning) sizeFire(); });
  window.__tempestade = { get burning(){ return burning; }, hitsTree, flames: () => flames.length };
})();
})();
