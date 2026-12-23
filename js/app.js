/*
 * The invitation cards that follow the opening film: one card at a time,
 * each turning like a leaf to uncover the next, moving on by themselves
 * (and pausing whenever a guest takes over).
 *
 * All the words come from the edition's content file: js/content.js, or its
 * Gujarati or groom's-side sibling.
 */
(function () {
  'use strict';

  const D = window.INVITE;
  const T = D.ui;                           // the small words: buttons and labels
  // This edition of the invitation: which event cards it carries, and where the shared files sit.
  const SITE = window.INVITE_SITE || {};
  const EVENTS = D.events.filter((ev) => !SITE.cards || SITE.cards.indexOf(ev.id) >= 0);
  const asset = (p) => (SITE.root || '') + p;
  // The two names in the order this edition says them: the groom's family's edition names him first.
  const PAIR = D.groomFirst ? [D.groom, D.bride] : [D.bride, D.groom];
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  // Every site on this host shares one storage area, so keys carry a prefix of their own.
  const store = {
    get: function (k) { try { return window.localStorage.getItem('tmwed.' + k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem('tmwed.' + k, v); } catch (e) { /* private mode */ } },
  };

  const mapUrl = (v) => v.mapUrl || 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(v.mapQuery);
  const calUrl = (ev) => {
    const v = D.venues[ev.venue];
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(ev.calendar.title) +
      '&dates=' + ev.calendar.start + '/' + ev.calendar.end +
      '&location=' + encodeURIComponent(v.name.replace(/,\s*$/, '') + ', ' + v.lines.join(' ')) +
      '&details=' + encodeURIComponent(D.hashtag);
  };
  const time = (t) => {
    const m = /^(.*?)\s*(AM|PM)$/i.exec(t);
    return m ? esc(m[1]) + ' <small>' + m[2].toUpperCase() + '</small>' : esc(t);
  };

  // ---- the cards ---------------------------------------------------------

  let step = 0;
  // rise(): a block that rises into place when its card opens, each a beat after the last.
  const rise = (html, tag, cls, extra, css) => '<' + (tag || 'div') + (cls ? ' class="' + cls + '"' : '') + ' data-in style="--d:' + (step++) + (css ? ';' + css : '') + '"' + (extra ? ' ' + extra : '') + '>' + html + '</' + (tag || 'div') + '>';
  const directions = (v) => '<a class="btn btn--solid" href="' + esc(mapUrl(v)) + '" target="_blank" rel="noopener">' + Art.icon.pin + esc(T.directions) + '</a>';
  // a photograph of the couple in a gold arch
  const arch = (photo, focus) => '<div class="arch__img"><img src="' + esc(asset(photo)) + '" alt="' + esc(PAIR.join(' & ')) + '" loading="lazy" decoding="async" style="object-position:' + esc(focus || '50% 50%') + '"></div>';

  /*
   * The first card: the invitation itself, worded as the family wrote it. The content
   * file lists its lines in order, each with the kind of line it is (see the styles
   * named invite__label, invite__strong, invite__ask, invite__text, invite__name,
   * invite__of, invite__join, invite__date and invite__place).
   */
  function cardInvite() {
    const lines = (v) => (Array.isArray(v) ? v : [v]).map(esc).join('<br>');
    return rise(Art.toran(), 'div', 'art invite__art') +
      // (an invocation written in English letters is set in the page's own serif)
      rise(D.invocation.map((t) => '<span>' + esc(t) + '</span>').join(''), 'p', 'invite__gu' + (/[A-Za-z]/.test(D.invocation.join('')) ? ' invite__gu--latin' : '')) +
      // (a line may name a variant of its kind as a third entry: ['strong', [...], 'long'])
      D.invitation.map((b) => rise(b[0] === 'join' ? '<span>' + esc(b[1]) + '</span>' : lines(b[1]), b[0] === 'name' ? 'h2' : 'p', 'invite__' + b[0] + (b[2] ? ' invite__' + b[0] + '--' + b[2] : ''))).join('');
  }

  // One row of a day's timings: the time, a gold diamond, what happens then. A row may
  // carry a note (a third entry), set small under its name.
  const planRow = (r, key) => {
    const cls = [r[0] === key ? 'is-key' : '', r[2] ? 'has-note' : ''].filter(Boolean).join(' ');
    return '<li' + (cls ? ' class="' + cls + '"' : '') + '><span class="plan__t">' + time(r[1]) + '</span><i></i><span class="plan__n">' + esc(r[0]) + (r[2] ? ' <small>' + esc(r[2]) + '</small>' : '') + '</span></li>';
  };

  // Haldi, Sangeet, the Wedding: the words, the day, the timings, the venue.
  function cardEvent(ev, art) {
    const v = D.venues[ev.venue];
    return rise(art, 'div', 'art art--shrink') +
      rise(esc(ev.title), 'h2', 'title' + (ev.title.length > 11 ? ' title--long' : '')) +
      (ev.gu ? rise(esc(ev.gu), 'p', 'title-gu') : '') +
      (ev.lead ? rise(esc(ev.lead), 'p', 'where__label lead') : '') +
      rise(ev.text.map((p) => '<p>' + esc(p) + '</p>').join(''), 'div', 'prose' + (ev.lead ? ' prose--verse' : '')) +
      (ev.photo ? rise(arch(ev.photo, ev.photoFocus), 'div', 'arch arch--mid' + (ev.photoWide ? ' arch--wide' : '')) : '') +
      rise(esc(ev.day), 'p', 'when') +
      rise(ev.schedule.map((r) => planRow(r, ev.key)).join(''), 'ul', 'plan') +
      (ev.extra ? rise('<p class="where__label">' + esc(ev.extra.label) + '</p><p class="extra__names">' + ev.extra.names.map(esc).join('<br>') + '</p>', 'div', 'extra') : '') +
      rise('<p class="where__label">' + esc(v.label || T.venue) + '</p><p class="where__name">' + esc(v.name) + '</p><p class="where__addr">' + esc(v.lines.join(' ')) + '</p>', 'div', 'where') +
      rise(directions(v) + (ev.calendar ? '<a class="btn btn--small" href="' + esc(calUrl(ev)) + '" target="_blank" rel="noopener">' + Art.icon.cal + esc(T.calendar) + '</a>' : ''), 'div', 'actions');
  }

  // The last card: the hosts, those who wait for the guest, and the days left to go.
  function cardRegards() {
    const R = D.regards;
    return rise(arch(R.photo, R.photoFocus), 'div', 'arch') +
      (R.kicker ? rise(esc(R.kicker), 'p', 'kicker', '', 'margin-top:12px') : '') +
      (R.title ? rise(esc(R.title), 'h2', 'title' + (R.title.length > 11 ? ' title--long' : '')) : '') +
      rise(esc(R.gu), 'p', 'regards__gu') +
      (R.verse ? rise(R.verse.map((l) => '<span>' + esc(l) + '</span>').join(''), 'p', 'regards__verse') : '') +
      rise(esc(R.hosts), 'h3', 'regards__hosts') +
      (R.hostsNote ? rise(esc(R.hostsNote), 'p', 'regards__note') : '') +
      // (a group with no names under it is a line that stands by itself)
      R.groups.map((g) => rise(g.names && g.names.length
        ? '<p class="regards__label">' + esc(g.label) + '</p><p class="regards__people">' + g.names.map(esc).join('<br>') + '</p>'
        : '<p class="regards__line">' + esc(g.label) + '</p>', 'div', 'regards__group')).join('') +
      rise('<p class="regards__label">' + esc(R.countdown) + '</p><div class="count" id="count"></div>', 'div', 'regards__group', 'id="countWrap"') +
      rise(esc(D.hashtag), 'p', 'regards__tag') +
      rise('<button class="btn btn--small" type="button" data-act="replay">' + Art.icon.replay + esc(T.replay) + '</button>', 'div', 'actions');
  }

  const ART = { haldi: Art.haldi, sangeet: Art.sangeet, wedding: Art.mandap };
  const THEME = { haldi: 'haldi', sangeet: 'dusk', wedding: 'rose' };
  // A card waits long enough to be read: a few seconds, and a little more for every word on it.
  const readingTime = (text) => Math.round(9 + text.join(' ').split(/\s+/).length * 0.22);

  // id, paper, seconds on screen before the card turns itself (0 = stay), label, body
  const PAGES = [
    { id: 'invitation', theme: 'lilac', dur: 20, label: T.invitation, html: cardInvite },
  ].concat(EVENTS.map((ev) => ({
    id: ev.id, theme: THEME[ev.id] || 'ivory', dur: readingTime(ev.text), label: ev.title,
    html: function () { return cardEvent(ev, (ART[ev.id] || Art.toran)()); },
  }))).concat([{ id: 'regards', theme: 'ivory', dur: 0, label: D.regards.title, html: cardRegards }]);

  // ---- the stack of cards ----------------------------------------------------

  const TURN = reduced ? 0 : 1150;
  const LINGER = 5;      // seconds a card stays after its last words have been reached
  const book = $('book');
  let pages = [], dots = [];
  let cur = 0, busy = false, auto = true, held = false, bookOn = false, elapsed = 0;

  function build() {
    // the small words on the page come from the content file, so each edition speaks its own language
    Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), (el) => { const v = T[el.getAttribute('data-t')]; if (v) el.textContent = v; });
    $('nameA').textContent = PAIR[0]; $('nameB').textContent = PAIR[1];
    const holder = document.createElement('div');
    holder.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' + Art.defs + '</defs></svg>';
    document.body.appendChild(holder.firstChild);

    book.innerHTML = PAGES.map((p, i) => {
      step = 0;
      return '<section class="page" id="p-' + p.id + '" data-page="' + i + '" aria-label="' + esc(p.label) + '" aria-hidden="true">' +
        '<div class="leaf leaf--' + p.theme + '"><div class="leaf__frame"></div><div class="leaf__scroll"><div class="leaf__inner">' + p.html() + '</div></div>' +
        '<div class="leaf__fade leaf__fade--head"></div><div class="leaf__fade leaf__fade--foot"></div><button class="leaf__more" type="button" tabindex="-1" aria-hidden="true" data-act="more">' + Art.icon.down + '</button></div></section>';
    }).join('');
    pages = Array.prototype.slice.call(book.children);
    pages.forEach((p) => { p.querySelector('.leaf__scroll').addEventListener('scroll', function () { more(p); }, { passive: true }); });

    $('dots').innerHTML = PAGES.map((p, i) => '<button class="dot" type="button" data-go="' + i + '" aria-label="' + esc(p.label) + '"><span></span></button>').join('');
    dots = Array.prototype.slice.call($('dots').children);
  }

  // The gold frame is drawn to the card's exact size so its arch keeps its shape.
  function drawFrames() {
    const bw = book.clientWidth || window.innerWidth, bh = book.clientHeight || window.innerHeight;
    const w = Math.min(bw, 480) - 18;
    const h = (bw >= 620 ? Math.min(bh - 28, 920) : bh) - 18;
    const svg = Art.frame(Math.round(w), Math.round(h));
    pages.forEach((p) => { p.querySelector('.leaf__frame').innerHTML = svg; });
  }

  // On a short screen a long card scrolls: a small arrow says there is more below.
  function more(p) {
    const sc = p.querySelector('.leaf__scroll');
    p.classList.toggle('has-more', sc.scrollHeight - sc.clientHeight - sc.scrollTop > 26);
    p.classList.toggle('is-scrolled', sc.scrollTop > 6);
  }

  function paint() {
    dots.forEach((d, i) => {
      d.classList.toggle('is-on', i === cur);
      d.classList.toggle('is-seen', i < cur);
      if (i === cur) d.setAttribute('aria-current', 'page'); else d.removeAttribute('aria-current');
    });
    const last = cur === PAGES.length - 1;
    const playing = auto && !last;
    $('play').innerHTML = playing ? Art.icon.pause : Art.icon.play;
    $('play').setAttribute('aria-label', playing ? 'Pause the cards' : (last ? 'Start again from the first card' : 'Let the cards play'));
    $('prev').disabled = cur === 0;
    $('next').disabled = last;
    $('prev').style.opacity = cur === 0 ? '.4' : '';
    $('next').style.opacity = last ? '.4' : '';
    progress(auto && !last ? 0 : 1);
  }
  function progress(p) { if (dots[cur]) dots[cur].style.setProperty('--p', Math.max(0, Math.min(1, p)).toFixed(4)); }

  function enter(i) {
    pages.forEach((p, k) => { if (k === i) p.removeAttribute('aria-hidden'); else p.setAttribute('aria-hidden', 'true'); });
    pages[i].querySelector('.leaf__scroll').scrollTop = 0;
    more(pages[i]);
    // fetch this card's pictures, and the next card's, before they are needed
    [pages[i], pages[i + 1]].forEach((p) => {
      if (p) Array.prototype.forEach.call(p.querySelectorAll('img[loading="lazy"]'), (im) => { im.loading = 'eager'; });
    });
    if (window.history && window.history.replaceState) window.history.replaceState(null, '', window.location.pathname + window.location.search + (i ? '#' + PAGES[i].id : ''));
  }

  function go(to, instant) {
    // (no turning while the first card is still popping up out of the film)
    if (to === cur || to < 0 || to >= PAGES.length || busy || document.body.classList.contains('is-popping')) return;
    const a = pages[cur], b = pages[to], fwd = to > cur;
    cur = to; elapsed = 0;
    a.classList.remove('is-still');
    if (instant || !TURN) {
      a.classList.remove('is-current');
      b.classList.add('is-current');
    } else if (fwd) {
      // the card on top turns away, uncovering the next as its words rise into place
      busy = true;
      b.classList.add('is-current');
      a.classList.remove('is-current');
      a.classList.add('is-leaving');
      setTimeout(function () { a.classList.remove('is-leaving'); busy = false; }, TURN + 40);
    } else {
      // an earlier card turns back over this one, already written
      busy = true;
      b.classList.add('is-still', 'is-entering');
      setTimeout(function () {
        b.classList.remove('is-entering');
        b.classList.add('is-current');
        a.classList.remove('is-current');
        busy = false;
      }, TURN + 40);
    }
    paint();
    enter(to);
  }
  const byId = (id) => PAGES.findIndex((p) => p.id === id);
  function manual(to) { auto = false; go(to); paint(); }
  // Open a card by name, e.g. Invite.open('wedding').
  window.Invite = { open: function (id, instant) { auto = false; go(byId(id), instant); paint(); } };

  // ---- days to go, on the last card ---------------------------------------------------

  function countdown() {
    const ms = new Date(D.weddingAt).getTime() - Date.now();
    if (!(ms > 0)) { $('countWrap').hidden = true; return; }   // the day has come: nothing left to count
    const mins = Math.floor(ms / 60000);
    // (an edition may count in its own numerals)
    const num = (n) => (T.digits ? String(n).replace(/\d/g, (c) => T.digits.charAt(+c)) : n);
    const d = num(Math.floor(mins / 1440)), h = num(Math.floor((mins % 1440) / 60)), m = num(mins % 60);
    $('count').innerHTML = '<div><b>' + d + '</b><span>' + esc(T.days) + '</span></div><div><b>' + h + '</b><span>' + esc(T.hours) + '</span></div><div><b>' + m + '</b><span>' + esc(T.minutes) + '</span></div>';
  }

  // ---- music ------------------------------------------------------------------------

  const bgm = $('bgm');
  let musicOn = false, fade = 0;
  function fadeTo(v, then) {
    cancelAnimationFrame(fade);
    const from = bgm.volume, t0 = performance.now();
    (function run(now) {
      const k = Math.min(1, (now - t0) / 900);
      try { bgm.volume = from + (v - from) * k; } catch (e) { /* some phones fix the volume */ }
      if (k < 1) fade = requestAnimationFrame(run); else if (then) then();
    })(t0);
  }
  function paintMusic() {
    const b = $('navMusic');
    b.classList.toggle('is-on', musicOn);
    b.setAttribute('aria-pressed', musicOn ? 'true' : 'false');
    b.setAttribute('aria-label', musicOn ? 'Pause music' : 'Play music');
    $('navMusicText').textContent = musicOn ? T.musicOn : T.music;
  }
  function music(on) {
    musicOn = on;
    if (on) {
      try { bgm.volume = 0; } catch (e) { /* fixed volume */ }
      const p = bgm.play();
      if (p && p.catch) p.catch(function () { musicOn = false; paintMusic(); });
      fadeTo(0.9);
    } else {
      fadeTo(0, function () { bgm.pause(); });
    }
    paintMusic();
  }
  bgm.addEventListener('error', function () { musicOn = false; paintMusic(); $('navMusic').hidden = true; });
  document.addEventListener('visibilitychange', function () {
    if (!musicOn) return;
    if (document.hidden) bgm.pause(); else { const p = bgm.play(); if (p && p.catch) p.catch(function () {}); }
  });

  // ---- sparkles under the finger, and a few drifting petals ---------------------------

  const fx = (function () {
    const c = $('fx'), g = c.getContext('2d');
    let w = 0, h = 0, sparks = [], petals = [], lastAt = 0, on = false;
    const tones = ['#E6CC83', '#F3E0AA', '#EFC5C1', '#D9CBEF', '#FFFFFF'];
    const petalTones = ['rgba(244,205,202,.62)', 'rgba(222,208,240,.6)', 'rgba(255,246,236,.7)', 'rgba(247,217,143,.5)'];
    function size() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = window.innerWidth; h = window.innerHeight;
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function burst(x, y, n) {
      if (reduced) return;
      for (let k = 0; k < n; k++) {
        const a = Math.random() * Math.PI * 2, sp = 14 + Math.random() * 60;
        sparks.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 22, age: 0, life: 0.55 + Math.random() * 0.65, r: 2.2 + Math.random() * 4, tone: tones[(Math.random() * tones.length) | 0], rot: Math.random() * 3 });
      }
      if (sparks.length > 90) sparks.splice(0, sparks.length - 90);
    }
    function newPetal(anywhere) {
      return { x: Math.random() * w, y: anywhere ? Math.random() * h : -20, vy: 13 + Math.random() * 16, sway: 12 + Math.random() * 22, ph: Math.random() * 6.3, rot: Math.random() * 6.3, vr: (Math.random() - 0.5) * 1.1, s: 5.5 + Math.random() * 5, tone: petalTones[(Math.random() * petalTones.length) | 0] };
    }
    function petalsOn() {
      if (reduced || on) return;
      on = true;
      const n = w > 700 ? 11 : 7;
      for (let k = 0; k < n; k++) petals.push(newPetal(true));
    }
    function frame(dt) {
      if (!sparks.length && !petals.length) return;
      g.clearRect(0, 0, w, h);
      for (let k = 0; k < petals.length; k++) {
        const p = petals[k];
        p.y += p.vy * dt; p.ph += dt * 0.9; p.rot += p.vr * dt;
        if (p.y > h + 24) petals[k] = newPetal(false);
        const x = p.x + Math.sin(p.ph) * p.sway;
        g.save(); g.translate(x, p.y); g.rotate(p.rot); g.scale(1, 0.62 + 0.38 * Math.cos(p.ph * 1.3));
        g.fillStyle = p.tone;
        g.beginPath(); g.moveTo(0, -p.s); g.bezierCurveTo(p.s * 0.9, -p.s * 0.5, p.s * 0.7, p.s * 0.8, 0, p.s); g.bezierCurveTo(-p.s * 0.7, p.s * 0.8, -p.s * 0.9, -p.s * 0.5, 0, -p.s); g.fill();
        g.restore();
      }
      for (let k = sparks.length - 1; k >= 0; k--) {
        const s = sparks[k];
        s.age += dt;
        if (s.age >= s.life) { sparks.splice(k, 1); continue; }
        s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 46 * dt; s.vx *= 0.985;
        const u = s.age / s.life, r = s.r * Math.sin(u * Math.PI);
        g.save(); g.translate(s.x, s.y); g.rotate(s.rot + u * 1.6);
        g.globalAlpha = Math.sin(u * Math.PI);
        g.fillStyle = s.tone;
        g.beginPath(); g.moveTo(0, -r); g.quadraticCurveTo(0, 0, r, 0); g.quadraticCurveTo(0, 0, 0, r); g.quadraticCurveTo(0, 0, -r, 0); g.quadraticCurveTo(0, 0, 0, -r); g.fill();
        g.restore();
      }
      g.globalAlpha = 1;
    }
    size();
    window.addEventListener('resize', size);
    window.addEventListener('pointermove', function (e) {
      const now = performance.now();
      if (now - lastAt < 48) return;
      lastAt = now;
      burst(e.clientX, e.clientY, 1);
    }, { passive: true });
    window.addEventListener('pointerdown', function (e) { burst(e.clientX, e.clientY, 8); }, { passive: true });
    return { frame: frame, petals: petalsOn, burst: burst };
  })();

  // ---- one clock for everything ---------------------------------------------------------

  let lastT = performance.now();
  function loop(now) {
    const dt = Math.min(0.1, (now - lastT) / 1000);
    lastT = now;
    if (bookOn && !held && !busy) {
      const dur = PAGES[cur].dur;
      if (auto && dur > 0) {
        // while words are still waiting below the fold the card stays; once the guest
        // has read to the foot it lingers a few seconds more, then turns
        elapsed = pages[cur].classList.contains('has-more') ? Math.min(elapsed + dt, dur - LINGER) : elapsed + dt;
        progress(elapsed / dur);
        if (elapsed >= dur) go(cur + 1);
      }
    }
    fx.frame(dt);
    requestAnimationFrame(loop);
  }

  // ---- wiring ------------------------------------------------------------------------------

  // pop: true when the first card pops up out of the film, so its words wait for it to land.
  function startBook(at, pop) {
    if (bookOn) return;
    book.hidden = false; $('bar').hidden = false; $('pager').hidden = false;
    drawFrames();
    cur = at || 0;
    if (pop) pages[cur].style.setProperty('--wait', '820ms');
    pages[cur].classList.add('is-current');
    if (at) { pages[cur].classList.add('is-still'); auto = false; }
    document.body.classList.add('is-book');
    document.body.classList.remove('is-playing');
    bookOn = true; elapsed = 0;
    countdown();
    setInterval(countdown, 20000);
    paint(); enter(cur);
    fx.petals();
    store.set('seen', '1');
  }

  document.addEventListener('DOMContentLoaded', function () {
    build();
    paintMusic();

    // A link straight to a card (for example .../#wedding) opens at that card.
    const direct = byId(window.location.hash.replace('#', ''));

    Intro.init(function (pop) { startBook(direct > 0 ? direct : 0, pop); });

    const ready = function () { document.body.classList.add('is-ready'); if (bookOn) more(pages[cur]); };
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(ready); setTimeout(ready, 2200); } else ready();

    if (store.get('seen')) $('openDirect').hidden = false;
    // One tap opens the invitation: the film begins and the music with it. The music
    // switch comes on screen at the same moment, so a guest can silence it at once.
    $('open').addEventListener('click', function () { $('bar').hidden = false; music(true); if (reduced) Intro.skip(); else Intro.play(); });
    // Someone who has seen the film before may go straight to the cards, quietly.
    $('openDirect').addEventListener('click', function () { Intro.skip(); });

    if (direct >= 0) Intro.skip();

    $('navHome').addEventListener('click', function () { manual(0); });
    $('navMusic').addEventListener('click', function () { music(!musicOn); });

    $('prev').addEventListener('click', function () { manual(cur - 1); });
    $('next').addEventListener('click', function () { manual(cur + 1); });
    $('dots').addEventListener('click', function (e) { const b = e.target.closest('[data-go]'); if (b) manual(+b.getAttribute('data-go')); });
    $('play').addEventListener('click', function () {
      if (cur === PAGES.length - 1) { auto = true; go(0); }
      else { auto = !auto; elapsed = 0; }
      paint();
    });

    book.addEventListener('click', function (e) {
      const act = e.target.closest('[data-act]');
      if (!act) return;
      const a = act.getAttribute('data-act');
      if (a === 'replay') window.location.href = window.location.pathname + window.location.search;
      else if (a === 'more') {
        const sc = pages[cur].querySelector('.leaf__scroll');
        sc.scrollBy({ top: sc.clientHeight * 0.6, behavior: reduced ? 'auto' : 'smooth' });
      }
    });

    // Swipe to turn the card; resting a finger on it holds it still.
    let sx = 0, sy = 0, st = 0;
    book.addEventListener('touchstart', function (e) { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now(); held = true; }, { passive: true });
    book.addEventListener('touchend', function (e) {
      held = false;
      const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.6 && Date.now() - st < 900) manual(cur + (dx < 0 ? 1 : -1));
    }, { passive: true });
    book.addEventListener('touchcancel', function () { held = false; }, { passive: true });

    document.addEventListener('keydown', function (e) {
      if (!bookOn) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') manual(cur + 1);
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') manual(cur - 1);
      else if (e.key === 'Home') manual(0);
    });

    let pending = 0;
    window.addEventListener('resize', function () {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(function () { if (bookOn) { drawFrames(); more(pages[cur]); } });
    });

    requestAnimationFrame(loop);
  });
})();
