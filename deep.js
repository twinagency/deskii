(function () {
  var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var phone = function () { return window.innerWidth <= 900; };
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // menu + nav turns solid after the hero
  var nav = $('#nav'), hero = $('.hero');
  $('.burger').onclick = function () { nav.classList.toggle('open'); };
  $$('.nav nav a').forEach(function (a) { a.onclick = function () { nav.classList.remove('open'); }; });

  // reveal on scroll
  var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }); }, { threshold: .15 });
  $$('.rv').forEach(function (el) { io.observe(el); });

  // count up
  var co = new IntersectionObserver(function (es) { es.forEach(function (en) {
    if (!en.isIntersecting) return; co.unobserve(en.target);
    var el = en.target, to = +el.dataset.count, t0 = performance.now();
    (function step(t) { var p = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); })(t0);
  }); }, { threshold: .6 });
  $$('[data-count]').forEach(function (el) { if (still) el.textContent = el.dataset.count; else co.observe(el); });

  // the six steps
  var steps = $$('#steps li'), scenes = $$('.scene'), wrap = $('.stackwrap'), bar = $('#progbar'), cur = -1, timer;
  function typeIn(scene) {
    var em = scene.querySelector('[data-type]'); if (!em) return;
    var txt = em.dataset.type, i = 0; em.textContent = '';
    clearInterval(em._t); em._t = setInterval(function () { em.textContent = txt.slice(0, ++i); if (i >= txt.length) clearInterval(em._t); }, 45);
  }
  function show(i) {
    if (i === cur) return; cur = i;
    steps.forEach(function (li, j) { li.classList.toggle('on', j === i); });
    scenes.forEach(function (s, j) { s.classList.toggle('on', j === i); });
    typeIn(scenes[i]);
  }
  function auto() { clearInterval(timer); timer = setInterval(function () { show((cur + 1) % steps.length); }, 3800); }
  steps.forEach(function (li, j) { li.querySelector('button').onclick = function () {
    if (phone()) { show(j); auto(); return; }
    var r = wrap.getBoundingClientRect(), span = wrap.offsetHeight - window.innerHeight;
    window.scrollTo({ top: window.scrollY + r.top + span * (j + .5) / steps.length, behavior: 'smooth' });
  }; });
  show(0);

  // scroll effects: nav, sticky steps, parallax
  var par = $$('[data-par]');
  function onScroll() {
    var y = window.scrollY;
    nav.classList.toggle('solid', y > hero.offsetHeight - 80);
    if (!phone()) {
      var r = wrap.getBoundingClientRect(), span = wrap.offsetHeight - window.innerHeight;
      var p = Math.max(0, Math.min(.999, -r.top / span));
      show(Math.floor(p * steps.length)); bar.style.width = (p * 100) + '%';
    }
    if (!still) par.forEach(function (el) {
      var b = el.parentNode.getBoundingClientRect(), mid = b.top + b.height / 2 - window.innerHeight / 2;
      el.style.transform = 'translate3d(0,' + (mid * -(+el.dataset.par)).toFixed(1) + 'px,0)';
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', onScroll);
  onScroll();
  if (phone()) auto();
  window.addEventListener('resize', function () { if (phone()) auto(); else clearInterval(timer); });

  // example call
  var aud = $('#aud'), lines = $$('#lines li'), card = $('.glass-card'), clock = $('#clock'), play = $('#play');
  card.classList.add('idle');
  play.onclick = function () { if (aud.paused) aud.play(); else aud.pause(); };
  $$('[data-act=play]').forEach(function (a) { a.addEventListener('click', function () { setTimeout(function () { if (aud.paused) aud.play(); }, 600); }); });
  aud.onplay = function () { card.classList.remove('idle'); card.classList.add('playing'); play.textContent = '❚❚ Pause the call'; };
  aud.onpause = function () { card.classList.remove('playing'); play.textContent = '▶ Play the call'; };
  aud.ontimeupdate = function () {
    var t = aud.currentTime, on = null;
    lines.forEach(function (li) { if (+li.dataset.t <= t) on = li; li.classList.remove('on'); });
    if (on) { on.classList.add('on'); var ol = on.parentNode; ol.scrollTo({ top: on.offsetTop - ol.offsetTop - 110, behavior: 'smooth' }); }
    clock.textContent = Math.floor(t / 60) + ':' + ('0' + Math.floor(t % 60)).slice(-2);
    $('#done').classList.toggle('show', t > 75);
  };
  aud.onended = function () { $('#done').classList.add('show'); card.classList.remove('playing'); };

  // video button
  var vb = document.querySelector('a[href="#vid"]');
  if (vb) vb.onclick = function (ev) { ev.preventDefault(); var v = $('#vid'); v.scrollIntoView({ behavior: 'smooth', block: 'center' }); v.play(); };

  // industries
  var panes = $$('.ip');
  $$('.it').forEach(function (b) { b.onclick = function () {
    $$('.it').forEach(function (x) { x.classList.toggle('on', x === b); });
    panes.forEach(function (p, j) { p.hidden = j !== +b.dataset.i; });
  }; });

  // calculator
  var cc = $('#cc'), cm = $('#cm');
  function calc() { $('#oc').textContent = cc.value; $('#om').textContent = cm.value; var h = cc.value * cm.value * 5 / 60; $('#cr').textContent = (Math.round(h * 10) / 10) + ' hours on the phone per five-day week.'; }
  if (cc && cm) { cc.oninput = cm.oninput = calc; calc(); }
})();
