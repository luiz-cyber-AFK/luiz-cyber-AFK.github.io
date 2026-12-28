
(() => {
"use strict";
const $ = (s, r=document) => r.querySelector(s), $$ = (s, r=document) => [...r.querySelectorAll(s)];

/* chapters */
const chapters = [
  {id:"inicio", n:"", t:"Prologue", s:"The city that answered before it listened"},
  {id:"c1", n:"I", t:"The third hand", s:"observe"},
  {id:"c2", n:"II", t:"The well that asks for no name", s:"trust"},
  {id:"c3", n:"III", t:"The straw is not the water", s:"open a passage"},
  {id:"c4", n:"IV", t:"The power plant under the skin", s:"nourish"},
  {id:"c5", n:"V", t:"The map and the fabric", s:"change perspective"},
  {id:"c6", n:"VI", t:"From the straw to the antenna", s:"listen"},
  {id:"c7", n:"VII", t:"The paper castle", s:"check"},
  {id:"c8", n:"VIII", t:"The first seed that returns", s:"recompose"},
  {id:"c9", n:"IX", t:"The ruler and the last mark", s:"measure"},
  {id:"c10", n:"X", t:"On the other side of the wall", s:"cross over"},
  {id:"fim", n:"", t:"Epilogue", s:"The place worth landing"},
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
  caderno: ["The empty notebook", "Badger doesn't start with an answer. He starts with a blank notebook, because an empty page is still willing to accept whatever the earth says. He writes down what he saw, what he did, and what he still doesn't know — in separate columns."],
  fio: ["The third wire", "Two lights that come on together may obey each other, or both may obey a third, hidden thing. The magician kept the audience busy with both hands so that nobody would look for the wire behind the stage."],
  fides: ["The Fides coin", "On Roman coins, Fides appears as two clasped hands: trust held up by keeping it, not by declaring it. Here, the coin records the agreement; what holds it up is the work of the one who digs and the one who sees from above."],
  canudo: ["The straw and the vacuum", "The straw is the path you can see. What makes the water rise is the difference in pressure between the two sides — invisible, and still indispensable. Caring for the path matters; mistaking it for the water does not."],
  usina: ["The power plant and the hidden cost", "The small power plants inside cells came from outside and stayed, because they began to work together. Every piece of work has a cost, and part of it never shows up in the accounts of anyone who only looks at the result."],
  ken: ["K, E, N", "K is the archive of what is known, kept in full, including what failed. E is what gets activated in real use. N is the concrete need that justifies that use. Keep everything, use only what serves, and say what for."],
  papel: ["Paper with nothing behind it", "A paper castle stands as long as nobody touches it. When every sheet only points to another sheet, what keeps the building upright is the reputation of the sheets, not the ground."],
  regua: ["The ruler and the ground", "Measuring to more decimal places can be useful. But the ruler is an instrument, not the territory: waiting for the last mark before planting is forgetting that measurement exists to serve the next step."],
  pedra: ["The stone", "A signal that obeys the laws of the garden on the outside — a stone knocking on the trunk — and carries inside it the question the other could not answer alone. Small enough not to frighten; clear enough to be recognized."],
  jardim: ["The walled garden", "Before the city, Badger came up into a garden where nothing rotted and found a motionless man. The full story is told in “The Badger's Garden” and “The Transducer in the Crack”."],
};
const found = new Set(JSON.parse(localStorage.getItem("water-notebook-en-v1") || "[]"));
const note = $("#note");
function renderCad() {
  $("#cadList").innerHTML = Object.entries(notes).map(([k,[t,x]]) => '<li class="'+(found.has(k)?"":"locked")+'"><b>'+(found.has(k)?"◆ ":"◇ ")+t+'</b><span>'+(found.has(k)?x:"Not found yet in this reading.")+'</span></li>').join("");
  $("#cadCount").textContent = "· "+found.size+"/"+Object.keys(notes).length;
  $$(".artifact").forEach(b => b.classList.toggle("found", found.has(b.dataset.note)));
}
$$(".artifact").forEach(b => b.addEventListener("click", () => {
  const k = b.dataset.note; const [t,x] = notes[k];
  $("#noteTitle").textContent = t; $("#noteText").textContent = x;
  note.classList.add("open"); found.add(k);
  try{localStorage.setItem("water-notebook-en-v1", JSON.stringify([...found]))}catch{}
  renderCad();
}));
$("#noteClose").addEventListener("click", () => note.classList.remove("open"));
document.addEventListener("keydown", e => { if (e.key === "Escape") { note.classList.remove("open"); closeDrawer(); } });
renderCad();

/* drawer */
const drawer = $("#drawer"), scrim = $("#scrim"), menu = $("#menu");
function openDrawer(){drawer.classList.add("open");scrim.classList.add("on");menu.setAttribute("aria-expanded","true")}
function closeDrawer(){drawer.classList.remove("open");scrim.classList.remove("on");menu.setAttribute("aria-expanded","false")}
menu.addEventListener("click", () => drawer.classList.contains("open") ? closeDrawer() : openDrawer());
$("#closeDrawer").addEventListener("click", closeDrawer);
scrim.addEventListener("click", closeDrawer);
drawer.addEventListener("click", e => { if (e.target.closest("a")) closeDrawer(); });

/* warm light */
const warm = $("#warm");
function setWarm(on){document.body.classList.toggle("warm", on);warm.setAttribute("aria-pressed", String(on));try{localStorage.setItem("water-light-en-v1", on?"1":"0")}catch{}}
setWarm(localStorage.getItem("water-light-en-v1") === "1");
{ const q = new URLSearchParams(location.search).get("luz"); if (q === "1" || q === "0") setWarm(q === "1"); }
warm.addEventListener("click", () => setWarm(!document.body.classList.contains("warm")));

/* reveal */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), {rootMargin: "0px 0px -8% 0px", threshold: .08});
$$(".reveal").forEach(el => io.observe(el));

/* progress + current chapter */
const bar = $("#bar"), prog = $("#progress"), now = $("#now");
const markers = $$("[data-ch]");
let ticking = false;
function onScroll(){
  if (ticking) return; ticking = true;
  requestAnimationFrame(() => {
    const h = document.documentElement.scrollHeight - innerHeight;
    prog.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + "%";
    bar.classList.toggle("solid", scrollY > 40);
    let label = markers[0]?.dataset.ch || "";
    for (const m of markers) { if (m.getBoundingClientRect().top <= innerHeight * 0.45) label = m.dataset.ch; }
    now.textContent = label;
    let cur = "inicio";
    for (const c of chapters) { const el = document.getElementById(c.id); if (el && el.getBoundingClientRect().top <= innerHeight * 0.5) cur = c.id; }
    $$("#rail a").forEach(a => a.classList.toggle("on", a.dataset.id === cur));
    ticking = false;
  });
}
addEventListener("scroll", onScroll, {passive:true}); addEventListener("resize", onScroll); onScroll();

/* perspective */
$$(".seg button").forEach(b => b.addEventListener("click", () => {
  const p = b.dataset.p;
  $$(".seg button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
  $$(".pv").forEach(v => v.classList.toggle("on", v.classList.contains(p)));
}));

/* transmission */
const bits = $("#txbits").textContent.trim().split(/\s+/).map(b => String.fromCharCode(parseInt(b, 2))).join("");
const out = $("#txout"); let timer = null;
$("#txDecode").addEventListener("click", function(){
  clearInterval(timer); let i = 0; out.textContent = "";
  this.textContent = "Listening…";
  const btn = this;
  timer = setInterval(() => {
    i++; out.textContent = bits.slice(0, i);
    if (i >= bits.length) { clearInterval(timer); btn.textContent = "Listen again"; }
  }, 38);
});
$("#txMore").addEventListener("click", function(){
  const open = $("#tx").classList.toggle("open");
  this.setAttribute("aria-expanded", String(open));
  this.textContent = open ? "Collapse the signal" : "See the whole signal";
});

/* ambient dust */
const cv = $("#dust"), cx = cv.getContext("2d");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
let W, H, P = [];
function size(){ W = cv.width = innerWidth * devicePixelRatio; H = cv.height = innerHeight * devicePixelRatio; }
function init(){ size(); const n = Math.min(90, Math.floor(innerWidth / 16)); P = Array.from({length:n}, () => ({x:Math.random()*W, y:Math.random()*H, r:(Math.random()*1.4+.3)*devicePixelRatio, v:(Math.random()*.18+.04)*devicePixelRatio, a:Math.random()*.5+.15, p:Math.random()*Math.PI*2, gold:Math.random()<.6})); }
function draw(t=0){
  cx.clearRect(0,0,W,H);
  for (const p of P) {
    const tw = .6 + .4*Math.sin(t/1400 + p.p);
    cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, Math.PI*2);
    cx.fillStyle = p.gold ? "rgba(226,181,111,"+(p.a*tw)+")" : "rgba(127,214,210,"+(p.a*tw*.8)+")";
    cx.fill();
    if (!reduce) { p.y -= p.v; p.x += Math.sin(t/3000 + p.p)*.08*devicePixelRatio; if (p.y < -4) { p.y = H + 4; p.x = Math.random()*W; } }
  }
  if (!reduce && !document.documentElement.classList.contains("txg-still")) requestAnimationFrame(draw);
}
  window.addEventListener("jardim:motion", e => { if (!e.detail.still && !reduce) requestAnimationFrame(draw); });
init(); draw();
addEventListener("resize", () => { init(); if (reduce) draw(); });

/* pause videos when offscreen */
const vio = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) v.play().catch(()=>{}); else v.pause(); }), {threshold:.05});
$$("video").forEach(v => vio.observe(v));
/* language switch: keep chapter + reading light */
(() => {
  const link = document.querySelector(".lang a[data-lang-to]");
  if (!link) return;
  const target = link.dataset.langTo;
  const ids = ["inicio","prologo","c1","c2","c3","c4","c5","c6","c7","c8","c9","c10","fim"];
  const srcKey = target === "en" ? "agua-luz-v2" : "water-light-en-v1";
  const dstKey = target === "en" ? "water-light-en-v1" : "agua-luz-v2";
  function currentChapter(){
    let cur = "inicio";
    for (const id of ids) { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top <= Math.max(120, innerHeight * 0.3)) cur = id; }
    const h = location.hash.slice(1);
    if (h && !ids.includes(h) && document.getElementById(h)) cur = h;
    return cur;
  }
  function build(){
    const warm = document.body.classList.contains("warm") ? "1" : "0";
    return link.getAttribute("href").split("#")[0].split("?")[0] + "?luz=" + warm + "#" + currentChapter();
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
/* soundtrack: background progressive trance */
(() => {
  const audio = document.getElementById("bgm");
  const btn = document.getElementById("sound");
  if (!audio || !btn) return;
  const cue = document.getElementById("soundCue");
  const vol = document.getElementById("soundVol");
  const FADE = 800;
  const store = {
    get(k){ try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v){ try { localStorage.setItem(k, v); } catch {} }
  };
  let level = parseFloat(store.get("jardim-som-volume"));
  if (!(level >= 0 && level <= 1)) level = 0.32;
  let want = store.get("jardim-som-playing") === "1";
  let fadeTimer = null, saveTimer = null;
  audio.loop = true;
  audio.volume = 0;
  if (vol) vol.value = String(level);

  const savedT = parseFloat(store.get("jardim-som-time"));
  function restoreTime(){
    if (savedT > 0 && isFinite(audio.duration) && savedT < audio.duration) { try { audio.currentTime = savedT; } catch {} }
  }
  if (savedT > 0) {
    if (audio.readyState >= 1) restoreTime();
    else audio.addEventListener("loadedmetadata", restoreTime, { once: true });
  }

  function ui(on){
    btn.setAttribute("aria-pressed", String(on));
    btn.classList.toggle("playing", on);
    const lbl = on ? btn.dataset.on : btn.dataset.off;
    btn.setAttribute("aria-label", lbl); btn.title = lbl;
    document.body.classList.toggle("sound-on", on);
    if (cue) { cue.setAttribute("aria-pressed", String(on)); cue.classList.toggle("playing", on); }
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
  function saveTime(){ if (!audio.paused) store.set("jardim-som-time", String(audio.currentTime)); }
  function play(){
    want = true; store.set("jardim-som-playing", "1");
    const p = audio.play();
    const ok = () => { ui(true); fadeTo(level); clearInterval(saveTimer); saveTimer = setInterval(saveTime, 1000); };
    const no = () => { ui(false); document.body.classList.add("sound-resume"); if (cue) cue.classList.add("resume"); };
    if (p && p.then) p.then(ok).catch(no); else ok();
  }
  function pause(remember){
    if (remember) { want = false; store.set("jardim-som-playing", "0"); }
    store.set("jardim-som-time", String(audio.currentTime));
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
  addEventListener("pagehide", () => { store.set("jardim-som-time", String(audio.currentTime)); });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") store.set("jardim-som-time", String(audio.currentTime)); });

  ui(false);
  if (want) play();  // resume after a language switch, when the browser allows it
})();
})();
