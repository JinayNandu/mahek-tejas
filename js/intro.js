/*
 * The opening film: the riverbank of Kashi, the camera lifting to the sky,
 * the hands of Shiva and Parvati meeting, and the wedding logo and hashtag
 * appearing above them.
 *
 * The whole film is one function of time, render(t). Nothing is triggered
 * by timers, so it can be paused, skipped, or shown at any moment, and it
 * can never fall out of step with itself on a slow phone.
 */
window.Intro = (function () {
  const $ = (id) => document.getElementById(id);
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const bell = (t, a, b, c, d) => Math.min(seg(t, a, b), 1 - seg(t, c, d));

  const END = 22.4;   // seconds: the page turns here

  let el = {}, hands = null, letters = [], range = { from: 800, to: 1500 }, kashiY = 1400;
  let t = 0, last = 0, raf = 0, playing = false, finished = false, whenDone = null;

  function init(done) {
    whenDone = done;
    el = {
      intro: $('intro'), world: $('world'), garlands: $('garlands'),
      lines: Array.prototype.slice.call(document.querySelectorAll('#lines p')),
      veil: $('veil'), mist: $('mist'), glow: $('glow'),
      logo: $('logo'), shine: $('shine'), sparks: $('sparks'),
      handsRoot: $('hands'), tag: $('tag'), rule: $('rule'),
    };
    const data = window.INVITE;
    el.lines.forEach((p, i) => { p.textContent = data.opening[i] || ''; });

    Scene.build(el.world, el.garlands);
    hands = Hands.mount(el.handsRoot);

    el.tag.setAttribute('aria-label', data.hashtag);
    el.tag.innerHTML = data.hashtag.split('').map((ch) => '<span aria-hidden="true">' + ch + '</span>').join('');
    letters = Array.prototype.slice.call(el.tag.children);

    // sparkles scattered round the logo
    let s = '';
    const r = (function (a) { return function () { a = (a * 9301 + 49297) % 233280; return a / 233280; }; })(17);
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 + r() * 0.5, rad = 0.56 + r() * 0.34, size = 7 + r() * 9;
      s += '<i class="spark" data-a="' + ang.toFixed(3) + '" data-r="' + rad.toFixed(3) + '" style="width:' + size.toFixed(1) + 'px;height:' + size.toFixed(1) + 'px;margin:' + (-size / 2).toFixed(1) + 'px;animation-delay:' + (-r() * 2.6).toFixed(2) + 's;animation-duration:' + (2 + r() * 1.6).toFixed(2) + 's"></i>';
    }
    el.sparks.innerHTML = s;

    layout();
    let pending = 0;
    window.addEventListener('resize', function () {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(function () {
        if (finished) return;
        Scene.buildGarlands(el.garlands);
        layout();
      });
    });
  }

  function layout() {
    Scene.resize();
    range = Scene.travel();
    const vw = window.innerWidth, vh = window.innerHeight;
    const u = clamp(Math.min(vw / 440, vh / 620), 0.6, 1.75);
    kashiY = vw / vh > 1.15 ? 1372 : Scene.KASHI_Y;   // on wide screens the skyline sits a little lower
    hands.reach = vw / (2 * u) + 150;      // far enough that both hands begin off-screen
    Hands.layout(hands, u, vw / 2);
    const lw = el.logo.offsetWidth || Math.min(vw * 0.8, vh * 0.41, 400);
    Array.prototype.forEach.call(el.sparks.children, function (sp) {
      const a = parseFloat(sp.getAttribute('data-a')), rr = parseFloat(sp.getAttribute('data-r')) * lw * 0.74;
      sp.style.left = (Math.cos(a) * rr).toFixed(1) + 'px';
      sp.style.top = (Math.sin(a) * rr * 0.98).toFixed(1) + 'px';
    });
    render(t);
  }

  function line(i, a, b, c, d) {
    const p = el.lines[i];
    if (!p) return;
    const k = bell(t, a, b, c, d);
    p.style.opacity = k.toFixed(3);
    p.style.transform = 'translate3d(0,' + ((1 - seg(t, a, b)) * 14 - seg(t, c, d) * 10).toFixed(1) + 'px,0)';
  }

  function render(now) {
    t = now;
    // The camera: a slow glide along the ghats, then a lift from the river to the sky.
    const pan = easeSine(seg(t, 0.2, 9.8));
    const tilt = easeIO(seg(t, 8.8, 12.4));
    Scene.look(lerp(range.from, range.to, pan), lerp(kashiY, Scene.HEAVEN_Y, tilt), 1 + 0.07 * pan - 0.07 * tilt);

    line(0, 1.3, 2.5, 4.7, 5.5);
    line(1, 5.7, 6.9, 8.7, 9.5);
    el.garlands.style.opacity = (1 - seg(t, 8.6, 10.2)).toFixed(3);

    // Light gathers in the sky.
    el.veil.style.opacity = easeIO(seg(t, 10.0, 13.0)).toFixed(3);
    el.mist.style.opacity = seg(t, 10.4, 12.6).toFixed(3);

    // The hands reach, meet, and hold.
    el.handsRoot.style.opacity = seg(t, 10.9, 11.4).toFixed(3);
    Hands.pose(hands, seg(t, 11.0, 14.7), seg(t, 14.6, 15.6));

    const lit = easeOut(seg(t, 13.9, 15.6));
    const flash = bell(t, 14.2, 14.9, 15.1, 16.6);
    el.glow.style.opacity = (0.5 * lit + 0.5 * flash).toFixed(3);
    el.glow.style.transform = 'scale(' + ((0.4 + 0.6 * lit) * (1 + 0.05 * Math.sin(t * 1.5))).toFixed(4) + ')';

    // The wedding logo, then the hashtag.
    const lg = easeOut(seg(t, 15.3, 17.4));
    el.logo.style.opacity = lg.toFixed(3);
    el.logo.style.transform = 'translate(-50%,-50%) scale(' + lerp(0.86, 1, lg).toFixed(4) + ')';
    el.logo.style.filter = lg < 0.999 ? 'blur(' + ((1 - lg) * 9).toFixed(2) + 'px)' : 'none';
    el.shine.style.transform = 'translate3d(' + lerp(-140, 330, easeIO(seg(t, 16.8, 18.6))).toFixed(1) + '%,0,0) skewX(-16deg)';
    el.sparks.style.opacity = seg(t, 15.9, 17).toFixed(3);

    for (let i = 0; i < letters.length; i++) {
      const k = easeOut(seg(t, 17.6 + i * 0.075, 18.4 + i * 0.075));
      letters[i].style.opacity = k.toFixed(3);
      letters[i].style.transform = 'translate3d(0,' + ((1 - k) * 12).toFixed(1) + 'px,0)';
    }
    el.rule.style.opacity = seg(t, 19.1, 20).toFixed(3);
  }

  function tick(now) {
    if (!playing) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    render(t + dt);
    if (t >= END) { finish(true); return; }
    raf = requestAnimationFrame(tick);
  }

  function play() {
    if (playing || finished) return;
    playing = true;
    document.body.classList.add('is-playing');
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }

  // turn: true to close with the page-turn, false to fade straight out.
  function finish(turn) {
    if (finished) return;
    finished = true;
    playing = false;
    cancelAnimationFrame(raf);
    const node = el.intro;
    const gone = function () { node.hidden = true; el.world.innerHTML = ''; };
    if (whenDone) whenDone();
    if (turn) {
      node.classList.add('is-turning');
      node.addEventListener('animationend', function (e) { if (e.target === node) gone(); });
      setTimeout(gone, 2400);
    } else {
      node.style.transition = 'opacity .7s ease';
      node.style.opacity = '0';
      node.style.pointerEvents = 'none';
      setTimeout(gone, 800);
    }
  }

  return {
    init: init, play: play,
    skip: function () { finish(playing); },
    seek: function (s) { render(s); },          // for looking at any moment of the film
    isDone: function () { return finished; },
    END: END,
  };
})();
