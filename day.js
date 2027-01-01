/* 홈 2.0 「하루」. 굴린 만큼 시간 줄을 옮기고, 장면이 바뀌면 폰의 화면을 바꾼다. 스크롤을 붙잡지 않고, transform 과 opacity 만 바꾼다.
   이 대본이 없거나 「움직임 줄이기」면 장면마다 제 폰이 옆에 서서 모두 그대로 보인다. 밖으로 보내는 것 없음. */
(function () {
  'use strict';
  var d = document, root = d.documentElement, day = d.querySelector('.day');
  window.__aria = 1;
  // 큰 단추가 보일 때는 머리의 「받기」를 조용히(할 일 단추는 한 화면에 하나)
  if ('IntersectionObserver' in window) {
    var seen = [], io = new IntersectionObserver(function (e) { e.forEach(function (x) { seen[x.target.dataset.i] = x.isIntersecting; }); root.classList.toggle('calm', seen.some(Boolean)); }, { rootMargin: '-60px 0px 0px' });
    [].forEach.call(d.querySelectorAll('.badge, .field, #pg-out'), function (b, i) { b.dataset.i = i; io.observe(b); });
  }
  if (day && root.classList.contains('mo')) (function () {
    var pin = day.querySelector('.pin'), stand = day.querySelector('.stand'), dev = day.querySelector('.dev'), line = day.querySelector('.line'), hm = day.querySelector('.hm'), ap = day.querySelector('.ap'), AP = root.lang === 'en' ? ['AM', 'PM'] : ['오전', '오후'], scr = day.querySelector('.scr'), cap = day.querySelector('.cap'), hs = [], late = [], now = day.querySelector('.now'), O0 = +pin.dataset.o, off = 0;
    var sc = [].slice.call(day.querySelectorAll('.sc')), T = [9.6833].concat(sc.map(function (a) { return +a.dataset.t; })), at = [0], ly = [scr.firstElementChild], hr = 0, mk = 0, cur = 0, shown = '', wide = matchMedia('(min-width:62.5em) and (min-aspect-ratio:5/4),(min-width:56.25em) and (min-height:32em) and (min-aspect-ratio:5/4)'), intro = 0, q = 0, paper = 0, was = 0, W2 = false, it = [].map.call(day.querySelectorAll('.rail .it'), function (e) { return [e, +e.style.getPropertyValue('--a'), 0, e.classList.contains('zz') ? 12 : -2]; }), lay = 0, kind = '', U = 0;
    // 장면의 그림을 폰 안으로. 줄마다 차례로 나타나야 하는 화면은 아직 안 나온 줄을 화면 바탕색으로 가려 두었다가 걷는다(그림은 진짜 화면 그대로)
    sc.forEach(function (a) {
      var im = a.querySelector('img'), w = d.createElement('div'), c = im.cloneNode();
      w.className = 'ly'; c.alt = ''; c.removeAttribute('data-cv'); c.removeAttribute('src'); c.removeAttribute('srcset'); c.loading = 'eager'; late.push([c, im]); w.appendChild(c);
      (im.dataset.cv || '').split(',').forEach(function (r, i) {
        if (!r) return;
        var p = r.trim().split(' '), k = d.createElement('i');
        k.style.cssText = 'top:' + p[0] + '%;height:' + (p[1] - p[0]) + '%;transition-delay:' + (0.35 + i * 0.32) + 's';
        w.appendChild(k);
      });
      scr.appendChild(w); ly.push(w);
      w = a.querySelector('h2').cloneNode(true); cap.appendChild(w); hs.push(w);
      // 그림은 폰 하나에서 바뀌므로, 화면 낭독기에는 시각과 화면 설명을 글로
      w = d.createElement('p'); w.className = 'sr'; w.textContent = a.querySelector('.at').textContent + '. ' + im.alt; a.querySelector('.tx').appendChild(w);
    });
    // 장면의 그림은 첫 화면이 다 뜬 뒤에(또는 굴리기 시작하면) 받음
    function fetchAll() { late.splice(0).forEach(function (p, i) { p[0].fetchPriority = i ? 'low' : 'high'; p[0].sizes = p[1].sizes; p[0].srcset = p[1].srcset; p[0].src = p[1].getAttribute('src'); }); }
    if (d.readyState === 'complete' || scrollY > 40) fetchAll(); else { addEventListener('load', fetchAll); addEventListener('scroll', fetchAll, { once: true, passive: true }); }
    function clock(t) { var m = Math.round(t * 60), H = Math.floor(m / 60), M = m % 60; return [AP[+(H > 11)], ((H + 11) % 12 + 1) + ':' + (M < 10 ? '0' : '') + M]; }
    var W = 0, end = 0, here = 0;   // here = 보고 있던 장면의 번호. 하루 밖이면 0
    function size() {
      // 옆으로 눕힌 휴대폰처럼 낮은 화면에서는 장면을 쌓아 둠. 주소창이 접혀 높이만 바뀐 때는 그대로 두고, 너비가 바뀔 때만 다시 정함
      var w = innerWidth, H = innerHeight, k = kind, u, back;
      if (w !== W || paper !== was) root.classList.toggle('mo', H >= 520 && !paper);
      W2 = wide.matches; kind = root.classList.contains('mo') + '' + W2; back = W && w !== W && !paper && k !== kind ? here : 0; W = w; was = paper;
      u = U = dev.offsetHeight / 898; off = O0 * u; hr = line.offsetHeight / 17; mk = dev.offsetTop + stand.offsetTop + 464 * u; end = day.getBoundingClientRect().bottom + scrollY;
      at = [0].concat(sc.map(function (a) { var r = a.getBoundingClientRect(); return wide.matches ? r.top + scrollY + r.height / 2 - H / 2 : r.top + scrollY - 64; }));
      // 돌리거나 접고 펴서 얼개가 바뀌면 보던 장면으로
      if (back) scrollTo({ top: Math.round(at[back]), behavior: 'instant' });
      draw();
    }
    // 장면에 닿으면 시간이 잠깐 서고, 사이에서 흐른다
    function ease(x) { return x < 0.16 ? 0 : x > 0.84 ? 1 : (x = (x - 0.16) / 0.68, x * x * (3 - 2 * x)); }
    function draw() {
      var y = scrollY, i = 0, n, t, x, c, o;
      while (i < at.length - 1 && y >= at[i + 1]) i++;
      x = i < at.length - 1 ? Math.max(0, (y - at[i]) / (at[i + 1] - at[i])) : 0;
      t = (i < at.length - 1 ? T[i] + (T[i + 1] - T[i]) * ease(x) : T[i]) - intro;
      // 폰 속 「지금」 줄의 높이는 첫 장면과 다음 장면이 달라, 굴리는 만큼 옮겨 감
      n = o = i ? 0 : off * (1 - ease(x));
      now.style.transform = 'translate3d(0,' + n.toFixed(1) + 'px,0)';
      line.style.transform = 'translate3d(0,' + (mk + n - (t - 7) * hr).toFixed(1) + 'px,0)';
      c = clock(t);
      if (c[1] !== shown) { shown = c[1]; hm.textContent = c[1]; if (ap.textContent !== c[0]) ap.textContent = c[0]; }
      n = x > 0.5 ? i + 1 : i;
      if (innerWidth === W) here = y < end - innerHeight / 2 ? n : 0;
      if (n !== cur) {
        cur = n; pin.dataset.s = n;
        hs.forEach(function (e, k) { e.classList.toggle('on', k + 1 === n); });
      }
      // 폰의 그림은 다 온 때에만 바꿈. 아직이면 앞 그림을 두고, 오면 다시 그림
      if (n !== lay) {
        c = n && ly[n].querySelector('img');
        if (c && !(c.complete && c.naturalWidth)) c.onload = tick;
        else { lay = n; ly.forEach(function (e, k) { e.classList.toggle('on', k === n); }); }
      }
      // 「지금」 알약이 지나가는 이름표는 잠깐 비켜 줌(두 줄 38px, 알약 32px). 머리나 폰 위 끝, 화면 아래 끝에 걸려 잘릴 것도. 달은 24px 라 반인 12
      it.forEach(function (e) { n = (e[1] - t) * hr; c = n + o - e[3]; n = +((n > -58 && n < 20) || (W2 ? c + mk < 60 : c < -464 * U - (e[3] > 0 ? 6 : 0)) || n + o + mk > innerHeight - (e[3] > 0 ? 12 : 42)); if (n !== e[2]) { e[2] = n; e[0].classList.toggle('near', !!n); } });
      day.classList.toggle('put', t > 9.9);
      // 시간이 흐르는 동안에는 폰 속 시각과 다르므로, 잇는 줄을 접고 알약만 남김
      day.classList.toggle('run', intro > 0 || (x > 0.16 && x < 0.84));
    }
    function tick() { q = 0; draw(); }
    addEventListener('scroll', function () { if (!q) q = requestAnimationFrame(tick); }, { passive: true });
    addEventListener('resize', size); addEventListener('load', size);
    // 종이에는 장면마다 제 폰이 서는 꼴로
    addEventListener('beforeprint', function () { paper = 1; size(); }); addEventListener('afterprint', function () { paper = 0; size(); });
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(size);
    size();
    // 처음 한 번: 아침 7시에서 지금까지 시간이 흘러와 선다
    if (scrollY < 40 && !d.hidden) {
      var s0 = 0, A = T[0] - 7, step = function (ms) {
        s0 = s0 || ms;
        var p = Math.min(1, (ms - s0) / 1500);
        intro = p >= 1 || scrollY > 40 ? 0 : A * Math.pow(1 - p, 3);
        draw();
        if (intro) requestAnimationFrame(step);
      };
      intro = A; draw(); requestAnimationFrame(step);
    }
  })();
  // 메뉴를 연 채 Tab 으로 지나가면 닫힘(초점이 메뉴 밑에 가리지 않게)
  var menu = d.querySelector('details.menu');
  if (menu) menu.addEventListener('focusout', function (e) { if (e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open = false; });
  // 접힌 칸 속으로 가는 주소(#howto, #overview)는 펴서 보여 줌
  function unfold() {
    var n = location.hash.length > 1 && d.getElementById(location.hash.slice(1)), f = n && n.closest('details');
    if (f && !f.open) { f.open = true; n.scrollIntoView(); }
  }
  unfold(); addEventListener('hashchange', unfold);
})();

/* 「직접 한 문장을 써 보세요」의 대본(try.js)은 첫 화면이 다 뜬 뒤에 받음. 그 칸이 가까워졌거나 그 칸으로 바로 왔으면(#try) 기다리지 않음 */
(function () {
  'use strict';
  var d = document, sec = d.getElementById('try'), got;
  function get() {
    if (got) return;
    got = d.createElement('script'); got.src = '/try.js?v=23ba2050';
    got.onerror = function () { sec.classList.remove('wait'); sec.classList.add('off'); };   // 못 받으면 안 눌리는 버튼을 걷고 그림만
    d.head.append(got);
  }
  // 바로 왔으면 예시가 처음부터 쳐지는 모습을 보도록, 대본이 올 때까지 다 된 그림을 잠깐 비워 둠
  if (location.hash === '#try') { sec.classList.add('wait'); get(); }
  else if ('IntersectionObserver' in window) new IntersectionObserver(function (e, o) { if (e[e.length - 1].isIntersecting) { o.disconnect(); get(); } }, { rootMargin: '200% 0px' }).observe(sec);
  addEventListener('load', get);
})();

/* 가이드 거르기. 검색 엔진의 사이트 검색 주소(?q=)도 받음 */
(function () {
  'use strict';
  var $ = function (s, e) { return (e || document).querySelector(s); }, $$ = function (s, e) { return [].slice.call((e || document).querySelectorAll(s)); };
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
