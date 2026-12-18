/*
 * The hands of Shiva and Parvati, drawn as vector art in the manner of an
 * Indian miniature: pastel skin with gentle modelling, a fine outline, and
 * jewellery that tells you whose hand it is.
 *
 * Everything is built from one primitive, a tapered stroke along a curve
 * (a "ribbon"), so fingers, palms and forearms share the same hand-drawn
 * taper. The art is laid out in "stage units" around (0, 0), the point
 * where the two hands meet.
 *
 * Three layers, so the meeting is animated by moving whole layers (cheap
 * for a phone) instead of redrawing:
 *   his    Shiva's forearm, open palm and fingers, entering from the left
 *   her    Parvati's hand, resting palm-down on his, entering from the right
 *   thumb  Shiva's thumb, which folds over her fingers: the "hold"
 */
window.Hands = (function () {
  const lerp = (a, b, t) => a + (b - a) * t;
  const r1 = (n) => Math.round(n * 10) / 10;
  const smooth = (t) => t * t * (3 - 2 * t);

  function pt(c, t) {
    const u = 1 - t;
    if (c.length === 2) return [lerp(c[0][0], c[1][0], t), lerp(c[0][1], c[1][1], t)];
    if (c.length === 3) {
      return [
        u * u * c[0][0] + 2 * u * t * c[1][0] + t * t * c[2][0],
        u * u * c[0][1] + 2 * u * t * c[1][1] + t * t * c[2][1],
      ];
    }
    return [
      u * u * u * c[0][0] + 3 * u * u * t * c[1][0] + 3 * u * t * t * c[2][0] + t * t * t * c[3][0],
      u * u * u * c[0][1] + 3 * u * u * t * c[1][1] + 3 * u * t * t * c[2][1] + t * t * t * c[3][1],
    ];
  }

  function curveLength(c) {
    let len = 0, prev = pt(c, 0);
    for (let i = 1; i <= 24; i++) {
      const p = pt(c, i / 24);
      len += Math.hypot(p[0] - prev[0], p[1] - prev[1]);
      prev = p;
    }
    return len;
  }

  const line = (pts) => 'M' + pts.map((p) => r1(p[0]) + ',' + r1(p[1])).join('L');

  /*
   * A tapered stroke along curve c: w0 wide at the start, w1 at the end.
   *   cap   how round the far end is (0 flat, 1 a half-circle)
   *   root  fraction of the length over which the width swells from nothing,
   *         for a part that grows out of another (a thumb out of a palm)
   * Returns the closed outline (d), its upper and lower edges, and "free":
   * the outline from `from` onward, left open at the root, so a finger can
   * be inked without a line across the knuckle it grows from.
   */
  function ribbon(c, w0, w1, o) {
    o = o || {};
    const n = o.n || 26;
    const cap = o.cap === undefined ? 1 : o.cap;
    const len = curveLength(c);
    const capT = cap > 0 ? Math.min(0.45, (cap * w1 * 0.5) / len) : 0;
    const ts = [];
    for (let i = 0; i <= n; i++) ts.push((1 - capT) * i / n);
    if (capT > 0) for (let i = 1; i <= 10; i++) ts.push((1 - capT) + capT * Math.sin((i / 10) * Math.PI / 2));
    const up = [], lo = [];
    ts.forEach((t) => {
      const p = pt(c, t);
      const a = pt(c, Math.max(0, t - 0.004)), b = pt(c, Math.min(1, t + 0.004));
      let dx = b[0] - a[0], dy = b[1] - a[1];
      const l = Math.hypot(dx, dy) || 1;
      dx /= l; dy /= l;
      let w = lerp(w0, w1, o.shape ? o.shape(t) : t) / 2;
      if (capT > 0 && t > 1 - capT) {
        const u = (t - (1 - capT)) / capT;
        w *= Math.sqrt(Math.max(0, 1 - u * u));
      }
      if (o.root && t < o.root) w *= Math.sqrt(smooth(t / o.root));
      up.push([p[0] + dy * w, p[1] - dx * w]);
      lo.push([p[0] - dy * w, p[1] + dx * w]);
    });
    const from = o.from || 0;
    const k = ts.findIndex((t) => t >= from);
    return {
      d: line(up.concat(lo.slice().reverse())) + 'Z',
      free: line(up.slice(k).concat(lo.slice(k).reverse())),
      freeUp: line(up.slice(k)),
      freeLo: line(lo.slice(k)),
      c: c, w0: w0, w1: w1, len: len, shape: o.shape,
    };
  }

  // A point on a ribbon's centre line, with its direction and the two edge points across it.
  function across(rib, t, pad) {
    const p = pt(rib.c, t);
    const a = pt(rib.c, Math.max(0, t - 0.004)), b = pt(rib.c, Math.min(1, t + 0.004));
    let dx = b[0] - a[0], dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    dx /= l; dy /= l;
    const w = lerp(rib.w0, rib.w1, rib.shape ? rib.shape(t) : t) / 2 + (pad || 0);
    return {
      p: p, dir: [dx, dy],
      top: [p[0] + dy * w, p[1] - dx * w],
      bot: [p[0] - dy * w, p[1] + dx * w],
    };
  }

  // A band wrapped round a limb at t: a shallow arc, bowed along the limb to suggest roundness.
  function bandCurve(rib, t, pad, bow) {
    const s = across(rib, t, pad);
    return [s.top, [s.p[0] + s.dir[0] * bow, s.p[1] + s.dir[1] * bow], s.bot];
  }
  function band(rib, t, pad, bow) {
    const c = bandCurve(rib, t, pad, bow === undefined ? 5 : bow);
    return 'M' + r1(c[0][0]) + ',' + r1(c[0][1]) + 'Q' + r1(c[1][0]) + ',' + r1(c[1][1]) + ' ' + r1(c[2][0]) + ',' + r1(c[2][1]);
  }
  function bandPoints(rib, t, pad, bow, count) {
    const c = bandCurve(rib, t, pad, bow);
    const out = [];
    for (let i = 0; i < count; i++) out.push(pt(c, (i + 0.5) / count));
    return out;
  }
  // t for a point `d` units back from the far end of a ribbon.
  const back = (rib, d) => 1 - d / rib.len;

  const P = (d, attrs) => '<path d="' + d + '" ' + attrs + '/>';
  const C = (x, y, r, attrs) => '<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r + '" ' + attrs + '/>';

  let gid = 0;
  // A colour that fades in along a ribbon, from its root to `full` of the way along,
  // so modelling strokes on a finger begin imperceptibly.
  function fadeIn(rib, color, full) {
    const id = 'hf' + (gid++);
    const a = pt(rib.c, 0), b = pt(rib.c, full);
    return {
      def: '<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="' + r1(a[0]) + '" y1="' + r1(a[1]) + '" x2="' + r1(b[0]) + '" y2="' + r1(b[1]) + '">' +
        '<stop offset=".15" stop-color="' + color + '" stop-opacity="0"/><stop offset="1" stop-color="' + color + '" stop-opacity="1"/></linearGradient>',
      ref: 'url(#' + id + ')',
    };
  }
  /*
   * Skin for one ribbon: light along the upper edge, shade along the lower,
   * as a gradient laid across the limb. No blur filters, so it stays crisp
   * and costs a phone nothing.
   */
  function skinFill(rib, skin, at) {
    const id = 'hg' + (gid++);
    const s = across(rib, at === undefined ? 0.5 : at, 0);
    const g = '<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="' + r1(s.top[0]) + '" y1="' + r1(s.top[1]) + '" x2="' + r1(s.bot[0]) + '" y2="' + r1(s.bot[1]) + '">' +
      '<stop offset="0" stop-color="' + skin.light + '"/><stop offset=".3" stop-color="' + skin.base + '"/>' +
      '<stop offset=".62" stop-color="' + skin.base + '"/><stop offset="1" stop-color="' + skin.shade + '"/></linearGradient>';
    return { def: g, fill: 'url(#' + id + ')' };
  }

  // Several overlapping ribbons painted as one shape with a single outline round the lot.
  function limb(ribs, skin) {
    let defs = '', body = '';
    const fills = ribs.map((r) => { if (r.fill) return r.fill; const f = skinFill(r, skin, r.at); defs += f.def; r.fill = f.fill; return f.fill; });
    body += ribs.map((r) => P(r.d, 'fill="' + skin.out + '" stroke="' + skin.out + '" stroke-width="' + skin.line * 2 + '" stroke-linejoin="round"')).join('');
    body += ribs.map((r, i) => P(r.d, 'fill="' + fills[i] + '"')).join('');
    return defs + body;
  }

  /*
   * A finger growing out of a hand. It is filled with the hand's own
   * shading, so there is no seam at the knuckle; inked only where it is
   * free of the hand; and given a little roundness of its own with faint
   * strokes hugging its lower (shade) and upper (light) edges.
   */
  function finger(rib, skin, fill, creases) {
    const id = 'hc' + (gid++);
    const w = Math.max(rib.w0, rib.w1);
    const sh = fadeIn(rib, skin.shade, 0.5), li = fadeIn(rib, skin.light, 0.5);
    let s = sh.def + li.def + '<clipPath id="' + id + '">' + P(rib.d, '') + '</clipPath>';
    s += P(rib.d, 'fill="' + fill + '"');
    s += '<g clip-path="url(#' + id + ')" fill="none" stroke-linecap="round">';
    [0.8, 0.52, 0.26].forEach((k) => {
      s += P(rib.freeLo, 'stroke="' + sh.ref + '" stroke-width="' + r1(w * k) + '" opacity=".2"');
      s += P(rib.freeUp, 'stroke="' + li.ref + '" stroke-width="' + r1(w * k * 0.7) + '" opacity=".24"');
    });
    s += '</g>';
    s += P(rib.free, 'fill="none" stroke="' + skin.out + '" stroke-width="' + r1(skin.line * 0.9) + '" stroke-linejoin="round" stroke-linecap="round"');
    (creases || []).forEach((t) => {
      s += P(band(rib, t, -2.6, 1.8), 'fill="none" stroke="' + skin.out + '" stroke-width=".8" stroke-linecap="round" opacity=".34"');
    });
    return s;
  }

  const SKIN_HIS = { base: '#D3DBF4', shade: '#A9B7E3', light: '#F2F5FE', out: '#7480B6', line: 1.45 };
  const SKIN_HER = { base: '#F8E1D4', shade: '#E7BBA6', light: '#FFF7F1', out: '#B38270', line: 1.35 };
  const GOLD = '#C9A552', GOLD_D = '#9A7A2C', GOLD_L = '#F3E3AC';
  const ROSE = '#B5656B', ROSE_D = '#8E474D', ROSE_L = '#DDA0A4';

  const DEFS =
    '<linearGradient id="hGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + GOLD_L + '"/><stop offset=".45" stop-color="' + GOLD + '"/><stop offset="1" stop-color="' + GOLD_D + '"/></linearGradient>' +
    '<radialGradient id="hBead" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#BC8A6D"/><stop offset=".55" stop-color="#8B5743"/><stop offset="1" stop-color="#633B2D"/></radialGradient>' +
    '<linearGradient id="hSilk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4D3D6"/><stop offset=".5" stop-color="#E5AEB5"/><stop offset="1" stop-color="#D2939D"/></linearGradient>' +
    // A whisper of paper grain over the skin, as on a painted page.
    '<filter id="hGrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.15" numOctaves="2" seed="7"/>' +
    '<feColorMatrix values="0 0 0 0 0.42  0 0 0 0 0.34  0 0 0 0 0.36  0 0 0 -1.3 0.62"/></filter>';

  const goldBand = (d, w) =>
    P(d, 'fill="none" stroke="' + GOLD_D + '" stroke-width="' + (w + 1.4) + '" stroke-linecap="round"') +
    P(d, 'fill="none" stroke="url(#hGold)" stroke-width="' + w + '" stroke-linecap="round"');

  // ---- each hand in its own frame: wrist at (0,0), fingers along +x, far side up ----

  function buildHis() {
    // The forearm meets the hand at a slight angle; the rudraksha sits over the wrist.
    const fore = ribbon([[-1386, 195], [10, 0]], 152, 66, { cap: 0, n: 10 });
    const palm = ribbon([[-10, 0], [54, 1], [120, 0]], 66, 92, { cap: 0.55, shape: (t) => Math.pow(t, 0.7) });
    const thenar = ribbon([[0, 14], [46, 46], [98, 30]], 30, 30, { cap: 1, root: 0.34 });
    // Fingers, palm up and gently cupped: far (little) finger first, near (index) last.
    const K = [[106, -30], [115, -16], [119, -2], [113, 13]];
    const L = [66, 88, 96, 86], W0 = [18, 21, 22, 24], W1 = [13, 14.5, 15, 16], A = [-5, -2, 1, 4];
    const fingers = K.map((k, i) => {
      const a = A[i] * Math.PI / 180;
      const mid = [k[0] + Math.cos(a + 0.05) * L[i] * 0.5, k[1] + Math.sin(a + 0.05) * L[i] * 0.5];
      const tip = [k[0] + Math.cos(a - 0.09) * L[i], k[1] + Math.sin(a - 0.09) * L[i]];
      return ribbon([[k[0] - 11, k[1]], mid, tip], W0[i], W1[i], { cap: 1, from: 0.13 });
    });

    const pf = skinFill(palm, SKIN_HIS, 0.5);
    palm.fill = thenar.fill = pf.fill;
    let s = pf.def + limb([fore, palm, thenar], SKIN_HIS);
    fingers.forEach((f) => { s += finger(f, SKIN_HIS, pf.fill, [0.4, 0.69]); });
    // The lines of the palm.
    const crease = 'fill="none" stroke="' + SKIN_HIS.out + '" stroke-width="1" stroke-linecap="round" opacity=".4"';
    s += P('M26,-26 C54,-14 86,-15 113,-27', crease);
    s += P('M16,-6 C46,5 80,3 108,-8', crease);
    s += P('M34,24 C42,10 62,5 90,11', crease);
    s += '<rect x="-250" y="-70" width="480" height="150" fill="#fff" filter="url(#hGrain)" opacity=".3" clip-path="url(#cHis)"/>';
    s = '<clipPath id="cHis">' + [fore, palm, thenar].concat(fingers).map((r) => P(r.d, '')).join('') + '</clipPath>' + s;

    // Tripundra: three lines of sacred ash across the forearm, and a vermilion dot.
    [58, 67, 76].forEach((d) => {
      s += P(band(fore, back(fore, d), -5.5, 5), 'fill="none" stroke="#FBF9FF" stroke-width="4.3" stroke-linecap="round" opacity=".95"');
    });
    const dot = across(fore, back(fore, 67), 0).p;
    s += C(dot[0] + 3.5, dot[1], 3.3, 'fill="' + ROSE + '"');

    // Rudraksha at the wrist: two strands, knotted with a gold bead.
    [[8, 9], [21, 9]].forEach((row, ri) => {
      const t = back(fore, row[0]);
      s += P(band(fore, t, 3.5, 6), 'fill="none" stroke="#6B3F30" stroke-width="1.5" opacity=".75"');
      bandPoints(fore, t, 3.5, 6, row[1]).forEach((p, i) => {
        const gold = ri === 0 && i === 4;
        s += C(p[0], p[1], gold ? 4.6 : 4.9, gold ? 'fill="url(#hGold)" stroke="' + GOLD_D + '" stroke-width=".8"' : 'fill="url(#hBead)" stroke="#55301F" stroke-width=".7"');
        s += C(p[0] - 1.5, p[1] - 1.7, 1.2, 'fill="' + (gold ? '#FFF6D6' : '#E3BCA2') + '" opacity=".8"');
      });
    });
    // Further up the arm (seen on wide screens): a rudraksha armlet between gold rings.
    [316, 329].forEach((d) => {
      bandPoints(fore, back(fore, d), 3.5, 7, 12).forEach((p) => {
        s += C(p[0], p[1], 5.4, 'fill="url(#hBead)" stroke="#55301F" stroke-width=".7"');
      });
    });
    [303, 342].forEach((d) => { s += goldBand(band(fore, back(fore, d), 3, 7), 5); });
    return s;
  }

  function buildThumb() {
    // Shiva's thumb in its own frame: the joint at (0,0), pointing along +x.
    const th = ribbon([[-16, 3], [30, 8], [70, 1]], 28, 21.5, { cap: 1, root: 0.3, from: 0.26 });
    let s = '<linearGradient id="hThumb" gradientUnits="userSpaceOnUse" x1="-16" y1="0" x2="26" y2="0"><stop offset="0" stop-color="#BCC7EA"/><stop offset="1" stop-color="' + SKIN_HIS.base + '"/></linearGradient>';
    const tsh = fadeIn(th, SKIN_HIS.shade, 0.62), tli = fadeIn(th, SKIN_HIS.light, 0.62);
    s += tsh.def + tli.def + '<clipPath id="cThumb">' + P(th.d, '') + '</clipPath>' + P(th.d, 'fill="url(#hThumb)"');
    s += '<g clip-path="url(#cThumb)" fill="none" stroke-linecap="round">';
    [0.8, 0.52, 0.26].forEach((k) => {
      s += P(th.freeLo, 'stroke="' + tsh.ref + '" stroke-width="' + r1(28 * k) + '" opacity=".22"');
      s += P(th.freeUp, 'stroke="' + tli.ref + '" stroke-width="' + r1(20 * k) + '" opacity=".3"');
    });
    s += '</g>';
    s += P(th.free, 'fill="none" stroke="' + SKIN_HIS.out + '" stroke-width="' + SKIN_HIS.line + '" stroke-linejoin="round" stroke-linecap="round"');
    // The nail, and the crease of the knuckle.
    s += P('M48,-5.5 C56,-8.5 64,-7.5 67.5,-2 C66,3.5 57,5 48,3.2 Z', 'fill="#EDF1FC" stroke="' + SKIN_HIS.out + '" stroke-width=".8"');
    s += P('M27,-5 C30,-1 30,5 28,9', 'fill="none" stroke="' + SKIN_HIS.out + '" stroke-width=".85" opacity=".38" stroke-linecap="round"');
    return s;
  }

  function buildHer() {
    const fore = ribbon([[-1358, 338], [10, 0]], 134, 54, { cap: 0, n: 10 });
    const hand = ribbon([[-10, 0], [48, 1], [104, 4]], 54, 71, { cap: 0.5, shape: (t) => Math.pow(t, 0.8) });
    // Palm down: the little finger is farthest (top), the index nearest (bottom).
    const K = [[91, -23], [100, -12], [104, -0.5], [99, 12]];
    const L = [60, 79, 86, 77], W0 = [15, 17, 18, 20.5], W1 = [9, 10, 10.5, 11], A = [1, 4, 7.5, 11.5];
    const fingers = K.map((k, i) => {
      const a = A[i] * Math.PI / 180;
      const mid = [k[0] + Math.cos(a - 0.09) * L[i] * 0.5, k[1] + Math.sin(a - 0.09) * L[i] * 0.5];
      const tip = [k[0] + Math.cos(a + 0.05) * L[i], k[1] + Math.sin(a + 0.05) * L[i]];
      return ribbon([[k[0] - 11, k[1]], mid, tip], W0[i], W1[i], { cap: 1, from: 0.14 });
    });

    const hf = skinFill(hand, SKIN_HER, 0.5);
    hand.fill = hf.fill;
    let s = hf.def + limb([fore, hand], SKIN_HER);
    fingers.forEach((f) => { s += finger(f, SKIN_HER, hf.fill, [0.43, 0.7]); });
    s += '<rect x="-250" y="-70" width="460" height="140" fill="#fff" filter="url(#hGrain)" opacity=".26" clip-path="url(#cHer)"/>';
    s = '<clipPath id="cHer">' + [fore, hand].concat(fingers).map((r) => P(r.d, '')).join('') + '</clipPath>' + s;

    // Nails, painted a dusty red.
    fingers.forEach((f) => {
      const a = across(f, 0.885, 0), b = across(f, 0.975, 0);
      const w = lerp(f.w0, f.w1, 0.885) * 0.31;
      const nx = a.dir[1], ny = -a.dir[0];
      const d = 'M' + r1(a.p[0] + nx * w) + ',' + r1(a.p[1] + ny * w) +
        'Q' + r1(b.p[0] + nx * w * 0.95) + ',' + r1(b.p[1] + ny * w * 0.95) + ' ' + r1(b.p[0] + a.dir[0] * 2.2) + ',' + r1(b.p[1] + a.dir[1] * 2.2) +
        'Q' + r1(b.p[0] - nx * w * 0.95) + ',' + r1(b.p[1] - ny * w * 0.95) + ' ' + r1(a.p[0] - nx * w) + ',' + r1(a.p[1] - ny * w) + 'Z';
      s += P(d, 'fill="' + ROSE_L + '" stroke="' + ROSE + '" stroke-width=".7"');
    });

    // Mehendi: fine dots trailing down each finger and ringing the medallion.
    const hx = 56, hy = 3;
    let m = '';
    fingers.forEach((f) => {
      [0.22, 0.31, 0.52, 0.61].forEach((t, j) => {
        const q = pt(f.c, t);
        m += C(q[0], q[1], j % 2 ? 1.05 : 1.45, '');
      });
    });
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8 + 0.2;
      m += C(hx + Math.cos(a) * 19.5, hy + Math.sin(a) * 16.5, i % 2 ? 0.9 : 1.3, '');
    }
    s += '<g fill="#A65F4A" opacity=".6">' + m + '</g>';

    // Haath-phool: a ring on the middle finger, chained to a flower medallion, chained to the bangles.
    const ringF = fingers[2];
    s += goldBand(band(ringF, 0.2, 0.7, 2.4), 3.3);
    const rp = pt(ringF.c, 0.2);
    s += C(rp[0] + 1.8, rp[1], 2.9, 'fill="' + ROSE + '" stroke="' + GOLD_D + '" stroke-width=".8"');
    const chain = 'fill="none" stroke="' + GOLD_D + '" stroke-width="1.2" stroke-dasharray="1.5 1.6" stroke-linecap="round"';
    s += P('M' + r1(rp[0] - 3) + ',' + r1(rp[1]) + ' Q' + (hx + 26) + ',' + (hy + 1.5) + ' ' + (hx + 12) + ',' + hy, chain);
    [[-15, -2, -14], [1, 1, 1], [16, 5, 16]].forEach((e) => {
      s += P('M' + (hx - 12) + ',' + hy + ' Q22,' + e[1] + ' 2,' + e[2], chain);
    });
    let med = '';
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4, cx = hx + Math.cos(a) * 8.2, cy = hy + Math.sin(a) * 7.2;
      med += '<ellipse cx="' + r1(cx) + '" cy="' + r1(cy) + '" rx="4.6" ry="2.9" transform="rotate(' + r1(a * 180 / Math.PI) + ' ' + r1(cx) + ' ' + r1(cy) + ')" fill="url(#hGold)" stroke="' + GOLD_D + '" stroke-width=".7"/>';
    }
    med += C(hx, hy, 4.6, 'fill="' + ROSE + '" stroke="' + GOLD_D + '" stroke-width=".9"');
    med += C(hx - 1.3, hy - 1.4, 1.3, 'fill="#F1C7CA" opacity=".9"');
    s += med;

    // Bangles: gold and dusty red, stacked up the wrist, with a broad kada in the middle.
    const stack = [[5, 'gold', 5.4], [12, 'rose', 4.6], [18, 'rose', 4.6], [25.5, 'kada', 8.4], [33, 'rose', 4.6], [39, 'rose', 4.6], [46, 'gold', 5.4]];
    stack.forEach((b) => {
      const t = back(fore, b[0]);
      const d = band(fore, t, 3.4, 6.5);
      if (b[1] === 'rose') {
        s += P(d, 'fill="none" stroke="' + ROSE_D + '" stroke-width="' + (b[2] + 1.2) + '" stroke-linecap="round"');
        s += P(d, 'fill="none" stroke="' + ROSE + '" stroke-width="' + b[2] + '" stroke-linecap="round"');
        s += P(band(fore, back(fore, b[0] - 1.2), -7, 6.5), 'fill="none" stroke="#EBBDC0" stroke-width="1.1" stroke-linecap="round" opacity=".85"');
      } else {
        s += goldBand(d, b[2]);
        if (b[1] === 'kada') {
          bandPoints(fore, t, -1, 6.5, 6).forEach((p) => { s += C(p[0], p[1], 1.9, 'fill="' + ROSE + '" stroke="' + GOLD_D + '" stroke-width=".5"'); });
        } else {
          s += P(d, 'fill="none" stroke="' + GOLD_L + '" stroke-width="1" stroke-dasharray="1.6 3" stroke-linecap="round" opacity=".9"');
        }
      }
    });

    // The silk sleeve with its gold border, further up the arm.
    const e0 = pt(fore.c, back(fore, 270));
    const sleeve = ribbon([[-1358, 338], e0], 176, 112, { cap: 0, n: 8 });
    s += P(sleeve.d, 'fill="url(#hSilk)" stroke="#B9767F" stroke-width="1.4" stroke-linejoin="round"');
    s += goldBand(band(sleeve, 0.9985, 0.5, 7), 7);
    s += P(band(sleeve, 0.9885, 0, 7), 'fill="none" stroke="' + GOLD_D + '" stroke-width="2" stroke-linecap="round"');
    s += P(band(sleeve, 0.981, 0, 7), 'fill="none" stroke="' + GOLD_D + '" stroke-width="1.1" stroke-linecap="round"');
    for (let i = 0; i < 30; i++) {
      const col = Math.floor(i / 3), row = (i % 3) - 1;
      const q = across(sleeve, 0.95 - col * 0.03 - (row ? 0.015 : 0), 0);
      const w = lerp(sleeve.w0, sleeve.w1, 0.9) * 0.3 * row;
      s += C(q.p[0] + q.dir[1] * w, q.p[1] - q.dir[0] * w, 2, 'fill="' + GOLD + '" opacity=".85"');
    }
    return s;
  }

  /*
   * Where each hand sits when they meet, in stage units, and how its own
   * frame is turned. Both arms rise toward the centre, so the joined hands
   * are the crest of a gentle arch.
   */
  const POSE = {
    his: { x: -112, y: 46, rot: -3 },
    her: { x: 118, y: 4, rot: 9 },
    thumb: { x: 34, y: 30, open: 12, closed: -37 }, // joint, in Shiva's frame; angles in degrees
  };
  const BOX = { // each layer's full extent, in stage units: x0, y0, x1, y1
    his: [-1600, -40, 250, 440],
    her: [-120, -110, 1640, 280],
  };

  function mount(root) {
    root.innerHTML = '';
    gid = 0;
    const mk = (name, inner) => {
      const d = document.createElement('div');
      d.className = 'hand hand--' + name;
      d.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>' + DEFS + '</defs>' + inner + '</svg>';
      root.appendChild(d);
      return d;
    };
    const his = mk('his', '<g transform="translate(' + POSE.his.x + ' ' + POSE.his.y + ') rotate(' + POSE.his.rot + ')">' + buildHis() + '</g>');
    const her = mk('her', '<g transform="translate(' + POSE.her.x + ' ' + POSE.her.y + ') scale(-1 1) rotate(' + POSE.her.rot + ')">' + buildHer() + '</g>');
    // The thumb's joint, carried into stage units, so its layer can turn about it.
    const a = POSE.his.rot * Math.PI / 180;
    const jx = POSE.his.x + POSE.thumb.x * Math.cos(a) - POSE.thumb.y * Math.sin(a);
    const jy = POSE.his.y + POSE.thumb.x * Math.sin(a) + POSE.thumb.y * Math.cos(a);
    const thumb = mk('thumb', '<g transform="translate(' + r1(jx) + ' ' + r1(jy) + ') rotate(' + POSE.his.rot + ')">' + buildThumb() + '</g>');
    return { root: root, his: his, her: her, thumb: thumb, joint: [jx, jy], u: 1, reach: 520 };
  }

  /*
   * Size the layers for the screen. u is CSS pixels per stage unit, halfW is
   * half the screen width in pixels. Each layer is cut to what can ever be
   * seen (the arm that stays off-screen is not drawn), so the phone holds
   * small pictures in memory, not metre-long arms.
   */
  function layout(h, u, halfW) {
    h.u = u;
    const seen = (halfW || 600) / u + h.reach + 60;
    const place = (layer, b) => {
      const el = layer.firstChild;
      el.setAttribute('viewBox', b[0] + ' ' + b[1] + ' ' + (b[2] - b[0]) + ' ' + (b[3] - b[1]));
      el.style.left = (b[0] * u) + 'px';
      el.style.top = (b[1] * u) + 'px';
      el.style.width = ((b[2] - b[0]) * u) + 'px';
      el.style.height = ((b[3] - b[1]) * u) + 'px';
    };
    place(h.his, [Math.max(BOX.his[0], -seen), BOX.his[1], BOX.his[2], BOX.his[3]]);
    place(h.her, [BOX.her[0], BOX.her[1], Math.min(BOX.her[2], seen), BOX.her[3]]);
    place(h.thumb, [h.joint[0] - 110, h.joint[1] - 110, h.joint[0] + 110, h.joint[1] + 110]);
  }

  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const clamp01 = (t) => Math.max(0, Math.min(1, t));

  /*
   * approach: 0 (both hands off-screen) to 1 (met).
   * hold: 0 (thumb open) to 1 (thumb folded over her fingers).
   */
  function pose(h, approach, hold) {
    const u = h.u, far = h.reach;
    const p = clamp01(approach), e = easeOut(p);
    // Shiva: glides in from the left, low, and lifts a touch at the end to receive her hand.
    const hx = -(1 - e) * far, hy = (1 - e) * 30 + Math.sin(p * Math.PI) * 5;
    const hr = (1 - e) * 5;
    // Parvati: from the right and above, settling down onto his palm.
    const settle = easeInOut(clamp01((p - 0.7) / 0.3));
    const gx = (1 - e) * (far + 40), gy = -(1 - e) * 60 - (1 - settle) * 18;
    const gr = -(1 - e) * 8 - (1 - settle) * 3;
    const about = (px, py, deg) => 'translate3d(' + r1(px * u) + 'px,' + r1(py * u) + 'px,0) rotate(' + deg + 'deg) translate3d(' + r1(-px * u) + 'px,' + r1(-py * u) + 'px,0) ';
    const move = (x, y) => 'translate3d(' + r1(x * u) + 'px,' + r1(y * u) + 'px,0) ';
    const hisT = move(hx, hy) + about(POSE.his.x, POSE.his.y, hr);
    h.his.style.transform = hisT;
    h.her.style.transform = move(gx, gy) + about(POSE.her.x, POSE.her.y, gr);
    const th = lerp(POSE.thumb.open, POSE.thumb.closed, easeInOut(clamp01(hold)));
    h.thumb.style.transform = hisT + about(h.joint[0], h.joint[1], th);
  }

  return { mount: mount, layout: layout, pose: pose, POSE: POSE };
})();
