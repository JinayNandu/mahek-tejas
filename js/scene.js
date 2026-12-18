/*
 * The riverbank of Kashi at first light, painted as layers of vector art.
 *
 * The scene lives in "world units": a long strip 3000 wide. The sky is at
 * the top, the ghats stand on y = 1500 and meet the Ganga at y = 1560, and
 * the river fills everything below. A camera (x, y, zoom) looks at part of
 * it; layers further away slide more slowly than the ghats as the camera
 * travels, which is what gives the scene its depth.
 *
 * Every layer is its own element, moved only with transforms, so a phone
 * paints each one once and then just slides it.
 */
window.Scene = (function () {
  const X0 = -300, X1 = 2700, HORIZON = 1560, BY = 1500;
  const ANCHOR = 1500;       // where every layer lines up exactly: the sun
  const VIEW_H = 1100;       // world units the screen shows top to bottom
  const SUN = { x: 1500, y: 1474 };

  const layers = [];
  const cam = { x: 800, y: 1400, zoom: 1 };
  let root = null, vw = 0, vh = 0, cover = 1;

  const f = (n) => Math.round(n * 10) / 10;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function mulberry(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  let rnd = mulberry(11);

  // ---- layers ----------------------------------------------------------

  function layer(cls, x0, y0, w, h, kx, html) {
    const el = document.createElement('div');
    el.className = 'layer ' + cls;
    el.style.width = w + 'px';
    el.style.height = h + 'px';
    el.innerHTML = html || '';
    root.appendChild(el);
    layers.push({ el: el, x0: x0, y0: y0, kx: kx, strip: false });
    return el;
  }
  // A band that is the same all the way across (sky, water): only ever moves up and down.
  function strip(cls, y0, h) {
    const el = document.createElement('div');
    el.className = 'strip ' + cls;
    el.style.height = h + 'px';
    root.appendChild(el);
    layers.push({ el: el, x0: 0, y0: y0, kx: 0, strip: true });
    return el;
  }
  const svg = (x0, y0, w, h, inner) =>
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + x0 + ' ' + y0 + ' ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true">' + inner + '</svg>';

  function apply() {
    const s = cover * cam.zoom;
    const cx = vw / 2, cy = vh / 2;
    for (let i = 0; i < layers.length; i++) {
      const L = layers[i];
      const sy = cy + (L.y0 - cam.y) * s;
      if (L.strip) {
        L.el.style.transform = 'translate3d(0,' + sy.toFixed(2) + 'px,0) scale(1,' + s.toFixed(4) + ')';
        continue;
      }
      const fx = ANCHOR + (cam.x - ANCHOR) * L.kx;
      const sx = cx + (L.x0 - fx) * s;
      L.el.style.transform = 'translate3d(' + sx.toFixed(2) + 'px,' + sy.toFixed(2) + 'px,0) scale(' + s.toFixed(4) + ')';
    }
  }

  // ---- the city --------------------------------------------------------

  const T = { line: '#EFE7F5', win: '#8C7AB3', lit: '#FFEBC2', dark: '#9C89BE', gold: '#E8CC90', flag: '#DC9488', flag2: '#E9B872' };
  const TINTS = [['gA', '#BDABD7'], ['gB', '#B2A0CF'], ['gC', '#C6B1D4']];

  function arch(x, y, w, h, fill, op) {
    const r = w / 2;
    return '<path d="M' + f(x) + ',' + f(y + h) + 'V' + f(y + r) + 'a' + f(r) + ',' + f(r) + ' 0 0 1 ' + f(w) + ',0V' + f(y + h) + 'Z" fill="' + fill + '"' + (op ? ' opacity="' + op + '"' : '') + '/>';
  }
  function dome(cx, y, r, fill) {
    return '<path d="M' + f(cx - r) + ',' + f(y) + 'C' + f(cx - r * 1.28) + ',' + f(y - r * 0.95) + ' ' + f(cx - r * 0.42) + ',' + f(y - r * 1.5) + ' ' + f(cx) + ',' + f(y - r * 2.1) +
      'C' + f(cx + r * 0.42) + ',' + f(y - r * 1.5) + ' ' + f(cx + r * 1.28) + ',' + f(y - r * 0.95) + ' ' + f(cx + r) + ',' + f(y) + 'Z" fill="' + fill + '"/>' +
      '<path d="M' + f(cx) + ',' + f(y - r * 2.1) + 'v' + f(-r * 0.8) + '" stroke="' + T.gold + '" stroke-width="1.5"/>' +
      '<circle cx="' + f(cx) + '" cy="' + f(y - r * 2.9) + '" r="1.9" fill="' + T.gold + '"/>';
  }
  // A chhatri: the little domed pavilion that crowns towers and palace corners.
  function kiosk(cx, y, w, c) {
    const h = w * 0.7, r = w / 2;
    return '<rect x="' + f(cx - r - 2) + '" y="' + f(y - 3) + '" width="' + f(w + 4) + '" height="3" fill="' + c + '"/>' +
      '<path d="M' + f(cx - r + 1.5) + ',' + f(y - 3) + 'v' + f(-h) + 'M' + f(cx) + ',' + f(y - 3) + 'v' + f(-h) + 'M' + f(cx + r - 1.5) + ',' + f(y - 3) + 'v' + f(-h) + '" stroke="' + c + '" stroke-width="2.6"/>' +
      '<rect x="' + f(cx - r - 3) + '" y="' + f(y - 6.4 - h) + '" width="' + f(w + 6) + '" height="3.4" fill="' + c + '"/>' +
      dome(cx, y - 6 - h, r * 0.86, c);
  }

  function palace(o) {
    const x = o.x, w = o.w, h = o.h, by = o.by || BY, top = by - h, g = 'url(#' + o.g + ')', c = o.c;
    let s = '<rect x="' + x + '" y="' + top + '" width="' + w + '" height="' + (h + 6) + '" fill="' + g + '"/>';
    const n = Math.max(3, Math.round(w / 15)), sw = w / n;
    let d = 'M' + x + ',' + (top + 0.5);
    for (let i = 0; i < n; i++) d += 'q' + f(sw / 2) + ',-8 ' + f(sw) + ',0';
    s += '<path d="' + d + 'Z" fill="' + c + '"/>';
    s += '<path d="M' + x + ',' + (top + 9) + 'h' + w + 'M' + x + ',' + (top + 12.5) + 'h' + w + '" stroke="' + T.line + '" stroke-width="1" opacity=".75"/>';
    const floors = o.floors || Math.max(1, Math.round((h - 30) / 46));
    const fh = (h - 28) / floors;
    for (let fl = 0; fl < floors; fl++) {
      const base = fl === floors - 1;
      const cols = Math.max(2, Math.floor(w / 27)), gap = w / cols;
      const ww = base ? 13 : 10, wh = Math.min(base ? 30 : 22, fh - 13);
      const wy = top + 22 + fl * fh + (fh - 13 - wh);
      for (let col = 0; col < cols; col++) {
        const lit = rnd() < (base ? 0.34 : 0.17);
        s += arch(x + gap * col + gap / 2 - ww / 2, wy, ww, wh, lit ? T.lit : T.win, lit ? 0 : 0.7);
      }
      if (!base) s += '<path d="M' + x + ',' + f(top + 22 + (fl + 1) * fh - 6) + 'h' + w + '" stroke="' + T.line + '" stroke-width=".9" opacity=".55"/>';
    }
    if (o.turrets) {
      [x + 10, x + w - 10].forEach((cx) => {
        s += '<rect x="' + (cx - 10) + '" y="' + (top - 24) + '" width="20" height="30" fill="' + c + '"/>' + arch(cx - 3.5, top - 17, 7, 13, T.win, 0.7) + kiosk(cx, top - 24, 22, c);
      });
    }
    if (o.balcony) {
      const bx = x + w / 2, byy = top + 24;
      s += '<rect x="' + (bx - 20) + '" y="' + byy + '" width="40" height="34" fill="' + c + '"/>' +
        '<path d="M' + (bx - 26) + ',' + byy + 'q26,-21 52,0Z" fill="' + c + '"/>' +
        arch(bx - 13, byy + 7, 10, 20, T.lit) + arch(bx + 3, byy + 7, 10, 20, T.lit) +
        '<path d="M' + (bx - 24) + ',' + (byy + 34) + 'h48" stroke="' + T.line + '" stroke-width="1.6"/>';
    }
    return s;
  }

  // The curving tower of a north Indian temple, with its ribbed crown, finial and pennant.
  function spire(x, y0, w, th, g, c, flag) {
    const cx = x + w / 2, top = y0 - th;
    let s = '<path d="M' + f(x + 1) + ',' + f(y0) + 'C' + f(x + w * 0.03) + ',' + f(y0 - th * 0.58) + ' ' + f(x + w * 0.28) + ',' + f(top + th * 0.12) + ' ' + f(cx - w * 0.1) + ',' + f(top + 5) +
      'H' + f(cx + w * 0.1) + 'C' + f(x + w * 0.72) + ',' + f(top + th * 0.12) + ' ' + f(x + w * 0.97) + ',' + f(y0 - th * 0.58) + ' ' + f(x + w - 1) + ',' + f(y0) + 'Z" fill="' + g + '"/>';
    s += '<path d="M' + f(cx) + ',' + f(y0) + 'V' + f(top + 8) +
      'M' + f(x + w * 0.27) + ',' + f(y0) + 'C' + f(x + w * 0.27) + ',' + f(y0 - th * 0.6) + ' ' + f(x + w * 0.4) + ',' + f(top + th * 0.14) + ' ' + f(cx - w * 0.04) + ',' + f(top + 8) +
      'M' + f(x + w * 0.73) + ',' + f(y0) + 'C' + f(x + w * 0.73) + ',' + f(y0 - th * 0.6) + ' ' + f(x + w * 0.6) + ',' + f(top + th * 0.14) + ' ' + f(cx + w * 0.04) + ',' + f(top + 8) +
      '" fill="none" stroke="' + T.line + '" stroke-width="1" opacity=".55"/>';
    for (let i = 1; i <= 5; i++) {
      const u = i / 6.4, hw = w * 0.46 * (1 - 0.8 * Math.pow(u, 2.2));
      s += '<path d="M' + f(cx - hw) + ',' + f(y0 - th * u) + 'h' + f(hw * 2) + '" stroke="' + T.line + '" stroke-width=".8" opacity=".4"/>';
    }
    s += '<ellipse cx="' + f(cx) + '" cy="' + f(top + 3) + '" rx="' + f(w * 0.15) + '" ry="' + f(Math.max(3, w * 0.045)) + '" fill="' + c + '"/>';
    s += '<path d="M' + f(cx) + ',' + f(top) + 'v-13" stroke="' + T.gold + '" stroke-width="1.8"/><circle cx="' + f(cx) + '" cy="' + f(top - 3) + '" r="' + f(Math.max(2.4, w * 0.035)) + '" fill="' + T.gold + '"/>';
    if (flag) s += '<path d="M' + f(cx) + ',' + f(top - 13) + 'v-24" stroke="' + T.dark + '" stroke-width="1.1"/><path d="M' + f(cx) + ',' + f(top - 37) + 'l19,5.5 -19,7Z" fill="' + flag + '"/>';
    return s;
  }
  function shikhara(o) {
    const x = o.x, w = o.w, h = o.h, by = o.by || BY, cx = x + w / 2, g = 'url(#' + o.g + ')', c = o.c;
    const bh = Math.min(50, h * 0.2), y0 = by - bh, th = h - bh;
    let s = '';
    if (o.wings) [-1, 1].forEach((k) => { s += spire(cx + k * w * 0.52 - w * 0.21, y0 + 2, w * 0.42, th * 0.56, g, c, false); });
    s += '<rect x="' + f(x - 3) + '" y="' + f(y0) + '" width="' + f(w + 6) + '" height="' + f(bh + 6) + '" fill="' + g + '"/>';
    s += '<path d="M' + f(x - 5) + ',' + f(y0) + 'h' + f(w + 10) + '" stroke="' + T.line + '" stroke-width="1.4" opacity=".8"/>';
    s += arch(cx - Math.min(8, w * 0.11), y0 + bh * 0.28, Math.min(16, w * 0.22), bh * 0.72, o.lit === false ? T.win : T.lit);
    s += spire(x, y0, w, th, g, c, o.flag);
    return s;
  }
  function tower(o) {
    const x = o.x, w = o.w, h = o.h, top = BY - h, c = o.c, g = 'url(#' + o.g + ')';
    let s = '<rect x="' + x + '" y="' + top + '" width="' + w + '" height="' + (h + 6) + '" fill="' + g + '"/>';
    for (let i = 0; i < 4; i++) s += arch(x + w / 2 - 4.5, top + 16 + i * (h - 30) / 4, 9, 16, rnd() < 0.3 ? T.lit : T.win, 0.75);
    s += '<path d="M' + (x - 3) + ',' + top + 'h' + (w + 6) + '" stroke="' + c + '" stroke-width="4"/>';
    s += kiosk(x + w / 2, top - 2, w * 0.82, c);
    return s;
  }

  // The bamboo parasols of the ghat priests.
  function parasol(cx, y, r) {
    return '<path d="M' + cx + ',' + y + 'v' + f(-r * 1.05) + '" stroke="#A996BF" stroke-width="1.4"/>' +
      '<path d="M' + f(cx - r) + ',' + f(y - r * 1.05) + 'q' + r + ',' + f(-r * 0.62) + ' ' + (2 * r) + ',0q' + (-r) + ',' + f(r * 0.2) + ' ' + (-2 * r) + ',0Z" fill="#F4E7D4" stroke="#D9C4A8" stroke-width=".8"/>';
  }
  function person(x, y, h, fill) {
    return '<path d="M' + f(x - h * 0.2) + ',' + y + 'q' + f(h * 0.2) + ',' + f(-h * 1.1) + ' ' + f(h * 0.4) + ',0Z" fill="' + fill + '"/><circle cx="' + x + '" cy="' + f(y - h * 0.8) + '" r="' + f(h * 0.17) + '" fill="' + fill + '"/>';
  }
  function mooredBoat(x, y, w) {
    return '<path d="M' + x + ',' + (y - 5) + 'q' + (w / 2) + ',9 ' + w + ',0l-7,7q' + (-(w / 2 - 7)) + ',6 ' + (-(w - 14)) + ',0Z" fill="#9C88B4"/>' +
      '<path d="M' + (x + 4) + ',' + (y - 3.2) + 'q' + (w / 2 - 4) + ',7 ' + (w - 8) + ',0" fill="none" stroke="#CFC2DE" stroke-width="1"/>';
  }

  function ghats() {
    let s = '<rect x="' + X0 + '" y="' + BY + '" width="' + (X1 - X0) + '" height="72" fill="url(#gStep)"/>';
    for (let i = 0; i < 6; i++) s += '<path d="M' + X0 + ',' + f(BY + 4 + i * 10.5) + 'H' + X1 + '" stroke="#C7B4D3" stroke-width="1.1" opacity=".75"/>';
    // bastions that step out into the river, each with a priest's parasol
    [[330, 96], [865, 80], [1466, 84], [1760, 100], [2210, 90]].forEach((b) => {
      const bx = b[0], bw = b[1];
      s += '<path d="M' + bx + ',' + (BY - 10) + 'h' + bw + 'v54l-10,14h' + (-(bw - 20)) + 'l-10,-14Z" fill="#EADFED"/>';
      s += '<path d="M' + bx + ',' + (BY + 8) + 'h' + bw + 'M' + bx + ',' + (BY + 26) + 'h' + bw + '" stroke="#CDBBD8" stroke-width="1" opacity=".8"/>';
      s += parasol(bx + bw * 0.5, BY - 10, 30);
    });
    [150, 560, 700, 1090, 1330, 1620, 1930, 2040, 2440].forEach((px, i) => { s += parasol(px, BY + 6 + (i % 3) * 9, 20 + (i % 2) * 6); });
    // a few figures at the water, for scale
    const who = ['#A08CBB', '#C08D93', '#8E7BB0', '#B79AA8'];
    [120, 205, 470, 610, 905, 930, 1050, 1180, 1500, 1535, 1810, 1990, 2120, 2290, 2480].forEach((px, i) => {
      s += person(px, BY + 20 + (i % 4) * 10, 13 + (i % 3) * 2, who[i % 4]);
    });
    // rows of lamps along the steps
    let lamps = '';
    for (let x = X0 + 14; x < X1; x += 21 + (rnd() * 10)) {
      const y = BY + 3 + Math.floor(rnd() * 4) * 10.5;
      lamps += '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="4.4" fill="#FFE9B5" opacity=".22"/><circle cx="' + f(x) + '" cy="' + f(y) + '" r="1.5" fill="#FFF3CF"/>';
    }
    s += lamps;
    [[250, 70], [640, 84], [760, 60], [1120, 76], [1570, 70], [1870, 86], [2330, 72]].forEach((b) => { s += mooredBoat(b[0], HORIZON + 4, b[1]); });
    return s;
  }

  function city() {
    rnd = mulberry(11);
    let n = 0;
    const tint = () => { const t = TINTS[n++ % 3]; return { g: t[0], c: t[1] }; };
    const P = (x, w, h, extra) => palace(Object.assign({ x: x, w: w, h: h }, tint(), extra || {}));
    const S = (x, w, h, extra) => shikhara(Object.assign({ x: x, w: w, h: h }, tint(), extra || {}));
    const Tw = (x, w, h) => tower(Object.assign({ x: x, w: w, h: h }, tint()));
    let s = '';
    s += P(-300, 240, 150, { turrets: true });
    s += S(-44, 92, 200);
    s += P(60, 230, 122);
    s += Tw(300, 56, 186);
    s += P(365, 236, 166, { turrets: true, balcony: true });
    s += S(752, 66, 172);
    s += S(625, 120, 288, { wings: true, flag: T.flag });          // the great temple
    s += S(834, 40, 78, { lit: false }) + S(884, 52, 96) + S(944, 36, 70, { lit: false });
    s += P(990, 204, 150, { turrets: true, balcony: true });
    s += Tw(1200, 50, 202);
    s += P(1292, 124, 106);
    // the gap where the sun comes up, kept low: only small shrines
    s += S(1424, 38, 74, { lit: false }) + S(1556, 44, 84);
    s += S(1608, 100, 246, { wings: true, flag: T.flag2 });
    s += P(1716, 250, 156, { turrets: true });
    s += S(1978, 76, 190);
    s += P(2062, 270, 132, { balcony: true });
    s += Tw(2340, 52, 206);
    s += S(2400, 100, 226, { flag: T.flag });
    s += P(2508, 200, 142, { turrets: true });
    s += ghats();
    // the leaning temple at the water's edge, half drowned by the river
    s += '<g transform="rotate(8 1262 1570)">' + shikhara({ x: 1238, w: 48, h: 112, by: 1574, g: 'gB', c: '#B2A0CF', lit: false }) + '</g>';
    return s;
  }

  function farCity() {
    const r = mulberry(21);
    let x = X0 - 40, s = '';
    while (x < X1 + 40) {
      const w = 46 + r() * 104, h = 34 + r() * 86, k = r();
      if (k < 0.4) {
        s += '<path d="M' + f(x) + ',' + HORIZON + 'V' + f(HORIZON - h * 0.3) + 'C' + f(x + w * 0.05) + ',' + f(HORIZON - h * 0.8) + ' ' + f(x + w * 0.35) + ',' + f(HORIZON - h * 1.3) + ' ' + f(x + w / 2) + ',' + f(HORIZON - h * 1.45) +
          'C' + f(x + w * 0.65) + ',' + f(HORIZON - h * 1.3) + ' ' + f(x + w * 0.95) + ',' + f(HORIZON - h * 0.8) + ' ' + f(x + w) + ',' + f(HORIZON - h * 0.3) + 'V' + HORIZON + 'Z"/>';
      } else if (k < 0.62) {
        s += '<rect x="' + f(x) + '" y="' + f(HORIZON - h) + '" width="' + f(w) + '" height="' + f(h) + '"/>' +
          '<path d="M' + f(x + w * 0.3) + ',' + f(HORIZON - h) + 'q' + f(w * 0.2) + ',' + f(-w * 0.42) + ' ' + f(w * 0.4) + ',0Z"/>';
      } else {
        s += '<rect x="' + f(x) + '" y="' + f(HORIZON - h * 0.8) + '" width="' + f(w) + '" height="' + f(h * 0.8) + '"/>';
      }
      x += w * (0.86 + r() * 0.4);
    }
    return '<g fill="#D9CDE8" opacity=".86">' + s + '</g>';
  }

  function farBank() {
    let d = 'M' + X0 + ',' + (HORIZON + 6) + 'V' + (HORIZON - 14);
    for (let x = X0; x <= X1; x += 30) {
      const y = HORIZON - 15 - 7 * Math.sin(x * 0.011) - 5 * Math.sin(x * 0.037 + 1.3) - 3 * Math.sin(x * 0.09);
      d += 'L' + x + ',' + f(y);
    }
    return '<path d="' + d + 'V' + (HORIZON + 6) + 'Z" fill="#EBE0EC"/>';
  }

  // ---- water -----------------------------------------------------------

  function rippleTile(h, count, minW, maxW, sw, seed) {
    const r = mulberry(seed);
    let s = '';
    for (let i = 0; i < count; i++) {
      const y = 4 + r() * (h - 8), w = minW + r() * (maxW - minW), x = r() * 640, light = r() < 0.62;
      const col = light ? 'rgba(255,251,242,.56)' : 'rgba(126,132,196,.26)';
      const one = (ox) => "<path d='M" + f(x + ox) + ',' + f(y) + 'q' + f(w / 2) + ',' + f(-sw * 1.3) + ' ' + f(w) + ",0' stroke='" + col + "' stroke-width='" + sw + "' fill='none' stroke-linecap='round'/>";
      s += one(0);
      if (x + w > 640) s += one(-640);
    }
    return 'url("data:image/svg+xml,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='640' height='" + h + "' viewBox='0 0 640 " + h + "'>" + s + '</svg>') + '")';
  }

  const DIYA =
    '<svg viewBox="-40 -74 80 110" aria-hidden="true">' +
    '<circle cx="0" cy="-22" r="36" fill="url(#dGlow)"/>' +
    '<ellipse cx="0" cy="15" rx="3.2" ry="18" fill="rgba(255,228,172,.4)"/>' +
    '<path d="M-19,-7Q0,12 19,-7Q0,-1 -19,-7Z" fill="#C98A7B" stroke="#A9675C" stroke-width=".8"/>' +
    '<path d="M-19,-7Q0,-13 19,-7Q0,-1 -19,-7Z" fill="#EDC2B1"/>' +
    '<ellipse cx="-7.5" cy="-7.4" rx="3.6" ry="1.7" fill="#F2BC62"/><ellipse cx="6.5" cy="-6.8" rx="3.8" ry="1.8" fill="#E99C8E"/>' +
    '<g class="flame"><path d="M0,-33C6,-22 7.2,-14 0,-8C-7.2,-14 -6,-22 0,-33Z" fill="url(#dFlame)"/>' +
    '<path d="M0,-24C2.6,-19 3,-14 0,-10.5C-3,-14 -2.6,-19 0,-24Z" fill="#FFFCEC"/></g>' +
    '</svg>';

  const BOAT =
    '<svg viewBox="-140 -92 280 160" width="280" height="160" style="position:absolute;left:-140px;top:-92px;overflow:visible" aria-hidden="true">' +
    '<g opacity=".2" transform="matrix(1 0 0 -.7 0 20)"><path d="M-112,-12Q0,26 112,-12L100,2Q0,34 -100,2Z" fill="#7E6C99"/></g>' +
    '<path d="M-34,-6V-48M34,-6V-48" stroke="#8A78A4" stroke-width="2.4"/>' +
    '<path d="M-48,-46Q0,-70 48,-46L44,-40Q0,-60 -44,-40Z" fill="#D2ADB6"/>' +
    '<path d="M-44,-40q5.5,7 11,0q5.5,7 11,0q5.5,7 11,0q5.5,7 11,0q5.5,7 11,0q5.5,7 11,0q5.5,7 11,0q5.5,7 11,0" fill="none" stroke="#B88C97" stroke-width="1.4"/>' +
    '<path d="M-74,-8q4,-22 8,0Z" fill="#7C6A95"/><circle cx="-70" cy="-25" r="4.4" fill="#7C6A95"/>' +
    '<path d="M-62,-12L-128,24" stroke="#7C6A95" stroke-width="2.2" stroke-linecap="round"/>' +
    '<path d="M-112,-12Q0,26 112,-12L100,2Q0,34 -100,2Z" fill="#8F7CA8"/>' +
    '<path d="M-108,-10Q0,24 108,-10" fill="none" stroke="#C7B8D8" stroke-width="1.4"/>' +
    '<path d="M-90,-2Q0,24 90,-2" fill="none" stroke="#F0C06A" stroke-width="2.2" stroke-dasharray="1 6" stroke-linecap="round"/>' +
    '<path d="M88,-9V-44" stroke="#8A78A4" stroke-width="1.8"/>' +
    '<circle cx="88" cy="-48" r="17" fill="url(#dGlow)"/><rect x="84.5" y="-54" width="7" height="11" rx="2" fill="#FFEDC4" stroke="#C9A552" stroke-width=".8"/>' +
    '</svg>';

  function birds() {
    const spots = [[20, 60, 0.9], [62, 34, 0.72], [104, 70, 0.8], [150, 44, 0.62], [196, 82, 0.74], [236, 52, 0.56], [270, 92, 0.5]];
    let s = '';
    spots.forEach((b, i) => {
      s += '<g transform="translate(' + b[0] + ' ' + b[1] + ') scale(' + b[2] + ')"><path class="bird" style="animation-delay:' + f(-i * 0.17) + 's" d="M-12,0Q-6,-9 0,0Q6,-9 12,0" fill="none" stroke="#9989B7" stroke-width="1.9" stroke-linecap="round"/></g>';
    });
    return '<div class="flock"><svg viewBox="0 0 300 120" width="300" height="120" style="overflow:visible" aria-hidden="true">' + s + '</svg></div>';
  }

  // ---- strings of blossoms across the top of the screen -----------------

  function blossom(cx, cy, r, fill, edge) {
    let s = '';
    for (let i = 0; i < 5; i++) {
      const a = i * 72 - 90;
      const px = cx + Math.cos(a * Math.PI / 180) * r * 0.62, py = cy + Math.sin(a * Math.PI / 180) * r * 0.62;
      s += '<ellipse cx="' + f(px) + '" cy="' + f(py) + '" rx="' + f(r * 0.62) + '" ry="' + f(r * 0.44) + '" transform="rotate(' + a + ' ' + f(px) + ' ' + f(py) + ')" fill="' + fill + '" stroke="' + edge + '" stroke-width=".6"/>';
    }
    return s + '<circle cx="' + cx + '" cy="' + cy + '" r="' + f(r * 0.3) + '" fill="#DDBE74"/>';
  }
  function garland(len, seed) {
    const cx = 20;
    let s = '<path d="M' + cx + ',0V' + len + '" stroke="#C9AE6A" stroke-width="1"/>';
    for (let y = 16, i = seed; y < len - 12; y += 18, i++) {
      if (i % 3 === 1) s += '<ellipse cx="' + cx + '" cy="' + y + '" rx="2.7" ry="4.6" fill="#B9C5A8" stroke="#8FA07C" stroke-width=".5"/>';
      else s += blossom(cx, y, 6.6, i % 2 ? '#F7DAD7' : '#FFF7EF', i % 2 ? '#D9A3A6' : '#DDC9B0');
    }
    // a little bell at the end of the string
    s += '<path d="M' + (cx - 7.5) + ',' + (len + 10) + 'q7.5,-17 15,0Z" fill="#D9BC72" stroke="#9A7A2C" stroke-width=".7"/>' +
      '<path d="M' + (cx - 8.5) + ',' + (len + 10) + 'h17" stroke="#9A7A2C" stroke-width="1.5" stroke-linecap="round"/>' +
      '<circle cx="' + (cx - 5) + '" cy="' + (len + 13.4) + '" r="1.6" fill="#C9A552"/><circle cx="' + (cx + 5) + '" cy="' + (len + 13.4) + '" r="1.6" fill="#C9A552"/>' +
      '<circle cx="' + cx + '" cy="' + (len + 15) + '" r="2.6" fill="#B5656B"/>';
    return '<svg viewBox="0 0 40 ' + (len + 20) + '" style="height:' + (len + 20) + 'px" aria-hidden="true">' + s + '</svg>';
  }
  function buildGarlands(el) {
    el.innerHTML = '';
    const count = clamp(Math.round(window.innerWidth / 64) | 1, 7, 21);
    const tall = clamp(window.innerHeight / 844, 0.62, 1.25);
    for (let i = 0; i < count; i++) {
      const u = i / (count - 1);
      const len = Math.round((44 + 132 * Math.pow(Math.abs(2 * u - 1), 1.35)) * tall);
      const g = document.createElement('div');
      g.className = 'garland';
      g.style.left = (5 + u * 90) + '%';
      g.style.animationDuration = (5.4 + (i % 4) * 0.8) + 's';
      g.style.animationDelay = (-(i * 1.3) % 5) + 's';
      g.innerHTML = garland(len, i);
      el.appendChild(g);
    }
  }

  // ---- put it all together ---------------------------------------------

  function build(worldEl, garlandsEl) {
    root = worldEl;
    root.innerHTML =
      '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
      '<radialGradient id="dGlow"><stop offset="0" stop-color="#FFE6A8" stop-opacity=".85"/><stop offset=".4" stop-color="#FFD98F" stop-opacity=".32"/><stop offset="1" stop-color="#FFD98F" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="dFlame" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9A6"/><stop offset=".6" stop-color="#F9C567"/><stop offset="1" stop-color="#F0A259"/></linearGradient>' +
      '</defs></svg>';
    layers.length = 0;

    strip('strip--sky', -400, 2020);

    // the sun: rays, halo and disc
    let rays = '';
    for (let i = 0; i < 18; i++) {
      const a = i * 20, hw = i % 2 ? 2.1 : 3.6;
      const p = (deg, r) => f(Math.cos(deg * Math.PI / 180) * r) + ',' + f(Math.sin(deg * Math.PI / 180) * r);
      rays += '<path d="M0,0L' + p(a - hw, 600) + 'L' + p(a + hw, 600) + 'Z"/>';
    }
    layer('sun', SUN.x - 600, SUN.y - 600, 1200, 1200, 0.12,
      '<div class="sun__rays">' + svg(-600, -600, 1200, 1200,
        '<defs><radialGradient id="rayG" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="600"><stop offset=".1" stop-color="#FFF3D2" stop-opacity="0"/><stop offset=".2" stop-color="#FFF3D2" stop-opacity=".9"/><stop offset="1" stop-color="#FFF3D2" stop-opacity="0"/></radialGradient></defs><g fill="url(#rayG)">' + rays + '</g>') +
      '</div><div class="sun__halo"></div><div class="sun__disc"></div>');

    // soft cloud over the sky
    let puffs = '';
    [[40, 60, 620, 120], [760, 190, 520, 96], [1340, 40, 700, 130], [2020, 170, 560, 100], [2520, 70, 480, 110], [400, 300, 460, 80], [1700, 320, 520, 84]].forEach((p, i) => {
      puffs += '<div class="puff" style="left:' + p[0] + 'px;top:' + p[1] + 'px;width:' + p[2] + 'px;height:' + p[3] + 'px;animation-duration:' + (40 + i * 7) + 's;animation-delay:' + (-i * 9) + 's"></div>';
    });
    layer('clouds', X0, 880, X1 - X0, 440, 0.24, puffs);

    layer('farbank', X0, 1520, X1 - X0, 50, 0.36, svg(X0, 1520, X1 - X0, 50, farBank()));
    layer('farcity', X0, 1380, X1 - X0, 186, 0.62, svg(X0, 1380, X1 - X0, 186, farCity()));

    strip('strip--water', HORIZON, 760);

    layer('city', X0, 1150, X1 - X0, 440, 1, svg(X0, 1150, X1 - X0, 440,
      '<defs>' +
      '<linearGradient id="gA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D8C6E1"/><stop offset="1" stop-color="#B5A3D2"/></linearGradient>' +
      '<linearGradient id="gB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFC0E3"/><stop offset="1" stop-color="#AB9BCB"/></linearGradient>' +
      '<linearGradient id="gC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DFCBDD"/><stop offset="1" stop-color="#BDA7CC"/></linearGradient>' +
      '<linearGradient id="gStep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8DBEA"/><stop offset="1" stop-color="#D5C4DD"/></linearGradient>' +
      '</defs><g id="cityArt">' + city() + '</g>'));

    // the city mirrored in the river, fading with depth
    layer('reflect', X0, HORIZON + 2, X1 - X0, 330, 1, svg(X0, HORIZON + 2, X1 - X0, 330,
      '<defs><linearGradient id="rfFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".4"/><stop offset=".5" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<mask id="rfMask" maskUnits="userSpaceOnUse" x="' + X0 + '" y="' + (HORIZON + 2) + '" width="' + (X1 - X0) + '" height="330"><rect x="' + X0 + '" y="' + (HORIZON + 2) + '" width="' + (X1 - X0) + '" height="330" fill="url(#rfFade)"/></mask></defs>' +
      '<g mask="url(#rfMask)"><use href="#cityArt" transform="matrix(1 0 0 -1 0 ' + (2 * (HORIZON + 4)) + ')"/></g>'));

    strip('strip--haze', 1440, 190);

    // the sun's path on the water
    let glints = '';
    const gr = mulberry(5);
    for (let i = 0; i < 16; i++) {
      const w = 26 + i * 10 + gr() * 14, y = 6 + i * 23 + gr() * 8, h = 2.4 + i * 0.24;
      const x = 240 - w / 2 + (gr() - 0.5) * (18 + i * 6);
      glints += '<i class="glint" style="left:' + f(x) + 'px;top:' + f(y) + 'px;width:' + f(w) + 'px;height:' + f(h) + 'px;animation-delay:' + f(-gr() * 3.4) + 's;animation-duration:' + f(2.6 + gr() * 2) + 's"></i>';
    }
    layer('sunpath', SUN.x - 240, HORIZON + 6, 480, 400, 0.12, glints);

    // ripples: three bands, nearer ones larger and quicker
    [[HORIZON + 6, 90, 34, 14, 40, 1.4, 31, 1.0, ''], [HORIZON + 80, 170, 42, 26, 70, 1.9, 32, 1.12, ' ripples--b'], [HORIZON + 230, 380, 54, 40, 120, 2.1, 33, 1.3, ' ripples--c']].forEach((b) => {
      const el = layer('water', -1200, b[0], 5000, b[1], b[7], '');
      const band = document.createElement('div');
      band.className = 'ripples' + b[8];
      band.style.width = '5640px';
      band.style.backgroundImage = rippleTile(b[1], b[2], b[3], b[4], b[5], b[6]);
      el.appendChild(band);
    });

    // diyas set afloat on the river
    [[640, 1632, 0.5], [846, 1694, 0.68], [1004, 1648, 0.5], [1150, 1764, 0.86], [930, 1850, 1.08], [1318, 1688, 0.6],
      [1436, 1806, 0.96], [1572, 1658, 0.54], [1668, 1752, 0.8], [760, 1946, 1.3], [1262, 1962, 1.36], [1820, 1722, 0.7], [520, 1770, 0.82]].forEach((d, i) => {
      const k = 1 + (d[1] - HORIZON) / 700 * 0.62;
      layer('float', d[0], d[1], 1, 1, k,
        '<div class="diya"><div class="diya__drift" style="animation-duration:' + (56 + (i * 13) % 40) + 's;animation-delay:' + (-(i * 17) % 50) + 's">' +
        '<div class="diya__bob" style="animation-delay:' + f(-(i * 0.7) % 4.6) + 's"><div style="transform:scale(' + d[2] + ')">' + DIYA + '</div></div></div></div>');
    });

    layer('float', 1420, 1716, 1, 1, 1.24, '<div class="boat"><div class="boat__bob">' + BOAT + '</div></div>');

    // mist lying on the water at the foot of the ghats
    let mist = '';
    [[0, 30, 900, 150], [820, 60, 1000, 130], [1700, 20, 1100, 160], [2500, 60, 700, 120]].forEach((p, i) => {
      mist += '<div class="puff" style="left:' + p[0] + 'px;top:' + p[1] + 'px;width:' + p[2] + 'px;height:' + p[3] + 'px;animation-duration:' + (34 + i * 9) + 's;animation-delay:' + (-i * 11) + 's"></div>';
    });
    layer('mist', X0 - 200, 1470, X1 - X0 + 400, 220, 1.1, mist);

    layer('birds', 1250, 1236, 300, 120, 0.3, birds());

    if (garlandsEl) buildGarlands(garlandsEl);
    resize();
  }

  // How far the camera may travel along the ghats on this screen.
  function travel() {
    const half = vw / (2 * cover);
    const lo = X0 + half + 30, hi = X1 - half - 30;
    return { from: clamp(800, lo, hi), to: clamp(1500, lo, hi) };
  }

  function resize() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    cover = Math.max(vh / VIEW_H, vw / 2600);
    apply();
  }

  function look(x, y, zoom) {
    cam.x = x; cam.y = y; cam.zoom = zoom;
    apply();
  }

  return { build: build, resize: resize, look: look, travel: travel, buildGarlands: buildGarlands, cam: cam, KASHI_Y: 1400, HEAVEN_Y: 930 };
})();
