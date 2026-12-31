/* 한국어 쪽에서 「낱말 안에서는 줄을 바꾸지 않기」를 켜면, 어떤 사파리는 따옴표 · 괄호 · 가운뎃점 · 마침표 옆에서 낱말을 가름.
   짧은 견본을 재서 정말 갈라질 때만, 그런 낱말을 한 줄로 묶음. 글자는 더하거나 빼지 않음. 이 대본이 없어도 글은 그대로 읽힘. */
(function () {
  'use strict';
  try {
    var d = document, root = d.documentElement, p = d.createElement('div');
    p.setAttribute('aria-hidden', 'true');
    p.style.cssText = 'position:absolute;top:0;left:0;width:0;visibility:hidden;font:16px/20px sans-serif;white-space:normal;word-break:keep-all;overflow-wrap:normal';
    p.textContent = '가’\u2060나';
    d.body.appendChild(p);
    var split = p.offsetHeight > 30;
    d.body.removeChild(p);
    if (!split || !window.ResizeObserver) return;

    // 누르는 것, 써 넣는 것, 체험 칸, 코드와 본보기 글은 건드리지 않음
    var skip = 'a,button,summary,label,input,textarea,select,code,pre,kbd,samp,script,style,svg,.try,.sample,.nb,[aria-hidden=true]';
    var word = /[^ \u00a0\t\r\n\f][^ \t\r\n\f]*/g, mark = /[‘’“”()「」『』·]|[.,:!%#~￦][^\u2060]/, hangul = /[가-힣]/;
    var walk = d.createTreeWalker(d.querySelector('main') || d.body, 4), found = [], boxes = new Map(), n;
    while ((n = walk.nextNode())) if (hangul.test(n.data) && mark.test(n.data) && !n.parentElement.closest(skip)) found.push(n);
    // 읽는 일을 먼저 모두 끝냄: 글을 품은 칸을 찾고, 글 하나가 그대로 한 칸이 되는 자리(flex · grid)는 뺌
    found = found.map(function (t) {
      var e = t.parentElement, s = getComputedStyle(e).display;
      if (/flex|grid/.test(s)) return null;
      while (/^(inline|contents)$/.test(s) && e.parentElement) { e = e.parentElement; s = getComputedStyle(e).display; }
      return [t, e];
    }).filter(Boolean);
    found.forEach(function (f) {
      var t = f[0], s = t.data, out = d.createDocumentFragment(), i = 0;
      s.replace(word, function (m, at) {
        if (m.length < 2 || !mark.test(m)) return m;
        var w = d.createElement('span');
        w.style.whiteSpace = 'nowrap';
        w.textContent = m;
        if (at > i) out.appendChild(d.createTextNode(s.slice(i, at)));
        out.appendChild(w);
        i = at + m.length;
        if (boxes.has(f[1])) boxes.get(f[1]).push(w); else boxes.set(f[1], [w]);
        return m;
      });
      if (!i) return;
      if (i < s.length) out.appendChild(d.createTextNode(s.slice(i)));
      t.parentNode.replaceChild(out, t);
    });
    // 낱말의 폭. 빈칸 없이 맞붙은 날짜처럼 이미 한 줄로 묶인 것이 옆에 있으면 함께 셈
    var span = function (w) {
      var x = w.getBoundingClientRect().width;
      ['previousSibling', 'nextSibling'].forEach(function (k) { for (var e = w[k]; e && e.nodeType === 1 && getComputedStyle(e).whiteSpace === 'nowrap'; e = e[k]) x += e.getBoundingClientRect().width; });
      return x;
    };
    // 줄보다 긴 낱말은 묶지 않음. 줄의 폭은 묶지 않은 채로 재서, 묶은 낱말이 표나 칸을 밀어 넓히는 일이 없게 함. 폭이나 글자 크기가 바뀌면 다시 잼
    var set = function (list, v) { list.forEach(function (e) { boxes.get(e).forEach(function (w) { w.style.whiteSpace = v; }); }); };
    var fit = function (list) {
      set(list, '');
      var room = list.map(function (e) { var c = getComputedStyle(e); return Math.min(e.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight), root.clientWidth - 32); }), long = [];
      set(list, 'nowrap');
      list.forEach(function (e, i) { boxes.get(e).forEach(function (w) { if (span(w) > room[i] + .5) long.push(w); }); });
      long.forEach(function (w) { w.style.whiteSpace = ''; });
    };
    var ro = new ResizeObserver(function (all) { fit(all.map(function (x) { return x.target; })); });
    boxes.forEach(function (v, e) { ro.observe(e); });
  } catch (e) {}
})();
