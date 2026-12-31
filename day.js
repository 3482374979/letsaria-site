/* 홈 2.0 「하루」. 굴린 만큼 시간 줄을 옮기고, 장면이 바뀌면 폰의 화면을 바꾼다. 스크롤을 붙잡지 않고, transform 과 opacity 만 바꾼다.
   이 대본이 없거나 「움직임 줄이기」면 장면마다 제 폰이 옆에 서서 모두 그대로 보인다. 밖으로 보내는 것 없음. */
(function () {
  'use strict';
  var d = document, root = d.documentElement, day = d.querySelector('.day');
  window.__aria = 1;
  // 큰 단추가 보일 때는 머리의 「받기」를 조용히(할 일 단추는 한 화면에 하나)
  if ('IntersectionObserver' in window) {
    var seen = [], io = new IntersectionObserver(function (e) { e.forEach(function (x) { seen[x.target.dataset.i] = x.isIntersecting; }); root.classList.toggle('calm', seen.some(Boolean)); }, { rootMargin: '-60px 0px 0px' });
    [].forEach.call(d.querySelectorAll('.badge, .ask .btn'), function (b, i) { b.dataset.i = i; io.observe(b); });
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

/* 한 문장 써 보기. 이 브라우저 안에서만 돌아감: 입력한 글은 저장하지도, 보내지도 않음. 사용자의 글은 textContent 로만 넣음. */
(function () {
  'use strict';
  var $ = function (s, e) { return (e || document).querySelector(s); }, $$ = function (s, e) { return [].slice.call((e || document).querySelectorAll(s)); };
  var en = document.documentElement.lang === 'en', today, nowMin;
  // 쪽을 열어 둔 채 시간이 지나도 맞게, 나눌 때마다 지금을 다시 봄
  function clock() { var n = new Date(); today = new Date(n.getFullYear(), n.getMonth(), n.getDate()); nowMin = n.getHours() * 60 + n.getMinutes(); }
  clock();
  var DAYS = en ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['일', '월', '화', '수', '목', '금', '토'];
  var T = en ? {
    today: 'Today', tomorrow: 'Tomorrow', due: function (s) { return 'Due ' + s.replace(/^T(?=o)/, 't'); }, nodue: 'No due date', min: function (n) { return 'about ' + (n < 60 ? '' : Math.floor(n / 60) + ' hr') + (n > 60 && n % 60 ? ' ' : '') + (n % 60 ? n % 60 + ' min' : ''); },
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
  function hm(m) { var h = Math.floor(m / 60) % 24; return ((h + 11) % 12 + 1) + ':' + (m % 60 < 10 ? '0' : '') + m % 60; }
  function half(m) { m = Math.floor(m / 60) % 24 < 12; return en ? (m ? ' AM' : ' PM') : m ? '오전 ' : '오후 '; }
  function span(a, b) {
    var x = half(a), y = half(b);
    return en ? hm(a) + (x !== y ? x : '') + '–' + hm(b) + y : x + hm(a) + '–' + (x !== y ? y : '') + hm(b);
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
    s = s.replace(/\(\s*\)/g, ' ').replace(/\s{2,}/g, ' ').replace(/^[\s,.;:@·•\-]+|[\s,.;:@·•\-]+$/g, '');
    if (!en) return s.replace(/\s(?:에는|에|엔)(?=\s)/g, '').replace(/^(에는|에|은|는|엔)\s+/, '').replace(/\s+(에|에는)$/, '');
    s = s.replace(/^(on|at|by|due|for)\s+/i, '').replace(/\s+(on|at|by|due|for|from)$/i, '');
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  // 날짜 낱말은 온전한 꼴만(friend 의 fri, monitor 의 mon 을 요일로 읽지 않게). LEAD = 날짜나 시각에 바로 붙은 앞말만 함께 걷음
  var WD = '(sun(?:day)?|mon(?:day)?|tue(?:s(?:day)?)?|wed(?:nesday)?|thu(?:rs?(?:day)?)?|fri(?:day)?|sat(?:urday)?)\\b(?![\'’]s\\b)',
    MO = '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\b\\.?',
    LEAD = '((?:\\b(?:due|by|before|until|till|on|at|from|this|next|every|the)\\s+)*)', AM = '(a\\.?m\\b\\.?|p\\.?m\\b\\.?)', HM = '(\\d{1,2})(?::(\\d{2}))?',
    AP = '(오전|오후|아침|점심|낮|저녁|밤|새벽)', DP = '(?:\\s+(morning|afternoon|evening|night)\\b)?', SFX = '(?:\\s*(?:부터|쯤|마다|만|경|의)(?=\\s|$|까지|에))?', KT = '(?:' + AP + '\\s*)?(\\d{1,2})(?:\\s*시(?!간)\\s*(?:(반)|(\\d{1,2})\\s*분)?|:(\\d{2}))';
  var rx = function (s) { return new RegExp(s, 'i'); };
  // 시(1~24)를 하루의 몇째 분으로. 24시를 넘으면 다음 날 새벽
  function hourEn(h, ap, eve) { ap = (ap || '').charAt(0).toLowerCase(); return ap === 'a' ? h % 12 : ap === 'p' ? h % 12 + 12 : h > 0 && h < 12 && (eve || h < 8) ? h + 12 : h; }
  function hourKo(t, ap) {
    var h = +t;
    if (!ap) return h > 0 && h < 8 && t.charAt(0) !== '0' ? h + 12 : h;
    if (/새벽|오전|아침/.test(ap)) return h === 12 ? 0 : h;
    if (ap === '밤') return h === 12 ? 24 : h < 5 ? h + 24 : h < 12 ? h + 12 : h;
    if (ap === '저녁' && h === 12) return 24;
    return h > 11 || (/낮|점심/.test(ap) && h > 9) ? h : h + 12;
  }
  // 주말과 주는 하루가 아니라 며칠: 토요일부터, 월요일부터(이미 시작했으면 오늘부터)
  function from(end, weekend) { var x = new Date(end); x.setDate(x.getDate() - (weekend ? 1 : 6)); return x < today ? today : x; }
  // 때마다 [부터, 어울리는 시각, 까지]
  var PART = { morning: [540, 600, 720], afternoon: [720, 840, 1080], evening: [1080, 1140, 1260], night: [1080, 1200, 1260], 아침: [540, 600, 720], 오전: [540, 600, 720], 점심: [690, 720, 840], 오후: [720, 840, 1080], 저녁: [1080, 1140, 1260], 밤: [1140, 1200, 1260] };
  function sunday(next) { return plus((7 - today.getDay()) % 7 + (next ? 7 : 0)); }
  // 달과 날. 없는 날짜(2월 30일)는 날짜로 보지 않음
  function md(mo, d, yr) { var y = yr || today.getFullYear(), x = new Date(y, mo, d); if (x < today) { if (yr) return null; x = new Date(y + 1, mo, d); } return x.getMonth() === mo && x.getDate() === d ? x : null; }
  function dom(d) { var i = 0, x; for (; i < 3; i++) { x = new Date(today.getFullYear(), today.getMonth() + i, d); if (x >= today && x.getDate() === d) return x; } return null; }
  // 한 마디를 할 일이나 일정으로. raw = 알아들은 때의 글자 그대로
  function read(c, prev, go) {
    var s = ' ' + c + ' ', tod = false, han = [], date = null, time = null, till = null, due = false, eve = false, bare = false, when = [], m, h, k, x, keep;
    var lo = null, part = '', wk = false;   // lo = 그날부터(마감이 아닌 날), part = 아침 · 저녁 같은 때, wk = 「이번 · 다음」 없이 쓴 요일
    // r 에 맞고 ok 가 받아들인 때만 글에서 걷음. 물리치면 그 뒤에서 다시 찾음
    var raw = function (w) { han.forEach(function (p) { w = w.replace(p[0], p[1]); }); return w.trim(); };
    var take = function (r, ok) {
      var g = new RegExp(r.source, 'ig');
      while ((m = g.exec(s))) {
        if (!ok || ok(m) !== false) { when.push(raw(m[0])); s = s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length); return m; }
        if (!m[0]) g.lastIndex++;
      }
      return null;
    };
    var lead = function (t) { if (/\b(due|by|before|until|till)\b/i.test(t || '')) due = true; };
    if (en) {
      if (take(rx(LEAD + '(day after tomorrow|today|tonight|tomorrow)\\b(?![\'’]s\\b)' + DP))) { lead(m[1]); x = m[2].toLowerCase(); eve = x === 'tonight'; tod = x === 'today'; part = eve ? 'evening' : (m[3] || '').toLowerCase(); date = plus(x === 'day after tomorrow' ? 2 : x === 'tomorrow' ? 1 : 0); }
      else if (take(rx(LEAD + WD + DP), function (m) { return !/^(the\s+)?$/i.test(m[1]) || !/^(sun|sat|wed)$/.test(m[2]); })) {
        lead(m[1]); date = weekday(['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'].indexOf(m[2].slice(0, 3).toLowerCase()));
        if (/next/i.test(m[1]) && date <= sunday()) date = plus(gap(date) + 7);   // next Friday = 다음 주 금요일
        part = (m[3] || '').toLowerCase(); wk = !/this|next/i.test(m[1]);
      } else if (take(rx(LEAD + '(weekend|week)\\b'), function (m) { return /this|next/i.test(m[1]); })) { lead(m[1]); date = sunday(/next/i.test(m[1])); lo = from(date, /end/i.test(m[2])); }
      x = function (a, b, y) { return function (m) { date = md('janfebmaraprmayjunjulaugsepoctnovdec'.indexOf(m[a].slice(0, 3).toLowerCase()) / 3, +m[b], +m[y]); return !!date; }; };
      if (!date && !take(rx(LEAD + MO + '\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?!:|\\s*' + AM + ')(?:\\s?[-–]\\s?\\d{1,2}(?:st|nd|rd|th)?\\b(?!:|\\s*[ap]\\.?m))?(?:,?\\s*(20\\d\\d)\\b)?'), x(2, 3, 5)) && !take(rx(LEAD + '(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?' + MO + '(?:,?\\s*(20\\d\\d)\\b)?'), x(3, 2, 4)))
        take(rx(LEAD + '(\\d{1,2})(?:st|nd|rd|th)\\b'), function (m) { return (/\b(on|by|due|before|until|till)\b/i.test(m[1]) || (!!m[1] && /^\s*(?:$|at\b|from\b|\d)/.test(s.slice(m.index + m[0].length)))) && !!(date = dom(+m[2])); });
      if (date && m) lead(m[1]);
      if (!date && take(rx(LEAD + '(\\d{1,2})/(\\d{1,2})(?![\\d/])'), function (m) { return (/\b(on|by|due|before|until|till)\b/i.test(m[1]) || /^\s*(?:at\b|from\b|\d{1,2}\s*(?::|[ap]\.?m))/i.test(s.slice(m.index + m[0].length))) && !!(date = md(m[2] - 1, +m[3])); })) lead(m[1]);
      if (!part && take(/\b(in\s+the|this)\s+(morning|afternoon|evening)\b/)) { part = m[2].toLowerCase(); if (!date && /this/i.test(m[1])) date = today; }
      if (take(rx('(?:\\b(?:at|from)\\s+)?\\b' + HM + '\\s*' + AM + '?\\s*(?:-|–|—|~|to\\b|until\\b|till\\b)\\s*' + HM + '\\s*' + AM)) || take(rx('\\bfrom\\s+' + HM + '\\s*' + AM + '?\\s*(?:-|–|—|~|to\\b|until\\b|till\\b)\\s*' + HM + '\\b()')) || (date && take(rx('\\b' + HM + '()\\s*(?:-|–|—|~)\\s*' + HM + '\\b()'), function (m) { var b = c.slice(0, c.indexOf(m[0].trim())).trim(); return +m[1] < 13 && +m[4] < 13 && when.some(function (w) { return b.slice(-w.length) === w; }); }))) {
        till = hourEn(+m[4], m[6], eve) * 60 + (+m[5] || 0); time = hourEn(+m[1], m[3] || m[6], eve) * 60 + (+m[2] || 0);
        if (!m[3] && m[6] && time >= till) time = (time + 720) % 1440;
        while (till <= time) till += 720;
      } else if (take(rx(LEAD + '(noon|midnight)\\b'))) { lead(m[1]); time = /noon/i.test(m[2]) ? 720 : 1440; }
      else if (take(rx(LEAD + '\\b' + HM + '\\s*' + AM)) || take(rx(LEAD + HM + '\\b(?!\\s*(?:%|:|/))'), function (m) { return /\b(at|by|before|until|till|from)\s+$/i.test(m[1]) || !!m[3]; })) {
        h = hourEn(+m[2], m[4] || (part === 'morning' ? 'a' : part && 'p'), eve);
        if (h < 25) { lead(m[1]); time = h * 60 + (+m[3] || 0); bare = !m[4] && !part; }
      }
      if (/\bdue\b/i.test(s)) { due = true; keep = s; s = s.replace(/\bdue\b/i, ' '); }
      if (due) s = s.replace(/\s(?:is|are)\s+(?=\s*$)/i, ' ');
    } else {
      // 「세 시」는 3시로 읽고, 짚을 때는 쓴 글자 그대로
      s = s.replace(/(^|\s|오전|오후|아침|점심|낮|저녁|밤|새벽)(한|두|세|네|다섯|여섯|일곱|여덟|아홉|열한|열두|열)(\s?)시(?!간|적)/g, function (w, p, k, b) { k = ['한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열한', '열두'].indexOf(k) + 1 + '시'; han.push([k, w.slice(p.length)]); return p + k; });
      // 「3시 전에」, 「금요일 전까지」도 마감. 「내일 오전까지」의 때는 이름에 남기지 않음
      s = s.replace(/(시|시\s*반|시\s*\d{1,2}\s*분|요일|욜|내일|모레)\s*(?:이전|전)\s*(?:까지|에)(?=\s|$)/g, '$1까지').replace(/(\s)(아침|점심|저녁|밤|오전|오후)\s*까지/, function (w, a, p) { p = { 아침: '정오', 오전: '정오', 점심: '14시', 오후: '18시' }[p] || ''; if (p) han.push([p, w.trim().replace(/\s*까지$/, '')]); return a + p + '까지'; });
      if (take(rx('(?:' + AP + '\\s*)?(\\d{1,2})(?:\\s*시(?!간)\\s*(?:(반)|(\\d{1,2})\\s*분)?|:(\\d{2}))?\\s*(?:부터|에서|~|-|–|—)\\s*' + KT + '(?:\\s*까지)?'))) {
        time = hourKo(m[2], m[1] || (m[6] && +m[2] < +m[7] ? m[6] : '')) * 60 + (m[3] ? 30 : +(m[4] || m[5]) || 0);
        till = (m[6] ? hourKo(m[7], m[6]) : +m[7]) * 60 + (m[8] ? 30 : +(m[9] || m[10]) || 0);
        while (till <= time) till += 720;
      }
      if (/까지|마감/.test(s)) { due = true; keep = ' ' + c + ' '; s = s.replace(/까지만(?=\s|$)|까지|마감/g, ' '); }
      if (take(rx('(오늘|내일모레|내일|모레|글피)' + SFX))) { date = plus({ 오늘: 0, 내일: 1, 내일모레: 2, 모레: 2, 글피: 3 }[m[1]]); tod = m[1] === '오늘'; }
      else if (take(/^\s*낼(?:부터)?(?=\s|$)/)) date = plus(1);
      if (take(rx('(이번\\s*주|다음\\s*주|담\\s*주)?\\s*([월화수목금토일])(?:요일날?|욜날?)' + SFX))) { date = weekday('일월화수목금토'.indexOf(m[2]), /다음|담/.test(m[1] || '')); wk = !m[1]; }
      else if (take(/(이번|다음|담)?\s*주말|(이번|다음|담)\s*주(?=\s|에|$)/)) { date = sunday(/다음|담/.test(m[0])); lo = from(date, /말/.test(m[0])); }
      // 「15일 오전 10시」처럼 바로 뒤에 시각이 오거나 「15일에」, 「15일까지」일 때만 날로 봄(3일 연속은 날이 아님)
      var near = function (m) { return due || /(?:부터|쯤|만|경)$/.test(m[0]) || rx('^(?:에(?=\\s|$)|\\s*' + AP + '|\\s*\\d{1,2}(?:\\s*시(?!간)|:\\d\\d))').test(s.slice(m.index + m[0].length)); };
      if (!take(rx('(?:(20\\d\\d)\\s*년\\s*)?(\\d{1,2})\\s*월\\s*(\\d{1,2})\\s*일' + SFX), function (m) { x = md(m[2] - 1, +m[3], +m[1]); if (x) date = x; return !!x; }) && !take(rx('(?:^|\\s)(\\d{1,2})/(\\d{1,2})(?![\\d/])' + SFX), function (m) { x = near(m) ? md(m[1] - 1, +m[2]) : null; if (x) date = x; return !!x; }))
        take(rx('(?:(이번|다음)\\s*달\\s*)?(\\d{1,2})\\s*일(?=에|\\s|$|부터|쯤|만|경|의)' + SFX), function (m) { x = /월\s*$/.test(s.slice(0, m.index)) ? null : m[1] ? md((today.getMonth() + (m[1] === '다음')) % 12, +m[2]) : near(m) ? dom(+m[2]) : null; if (x) date = x; return !!x; });
      if (time !== null) { /* 시작과 끝을 이미 읽음 */ }
      else if (take(/정오|자정/)) time = m[0] === '정오' ? 720 : 1440;
      else if (take(rx(KT + SFX), function (m) { return +m[2] < 25; })) { time = hourKo(m[2], m[1]) * 60 + (m[3] ? 30 : +(m[4] || m[5]) || 0); bare = !m[1]; if (bare && time < 720 && /(?:^|\s)(저녁|밤)(?=\s|에|$)/.test(s)) time += 720; }
      // 시각 없이 때만 적은 글(「오늘 저녁에 운동」, 「토요일 저녁 약속」). 「에」가 붙었으면 때를 걷고, 아니면 이름의 한 부분으로 둠
      if (time === null && (m = /(?:^|\s)(아침|점심|저녁|밤|오전|오후)(에)?(?=\s|$)/.exec(s))) { part = m[1]; if (m[2]) { when.push(raw(m[0])); s = s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length); } }
    }
    // 오전 · 오후를 안 적은 시각은 글 속의 낱말로 고름(「7시 기상」은 아침, 「dinner at 8」은 저녁)
    if (bare && time >= 300 + 720 && time < 480 + 720 && (en ? /\b(breakfast|wake|sunrise|jog(?:ging)?)\b/i : /아침|기상|일어나|출근|등교|조깅/).test(s)) { time -= 720; bare = false; }
    if (en && bare && time < 660 && /^\s*(?:\w+\s+)?(?:dinner|supper|party|night)\b\s*(?:(?:with|for)\b.*)?$/i.test(s)) { time += 720; bare = false; }
    if (en && due && date && time === null) time = part === 'morning' ? 720 : part === 'afternoon' ? 1080 : null;
    if (!date && prev && (time !== null || part)) { date = prev; lo = null; tod = !gap(date); }
    // 오늘이라고 썼는데 그 시각이 벌써 지났으면 오후로(「오늘 8시 저녁」)
    if (bare && tod && !gap(date) && time < 720 && time <= nowMin) time += 720;
    // 오늘과 같은 요일인데 그 시각이 지났거나 하루가 다 갔으면 다음 주 그 요일
    if (wk && date && !gap(date) && (time === null ? nowMin >= (PART[part] ? PART[part][2] - 30 : due ? 1155 : 1200) : time <= nowMin)) date = plus(7);
    // 마감이라는 말만 있고 날짜를 못 읽었으면, 쓴 말을 제목에 그대로 남김
    x = due && !date && time === null;
    k = tidy(x && keep ? keep : s);
    // 「팀 회의가 있고」 → 팀 회의, 「회의하고」 → 회의, 「친구 만나고」 → 친구 만나기
    if (go) k = k.replace(/(^|\s)가야\s?하고$/, '$1가기').replace(/\s?(?:해야|돼야|되야)\s?하고$/, '').replace(/(?:\s*(?:이|가|은|는|도))?\s*있고$/, '').replace(/([가-힣])\s?하고$/, '$1').replace(/고$/, '기');
    if (!k) return null;
    if (time !== null && time >= 1440) { date = date || today; date = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1); time -= 1440; if (till) till -= 1440; if (due && !time) { date.setDate(date.getDate() - 1); time = null; } }
    // 걸리는 시간을 직접 적었으면 그대로
    m = (en ? /\b(\d{1,2}|an?|one|two|three)\s*(?:hours?|hrs?)\b(\s+and\s+a\s+half)?/i : /(\d{1,2}|한|두|세|네|다섯)\s*시간(\s*반)?(?!\s*전)/).exec(k); var n = (en ? /(\d{1,3})\s*(?:minutes?|mins?)\b/i : /(\d{1,3})\s*분(?!기|\s*전)/).exec(k), u = m && (/half\s+an?\s+hour/i.test(k) ? 0.5 : +m[1] || { an: 1, a: 1, one: 1, two: 2, three: 3, 한: 1, 두: 2, 세: 3, 네: 4, 다섯: 5 }[m[1].toLowerCase()]), own = m || n ? Math.max(5, (m ? u * 60 : 0) + (n ? +n[1] : 0) + (m && m[2] ? 30 : 0)) : 0, said = date && !due && !lo ? date : null;
    if (time !== null && !due) return { ev: 1, title: k, raw: when, said: said, day: date || (time > nowMin ? today : plus(1)), s: time, e: till || time + (own || 60) };
    if (time !== null && !date) date = time > nowMin ? today : plus(1);
    h = 30; c = 10; LONG.some(function (r) { if (r[0].test(k)) { h = r[1]; c = r[2]; return true; } });
    h = own || h; m = due ? null : PART[part];
    return { title: k, raw: when, said: said, day: date, by: time, open: x, est: h, own: !!own, like: m ? m[1] : c * 60, lo: date && !due ? lo || date : null, one: !!date && !due && !lo, a: m ? m[0] : 0, b: m ? m[2] : 1260 };
  }
  // 문장을 마디로. 마디마다 [처음, 끝] 자리를 함께(글자 칸에서 짚으려고). 1,200 같은 금액의 쉼표에서는 가르지 않음
  var CUT = en ? /,(?!\d{3}(?!\d))|[;\n]|[.!?]\s+|\s+and\s+/ig : /,(?!\d{3}(?!\d))|[，\n;]|[.!?。]\s+|\s그리고\s|\s및\s|[가-힣]고\s+(?!싶|있|나서|말고|계)/g;
  // and 는 앞에 때가 있거나 뒤가 하는 말로 시작할 때만(Tom and Anna, milk and eggs 는 한 마디)
  var DOES = /^(call|buy|send|email|text|pay|book|clean|finish|write|get|pick|meet|go|plan|pack|study|submit|read|reply|make|prepare|wash|take|schedule|review|update|fix|order|return|visit|work|start|do|check|cook|water|walk|renew|print|sign|practice)\b/i,
    TIME = rx('\\b(today|tonight|tomorrow|noon|midnight|weekend)\\b|\\b' + WD + '|\\d\\s*' + AM + '|\\bat\\s+\\d|\\d(?:st|nd|rd|th)\\b');
  var DAY = /오늘|내일|모레|주말|[월화수목금토일](?:요일|욜)|\d일/, KOT = /오늘|내일|모레|주말|[월화수목금토일](?:요일|욜)|(?:\d{1,2}|한|두|세|네|다섯|여섯|일곱|여덟|아홉|열|열한|열두)\s?시(?!간)|\d일/;
  function clauses(t) {
    var a = [], i = 0, m, z; CUT.lastIndex = 0;
    while ((m = CUT.exec(t))) {
      z = m.index + m[0].length;
      if (en && m[0] === ',' && /^\s*20\d\d\b/.test(t.slice(z)) && rx(MO + '\\s+\\d{1,2}(?:st|nd|rd|th)?$').test(t.slice(i, m.index))) continue;   // Jan 5, 2027
      if (/^[.!?。]/.test(m[0]) && !/\n/.test(m[0])) {
        var P = t.slice(i, m.index), N = t.slice(z);
        if (/^\s*\d+$/.test(P) || (en ? /\b(?:dr|mrs?|ms|st|vs|no|jr|sr|prof|etc|jan|feb|mar|apr|jun|jul|aug|sept?|oct|nov|dec|mon|tues?|wed|thu|thur|thurs|fri|sat|sun)$/i.test(P) || !/^[A-Z0-9]/.test(N) || (/\s\d{1,2}$/.test(P) && !/\b(?:at|by|to|till|until|before|after|from)\s+\d{1,2}$/i.test(P)) || (/[ap]\.?m$/i.test(P) && /^(?:on|this|next|today|tonight|tomorrow|mon|tue|wed|thu|fri|sat|sun|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i.test(N)) : /\d$/.test(P)) || !(a.length || read(P.trim()))) continue;
      }
      if (!en && /^[가-힣]고\s+$/.test(m[0])) {
        var A = t.slice(i, m.index), B = t.slice(z).split(/[,，\n;]/)[0];
        if (KOT.test(A) && KOT.test(B) && !/^(?:광|최|재|참|창|장|신|중|보|사|잔|원)/.test(m[0]) && (/시(?!간)/.test(A) || DAY.test(B))) { a.push([i, m.index + m[0].trim().length, true]); i = z; }
        continue;
      }
      if (en && /and/i.test(m[0]) && !DOES.test(t.slice(z)) && !(TIME.test(t.slice(i, m.index)) && /^[a-z]/.test(t.slice(z)))) continue;
      a.push([i, m.index]); i = z;
    }
    a.push([i, t.length]); return a;
  }
  function split(t) {
    var day = null, all = [];
    clauses(t).forEach(function (p) {
      var c = t.slice(p[0], p[1]).trim(), x = c && read(c, day, p[2]), last = all[all.length - 1];
      if (!x && c && last && !last.raw.length) { x = read(last.c + ' ' + c, day); if (x) { all.pop(); c = last.c + ' ' + c; } }
      if (x) { x.c = c; day = x.said || day; all.push(x); }
    });
    return all;
  }
  // 할 일마다 들어갈 빈 시간(10시~21시, 사이 15분). 일정이 있는 날부터, 어울리는 때에 가장 가까운 자리로
  function fit(ev, tk) {
    var days = [], open = [], n = 0, first;
    var add = function (d) { if (!days.some(function (x) { return +x === +d; })) days.push(d); };
    ev.forEach(function (e) { add(e.day); });
    if (!days.length && nowMin < 1200) add(today);
    if (!days.length || days.some(function (d) { return +d === +today; })) add(plus(1));
    days.sort(function (a, b) { return a - b; });
    first = days[0];
    // 마감이 일정보다 앞서거나, 마감 없는 할 일인데 일정이 한참 뒤면 가까운 날도 봄
    tk.forEach(function (t) { if (t.lo && t.lo - first && gap(t.lo) >= 0) { add(t.lo); if (!t.one && t.lo < t.day) add(new Date(t.lo.getFullYear(), t.lo.getMonth(), t.lo.getDate() + 1)); } });
    tk.forEach(function (t) { if (t.day ? t.day < first : gap(first) > 6) add(nowMin < 1200 ? today : plus(1)); });
    days.forEach(function (d) {
      var t = +d === +today ? Math.max(600, Math.ceil((nowMin + 15) / 30) * 30) : 600;
      ev.filter(function (e) { return +e.day === +d; }).sort(function (a, b) { return a.s - b.s; }).concat({ s: 1260, e: 1260 }).forEach(function (e) {
        var z = Math.min(e.s, 1260);
        if (z - t >= 15) open.push({ d: d, s: t, e: z });
        t = Math.max(t, e.e);
      });
    });
    tk.forEach(function (t) {
      (t.own ? [t.est] : [t.est, Math.min(t.est, 30)]).some(function (need) {
        var best = null;
        open.forEach(function (g) {
          if ((t.day && g.d > t.day) || (t.lo && g.d < t.lo)) return;
          var z = t.by !== null && +g.d === +t.day ? Math.min(g.e, t.by) : g.e, a = Math.max(g.s, t.a);   // 몇 시까지면 그 앞에서만
          z = Math.min(z, t.b);
          [Math.max(a, t.like), a].some(function (s) {
            var far = Math.round((g.d - days[0]) / 864e5) * 1440 + Math.abs(s - t.like);
            if (z - s < need) return false;
            if (!best || far < best.far) best = { g: g, s: s, z: z, far: far };
            return true;
          });
        });
        if (!best) return false;
        var g = best.g, e = best.s + Math.min(t.est, best.z - best.s);
        t.at = { day: g.d, s: best.s, e: e }; n++;
        open.push({ d: g.d, s: e + 15, e: g.e }); g.e = best.s - 15;
        return true;
      });
    });
    // 번호는 시간 차례로
    tk.filter(function (t) { return t.at; }).sort(function (a, b) { return a.at.day - b.at.day || a.at.s - b.at.s; }).forEach(function (t, k) { t.at.n = k + 1; });
    tk.sort(function (a, b) { return (a.at ? a.at.n : 99) - (b.at ? b.at.n : 99); });
  }

  var form = $('#pg-form'), input = $('#pg-in'), lit = $('.lit'), out = $('#pg-out'), err = $('#pg-err'), left = $('.left', form), said = $('#pg-say'), chips = $$('.exs button'), typing = 0, MAX = 200;
  // 대본이 붙은 뒤에만 눌림(그 전에는 쓴 글이 어디로도 가지 않게 잠가 둠)
  $$('.ask button').forEach(function (b) { b.disabled = false; });
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function put(n, kids) { kids.forEach(function (k) { if (k) n.appendChild(k); }); return n; }
  function hue(n, k) { k = (k - 1) % 3 + 1; n.style.setProperty('--c', 'var(--c' + k + ')'); return n; }
  // 알아들은 날짜와 시간을 글자 칸 안에서 바로 짚음. 글자색은 그대로 두고 뒤에 옅은 바탕만(앱의 빠른 추가와 같은 꼴)
  function spots(c, x) {
    var r = [], z = [], m;
    x.raw.forEach(function (w) { var i = c.indexOf(w); if (i >= 0) r.push([i, i + w.length]); });
    r.sort(function (a, b) { return a[0] - b[0]; });
    r.forEach(function (p) { var q = z[z.length - 1]; if (q && !c.slice(q[1], p[0]).trim()) q[1] = Math.max(q[1], p[1]); else z.push(p); });
    // 「까지」는 날짜와 한 덩이로
    if (!en && z.length && (m = /^\s*까지/.exec(c.slice(z[z.length - 1][1])))) z[z.length - 1][1] += m[0].length;
    return z;
  }
  function paint() {
    var t = input.value, at = 0;
    clock();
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
    var a = t.at, m = a ? hue(el('i', 'num', String(a.n)), a.n) : el('i', 'ring'), li = put(el('li'), [m, put(el('div'), [el('b', '', t.title), put(el('span'), [t.open ? null : el('span', 'nb', (t.one ? dayName(t.day) : t.day ? T.due(dayName(t.day) + (t.by !== null ? ' ' + (en ? hm(t.by) + half(t.by) : half(t.by) + hm(t.by)).replace(/ /g, '\u00a0') : '')) : T.nodue) + ','), document.createTextNode(' '), el('span', 'nb', T.min(t.est))])])]), f, b;
    m.setAttribute('aria-hidden', 'true');
    if (!a) { li.appendChild(el('span', 'at', T.noF)); return li; }
    f = dayName(a.day) + ' ' + span(a.s, a.e);
    b = el('button', '', T.apply); b.type = 'button'; b.setAttribute('aria-label', t.title + ', ' + f + ', ' + T.apply);
    b.addEventListener('click', function () {
      t.on = !t.on;
      m.classList.toggle('on', t.on); b.textContent = t.on ? T.undo : T.apply; b.setAttribute('aria-label', t.title + ', ' + f + ', ' + b.textContent);
      said.textContent = t.on ? T.put(f) : T.off;
    });
    return put(li, [el('span', 'at', dayName(a.day) + ' ' + span(a.s, a.e).replace(/ /g, '\u00a0').replace('–', '–\u2060')), b]);
  }
  function fill(ul, list, none) { ul.textContent = ''; put(ul, list.length ? list : [el('li', 'none', none)]); }
  // 결과가 화면 아래로 가려지면, 입력 칸이 머리 바로 밑에 오는 데까지 올려 결과를 보여 줌
  function reveal() {
    var y = Math.min(out.getBoundingClientRect().bottom - innerHeight + 12, form.getBoundingClientRect().top - 84);
    if (y >= 12) scrollBy({ top: y, behavior: still ? 'auto' : 'smooth' });
  }
  // 문장 하나를 나눠 결과 칸에 적음
  function show(text) {
    clock();
    var all = split(text), ev = all.filter(function (x) { return x.ev; }).sort(function (a, b) { return a.day - b.day || a.s - b.s; });
    var tk = all.filter(function (x) { return !x.ev; }).sort(function (a, b) { return (a.day || 9e15) - (b.day || 9e15); });
    fit(ev, tk);
    fill($('.ev ul', out), ev.map(function (e) { return put(el('li'), [el('i', 'stem'), put(el('div'), [el('b', '', e.title), el('span', '', dayName(e.day) + ' ' + span(e.s, e.e))])]); }), T.noE);
    fill($('.tk ul', out), tk.map(row), T.noT);
    out.hidden = false;
    said.textContent = T.sum(tk.length, ev.length) + ' ' + ev.map(function (e) { return e.title + ' ' + dayName(e.day) + ' ' + span(e.s, e.e); }).concat(tk.map(function (t) { return t.title + ' ' + (t.at ? dayName(t.at.day) + ' ' + span(t.at.s, t.at.e) : T.noF); })).join(', ');
    reveal();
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
  function send() { clearTimeout(typing); if (ready()) show(input.value); }
  // 보기를 누르면 글이 쳐지고, 다 쳐지면 보냄
  function type(t) {
    var i = still ? t.length - 1 : 0;
    clearTimeout(typing);
    (function f() { i++; input.value = t.slice(0, i); grow(); paint(); count(); typing = setTimeout(i < t.length ? f : send, i < t.length ? 20 : still ? 0 : 280); })();
  }
  chips.forEach(function (b) { b.addEventListener('click', function () { press(b); type(b.textContent); }); });
  input.addEventListener('input', function () { clearTimeout(typing); if (/\n/.test(input.value)) input.value = input.value.replace(/^[ \t]*[-•*][ \t]+/gm, '').trim().replace(/[\s,]*\n\s*/g, ', '); grow(); press(null); paint(); count(); });
  input.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || e.shiftKey || e.isComposing || e.keyCode === 229) return;
    e.preventDefault(); $('[type=submit]', form).click();
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    clearTimeout(typing);
    if (!ready()) return;
    // 화면 자판이 올라와 있으면 먼저 내리고, 다 내려간 뒤에 결과를 보여 줌
    if (matchMedia('(pointer: coarse)').matches && document.activeElement === input) { input.blur(); typing = setTimeout(send, 320); } else send();
  });
  // 대본이 없을 때 보이던 보기 결과는 접고, 칸은 비워서 내가 쓰는 자리로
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
