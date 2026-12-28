(() => {
"use strict";
const $ = (s, r=document) => r.querySelector(s), $$ = (s, r=document) => [...r.querySelectorAll(s)];

/* sections */
const chapters = [
  {id:"inicio", n:"", t:"Abertura", s:"O casulo e a coleira"},
  {id:"s1", n:"I", t:"O espelho à meia-noite", s:"ceticismo simétrico"},
  {id:"s2", n:"II", t:"O volante sem mãos", s:"pensar não é comandar"},
  {id:"s3", n:"III", t:"A floresta sob vidro", s:"conforto e atrofia"},
  {id:"s4", n:"IV", t:"O dono do moinho", s:"a coleira do mérito"},
  {id:"s5", n:"V", t:"Quem paga o calor", s:"a conta térmica"},
  {id:"s6", n:"VI", t:"Raízes, anel e esfera", s:"a terceira camada"},
  {id:"s7", n:"VII", t:"O casulo e os cinco nós", s:"integração sem colapso"},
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

/* notes */
const notes = {
  coleira: ["A coleira do mérito", "Quando alguém cerca o riacho e vira dono único do moinho, cobrar pedágio perpétuo sobre cada saco de farinha passa a parecer ordem natural. A coleira mais durável não usa corrente: convence quem a veste de que ela é uma medalha merecida."],
  casulo: ["O casulo e os cinco nós", "Unir não é apagar as diferenças. Sem distinção não há sinal — volta-se ao 0 e 0 em vez de 0 e 1. Na dinâmica de cinco nós (S₅), os fluxos distintos — como artérias e veias, xilema e floema — cooperam sem colapsar quem comunica."],
};
const found = new Set(JSON.parse(localStorage.getItem("casulo-caderno-pt-v1") || "[]"));
const note = $("#note");
function renderCad() {
  $("#cadList").innerHTML = Object.entries(notes).map(([k,[t,x]]) => '<li class="'+(found.has(k)?"":"locked")+'"><b>'+(found.has(k)?"◆ ":"◇ ")+t+'</b><span>'+(found.has(k)?x:"Ainda não encontrada nesta leitura.")+'</span></li>').join("");
  $("#cadCount").textContent = "· "+found.size+"/"+Object.keys(notes).length;
  $$(".artifact").forEach(b => b.classList.toggle("found", found.has(b.dataset.note)));
}
$$(".artifact").forEach(b => b.addEventListener("click", () => {
  const k = b.dataset.note; const [t,x] = notes[k];
  $("#noteTitle").textContent = t; $("#noteText").textContent = x;
  note.classList.add("open"); found.add(k);
  try{localStorage.setItem("casulo-caderno-pt-v1", JSON.stringify([...found]))}catch{}
  renderCad();
}));
$("#noteClose").addEventListener("click", () => note.classList.remove("open"));
document.addEventListener("keydown", e => { if (e.key === "Escape") { note.classList.remove("open"); closeDrawer(); } });
renderCad();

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
  const ids = ["inicio","s1","s2","s3","s4","s5","s6","s7"];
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
})();
