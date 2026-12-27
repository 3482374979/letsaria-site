/* letsaria.com 홈의 움직임. 밖으로 보내는 것 없음. 이 대본이 없어도 글과 화면은 모두 읽힘. */
(function () {
  'use strict';
  window.__aria = 1;
  var root = document.documentElement;
  var $ = function (s, e) { return (e || document).querySelector(s); };
  var $$ = function (s, e) { return [].slice.call((e || document).querySelectorAll(s)); };
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var mix = function (a, b, t) { return a + (b - a) * t; };
  var ease = function (t) { return t * t * (3 - 2 * t); };
  // 움직임을 쓰는지, 무대를 화면에 붙여 두는지(글이 넘치면 붙이지 않고 쌓음)
  var pinned = root.classList.contains('mo'), motion = pinned || root.classList.contains('flat');

  /* ---------- 머리: 테마 · 메뉴 ---------- */
  var themes = $('.themes');
  if (themes) {
    themes.hidden = false;
    var KEY = 'aria-theme';
    var paint = function (v) { $$('button', themes).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === v)); }); };
    themes.addEventListener('click', function (e) {
      var b = e.target.closest('button'), v;
      if (!b) return;
      v = b.dataset.v;
      if (v === 'system') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', v);
      try { if (v === 'system') localStorage.removeItem(KEY); else localStorage.setItem(KEY, v); } catch (x) {}
      paint(v); seeds = [];
    });
    paint(root.getAttribute('data-theme') || 'system');
  }
  var menu = $('.menu');
  document.addEventListener('click', function (e) { if (menu.open && (!menu.contains(e.target) || e.target.closest('nav a'))) menu.open = false; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.open) { menu.open = false; $('summary', menu).focus(); } });

  /* ---------- 하루 무대 ---------- */
  var stage = $('.stage'), pin = $('.pin'), steps = $$('.step'), band = $('.band'), tape = $('.tape'), nowm = $('.nowm'), nowb = $('.nowm b'), hero = $('.hero'), h1 = $('h1'), D = window.__dots;
  // 무대의 눈금(화면 높이 단위): 첫 화면이 일어서는 길이, 걸음마다 바뀌는 자리
  var RISE = 0.86, AT = [0.5, 1.5, 2.42, 3.34, 4.26], END = 5.3, HOURS = [0, 8, 10, 14.8333, 21];
  // 화면이 낮은 휴대폰에서 앱의 속이 굴러 올라가는 것: 보여야 할 곳의 아랫변(pt), 굴리는 길이(pt), 굴리는 때(없으면 처음부터)
  var NEED = [546, 530, 530, 526, 614], LIFT = [128, 170, 170, 144, 160], WHEN = [0.94, 1.76, 0, 3.6, 0];
  var G = {}, cur = -1, wasT = 0, seeds = [], slides = steps.map(function (s) { return $('.sl', s) || $('.dock', s); });
  function measure() {
    var vh = pin.clientHeight, W = pin.clientWidth, wide = W >= 900, ph = $('.ph', steps[0]), bh = band.offsetHeight, sayEnd = 0;
    var heroEnd = hero.offsetTop + hero.offsetHeight;
    if (!wide) steps.forEach(function (s) { var y = $('.say', s); sayEnd = Math.max(sayEnd, y.offsetTop + y.offsetHeight); });
    // 뒤로 누인 만큼 윗변이 내려가므로 그만큼 올려 둠
    var a0 = 20 * Math.PI / 180, s0 = wide ? 0.98 : 1.04, o = ph.offsetHeight * 0.6, dip = o - s0 * o * Math.cos(a0) * 1500 / (1500 + s0 * o * Math.sin(a0));
    G = {
      vh: vh, W: W, wide: wide, y0: stage.offsetTop,
      top0: heroEnd + (wide ? 40 : 26) - dip, top1: wide ? Math.max(84, (vh - bh - ph.offsetHeight) / 2 + 40) : sayEnd + 22,
      cx: wide ? W * 0.665 : W / 2, k0: W / (wide ? 18.6 : 19), o0: 6.2, k1: wide ? 150 : 84
    };
    var pt = ph.offsetWidth / 426, seen = (vh - bh - G.top1) / pt - 12;
    G.lift = LIFT.map(function (l, k) { return !wide && NEED[k] - seen > 8 ? l * pt : 0; });
    stage.classList.toggle('short', G.lift.some(Boolean));
    if (D && !D.busy) D.size();
  }
  function phonePose(e) {
    var x = mix(G.W / 2, G.cx, e) - G.W / 2, y = mix(G.top0, G.top1, e), a = mix(20, 0, e), s = mix(G.wide ? 0.98 : 1.04, 1, e);
    var t = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)' + (a > 0.05 ? ' perspective(1500px) rotateX(' + a.toFixed(2) + 'deg) scale(' + s.toFixed(4) + ')' : '');
    steps.forEach(function (s) { $('.ph', s).style.transform = t; });
  }
  function slideAt(u) {
    slides.forEach(function (n, k) {
      var y = G.lift[k] * (WHEN[k] ? ease(clamp((u - WHEN[k]) / 0.34)) : 1), t = y ? 'translate3d(0,' + (-y).toFixed(1) + 'px,0)' : '';
      if (n._t !== t) n.style.transform = n._t = t;
    });
  }
  function clock(h) {
    var m = Math.round(h * 12) * 5, H = Math.floor(m / 60), M = m % 60, ap = nowb.dataset[H < 12 ? 'am' : 'pm'], t = ((H + 11) % 12 + 1) + ':' + (M < 10 ? '0' : '') + M;
    return root.lang === 'en' ? t + ' ' + ap : ap + ' ' + t;
  }
  // 하루 줄: 처음엔 내일 하루가 다 보이고, 아침부터는 지금 선 아래로 시간이 흐름
  function tapeAt(u) {
    var z = ease(clamp((u - 1.12) / 0.5)), k = mix(G.k0, G.k1, z), h = HOURS[1], i, x, c;
    for (i = 2; i < 5; i++) h = mix(h, HOURS[i], ease(clamp((u - (AT[i] - 0.3)) / 0.5)));
    x = mix(0, G.cx - (h - G.o0) * G.k1, z);
    if (tape._k !== k) { tape._k = k; tape.style.setProperty('--k', k.toFixed(3) + 'px'); }
    tape.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
    nowm.style.transform = 'translate3d(' + (x + (h - G.o0) * k).toFixed(1) + 'px,0,0)';
    c = clock(h);
    if (c !== nowb.textContent) nowb.textContent = c;
  }
  // 점이 내려앉을 자리 = 점선 칸 둘의 둘레
  function targets() {
    var o = pin.getBoundingClientRect();
    seeds = $$('.tape .sug').map(function (n) {
      var b = n.getBoundingClientRect(), x = b.left - o.left + 1, y = b.top - o.top + 1, w = b.width - 2, h = b.height - 2, r = h / 2, f = w - h, L = 2 * f + Math.PI * h, c = Math.max(12, Math.round(L / 4)), p = [], i, d;
      for (i = 0; i < c; i++) {
        d = i / c * L;
        if (d < f) p.push([x + r + d, y]);
        else if ((d -= f) < Math.PI * r) p.push([x + w - r + Math.sin(d / r) * r, y + r - Math.cos(d / r) * r]);
        else if ((d -= Math.PI * r) < f) p.push([x + w - r - d, y + h]);
        else { d -= f; p.push([x + r - Math.sin(d / r) * r, y + r + Math.cos(d / r) * r]); }
      }
      return { p: p, c: getComputedStyle(n).borderTopColor.match(/[\d.]+/g).map(Number) };
    });
  }
  // t 0 → 1: 제목의 점이 하루 줄로
  function fall(t) {
    var x = D.x, P = D.p, i, p, q, k, g, b, set, X, Y, R;
    x.setTransform(D.d, 0, 0, D.d, 0, 0); x.clearRect(0, 0, D.w, D.h);
    for (g = 0; g < 2; g++) for (set = seeds[g], b = 0; b < 5; b++) {
      x.beginPath();
      x.fillStyle = 'rgb(' + [0, 1, 2].map(function (j) { return Math.round(mix(255, set.c[j], b / 4)); }).join(',') + ')';
      for (i = 0; i < P.length; i++) {
        p = P[i];
        if ((p.u + (p.v - 0.5) * 0.2 < 0.5 ? 0 : 1) !== g) continue;
        k = clamp(t * 1.5 - (1 - p.v) * 0.2 - p.a * 0.3);
        if (Math.min(4, Math.max(0, (k - 0.5) * 10) | 0) !== b) continue;
        q = set.p[(i * 7) % set.p.length]; k = ease(k);
        X = mix(p.x, q[0], k) + Math.sin(k * Math.PI) * (p.b - 0.5) * G.W * 0.16; Y = mix(p.y, q[1], k * k); R = mix(D.r, 1.15, k);
        x.moveTo(X + R, Y); x.arc(X, Y, R, 0, 7);
      }
      x.fill();
    }
  }
  // 걸음 안에서 한 번 누르는 것: 2 = 적용, 4 = 모두 다시 정하기. 뒤에서 돌아오면 이미 눌린 모습
  var acting = 0;
  function did(n, v) {
    steps[n].classList.toggle('did', v);
    $$('.first', steps[n]).forEach(function (x) { x.classList.toggle('put', v); });
  }
  function put() { if (cur > 2 || (cur === 2 && steps[2].classList.contains('did'))) stage.dataset.put = 1; else delete stage.dataset.put; }
  function act(n, from) {
    clearTimeout(acting);
    if (n === 2 || n === 4) {
      did(n, from > n);
      if (from < n) acting = setTimeout(function () {
        steps[n].classList.add('press');
        acting = setTimeout(function () { steps[n].classList.remove('press'); did(n, true); put(); }, 260);
      }, 700);
    }
    put();
  }
  function setStep(n) {
    if (n === cur) return;
    var from = cur;
    steps.forEach(function (s, i) { s.classList.toggle('was', i === from); s.classList.toggle('on', i === n); s.classList.remove('press'); });
    clearTimeout(wasT); wasT = setTimeout(function () { steps.forEach(function (s) { s.classList.remove('was'); }); }, 460);
    stage.dataset.sky = n < 1 ? 'dusk' : n < 4 ? 'noon' : 'night';
    stage.dataset.day = n < 1 ? 'tomorrow' : 'today';
    cur = n; act(n, from);
  }
  // 붙은 무대를 풀 때: 손댄 자리를 모두 되돌려 쌓인 판으로
  function unpin() {
    clearTimeout(acting); clearTimeout(wasT); cur = -1;
    steps.forEach(function (s) { s.classList.remove('on', 'was', 'press'); $('.ph', s).style.transform = ''; });
    slides.forEach(function (n) { n.style.transform = n._t = ''; });
    did(2, true);
    [hero, h1, $('.sub', hero), $('.cta', hero), tape, nowm].forEach(function (n) { n.removeAttribute('style'); });
    ['sky', 'day', 'seed', 'put'].forEach(function (k) { delete stage.dataset[k]; });
    stage.classList.remove('short', 'told'); tape._k = 0;
    if (D) { D.on = 0; D.x.setTransform(1, 0, 0, 1, 0, 0); D.x.clearRect(0, 0, D.cv.width, D.cv.height); }
  }
  function refit() {
    var was = pinned;
    root.classList.add('mo'); pinned = window.__fits();
    root.classList.toggle('mo', pinned); root.classList.toggle('flat', !pinned);
    if (was && !pinned) unpin();
  }
  var lastE = -1, fell = -1, f = 1;
  function drawStage() {
    var u = Math.max(0, (scrollY - G.y0) / G.vh), e = ease(clamp(u / RISE)), n = 0, i, t;
    if (u > END + 1.1 && cur === 4) return;
    if (e !== lastE) {
      phonePose(e); lastE = e;
      f = clamp(1 - (u - 0.03) / 0.3);
      hero.style.transform = 'translate3d(0,' + (-u * G.vh * 0.42).toFixed(1) + 'px,0)';
      hero.style.visibility = f > 0 ? '' : 'hidden';
      hero.style.pointerEvents = f < 0.4 ? 'none' : '';
      $('.sub', hero).style.opacity = $('.cta', hero).style.opacity = f;
    }
    for (i = 1; i < AT.length; i++) if (u >= AT[i]) n = i;
    setStep(n);
    stage.classList.toggle('told', u > AT[0]);
    tapeAt(u); slideAt(u);
    if (!D) { stage.dataset.seed = 1; h1.style.opacity = f; return; }
    if (D.busy) return;
    t = clamp((u - 0.015) / 0.8);
    if (t !== fell) {
      fell = t;
      h1.style.opacity = t ? 0 : '';
      if (t > 0 && t < 1) { if (!seeds.length) targets(); fall(t); D.on = 1; }
      else if (D.on) { D.on = 0; D.x.setTransform(1, 0, 0, 1, 0, 0); D.x.clearRect(0, 0, D.cv.width, D.cv.height); }
    }
    if (t > 0.9) stage.dataset.seed = 1; else delete stage.dataset.seed;
  }

  /* ---------- 굴림 하나로 묶음 ---------- */
  var where = $('.where b'), mini = $('.mini i'), secs = [], doc = 1, tick = 0;
  function here() {
    var y = scrollY + innerHeight * 0.4, n = '', i;
    for (i = 0; i < secs.length; i++) if (secs[i].y <= y) n = secs[i].n;
    if (pinned && cur >= 0 && scrollY < G.y0 + stage.offsetHeight - G.vh * 0.6) n = steps[cur].dataset.name;
    if (where.textContent !== n) where.textContent = n;
    mini.style.transform = 'translate3d(' + (clamp(scrollY / doc) * (mini.parentNode.offsetWidth - 3)).toFixed(1) + 'px,0,0)';
  }
  function frame() { tick = 0; if (pinned) drawStage(); here(); }
  function ask() { if (!tick) tick = requestAnimationFrame(frame); }
  function layout() {
    if (motion) refit();
    if (pinned) { measure(); seeds = []; lastE = fell = -1; tape._k = 0; }
    secs = $$('[data-name]').filter(function (s) { return !pinned || !s.classList.contains('step'); }).map(function (s) { return { y: s.getBoundingClientRect().top + scrollY, n: s.dataset.name }; });
    doc = Math.max(1, root.scrollHeight - innerHeight);
    ask();
  }
  // 무대 안의 자리로 가는 주소(#morning 등)
  function toStep(id) {
    if (pinned) for (var i = 0; i < steps.length; i++) if (steps[i].id === id) { scrollTo(0, G.y0 + (i ? AT[i] + 0.36 : 0.9) * G.vh); return true; }
  }

  /* ---------- 보일 때 한 번씩, 한 번에 하나만 움직임 ---------- */
  var queue = [], playing = null, timer = 0;
  function next() {
    var q;
    clearTimeout(timer); playing = null;
    while (queue.length && !playing) { q = queue.shift(); if (q._in && q.classList.contains('wait')) playing = q; }
    if (!playing) return;
    playing.classList.remove('wait');
    if (playing._go) playing._go();
    timer = setTimeout(next, +playing.dataset.play);
  }
  function player() {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var n = e.target;
        n._in = e.intersectionRatio >= 0.4 || e.intersectionRect.height > innerHeight * 0.5;
        if (n._in && n !== playing && n.classList.contains('wait') && queue.indexOf(n) < 0) queue.push(n);
      });
      if (queue.length && (!playing || !playing._in)) next();
    }, { threshold: [0.05, 0.15, 0.25, 0.4] });
    $$('[data-play]').forEach(function (n) {
      if (n.getBoundingClientRect().top < innerHeight * 0.5) return;
      n.classList.add('run', 'wait'); io.observe(n);
    });
  }
  // 루틴 카드의 남은 시간: 단계마다 [처음 초, 누를 때 초, 시작 ms, 길이 ms]
  var rou = $('.m-rou'), left = $$('.rs strong', rou), RUN = [[120, 64, 100, 850], [60, 38, 1400, 620], [300, 168, 2450, 1000]];
  function count(ms) {
    left.forEach(function (n, k) {
      var r = RUN[k], v = Math.round(mix(r[0], r[1], clamp((ms - r[2]) / r[3]))), t = Math.floor(v / 60) + ':' + (v % 60 < 10 ? '0' : '') + v % 60;
      if (n.textContent !== t) n.textContent = t;
    });
  }
  rou._go = function () { var t0 = performance.now(); (function f(t) { count(t - t0); if (t - t0 < 3600) requestAnimationFrame(f); })(t0); };
  // 끝: 흩어진 점이 Aria의 얼굴로 모임
  var face = $('.face');
  face._go = function () {
    var box = face.parentNode, cv = document.createElement('canvas'), x = cv.getContext('2d'), d = Math.min(devicePixelRatio || 1, 2), W = box.clientWidth, H = box.clientHeight;
    var o = box.getBoundingClientRect(), b = $('svg', face).getBoundingClientRect(), k = b.width / 172, g = 172 / 40, path = new Path2D($('path', face).getAttribute('d')), P = [], i, j, t0 = performance.now();
    var eye = function (cx) { return Math.pow((i - cx) / 9, 2) + Math.pow((j - 132) / 14, 2) < 1; };
    cv.className = 'fdots'; cv.width = W * d; cv.height = H * d; cv.style.width = W + 'px'; cv.style.height = H + 'px'; box.appendChild(cv);
    for (j = 46 + g / 2; j < 206; j += g) for (i = 34 + g / 2; i < 206; i += g) if (x.isPointInPath(path, i, j) && !eye(101) && !eye(139)) P.push([b.left - o.left + (i - 34) * k, b.top - o.top + (j - 46) * k, Math.random(), Math.random()]);
    (function f(t) {
      var e = (t - t0) / 1500, n, p, z, X, Y, R;
      x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H);
      if (e > 1.2) { cv.remove(); return; }
      x.fillStyle = '#fff'; x.globalAlpha = e > 1 ? (1.2 - e) * 5 : 1; x.beginPath();
      for (n = 0; n < P.length; n++) {
        p = P[n]; z = 1 - Math.pow(1 - clamp((e - p[2] * 0.3) / 0.68), 4);
        X = mix(p[2] * W, p[0], z); Y = mix(p[3] * H, p[1], z); R = mix(0.8, g * k * 0.36, z);
        x.moveTo(X + R, Y); x.arc(X, Y, R, 0, 7);
      }
      x.fill(); requestAnimationFrame(f);
    })(t0);
  };

  /* ---------- 시냅스: 고른 기록과 이어진 것만 진하게 ---------- */
  $$('.map svg').forEach(function (map) {
  function light(n) {
    var hit = {};
    $$('path', map).forEach(function (p) { var on = p.dataset.a === n || p.dataset.b === n; p.classList.toggle('hit', on); if (on) hit[p.dataset.a] = hit[p.dataset.b] = 1; });
    $$('.nd', map).forEach(function (g) { g.classList.toggle('hit', !!hit[g.dataset.n]); });
    map.classList.toggle('picked', !!n);
  }
  ['pointerover', 'click'].forEach(function (k) {
    map.addEventListener(k, function (e) { var g = e.target.closest('.nd'); if (g) light(g.dataset.n); else if (k === 'click') light(''); });
  });
  map.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') light(''); });
  });

  /* ---------- 핵심 사실: 휴대폰에서는 앞의 다섯 줄부터 ---------- */
  var facts = $('.facts'), all = $('.unfold');
  if (innerWidth < 760) {
    facts.classList.add('short'); all.hidden = false;
    all.addEventListener('click', function () {
      var t = $$('th', facts)[5];
      facts.classList.remove('short'); all.hidden = true;
      t.tabIndex = -1; t.focus({ preventScroll: true });
    });
  }

  layout();
  if (motion) {
    count(0); player();
    addEventListener('hashchange', function () { toStep(location.hash.slice(1)); });
    if (location.hash) toStep(location.hash.slice(1));
  }
  addEventListener('scroll', ask, { passive: true });
  addEventListener('dots', function () { fell = -1; ask(); });
  addEventListener('load', function () { layout(); if (motion && location.hash) toStep(location.hash.slice(1)); });
  var rw = innerWidth, rt = 0;
  addEventListener('resize', function () {
    clearTimeout(rt); rt = setTimeout(function () {
      layout();
      if (D && pinned && innerWidth !== rw) { rw = innerWidth; hero.style.transform = ''; h1.style.opacity = ''; D.size(); D.read(); lastE = -1; ask(); }
    }, 120);
  });
})();

/* 한 문장 써 보기. 이 브라우저 안에서만 돌아감: 입력한 글은 저장하지도, 보내지도 않음. 사용자의 글은 textContent 로만 넣음. */
(function () {
  'use strict';
  var $ = function (s, e) { return (e || document).querySelector(s); }, $$ = function (s, e) { return [].slice.call((e || document).querySelectorAll(s)); };
  var en = document.documentElement.lang === 'en', now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate()), nowMin = now.getHours() * 60 + now.getMinutes();
  var DAYS = en ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['일', '월', '화', '수', '목', '금', '토'];
  var T = en ? {
    today: 'Today', tomorrow: 'Tomorrow', due: function (s) { return 'Due ' + s; }, nodue: 'No due date', min: function (n) { return 'about ' + (n < 60 ? '' : Math.floor(n / 60) + ' hr') + (n > 60 && n % 60 ? ' ' : '') + (n % 60 ? n % 60 + ' min' : ''); },
    noT: 'Nothing here reads as a task.', noE: 'No event with a set time.', noF: 'No free time found',
    apply: 'Apply', undo: 'Undo', put: function (s) { return 'Added: ' + s; }, off: 'Undone',
    sum: function (t, e) { return 'Split into ' + t + (t === 1 ? ' task' : ' tasks') + ' and ' + e + (e === 1 ? ' event.' : ' events.'); }
  } : {
    today: '오늘', tomorrow: '내일', due: function (s) { return s + ' 마감'; }, nodue: '마감 없음', min: function (n) { return '약 ' + (n < 60 ? '' : Math.floor(n / 60) + '시간') + (n > 60 && n % 60 ? ' ' : '') + (n % 60 ? n % 60 + '분' : ''); },
    noT: '할 일로 볼 내용이 없어요.', noE: '시간이 정해진 일정이 없어요.', noF: '빈 시간을 찾지 못했어요',
    apply: '적용', undo: '되돌리기', put: function (s) { return s + '에 넣었어요.'; }, off: '되돌렸어요.',
    sum: function (t, e) { return '할 일 ' + t + '개와 일정 ' + e + '개로 나눴어요.'; }
  };
  var plus = function (n) { var x = new Date(today); x.setDate(x.getDate() + n); return x; };
  var gap = function (x) { return Math.round((x - today) / 864e5); };
  function dayName(x) {
    var k = gap(x), d = DAYS[x.getDay()];
    if (k === 0) return T.today;
    if (k === 1) return T.tomorrow;
    if (k > 1 && k < 7) return en ? d : d + '요일';
    return en ? d + ', ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][x.getMonth()] + ' ' + x.getDate() : (x.getMonth() + 1) + '월 ' + x.getDate() + '일 (' + d + ')';
  }
  function span(a, b) {
    var f = function (m) { var h = Math.floor(m / 60) % 24; return ((h + 11) % 12 + 1) + ':' + (m % 60 < 10 ? '0' : '') + m % 60; }, am = function (m) { return Math.floor(m / 60) % 24 < 12; };
    return en ? f(a) + (am(a) !== am(b) ? (am(a) ? ' am' : ' pm') : '') + '–' + f(b) + (am(b) ? ' am' : ' pm') : (am(a) ? '오전 ' : '오후 ') + f(a) + '–' + f(b);
  }
  function weekday(d, nextWeek) {
    if (nextWeek) return plus(((8 - today.getDay()) % 7 || 7) + (d + 6) % 7);
    return plus((d - today.getDay() + 7) % 7);
  }
  // 걸리는 시간은 낱말로만 어림잡음(실제 앱에서는 AI가 문맥을 읽음)
  var LONG = en
    ? [[/report|proposal|deck|resume|cover letter|slides/i, 90], [/study|homework|assignment/i, 60], [/pack|clean|laundry|tidy/i, 45], [/grocer|shopping/i, 40], [/call|email|text|reply/i, 15]]
    : [[/보고서|기획|자기소개서|자소서|발표 ?자료|제안서/, 90], [/공부|과제|숙제|리포트/, 60], [/짐|청소|정리|빨래/, 45], [/장보기|마트|쇼핑/, 40], [/전화|연락|답장|문자|메일/, 15]];
  function tidy(s) {
    s = s.replace(/\s{2,}/g, ' ').replace(/^[\s,.;·\-]+|[\s,.;·\-]+$/g, '');
    if (!en) return s.replace(/^(에는|에|은|는|엔)\s+/, '').replace(/\s+(에|에는)$/, '');
    s = s.replace(/^(on|at|by|due|for)\s+/i, '').replace(/\s+(on|at|by|due|for)$/i, '');
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  // 한 마디를 할 일이나 일정으로. when = 알아들은 때의 글자 그대로
  function read(c) {
    var s = ' ' + c + ' ', date = null, time = null, due = false, when = [], m, h, k, x, w;
    var take = function (r) { m = r.exec(s); if (m) { when.push(m[0].trim()); s = s.replace(m[0], ' '); } return m; };
    if (en) {
      due = /\b(by|due)\b/i.test(s);
      if (take(/\bday after tomorrow\b/i)) date = plus(2);
      else if (take(/\b(today|tonight|tomorrow)\b/i)) { date = plus(/tomorrow/i.test(m[1]) ? 1 : 0); k = /tonight/i.test(m[1]); }
      if (take(/\b(this |next )?(sun|mon|tue|wed|thu|fri|sat)[a-z]*\b/i)) {
        x = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'].indexOf(m[2].toLowerCase()); date = weekday(x);
        if (/next/i.test(m[1] || '') && !gap(date)) date = plus(7);
      }
      if (take(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(st|nd|rd|th)?\b/i)) {
        x = 'janfebmaraprmayjunjulaugsepoctnovdec'.indexOf(m[1].toLowerCase()) / 3; date = new Date(today.getFullYear(), x, +m[2]);
        if (date < today) date = new Date(today.getFullYear() + 1, x, +m[2]);
      }
      if (take(/\b(at )?noon\b/i)) time = 720;
      else if (take(/\b(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(a\.?m\b\.?|p\.?m\b\.?)/i) || take(/\bat\s+(\d{1,2})(?::(\d{2}))?\b/i)) {
        h = +m[1]; x = (m[3] || '').charAt(0).toLowerCase();
        if (x === 'p' && h < 12) h += 12; else if (x === 'a' && h === 12) h = 0; else if (!x && h < 12 && (k || h < 8)) h += 12;
        if (h < 24) time = h * 60 + (+m[2] || 0);
      }
      s = s.replace(/\b(by|due|on|at|this|next)\b/gi, ' ');
    } else {
      if (/까지|마감/.test(s)) { due = true; s = s.replace(/까지|마감/g, ' '); }
      if (take(/오늘|내일|모레|글피/)) date = plus({ 오늘: 0, 내일: 1, 모레: 2, 글피: 3 }[m[0]]);
      if (take(/(이번\s*주|다음\s*주)?\s*([월화수목금토일])(요일|욜)/)) date = weekday('일월화수목금토'.indexOf(m[2]), /다음/.test(m[1] || ''));
      if (take(/(\d{1,2})\s*월\s*(\d{1,2})\s*일/)) { date = new Date(today.getFullYear(), m[1] - 1, +m[2]); if (date < today) date = new Date(today.getFullYear() + 1, m[1] - 1, +m[2]); }
      if (take(/(오전|오후|아침|낮|저녁|밤)?\s*(\d{1,2})\s*시(?!간)\s*(반|(\d{1,2})\s*분)?/)) {
        h = +m[2]; x = m[1] || '';
        if (h < 12 && (/오후|저녁|밤/.test(x) || (!x && h > 0 && h < 8) || (x === '낮' && h < 7))) h += 12;
        if (h < 24) time = h * 60 + (m[3] === '반' ? 30 : +m[4] || 0);
      }
    }
    k = tidy(s);
    if (!k) return null;
    w = when.join(' ') + (due && when.length && !en ? '까지' : '');
    if (time !== null && !due) return { ev: 1, title: k, when: w, day: date || (time > nowMin ? today : plus(1)), s: time, e: Math.min(time + 60, 1440) };
    h = 30; LONG.some(function (r) { if (r[0].test(k)) { h = r[1]; return true; } });
    // 걸리는 시간을 직접 적었으면 그대로
    m = (en ? /(\d{1,2})\s*(?:hours?|hrs?)\b/i : /(\d{1,2})\s*시간/).exec(k); x = (en ? /(\d{1,3})\s*(?:minutes?|mins?)\b/i : /(\d{1,3})\s*분/).exec(k);
    if (m || x) h = Math.max(5, Math.min(480, (m ? m[1] * 60 : 0) + (x ? +x[1] : 0) + (m && /시간\s*반/.test(k) ? 30 : 0)));
    return { title: k, when: w, day: date, est: h };
  }
  function split(t) { return t.split(en ? /[,;\n]|\s+and\s+(?=[a-z])/i : /[,，\n;]|\s그리고\s|\s및\s/).map(function (p) { return p.trim() && read(p.trim()); }).filter(Boolean); }
  // 할 일마다 들어갈 빈 시간(9시~21시, 사이 15분). 일정이 있는 날부터 봄
  function fit(ev, tk) {
    var days = [], open = [], n = 0, first;
    var add = function (d) { if (!days.some(function (x) { return +x === +d; })) days.push(d); };
    ev.forEach(function (e) { add(e.day); });
    if (!days.length && nowMin < 1200) add(today);
    if (!days.length || days.some(function (d) { return +d === +today; })) add(plus(1));
    days.sort(function (a, b) { return a - b; });
    first = days[0];
    tk.forEach(function (t) { if (t.day && t.day < first) add(nowMin < 1200 ? today : plus(1)); });
    days.forEach(function (d) {
      var t = +d === +today ? Math.max(540, Math.ceil((nowMin + 15) / 30) * 30) : 540;
      ev.filter(function (e) { return +e.day === +d; }).sort(function (a, b) { return a.s - b.s; }).concat({ s: 1260, e: 1260 }).forEach(function (e) {
        var z = Math.min(e.s, 1260);
        if (z - t >= 15) open.push({ d: d, s: t, e: z });
        t = Math.max(t, e.e);
      });
    });
    tk.forEach(function (t) {
      [t.est, Math.min(t.est, 30)].some(function (need) {
        return open.some(function (g) {
          if (n > 2 || g.e - g.s < need || (t.day && g.d > t.day)) return false;
          var use = Math.min(t.est, g.e - g.s);
          t.at = { n: ++n, day: g.d, s: g.s, e: g.s + use };
          g.s += use + 15;
          return true;
        });
      });
    });
    // 줄에는 담긴 것이 가장 많은 날을 그림
    var most = function (d) { return ev.filter(function (e) { return +e.day === +d; }).length + tk.filter(function (t) { return t.at && +t.at.day === +d; }).length; };
    return days.sort(function (a, b) { return most(b) - most(a) || a - b; })[0];
  }

  var form = $('#pg-form'), input = $('#pg-in'), heard = $('#pg-heard'), out = $('#pg-out'), said = $('#pg-say'), ox = $('.ox'), oday = $('.oday'), chips = $$('.exs button'), last = null;
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function put(n, kids) { kids.forEach(function (k) { if (k) n.appendChild(k); }); return n; }
  function icon(name) {
    var ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'), u = document.createElementNS(ns, 'use');
    s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true'); u.setAttribute('href', '#i-' + name); s.appendChild(u);
    return s;
  }
  function hue(n, k) { n.style.setProperty('--c', 'var(--c' + k + ')'); n.style.setProperty('--cb', 'var(--cb' + k + ')'); return n; }
  function hear(text) {
    $$('mark', heard).forEach(function (m) { heard.removeChild(m); });
    split(text).forEach(function (x) { if (x.when) heard.appendChild(el('mark', '', x.when)); });
  }
  function row(t) {
    var li = put(el('li'), [el('i', 'ring'), put(el('div'), [el('b', '', t.title), el('span', '', (t.day ? T.due(dayName(t.day)) : T.nodue) + '\u00a0· ' + T.min(t.est))])]), a = t.at, p, em, b, f;
    if (!a) { li.appendChild(put(el('p', 'slot no'), [el('span', '', T.noF)])); return li; }
    f = dayName(a.day) + ' ' + span(a.s, a.e);
    p = hue(el('p', 'slot'), a.n); em = el('em', '', String(a.n)); b = el('button', '', T.apply); b.type = 'button';
    b.setAttribute('aria-label', t.title + ', ' + f + ', ' + T.apply);
    b.addEventListener('click', function () {
      t.on = !t.on;
      p.classList.toggle('on', t.on);
      em.textContent = t.on ? '' : a.n; if (t.on) em.appendChild(icon('check'));
      b.textContent = t.on ? T.undo : T.apply; b.setAttribute('aria-label', t.title + ', ' + f + ', ' + b.textContent);
      if (t.cap) t.cap.classList.toggle('on', t.on);
      said.textContent = t.on ? T.put(f) : T.off;
    });
    li.appendChild(put(p, [em, el('span', '', dayName(a.day) + ' ' + span(a.s, a.e).replace(/ /g, '\u00a0').replace('–', '–\u2060')), b]));
    return li;
  }
  // 하루 줄: 고른 날의 일정과 권한 시간
  function line() {
    var W = ox.clientWidth, a = 8, z = 22, right = -1e9, name = -1e9, list, h, m;
    if (!last || !W) return;
    list = last.ev.filter(function (e) { return +e.day === +last.day; }).map(function (e) { return { s: e.s / 60, e: e.e / 60, t: e.title }; })
      .concat(last.tk.filter(function (t) { return t.at && +t.at.day === +last.day; }).map(function (t) { return { s: t.at.s / 60, e: t.at.e / 60, t: t.title, k: t }; }))
      .sort(function (x, y) { return x.s - y.s; });
    list.forEach(function (x) { a = Math.min(a, Math.floor(x.s)); z = Math.max(z, Math.ceil(x.e)); });
    ox.textContent = ''; ox.style.setProperty('--a', a); ox.style.setProperty('--n', z - a); oday.textContent = dayName(last.day);
    for (h = Math.ceil(a / 3) * 3; h <= z; h += 3) if (h > a && h < z) {
      m = el('i', 'tk'); m.style.setProperty('--h', h);
      m.appendChild(el('b', '', h === 12 ? (en ? 'Noon' : '정오') : String((h + 11) % 12 + 1))); ox.appendChild(m);
    }
    list.forEach(function (x, i) {
      var c = el('i', 'cap ' + (x.k ? 'sug' : 'ev')), n = el('span', '', x.t), px = Math.max((x.s - a) / (z - a) * W, right + 3), w = Math.max(34, (x.e - x.s) / (z - a) * W), r;
      px = Math.min(px, W - w); right = px + w;
      c.style.setProperty('--h', a + px / W * (z - a)); c.style.setProperty('--d', x.e - x.s); c.style.setProperty('--i', i);
      if (x.k) {
        hue(c, x.k.at.n); put(c, [el('b', '', String(x.k.at.n)), el('i', 'o')]);
        x.k.cap = c; if (x.k.on) c.classList.add('on');
      } else c.appendChild(icon('cal'));
      c.appendChild(n); ox.appendChild(c);
      // 이름이 앞 이름에 닿으면 이름만 뺌(위 카드에 다 적혀 있음)
      r = n.offsetWidth; r = [px + w / 2 - r / 2, px + w / 2 + r / 2];
      if (r[0] < name + 10 || r[0] < -8 || r[1] > W + 8) c.removeChild(n); else name = r[1];
    });
  }
  function fill(ul, list, none) { ul.textContent = ''; put(ul, list.length ? list : [el('li', 'none', none)]); }
  function show(text, loud) {
    var all = split(text), ev = all.filter(function (x) { return x.ev; }).sort(function (a, b) { return a.day - b.day || a.s - b.s; });
    var tk = all.filter(function (x) { return !x.ev; }).sort(function (a, b) { return (a.day || 9e15) - (b.day || 9e15); });
    last = { ev: ev, tk: tk, day: fit(ev, tk) };
    fill($('.ev ul', out), ev.map(function (e) { return put(el('li'), [el('i', 'stem'), put(el('div'), [el('b', '', e.title), el('span', '', dayName(e.day) + ' ' + span(e.s, e.e))])]); }), T.noE);
    fill($('.tk ul', out), tk.map(row), T.noT);
    line();
    if (!loud) return;
    said.textContent = T.sum(tk.length, ev.length);
    if (!document.documentElement.classList.contains('mo')) return;
    var res = out.parentNode;
    [res, form].forEach(function (n) { n.classList.remove('run', 'wait', 'sent'); });
    void res.offsetWidth;
    res.classList.add('run'); form.classList.add('sent');
  }
  function press(b) { chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === b)); }); }
  chips.forEach(function (b) { b.addEventListener('click', function () { input.value = b.dataset.text; press(b); hear(input.value); show(input.value, true); }); });
  input.addEventListener('input', function () { press(null); hear(input.value); });
  input.addEventListener('focus', function f() { input.removeEventListener('focus', f); setTimeout(function () { if (document.activeElement === input) input.select(); }, 0); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!input.value.trim()) return;
    if (matchMedia('(pointer: coarse)').matches) input.blur();
    show(input.value, true);
  });
  hear(input.value); show(input.value, false);
  var was = innerWidth;
  addEventListener('resize', function () { if (innerWidth !== was) { was = innerWidth; line(); } });

  /* 가이드 거르기. 검색 엔진의 사이트 검색 주소(?q=)도 받음 */
  var box = $('.gfilter'), q = $('input', box), items = $$('.glist li'), ask = /[?&]q=([^&#]*)/.exec(location.search);
  function sift() {
    var v = q.value.trim().toLowerCase(), left = 0;
    items.forEach(function (n) { n.hidden = !!v && n.textContent.toLowerCase().indexOf(v) < 0; if (!n.hidden) left++; });
    $$('.gg').forEach(function (g) { g.hidden = !$('li:not([hidden])', g); });
    $('.gnone').textContent = left ? '' : $('#guides').dataset.none;
  }
  box.hidden = false;
  q.addEventListener('input', sift);
  if (ask) {
    try { q.value = decodeURIComponent(ask[1].replace(/\+/g, ' ')); } catch (x) { q.value = ask[1]; }
    $('.all-guides').open = true; sift();
    addEventListener('load', function () { $('#guides').scrollIntoView(); });
  }
})();
