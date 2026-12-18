/*
 * The storybook that follows the opening film: one page at a time, each
 * turning like a leaf of a book, with the story reading itself (and
 * pausing whenever a guest takes over).
 *
 * All the words come from js/content.js.
 */
(function () {
  'use strict';

  const D = window.INVITE;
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
      '&location=' + encodeURIComponent(v.name + ', ' + v.lines.join(', ')) +
      '&details=' + encodeURIComponent(D.hashtag);
  };
  const time = (t) => {
    const m = /^(.*?)\s*(AM|PM)$/i.exec(t);
    return m ? esc(m[1]) + ' <small>' + m[2].toUpperCase() + '</small>' : esc(t);
  };

  // ---- the pages ---------------------------------------------------------

  let step = 0;
  // rise(): a block that rises into place when its page opens, each a beat after the last.
  const rise = (html, tag, cls, extra, css) => '<' + (tag || 'div') + (cls ? ' class="' + cls + '"' : '') + ' data-in style="--d:' + (step++) + (css ? ';' + css : '') + '"' + (extra ? ' ' + extra : '') + '>' + html + '</' + (tag || 'div') + '>';
  const directions = (v, small) => '<a class="btn btn--solid' + (small ? ' btn--small' : '') + '" href="' + esc(mapUrl(v)) + '" target="_blank" rel="noopener">' + Art.icon.pin + 'Get Directions</a>';

  function pageInvite() {
    const v = D.venues.bhatia;
    return rise(Art.toran(), 'div', 'art', '', 'max-width:300px') +
      rise(D.invocation.map((t) => '<span>' + esc(t) + '</span>').join(''), 'p', 'invite__gu') +
      rise('With the blessings of our families<br>we invite you to the wedding of', 'p', 'invite__bless') +
      rise(esc(D.bride) + ' <em>&amp;</em> ' + esc(D.groom), 'h2', 'invite__names') +
      rise('“' + esc(D.tagline) + '”', 'p', 'invite__tag') +
      rise(Art.rule(), 'span', 'rule') +
      rise(esc(D.weddingDay), 'p', 'invite__day') +
      rise(esc(D.weddingDate), 'p', 'invite__date') +
      rise(esc(v.name), 'p', 'invite__venue') +
      rise(esc(v.area), 'p', 'invite__area') +
      rise('', 'div', 'count', 'id="count" aria-live="off"') +
      rise(directions(v, true) + '<button class="btn btn--small" type="button" data-act="next">' + Art.icon.book + 'Begin the story</button>', 'div', 'actions invite__next');
  }

  function pageStory() {
    const s = D.story;
    const imgs = s.beats.map((b, i) => '<img src="' + esc(b.photo) + '" alt="' + esc(D.bride + ' and ' + D.groom) + '" decoding="async" style="object-position:' + esc(b.focus || '50% 50%') + '"' + (i ? ' loading="lazy"' : '') + '>').join('');
    return rise(Art.clapper(), 'span', 'art', '', 'max-width:50px') +
      rise(esc(s.kicker), 'p', 'kicker') +
      rise(esc(s.title), 'h2', 'title') +
      rise('<div class="reel__frame"><span class="reel__slate" id="slate"></span>' + imgs + '</div>', 'div', 'reel', 'id="reel" role="button" tabindex="0" aria-label="Next scene"') +
      '<p class="beat" id="beat" aria-live="polite">' + s.beats.map((b) => '<span>' + esc(b.text) + '</span>').join('') + '</p>' +
      '<div class="pips" id="pips" aria-hidden="true">' + s.beats.map(() => '<i></i>').join('') + '</div>' +
      rise('Tap the frame for the next scene', 'p', 'story__hint');
  }

  function pageFamilies() {
    const F = D.families;
    const side = (p) =>
      '<p class="fam__role">' + esc(p.role) + '</p><h3 class="fam__name">' + esc(p.name) + '</h3>' +
      p.lines.map((l) => '<p class="fam__line"><small>' + esc(l[0]) + '</small>' + esc(l[1]) + '</p>').join('') +
      '<p class="fam__roots">' + esc(p.roots) + '</p>';
    return rise(esc(F.kicker), 'p', 'kicker') +
      rise(esc(F.title), 'h2', 'title') +
      rise(esc(F.quote), 'p', 'lede') +
      rise(side(F.bride), 'div', 'fam') +
      rise(Art.knot(), 'span', 'fam__knot') +
      rise(side(F.groom), 'div', 'fam', '', 'margin-top:0') +
      rise('<p class="elders__label">' + esc(F.blessings.label) + '</p><p class="elders__names">' + F.blessings.names.map(esc).join('<br>') + '</p>', 'div', 'elders');
  }

  function pageEvent(ev, art) {
    const v = ev.venue ? D.venues[ev.venue] : null;
    let s = rise(art, 'div', 'art art--shrink') +
      rise(esc(ev.kicker), 'p', 'kicker') +
      rise(esc(ev.title), 'h2', 'title' + (ev.title.length > 14 ? ' title--long' : '')) +
      (ev.gu ? rise(esc(ev.gu), 'p', 'title-gu') : '') +
      rise(esc(ev.line), 'p', 'lede');
    if (!ev.day) return s + rise(esc(ev.pending || 'Details to follow'), 'p', 'pending');
    s += rise('<p class="when__day">' + esc(ev.day) + '</p>' + (ev.time ? '<p class="when__time">' + time(ev.time) + '</p>' : ''), 'div', 'when');
    if (ev.schedule) {
      s += rise(ev.schedule.map((r, i) => '<li' + (i === 1 ? ' class="is-key"' : '') + '><span class="steps__t">' + time(r[1]) + '</span><span class="steps__n">' + esc(r[0]) + '</span></li>').join(''), 'ul', 'steps');
    }
    if (ev.also) s += rise(ev.also.map((r) => '<li>' + esc(r[0]) + ' <b>' + esc(r[1]) + '</b></li>').join(''), 'ul', 'also');
    if (v) {
      s += rise('<p class="where__label">Venue</p><p class="where__name">' + esc(v.name) + '</p><p class="where__addr">' + v.lines.map(esc).join('<br>') + '</p>', 'div', 'where');
      s += rise(directions(v) + (ev.calendar ? '<a class="btn btn--small" href="' + esc(calUrl(ev)) + '" target="_blank" rel="noopener">' + Art.icon.cal + 'Add to calendar</a>' : ''), 'div', 'actions');
    }
    return s;
  }

  function pageRegards() {
    const R = D.regards;
    return rise('<div class="arch__img"><img src="' + esc(R.photo) + '" alt="' + esc(D.bride + ' and ' + D.groom) + '" loading="lazy" decoding="async" style="object-position:' + esc(R.photoFocus || '50% 50%') + '"></div>', 'div', 'arch') +
      rise(esc(R.kicker), 'p', 'kicker', '', 'margin-top:10px') +
      rise(esc(R.title), 'h2', 'title') +
      rise(esc(R.gu), 'p', 'regards__gu') +
      rise(esc(R.line), 'p', 'regards__line') +
      rise(esc(R.hosts), 'h3', 'regards__hosts') +
      rise(esc(R.hostsNote), 'p', 'regards__note') +
      rise('<p class="regards__label">' + esc(R.awaiting.label) + '</p><p class="regards__people">' + R.awaiting.names.map(esc).join('<br>') + '</p>', 'div', 'regards__group') +
      rise('<p class="regards__label">' + esc(R.little.label) + '</p><p class="regards__people">' + esc(R.little.names) + '</p>', 'div', 'regards__group') +
      rise(esc(D.hashtag), 'p', 'regards__tag') +
      rise('<button class="btn btn--small" type="button" data-act="events">All events</button><button class="btn btn--small" type="button" data-act="replay">' + Art.icon.replay + 'Replay</button>', 'div', 'actions');
  }

  const ART = { mehendi: Art.ganesh, haldi: Art.haldi, sangeet: Art.sangeet, wedding: Art.mandap };
  const THEME = { mehendi: 'sage', haldi: 'haldi', sangeet: 'dusk', wedding: 'rose' };

  // id, paper, seconds on screen before the page turns itself (0 = stay), label, body
  const PAGES = [
    { id: 'invitation', theme: 'lilac', dur: 13, label: 'The invitation', html: pageInvite },
    { id: 'story', theme: 'blush', dur: 16.5, label: D.story.title, html: pageStory },
    { id: 'families', theme: 'powder', dur: 13, label: D.families.title, html: pageFamilies },
  ].concat(D.events.map((ev) => ({
    id: ev.id, theme: THEME[ev.id] || 'ivory', dur: ev.day ? 12.5 : 8.5, label: ev.title,
    html: function () { return pageEvent(ev, (ART[ev.id] || Art.toran)()); },
  }))).concat([{ id: 'regards', theme: 'ivory', dur: 0, label: D.regards.title, html: pageRegards }]);

  // ---- the book ------------------------------------------------------------

  const TURN = reduced ? 0 : 1150;
  const book = $('book');
  let pages = [], dots = [];
  let cur = 0, busy = false, auto = true, held = false, sheetOpen = false, bookOn = false, elapsed = 0;

  function build() {
    const holder = document.createElement('div');
    holder.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' + Art.defs + '</defs></svg>';
    document.body.appendChild(holder.firstChild);

    book.innerHTML = PAGES.map((p, i) => {
      step = 0;
      return '<section class="page" id="p-' + p.id + '" data-page="' + i + '" aria-label="' + esc(p.label) + '" aria-hidden="true">' +
        '<div class="leaf leaf--' + p.theme + '"><div class="leaf__frame"></div><div class="leaf__scroll"><div class="leaf__inner">' + p.html() + '</div></div></div></section>';
    }).join('');
    pages = Array.prototype.slice.call(book.children);

    $('dots').innerHTML = PAGES.map((p, i) => '<button class="dot" type="button" data-go="' + i + '" aria-label="' + esc(p.label) + '"><span></span></button>').join('');
    dots = Array.prototype.slice.call($('dots').children);

    $('eventsList').innerHTML = D.events.map((ev) => {
      const v = ev.venue ? D.venues[ev.venue] : null;
      const when = ev.schedule ? ev.schedule[1][1] : ev.time;
      const more = (ev.schedule || ev.also || []).map((r) => esc(r[0]) + ' ' + esc(r[1])).join(' · ');
      return '<li class="ev"><div class="ev__top"><span class="ev__name">' + esc(ev.title) + '</span>' + (when ? '<span class="ev__time">' + esc(when) + '</span>' : '') + '</div>' +
        '<p class="ev__day">' + esc(ev.day || 'To be announced') + '</p>' +
        (v ? '<p class="ev__venue">' + esc(v.name) + ', ' + esc(v.area) + '</p>' : '') +
        (more ? '<p class="ev__more">' + more + '</p>' : '') +
        '<div class="ev__actions">' + (v ? directions(v, true) : '') +
        '<button class="btn btn--small" type="button" data-open="' + ev.id + '">View the card</button></div></li>';
    }).join('');
  }

  // The gold frame is drawn to the page's exact size so its arch keeps its shape.
  function drawFrames() {
    const bw = book.clientWidth || window.innerWidth, bh = book.clientHeight || window.innerHeight;
    const w = Math.min(bw, 480) - 18;
    const h = (bw >= 620 ? Math.min(bh - 28, 920) : bh) - 18;
    const svg = Art.frame(Math.round(w), Math.round(h));
    pages.forEach((p) => { p.querySelector('.leaf__frame').innerHTML = svg; });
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
    $('play').setAttribute('aria-label', playing ? 'Pause the story' : (last ? 'Read the story again' : 'Let the story play'));
    $('prev').disabled = cur === 0;
    $('next').disabled = last;
    $('prev').style.opacity = cur === 0 ? '.4' : '';
    $('next').style.opacity = last ? '.4' : '';
    progress(auto && !last ? 0 : 1);
  }
  function progress(p) { if (dots[cur]) dots[cur].style.setProperty('--p', Math.max(0, Math.min(1, p)).toFixed(4)); }

  function enter(i) {
    pages.forEach((p, k) => { if (k === i) p.removeAttribute('aria-hidden'); else p.setAttribute('aria-hidden', 'true'); });
    const sc = pages[i].querySelector('.leaf__scroll');
    if (sc) sc.scrollTop = 0;
    // fetch this page's pictures, and the next page's, before they are needed
    [pages[i], pages[i + 1]].forEach((p) => {
      if (p) Array.prototype.forEach.call(p.querySelectorAll('img[loading="lazy"]'), (im) => { im.loading = 'eager'; });
    });
    if (PAGES[i].id === 'story') story.start();
    if (window.history && window.history.replaceState) window.history.replaceState(null, '', i ? '#' + PAGES[i].id : window.location.pathname + window.location.search);
  }

  function go(to, instant) {
    if (to === cur || to < 0 || to >= PAGES.length || busy) return;
    const a = pages[cur], b = pages[to], fwd = to > cur;
    cur = to; elapsed = 0;
    a.classList.remove('is-still');
    if (instant || !TURN) {
      a.classList.remove('is-current');
      b.classList.add('is-current');
    } else if (fwd) {
      // the old leaf turns away, uncovering the new page as its words rise into place
      busy = true;
      b.classList.add('is-current');
      a.classList.remove('is-current');
      a.classList.add('is-leaving');
      setTimeout(function () { a.classList.remove('is-leaving'); busy = false; }, TURN + 40);
    } else {
      // an earlier leaf turns back over the page, already written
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
  // Open a page by name, e.g. Invite.open('wedding').
  window.Invite = { open: function (id, instant) { auto = false; go(byId(id), instant); paint(); } };

  // ---- "Our Story": four frames of film ---------------------------------------

  const story = (function () {
    const BEAT = 3.7;
    let i = -1, t = 0, imgs = [], caps = [], pips = [], slate = null;
    function grab() {
      const reel = $('reel');
      imgs = Array.prototype.slice.call(reel.querySelectorAll('img'));
      caps = Array.prototype.slice.call($('beat').children);
      pips = Array.prototype.slice.call($('pips').children);
      slate = $('slate');
      imgs.forEach((im) => { im.loading = 'eager'; });
    }
    function show(n) {
      if (!imgs.length) grab();
      i = n; t = 0;
      imgs.forEach((im, k) => im.classList.toggle('is-on', k === n));
      caps.forEach((c, k) => c.classList.toggle('is-on', k === n));
      pips.forEach((p, k) => { p.classList.toggle('is-on', k === n); p.classList.toggle('is-done', k < n); p.style.setProperty('--bp', '0'); });
      slate.textContent = D.story.beats[n].scene;
    }
    return {
      start: function () { show(0); },
      next: function () { show((i + 1) % D.story.beats.length); },
      tick: function (dt) {
        if (i < 0) return;
        t += dt;
        const lastBeat = i === D.story.beats.length - 1;
        if (pips[i]) pips[i].style.setProperty('--bp', Math.min(1, t / BEAT).toFixed(3));
        if (t >= BEAT) {
          if (!lastBeat) show(i + 1);
          else if (!auto) show(0);      // left to itself with the story paused, the film loops
        }
      },
    };
  })();

  // ---- countdown ------------------------------------------------------------------

  function countdown() {
    const el = $('count');
    if (!el) return;
    const ms = new Date(D.weddingAt).getTime() - Date.now();
    if (!(ms > 0)) { el.innerHTML = ''; el.style.display = 'none'; return; }
    const mins = Math.floor(ms / 60000), d = Math.floor(mins / 1440), h = Math.floor((mins % 1440) / 60), m = mins % 60;
    el.innerHTML = '<div><b>' + d + '</b><span>days</span></div><div><b>' + h + '</b><span>hours</span></div><div><b>' + m + '</b><span>minutes</span></div>';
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
    $('navMusicText').textContent = musicOn ? 'Music on' : 'Music';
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
  bgm.addEventListener('error', function () { musicOn = false; paintMusic(); $('navMusic').hidden = true; $('openMusic').hidden = true; });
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
    if (bookOn && !held && !busy && !sheetOpen) {
      const dur = PAGES[cur].dur;
      if (auto && dur > 0) {
        elapsed += dt;
        progress(elapsed / dur);
        if (elapsed >= dur) go(cur + 1);
      }
      if (PAGES[cur].id === 'story') story.tick(dt);
    }
    fx.frame(dt);
    requestAnimationFrame(loop);
  }

  // ---- the sheet of all events -------------------------------------------------------------

  const sheet = $('events');
  function openSheet() { sheetOpen = true; sheet.classList.add('is-open'); sheet.setAttribute('aria-hidden', 'false'); $('eventsClose').focus({ preventScroll: true }); }
  function closeSheet() { sheetOpen = false; sheet.classList.remove('is-open'); sheet.setAttribute('aria-hidden', 'true'); }

  // ---- wiring ------------------------------------------------------------------------------

  function startBook(at) {
    if (bookOn) return;
    book.hidden = false; $('bar').hidden = false; $('pager').hidden = false;
    drawFrames();
    cur = at || 0;
    pages[cur].classList.add('is-current');
    if (at) { pages[cur].classList.add('is-still'); auto = false; }
    document.body.classList.add('is-book');
    document.body.classList.remove('is-playing');
    bookOn = true; elapsed = 0;
    paint(); enter(cur); countdown();
    setInterval(countdown, 20000);
    fx.petals();
    store.set('seen', '1');
  }

  document.addEventListener('DOMContentLoaded', function () {
    build();
    paintMusic();

    const hash = window.location.hash.replace('#', '');
    const direct = hash === 'events' ? 0 : byId(hash);

    Intro.init(function () { startBook(direct > 0 ? direct : 0); });

    const ready = function () { document.body.classList.add('is-ready'); };
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(ready); setTimeout(ready, 2200); } else ready();

    if (store.get('seen')) $('openDirect').hidden = false;
    $('openMusic').addEventListener('click', function () { music(true); if (reduced) Intro.skip(); else Intro.play(); });
    $('openQuiet').addEventListener('click', function () { if (reduced) Intro.skip(); else Intro.play(); });
    $('openDirect').addEventListener('click', function () { Intro.skip(); });
    $('skip').addEventListener('click', function () { Intro.skip(); });

    // A link straight to a card (for example .../#wedding) opens the book at that card.
    if (direct >= 0 || hash === 'events') { Intro.skip(); if (hash === 'events') openSheet(); }

    $('navHome').addEventListener('click', function () { closeSheet(); manual(0); });
    $('navEvents').addEventListener('click', openSheet);
    $('eventsClose').addEventListener('click', closeSheet);
    sheet.addEventListener('click', function (e) {
      if (e.target === sheet) return closeSheet();
      const b = e.target.closest('[data-open]');
      if (b) { closeSheet(); manual(byId(b.getAttribute('data-open'))); }
    });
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
      if (act) {
        const a = act.getAttribute('data-act');
        if (a === 'next') { auto = true; go(cur + 1); paint(); }
        else if (a === 'events') openSheet();
        else if (a === 'replay') window.location.href = window.location.pathname + window.location.search;
        return;
      }
      if (e.target.closest('#reel')) { auto = false; paint(); story.next(); }
    });
    book.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.id === 'reel') { e.preventDefault(); auto = false; paint(); story.next(); }
    });

    // Swipe to turn the page; resting a finger on the page holds the story still.
    let sx = 0, sy = 0, st = 0;
    book.addEventListener('touchstart', function (e) { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now(); held = true; }, { passive: true });
    book.addEventListener('touchend', function (e) {
      held = false;
      const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.6 && Date.now() - st < 900) manual(cur + (dx < 0 ? 1 : -1));
    }, { passive: true });
    book.addEventListener('touchcancel', function () { held = false; }, { passive: true });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && sheetOpen) return closeSheet();
      if (!bookOn || sheetOpen) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') manual(cur + 1);
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') manual(cur - 1);
      else if (e.key === 'Home') manual(0);
    });

    let pending = 0;
    window.addEventListener('resize', function () {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(function () { if (bookOn) drawFrames(); });
    });

    requestAnimationFrame(loop);
  });
})();
