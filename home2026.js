/* Aria 홈 2026 — 테마 토글 · 문장 나누기 체험(브라우저 안에서만) · 미리보기 영상 · 가이드 거르기.
   스크롤 장면 · 마스코트 = home452.js 그대로(이 파일은 손대지 않음).
   입력한 글은 저장하거나 보내지 않는다(네트워크 요청 0 · localStorage = 테마 하나만).
   사용자 글은 textContent 로만 넣는다. */
(function(){
  'use strict';
  var d=document, root=d.documentElement, LANG=(root.lang||'ko').slice(0,2)==='en'?'en':'ko';
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── 테마 ── */
  var TK='aria-theme';
  function setTheme(v){
    if(v==='light'||v==='dark')root.setAttribute('data-theme',v);else root.removeAttribute('data-theme');
    try{if(v==='light'||v==='dark')localStorage.setItem(TK,v);else localStorage.removeItem(TK)}catch(e){}
    var bs=d.querySelectorAll('.theme button');
    for(var i=0;i<bs.length;i++)bs[i].setAttribute('aria-pressed',String(bs[i].getAttribute('data-v')===(v||'system')));
  }
  var tg=d.querySelector('.theme');
  if(tg){
    tg.hidden=false;
    var cur=root.getAttribute('data-theme')||'system';
    setTheme(cur==='system'?null:cur);
    tg.addEventListener('click',function(e){var b=e.target.closest('button[data-v]');if(!b)return;var v=b.getAttribute('data-v');setTheme(v==='system'?null:v)});
  }

  /* ── 문장 나누기 체험 ── */
  var T={
    ko:{days:['일','월','화','수','목','금','토'],today:'오늘',tomorrow:'내일',after:'모레',
        due:function(s){return s+' 마감'},nodue:'마감 없음',min:function(n){return '약 '+n+'분'},
        noneTask:'할 일로 볼 내용이 없어요.',noneEvent:'시간이 정해진 일정이 없어요.',noneFree:'남는 빈 시간이 없어요.',
        fit:function(t,n){return t+' · '+n+'분'}},
    en:{days:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],today:'Today',tomorrow:'Tomorrow',after:null,
        due:function(s){return 'Due '+s},nodue:'No due date',min:function(n){return '~'+n+' min'},
        noneTask:'Nothing that reads as a task.',noneEvent:'No events with a set time.',noneFree:'No free time left to fill.',
        fit:function(t,n){return t+' · '+n+' min'}}
  }[LANG];

  var now=new Date(), today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  function addDays(n){var x=new Date(today);x.setDate(x.getDate()+n);return x}
  function dayDiff(x){return Math.round((x-today)/864e5)}
  function dayLabel(x){
    var k=dayDiff(x);
    if(k===0)return T.today; if(k===1)return T.tomorrow; if(k===2&&T.after)return T.after;
    return LANG==='ko'?(x.getMonth()+1)+'월 '+x.getDate()+'일 ('+T.days[x.getDay()]+')'
                      :T.days[x.getDay()]+', '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][x.getMonth()]+' '+x.getDate();
  }
  function hm(m){
    var h=Math.floor(m/60),mm=m%60,p=h<12;
    var h12=h%12===0?12:h%12, s=h12+':'+(mm<10?'0':'')+mm;
    return LANG==='ko'?(p?'오전 ':'오후 ')+s:s+(p?' am':' pm');
  }
  function nextDow(dow,nextWeek){
    var k=(dow-today.getDay()+7)%7;
    if(nextWeek){var toMon=(8-today.getDay())%7||7;return addDays(toMon+((dow+6)%7))}
    return addDays(k);
  }
  function estimate(t){
    var r=LANG==='ko'
      ?[[/보고서|기획|자기소개서|자소서|발표 ?자료|제안서/,90],[/공부|과제|숙제|리포트/,60],[/짐|청소|정리|빨래/,45],[/장보기|마트|쇼핑/,40],[/전화|연락|답장|문자|메일/,15]]
      :[[/report|proposal|deck|resume|cover letter|slides/i,90],[/study|homework|assignment/i,60],[/pack|clean|laundry|tidy/i,45],[/grocer|shopping/i,40],[/call|email|text|reply/i,15]];
    for(var i=0;i<r.length;i++)if(r[i][0].test(t))return r[i][1];
    return 30;
  }
  function tidy(s){
    s=s.replace(/\s{2,}/g,' ').replace(/^[\s,.;·\-]+|[\s,.;·\-]+$/g,'');
    if(LANG==='ko')s=s.replace(/^(에는|에|은|는|엔)\s+/,'').replace(/\s+(에|에는)$/,'');
    else{s=s.replace(/^(on|at|by|due|for)\s+/i,'').replace(/\s+(on|at|by|due|for)$/i,'');s=s.charAt(0).toUpperCase()+s.slice(1)}
    return s;
  }
  function parseClause(c){
    var s=' '+c+' ', date=null, time=null, deadline=false, m;
    if(LANG==='ko'){
      if(/까지|마감/.test(s)){deadline=true;s=s.replace(/까지|마감/g,' ')}
      if((m=/(오늘|내일|모레|글피)/.exec(s))){date=addDays({'오늘':0,'내일':1,'모레':2,'글피':3}[m[1]]);s=s.replace(m[0],' ')}
      if((m=/(이번\s*주|다음\s*주)?\s*([월화수목금토일])(요일|욜)/.exec(s))){date=nextDow('일월화수목금토'.indexOf(m[2]),!!(m[1]&&/다음/.test(m[1])));s=s.replace(m[0],' ')}
      if((m=/(\d{1,2})\s*월\s*(\d{1,2})\s*일/.exec(s))){var y=today.getFullYear(),x=new Date(y,+m[1]-1,+m[2]);if(x<today)x=new Date(y+1,+m[1]-1,+m[2]);date=x;s=s.replace(m[0],' ')}
      if((m=/(오전|오후|아침|낮|저녁|밤)?\s*(\d{1,2})\s*시\s*(반|(\d{1,2})\s*분)?/.exec(s))){
        var h=+m[2],mi=m[3]==='반'?30:(m[4]?+m[4]:0);
        if(/오후|저녁|밤/.test(m[1]||'')&&h<12)h+=12; else if(!m[1]&&h>=1&&h<=7)h+=12; else if(/낮/.test(m[1]||'')&&h<=6)h+=12;
        if(h<24){time=h*60+mi;s=s.replace(m[0],' ')}
      }
      s=s.replace(/(아침|저녁|밤)/,' ');
    }else{
      if(/\b(by|due)\b/i.test(s)){deadline=true}
      if((m=/\b(day after tomorrow)\b/i.exec(s))){date=addDays(2);s=s.replace(m[0],' ')}
      else if((m=/\b(today|tonight|tomorrow)\b/i.exec(s))){date=addDays(/tomorrow/i.test(m[1])?1:0);if(/tonight/i.test(m[1]))s=s.replace(m[0],' tonight-pm ');else s=s.replace(m[0],' ')}
      if((m=/\b(this|next)?\s*(sun|mon|tue|wed|thu|fri|sat)[a-z]*\b/i.exec(s))){
        var dow=['sun','mon','tue','wed','thu','fri','sat'].indexOf(m[2].toLowerCase());
        var k=(dow-today.getDay()+7)%7; if(m[1]&&/next/i.test(m[1])&&k===0)k=7;
        date=addDays(k);s=s.replace(m[0],' ');
      }
      if((m=/\bnoon\b/i.exec(s))){time=720;s=s.replace(m[0],' ')}
      else if((m=/\b(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)/i.exec(s))||(m=/\bat\s+(\d{1,2})(?::(\d{2}))?\b/i.exec(s))){
        var h2=+m[1],mi2=m[2]?+m[2]:0,ap=(m[3]||'').toLowerCase();
        if(ap.charAt(0)==='p'&&h2<12)h2+=12; else if(ap.charAt(0)==='a'&&h2===12)h2=0;
        else if(!ap&&(/tonight-pm/.test(s)||(h2>=1&&h2<=7)))h2+=12;
        if(h2<24){time=h2*60+mi2;s=s.replace(m[0],' ')}
      }
      s=s.replace(/tonight-pm/,' ').replace(/\b(by|due|on|at|this|next)\b/gi,' ');
    }
    var title=tidy(s); if(!title)return null;
    if(time!==null&&!deadline){
      if(!date)date=(time>now.getHours()*60+now.getMinutes())?today:addDays(1);
      var len=/회의|면접|치과|병원|운동|수업|미팅|meeting|interview|dentist|doctor|workout|class|gym/i.test(title)?60:60;
      return {kind:'event',title:title,date:date,start:time,end:Math.min(time+len,24*60)};
    }
    return {kind:'task',title:title,date:date,est:estimate(title)};
  }
  function split(text){
    var parts=LANG==='ko'?text.split(/[,，\n;]|\s그리고\s|\s및\s/):text.split(/[,;\n]|\s+and\s+(?=[a-z])/i);
    var r=[];for(var i=0;i<parts.length;i++){var p=parts[i].trim();if(p){var o=parseClause(p);if(o)r.push(o)}}
    return r;
  }
  function freeSlots(items){
    var events=items.filter(function(x){return x.kind==='event'}),
        tasks=items.filter(function(x){return x.kind==='task'}).sort(function(a,b){return (a.date?a.date-0:9e15)-(b.date?b.date-0:9e15)});
    var days=[],seen={};
    events.forEach(function(e){var k=+e.date;if(!seen[k]){seen[k]=1;days.push(e.date)}});
    var nowMin=now.getHours()*60+now.getMinutes();
    if(!days.length)days.push(nowMin<20*60?today:addDays(1));
    days.sort(function(a,b){return a-b});
    var gaps=[];
    days.forEach(function(day){
      var start=9*60,end=21*60;
      if(dayDiff(day)===0)start=Math.max(start,Math.ceil((nowMin+15)/30)*30);
      var ev=events.filter(function(e){return +e.date===+day}).sort(function(a,b){return a.start-b.start});
      var t=start;
      ev.forEach(function(e){if(e.start-t>=30)gaps.push({day:day,s:t,e:Math.min(e.start,end)});t=Math.max(t,e.end)});
      if(end-t>=30)gaps.push({day:day,s:t,e:end});
    });
    var out=[];
    tasks.forEach(function(tk){
      for(var i=0;i<gaps.length&&out.length<3;i++){
        var g=gaps[i];if(g.e-g.s<Math.min(tk.est,30))continue;
        if(tk.date&&+g.day>+tk.date)continue;
        var use=Math.min(tk.est,g.e-g.s);
        out.push({day:g.day,s:g.s,e:g.s+use,title:tk.title,min:use});
        g.s+=use+15;return;
      }
    });
    return out;
  }
  function li(main,side,cls){
    var x=d.createElement('li');if(cls)x.className=cls;
    var b=d.createElement('b');b.textContent=main;x.appendChild(b);
    if(side){var s=d.createElement('span');s.textContent=side;x.appendChild(s)}
    return x;
  }
  function render(text){
    var out=d.getElementById('pg-out');if(!out)return;
    var items=split(text);
    var ul={task:out.querySelector('.task ul'),event:out.querySelector('.event ul'),free:out.querySelector('.free ul')};
    for(var k in ul)while(ul[k].firstChild)ul[k].removeChild(ul[k].firstChild);
    items.forEach(function(it){
      if(it.kind==='task')ul.task.appendChild(li(it.title,(it.date?T.due(dayLabel(it.date)):T.nodue)+' · '+T.min(it.est)));
      else ul.event.appendChild(li(it.title,dayLabel(it.date)+' '+hm(it.start)+'–'+hm(it.end).replace(/^(오전|오후) /,'')));
    });
    freeSlots(items).forEach(function(f){ul.free.appendChild(li(dayLabel(f.day)+' '+hm(f.s)+'–'+hm(f.e).replace(/^(오전|오후) /,''),T.fit(f.title,f.min)))});
    if(!ul.task.firstChild)ul.task.appendChild(li(T.noneTask,null,'none'));
    if(!ul.event.firstChild)ul.event.appendChild(li(T.noneEvent,null,'none'));
    if(!ul.free.firstChild)ul.free.appendChild(li(T.noneFree,null,'none'));
    out.classList.remove('fresh');void out.offsetWidth;out.classList.add('fresh');
  }
  var form=d.getElementById('pg-form'), input=d.getElementById('pg-in');
  if(form&&input){
    var chips=d.querySelectorAll('.chip');
    function press(b){for(var i=0;i<chips.length;i++)chips[i].setAttribute('aria-pressed',String(chips[i]===b))}
    for(var i=0;i<chips.length;i++)chips[i].addEventListener('click',function(){input.value=this.getAttribute('data-text');press(this);render(input.value)});
    form.addEventListener('submit',function(e){e.preventDefault();press(null);if(input.value.trim())render(input.value)});
    if(chips[0]){input.value=chips[0].getAttribute('data-text');press(chips[0]);render(input.value)}
  }

  /* ── 미리보기 영상: 보일 때만 재생 · 동작 줄이기 = 자동 재생 0(포스터 그대로) · 단추로 재생/일시정지 ── */
  var v=d.getElementById('aria-vid'), vb=d.querySelector('.vid-btn');
  if(v&&vb&&v.play){
    v.removeAttribute('controls');vb.hidden=false;
    var userPaused=false, vt=vb.querySelector('.vid-t');
    function sync(){var p=!v.paused&&!v.ended;vb.classList.toggle('playing',p);vt.textContent=vb.getAttribute(p?'data-pause':'data-play');vb.setAttribute('aria-pressed',String(p))}
    function play(){v.preload='auto';var r=v.play();if(r&&r.catch)r.catch(function(){sync()})}
    v.addEventListener('play',sync);v.addEventListener('pause',sync);
    vb.addEventListener('click',function(){if(v.paused){userPaused=false;play()}else{userPaused=true;v.pause()}});
    sync();
    if(!reduce&&'IntersectionObserver' in window){
      new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){if(!userPaused)play()}else if(!v.paused)v.pause()})},{threshold:.5}).observe(v);
    }
  }

  /* ── 가이드 거르기(?q=) ── */
  var gf=d.querySelector('.gfilter'), gi=gf&&gf.querySelector('input'), items=d.querySelectorAll('.glist li');
  if(gf&&gi&&items.length){
    gf.hidden=false;
    function filt(){
      var q=gi.value.trim().toLowerCase();
      for(var i=0;i<items.length;i++)items[i].hidden=!!q&&items[i].textContent.toLowerCase().indexOf(q)<0;
    }
    gi.addEventListener('input',filt);
    var m=/[?&]q=([^&#]*)/.exec(location.search);
    if(m){
      try{gi.value=decodeURIComponent(m[1].replace(/\+/g,' '))}catch(e){gi.value=m[1]}
      var det=d.querySelector('.all-guides');if(det)det.open=true;filt();
      var hub=d.getElementById('guides');if(hub)hub.scrollIntoView({behavior:reduce?'auto':'smooth'});
    }
  }
})();
