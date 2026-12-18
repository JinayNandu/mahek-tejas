/*
 * The ornament kit: every decorative drawing on the storybook pages.
 *
 * One hand throughout: fine gold line-work (which draws itself in when a
 * page opens), with soft pastel fills that bloom in behind it. Each event
 * gets its own motif, cut from the same cloth:
 *   toran      a doorway hanging, over the invitation
 *   ganesh     Lord Ganesha in a niche, with henna paisleys
 *   haldi      marigold swags and a brass bowl of turmeric
 *   sangeet    dandiya sticks, music and a night sky
 *   mandap     the wedding canopy, kalash and sacred fire
 */
window.Art = (function () {
  const f = (n) => Math.round(n * 10) / 10;
  const GOLD = '#B8963E', GOLD_L = '#DCC27E', GOLD_D = '#8C6D2A';
  const ROSE = '#B5656B', BLUSH_D = '#D9A3A6', SAGE = '#B8C5A6', SAGE_D = '#8A9B77';

  // Gradients shared by every drawing; placed once in the page.
  const defs =
    '<linearGradient id="aBlush" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBE9E4"/><stop offset="1" stop-color="#EFC1BC"/></linearGradient>' +
    '<linearGradient id="aGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0DDA0"/><stop offset=".5" stop-color="#D2B261"/><stop offset="1" stop-color="#A9872F"/></linearGradient>' +
    '<linearGradient id="aBrass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C9A24F"/><stop offset=".35" stop-color="#F1DC9E"/><stop offset=".7" stop-color="#D4B160"/><stop offset="1" stop-color="#B08C38"/></linearGradient>' +
    '<linearGradient id="aFlame" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#E9937C"/><stop offset=".55" stop-color="#F4C065"/><stop offset="1" stop-color="#FFF0BF"/></linearGradient>' +
    '<linearGradient id="aLav" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EDE5F7"/><stop offset="1" stop-color="#D3C6EA"/></linearGradient>';

  const ink = (d, d0, extra) => '<path class="ink" pathLength="1" d="' + d + '" style="--d:' + (d0 || 0) + '"' + (extra ? ' ' + extra : '') + '/>';
  const tint = (inner, d0) => '<g class="tint" style="--d:' + (d0 || 0) + '">' + inner + '</g>';

  // ---- small motifs ----------------------------------------------------

  function lotus(cx, cy, s, fill, edge) {
    const petal = 'M0,0C-8.5,-9 -9,-25 0,-38C9,-25 8.5,-9 0,0Z';
    let g = '';
    [[-60, 0.72], [60, 0.72], [-31, 0.9], [31, 0.9], [0, 1]].forEach((p) => {
      g += '<path d="' + petal + '" transform="rotate(' + p[0] + ') scale(' + p[1] + ')" fill="' + (fill || 'url(#aBlush)') + '" stroke="' + (edge || BLUSH_D) + '" stroke-width="' + f(0.9 / (s * p[1])) + '"/>';
    });
    g += '<path d="M0,0C-10,3 -19,-1 -25,-10C-15,-10 -6,-6 0,0ZM0,0C10,3 19,-1 25,-10C15,-10 6,-6 0,0Z" fill="' + SAGE + '" stroke="' + SAGE_D + '" stroke-width="' + f(0.7 / s) + '"/>';
    return '<g transform="translate(' + f(cx) + ' ' + f(cy) + ') scale(' + s + ')">' + g + '</g>';
  }

  function marigold(cx, cy, r, cols) {
    cols = cols || ['#F7D98F', '#F2C567', '#E9AF4E'];
    let g = '';
    [[1, 12, 0], [0.68, 9, 18], [0.38, 6, 0]].forEach((ring, i) => {
      const rr = r * ring[0], pr = rr * 0.36;
      for (let j = 0; j < ring[1]; j++) {
        const a = (j / ring[1]) * Math.PI * 2 + ring[2] * Math.PI / 180;
        g += '<circle cx="' + f(cx + Math.cos(a) * (rr - pr * 0.6)) + '" cy="' + f(cy + Math.sin(a) * (rr - pr * 0.6)) + '" r="' + f(pr) + '" fill="' + cols[i] + '" stroke="#CB9A3C" stroke-width=".45"/>';
      }
    });
    return g + '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(r * 0.17) + '" fill="#D9973B"/>';
  }

  function leaf(x, y, len, angle, fill, edge) {
    const w = len * 0.3;
    return '<path d="M0,0C' + f(w) + ',' + f(-len * 0.3) + ' ' + f(w) + ',' + f(-len * 0.75) + ' 0,' + f(-len) + 'C' + f(-w) + ',' + f(-len * 0.75) + ' ' + f(-w) + ',' + f(-len * 0.3) + ' 0,0Z" transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + angle + ')" fill="' + (fill || SAGE) + '" stroke="' + (edge || SAGE_D) + '" stroke-width=".6"/>';
  }

  function sparkle(cx, cy, r, fill) {
    return '<path d="M0,' + (-r) + 'Q0,0 ' + r + ',0Q0,0 0,' + r + 'Q0,0 ' + (-r) + ',0Q0,0 0,' + (-r) + 'Z" transform="translate(' + f(cx) + ' ' + f(cy) + ')" fill="' + (fill || GOLD_L) + '"/>';
  }

  // A little hanging bell, as on the wedding logo.
  function bell(cx, y, s) {
    return '<g transform="translate(' + f(cx) + ' ' + f(y) + ') scale(' + s + ')">' +
      '<path d="M0,0V12" stroke="' + GOLD + '" stroke-width="1"/>' +
      '<path d="M-7.5,24Q0,5 7.5,24Z" fill="url(#aGold)" stroke="' + GOLD_D + '" stroke-width=".7"/>' +
      '<path d="M-8.6,24H8.6" stroke="' + GOLD_D + '" stroke-width="1.5" stroke-linecap="round"/>' +
      '<circle cx="-5" cy="27.6" r="1.6" fill="' + GOLD + '"/><circle cx="5" cy="27.6" r="1.6" fill="' + GOLD + '"/><circle cx="0" cy="29.4" r="2.5" fill="' + ROSE + '"/>' +
      '</g>';
  }

  // A swag of marigolds between two points, sagging by `sag`.
  function swag(x1, y1, x2, y2, sag, count, r) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + sag * 2;
    let s = '';
    for (let i = 0; i <= count; i++) {
      const t = i / count, u = 1 - t;
      const x = u * u * x1 + 2 * u * t * mx + t * t * x2, y = u * u * y1 + 2 * u * t * my + t * t * y2;
      s += i % 2 ? '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r * 0.5) + '" fill="#FFF6EA" stroke="#DDC9B0" stroke-width=".5"/>' : marigold(x, y, r);
    }
    return { line: 'M' + x1 + ',' + y1 + 'Q' + f(mx) + ',' + f(my) + ' ' + x2 + ',' + y2, flowers: s };
  }

  // ---- the frame round every page ---------------------------------------

  /*
   * A double gold line with a cusped arch across the top, after the arch on
   * the wedding logo, and a bell hanging at each shoulder. Drawn for the
   * exact size of the page, so the arch keeps its shape on any screen.
   */
  function archPath(w, h, ox, oy) {
    const ah = Math.min(w * 0.27, 118), hw = w / 2;
    const pts = [[0, 0.86], [0.2, 0.52], [0.5, 0.27], [0.79, 0.135]];
    const L = [];
    let p = [0, 0.86 * ah];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const c = [((a[0] + b[0]) / 2 - 0.075) * hw, ((a[1] + b[1]) / 2 - 0.125) * ah];
      const q = [b[0] * hw, b[1] * ah];
      L.push([p, c, q]);
      p = q;
    }
    L.push([p, [0.9 * hw, 0.125 * ah], [0.955 * hw, 0.05 * ah], [hw, 0]]);
    const P = (q) => f(q[0] + ox) + ',' + f(q[1] + oy);
    const seg = (s) => (s.length === 3 ? 'Q' + P(s[1]) + ' ' + P(s[2]) : 'C' + P(s[1]) + ' ' + P(s[2]) + ' ' + P(s[3]));
    const R = L.slice().reverse().map((s) => s.slice().reverse().map((q) => [w - q[0], q[1]]));
    const k = 9;
    return {
      d: 'M' + f(ox) + ',' + f(oy + h - k) + 'V' + f(oy + 0.86 * ah) + L.map(seg).join('') + R.map(seg).join('') +
        'V' + f(oy + h - k) + 'A' + k + ',' + k + ' 0 0 0 ' + f(ox + w - k) + ',' + f(oy + h) + 'H' + f(ox + k) + 'A' + k + ',' + k + ' 0 0 0 ' + f(ox) + ',' + f(oy + h - k) + 'Z',
      shoulder: oy + 0.86 * ah,
    };
  }
  function frame(w, h) {
    const outer = archPath(w, h, 0, 0), inner = archPath(w - 9, h - 9, 4.5, 4.5);
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' +
      '<path d="' + outer.d + '" fill="none" stroke="' + GOLD + '" stroke-width="1.1"/>' +
      '<path d="' + inner.d + '" fill="none" stroke="' + GOLD_L + '" stroke-width=".8"/>' +
      bell(15, outer.shoulder + 2, 0.78) + bell(w - 15, outer.shoulder + 2, 0.78) +
      '</svg>';
  }

  function rule() {
    return '<svg viewBox="0 0 172 22" aria-hidden="true">' +
      ink('M2,12H58', 1) + ink('M170,12H114', 1) +
      '<g class="tint" style="--d:1"><path d="M64,12l4,-3.4 4,3.4 -4,3.4Z" fill="' + GOLD + '"/><path d="M100,12l4,-3.4 4,3.4 -4,3.4Z" fill="' + GOLD + '"/>' + lotus(86, 18, 0.36) + '</g>' +
      '</svg>';
  }

  // ---- motifs, one per chapter -------------------------------------------

  // A toran: the hanging of mango leaves and marigolds over a doorway that welcomes guests in.
  function toran() {
    let hang = '';
    for (let i = 0; i < 15; i++) {
      const x = 12 + i * 19.7, t = (x - 6) / 288, y = 5 + 26 * t * (1 - t);
      if (i === 7) continue;
      hang += i % 2 ? leaf(x, y + 1.5, 17, 180) : marigold(x, y + 5, 5.4);
    }
    return '<svg viewBox="0 0 300 52" aria-hidden="true">' +
      ink('M6,5Q150,18 294,5') +
      tint(hang + lotus(150, 14, 0.5).replace('scale(0.5)', 'scale(0.5) rotate(180)') + bell(150, 30, 0.6), 1) +
      '</svg>';
  }

  function clapper() {
    return '<svg viewBox="0 0 64 54" aria-hidden="true">' +
      tint('<path d="M9,22H55V48a3,3 0 0 1 -3,3H12a3,3 0 0 1 -3,-3Z" fill="#F7E9E4"/><path d="M8,11L52,3.5 54,14 10,21.5Z" fill="#E9C4C2"/>') +
      ink('M9,22H55V48a3,3 0 0 1 -3,3H12a3,3 0 0 1 -3,-3Z') +
      ink('M8,11L52,3.5 54,14 10,21.5Z') +
      ink('M17,9.5l6,10M28,7.6l6,10M39,5.7l6,10', 2) +
      ink('M16,32H48M16,40H38', 3) +
      '</svg>';
  }

  // Two families, one thread: an unbroken loop with a lotus where it crosses.
  function knot() {
    return '<svg viewBox="0 0 150 34" aria-hidden="true">' +
      ink('M75,17C58,-1 26,0 26,17C26,34 58,35 75,17C92,-1 124,0 124,17C124,34 92,35 75,17Z') +
      ink('M2,17H18M132,17H148', 2) +
      tint('<circle cx="75" cy="17" r="3.4" fill="' + ROSE + '"/><circle cx="75" cy="17" r="5.6" fill="none" stroke="' + GOLD + '" stroke-width=".8"/>', 3) +
      '</svg>';
  }

  // Lord Ganesha in a lamp-lit niche, with mehendi paisleys either side.
  function ganesh() {
    const paisley = 'M0,34C-22,28 -27,2 -12,-15C-1,-28 21,-30 26,-15C29,-5 20,3 11,-1C5,-4 6,-12 12,-12';
    const side = (x, flip) =>
      '<g transform="translate(' + x + ' 92) scale(' + (flip ? -1 : 1) + ' 1)">' +
      tint('<path d="M0,34C-22,28 -27,2 -12,-15C-1,-28 21,-30 26,-15C29,-5 20,3 11,-1C3,-5 -6,6 0,34Z" fill="#E3EAD4" opacity=".9"/>', 2) +
      ink(paisley, 2, 'stroke="#A8785C"') +
      ink('M-2,24C-14,18 -17,2 -8,-9C0,-18 13,-19 17,-11', 4, 'stroke="#A8785C" stroke-width=".9"') +
      tint('<g fill="#A8785C"><circle cx="-4" cy="6" r="1.5"/><circle cx="1" cy="-3" r="1.3"/><circle cx="8" cy="-9" r="1.1"/><circle cx="-7" cy="16" r="1.3"/></g>' +
        leaf(-26, 30, 20, -52) + leaf(-34, 12, 16, -76) + leaf(-30, -8, 14, -108) + leaf(28, 34, 16, 60), 4) +
      ink('M-4,40C-22,36 -36,22 -36,-6', 3, 'stroke="' + SAGE_D + '"') +
      '</g>';
    return '<svg viewBox="0 0 320 150" aria-hidden="true">' +
      tint('<path d="M110,146V72C110,40 160,14 160,14C160,14 210,40 210,72V146Z" fill="url(#aLav)" opacity=".75"/><circle cx="160" cy="84" r="40" fill="#FFF3D6" opacity=".7"/>') +
      ink('M110,146V72C110,40 160,14 160,14C160,14 210,40 210,72V146') +
      ink('M117,146V74C117,46 160,23 160,23C160,23 203,46 203,74V146', 1, 'stroke="' + GOLD_L + '" stroke-width=".9"') +
      ink('M98,146H222M104,149.5H216', 2) +
      '<g transform="translate(160 84)">' +
      tint('<path d="M-17,-12C-40,-34 -60,-6 -44,14C-37,23 -25,20 -19,8Z" fill="#F6D9D4"/><path d="M17,-12C40,-34 60,-6 44,14C37,23 25,20 19,8Z" fill="#F6D9D4"/>' +
        '<path d="M-19,-13C-14,-30 14,-30 19,-13L19,8C19,18 14,25 8,29L14,48C10,44 13,38 19,39C27,41 27,52 17,56C6,60 -5,52 -7,38C-9,27 -18,22 -19,8Z" fill="#FCEDE6"/>' +
        '<path d="M-13,-26L-9,-42 -3,-33 0,-46 3,-33 9,-42 13,-26Z" fill="url(#aGold)"/>', 2) +
      ink('M-17,-12C-40,-34 -60,-6 -44,14C-37,23 -25,20 -19,8', 1) + ink('M17,-12C40,-34 60,-6 44,14C37,23 25,20 19,8', 1) +
      ink('M-19,-13C-14,-30 14,-30 19,-13', 2) +
      ink('M-19,8C-18,22 -9,27 -7,38C-5,52 6,60 17,56C27,52 27,41 19,39C13,38 10,44 14,48', 2) +
      ink('M19,8C19,18 14,25 8,29', 3) +
      ink('M-13,-26L-9,-42 -3,-33 0,-46 3,-33 9,-42 13,-26M-15,-26H15', 3) +
      ink('M-13,-5q4,-4.5 8,0M5,-5q4,-4.5 8,0', 4) + ink('M9,24q9,1 12,9', 4) +
      tint('<circle cx="0" cy="-17" r="2" fill="' + ROSE + '"/><path d="M21,53q4.5,-9 9,0q-4.5,3.4 -9,0Z" fill="#F4CE7A" stroke="' + GOLD_D + '" stroke-width=".6"/><circle cx="0" cy="-50" r="2.2" fill="' + ROSE + '"/>', 5) +
      '</g>' +
      side(62, false) + side(258, true) +
      '</svg>';
  }

  // Marigold swags and a brass bowl of turmeric.
  function haldi() {
    const a = swag(8, 8, 160, 16, 15, 10, 7.2), b = swag(160, 16, 312, 8, 15, 10, 7.2);
    let petals = '';
    [[92, 132, 20], [112, 140, -30], [226, 134, 40], [206, 142, -10], [78, 142, 70], [244, 143, -50]].forEach((p) => {
      petals += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="4.6" ry="2.2" transform="rotate(' + p[2] + ' ' + p[0] + ' ' + p[1] + ')" fill="#F2C567" stroke="#CB9A3C" stroke-width=".4"/>';
    });
    return '<svg viewBox="0 0 320 150" aria-hidden="true">' +
      ink(a.line) + ink(b.line) +
      tint(a.flowers + b.flowers + bell(160, 18, 0.72) + bell(8, 10, 0.62) + bell(312, 10, 0.62), 1) +
      tint('<path d="M112,88C114,116 137,130 160,130C183,130 206,116 208,88Z" fill="url(#aBrass)"/>' +
        '<path d="M141,130H179L186,140H134Z" fill="url(#aBrass)"/>' +
        '<ellipse cx="160" cy="88" rx="48" ry="11" fill="#E3C679"/><ellipse cx="160" cy="88.5" rx="42" ry="8.4" fill="#F4CB52"/>' +
        '<path d="M130,88C140,82 150,90 160,86C172,82 182,90 190,87" fill="none" stroke="#FBE69A" stroke-width="2.2" stroke-linecap="round"/>', 2) +
      ink('M112,88C114,116 137,130 160,130C183,130 206,116 208,88', 2) +
      '<ellipse class="ink" pathLength="1" cx="160" cy="88" rx="48" ry="11" style="--d:2"/>' +
      ink('M141,130H179L186,140H134Z', 3) +
      ink('M112,92c-12,0 -15,14 -4,15M208,92c12,0 15,14 4,15', 3) +
      tint(marigold(98, 124, 11) + marigold(222, 124, 11) + marigold(118, 137, 7.5) + marigold(203, 137, 7.5) + petals +
        leaf(84, 128, 15, -70) + leaf(236, 128, 15, 70), 4) +
      '</svg>';
  }

  // A night of music: dandiya sticks crossed, notes in the air, lights strung overhead.
  function sangeet() {
    const stick = (rot, c1, c2) =>
      '<g transform="translate(160 92) rotate(' + rot + ')">' +
      '<rect x="-66" y="-5" width="132" height="10" rx="5" fill="' + c1 + '" stroke="' + GOLD_D + '" stroke-width=".8"/>' +
      [-46, -30, 30, 46].map((x) => '<rect x="' + (x - 3.5) + '" y="-5" width="7" height="10" fill="' + c2 + '"/>').join('') +
      '<rect x="-12" y="-5" width="24" height="10" fill="url(#aGold)"/>' +
      [-66, 66].map((x) => '<path d="M' + x + ',0l' + (x < 0 ? -12 : 12) + ',-5M' + x + ',0l' + (x < 0 ? -13 : 13) + ',0M' + x + ',0l' + (x < 0 ? -12 : 12) + ',5" stroke="' + ROSE + '" stroke-width="1.3" stroke-linecap="round"/>').join('') +
      '</g>';
    const note = (x, y, s, rot) =>
      '<g transform="translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ') scale(' + s + ')" fill="' + GOLD_D + '">' +
      '<ellipse cx="0" cy="0" rx="5.4" ry="4" transform="rotate(-22)"/><path d="M4.6,-1.4V-26c8,2 11,8 9,15c-1,-6 -4,-8 -7.2,-9V-1Z"/></g>';
    const notes2 = (x, y, s) =>
      '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" fill="' + GOLD_D + '">' +
      '<ellipse cx="0" cy="0" rx="5.2" ry="3.8" transform="rotate(-22)"/><ellipse cx="20" cy="-4" rx="5.2" ry="3.8" transform="rotate(-22)"/>' +
      '<path d="M4.4,-1.2V-25L24.6,-29V-5.4h-1.8V-22.6L6.2,-19V-1Z"/></g>';
    let lights = '';
    for (let i = 0; i < 13; i++) {
      const t = i / 12, u = 1 - t, x = u * u * 6 + 2 * u * t * 160 + t * t * 314, y = u * u * 8 + 2 * u * t * 38 + t * t * 8;
      const c = ['#F7D98F', '#F2CFCB', '#CFE0F2'][i % 3];
      lights += '<circle cx="' + f(x) + '" cy="' + f(y + 5) + '" r="8" fill="' + c + '" opacity=".35"/><circle cx="' + f(x) + '" cy="' + f(y + 5) + '" r="3.3" fill="' + c + '" stroke="' + GOLD + '" stroke-width=".6"/>';
    }
    return '<svg viewBox="0 0 320 150" aria-hidden="true">' +
      ink('M6,8Q160,38 314,8') +
      tint(lights, 1) +
      tint('<path d="M268,52a17,17 0 1 0 14,27a13,13 0 0 1 -14,-27Z" fill="#FBEFC8" stroke="' + GOLD + '" stroke-width=".8"/>' +
        sparkle(44, 62, 6) + sparkle(74, 44, 3.6) + sparkle(246, 108, 4.4) + sparkle(292, 100, 3) + sparkle(30, 104, 3.2) + sparkle(228, 58, 3), 2) +
      tint(stick(-28, '#F2CFCB', ROSE) + stick(28, '#CFE0F2', '#8FA9CC'), 2) +
      ink('M52,128C80,116 104,138 128,128', 3) + ink('M192,128C216,118 240,140 268,128', 3) +
      tint(note(70, 96, 1.1, -8) + notes2(232, 92, 1) + note(106, 134, 0.8, 6) + note(264, 136, 0.75, -6), 4) +
      '</svg>';
  }

  // The mandap: canopy, garlands, kalash at the pillars and the sacred fire within.
  function mandap() {
    const kalash = (x) =>
      '<g transform="translate(' + x + ' 128)">' +
      '<path d="M-10,0C-15,-6 -14,-17 -6,-19H6C14,-17 15,-6 10,0Z" fill="url(#aBrass)" stroke="' + GOLD_D + '" stroke-width=".7"/>' +
      '<path d="M-7,-19H7" stroke="' + GOLD_D + '" stroke-width="1.6" stroke-linecap="round"/>' +
      leaf(-4, -20, 13, -28) + leaf(4, -20, 13, 28) + leaf(0, -20, 15, 0) +
      '<ellipse cx="0" cy="-27" rx="5" ry="6.4" fill="#C9916B" stroke="#8E5F45" stroke-width=".6"/>' +
      '<path d="M-9,-9H9" stroke="' + ROSE + '" stroke-width="1.4"/>' +
      '</g>';
    let valance = 'M46,46';
    for (let i = 0; i < 12; i++) valance += 'q9.5,13 19,0';
    const g1 = swag(70, 58, 160, 58, 11, 8, 4.6), g2 = swag(160, 58, 250, 58, 11, 8, 4.6);
    return '<svg viewBox="0 0 320 150" aria-hidden="true">' +
      tint('<path d="M40,46L160,12 280,46Z" fill="url(#aBlush)"/><path d="' + valance + 'Z" fill="#F7E3DF"/>' +
        '<rect x="62" y="46" width="13" height="84" fill="url(#aLav)"/><rect x="245" y="46" width="13" height="84" fill="url(#aLav)"/>' +
        '<rect x="106" y="54" width="8" height="76" fill="#EAE1F4"/><rect x="206" y="54" width="8" height="76" fill="#EAE1F4"/>' +
        '<path d="M34,130H286V140H34Z" fill="#F3E7DD"/>') +
      ink('M40,46L160,12 280,46Z') + ink(valance, 1) +
      ink('M62,46V130M75,46V130M245,46V130M258,46V130', 1) +
      ink('M106,56V130M114,56V130M206,56V130M214,56V130', 2, 'stroke-width=".9"') +
      ink('M34,130H286V140H34Z', 2) +
      ink(g1.line, 2) + ink(g2.line, 2) +
      tint(g1.flowers + g2.flowers, 3) +
      tint('<path d="M160,12V2" stroke="' + GOLD + '" stroke-width="1.2"/><circle cx="160" cy="1.5" r="3" fill="url(#aGold)" stroke="' + GOLD_D + '" stroke-width=".6"/>' +
        '<path d="M136,130L142,112H178L184,130Z" fill="#E5C9B4" stroke="#A8785C" stroke-width=".8"/><path d="M139,121H181" stroke="#A8785C" stroke-width=".7"/>' +
        '<path d="M160,112C150,102 153,90 160,80C167,90 170,102 160,112Z" fill="url(#aFlame)"/>' +
        '<path d="M149,112C143,105 146,97 150,92C154,98 156,105 149,112Z" fill="url(#aFlame)" opacity=".9"/>' +
        '<path d="M171,112C165,105 166,98 170,92C174,97 177,105 171,112Z" fill="url(#aFlame)" opacity=".9"/>' +
        '<path d="M160,110C156,104 157,98 160,93C163,98 164,104 160,110Z" fill="#FFF6D8"/>', 3) +
      tint(kalash(46) + kalash(274), 4) +
      '</svg>';
  }

  // A row of lamps to close on.
  function lamps() {
    let s = '';
    [30, 75, 120, 165, 210].forEach((x, i) => {
      s += '<g transform="translate(' + x + ' 26)">' +
        '<circle cx="0" cy="-10" r="13" fill="#FFE6A8" opacity=".35"/>' +
        '<path d="M-13,-2Q0,11 13,-2Q0,2 -13,-2Z" fill="#D49A8B" stroke="#A9675C" stroke-width=".7"/>' +
        '<path d="M0,-19C4,-12.5 4.6,-8 0,-4C-4.6,-8 -4,-12.5 0,-19Z" fill="url(#aFlame)"/></g>';
    });
    return '<svg viewBox="0 0 240 36" aria-hidden="true">' + tint(s, 1) + '</svg>';
  }

  const icon = {
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s6.5-5.6 6.5-10.5a6.5 6.5 0 1 0-13 0C5.500 15.4 12 21 12 21Z"/><circle cx="12" cy="10.500" r="2.300"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="6" width="16" height="14" rx="2.500"/><path d="M4 10.500h16M8.500 3.500v4M15.500 3.500v4M12 13.200v4M10 15.200h4"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9 6.500v11l9-5.500Z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="7.500" y="6.500" width="3.200" height="11" rx="1"/><rect x="13.300" y="6.500" width="3.200" height="11" rx="1"/></svg>',
    replay: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12a7 7 0 1 0 2.300-5.200"/><path d="M5 5.500v4h4"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 7c-2-1.600-4.600-2-7.500-1.700v12c2.900-.300 5.500.100 7.500 1.700 2-1.600 4.600-2 7.500-1.700v-12C16.600 5 14 5.400 12 7Z"/><path d="M12 7v12"/></svg>',
  };

  return {
    defs: defs, frame: frame, rule: rule, lotus: lotus, marigold: marigold, bell: bell,
    toran: toran, clapper: clapper, knot: knot, ganesh: ganesh, haldi: haldi, sangeet: sangeet, mandap: mandap, lamps: lamps,
    icon: icon,
  };
})();
