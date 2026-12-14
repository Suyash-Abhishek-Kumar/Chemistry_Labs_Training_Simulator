/* Draws the test tube (or watch glass) as an SVG string from a `vis` object.
 *
 * vis fields (all optional):
 *  view:     'tube' (default) | 'dish'
 *  liquid:   colour of the liquid (null = no liquid)
 *  level:    0..1 fill height (default 0.45)
 *  solid:    colour of solid salt at the bottom
 *  ppt:      colour of a precipitate      pptFaint: lighter ppt
 *  ring:     colour of a ring at the liquid junction (brown ring test)
 *  layered:  draw a denser acid layer at the bottom
 *  layer:    colour of an oily layer floating on top
 *  mirror:   silver mirror on the walls
 *  bubbles:  effervescence
 *  fumes:    colour of fumes leaving the mouth
 *  heat:     burner flame underneath     ice: ice bath
 *  copper:   copper filings at the bottom
 *  rod:      glass rod held near the mouth
 *  smell:    text shown in a "smell" bubble (rendered by app.js)
 */
const Tube = (() => {
  let uid = 0;

  function rnd(seed) { // deterministic pseudo-random so the drawing doesn't jump
    let x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  }

  function tube(v) {
    const id = 't' + (++uid);
    const level = v.level ?? 0.45;
    const bottom = 286, top = 40, inner = 'M74,40 L74,256 A26,26 0 0 0 126,256 L126,40 Z';
    const liqTop = bottom - level * (bottom - top - 20);
    let g = '';

    // liquid
    if (v.liquid) {
      g += `<rect x="60" y="${liqTop}" width="80" height="${bottom - liqTop + 10}" fill="${v.liquid}" clip-path="url(#${id}c)"/>`;
      g += `<ellipse cx="100" cy="${liqTop}" rx="26" ry="3.5" fill="#ffffff" opacity="0.25"/>`;
      if (v.layered) g += `<rect x="60" y="${bottom - 40}" width="80" height="60" fill="rgba(255,255,255,0.18)" clip-path="url(#${id}c)"/>`;
    }
    // oily layer on top
    if (v.layer && v.liquid) {
      g += `<rect x="60" y="${liqTop - 22}" width="80" height="22" fill="${v.layer}" clip-path="url(#${id}c)"/>`;
      g += `<ellipse cx="100" cy="${liqTop - 22}" rx="26" ry="3" fill="#fff" opacity="0.3"/>`;
    }
    // brown ring at junction of the layers
    if (v.ring) {
      g += `<rect x="60" y="${bottom - 46}" width="80" height="10" fill="${v.ring}" clip-path="url(#${id}c)"/>`;
    }
    // solid salt heap
    if (v.solid) {
      g += `<path d="M78,${bottom - 2} Q86,${bottom - 26} 100,${bottom - 24} Q114,${bottom - 26} 122,${bottom - 2} Z" fill="${v.solid}" stroke="rgba(0,0,0,0.25)" stroke-width="1" clip-path="url(#${id}c)"/>`;
      for (let i = 0; i < 7; i++) {
        const x = 84 + rnd(i + 3) * 32, y = bottom - 6 - rnd(i + 11) * 14;
        g += `<rect x="${x}" y="${y}" width="4" height="4" transform="rotate(45 ${x + 2} ${y + 2})" fill="#fff" opacity="0.35"/>`;
      }
    }
    // copper filings
    if (v.copper) {
      for (let i = 0; i < 9; i++) {
        const x = 80 + rnd(i + 21) * 38, y = bottom - 4 - rnd(i + 41) * 10;
        g += `<rect x="${x}" y="${y}" width="7" height="2" transform="rotate(${rnd(i) * 180} ${x} ${y})" fill="#c86b2a"/>`;
      }
    }
    // precipitate
    if (v.ppt) {
      const op = v.pptFaint ? 0.55 : 1;
      g += `<g clip-path="url(#${id}c)" opacity="${op}" class="ppt-in">
        <path d="M60,${bottom - 26} Q80,${bottom - 34} 100,${bottom - 28} Q120,${bottom - 22} 140,${bottom - 30} L140,300 L60,300 Z" fill="${v.ppt}"/>`;
      for (let i = 0; i < 14; i++) {
        const x = 76 + rnd(i + 7) * 48, y = bottom - 30 - rnd(i + 17) * 60;
        g += `<circle cx="${x}" cy="${Math.max(y, liqTop + 6)}" r="${1 + rnd(i) * 1.6}" fill="${v.ppt}" opacity="0.8"/>`;
      }
      g += `</g>`;
    }
    // silver mirror
    if (v.mirror) {
      g += `<path d="${inner}" fill="url(#${id}m)" opacity="0.92"/>`;
    }
    // bubbles
    if (v.bubbles && v.liquid) {
      for (let i = 0; i < 12; i++) {
        const x = 80 + rnd(i + 5) * 40, d = (rnd(i + 9) * 1.6).toFixed(2);
        g += `<circle class="bubble" style="animation-delay:${d}s" cx="${x}" cy="${bottom - 8}" r="${2 + rnd(i) * 2.5}" fill="none" stroke="#fff" stroke-width="1.2" opacity="0.9"/>`;
      }
    }

    // glass outline + shine + rim
    let glass = `<path d="M72,36 L72,256 A28,28 0 0 0 128,256 L128,36" fill="rgba(255,255,255,0.06)" stroke="#cfe3ff" stroke-width="3"/>
      <rect x="80" y="50" width="5" height="200" rx="2.5" fill="#fff" opacity="0.18"/>
      <ellipse cx="100" cy="36" rx="31" ry="5" fill="none" stroke="#cfe3ff" stroke-width="3"/>`;

    // fumes
    let fumes = '';
    if (v.fumes) {
      for (let i = 0; i < 9; i++) {
        const x = 88 + rnd(i + 2) * 24, d = (rnd(i + 31) * 2.4).toFixed(2);
        fumes += `<circle class="fume" style="animation-delay:${d}s" cx="${x}" cy="34" r="${7 + rnd(i) * 6}" fill="${v.fumes}"/>`;
      }
    }
    // glass rod near mouth
    let rod = v.rod ? `<rect x="136" y="-6" width="5" height="70" rx="2.5" transform="rotate(25 138 30)" fill="#e8f4ff" opacity="0.85" stroke="#9bb8d8"/>` : '';

    // heat / ice
    let below = '';
    if (v.heat) {
      below = `<g class="flame"><path d="M100,300 C86,318 92,334 100,338 C108,334 114,318 100,300 Z" fill="#ff9d2e"/>
        <path d="M100,312 C94,322 96,332 100,334 C104,332 106,322 100,312 Z" fill="#ffe27a"/></g>
        <rect x="80" y="338" width="40" height="14" rx="3" fill="#56607a"/>`;
    }
    if (v.ice) {
      below = `<rect x="46" y="200" width="108" height="110" rx="10" fill="rgba(160,220,255,0.25)" stroke="#9fdcff" stroke-width="2"/>
        <rect x="54" y="262" width="18" height="16" rx="3" fill="#e6f7ff" opacity="0.8" transform="rotate(12 63 270)"/>
        <rect x="128" y="250" width="18" height="16" rx="3" fill="#e6f7ff" opacity="0.8" transform="rotate(-10 137 258)"/>
        <rect x="60" y="226" width="14" height="13" rx="3" fill="#e6f7ff" opacity="0.7"/>`;
    }

    return `<svg viewBox="0 -20 200 380" class="tube-svg" role="img" aria-label="Test tube">
      <defs>
        <clipPath id="${id}c"><path d="${inner}"/></clipPath>
        <linearGradient id="${id}m" x1="0" x2="1">
          <stop offset="0" stop-color="#8d99a6"/><stop offset="0.3" stop-color="#f4f7fa"/>
          <stop offset="0.55" stop-color="#b5c0cc"/><stop offset="0.8" stop-color="#ffffff"/><stop offset="1" stop-color="#7b8794"/>
        </linearGradient>
      </defs>
      ${v.ice ? below : ''}
      ${g}${glass}${fumes}${rod}
      ${v.heat ? below : ''}
    </svg>`;
  }

  function dish(v) {
    let crystals = '';
    if (v.solid) {
      for (let i = 0; i < 26; i++) {
        const x = 52 + rnd(i + 1) * 96, y = 176 + rnd(i + 50) * 22 - Math.abs(x - 100) * 0.08;
        const s = 5 + rnd(i + 90) * 7;
        crystals += `<rect x="${x}" y="${y}" width="${s}" height="${s}" transform="rotate(${rnd(i) * 90} ${x} ${y})" fill="${v.solid}" stroke="rgba(0,0,0,0.25)" stroke-width="0.8"/>`;
      }
    }
    const puddle = v.puddle ? `<ellipse cx="100" cy="188" rx="58" ry="10" fill="${v.puddle}" stroke="rgba(255,255,255,0.4)"/>` : '';
    return `<svg viewBox="0 -20 200 380" class="tube-svg" role="img" aria-label="Watch glass">
      <ellipse cx="100" cy="200" rx="84" ry="18" fill="rgba(255,255,255,0.07)" stroke="#cfe3ff" stroke-width="3"/>
      <path d="M16,196 Q100,232 184,196" fill="none" stroke="#cfe3ff" stroke-width="3"/>
      ${puddle}${crystals}
      <text x="100" y="258" text-anchor="middle" fill="#8fa6c8" font-size="12">watch glass</text>
    </svg>`;
  }

  function render(v) {
    v = v || {};
    return v.view === 'dish' ? dish(v) : tube(v);
  }

  function empty() { return tube({ liquid: null }); }

  return { render, empty };
})();
