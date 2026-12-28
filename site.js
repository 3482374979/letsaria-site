/* letsaria.com 의 모든 쪽이 함께 쓰는 대본: 화면 테마, 메뉴, 고른 언어 기억. 밖으로 보내는 것 없음. 이 대본이 없어도 글과 메뉴는 그대로 읽히고 열림. */
(function () {
  'use strict';
  var d = document, root = d.documentElement, menu = d.querySelector('.menu'), themes = d.querySelector('.themes');
  function save(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  if (themes) {
    var all = [].slice.call(themes.querySelectorAll('button'));
    var paint = function (v) { all.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === v)); }); };
    themes.hidden = false;
    themes.addEventListener('click', function (e) {
      var b = e.target.closest('button'), v = b && b.dataset.v;
      if (!v) return;
      if (v === 'system') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', v);
      save('aria-theme', v === 'system' ? '' : v);
      paint(v); dispatchEvent(new Event('themepick'));
    });
    paint(root.getAttribute('data-theme') || 'system');
  }
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-lang]');
    if (a) save('aria-lang', a.getAttribute('data-lang'));
    if (menu && menu.open && (!menu.contains(e.target) || e.target.closest('nav a'))) menu.open = false;
  });
  // 글 쪽의 줄바꿈: 한 낱말로 읽히는 것(Apple Watch, 3-day)과, 한국어의 토씨 · 「할 일」 · 날짜 · 가운뎃점이 줄 끝에서 떨어지지 않게(홈은 만들 때 넣어 둠). 보이는 글은 그대로
  var doc = d.querySelector('.doc'), ko = root.lang === 'ko', w, n, v;
  if (doc && d.createTreeWalker) for (w = d.createTreeWalker(doc, 4); (n = w.nextNode());) {
    v = n.nodeValue;
    if (v.length < 3) continue;
    v = v.replace(/(Apple) (Watch)|(App) (Store)|(Aria) (Pro)|(Things) (3)/g, function (m) { return m.replace(' ', '\u00a0'); }).replace(/3-(?=[Dd]ay)/g, '3-\u2060').replace(/ ›/g, '\u00a0›').replace(/ · /g, '\u00a0· ');
    if (ko) v = v.replace(/([’”)」』])(?=[가-힣])/g, '$1\u2060').replace(/([가-힣]) 수 (?=[있없])/g, '$1\u00a0수\u00a0').replace(/할 일/g, '할\u00a0일').replace(/(\d{4}-)(\d\d-)(?=\d\d)/g, '$1\u2060$2\u2060');
    if (v !== n.nodeValue) n.nodeValue = v;
  }
  // 글 끝의 큰 단추가 보일 때는 머리의 「받기」를 조용히(할 일 단추는 한 화면에 하나)
  var cta = d.querySelector('.guide .cta');
  if (cta && 'IntersectionObserver' in window) new IntersectionObserver(function (e) { root.classList.toggle('calm', e[e.length - 1].isIntersecting); }).observe(cta);
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
})();
