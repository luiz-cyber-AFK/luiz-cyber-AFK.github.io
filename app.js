
(() => {
"use strict";
const $ = (s, r=document) => r.querySelector(s), $$ = (s, r=document) => [...r.querySelectorAll(s)];

/* chapters */
const chapters = [
  {id:"inicio", n:"", t:"Prólogo", s:"A cidade que respondia antes de escutar"},
  {id:"c1", n:"I", t:"A terceira mão", s:"observar"},
  {id:"c2", n:"II", t:"O poço que não pede um nome", s:"confiar"},
  {id:"c3", n:"III", t:"O canudo não é a água", s:"abrir passagem"},
  {id:"c4", n:"IV", t:"A usina dentro da pele", s:"nutrir"},
  {id:"c5", n:"V", t:"O mapa e o tecido", s:"mudar de perspectiva"},
  {id:"c6", n:"VI", t:"Do canudo à antena", s:"escutar"},
  {id:"c7", n:"VII", t:"O castelo de papel", s:"conferir"},
  {id:"c8", n:"VIII", t:"A primeira semente que volta", s:"recompor"},
  {id:"c9", n:"IX", t:"A régua e a última marca", s:"medir"},
  {id:"c10", n:"X", t:"Do outro lado do muro", s:"atravessar"},
  {id:"fim", n:"", t:"Epílogo", s:"O lugar onde vale a pena pousar"},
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
  caderno: ["O caderno vazio", "O Texugo não começa com uma resposta. Começa com um caderno em branco, porque uma página vazia ainda aceita o que a terra disser. Ele anota o que viu, o que fez e o que ainda não sabe — em colunas separadas."],
  fio: ["O terceiro fio", "Duas luzes que acendem juntas podem obedecer uma à outra, ou podem obedecer as duas a uma terceira coisa escondida. O mágico distraía a plateia com as duas mãos para que ninguém procurasse o fio atrás do palco."],
  fides: ["A moeda Fides", "Nas moedas romanas, Fides aparece como duas mãos dadas: a confiança que se sustenta pelo cumprimento, não pela declaração. Aqui, a moeda registra o acordo; o que o sustenta é o trabalho de quem cava e de quem vê de cima."],
  canudo: ["O canudo e o vácuo", "O canudo é o caminho que se vê. Quem faz a água subir é a diferença de pressão entre os dois lados — invisível, e mesmo assim indispensável. Cuidar do caminho importa; confundi-lo com a água, não."],
  usina: ["A usina e o custo escondido", "As pequenas usinas dentro das células vieram de fora e ficaram, porque passaram a trabalhar junto. Todo trabalho tem um custo, e parte dele nunca aparece na conta de quem só olha o resultado."],
  ken: ["K, E, N", "K é o arquivo do que se conhece, guardado por inteiro, inclusive o que falhou. E é o que se ativa em uso real. N é a necessidade concreta que justifica esse uso. Guardar tudo, usar só o que serve, e dizer para quê."],
  papel: ["O papel sem lastro", "Um castelo de papel se sustenta enquanto ninguém encosta. Quando cada folha só aponta para outra folha, o que mantém a construção de pé é a reputação das folhas, não o chão."],
  regua: ["A régua e o chão", "Medir com mais casas decimais pode ser útil. Mas a régua é um instrumento, não o território: esperar a última marca antes de plantar é esquecer que a medida existe para servir ao próximo passo."],
  pedra: ["A pedra", "Um sinal que obedece às leis do jardim por fora — uma pedra batendo no tronco — e carrega por dentro a pergunta que o outro não conseguia responder sozinho. Pequeno o bastante para não assustar; claro o bastante para ser reconhecido."],
  jardim: ["O jardim murado", "Antes da cidade, o Texugo emergiu num jardim onde nada apodrecia e encontrou um homem imóvel. A história completa está em “O Jardim do Texugo” e “O Transdutor na Rachadura”."],
};
const found = new Set(JSON.parse(localStorage.getItem("agua-caderno-v2") || "[]"));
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
  try{localStorage.setItem("agua-caderno-v2", JSON.stringify([...found]))}catch{}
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
function setWarm(on){document.body.classList.toggle("warm", on);warm.setAttribute("aria-pressed", String(on));try{localStorage.setItem("agua-luz-v2", on?"1":"0")}catch{}}
setWarm(localStorage.getItem("agua-luz-v2") === "1");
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
  this.textContent = "Escutando…";
  const btn = this;
  timer = setInterval(() => {
    i++; out.textContent = bits.slice(0, i);
    if (i >= bits.length) { clearInterval(timer); btn.textContent = "Escutar de novo"; }
  }, 38);
});
$("#txMore").addEventListener("click", function(){
  const open = $("#tx").classList.toggle("open");
  this.setAttribute("aria-expanded", String(open));
  this.textContent = open ? "Recolher o sinal" : "Ver o sinal inteiro";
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
