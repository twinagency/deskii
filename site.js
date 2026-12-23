// Shared receptionist website behaviour (16 Dec 2026). Reads the brand's data from <script id="data">.
(function () {
  var D = JSON.parse(document.getElementById('data').textContent);
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var ICON = {
    check: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    clock: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>',
    play: '<svg class="i" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4v16l13-8z"/></svg>',
    pause: '<svg class="i" viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
    cal: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
    phone: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>'
  };

  // header
  var hdr = $('header.top');
  var onScroll = function () { hdr.classList.toggle('scrolled', scrollY > 30); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  $('.burger').onclick = function () { hdr.classList.toggle('menu'); };
  $$('nav.main a').forEach(function (a) { a.addEventListener('click', function () { hdr.classList.remove('menu'); }); });

  // reveal on scroll
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else $$('.reveal').forEach(function (el) { el.classList.add('in'); });

  // particle field (the hotels page's wave of dots)
  function field(canvas, rgb, centerY) {
    var ctx = canvas.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2), W = 0, H = 0, pts = [], t0 = performance.now(), running = false, raf = 0;
    function rand(s) { var x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); }
    function build() {
      var r = canvas.getBoundingClientRect(); W = r.width; H = r.height; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(5200, (W * H) / 260)); pts = [];
      for (var i = 0; i < n; i++) { var u = rand(i + 1), v = rand(i * 7.13 + 3), w = rand(i * 3.71 + 11), g = (v + rand(i * 1.9 + 5) + rand(i * 2.3 + 7) - 1.5) / 1.5; pts.push({ x: u, off: g, s: .4 + w * 1.1, a: .18 + w * .6, ph: w * 6.283 }); }
    }
    function frame(now) {
      var t = (now - t0) / 1000; ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i], x = p.x * W, base = H * centerY + Math.sin(p.x * 5.2 + t * .35) * H * .16 * .55 + Math.sin(p.x * 11.7 - t * .22 + 1.3) * H * .16 * .25;
        var thick = H * .22 * (.55 + .45 * Math.sin(p.x * 3.1 + t * .18 + 2)), y = base + p.off * thick + Math.sin(t * .9 + p.ph) * 1.6;
        var edge = Math.min(1, Math.min(p.x, 1 - p.x) * 4.2), al = p.a * edge * (1 - Math.min(1, Math.abs(p.off) * .85));
        if (al <= .01) continue; ctx.fillStyle = 'rgba(' + (i % 5 === 0 ? rgb : '255,255,255') + ',' + al.toFixed(3) + ')'; ctx.fillRect(x, y, p.s, p.s);
      }
      if (running) raf = requestAnimationFrame(frame);
    }
    build(); frame(performance.now());
    if (!reduce && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && !running) { running = true; raf = requestAnimationFrame(frame); } else if (!e.isIntersecting && running) { running = false; cancelAnimationFrame(raf); } }); }).observe(canvas);
    var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { build(); frame(performance.now()); }, 150); });
  }
  $$('canvas.field').forEach(function (c) { field(c, D.accRgb, parseFloat(c.dataset.center || '.62')); });

  // overview tabs (cycle every 6 s until someone clicks)
  var ovt = $$('.ovtab'), ovp = $$('.ovpanel'), ovi = 0, ovAuto = true, ovTimer;
  function ov(i) { ovi = i; ovt.forEach(function (t, k) { t.setAttribute('aria-selected', k === i); }); ovp.forEach(function (p, k) { p.hidden = k !== i; }); }
  ovt.forEach(function (t, k) { t.onclick = function () { ovAuto = false; clearInterval(ovTimer); ov(k); }; });
  if (ovt.length && !reduce) ovTimer = setInterval(function () { if (ovAuto) ov((ovi + 1) % ovt.length); }, 6000);

  // capabilities
  var caps = $$('.cap');
  function cap(i) {
    var c = D.tasks[i]; caps.forEach(function (b, k) { b.setAttribute('aria-selected', k === i); });
    $('#capnum').textContent = String(i + 1).padStart(2, '0') + ' / ' + String(D.tasks.length).padStart(2, '0');
    $('#captitle').textContent = c[0]; $('#capdesc').textContent = c[2];
    $('#capchecks').innerHTML = c[3].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    $('#capsub').textContent = c[1];
  }
  caps.forEach(function (b, k) { b.onclick = function () { cap(k); }; }); if (caps.length) cap(0);

  // industries
  var itabs = $$('.indtab');
  function ind(i) {
    var g = D.ind[i]; itabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i); });
    var body = '<div class="bd"><span class="mono">' + esc(g.members.join(' · ')) + '</span><h3>' + esc(g.heading) + '</h3><ul class="checks">' + g.benefits.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>' + (g.link ? '<a class="more" href="' + esc(g.link[0]) + '">' + esc(g.link[1]) + ' →</a>' : '') + '</div>';
    var side = g.img ? '<img src="' + esc(g.img) + '" alt="' + esc(g.name) + '" loading="lazy">'
      : '<div class="side"><span class="mono">Where calls go · Example</span><div class="goes">' + (g.rows || []).map(function (r) { return '<div><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>'; }).join('') + '</div></div>';
    $('#indcard').innerHTML = side + body;
  }
  itabs.forEach(function (t, k) { t.onclick = function () { ind(k); }; }); if (itabs.length) ind(0);

  // video
  var film = $('.film');
  if (film) { var v = $('video', film); $('.go', film).onclick = function () { film.classList.add('playing'); v.controls = true; v.muted = false; v.play(); }; }

  // example call
  var au = $('#audio'), C = D.call;
  if (au && D.preview) { // preview without the recording: the same words and details, on a clock
    var fake = { t: 0, on: false, iv: 0, ev: {} };
    au = { get currentTime() { return fake.t; }, set currentTime(v) { fake.t = v; }, duration: C.length, get paused() { return !fake.on; },
      addEventListener: function (n, f) { (fake.ev[n] = fake.ev[n] || []).push(f); },
      play: function () { if (!fake.on) { fake.on = true; (fake.ev.play || []).forEach(function (f) { f(); }); fake.iv = setInterval(function () { fake.t += .25; if (fake.t >= C.length) { fake.t = C.length; au.pause(); } (fake.ev.timeupdate || []).forEach(function (f) { f(); }); }, 250); } return Promise.resolve(); },
      pause: function () { if (fake.on) { fake.on = false; clearInterval(fake.iv); (fake.ev.pause || []).forEach(function (f) { f(); }); } } };
  }
  if (au) {
    var fmt = function (s) { return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'); }, cur = -1, bars = $$('.wave i'), pl = $('.player');
    var sync = function () {
      var t = au.currentTime, d = au.duration || C.length; $('#fill').style.width = (t / d * 100) + '%'; $('#time').textContent = fmt(t) + ' / ' + fmt(d);
      var idx = 0; C.lines.forEach(function (l, k) { if (t >= l[0]) idx = k; });
      if (idx !== cur) { cur = idx; var l = C.lines[idx]; $('#line').textContent = l[2]; var sp = $('#who'); sp.className = 'speaker' + (l[1] ? '' : ' caller'); sp.textContent = l[1] ? D.name : 'Caller'; }
      C.details.forEach(function (f, k) { var b = $('#f' + k); var got = t >= f[2]; b.textContent = got ? f[1] : 'Listening…'; b.classList.toggle('wait', !got); });
      var done = t >= C.confirmed, st = $('#status'); st.classList.toggle('done', done); $('.ic', st).innerHTML = done ? ICON.check : ICON.clock;
      $('strong', st).textContent = done ? 'Appointment booked' : 'Waiting for confirmation'; $('small', st).textContent = done ? C.done_text : 'Ready for the calendar and customer confirmation';
    };
    var wv = function () { if (!au.paused) bars.forEach(function (b) { b.style.height = (15 + Math.random() * 85) + '%'; }); else bars.forEach(function (b) { b.style.height = '20%'; }); };
    setInterval(wv, 140);
    au.addEventListener('timeupdate', sync); au.addEventListener('loadedmetadata', sync);
    au.addEventListener('play', function () { $('#play').innerHTML = ICON.pause; pl.classList.add('on'); });
    au.addEventListener('pause', function () { $('#play').innerHTML = ICON.play; pl.classList.remove('on'); });
    $('#play').onclick = function () { au.paused ? au.play() : au.pause(); };
    $('#back').onclick = function () { au.currentTime = Math.max(0, au.currentTime - 10); sync(); };
    $('#fwd').onclick = function () { au.currentTime = Math.min(au.duration || C.length, au.currentTime + 10); sync(); };
    $('#track').onclick = function (e) { var r = e.currentTarget.getBoundingClientRect(); au.currentTime = (e.clientX - r.left) / r.width * (au.duration || C.length); sync(); };
    $$('[data-act=play]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); $('#how').scrollIntoView({ behavior: 'smooth' }); setTimeout(function () { au.play().catch(function () {}); }, 600); }); });
    sync();
  }

  // time calculator
  var cc = $('#calc-calls');
  if (cc) {
    var cm = $('#calc-mins'), calc = function () {
      $('#out-calls').textContent = cc.value; $('#out-mins').textContent = cm.value;
      var h = cc.value * cm.value * 5 / 60; $('#calc-res').firstChild.textContent = (Math.round(h * 10) / 10) + ' hours on the phone per five-day week.';
    };
    cc.oninput = cm.oninput = calc; calc();
  }

  // missed-call calculator (an estimate from the visitor's own numbers)
  var lc = $('#lc-calls');
  if (lc) {
    var money = function (n) { return 'A$' + Math.round(n).toLocaleString('en-AU'); };
    var lcalc = function () {
      var v = {}; ['calls', 'miss', 'book', 'val'].forEach(function (k) { v[k] = +$('#lc-' + k).value; });
      $('#lco-calls').textContent = v.calls; $('#lco-miss').textContent = v.miss + '%'; $('#lco-book').textContent = v.book + '%'; $('#lco-val').textContent = money(v.val);
      var missed = v.calls * 52 / 12 * v.miss / 100, jobs = missed * v.book / 100, month = jobs * v.val;
      $('#lc-month').textContent = money(month) + ' a month'; $('#lc-year').textContent = money(month * 12);
      $('#lc-jobs').textContent = Math.round(jobs * 10) / 10; $('#lc-missed').textContent = Math.round(missed);
      var need = D.plan ? Math.ceil(D.plan[1] / v.val) : 0;
      $('#lc-plan').textContent = D.plan ? D.plan[0] + ' is ' + money(D.plan[1]) + ' a month. ' + (need <= 1 ? 'One saved job' : need + ' saved jobs') + ' a month would cover it.' : '';
    };
    ['calls', 'miss', 'book', 'val'].forEach(function (k) { $('#lc-' + k).oninput = lcalc; }); lcalc();
  }

  // contact form: sent to the business's own email through the site's /api/contact
  var F = $('#cform');
  if (F && D.contact) {
    var msg = $('#cmsg'), say = function (t, ok) { msg.textContent = t; msg.className = 'cmsg ' + (ok ? 'ok' : 'bad'); };
    F.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var d = {}; new FormData(F).forEach(function (v, k) { d[k] = String(v).trim(); });
      if (!d.name) return say('Please add your name.');
      if (!d.phone && !d.email) return say('Please add a phone number or an email so we can reach you.');
      if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return say('Please check your email address.');
      var btn = $('button[type=submit]', F); btn.disabled = true; say('Sending…', true);
      var fail = function () { btn.disabled = false; say('Sorry, that didn’t send.' + (D.contact.email ? ' Please email us at ' + D.contact.email + '.' : ' Please try again.')); };
      fetch(D.contact.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
        .then(function (r) { if (!r.ok) throw 0; F.reset(); btn.disabled = false; say('Thanks, ' + d.name.split(' ')[0] + '. We’ve got your details and will be in touch soon.', true); })
        .catch(fail);
    });
  }

  // demo dashboard (sample data only)
  var M = $('#modal');
  if (M && D.demo) {
    var tab = 'calls', TITLES = { calls: 'Calls', bookings: 'Bookings', followups: 'Follow-ups' }, ICS = { g: ICON.cal, o: ICON.clock, b: ICON.phone };
    var render = function (rec) {
      var list = D.demo[tab]; $$('.dtab').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === tab); }); $('#dtitle').textContent = TITLES[tab];
      var pick = list.find(function (r) { return r.id === rec; }) || list[0];
      $('#dlist').innerHTML = list.map(function (r) { return '<button class="drow' + (r === pick ? ' on' : '') + '" data-id="' + r.id + '"><span class="ic ' + r.ic + '">' + ICS[r.ic] + '</span><span><b>' + esc(r.name) + '</b><small>' + esc(r.sub) + '</small></span><span class="badge ' + r.st[0] + '">' + esc(r.st[1]) + '</span></button>'; }).join('');
      $('#ddetail').innerHTML = '<span class="badge ' + pick.st[0] + '">' + esc(pick.st[1]) + '</span><h4>' + esc(pick.name) + '</h4><span class="mono">' + esc(pick.when) + '</span><div class="box"><span class="mono">Summary</span>' + esc(pick.sum) + '</div><div class="box"><span class="mono">Next step</span>' + esc(pick.next) + '</div>';
      $$('.drow').forEach(function (b) { b.onclick = function () { render(b.dataset.id); }; });
    };
    var open = function () { M.classList.add('open'); document.body.style.overflow = 'hidden'; render(); };
    var shut = function () { M.classList.remove('open'); document.body.style.overflow = ''; };
    $$('[data-act=demo]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); hdr.classList.remove('menu'); open(); }); });
    $$('.dtab').forEach(function (b) { b.onclick = function () { tab = b.dataset.tab; render(); }; });
    $('#close').onclick = shut; M.addEventListener('click', function (e) { if (e.target === M) shut(); }); addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });
  }
})();
