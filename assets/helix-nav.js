/* ==========================================================================
   Jardim do Texugo — Unified Fixed Meadow Header & Double-Helix Selector
   Injects the identical illustrated meadow backdrop (sky, drifting clouds,
   animated corner sun, swaying grass, Texugo & Coruja) + double-helix SVG
   behind the 5 gene nodes (I–V) across all 7 pages.
   ========================================================================== */
(function () {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";
  const W = 280;
  const H = 38;
  const CY = 19;
  const AMP = 11.2;
  const CENTERS = [28, 84, 140, 196, 252];

  let SPACING = 56;

  function phase(x) {
    return ((x - 28) / SPACING) * Math.PI + Math.PI / 2;
  }

  function centersFor(n) {
    if (n === CENTERS.length) return CENTERS.slice();
    if (n < 2) return [140];
    const out = [];
    const step = (252 - 28) / (n - 1);
    for (let i = 0; i < n; i++) out.push(28 + i * step);
    return out;
  }

  function strandPath(startX, endX, sign, step) {
    const pts = [];
    for (let x = startX; x <= endX + 0.01; x += step) {
      const cx = Math.min(x, endX);
      const y = CY + sign * AMP * Math.sin(phase(cx));
      pts.push((pts.length ? "L" : "M") + cx.toFixed(2) + " " + y.toFixed(2));
    }
    return pts.join(" ");
  }

  function el(tag, attrs) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const k in attrs) node.setAttribute(k, String(attrs[k]));
    }
    return node;
  }

  function lockSvgHtml() {
    return (
      '<svg class="helix-pop-lock" viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
      '<rect x="3.2" y="7.2" width="9.6" height="6.8" rx="1.7" stroke="currentColor" stroke-width="1.5"/>' +
      '<path d="M5.4 7.2V5.3a2.6 2.6 0 0 1 5.2 0v1.9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>' +
      "</svg>"
    );
  }

  function injectMeadowScene(header) {
    if (!header || header.querySelector(".meadow-scene")) return;

    const scene = document.createElement("div");
    scene.className = "meadow-scene";
    scene.setAttribute("aria-hidden", "true");

    // 1. Full-width sky, drifting cumulus clouds, rolling meadow hills & wildflowers
    const bgSvg =
      '<svg class="meadow-bg" viewBox="0 0 1440 64" preserveAspectRatio="none" aria-hidden="true">' +
      "<defs>" +
      '<linearGradient id="mdwSky" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#6EB6E5"/>' +
      '<stop offset="58%" stop-color="#A6D8F4"/>' +
      '<stop offset="100%" stop-color="#EAF6FD"/>' +
      "</linearGradient>" +
      '<linearGradient id="mdwHillBack" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#79BB62"/>' +
      '<stop offset="100%" stop-color="#589B4B"/>' +
      "</linearGradient>" +
      '<linearGradient id="mdwHillFront" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#5BA04B"/>' +
      '<stop offset="100%" stop-color="#3E7C36"/>' +
      "</linearGradient>" +
      "</defs>" +
      '<rect class="mdw-sky-base" x="0" y="0" width="1440" height="64" fill="url(#mdwSky)"/>' +
      // Drifting soft clouds
      '<g class="meadow-cloud-1" opacity="0.72">' +
      '<ellipse cx="0" cy="18" rx="34" ry="8.5" fill="#FFFFFF"/>' +
      '<ellipse cx="18" cy="14" rx="22" ry="9" fill="#FFFFFF"/>' +
      '<ellipse cx="-16" cy="16" rx="18" ry="7" fill="#FFFFFF"/>' +
      "</g>" +
      '<g class="meadow-cloud-2" opacity="0.62">' +
      '<ellipse cx="0" cy="27" rx="40" ry="7.5" fill="#FFFFFF"/>' +
      '<ellipse cx="-14" cy="23" rx="20" ry="8" fill="#FFFFFF"/>' +
      '<ellipse cx="18" cy="24" rx="22" ry="7" fill="#FFFFFF"/>' +
      "</g>" +
      '<g class="meadow-cloud-3" opacity="0.58">' +
      '<ellipse cx="0" cy="15" rx="28" ry="6.5" fill="#FFFFFF"/>' +
      '<ellipse cx="14" cy="12" rx="16" ry="6.5" fill="#FFFFFF"/>' +
      "</g>" +
      // Rolling meadow grass hills
      '<path class="mdw-hill-back" d="M0 53 Q180 45 360 51 T720 49 T1080 52 T1440 48 L1440 64 L0 64 Z" fill="url(#mdwHillBack)"/>' +
      '<path class="mdw-hill-front" d="M0 56 Q240 50 480 55 T960 53 T1440 55 L1440 64 L0 64 Z" fill="url(#mdwHillFront)"/>' +
      // Tiny sunlit wildflowers scattered across the meadow
      '<g class="mdw-flowers">' +
      '<circle class="mdw-flower" cx="210" cy="57" r="1.5" fill="#FBE274" opacity="0.9"/>' +
      '<circle class="mdw-flower" cx="430" cy="59" r="1.3" fill="#FFFDF5" opacity="0.88"/>' +
      '<circle class="mdw-flower" cx="640" cy="56" r="1.5" fill="#FBE274" opacity="0.85"/>' +
      '<circle class="mdw-flower" cx="885" cy="58" r="1.4" fill="#FFFDF5" opacity="0.88"/>' +
      '<circle class="mdw-flower" cx="1110" cy="57" r="1.5" fill="#FBE274" opacity="0.85"/>' +
      '<circle class="mdw-flower" cx="1310" cy="58" r="1.3" fill="#FFFDF5" opacity="0.88"/>' +
      '</g>' +
      "</svg>";

    // 2. Fixed-aspect left vignette: Animated corner Sun + Texugo (badger) & Coruja (owl) in grass
    const vignetteSvg =
      '<svg class="meadow-vignette" viewBox="0 0 108 64" preserveAspectRatio="xMinYMid meet" aria-hidden="true">' +
      "<defs>" +
      '<radialGradient id="mdwSunHalo" cx="50%" cy="50%" r="50%">' +
      '<stop offset="0%" stop-color="#FFF099" stop-opacity="0.95"/>' +
      '<stop offset="55%" stop-color="#FFD25A" stop-opacity="0.42"/>' +
      '<stop offset="100%" stop-color="#FFD25A" stop-opacity="0"/>' +
      "</radialGradient>" +
      '<radialGradient id="mdwSunCore" cx="38%" cy="35%" r="65%">' +
      '<stop offset="0%" stop-color="#FFF9CC"/>' +
      '<stop offset="55%" stop-color="#FFD34E"/>' +
      '<stop offset="100%" stop-color="#F2A426"/>' +
      "</radialGradient>" +
      "</defs>" +

      '<g class="mdw-sun-day">' +
      // Animated Sun in top-left corner (cx=15, cy=14)
      '<circle class="meadow-sun-halo" cx="15" cy="14" r="17" fill="url(#mdwSunHalo)"/>' +
      '<g class="meadow-sun-rays" stroke="#F8C23A" stroke-width="1.5" stroke-linecap="round" opacity="0.92">' +
      '<line x1="15" y1="1.5" x2="15" y2="4.5"/>' +
      '<line x1="15" y1="23.5" x2="15" y2="26.5"/>' +
      '<line x1="2.5" y1="14" x2="5.5" y2="14"/>' +
      '<line x1="24.5" y1="14" x2="27.5" y2="14"/>' +
      '<line x1="6.2" y1="5.2" x2="8.3" y2="7.3"/>' +
      '<line x1="21.7" y1="20.7" x2="23.8" y2="22.8"/>' +
      '<line x1="23.8" y1="5.2" x2="21.7" y2="7.3"/>' +
      '<line x1="8.3" y1="20.7" x2="6.2" y2="22.8"/>' +
      "</g>" +
      '<circle cx="15" cy="14" r="7.2" fill="url(#mdwSunCore)"/>' +
      '</g>' +

      // --- TEXUGO (Badger, cozy in grass on the left, x~30) ---
      '<g class="meadow-texugo">' +
      // Soft ground shadow
      '<ellipse class="mdw-shadow" cx="30" cy="57.5" rx="15" ry="3" fill="#2E6128" opacity="0.45"/>' +
      // Rounded charcoal-grey body
      '<ellipse cx="26" cy="49.5" rx="12.5" ry="8.2" fill="#5B5854"/>' +
      '<path d="M16 47.5 Q25 41 35 45.5 Q28 45 18 49.5 Z" fill="#8D8982" opacity="0.72"/>' +
      // Front paws
      '<ellipse cx="22" cy="56" rx="3.1" ry="1.9" fill="#2D2D30"/>' +
      '<ellipse cx="33" cy="56" rx="3.1" ry="1.9" fill="#2D2D30"/>' +
      // Ears
      '<circle cx="32.5" cy="39.2" r="2.6" fill="#2B2B2E"/>' +
      '<circle cx="32.7" cy="39.1" r="1.1" fill="#FBF9F4"/>' +
      '<circle cx="40.2" cy="39.6" r="2.4" fill="#2B2B2E"/>' +
      '<circle cx="40.1" cy="39.5" r="1.0" fill="#FBF9F4"/>' +
      // White badger head & snout
      '<ellipse cx="37.2" cy="45.8" rx="8.6" ry="6.5" fill="#FBF9F4"/>' +
      // Iconic black badger face stripes
      '<path d="M31.6 40.3 Q34.2 44.5 34.4 49.2 Q36.1 49.2 36.2 45.2 Q35.6 41.8 33.4 39.8 Z" fill="#232427"/>' +
      '<path d="M39.3 40.2 Q41.5 43.8 41.7 48.2 Q43.3 48.2 43.2 44.4 Q42.4 41.4 40.7 39.9 Z" fill="#232427"/>' +
      // Friendly eyes
      '<circle cx="34.9" cy="44.8" r="1.05" fill="#111"/>' +
      '<circle cx="35.2" cy="44.4" r="0.35" fill="#FFF"/>' +
      '<circle cx="41.2" cy="44.8" r="1.05" fill="#111"/>' +
      '<circle cx="41.5" cy="44.4" r="0.35" fill="#FFF"/>' +
      // Button nose & gentle smile
      '<ellipse cx="38.6" cy="48.8" rx="1.9" ry="1.3" fill="#222"/>' +
      '<path d="M37.4 50.6 Q38.6 51.6 39.8 50.6" fill="none" stroke="#3A3835" stroke-width="0.8" stroke-linecap="round"/>' +
      // Sleepy eyelids, digging dirt puffs, warm night lantern & Zzz
      '<ellipse class="mdw-tx-lid" cx="34.9" cy="44.8" rx="1.5" ry="1.35" fill="#232427"/>' +
      '<ellipse class="mdw-tx-lid" cx="41.2" cy="44.8" rx="1.5" ry="1.35" fill="#232427"/>' +
      '<g class="mdw-tx-dirt">' +
        '<circle class="mdw-dirt-p mdw-dirt-1" cx="19" cy="55" r="1.4" fill="#8C6239"/>' +
        '<circle class="mdw-dirt-p mdw-dirt-2" cx="25" cy="54" r="1.15" fill="#C49A6C"/>' +
        '<circle class="mdw-dirt-p mdw-dirt-3" cx="35" cy="55" r="1.3" fill="#F2C14E"/>' +
      '</g>' +
      '<circle class="mdw-tx-lantern" cx="47.5" cy="53.5" r="2.1" fill="#FFD97D"/>' +
      '<text class="mdw-tx-z" x="45.5" y="36" font-size="6.5">z</text>' +
      "</g>" +

      // --- CORUJA (Owl, perched calmly beside Texugo at x~67) ---
      '<g class="meadow-coruja">' +
      // Tiny wooden perch / mossy stone
      '<ellipse class="mdw-shadow" cx="67" cy="57.5" rx="10.5" ry="2.8" fill="#2E6128" opacity="0.45"/>' +
      '<path d="M58 55.5 Q67 53 76 55.5 L75 58 Q67 56.5 59 58 Z" fill="#7B5B3E"/>' +
      // Owl rounded feathered body
      '<ellipse cx="67" cy="46.5" rx="8.8" ry="10" fill="#9A6F46"/>' +
      // Wing curves
      '<path class="mdw-owl-wing-l" d="M58.4 44.5 Q57.2 50.5 61.5 54 Q62.5 48.5 61.2 43.8 Z" fill="#7B5533"/>' +
      '<path class="mdw-owl-wing-r" d="M75.6 44.5 Q76.8 50.5 72.5 54 Q71.5 48.5 72.8 43.8 Z" fill="#7B5533"/>' +
      // Cream speckled belly
      '<ellipse cx="67" cy="49.5" rx="5.5" ry="6.2" fill="#EFE0C6"/>' +
      '<path d="M64.2 47.6 Q65.2 48.7 66.2 47.6 M67.8 47.6 Q68.8 48.7 69.8 47.6 M65.8 50.8 Q67 52 68.2 50.8" fill="none" stroke="#A87E56" stroke-width="0.9" stroke-linecap="round"/>' +
      // Ear tufts
      '<path d="M60.2 37.5 L58.8 32.8 L63.5 36.2 Z" fill="#7B5533"/>' +
      '<path d="M73.8 37.5 L75.2 32.8 L70.5 36.2 Z" fill="#7B5533"/>' +
      // Pale heart-shaped facial disc
      '<circle cx="63.8" cy="40.5" r="4.3" fill="#F8EFE0"/>' +
      '<circle cx="70.2" cy="40.5" r="4.3" fill="#F8EFE0"/>' +
      // Expressive amber eyes
      '<circle cx="63.8" cy="40.5" r="2.5" fill="#E8A631"/>' +
      '<circle cx="70.2" cy="40.5" r="2.5" fill="#E8A631"/>' +
      '<circle cx="63.8" cy="40.5" r="1.35" fill="#1C1917"/>' +
      '<circle cx="70.2" cy="40.5" r="1.35" fill="#1C1917"/>' +
      '<circle cx="64.3" cy="39.9" r="0.48" fill="#FFF"/>' +
      '<circle cx="70.7" cy="39.9" r="0.48" fill="#FFF"/>' +
      // Gentle blinking eyelids
      '<rect class="meadow-owl-lid" x="61.1" y="37.8" width="5.4" height="5.4" rx="2.7" fill="#9A6F46"/>' +
      '<rect class="meadow-owl-lid" x="67.5" y="37.8" width="5.4" height="5.4" rx="2.7" fill="#9A6F46"/>' +
      // Golden beak
      '<path d="M65.8 42.2 L68.2 42.2 L67 44.6 Z" fill="#E39D25"/>' +
      // Tiny claws
      '<path d="M63.5 55.2 L63.5 56.8 M65 55.2 L65 56.8 M69 55.2 L69 56.8 M70.5 55.2 L70.5 56.8" stroke="#D89A34" stroke-width="1.1" stroke-linecap="round"/>' +
      '<text class="mdw-owl-z" x="75.5" y="34" font-size="6.5">z</text>' +
      "</g>" +

      '<g class="mdw-fg-grass">' +
      // Foreground swaying grass tufts & tiny buttercups
      '<path class="meadow-blade" d="M8 64 Q6 56 3 52 Q8 55 10 64 Z" fill="#3F7E36"/>' +
      '<path class="meadow-blade meadow-blade-b" d="M13 64 Q14 55 17 51 Q16 57 15 64 Z" fill="#4E9443"/>' +
      '<path class="meadow-blade" d="M49 64 Q48 56 46 53 Q51 56 51 64 Z" fill="#44873B"/>' +
      '<path class="meadow-blade meadow-blade-b" d="M53 64 Q55 56 57 53 Q56 58 55 64 Z" fill="#59A34D"/>' +
      '<path class="meadow-blade" d="M82 64 Q81 55 79 51 Q84 55 85 64 Z" fill="#3F7E36"/>' +
      '<path class="meadow-blade meadow-blade-b" d="M88 64 Q90 56 93 52 Q91 58 90 64 Z" fill="#529B47"/>' +
      '<circle class="mdw-flower" cx="15" cy="59" r="1.4" fill="#FBE274"/>' +
      '<circle class="mdw-flower" cx="52" cy="60" r="1.3" fill="#FFFDF5"/>' +
      '<circle class="mdw-flower" cx="85" cy="59" r="1.4" fill="#FBE274"/>' +
            '</g>' +
"</svg>";

    scene.innerHTML = bgSvg + vignetteSvg;
    header.insertBefore(scene, header.firstChild);
  }

  /* Spaced-out DNA: the SVG is drawn in real CSS pixels of the (possibly
     scrollable) track, so strands and rungs stay crisp and aligned with the
     chapter pills no matter how wide the track becomes. */
  function buildHelixSvg(activeIndex, geneCount, geom) {
    const centers = geom && geom.centers && geom.centers.length
      ? geom.centers
      : centersFor(geneCount || CENTERS.length);
    const svgW = geom && geom.width ? geom.width : W;
    const svgH = geom && geom.height ? geom.height : H;
    const cy = svgH / 2;
    const amp = Math.max(8, Math.min(13.5, svgH / 2 - 4.5));
    const c0 = centers[0];
    SPACING = centers.length > 1 ? (centers[1] - centers[0]) : 56;
    const nodeR = geom && geom.nodeR ? geom.nodeR : 11;
    const lobeHalf = Math.min(SPACING / 2, nodeR + SPACING * 0.32);

    function ph(x) {
      return ((x - c0) / SPACING) * Math.PI + Math.PI / 2;
    }
    function strand(startX, endX, sign, step) {
      const pts = [];
      for (let x = startX; x <= endX + 0.01; x += step) {
        const cx = Math.min(x, endX);
        const y = cy + sign * amp * Math.sin(ph(cx));
        pts.push((pts.length ? "L" : "M") + cx.toFixed(2) + " " + y.toFixed(2));
      }
      return pts.join(" ");
    }

    const svg = el("svg", {
      class: "helix-svg",
      viewBox: "0 0 " + svgW.toFixed(2) + " " + svgH.toFixed(2),
      width: svgW.toFixed(2),
      height: svgH.toFixed(2),
      preserveAspectRatio: "none",
      "aria-hidden": "true",
    });

    // Base-pair rungs: evenly spaced along the whole strand, skipping the
    // stretch hidden behind each chapter pill, so every gap between two
    // pills shows several crisp rungs.
    const rungXs = [];
    const clear = nodeR + 2.5;
    function tryRung(x) {
      if (x < 4 || x > svgW - 4) return;
      for (let i = 0; i < centers.length; i++) {
        if (Math.abs(x - centers[i]) < clear) return;
      }
      const dy = Math.abs(amp * Math.sin(ph(x)));
      if (dy < 2.4) return;
      rungXs.push([x, dy]);
    }
    // Leading tail before the first pill and trailing tail after the last.
    tryRung(c0 - clear - 3);
    tryRung(centers[centers.length - 1] + clear + 3);
    // Base pairs inside every gap between two neighbouring pills: placed at
    // fixed fractions of the gap (away from the crossing point in the middle),
    // so each gap reliably shows rungs at any pitch or node size.
    for (let i = 0; i < centers.length - 1; i++) {
      const a0 = centers[i];
      const span = centers[i + 1] - a0;
      const gapLen = span - 2 * nodeR;
      if (gapLen >= 21) {
        // wide gap: two base pairs on each side of the central crossing
        tryRung(a0 + nodeR + 3.5);
        tryRung(a0 + nodeR + 3.5 + gapLen * 0.2);
        tryRung(a0 + span - nodeR - 3.5 - gapLen * 0.2);
        tryRung(a0 + span - nodeR - 3.5);
      } else {
        // narrow gap: one base pair on each side of the crossing
        tryRung(a0 + nodeR + Math.max(3, gapLen * 0.22));
        tryRung(a0 + span - nodeR - Math.max(3, gapLen * 0.22));
      }
    }
    rungXs.sort(function (p, q) { return p[0] - q[0]; });

    const rungGroup = el("g", { class: "helix-rungs" });
    rungXs.forEach(function (r) {
      rungGroup.appendChild(
        el("line", {
          class: "helix-rung",
          x1: r[0].toFixed(1),
          y1: (cy - r[1] + 1.1).toFixed(1),
          x2: r[0].toFixed(1),
          y2: (cy + r[1] - 1.1).toFixed(1),
        })
      );
    });
    svg.style.setProperty("width", svgW.toFixed(2) + "px", "important");
    svg.appendChild(rungGroup);

    const dA = strand(2, svgW - 2, -1, 2.5);
    const dB = strand(2, svgW - 2, 1, 2.5);
    svg.appendChild(el("path", { class: "helix-strand-b", d: dB }));
    svg.appendChild(el("path", { class: "helix-strand-a", d: dA }));
    svg.appendChild(el("path", { class: "helix-shimmer", d: dA }));

    const lobes = [];
    for (let i = 0; i < centers.length; i++) {
      const cx = centers[i];
      const x0 = Math.max(2, cx - lobeHalf);
      const x1 = Math.min(svgW - 2, cx + lobeHalf);
      const lobe = el("g", {
        class: "helix-lobe" + (i === activeIndex ? " is-active" : ""),
        "data-lobe": i,
      });
      rungXs.forEach(function (r) {
        if (r[0] < x0 || r[0] > x1) return;
        lobe.appendChild(
          el("line", {
            class: "lobe-rung",
            x1: r[0].toFixed(1),
            y1: (cy - r[1] + 1.0).toFixed(1),
            x2: r[0].toFixed(1),
            y2: (cy + r[1] - 1.0).toFixed(1),
          })
        );
      });
      lobe.appendChild(el("path", { class: "lobe-b", d: strand(x0, x1, 1, 2) }));
      lobe.appendChild(el("path", { class: "lobe-a", d: strand(x0, x1, -1, 2) }));
      svg.appendChild(lobe);
      lobes.push(lobe);
    }

    return { svg: svg, lobes: lobes };
  }

  function measureHelixGeometry(nav, links) {
    const navRect = nav.getBoundingClientRect();
    // Track width from the pills themselves: invisible hover capsules or a
    // previously wider SVG must not inflate it (which would fake an overflow).
    let contentRight = 0;
    links.forEach(function (a) {
      contentRight = Math.max(contentRight, a.offsetLeft + a.offsetWidth);
    });
    const padRight = parseFloat(getComputedStyle(nav).paddingRight) || 0;
    const width = Math.max(nav.clientWidth, contentRight + padRight);
    const height = nav.clientHeight || H;
    const centers = [];
    let nodeR = 6;
    links.forEach(function (a) {
      const node = a.querySelector(".helix-node") || a;
      const r = node.getBoundingClientRect();
      centers.push(r.left - navRect.left + nav.scrollLeft + r.width / 2);
      if (r.width) nodeR = Math.max(nodeR, r.width / 2);
    });
    return { centers: centers, width: width, height: height, nodeR: nodeR };
  }

  function updateHelixFades(nav) {
    const max = nav.scrollWidth - nav.clientWidth;
    const scrollable = max > 2;
    nav.classList.toggle("is-scrollable", scrollable);
    nav.classList.toggle("can-scroll-left", scrollable && nav.scrollLeft > 2);
    nav.classList.toggle("can-scroll-right", scrollable && nav.scrollLeft < max - 2);
  }

  function centerActiveGene(nav) {
    const active = nav.querySelector("a.helix-gene.is-active");
    const max = nav.scrollWidth - nav.clientWidth;
    if (active && max > 2) {
      const target = active.offsetLeft + active.offsetWidth / 2 - nav.clientWidth / 2;
      nav.scrollLeft = Math.max(0, Math.min(max, target));
    }
    updateHelixFades(nav);
  }


  /* ==========================================================================
     Chapter Completion Tracking & Unlockable 🍰 Cake Gene (O Jardim Fechado)
     ========================================================================== */
  const VISITED_KEY = "jardim_visited_chapters";
  const BOLO_UNLOCK_KEY = "jardim_bolo_unlocked";
  const ALL_CHAPTER_IDS = [
    "home", "casulo", "jardim", "custodia", "mielina",
    "fidelitas", "tempestade", "ancora", "tronco", "ponte", "origem"
  ];

  function detectChapterId() {
    let p = (location.pathname || "/").replace(/\/index\.html$/, "").replace(/\/$/, "");
    const parts = p.split("/").filter(Boolean);
    let last = parts.length ? parts[parts.length - 1] : "";
    if (!last || last === "en") return "home";
    if (ALL_CHAPTER_IDS.indexOf(last) >= 0) return last;
    if (last === "bolo" || last === "painel" || last === "ressonancia") return last;
    return "home";
  }

  function getVisitedChapters() {
    try {
      const raw = localStorage.getItem(VISITED_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr.filter(function (x) { return typeof x === "string"; }) : [];
    } catch (e) { return []; }
  }

  function isBoloUnlocked() {
    try {
      if (localStorage.getItem(BOLO_UNLOCK_KEY) === "1") return true;
      const visited = getVisitedChapters();
      return ALL_CHAPTER_IDS.every(function (id) { return visited.indexOf(id) >= 0; });
    } catch (e) { return false; }
  }

  function showCakeUnlockToast(isEn) {
    if (document.querySelector(".jardim-cake-toast")) return;
    const toast = document.createElement("div");
    toast.className = "jardim-cake-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    toast.innerHTML =
      '<a class="jardim-cake-toast-link" href="/bolo/">' +
        '<span class="jardim-cake-toast-ico" aria-hidden="true">🍰</span>' +
        '<span class="jardim-cake-toast-txt">' +
          (isEn
            ? '<strong>All chapters walked</strong> — 🍰 unlocked in the DNA header! Click to enter the Closed Garden.'
            : '<strong>Todos os galhos percorridos</strong> — 🍰 abriu no DNA do cabeçalho! Clique para entrar no Jardim Fechado.') +
        '</span>' +
      '</a>' +
      '<button type="button" class="jardim-cake-toast-close" aria-label="Fechar">×</button>';
    document.body.appendChild(toast);
    const closeBtn = toast.querySelector(".jardim-cake-toast-close");
    function dismiss() {
      toast.classList.remove("is-visible");
      setTimeout(function () { if (toast.parentNode) toast.parentNode.removeChild(toast); }, 380);
    }
    if (closeBtn) closeBtn.addEventListener("click", dismiss);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { toast.classList.add("is-visible"); });
    });
    setTimeout(dismiss, 11000);
  }

  function trackChapterVisit() {
    const ch = detectChapterId();
    let wasUnlocked = false;
    try { wasUnlocked = localStorage.getItem(BOLO_UNLOCK_KEY) === "1"; } catch (e) {}

    if (ch === "bolo") {
      try { localStorage.setItem(BOLO_UNLOCK_KEY, "1"); } catch (e) {}
      return { unlocked: true, justUnlocked: false };
    }

    if (ALL_CHAPTER_IDS.indexOf(ch) >= 0) {
      const visited = getVisitedChapters();
      if (visited.indexOf(ch) < 0) {
        visited.push(ch);
        try { localStorage.setItem(VISITED_KEY, JSON.stringify(visited)); } catch (e) {}
      }
      const allDone = ALL_CHAPTER_IDS.every(function (id) { return visited.indexOf(id) >= 0; });
      if (allDone) {
        try { localStorage.setItem(BOLO_UNLOCK_KEY, "1"); } catch (e) {}
        return { unlocked: true, justUnlocked: !wasUnlocked };
      }
    }
    return { unlocked: isBoloUnlocked(), justUnlocked: false };
  }

  function appendCakeGeneIfUnlocked(nav) {
    if (!nav || !isBoloUnlocked()) return;
    if (nav.querySelector('a[data-gene="🍰"]')) {
      nav.classList.add("has-cake-gene");
      return;
    }
    const isEn = nav.getAttribute("data-helix-lang") === "en" || (document.documentElement.lang || "").toLowerCase().indexOf("en") === 0;
    const isBoloPage = detectChapterId() === "bolo";
    const a = document.createElement("a");
    a.href = "/bolo/";
    a.setAttribute("data-gene", "🍰");
    a.setAttribute("data-title", isEn ? "The Closed Garden" : "O Jardim Fechado");
    a.className = "helix-gene helix-gene-cake" + (isBoloPage ? " is-active" : "");
    if (isBoloPage) a.setAttribute("aria-current", "page");
    a.innerHTML = '<span class="helix-node">🍰</span>';
    nav.appendChild(a);
    nav.classList.add("has-cake-gene");
  }

  function enhanceNav(nav) {
    appendCakeGeneIfUnlocked(nav);
    if (nav.dataset.helixReady === "1") return;
    nav.dataset.helixReady = "1";

    const header = nav.closest("header");
    if (header) injectMeadowScene(header);

    const links = Array.prototype.slice.call(nav.querySelectorAll("a[data-gene]"));
    if (!links.length) return;

    let activeIndex = -1;
    links.forEach(function (a, idx) {
      const isCurrent =
        a.getAttribute("aria-current") === "page" || a.classList.contains("is-active");
      if (isCurrent) activeIndex = idx;
    });

    let built = buildHelixSvg(activeIndex, links.length, measureHelixGeometry(nav, links));
    nav.insertBefore(built.svg, nav.firstChild);
    nav.classList.add("helix-spaced");

    // Keep the pixel-space helix aligned after layout shifts (resize,
    // font loading, sky/viewport changes) and refresh the edge fades.
    let relayoutQueued = false;
    function relayout() {
      relayoutQueued = false;
      const fresh = buildHelixSvg(activeIndex, links.length, measureHelixGeometry(nav, links));
      if (built.svg.parentNode) built.svg.parentNode.replaceChild(fresh.svg, built.svg);
      built = fresh;
      links.forEach(function (a, idx) {
        if (a.matches(":hover") && built.lobes[idx]) built.lobes[idx].classList.add("is-hovered");
      });
      updateHelixFades(nav);
    }
    function queueRelayout() {
      if (relayoutQueued) return;
      relayoutQueued = true;
      requestAnimationFrame(relayout);
    }
    nav.__helixRelayout = queueRelayout;
    if (typeof ResizeObserver === "function") {
      const ro = new ResizeObserver(queueRelayout);
      ro.observe(nav);
      links.forEach(function (a) { ro.observe(a); });
    }
    window.addEventListener("resize", queueRelayout);
    window.addEventListener("load", function () { queueRelayout(); centerActiveGene(nav); });
    nav.addEventListener("scroll", function () { updateHelixFades(nav); }, { passive: true });
    requestAnimationFrame(function () {
      relayout();
      centerActiveGene(nav);
      setTimeout(function () { relayout(); centerActiveGene(nav); }, 350);
    });

    links.forEach(function (a, idx) {
      const numeral = a.getAttribute("data-gene") || "";
      const title = a.getAttribute("data-title") || "";
      const locked = a.getAttribute("data-locked") === "true";

      a.classList.add("helix-gene");
      if (idx === activeIndex) a.classList.add("is-active");
      if (idx === 0) a.setAttribute("data-gene-pos", "first");
      else if (idx === links.length - 1) a.setAttribute("data-gene-pos", "last");
      else a.setAttribute("data-gene-pos", "mid");

      a.removeAttribute("title");
      a.setAttribute(
        "aria-label",
        numeral + (title ? " · " + title : "") + (locked ? " (com senha)" : "")
      );

      a.innerHTML =
        '<span class="helix-node" aria-hidden="true">' +
        numeral +
        (locked ? '<span class="helix-lock-pip"></span>' : "") +
        "</span>" +
        '<span class="helix-pop" aria-hidden="true">' +
        '<span class="helix-pop-num">' +
        numeral +
        "</span>" +
        '<span class="helix-pop-dot">·</span>' +
        '<span class="helix-pop-title">' +
        title +
        "</span>" +
        (locked ? lockSvgHtml() : "") +
        "</span>";

      function setHover(on) {
        if (built.lobes[idx]) {
          built.lobes[idx].classList.toggle("is-hovered", on);
        }
      }

      a.addEventListener("mouseenter", function () { setHover(true); });
      a.addEventListener("mouseleave", function () { setHover(false); });
      a.addEventListener("focus", function () { setHover(true); });
      a.addEventListener("blur", function () { setHover(false); });
    });
  }


  /* ---------- Sky modes: Tarde (sunset aurora + red sun) & Noite (zodiac + moon) ---------- */
  const SKY_KEY = "jardim_sky_mode";
  const SKY_MODES = ["manha", "tarde", "noite"];

  function currentSky() {
    const v = document.documentElement.getAttribute("data-sky");
    return SKY_MODES.indexOf(v) >= 0 ? v : "manha";
  }

  function starGlyph(x, y, r, cls, delay) {
    // tiny 4-point glint
    const k = r * 0.32;
    const d =
      "M" + x + " " + (y - r) +
      "Q" + (x + k) + " " + (y - k) + " " + (x + r) + " " + y +
      "Q" + (x + k) + " " + (y + k) + " " + x + " " + (y + r) +
      "Q" + (x - k) + " " + (y + k) + " " + (x - r) + " " + y +
      "Q" + (x - k) + " " + (y - k) + " " + x + " " + (y - r) + "Z";
    return '<path class="zodiac-star ' + cls + '" style="animation-delay:' + delay.toFixed(2) + 's" d="' + d + '"/>';
  }

  // Each constellation: normalized points + connecting segments
  const ZODIAC = [
    { n: "aries", p: [[0.05, 0.78], [0.38, 0.5], [0.66, 0.3], [0.95, 0.22]], l: [[0, 1], [1, 2], [2, 3]], big: [3] },
    { n: "touro", p: [[0.08, 0.08], [0.3, 0.42], [0.5, 0.62], [0.72, 0.5], [0.62, 0.86], [0.95, 0.2]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5]], big: [2] },
    { n: "gemeos", p: [[0.2, 0.08], [0.62, 0.12], [0.26, 0.4], [0.64, 0.44], [0.14, 0.86], [0.4, 0.92], [0.74, 0.84]], l: [[0, 2], [2, 4], [2, 5], [1, 3], [3, 6], [2, 3]], big: [0, 1] },
    { n: "cancer", p: [[0.5, 0.08], [0.52, 0.46], [0.2, 0.8], [0.84, 0.7]], l: [[0, 1], [1, 2], [1, 3]], big: [1] },
    { n: "leao", p: [[0.12, 0.86], [0.4, 0.78], [0.62, 0.5], [0.56, 0.2], [0.8, 0.1], [0.95, 0.3], [0.9, 0.62], [0.66, 0.56]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 2]], big: [0] },
    { n: "virgem", p: [[0.06, 0.3], [0.3, 0.5], [0.52, 0.36], [0.76, 0.52], [0.95, 0.3], [0.5, 0.72], [0.46, 0.96]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6]], big: [5] },
    { n: "libra", p: [[0.1, 0.8], [0.3, 0.4], [0.62, 0.18], [0.9, 0.42], [0.78, 0.84]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]], big: [2] },
    { n: "escorpiao", p: [[0.04, 0.12], [0.14, 0.3], [0.24, 0.2], [0.34, 0.42], [0.46, 0.6], [0.6, 0.76], [0.76, 0.82], [0.9, 0.66], [0.86, 0.46], [0.97, 0.4]], l: [[0, 1], [2, 1], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9]], big: [4] },
    { n: "sagitario", p: [[0.2, 0.3], [0.46, 0.16], [0.74, 0.3], [0.8, 0.62], [0.52, 0.8], [0.22, 0.64], [0.5, 0.46], [0.95, 0.08]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [1, 6], [6, 4], [2, 7]], big: [6] },
    { n: "capricornio", p: [[0.06, 0.2], [0.3, 0.62], [0.56, 0.84], [0.86, 0.6], [0.94, 0.24], [0.62, 0.36]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 2]], big: [0] },
    { n: "aquario", p: [[0.05, 0.3], [0.24, 0.18], [0.4, 0.36], [0.56, 0.22], [0.72, 0.42], [0.9, 0.3], [0.36, 0.7], [0.6, 0.84]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6], [6, 7]], big: [3] },
    { n: "peixes", p: [[0.06, 0.2], [0.2, 0.1], [0.3, 0.26], [0.18, 0.36], [0.4, 0.56], [0.6, 0.72], [0.8, 0.62], [0.94, 0.78], [0.86, 0.94], [0.7, 0.86]], l: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 5]], big: [4] }
  ];

  function zodiacSvg(c, idx) {
    const w = 64, h = 34, pad = 4;
    const X = (p) => pad + p[0] * (w - pad * 2);
    const Y = (p) => pad + p[1] * (h - pad * 2);
    let lines = "";
    c.l.forEach(function (s) {
      lines += '<line x1="' + X(c.p[s[0]]).toFixed(1) + '" y1="' + Y(c.p[s[0]]).toFixed(1) +
        '" x2="' + X(c.p[s[1]]).toFixed(1) + '" y2="' + Y(c.p[s[1]]).toFixed(1) + '"/>';
    });
    let stars = "";
    c.p.forEach(function (p, i) {
      const big = c.big.indexOf(i) >= 0;
      stars += starGlyph(X(p), Y(p), big ? 3.1 : 2.0, big ? "is-bright" : "", -((idx * 0.73 + i * 0.41) % 4.2));
    });
    return '<svg class="zodiac-fig zodiac-' + c.n + '" viewBox="0 0 ' + w + " " + h + '" aria-hidden="true" focusable="false">' +
      '<g class="zodiac-lines">' + lines + "</g>" + stars + "</svg>";
  }

  function skyExtraHtml() {
    let figs = "";
    ZODIAC.forEach(function (c, i) { figs += zodiacSvg(c, i); });
    let ambient = "";
    const amb = [[9, 12], [17, 40], [23, 8], [31, 30], [36, 6], [44, 44], [47, 18], [53, 9], [58, 36], [62, 14], [67, 42], [72, 7], [76, 30], [81, 46], [85, 12], [89, 34], [93, 8], [96, 40], [28, 46], [69, 24], [12, 28], [40, 20]];
    amb.forEach(function (a, i) {
      ambient += '<i class="sky-amb-star" style="left:' + a[0] + '%;top:' + a[1] + '%;animation-delay:-' + ((i * 0.37) % 3.6).toFixed(2) + 's"></i>';
    });
    const flies = [[14, 70], [24, 82], [46, 76], [57, 84], [72, 72], [86, 80], [93, 68]];
    let fire = "";
    flies.forEach(function (f, i) {
      fire += '<i class="sky-firefly" style="left:' + f[0] + '%;top:' + f[1] + '%;animation-delay:-' + (i * 0.9).toFixed(1) + 's"></i>';
    });
    return (
      '<div class="sky-layer sky-tarde-layer">' +
      '<svg class="sky-aurora" viewBox="0 0 1440 64" preserveAspectRatio="none" aria-hidden="true">' +
      "<defs>" +
      '<linearGradient id="skyAur1" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#7CF2C8" stop-opacity="0"/><stop offset="22%" stop-color="#7CF2C8" stop-opacity="0.55"/><stop offset="48%" stop-color="#F7B0D8" stop-opacity="0.5"/><stop offset="74%" stop-color="#9BE7FF" stop-opacity="0.42"/><stop offset="100%" stop-color="#9BE7FF" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="skyAur2" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#FFD58A" stop-opacity="0"/><stop offset="30%" stop-color="#FFC27A" stop-opacity="0.55"/><stop offset="62%" stop-color="#FF8FA8" stop-opacity="0.5"/><stop offset="100%" stop-color="#C9A0FF" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="skyAur3" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#FFE3A6" stop-opacity="0"/><stop offset="50%" stop-color="#FFE3A6" stop-opacity="0.5"/><stop offset="100%" stop-color="#FFB27A" stop-opacity="0"/></linearGradient>' +
      '<filter id="skyAurBlur" x="-5%" y="-40%" width="110%" height="180%"><feGaussianBlur stdDeviation="2.2"/></filter>' +
      "</defs>" +
      '<g filter="url(#skyAurBlur)">' +
      '<path class="sky-aurora-band sky-aurora-a" d="M-60 20 C 160 4, 340 30, 560 14 S 940 2, 1160 18 S 1400 30, 1520 12 L1520 30 C 1400 44, 1200 30, 1000 36 S 620 44, 420 32 S 120 26, -60 38 Z" fill="url(#skyAur1)"/>' +
      '<path class="sky-aurora-band sky-aurora-b" d="M-60 30 C 200 18, 380 40, 640 26 S 1040 16, 1280 32 S 1460 36, 1520 28 L1520 40 C 1300 50, 1080 40, 860 46 S 420 52, 200 42 S -20 44, -60 46 Z" fill="url(#skyAur2)"/>' +
      '<path class="sky-aurora-band sky-aurora-c" d="M-60 40 C 240 32, 460 46, 760 38 S 1180 32, 1520 40 L1520 48 C 1180 52, 900 46, 600 50 S 160 52, -60 48 Z" fill="url(#skyAur3)"/>' +
      "</g></svg></div>" +
      '<div class="sky-layer sky-noite-layer">' +
      '<div class="sky-ambient">' + ambient + "</div>" +
      '<div class="sky-zodiac">' + figs + "</div>" +
      '<div class="sky-fireflies">' + fire + "</div>" +
      "</div>"
    );
  }

  function skyCornerHtml() {
    return (
      '<svg class="sky-corner" viewBox="0 0 108 64" preserveAspectRatio="xMinYMid meet" aria-hidden="true" focusable="false">' +
      "<defs>" +
      '<radialGradient id="skyRedHalo" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#FF7A4A" stop-opacity="0.9"/><stop offset="50%" stop-color="#E8342A" stop-opacity="0.45"/><stop offset="100%" stop-color="#D4262A" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="skyRedCore" cx="38%" cy="35%" r="68%"><stop offset="0%" stop-color="#FF8A5C"/><stop offset="45%" stop-color="#F04438"/><stop offset="100%" stop-color="#B4161C"/></radialGradient>' +
      '<radialGradient id="skyMoonHalo" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#E6EEFF" stop-opacity="0.75"/><stop offset="55%" stop-color="#A9C2F0" stop-opacity="0.28"/><stop offset="100%" stop-color="#A9C2F0" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="skyMoonBody" cx="38%" cy="34%" r="70%"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="60%" stop-color="#EEF1FA"/><stop offset="100%" stop-color="#C9D3EA"/></radialGradient>' +
      '<mask id="skyCrescentMask"><rect x="0" y="0" width="40" height="34" fill="#fff"/><circle cx="18.6" cy="11.2" r="6.6" fill="#000"/></mask>' +
      "</defs>" +
      // Red setting sun (Tarde)
      '<g class="sky-red-sun">' +
      '<circle class="sky-red-halo" cx="15" cy="14" r="18" fill="url(#skyRedHalo)"/>' +
      '<g class="sky-red-rays" stroke="#FF6A3D" stroke-width="1.6" stroke-linecap="round" opacity="0.95">' +
      '<line x1="15" y1="1" x2="15" y2="4.2"/><line x1="15" y1="23.8" x2="15" y2="27"/>' +
      '<line x1="2" y1="14" x2="5.2" y2="14"/><line x1="24.8" y1="14" x2="28" y2="14"/>' +
      '<line x1="5.8" y1="4.8" x2="8" y2="7"/><line x1="22" y1="21" x2="24.2" y2="23.2"/>' +
      '<line x1="24.2" y1="4.8" x2="22" y2="7"/><line x1="8" y1="21" x2="5.8" y2="23.2"/>' +
      "</g>" +
      '<circle cx="15" cy="14" r="7.4" fill="url(#skyRedCore)"/>' +
      '<circle cx="15" cy="14" r="7.4" fill="none" stroke="#FFB08A" stroke-width="0.6" opacity="0.55"/>' +
      "</g>" +
      // Crescent moon (Noite)
      '<g class="sky-moon">' +
      '<circle class="sky-moon-halo" cx="15" cy="14" r="18" fill="url(#skyMoonHalo)"/>' +
      '<circle cx="15" cy="14" r="7.6" fill="url(#skyMoonBody)" mask="url(#skyCrescentMask)"/>' +
      '<circle cx="11.4" cy="16.6" r="1.15" fill="#B9C4DE" opacity="0.75" mask="url(#skyCrescentMask)"/>' +
      '<circle cx="13.2" cy="10.2" r="0.8" fill="#B9C4DE" opacity="0.7" mask="url(#skyCrescentMask)"/>' +
      '<circle cx="10.6" cy="12.4" r="0.55" fill="#B9C4DE" opacity="0.65" mask="url(#skyCrescentMask)"/>' +
      '<path class="sky-moon-spark" d="M25 6.5 Q25.6 8.4 27.5 9 Q25.6 9.6 25 11.5 Q24.4 9.6 22.5 9 Q24.4 8.4 25 6.5Z" fill="#F4F7FF"/>' +
      "</g>" +
      "</svg>"
    );
  }

  function injectSkyExtras(header) {
    const scene = header && header.querySelector(".meadow-scene");
    if (!scene || scene.querySelector(".sky-noite-layer")) return;
    scene.insertAdjacentHTML("beforeend", skyExtraHtml() + skyCornerHtml());
  }

  const SKY_AUTO_KEY = "jardim_sky_auto";
  const SKY_PREV_KEY = "jardim_sky_prev";
  const PAGE_PREV_KEY = "jardim_page_prev";
  const PAGE_DEFAULT_SKY = {
    home: "noite",
    casulo: "tarde",
    jardim: "manha",
    custodia: "tarde",
    mielina: "manha",
    painel: "noite",
    ressonancia: "noite"
  };

  const SKY_LABELS = {
    pt: {
      group: "Horário do céu", manha: "Manhã", tarde: "Tarde", noite: "Noite",
      autoOn: "Auto", autoOff: "Fixo",
      autoTitle: "Troca automática de céu por história (clique para alternar)"
    },
    en: {
      group: "Time of day", manha: "Morning", tarde: "Afternoon", noite: "Night",
      autoOn: "Auto", autoOff: "Fixed",
      autoTitle: "Automatic sky mood per story (click to toggle)"
    }
  };

  const SKY_ICONS = {
    manha:
      '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><g stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><line x1="10" y1="1.6" x2="10" y2="3.6"/><line x1="10" y1="16.4" x2="10" y2="18.4"/><line x1="1.6" y1="10" x2="3.6" y2="10"/><line x1="16.4" y1="10" x2="18.4" y2="10"/><line x1="4.1" y1="4.1" x2="5.5" y2="5.5"/><line x1="14.5" y1="14.5" x2="15.9" y2="15.9"/><line x1="15.9" y1="4.1" x2="14.5" y2="5.5"/><line x1="5.5" y1="14.5" x2="4.1" y2="15.9"/></g><circle cx="10" cy="10" r="3.9" fill="currentColor"/></svg>',
    tarde:
      '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M4.2 13.2a5.8 5.8 0 0 1 11.6 0Z" fill="currentColor"/><g stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><line x1="10" y1="2.2" x2="10" y2="4.2"/><line x1="2.9" y1="6.3" x2="4.5" y2="7.5"/><line x1="17.1" y1="6.3" x2="15.5" y2="7.5"/><line x1="1.8" y1="13.2" x2="3.4" y2="13.2"/><line x1="16.6" y1="13.2" x2="18.2" y2="13.2"/><line x1="2.6" y1="16.8" x2="17.4" y2="16.8"/></g></svg>',
    noite:
      '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M12.6 2.4a7.6 7.6 0 1 0 5 12.9A6.3 6.3 0 0 1 12.6 2.4Z" fill="currentColor"/><path d="M15.6 2.2l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6Z" fill="currentColor"/></svg>',
    auto:
      '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M15.5 7.5A6 6 0 0 0 5.3 5.8M4.5 12.5a6 6 0 0 0 10.2 1.7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M15.8 4.4v3.4h-3.4M4.2 15.6v-3.4h3.4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  function isSkyAuto() {
    try { return localStorage.getItem(SKY_AUTO_KEY) !== "0"; } catch (e) { return true; }
  }
  function setSkyAuto(on) {
    try { localStorage.setItem(SKY_AUTO_KEY, on ? "1" : "0"); } catch (e) {}
    const lang = (document.documentElement.getAttribute("lang") || "pt").toLowerCase().indexOf("en") === 0 ? "en" : "pt";
    const L = SKY_LABELS[lang];
    const btns = document.querySelectorAll(".sky-switch [data-sky-auto]");
    for (let i = 0; i < btns.length; i++) {
      btns[i].setAttribute("aria-pressed", on ? "true" : "false");
      const lbl = btns[i].querySelector(".sky-opt-label");
      if (lbl) lbl.textContent = on ? L.autoOn : L.autoOff;
    }
  }
  function pageDefaultSky() {
    const pg = document.documentElement.getAttribute("data-page") || "home";
    return PAGE_DEFAULT_SKY[pg] || "noite";
  }

  let mascotTimer = 0;
  function triggerMascotTransition(scene) {
    const root = document.documentElement;
    if (mascotTimer) { clearTimeout(mascotTimer); mascotTimer = 0; }
    root.removeAttribute("data-mascot-scene");
    // Force reflow so re-triggering the same animation restarts cleanly
    void root.offsetWidth;
    root.setAttribute("data-mascot-scene", scene);
    mascotTimer = setTimeout(function () {
      root.removeAttribute("data-mascot-scene");
      mascotTimer = 0;
    }, 2350);
  }

  function applySky(mode, persist, animate) {
    if (SKY_MODES.indexOf(mode) < 0) mode = "manha";
    const prev = document.documentElement.getAttribute("data-sky");
    document.documentElement.setAttribute("data-sky", mode);
    if (persist) {
      try { localStorage.setItem(SKY_KEY, mode); } catch (e) {}
    }
    try { sessionStorage.setItem(SKY_PREV_KEY, mode); } catch (e) {}
    const btns = document.querySelectorAll(".sky-switch [data-sky-set]");
    for (let i = 0; i < btns.length; i++) {
      btns[i].setAttribute("aria-pressed", btns[i].getAttribute("data-sky-set") === mode ? "true" : "false");
    }
    if (animate && prev !== mode) {
      triggerMascotTransition("to-" + mode);
    }
  }

  function injectSkySwitch(header) {
    if (!header || header.querySelector(".sky-switch")) return;
    const lang = (document.documentElement.getAttribute("lang") || "pt").toLowerCase().indexOf("en") === 0 ? "en" : "pt";
    const L = SKY_LABELS[lang];
    const group = document.createElement("div");
    group.className = "sky-switch";
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", L.group);
    SKY_MODES.forEach(function (m) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "sky-opt sky-opt-" + m;
      b.setAttribute("data-sky-set", m);
      b.setAttribute("aria-label", L[m]);
      b.setAttribute("title", L[m]);
      b.innerHTML = SKY_ICONS[m] + '<span class="sky-opt-label">' + L[m] + "</span>";
      b.addEventListener("click", function () {
        setSkyAuto(false);
        applySky(m, true, true);
      });
      group.appendChild(b);
    });
    // Compact Auto / Fixo toggle right beside Manhã / Tarde / Noite
    const autoBtn = document.createElement("button");
    autoBtn.type = "button";
    autoBtn.className = "sky-opt sky-opt-auto";
    autoBtn.setAttribute("data-sky-auto", "1");
    autoBtn.setAttribute("aria-label", L.autoTitle);
    autoBtn.setAttribute("title", L.autoTitle);
    const autoInit = isSkyAuto();
    autoBtn.setAttribute("aria-pressed", autoInit ? "true" : "false");
    autoBtn.innerHTML = SKY_ICONS.auto + '<span class="sky-opt-label">' + (autoInit ? L.autoOn : L.autoOff) + "</span>";
    autoBtn.addEventListener("click", function () {
      const next = !isSkyAuto();
      setSkyAuto(next);
      if (next) {
        const target = pageDefaultSky();
        applySky(target, false, true);
        if (document.documentElement.getAttribute("data-sky") === target && !document.documentElement.getAttribute("data-mascot-scene")) {
          triggerMascotTransition("to-" + target);
        }
      }
    });
    group.appendChild(autoBtn);

    group.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const btns = Array.prototype.slice.call(group.querySelectorAll("[data-sky-set]"));
      const i = btns.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      const n = (i + (e.key === "ArrowRight" ? 1 : btns.length - 1)) % btns.length;
      btns[n].focus();
      setSkyAuto(false);
      applySky(btns[n].getAttribute("data-sky-set"), true, true);
    });
    const nav = header.querySelector("nav.helix-nav");
    if (nav && nav.parentNode) nav.parentNode.insertBefore(group, nav.nextSibling);
    else header.appendChild(group);
    applySky(currentSky(), false, false);
  }

  window.addEventListener("storage", function (e) {
    if (e.key === SKY_KEY && !isSkyAuto()) applySky(SKY_MODES.indexOf(e.newValue) >= 0 ? e.newValue : "manha", false, false);
    if (e.key === SKY_AUTO_KEY) setSkyAuto(e.newValue !== "0");
  });

  function loadClippyCompanion() {
    if (window.TexugoClippy || document.querySelector('script[data-texugo-clippy-loader]')) return;
    const sc = document.querySelector('script[src*="helix-nav.js"]');
    const base = sc ? sc.getAttribute("src").split("helix-nav.js")[0] : "/assets/";
    if (!document.querySelector('link[href*="texugo-clippy.css"]')) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = base + "texugo-clippy.css?v=txp3";
      document.head.appendChild(link);
    }
    const s = document.createElement("script");
    s.src = base + "texugo-clippy.js?v=txp3";
    s.defer = true;
    s.setAttribute("data-texugo-clippy-loader", "1");
    document.head.appendChild(s);
  }

  function markPage() {
    const root = document.documentElement;
    if (root.getAttribute("data-page")) return;
    let p = location.pathname.replace(/\/index\.html$/, "").replace(/\/$/, "");
    p = p.split("/").pop();
    const knownPages = ["jardim", "custodia", "mielina", "casulo", "fidelitas", "tempestade", "ancora", "tronco", "ponte", "origem", "painel", "ressonancia", "bolo", "abrir"];
    const pg = knownPages.indexOf(p) >= 0 ? p : "home";
    root.setAttribute("data-page", pg);
  }

  function watchScroll() {
    const root = document.documentElement;
    let ticking = false;
    function update() {
      ticking = false;
      const on = (window.scrollY || window.pageYOffset || 0) > 8;
      if (on) root.setAttribute("data-sky-scrolled", "1");
      else root.removeAttribute("data-sky-scrolled");
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }


  function injectPainelLink(header) {
    if (!header || header.querySelector(".painel-util-link")) return;
    const isPainel = document.documentElement.getAttribute("data-page") === "painel";
    const a = document.createElement("a");
    a.className = "painel-util-link" + (isPainel ? " is-active" : "");
    a.href = "/painel/";
    a.setAttribute("aria-label", "Painel analítico (com senha)");
    a.setAttribute("title", "Painel analítico");
    if (isPainel) a.setAttribute("aria-current", "page");
    a.innerHTML =
      '<svg class="painel-util-ico" viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
      '<rect x="2" y="2" width="5" height="5" rx="1.1" stroke="currentColor" stroke-width="1.35"/>' +
      '<rect x="9" y="2" width="5" height="5" rx="1.1" stroke="currentColor" stroke-width="1.35"/>' +
      '<rect x="2" y="9" width="5" height="5" rx="1.1" stroke="currentColor" stroke-width="1.35"/>' +
      '<circle cx="11.5" cy="11.5" r="2.4" stroke="currentColor" stroke-width="1.35"/>' +
      '</svg>' +
      '<span class="painel-util-lbl">Painel</span>';

    const barR = header.querySelector(".bar-r");
    const topAct = header.querySelector(".top-actions");
    const barAct = header.querySelector(".bar-actions");
    const lockBtn = header.querySelector(":scope > #lockBtn");
    if (barR) {
      barR.insertBefore(a, barR.firstChild);
    } else if (topAct) {
      topAct.insertBefore(a, topAct.firstChild);
    } else if (barAct) {
      barAct.insertBefore(a, barAct.firstChild);
    } else if (lockBtn) {
      header.insertBefore(a, lockBtn);
    } else {
      header.appendChild(a);
    }
  }

  // Ressonância: real link beside the Painel shortcut, on every page that loads this nav.
  function injectRessonanciaLink(header) {
    if (!header || header.querySelector(".ressonancia-util-link")) return;
    const isEn = (document.documentElement.getAttribute("lang") || "pt").toLowerCase().indexOf("en") === 0;
    const a = document.createElement("a");
    a.className = "painel-util-link ressonancia-util-link";
    a.href = "/ressonancia/";
    a.setAttribute("aria-label", isEn ? "Resonance (PT, in progress)" : "Ressonância (em construção)");
    a.setAttribute("title", isEn ? "Resonance (PT)" : "Ressonância");
    a.innerHTML =
      '<svg class="painel-util-ico" viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
      '<circle cx="8" cy="8" r="1.7" fill="currentColor"/>' +
      '<path d="M5.1 5.1a4.1 4.1 0 0 0 0 5.8M10.9 5.1a4.1 4.1 0 0 1 0 5.8" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>' +
      '<path d="M3 3a7 7 0 0 0 0 10M13 3a7 7 0 0 1 0 10" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" opacity=".6"/>' +
      '</svg>' +
      '<span class="painel-util-lbl">' + (isEn ? 'Resonance <small class="util-pt">(PT)</small>' : 'Ressonância') + '</span>';
    const painel = header.querySelector(".painel-util-link");
    if (painel) { painel.parentNode.insertBefore(a, painel); return; }
    const barR = header.querySelector(".bar-r");
    const topAct = header.querySelector(".top-actions");
    const barAct = header.querySelector(".bar-actions");
    if (barR) barR.insertBefore(a, barR.firstChild);
    else if (topAct) topAct.insertBefore(a, topAct.firstChild);
    else if (barAct) barAct.insertBefore(a, barAct.firstChild);
    else header.appendChild(a);
  }

  function injectAbrirLink(header) {
    if (!header || header.querySelector(".abrir-util-link")) return;
    const isAbrir = document.documentElement.getAttribute("data-page") === "abrir";
    const a = document.createElement("a");
    a.className = "painel-util-link abrir-util-link" + (isAbrir ? " is-active" : "");
    a.href = "/abrir/";
    a.setAttribute("aria-label", "Abrir Jardim");
    a.setAttribute("title", "Abrir Jardim");
    if (isAbrir) a.setAttribute("aria-current", "page");
    a.innerHTML =
      '<svg class="painel-util-ico" viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
      '<path d="M2 13h12M3.5 13V6.5L6.5 4v9M12.5 13V6.5L9.5 4v9" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="8" cy="9.5" r="1.1" fill="currentColor"/>' +
      '</svg>' +
      '<span class="painel-util-lbl">Abrir</span>';
    const res = header.querySelector(".ressonancia-util-link") || header.querySelector(".painel-util-link");
    if (res) { res.parentNode.insertBefore(a, res); return; }
    header.appendChild(a);
  }
  function init() {
    markPage();
    const visitState = trackChapterVisit();
    watchScroll();
    // Capture previous story & sky BEFORE injectSkySwitch updates sessionStorage
    let prevSky = null, prevPage = null;
    try {
      prevSky = sessionStorage.getItem(SKY_PREV_KEY);
      prevPage = sessionStorage.getItem(PAGE_PREV_KEY);
    } catch (e) {}
    const navs = document.querySelectorAll("nav.helix-nav");
    for (let i = 0; i < navs.length; i++) enhanceNav(navs[i]);
    const headers = document.querySelectorAll("header.bar, header.topbar");
    for (let h = 0; h < headers.length; h++) {
      injectSkyExtras(headers[h]);
      injectSkySwitch(headers[h]);
      injectPainelLink(headers[h]);
      injectRessonanciaLink(headers[h]);
      injectAbrirLink(headers[h]);
    }
    loadClippyCompanion();
    // Auto-sky per story + Texugo & Coruja transition animation on story change
    const curPage = document.documentElement.getAttribute("data-page") || "home";
    const autoOn = isSkyAuto();
    let targetSky = pageDefaultSky();
    if (!autoOn) {
      try {
        const stored = localStorage.getItem(SKY_KEY);
        if (SKY_MODES.indexOf(stored) >= 0) targetSky = stored;
      } catch (e) {}
    }
    setSkyAuto(autoOn);
    if (prevPage && prevPage !== curPage && prevSky && SKY_MODES.indexOf(prevSky) >= 0 && prevSky !== targetSky) {
      // Morph visibly from previous story's sky into this story's sky with mascot scene
      applySky(prevSky, false, false);
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          applySky(targetSky, false, true);
        });
      });
    } else {
      applySky(targetSky, false, false);
      if (prevPage && prevPage !== curPage) {
        triggerMascotTransition("story-hop");
      }
    }
    try { sessionStorage.setItem(PAGE_PREV_KEY, curPage); } catch (e) {}
    if (visitState && visitState.justUnlocked) {
      const isEn = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;
      showCakeUnlockToast(isEn);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
