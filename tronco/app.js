(() => {
"use strict";
const $ = (s, r=document) => r.querySelector(s), $$ = (s, r=document) => [...r.querySelectorAll(s)];

const chapters = [
  {id:"inicio", n:"", t:"Abertura", s:"o tronco vivo"},
  {id:"s1", n:"I", t:"O tronco depois da âncora", s:"13 camadas e 8 álgebras"},
  {id:"s2", n:"II", t:"As raízes sem atalho", s:"regras fixas e -O0 == -O2"},
  {id:"s3", n:"III", t:"O selo e a conservação", s:"SHA-256 e rollback inteiro"},
  {id:"s4", n:"IV", t:"A voz de fora em quarentena", s:"consultar sem entregar o leme"},
  {id:"s5", n:"V", t:"A primeira ferramenta em disco", s:"MOD_DIST_SOMA, permanência e VERBO"},
  {id:"s6", n:"VI", t:"Fidelitas, agenda e 24 eixos", s:"pulso, prioridades e árvore de selos"},
  {id:"s7", n:"VII", t:"A clareira da fila vazia", s:"modo livre diante do caderno"},
];
const toc = $("#toc"), rail = $("#rail");
chapters.forEach(c => {
  const li = document.createElement("li");
  li.innerHTML = '<a href="#'+c.id+'"><b>'+(c.n||"·")+'</b><span style="grid-column:2;font-family:var(--serif);font-size:1.12rem;color:inherit">'+c.t+'</span><small>'+c.s+'</small></a>';
  toc.appendChild(li);
  const a = document.createElement("a");
  a.href = "#"+c.id; a.dataset.id = c.id; a.setAttribute("aria-label", c.t);
  a.innerHTML = "<span>"+(c.n?c.n+" · ":"")+c.t+"</span>";
  rail.appendChild(a);
});

const drawer = $("#drawer"), scrim = $("#scrim"), menu = $("#menu");
function openDrawer(){ drawer.classList.add("open"); scrim.classList.add("open"); menu.setAttribute("aria-expanded","true"); }
function closeDrawer(){ drawer.classList.remove("open"); scrim.classList.remove("open"); menu.setAttribute("aria-expanded","false"); }
menu.addEventListener("click", () => drawer.classList.contains("open") ? closeDrawer() : openDrawer());
$("#closeDrawer").addEventListener("click", closeDrawer);
scrim.addEventListener("click", closeDrawer);
toc.addEventListener("click", e => { if (e.target.closest("a")) closeDrawer(); });

const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), {threshold: .1, rootMargin: "0px 0px -6% 0px"});
$$(".reveal").forEach(el => io.observe(el));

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
})();
