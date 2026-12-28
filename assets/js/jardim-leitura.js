/* Jardim do Texugo — leitura: marca explicações entre parênteses (mecanismo)
   e números/marcos (terracota) sem alterar o texto-fonte. */
(function () {
  "use strict";
  var SKIP = { SCRIPT: 1, STYLE: 1, CODE: 1, PRE: 1, SVG: 1, TEXTAREA: 1, BUTTON: 1, A: 1, NOSCRIPT: 1, CANVAS: 1, KBD: 1, SAMP: 1 };
  function skippable(node) {
    for (var p = node.parentNode; p && p.nodeType === 1; p = p.parentNode) {
      var tag = p.tagName.toUpperCase();
      if (SKIP[tag]) return true;
      if (p.classList && (p.classList.contains("jl-mech") || p.classList.contains("jl-num") || p.classList.contains("helix-nav") || p.classList.contains("jdm-banner"))) return true;
      if (p.tagName === "HEADER" || p.tagName === "NAV") return true;
    }
    return false;
  }
  // split a string into segments: text / parenthetical (balanced, up to depth) / numbers
  function segment(text) {
    var out = [], i = 0, buf = "";
    while (i < text.length) {
      var ch = text[i];
      if (ch === "(") {
        var depth = 0, j = i;
        for (; j < text.length; j++) {
          if (text[j] === "(") depth++;
          else if (text[j] === ")") { depth--; if (depth === 0) break; }
        }
        if (j < text.length && j - i <= 900) {
          if (buf) { out.push({ t: "txt", s: buf }); buf = ""; }
          out.push({ t: "mech", s: text.slice(i, j + 1) });
          i = j + 1;
          continue;
        }
      }
      buf += ch; i++;
    }
    if (buf) out.push({ t: "txt", s: buf });
    return out;
  }
  var NUM = /(^|[^\w\/.,:-])(\d{1,3}(?:[.\s]\d{3})+(?:,\d+)?|\d+(?:,\d+)?)(?![\w\/])/g;
  function appendText(parent, s) {
    var last = 0, m;
    NUM.lastIndex = 0;
    while ((m = NUM.exec(s))) {
      var start = m.index + m[1].length;
      if (start > last) parent.appendChild(document.createTextNode(s.slice(last, start)));
      var sp = document.createElement("span");
      sp.className = "jl-num";
      sp.textContent = m[2];
      parent.appendChild(sp);
      last = start + m[2].length;
    }
    if (last < s.length) parent.appendChild(document.createTextNode(s.slice(last)));
  }
  function enhance(container) {
    var walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, null);
    var nodes = [], n;
    while ((n = walker.nextNode())) {
      var v = n.nodeValue;
      if (!v || (v.indexOf("(") < 0 && !/\d/.test(v))) continue;
      if (skippable(n)) continue;
      nodes.push(n);
    }
    nodes.forEach(function (node) {
      var segs = segment(node.nodeValue);
      var frag = document.createDocumentFragment();
      segs.forEach(function (sg) {
        if (sg.t === "mech") {
          var sp = document.createElement("span");
          sp.className = "jl-mech";
          // numbers inside mechanism keep mechanism color; inner parentheses stay inside
          sp.textContent = sg.s;
          frag.appendChild(sp);
        } else {
          appendText(frag, sg.s);
        }
      });
      node.parentNode.replaceChild(frag, node);
    });
  }
  function run() {
    var roots = document.querySelectorAll("main, article.panel, .concept-drawer");
    if (!roots.length) roots = [document.body];
    Array.prototype.forEach.call(roots, enhance);
    document.documentElement.classList.add("jl-ready");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
  // jardim/custodia mount content from templates after load
  window.addEventListener("load", function () {
    setTimeout(function () {
      if (!document.querySelector(".jl-mech") && !document.querySelector(".jl-num")) run();
    }, 300);
  });
})();
