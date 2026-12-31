/* 하루 줄: 화면 아래에 늘 떠 있는 하루. 앱의 플래너 타임라인(둥근 시계 판 + 지금 · 다음 두 줄, 일정 | · 할 일 ○ · 제안 점선 번호, 이어진 길)을 가로 한 줄에 옮긴 것.
   굴릴 때 바뀌는 것은 transform 뿐이고, 글은 달라진 때에만 고침. 밖으로 보내는 것 없음. */
(function () {
  'use strict';
  var d = document, root = d.documentElement, bar = d.querySelector('.haru');
  if (!bar) return;
  var $ = function (s) { return bar.querySelector(s); }, $$ = function (s) { return [].slice.call(bar.querySelectorAll(s)); };
  var H0 = 6, H1 = 24, W = 0, ns = 'http://www.w3.org/2000/svg';
  var rail = $('.ha-rail'), now = $('.ha-now'), hand = $('.ha-hand'), time = $('.ha-now b'), past = $('.ha-past'), one = $('.ha-one'), rows = $$('.ha-two p'), btn = $('.ha-open'), spot = null, top0 = 0;
  var L = bar.dataset, st = 'a', h = null, key = '', seeded = false, mine = null, base = null, why = {};
  function clock(x) { var m = Math.round(x * 12) * 5, H = Math.floor(m / 60), M = m % 60; return ((H + 11) % 12 + 1) + ':' + (M < 10 ? '0' : '') + M; }
  function pos(x) { return (Math.max(H0, Math.min(H1, x)) - H0) / (H1 - H0); }
  function el(tag, cls, text) { var n = d.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function hue(n, c) { if (c) { n.style.setProperty('--c', 'var(--c' + c + ')'); n.style.setProperty('--cb', 'var(--cb' + c + ')'); } return n; }
  // 일 하나 = 줄 위의 표식과 시계 판 위의 호
  function mark(x) {
    var n = hue(el('i', 'ha-it ' + x.k), x.c), a = hue(d.createElementNS(ns, 'circle'), x.c), len = Math.max(26, (x.e - x.s) * 60);
    n.style.setProperty('--x', pos(x.s)); n.style.setProperty('--w', pos(x.e) - pos(x.s));
    if (x.n) n.appendChild(el('b', '', String(x.n)));
    n.appendChild(el('span', '', x.t));
    a.setAttribute('cx', 30); a.setAttribute('cy', 30); a.setAttribute('r', 23.5); a.setAttribute('pathLength', 720); a.setAttribute('class', x.k);
    a.setAttribute('stroke-dasharray', (len - 6) + ' ' + (726 - len)); a.setAttribute('transform', 'rotate(' + ((x.s % 12) * 30 - 88.5) + ' 30 30)');
    x.n1 = n; x.n2 = a;
  }
  function draw(list, box, arcs) {
    box.textContent = '';
    while (arcs.firstChild) arcs.removeChild(arcs.firstChild);
    list.forEach(function (x) { mark(x); box.appendChild(x.n1); arcs.appendChild(x.n2); });
    fit(list);
    return list;
  }
  // 가까이 붙은 표식은 겹치지 않게 조금 밀고, 이름이 앞 이름에 닿으면 이름만 뺌(지금 · 다음 두 줄과 위의 목록에 다 적혀 있음)
  function fit(list) {
    var w = rail.clientWidth, right = -1e9, name = -1e9;
    if (!w) return;
    list.slice().sort(function (p, q) { return p.s - q.s; }).forEach(function (x) {
      var px = pos(x.s) * w, at = Math.min(Math.max(px, right + 3), w - x.n1.offsetWidth), s = x.n1.querySelector('span');
      x.n1.style.marginLeft = at - px > 0.5 || at < px ? (at - px).toFixed(1) + 'px' : '';
      right = at + x.n1.offsetWidth;
      s.className = s.offsetWidth && (at < name + 12 || at + s.offsetWidth > w + 24) ? 'no' : '';
      if (!s.className) name = at + s.offsetWidth;
    });
  }
  var boxA = $('.ha-a'), arcA = $('.ar-a'), boxB = $('.ha-b'), arcB = $('.ar-b'), A = [], B = [];
  function put(x, on) { x.on = on; x.n1.classList.toggle('on', on); x.n2.classList.toggle('on', on); key = ''; lines(); }
  function row(p, k, x, t, s) {
    var m = p.children[1];
    p.hidden = !k;
    if (!k) return;
    p.children[0].textContent = k; p.children[0].className = k === L.now ? 'on' : '';
    m.className = 'mk1 ' + (x ? x.k + (x.on ? ' on' : '') : 'none'); m.textContent = x && x.n && !x.on ? x.n : '';
    m.style.setProperty('--c', x && x.c ? 'var(--c' + x.c + ')' : ''); m.style.setProperty('--cb', x && x.c ? 'var(--cb' + x.c + ')' : '');
    p.children[2].textContent = t; p.children[3].textContent = s || '';
  }
  function item(p, k, x, s) { if (x) row(p, k, x, x.t, s || clock(x.s)); else row(p, ''); }
  // 좁은 화면의 접힌 한 줄 = 첫 줄의 글
  function echo() { [0, 2, 3].forEach(function (i, k) { var a = rows[0].children[i], b = one.children[k]; if (b.textContent !== a.textContent) b.textContent = a.textContent; if (!k) b.className = a.className; }); }
  // 지금 · 다음 두 줄. 달라질 때만 고침
  function lines() {
    var all = st === 'a' ? A : B, list = all.filter(function (x) { return st !== 'a' || seeded || x.k === 'ev'; }), cur = null, next = [], k;
    if (h === null) next = list; else list.forEach(function (x) { if (x.s <= h + 1e-6 && x.e > h) cur = x; else if (x.s > h) next.push(x); });
    k = [st, h === null, cur && cur.t, next.map(function (x) { return x.t + x.s + !!x.on; }).join(), cur && cur.on].join('|');
    if (k === key) return;
    key = k;
    if (h === null) {
      if (next[0]) item(rows[0], st !== 'a' && mine ? mine.label : L.tom, next[0]); else row(rows[0], L.tom, null, L.empty);
      item(rows[1], L.then, next[1]);
    } else if (cur) { item(rows[0], L.now, cur, L.until.replace('%', clock(cur.e))); item(rows[1], L.next, next[0]); }
    else if (next[0]) { item(rows[0], L.next, next[0]); item(rows[1], L.then, next[1]); }
    else { row(rows[0], L.now, null, st === 'a' ? L.last : L.free); row(rows[1], ''); }
    echo();
    // 시계 판에는 지금부터 열두 시간만
    all.forEach(function (x) { x.n2.style.opacity = h === null || (x.e > h && x.s - h < 11.7) ? '' : 0; });
  }
  function place() {
    if (h === null) return;
    var c = clock(h);
    now.style.transform = 'translate3d(' + (pos(h) * W).toFixed(1) + 'px,0,0)';
    past.style.transform = 'scaleX(' + pos(h).toFixed(4) + ')';
    hand.style.transform = 'rotate(' + ((h % 12) * 30).toFixed(2) + 'deg)';
    if (time.textContent !== c) time.textContent = c;
  }
  function open(v) { top0 = scrollY; bar.classList.toggle('open', v); btn.setAttribute('aria-expanded', String(v)); }
  function hide(id, on) {
    if (!!why[id] === !!on) return;
    why[id] = !!on;
    var o = Object.keys(why).some(function (k) { return why[k]; });
    bar.classList.toggle('off', o); bar.inert = o;
    if (o) open(false);
  }
  // 글자 칸에서 줄의 제 시간 자리로. 옆으로는 고르게, 아래로는 점점 빠르게
  function fly(x, r, i) {
    var t = x.n1.getBoundingClientRect(), a = el('i', 'fly'), b = hue(el('b', x.k, x.t), x.c), o = { duration: 640, delay: i * 130, fill: 'both' }, dx, dy;
    if (!a.animate) return;
    a.appendChild(b); d.body.appendChild(a);
    dx = t.left + Math.min(t.width, 24) / 2 - b.offsetWidth * 0.15; dy = t.top + t.height / 2 - b.offsetHeight / 2;
    a.animate([{ transform: 'translate3d(' + r.left + 'px,0,0)' }, { transform: 'translate3d(' + dx + 'px,0,0)' }], Object.assign({ easing: 'cubic-bezier(.4,0,.5,1)' }, o));
    b.animate([{ transform: 'translate3d(0,' + r.top + 'px,0) scale(1)', opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.84 }, { transform: 'translate3d(0,' + dy + 'px,0) scale(.3)', opacity: 0 }], Object.assign({ easing: 'cubic-bezier(.55,0,.75,.55)' }, o)).onfinish = function () { a.remove(); };
    [x.n1, x.n2].forEach(function (n) { n.animate([{ opacity: 0 }, { opacity: 0, offset: 0.7 }, { opacity: 1 }], { duration: 760 + i * 130, fill: 'backwards' }); });
    x.n1.animate([{ scale: '.4' }, { scale: '1' }], { duration: 420, delay: 560 + i * 130, easing: 'cubic-bezier(.2,1.5,.4,1)', fill: 'backwards' });
  }

  window.__day = {
    bar: bar, hide: hide, open: open, put: put,
    size: function () { W = rail.clientWidth; fit(A); fit(B); place(); },
    // 어느 하루의 몇 시인지. s: a = 무대의 하루, try = 써 보는 중(아직 오지 않은 날), b = 그 하루가 온 뒤. x = 시각(오지 않은 날이면 null)
    at: function (s, x) {
      if (s !== st) {
        st = s; bar.dataset.st = s; key = '';
        if (!mine && s !== 'a') B = draw(s === 'b' && base ? base.items : [], boxB, arcB);
      }
      if (x === h && key) return;
      bar.classList.toggle('live', x !== null);
      h = x; place(); lines();
    },
    here: function (id) {
      if (id === spot) return;
      spot = id;
      $$('.ha-stops a').forEach(function (a) {
        if ((a.getAttribute('href') === '#' + id) !== a.hasAttribute('aria-current')) { if (a.hasAttribute('aria-current')) a.removeAttribute('aria-current'); else a.setAttribute('aria-current', 'true'); }
      });
    },
    // 제목의 점이 내려앉았는지(제안 둘이 보이기 시작)
    seed: function (v) { if (v === seeded) return; seeded = v; bar.classList.toggle('seed', v); key = ''; lines(); },
    seeds: function () { return A.filter(function (x) { return x.k === 'sug'; }).map(function (x) { return x.n1; }); },
    first: function (v) { if (A[0] && !!A[0].on !== !!v) put(A[0], !!v); },
    // 써 본 문장의 하루. from = 글자 칸 속의 자리들(있으면 거기서 날아옴)
    base: function (o) { base = o; },
    mine: function (o, from) {
      mine = o; B = draw(o.items, boxB, arcB); key = ''; lines();
      if (from) B.forEach(function (x, i) { if (from[i]) fly(x, from[i], i); });
    }
  };

  bar.hidden = false;
  A = draw(JSON.parse(L.items), boxA, arcA);
  // 펴 둔 채로 굴리면 접음
  addEventListener('scroll', function () { if (bar.classList.contains('open') && Math.abs(scrollY - top0) > 48) open(false); }, { passive: true });
  // 좁은 화면에서는 접힌 줄 어디를 눌러도 펴짐
  bar.addEventListener('click', function (e) { if (btn.offsetWidth && !e.target.closest('.ha-more')) open(!bar.classList.contains('open')); });
  d.addEventListener('click', function (e) { if (bar.classList.contains('open') && (!bar.contains(e.target) || e.target.closest('a'))) open(false); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && bar.classList.contains('open')) { open(false); btn.focus(); } });
  // 화면 자판이 올라오는 기기에서는 글을 쓰는 동안 물러남
  if (window.matchMedia && matchMedia('(pointer: coarse)').matches) {
    d.addEventListener('focusin', function (e) { if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) hide('keys', true); });
    d.addEventListener('focusout', function () { hide('keys', false); });
  }
  window.__day.size(); lines();
})();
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

  /* ---------- 하루 무대 ---------- */
  var stage = $('.stage'), pin = $('.pin'), steps = $$('.step'), Day = window.__day, hero = $('.hero'), h1 = $('h1'), D = window.__dots;
  // 무대의 눈금(화면 높이 단위): 첫 화면이 일어서는 길이, 걸음마다 바뀌는 자리
  var RISE = 0.86, AT = [0.5, 1.5, 2.42, 3.34, 4.26], END = 5.3, HOURS = [0, 8, 10, 14.8333, 21];
  // 화면이 낮은 휴대폰에서 앱의 속이 굴러 올라가는 것: 보여야 할 곳의 아랫변(pt), 굴리는 길이(pt), 굴리는 때(없으면 처음부터)
  var NEED = [598, 530, 530, 526, 614], LIFT = [180, 170, 170, 144, 160], WHEN = [0.94, 1.76, 0, 3.6, 0];
  var G = {}, cur = -1, wasT = 0, seeds = [], ink = [0, 0, 0], slides = steps.map(function (s) { return $('.sl', s) || $('.dock', s); });
  function measure() {
    var vh = pin.clientHeight, W = pin.clientWidth, wide = W >= 900, ph = $('.ph', steps[0]), bh = parseFloat(getComputedStyle(root).getPropertyValue('--band')), sayEnd = 0;
    var heroEnd = hero.offsetTop + hero.offsetHeight;
    if (!wide) steps.forEach(function (s) { var y = $('.say', s); sayEnd = Math.max(sayEnd, y.offsetTop + y.offsetHeight); });
    // 뒤로 누인 만큼 윗변이 내려가므로 그만큼 올려 둠
    var a0 = 20 * Math.PI / 180, s0 = wide ? 0.98 : 1.04, o = ph.offsetHeight * 0.6, dip = o - s0 * o * Math.cos(a0) * 1500 / (1500 + s0 * o * Math.sin(a0));
    G = {
      vh: vh, W: W, wide: wide, y0: stage.offsetTop,
      top0: heroEnd + (wide ? 40 : 26) - dip, top1: wide ? Math.max(84, (vh - bh - ph.offsetHeight) / 2 + 40) : sayEnd + 22,
      cx: wide ? W * 0.665 : W / 2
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
  // 무대의 걸음이 하루의 몇 시인지. 첫 걸음까지는 아직 오지 않은 날(내일)
  function hourAt(u) {
    var h = HOURS[1], i;
    if (u < AT[1]) return null;
    for (i = 2; i < 5; i++) h = mix(h, HOURS[i], ease(clamp((u - (AT[i] - 0.3)) / 0.5)));
    return mix(h, 23.5, clamp((u - 4.9) / 1.3));
  }
  // 점이 내려앉을 자리 = 하루 줄 위 제안 둘의 둘레
  function targets() {
    var o = pin.getBoundingClientRect();
    ink = getComputedStyle(h1).color.match(/[\d.]+/g).map(Number);
    seeds = Day.seeds().map(function (n) {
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
  // t 0 → 1: 제목의 점이 제목의 색에서 하루 줄의 색으로
  function fall(t) {
    var x = D.x, P = D.p, i, p, q, k, g, b, set, X, Y, R;
    x.setTransform(D.d, 0, 0, D.d, 0, 0); x.clearRect(0, 0, D.w, D.h);
    for (g = 0; g < 2; g++) for (set = seeds[g], b = 0; b < 5; b++) {
      x.beginPath();
      x.fillStyle = 'rgb(' + [0, 1, 2].map(function (j) { return Math.round(mix(ink[j], set.c[j], b / 4)); }).join(',') + ')';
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
  function put() { Day.first(cur > 2 || (cur === 2 && steps[2].classList.contains('did'))); }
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
    cur = n; act(n, from);
  }
  // 붙은 무대를 풀 때: 손댄 자리를 모두 되돌려 쌓인 판으로
  function unpin() {
    clearTimeout(acting); clearTimeout(wasT); cur = -1;
    steps.forEach(function (s) { s.classList.remove('on', 'was', 'press'); $('.ph', s).style.transform = ''; });
    slides.forEach(function (n) { n.style.transform = n._t = ''; });
    did(2, true);
    [hero, h1, $('.sub', hero), $('.cta', hero)].forEach(function (n) { n.removeAttribute('style'); });
    Day.seed(true); Day.first(true);
    stage.classList.remove('short', 'told');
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
    slideAt(u);
    if (!D) { Day.seed(true); h1.style.opacity = f; return; }
    if (D.busy) return;
    t = clamp((u - 0.015) / 0.8);
    if (t !== fell) {
      fell = t;
      h1.style.opacity = t ? 0 : '';
      if (t > 0 && t < 1) { if (!seeds.length) targets(); fall(t); D.on = 1; }
      else if (D.on) { D.on = 0; D.x.setTransform(1, 0, 0, 1, 0, 0); D.x.clearRect(0, 0, D.cv.width, D.cv.height); }
    }
    Day.seed(t > 0.9);
  }

  /* ---------- 굴림 하나로 묶음 ---------- */
  // 무대가 끝나고 입력 칸이 화면에서 나가면 써 본 문장의 하루(내일)가 오고, 그 하루의 아침부터 밤까지가 나머지 부분들. 숫자 = 그 부분에 이르는 시각
  var AFTER = [['features', 9], ['memory', 11], ['leave', 13], ['more', 14.2], ['devices', 14.8333], ['privacy', 17], ['pricing', 19], ['compare', 20.3], ['faq', 21.5], ['guides', 23], ['start', 24]];
  var tri = $('#try'), Y = {}, tick = 0;
  function along(list, y) {
    var i = 0;
    while (i < list.length - 2 && y > list[i + 1][0]) i++;
    return mix(list[i][1], list[i + 1][1], clamp((y - list[i][0]) / Math.max(1, list[i + 1][0] - list[i][0])));
  }
  function here() {
    var y = scrollY, s = 'a', h = null, id = '', i;
    if (y >= Y.feat) { s = 'b'; h = along(Y.late, y); for (i = 0; i < Y.mark.length; i++) if (y >= Y.mark[i][0]) id = Y.mark[i][1]; }
    else if (y >= Y.tri) s = 'try';
    else if (pinned) { h = hourAt(Math.max(0, (y - G.y0) / G.vh)); id = cur > 0 ? steps[cur].id : ''; }
    else if (y >= Y.early[0][0]) { h = along(Y.early, y); for (i = 0; i < 4; i++) if (y >= Y.early[i * 2][0] - 1) id = steps[i + 1].id; }
    Day.at(s, h); Day.here(id); Day.hide('end', y >= Y.end);
    // 화면에 큰 단추(스토어 배지, 보내기)가 이미 있으면 머리의 「받기」는 조용히. 할 일 단추는 한 화면에 하나
    root.classList.toggle('calm', (pinned ? f > 0.4 : y < Y.hero) || (y >= Y.tri && y < Y.triEnd) || y >= Y.end);
  }
  function frame() { tick = 0; if (pinned) drawStage(); here(); }
  function ask() { if (!tick) tick = requestAnimationFrame(frame); }
  // 부분마다의 자리. 체험의 결과가 적히거나 접힌 칸이 펴지면 아래가 밀리므로 그때마다 다시 잼
  function marks() {
    var vh = innerHeight, top = function (n) { return n.getBoundingClientRect().top + scrollY; }, at = function (n) { return top(n) - vh * 0.4; };
    Y = { hero: at(hero) + hero.offsetHeight, tri: top(tri) - vh * 0.8, triEnd: top(tri) + tri.offsetHeight - vh * 0.3, feat: Math.max(top($('.ask')) + $('.ask').offsetHeight - 84, top($('#features')) - vh * 0.5), end: top($('.end')) - vh * 0.92 };
    // 부분을 읽는 자리에서는 그 시각에 머물고, 그 사이에서만 시간이 흐름
    Y.late = [[Y.feat, 7.5]]; Y.mark = [];
    AFTER.forEach(function (a, i) {
      var t = top(document.getElementById(a[0])), l = Y.late, y0 = Math.max(l[l.length - 1][0] + 1, t - vh * (i ? 0.38 : 0.25));
      l.push([y0, a[1]], [Math.max(y0 + 1, t + vh * 0.12), a[1]]); Y.mark.push([y0, a[0]]);
    });
    Y.early = [];
    steps.slice(1).forEach(function (n, i) { Y.early.push([at(n), HOURS[i + 1]], [top(n) + vh * 0.12, HOURS[i + 1]]); });
    Y.early.push([Y.tri, 23.5]);
  }
  function layout() {
    if (motion) refit();
    if (pinned) { measure(); seeds = []; lastE = fell = -1; }
    marks();
    if (!pinned) { Day.seed(true); Day.first(true); }
    Day.size();
    ask();
  }
  // 무대 안의 자리로 가는 주소(#morning 등)
  function stepY(id) { if (pinned) for (var i = 0; i < steps.length; i++) if (steps[i].id === id) return G.y0 + (i ? AT[i] + 0.36 : 0.9) * G.vh; }
  function toStep(id) { var y = stepY(id); if (y !== undefined) scrollTo(0, y); }
  // 하루 줄의 자리를 누름: 가까우면 흘러가고, 멀면 바로 감
  $$('.ha-stops a').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      var id = a.getAttribute('href').slice(1), n = document.getElementById(id), y = stepY(id);
      e.preventDefault();
      if (y === undefined) y = n.getBoundingClientRect().top + scrollY;
      history.pushState(null, '', '#' + id);
      n.tabIndex = -1; n.focus({ preventScroll: true });
      scrollTo({ top: y, behavior: motion && Math.abs(y - scrollY) < innerHeight * 3 ? 'smooth' : 'auto' });
    });
  });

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
        // 화면보다 긴 것(폰의 체험 결과)은 조금만 보여도 시작. 메뉴로 건너뛰어 왔을 때 빈 자리로 남지 않게
        n._in = e.intersectionRatio >= (e.boundingClientRect.height > innerHeight * 0.6 ? 0.15 : 0.4) || e.intersectionRect.height > innerHeight * 0.5;
        if (n._in && n !== playing && n.classList.contains('wait') && queue.indexOf(n) < 0) queue.push(n);
      });
      if (queue.length && (!playing || !playing._in)) next();
    }, { threshold: [0.05, 0.15, 0.25, 0.4] });
    $$('[data-play]').forEach(function (n) {
      if (n.getBoundingClientRect().top < innerHeight * 0.5) return;
      n.classList.add('run', 'wait'); io.observe(n);
    });
  }
  // 끝: 흩어진 점이 앱 아이콘으로 모임
  var face = $('.face');
  face._go = function () {
    var box = face.parentNode, cv = document.createElement('canvas'), x = cv.getContext('2d'), d = Math.min(devicePixelRatio || 1, 2), W = box.clientWidth, H = box.clientHeight;
    var o = box.getBoundingClientRect(), b = $('svg', face).getBoundingClientRect(), k = b.width / 1024, g = 1024 / 34, P = {}, i, j, n, c, u, v, t0 = performance.now();
    var tilt = new DOMMatrix().translate(512, 512).rotate(-5).translate(-512, -512);
    var L = $$('.m path', face).map(function (e) { var q = new Path2D(); q.addPath(new Path2D(e.getAttribute('d')), tilt); return [q, e.getAttribute('fill')]; });
    cv.className = 'fdots'; cv.width = W * d; cv.height = H * d; cv.style.width = W + 'px'; cv.style.height = H + 'px'; box.appendChild(cv);
    for (j = g / 2; j < 1024; j += g) for (i = g / 2; i < 1024; i += g) {
      u = Math.max(230 - i, i - 794, 0); v = Math.max(230 - j, j - 794, 0);
      if (u * u + v * v > 52900) continue;
      for (n = 0, c = '#1fa8ff'; n < L.length; n++) if (x.isPointInPath(L[n][0], i, j)) c = L[n][1];
      (P[c] = P[c] || []).push([b.left - o.left + i * k, b.top - o.top + j * k, Math.random(), Math.random()]);
    }
    (function f(t) {
      var e = (t - t0) / 1500, n, p, z, X, Y, R;
      x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H);
      if (e > 1.35) { cv.remove(); return; }
      x.globalAlpha = e > 1.15 ? (1.35 - e) * 5 : 1;
      Object.keys(P).forEach(function (c) {
        x.fillStyle = c; x.beginPath();
        for (n = 0; n < P[c].length; n++) {
          p = P[c][n]; z = 1 - Math.pow(1 - clamp((e - p[2] * 0.3) / 0.68), 4);
          X = mix(p[2] * W, p[0], z); Y = mix(p[3] * H, p[1], z); R = mix(0.8, g * k * 0.42, z);
          x.moveTo(X + R, Y); x.arc(X, Y, R, 0, 7);
        }
        x.fill();
      });
      requestAnimationFrame(f);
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

  // 접힌 칸 속으로 가는 주소(#howto, #overview)는 펴서 보여 줌
  function unfold() {
    var n = location.hash.length > 1 && document.getElementById(location.hash.slice(1)), d = n && n.closest('details');
    if (d && !d.open) { d.open = true; n.scrollIntoView(); }
  }

  layout();
  if (motion) {
    player();
    addEventListener('hashchange', function () { toStep(location.hash.slice(1)); });
    if (location.hash) toStep(location.hash.slice(1));
  }
  unfold(); addEventListener('hashchange', unfold);
  addEventListener('themepick', function () { seeds = []; });
  addEventListener('scroll', ask, { passive: true });
  if (window.ResizeObserver) new ResizeObserver(function () { marks(); ask(); }).observe($('#main'));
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
    today: 'Today', tomorrow: 'Tomorrow', due: function (s) { return 'Due ' + (s === 'Today' || s === 'Tomorrow' ? s.toLowerCase() : s); }, nodue: 'No due date', min: function (n) { return 'about ' + (n < 60 ? '' : Math.floor(n / 60) + ' hr') + (n > 60 && n % 60 ? ' ' : '') + (n % 60 ? n % 60 + ' min' : ''); },
    noT: 'Nothing here reads as a task.', noE: 'No event with a set time.', noF: 'No free time found',
    none: 'Write a sentence first.', long: 'You can write up to 200 characters. Please shorten it a little.',
    apply: 'Apply', undo: 'Undo', put: function (s) { return 'Added: ' + s; }, off: 'Undone',
    sum: function (t, e) { return 'Split into ' + t + (t === 1 ? ' task' : ' tasks') + ' and ' + e + (e === 1 ? ' event.' : ' events.'); }
  } : {
    today: '오늘', tomorrow: '내일', due: function (s) { return s + ' 마감'; }, nodue: '마감 없음', min: function (n) { return '약 ' + (n < 60 ? '' : Math.floor(n / 60) + '시간') + (n > 60 && n % 60 ? ' ' : '') + (n % 60 ? n % 60 + '분' : ''); },
    noT: '할 일로 볼 내용이 없어요.', noE: '시간이 정해진 일정이 없어요.', noF: '빈 시간을 찾지 못했어요',
    none: '먼저 한 문장을 써 주세요.', long: '200자까지 쓸 수 있어요. 조금만 줄여 주세요.',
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
  // 걸리는 시간과 어울리는 때(시)는 낱말로만 어림잡음(실제 앱에서는 AI가 문맥을 읽음)
  var LONG = en
    ? [[/report|proposal|deck|resume|cover letter|slides/i, 90, 10], [/study|homework|assignment/i, 60, 16], [/pack|clean|laundry|tidy/i, 45, 19], [/grocer|shopping/i, 40, 17], [/call|text/i, 15, 20], [/email|reply/i, 15, 10]]
    : [[/보고서|기획|자기소개서|자소서|발표 ?자료|제안서/, 90, 10], [/공부|과제|숙제|리포트/, 60, 16], [/짐|청소|정리|빨래/, 45, 19], [/장보기|마트|쇼핑/, 40, 17], [/전화|문자/, 15, 20], [/연락|답장|메일/, 15, 10]];
  function tidy(s) {
    s = s.replace(/\s{2,}/g, ' ').replace(/^[\s,.;·\-]+|[\s,.;·\-]+$/g, '');
    if (!en) return s.replace(/^(에는|에|은|는|엔)\s+/, '').replace(/\s+(에|에는)$/, '');
    s = s.replace(/^(on|at|by|due|for)\s+/i, '').replace(/\s+(on|at|by|due|for)$/i, '');
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  // 한 마디를 할 일이나 일정으로. raw = 알아들은 때의 글자 그대로
  function read(c) {
    var s = ' ' + c + ' ', date = null, time = null, due = false, when = [], m, h, k, x;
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
    if (time !== null && !due) return { ev: 1, title: k, raw: when, day: date || (time > nowMin ? today : plus(1)), s: time, e: Math.min(time + 60, 1440) };
    h = 30; c = 10; LONG.some(function (r) { if (r[0].test(k)) { h = r[1]; c = r[2]; return true; } });
    // 걸리는 시간을 직접 적었으면 그대로
    m = (en ? /(\d{1,2})\s*(?:hours?|hrs?)\b/i : /(\d{1,2})\s*시간/).exec(k); x = (en ? /(\d{1,3})\s*(?:minutes?|mins?)\b/i : /(\d{1,3})\s*분/).exec(k);
    if (m || x) h = Math.max(5, Math.min(480, (m ? m[1] * 60 : 0) + (x ? +x[1] : 0) + (m && /시간\s*반/.test(k) ? 30 : 0)));
    return { title: k, raw: when, day: date, est: h, like: c * 60 };
  }
  // 문장을 마디로. 마디마다 [처음, 끝] 자리를 함께(글자 칸에서 짚고, 그 자리에서 날려 보내려고)
  var CUT = en ? /[,;\n]|\s+and\s+(?=[a-z])/ig : /[,，\n;]|\s그리고\s|\s및\s/g;
  function clauses(t) { var a = [], i = 0, m; CUT.lastIndex = 0; while ((m = CUT.exec(t))) { a.push([i, m.index]); i = m.index + m[0].length; } a.push([i, t.length]); return a; }
  function split(t) { return clauses(t).map(function (p, i) { var c = t.slice(p[0], p[1]).trim(), x = c && read(c); if (x) x.i = i; return x; }).filter(Boolean); }
  // 할 일마다 들어갈 빈 시간(10시~21시, 사이 15분). 일정이 있는 날부터, 어울리는 때에 가장 가까운 자리로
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
      var t = +d === +today ? Math.max(600, Math.ceil((nowMin + 15) / 30) * 30) : 600;
      ev.filter(function (e) { return +e.day === +d; }).sort(function (a, b) { return a.s - b.s; }).concat({ s: 1260, e: 1260 }).forEach(function (e) {
        var z = Math.min(e.s, 1260);
        if (z - t >= 15) open.push({ d: d, s: t, e: z });
        t = Math.max(t, e.e);
      });
    });
    tk.forEach(function (t) {
      if (n > 2) return;
      [t.est, Math.min(t.est, 30)].some(function (need) {
        var best = null;
        open.forEach(function (g) {
          if (t.day && g.d > t.day) return;
          [Math.max(g.s, t.like), g.s].some(function (s) {
            var far = Math.round((g.d - days[0]) / 864e5) * 1440 + Math.abs(s - t.like);
            if (g.e - s < need) return false;
            if (!best || far < best.far) best = { g: g, s: s, far: far };
            return true;
          });
        });
        if (!best) return false;
        var g = best.g, e = best.s + Math.min(t.est, g.e - best.s);
        t.at = { day: g.d, s: best.s, e: e }; n++;
        open.push({ d: g.d, s: e + 15, e: g.e }); g.e = best.s - 15;
        return true;
      });
    });
    // 번호는 시간 차례로
    tk.filter(function (t) { return t.at; }).sort(function (a, b) { return a.at.day - b.at.day || a.at.s - b.at.s; }).forEach(function (t, k) { t.at.n = k + 1; });
    tk.sort(function (a, b) { return (a.at ? a.at.n : 9) - (b.at ? b.at.n : 9); });
    // 줄에는 담긴 것이 가장 많은 날을 그림
    var most = function (d) { return ev.filter(function (e) { return +e.day === +d; }).length + tk.filter(function (t) { return t.at && +t.at.day === +d; }).length; };
    return days.sort(function (a, b) { return most(b) - most(a) || a - b; })[0];
  }

  var form = $('#pg-form'), input = $('#pg-in'), lit = $('.lit'), out = $('#pg-out'), err = $('#pg-err'), left = $('.left', form), said = $('#pg-say'), chips = $$('.exs button'), Day = window.__day, last = null, typing = 0, later = 0, MAX = 200;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function put(n, kids) { kids.forEach(function (k) { if (k) n.appendChild(k); }); return n; }
  function hue(n, k) { n.style.setProperty('--c', 'var(--c' + k + ')'); n.style.setProperty('--cb', 'var(--cb' + k + ')'); return n; }
  // 알아들은 날짜와 시간을 글자 칸 안에서 바로 짚음. 글자색은 그대로 두고 뒤에 옅은 바탕만(앱의 빠른 추가와 같은 꼴)
  function spots(c, x) {
    var r = [], z = [], m;
    x.raw.forEach(function (w) { var i = c.indexOf(w); if (i >= 0) r.push([i, i + w.length]); });
    r.sort(function (a, b) { return a[0] - b[0]; });
    r.forEach(function (p) { var q = z[z.length - 1]; if (q && !c.slice(q[1], p[0]).trim()) q[1] = Math.max(q[1], p[1]); else z.push(p); });
    // 「까지」와 due · by 는 날짜와 한 덩이로
    if (!en && z.length && (m = /^\s*까지/.exec(c.slice(z[z.length - 1][1])))) z[z.length - 1][1] += m[0].length;
    if (en && z.length && (m = /\b(due|by)\s+$/i.exec(c.slice(0, z[0][0])))) z[0][0] -= m[0].length;
    return z;
  }
  function paint() {
    var t = input.value, at = 0;
    lit.textContent = '';
    clauses(t).forEach(function (p) {
      var c = t.slice(p[0], p[1]), s = el('span'), x = c.trim() && read(c.trim()), k = 0;
      lit.appendChild(document.createTextNode(t.slice(at, p[0])));
      (x ? spots(c, x) : []).forEach(function (r) { s.appendChild(document.createTextNode(c.slice(k, r[0]))); s.appendChild(el('mark', '', c.slice(r[0], r[1]))); k = r[1]; });
      s.appendChild(document.createTextNode(c.slice(k)));
      lit.appendChild(s); at = p[1];
    });
    lit.appendChild(document.createTextNode(t.slice(at) + '\u200b'));
  }
  function row(t) {
    var a = t.at, m = a ? hue(el('i', 'num', String(a.n)), a.n) : el('i', 'ring'), li = put(el('li'), [m, put(el('div'), [el('b', '', t.title), el('span', '', (t.day ? T.due(dayName(t.day)) : T.nodue) + ', ' + T.min(t.est))])]), f, b;
    m.setAttribute('aria-hidden', 'true');
    if (!a) { li.appendChild(el('span', 'at', T.noF)); return li; }
    f = dayName(a.day) + ' ' + span(a.s, a.e);
    b = el('button', '', T.apply); b.type = 'button'; b.setAttribute('aria-label', t.title + ', ' + f + ', ' + T.apply);
    b.addEventListener('click', function () {
      t.on = !t.on;
      m.classList.toggle('on', t.on); b.textContent = t.on ? T.undo : T.apply; b.setAttribute('aria-label', t.title + ', ' + f + ', ' + b.textContent);
      if (t.item && t.item.n1) Day.put(t.item, t.on);
      said.textContent = t.on ? T.put(f) : T.off;
    });
    return put(li, [el('span', 'at', dayName(a.day) + ' ' + span(a.s, a.e).replace(/ /g, '\u00a0').replace('–', '–\u2060')), b]);
  }
  function fill(ul, list, none) { ul.textContent = ''; put(ul, list.length ? list : [el('li', 'none', none)]); }
  // 결과가 화면 아래(하루 줄 밑)로 가려지면, 입력 칸이 머리 바로 밑에 오는 데까지 올려 결과를 보여 줌. 올렸으면 참
  function reveal() {
    var floor = innerHeight - (Day && Day.bar.offsetHeight ? Day.bar.offsetHeight + 24 : 12), y = Math.min(out.getBoundingClientRect().bottom - floor, form.getBoundingClientRect().top - 84);
    if (y < 12) return false;
    scrollBy({ top: y, behavior: still ? 'auto' : 'smooth' });
    return true;
  }
  // 문장 하나를 나눔. loud = 사람이 보냄(결과를 적고, 글자 칸에서 아래 하루 줄로 날려 보냄)
  function show(text, loud) {
    var all = split(text), ev = all.filter(function (x) { return x.ev; }).sort(function (a, b) { return a.day - b.day || a.s - b.s; });
    var tk = all.filter(function (x) { return !x.ev; }).sort(function (a, b) { return (a.day || 9e15) - (b.day || 9e15); }), day = fit(ev, tk), data;
    last = { ev: ev, tk: tk, day: day };
    data = { label: day ? dayName(day) : T.tomorrow, items: ev.filter(function (e) { return +e.day === +day; }).map(function (e) { return { s: e.s / 60, e: e.e / 60, k: 'ev', t: e.title, i: e.i }; })
      .concat(tk.filter(function (t) { return t.at && +t.at.day === +day; }).map(function (t) { t.item = { s: t.at.s / 60, e: t.at.e / 60, k: 'sug', n: t.at.n, c: t.at.n, t: t.title, i: t.i }; return t.item; }))
      .sort(function (a, b) { return a.s - b.s; }) };
    if (!loud) { if (Day) Day.base(data); return; }
    fill($('.ev ul', out), ev.map(function (e) { return put(el('li'), [el('i', 'stem'), put(el('div'), [el('b', '', e.title), el('span', '', dayName(e.day) + ' ' + span(e.s, e.e))])]); }), T.noE);
    fill($('.tk ul', out), tk.map(row), T.noT);
    out.hidden = false;
    said.textContent = T.sum(tk.length, ev.length) + ' ' + data.label + ': ' + data.items.map(function (x) { return x.t + ' ' + span(x.s * 60, x.e * 60); }).join(', ');
    clearTimeout(later);
    later = setTimeout(function () {
      if (Day) Day.mine(data, still ? null : data.items.map(function (x) { var n = lit.children[x.i]; n = n && ($('mark', n) || n); return n && n.getBoundingClientRect(); }));
    }, reveal() && !still ? 420 : 0);
  }
  // 글이 길면 칸이 늘어남(잘리지 않게). 새 브라우저는 field-sizing 이 맡음
  var auto = window.CSS && CSS.supports('field-sizing', 'content');
  function grow() { if (auto) return; input.style.height = 'auto'; input.style.height = input.scrollHeight + 'px'; }
  function press(b) { chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === b)); }); }
  // 알릴 것은 칸 바로 아래에 한 줄로. 남은 글자 수는 끝에 가까울 때만 보임
  function tell(s) {
    if (err.textContent !== s) err.textContent = s;
    form.classList.toggle('bad', !!s);
    if (s) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
  }
  function count() {
    var n = input.value.length;
    left.hidden = n <= MAX - 40; left.textContent = n + ' / ' + MAX;
    tell(n > MAX ? T.long : '');
    return n <= MAX;
  }
  // 나눌 수 있는 글인지. 아니면 까닭을 알리고 칸으로 돌아감
  function ready() {
    if (count() && !input.value.trim()) tell(T.none);
    if (!err.textContent) return true;
    input.focus(); return false;
  }
  function send() { clearTimeout(typing); if (ready()) show(input.value, true); }
  // 보기를 누르면 글이 쳐지고, 다 쳐지면 보냄
  function type(t) {
    var i = still ? t.length - 1 : 0;
    clearTimeout(typing);
    (function f() { i++; input.value = t.slice(0, i); grow(); paint(); count(); typing = setTimeout(i < t.length ? f : send, i < t.length ? 20 : still ? 0 : 280); })();
  }
  chips.forEach(function (b) { b.addEventListener('click', function () { press(b); type(b.textContent); }); });
  input.addEventListener('input', function () { clearTimeout(typing); if (/\n/.test(input.value)) input.value = input.value.replace(/\s*\n\s*/g, ' '); grow(); press(null); paint(); count(); });
  input.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || e.shiftKey || e.isComposing || e.keyCode === 229) return;
    e.preventDefault(); $('[type=submit]', form).click();
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    clearTimeout(typing);
    if (!ready()) return;
    // 화면 자판이 올라와 있으면 먼저 내리고, 하루 줄이 돌아온 뒤에 날려 보냄
    if (matchMedia('(pointer: coarse)').matches && document.activeElement === input) { input.blur(); typing = setTimeout(send, 320); } else send();
  });
  // 아래 하루 줄에는 보기 문장의 하루를 깔아 두고, 칸은 비워서 내가 쓰는 자리로
  show(input.defaultValue, false);
  out.hidden = true;
  if (input.value === input.defaultValue) input.value = '';
  grow(); paint(); count();
  var was = innerWidth;
  addEventListener('resize', function () { if (innerWidth !== was) { was = innerWidth; grow(); } });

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
