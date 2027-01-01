/* 한 문장 써 보기. 이 브라우저 안에서만 돌아감: 입력한 글은 저장하지도, 보내지도 않음. 사용자의 글은 textContent 로만 넣음. */
(function () {
'use strict';
var $=function(s,e){return(e||document).querySelector(s);},$$=function(s,e){return[].slice.call((e||document).querySelectorAll(s));};
var en=document.documentElement.lang==='en',today,nowMin;
function clock(){var n=new Date();today=new Date(n.getFullYear(),n.getMonth(),n.getDate());nowMin=n.getHours()*60+n.getMinutes();}
clock();
var DAYS=en?['Sun','Mon','Tue','Wed','Thu','Fri','Sat']:['일','월','화','수','목','금','토'],MON='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
var T=en?{
today:'Today',tomorrow:'Tomorrow',due:function(s){return'Due '+s.replace(/^T(?=o)/,'t');},min:function(n){return'about '+(n<60?'':Math.floor(n/60)+' hr')+(n>60&&n%60?' ':'')+(n%60?n%60+' min':'');},
noF:'No free time found',
none:'Write a sentence first.',long:'You can write up to 200 characters. Please shorten it a little.',
ev:'Event',tk:'Task',sg:'Suggested',noon:'Noon',mid:'Midnight',now:'Now',what:'Write what you want to do, too.',wait:'Your day fills in as you write.',more:'Add a task too, and it goes into your free time.',apply:'Apply',undo:'Undo',put:function(s){return'Added: '+s;},off:'Undone',
sum:function(t,e){return'Split into '+t+(t===1?' task':' tasks')+' and '+e+(e===1?' event.':' events.');}
}:{
today:'오늘',tomorrow:'내일',due:function(s){return s+' 마감';},min:function(n){return'약 '+(n<60?'':Math.floor(n/60)+'시간')+(n>60&&n%60?' ':'')+(n%60?n%60+'분':'');},
noF:'빈 시간을 찾지 못했어요',
none:'먼저 한 문장을 써 주세요.',long:'200자까지 쓸 수 있어요. 조금만 줄여 주세요.',
ev:'일정',tk:'할 일',sg:'제안',noon:'정오',mid:'자정',now:'지금',what:'무엇을 할지도 함께 써 주세요.',wait:'쓰는 대로 여기에 들어가요.',more:'할 일도 이어서 써 보세요. 빈 시간에 들어가요.',apply:'적용',undo:'되돌리기',put:function(s){return s+'에 넣었어요.';},off:'되돌렸어요.',
sum:function(t,e){return'할 일 '+t+'개와 일정 '+e+'개로 나눴어요.';}
};
var plus=function(n){var x=new Date(today);x.setDate(x.getDate()+n);return x;};
var gap=function(x){return Math.round((x-today)/864e5);};
function dayName(x){
var k=gap(x),d=DAYS[x.getDay()];
if(k===0)return T.today;
if(k===1)return T.tomorrow;
if(k>1&&k<7)return en?d:d+'요일';
return en?d+', '+MON[x.getMonth()]+' '+x.getDate():(x.getMonth()+1)+'월 '+x.getDate()+'일 ('+d+')';
}
function hm(m){var h=Math.floor(m/60)%24;return((h+11)%12+1)+':'+(m%60<10?'0':'')+m%60;}
function half(m){m=Math.floor(m/60)%24<12;return en?(m?' AM':' PM'):m?'오전 ':'오후 ';}
function span(a,b){
var x=half(a),y=half(b),z=b===1440,w=x!==y||b-a>720;
return en?hm(a)+(w||z?x:'')+'–'+(z?T.mid:hm(b)+y):x+hm(a)+'–'+(z?T.mid:(w?y:'')+hm(b));
}
function weekday(d,nextWeek){
if(nextWeek)return plus(((8-today.getDay())%7||7)+(d+6)%7);
return plus((d-today.getDay()+7)%7);
}
var LONG=en
?[[/report|proposal|deck|resume|cover letter|slides/i,90,10],[/study|homework|assignment/i,60,16],[/pack|clean|laundry|tidy/i,45,19],[/grocer|shopping/i,40,17],[/call|text/i,15,20],[/email|reply/i,15,10]]
:[[/보고서|기획|자기소개서|자소서|발표 ?자료|제안서/,90,10],[/공부|과제|숙제|리포트/,60,16],[/짐|청소|정리|빨래/,45,19],[/장보기|마트|쇼핑/,40,17],[/전화|문자/,15,20],[/연락|답장|메일/,15,10]];
function tidy(s){
s=s.replace(/\(\s*\)/g,' ').replace(/\s{2,}/g,' ').replace(/^[\s,.;:@·•\-]+|[\s,.;:@·•\-]+$/g,'');
if(!en)return s.replace(/\s(?:에는|에|엔)(?=\s)/g,'').replace(/^(에는|에|은|는|엔)\s+/,'').replace(/\s+(에|에는)$/,'');
s=s.replace(/^(on|at|by|due|for)\s+/i,'').replace(/\s+(on|at|by|due|for|from)$/i,'');
return s.charAt(0).toUpperCase()+s.slice(1);
}
var WD='(sun(?:day)?|mon(?:day)?|tue(?:s(?:day)?)?|wed(?:nesday)?|thu(?:rs?(?:day)?)?|fri(?:day)?|sat(?:urday)?)\\b(?![\'’]s\\b)',
MO='(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\b\\.?',
LEAD='((?:\\b(?:due|by|before|until|till|on|at|from|this|next|every|the)\\s+)*)',AM='(a\\.?m\\b\\.?|p\\.?m\\b\\.?)',HM='(\\d{1,2})(?::(\\d{2}))?',
AP='(오전|오후|아침|점심|낮|저녁|밤|새벽)',DP='(?:\\s+(morning|afternoon|evening|night)\\b)?',SFX='(?:\\s*(?:부터|쯤|마다|만|경|의)(?=\\s|$|까지|에))?',KH='(\\d{1,2})(?:\\s*시(?!간)\\s*(?:(반)|(\\d{1,2})\\s*분)?|:(\\d{2}))',KT='(?:'+AP+'\\s*)?'+KH,TO='\\s*(?:부터|에서|~|-|–|—)\\s*',EN='\\s*(?:-|–|—|~|to\\b|until\\b|till\\b)\\s*';
var rx=function(s){return new RegExp(s,'i');};
function hourEn(h,ap,eve){ap=(ap||'').charAt(0).toLowerCase();return ap==='a'?h%12:ap==='p'?h%12+12:h>0&&h<12&&(eve||h<8)?h+12:h;}
function hourKo(t,ap){
var h=+t;
if(!ap)return h>0&&h<8&&t.charAt(0)!=='0'?h+12:h;
if(/새벽|오전|아침/.test(ap))return h===12?0:h;
if(ap==='밤')return h===12?24:h<5?h+24:h<12?h+12:h;
if(ap==='저녁'&&h===12)return 24;
return h>11||(/낮|점심/.test(ap)&&h>9)?h:h+12;
}
function from(end,weekend){var x=new Date(end);x.setDate(x.getDate()-(weekend?1:6));return x<today?today:x;}
var PART={morning:[540,600,720],afternoon:[720,840,1080],evening:[1080,1140,1260],night:[1080,1200,1260],아침:[540,600,720],오전:[540,600,720],점심:[690,720,840],오후:[720,840,1080],저녁:[1080,1140,1260],밤:[1140,1200,1260]};
function noon(w){return/noon|정오/i.test(w)?720:1440;}
function sunday(next){return plus((7-today.getDay())%7+(next?7:0));}
function md(mo,d,yr){var y=yr||today.getFullYear(),x=new Date(y,mo,d);if(x<today){if(yr)return null;x=new Date(y+1,mo,d);}return x.getMonth()===mo&&x.getDate()===d?x:null;}
function dom(d){var i=0,x;for(;i<3;i++){x=new Date(today.getFullYear(),today.getMonth()+i,d);if(x>=today&&x.getDate()===d)return x;}return null;}
var only;
function read(c,prev,go){
var s=' '+c+' ',tod=false,han=[],date=null,time=null,till=null,due=false,eve=false,bare=false,when=[],m,h,k,x,keep;
var lo=null,part='',wk=false;
var raw=function(w){han.forEach(function(p){w=w.replace(p[0],p[1]);});return w.trim();};
var take=function(r,ok){
var g=new RegExp(r.source,'ig');
while((m=g.exec(s))){
if(!ok||ok(m)!==false){when.push(raw(m[0]));s=s.slice(0,m.index)+' '+s.slice(m.index+m[0].length);return m;}
if(!m[0])g.lastIndex++;
}
return null;
};
var lead=function(t){if(/\b(due|by|before|until|till)\b/i.test(t||''))due=true;};
if(en){
if(take(rx(LEAD+'(day after tomorrow|today|tonight|tomorrow)\\b(?![\'’]s\\b)'+DP))){lead(m[1]);x=m[2].toLowerCase();eve=x==='tonight';tod=x==='today';part=eve?'evening':(m[3]||'').toLowerCase();date=plus(x==='day after tomorrow'?2:x==='tomorrow'?1:0);}
else if(take(rx(LEAD+WD+DP),function(m){return!/^(the\s+)?$/i.test(m[1])||!/^(sun|sat|wed)$/.test(m[2]);})){
lead(m[1]);date=weekday(['sun','mon','tue','wed','thu','fri','sat'].indexOf(m[2].slice(0,3).toLowerCase()));
if(/next/i.test(m[1])&&date<=sunday())date=plus(gap(date)+7);
part=(m[3]||'').toLowerCase();wk=!/this|next/i.test(m[1]);
}else if(take(rx(LEAD+'(weekend|week)\\b'),function(m){return/this|next/i.test(m[1]);})){lead(m[1]);date=sunday(/next/i.test(m[1]));lo=from(date,/end/i.test(m[2]));}
x=function(a,b,y){return function(m){date=md('janfebmaraprmayjunjulaugsepoctnovdec'.indexOf(m[a].slice(0,3).toLowerCase())/3,+m[b],+m[y]);return!!date;};};
if(!date&&!take(rx(LEAD+MO+'\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?!:|\\s*'+AM+')(?:\\s?[-–]\\s?\\d{1,2}(?:st|nd|rd|th)?\\b(?!:|\\s*[ap]\\.?m))?(?:,?\\s*(20\\d\\d)\\b)?'),x(2,3,5))&&!take(rx(LEAD+'(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?'+MO+'(?:,?\\s*(20\\d\\d)\\b)?'),x(3,2,4)))
take(rx(LEAD+'(\\d{1,2})(?:st|nd|rd|th)\\b'),function(m){return(/\b(on|by|due|before|until|till)\b/i.test(m[1])||(!!m[1]&&/^\s*(?:$|at\b|from\b|\d)/.test(s.slice(m.index+m[0].length))))&&!!(date=dom(+m[2]));});
if(date&&m)lead(m[1]);
if(!date&&take(rx(LEAD+'(\\d{1,2})/(\\d{1,2})(?![\\d/])'),function(m){return(/\b(on|by|due|before|until|till)\b/i.test(m[1])||/^\s*(?:at\b|from\b|\d{1,2}\s*(?::|[ap]\.?m))/i.test(s.slice(m.index+m[0].length)))&&!!(date=md(m[2]-1,+m[3]));}))lead(m[1]);
if(!part&&take(/\b(in\s+the|this)\s+(morning|afternoon|evening)\b/)){part=m[2].toLowerCase();if(!date&&/this/i.test(m[1]))date=today;}
if(take(rx('(?:\\b(?:at|from)\\s+)?\\b'+HM+'\\s*'+AM+'?'+EN+HM+'\\s*'+AM))||take(rx('\\bfrom\\s+'+HM+'\\s*'+AM+'?'+EN+HM+'\\b()'))||(date&&take(rx('\\b'+HM+'()\\s*(?:-|–|—|~)\\s*'+HM+'\\b()'),function(m){var b=c.slice(0,c.indexOf(m[0].trim())).trim();return+m[1]<13&&+m[4]<13&&when.some(function(w){return b.slice(-w.length)===w;});}))){
till=hourEn(+m[4],m[6],eve)*60+(+m[5]||0);time=hourEn(+m[1],m[3]||m[6],eve)*60+(+m[2]||0);
if(!m[3]&&m[6]&&time>=till)time=(time+720)%1440;
while(till<=time)till+=720;
}else if(take(rx('(?:\\b(?:at|from)\\s+)?\\b(?:(noon|midnight)|'+HM+'\\s*'+AM+'?)'+EN+'(?:(noon|midnight)|'+HM+'\\s*'+AM+'?)(?!\\w|:)'),function(m){
var a=s.slice(0,m.index),z=s.slice(m.index+m[0].length);
if(/\b(?:due|by|before|until|till)\s*$/i.test(a)||(m[1]&&!m[5]&&!m[7]&&!m[8]&&(+m[6]>12||/^\s*(?:mins?|minutes?|hours?|hrs?)\b/i.test(z)||(/\s[-–—]\s/.test(m[0])&&/\w/.test(a)&&/^\s*[a-z]/i.test(z)))))return false;
return!!(m[1]||(m[5]&&(m[4]||/^(at|from)/i.test(m[0]))));
})){
time=m[1]?noon(m[1]):hourEn(+m[2],m[4]||(/noon/i.test(m[5])?'a':'p'))*60+(+m[3]||0);till=m[5]?noon(m[5]):hourEn(+m[6],m[8])*60+(+m[7]||0);
while(till<=time)till+=m[5]?1440:720;
}else if(take(rx(LEAD+'(noon|midnight)\\b'))){lead(m[1]);time=noon(m[2]);}
else if(take(rx(LEAD+'\\b'+HM+'\\s*'+AM))||take(rx(LEAD+HM+'\\b(?!\\s*(?:%|:|/))'),function(m){return/\b(at|by|before|until|till|from)\s+$/i.test(m[1])||!!m[3];})){
h=hourEn(+m[2],m[4]||(part==='morning'?'a':part&&'p'),eve);
if(h<25){lead(m[1]);time=h*60+(+m[3]||0);bare=!m[4]&&!part;}
}
if(/\bdue\b/i.test(s)){due=true;keep=s;s=s.replace(/\bdue\b/i,' ');}
if(due)s=s.replace(/\s(?:is|are)\s+(?=\s*$)/i,' ');
}else{
s=s.replace(/(^|\s|오전|오후|아침|점심|낮|저녁|밤|새벽)(한|두|세|네|다섯|여섯|일곱|여덟|아홉|열한|열두|열)(\s?)시(?!간|적)/g,function(w,p,k,b){k=['한','두','세','네','다섯','여섯','일곱','여덟','아홉','열','열한','열두'].indexOf(k)+1+'시';han.push([k,w.slice(p.length)]);return p+k;});
s=s.replace(/(시|시\s*반|시\s*\d{1,2}\s*분|요일|욜|내일|모레)\s*(?:이전|전)\s*(?:까지|에)(?=\s|$)/g,'$1까지').replace(/(\s)(아침|점심|저녁|밤|오전|오후)\s*까지/,function(w,a,p){p={아침:'정오',오전:'정오',점심:'14시',오후:'18시'}[p]||'';if(p)han.push([p,w.trim().replace(/\s*까지$/,'')]);return a+p+'까지';});
if(take(rx(KT+'?'+TO+KT+'(?:\\s*까지)?'))){
time=hourKo(m[2],m[1]||(m[6]&&!/낮|점심/.test(m[6])&&+m[2]<+m[7]?m[6]:''))*60+(m[3]?30:+(m[4]||m[5])||0);
till=(m[6]?hourKo(m[7],m[6]):+m[7])*60+(m[8]?30:+(m[9]||m[10])||0);
while(till<=time)till+=720;
}
else if(take(rx('(?:(정오|자정)|'+KT+')'+TO+'(?:(정오|자정)|'+KT+')(?:\\s*까지)?'),function(m){return!!(m[1]||m[7]);})){
time=m[1]?noon(m[1]):hourKo(m[3],m[2]||(m[7]==='정오'?'오전':'오후'))*60+(m[4]?30:+(m[5]||m[6])||0);
till=m[7]?noon(m[7]):(m[8]?hourKo(m[9],m[8]):+m[9])*60+(m[10]?30:+(m[11]||m[12])||0);
while(till<=time)till+=m[7]?1440:720;
}
if(/까지|마감/.test(s)){due=true;keep=' '+c+' ';s=s.replace(/까지만(?=\s|$)|까지|마감/g,' ');}
if(take(rx('(오늘|내일모레|내일|모레|글피)'+SFX))){date=plus({오늘:0,내일:1,내일모레:2,모레:2,글피:3}[m[1]]);tod=m[1]==='오늘';}
else if(take(/^\s*낼(?:부터)?(?=\s|$)/))date=plus(1);
if(take(rx('(이번\\s*주|다음\\s*주|담\\s*주)?\\s*([월화수목금토일])(?:요일날?|욜날?)'+SFX))){date=weekday('일월화수목금토'.indexOf(m[2]),/다음|담/.test(m[1]||''));wk=!m[1];}
else if(take(/(이번|다음|담)?\s*주말|(이번|다음|담)\s*주(?=\s|에|$)/)){date=sunday(/다음|담/.test(m[0]));lo=from(date,/말/.test(m[0]));}
var near=function(m){return due||/(?:부터|쯤|만|경)$/.test(m[0])||rx('^(?:에(?=\\s|$)|\\s*'+AP+'|\\s*\\d{1,2}(?:\\s*시(?!간)|:\\d\\d))').test(s.slice(m.index+m[0].length));};
if(!take(rx('(?:(20\\d\\d)\\s*년\\s*)?(\\d{1,2})\\s*월\\s*(\\d{1,2})\\s*일'+SFX),function(m){x=md(m[2]-1,+m[3],+m[1]);if(x)date=x;return!!x;})&&!take(rx('(?:^|\\s)(\\d{1,2})/(\\d{1,2})(?![\\d/])'+SFX),function(m){x=near(m)?md(m[1]-1,+m[2]):null;if(x)date=x;return!!x;}))
take(rx('(?:^|\\s)(?:(20\\d\\d)\\.\\s?)?(\\d{1,2})\\.\\s?(\\d{1,2})(\\.(?!\\d)|(?![\\d.]))(?:\\s*\\([월화수목금토일]\\))?'+SFX),function(m){x=m[4]||near(m)?md(m[2]-1,+m[3],+m[1]):null;if(x)date=x;return!!x;})||take(rx('(?:(이번|다음)\\s*달\\s*)?(\\d{1,2})\\s*일(?=에|\\s|$|부터|쯤|만|경|의)'+SFX),function(m){x=/월\s*$/.test(s.slice(0,m.index))?null:m[1]?md((today.getMonth()+(m[1]==='다음'))%12,+m[2]):near(m)?dom(+m[2]):null;if(x)date=x;return!!x;});
if(time!==null){}
else if(take(rx('(정오|자정)'+SFX)))time=noon(m[1]);
else if(take(rx(KT+SFX),function(m){return+m[2]<25;})){time=hourKo(m[2],m[1])*60+(m[3]?30:+(m[4]||m[5])||0);bare=!m[1];if(bare&&time<720&&/(?:^|\s)(저녁|밤)(?=\s|에|$)/.test(s))time+=720;}
if(time===null&&(m=/(?:^|\s)(아침|점심|저녁|밤|오전|오후)(에)?(?=\s|$)/.exec(s))){part=m[1];if(m[2]){when.push(raw(m[0]));s=s.slice(0,m.index)+' '+s.slice(m.index+m[0].length);}}
}
if(bare&&time>=300+720&&time<480+720&&(en?/\b(breakfast|wake|sunrise|jog(?:ging)?)\b/i:/아침|기상|일어나|출근|등교|조깅/).test(s)){time-=720;bare=false;}
if(en&&bare&&time<660&&/^\s*(?:\w+\s+)?(?:dinner|supper|party|night)\b\s*(?:(?:with|for)\b.*)?$/i.test(s)){time+=720;bare=false;}
if(en&&due&&date&&time===null)time=part==='morning'?720:part==='afternoon'?1080:null;
if(!date&&prev&&(time!==null||part)){date=prev;lo=null;tod=!gap(date);}
if(bare&&tod&&!gap(date)&&time<720&&time<=nowMin)time+=720;
if(wk&&date&&!gap(date)&&(time===null?nowMin>=(PART[part]?PART[part][2]-30:due?1155:1200):time<=nowMin))date=plus(7);
x=due&&!date&&time===null;
k=tidy(x&&keep?keep:s);
if(go)k=k.replace(/(^|\s)가야\s?하고$/,'$1가기').replace(/\s?(?:해야|돼야|되야)\s?하고$/,'').replace(/(?:\s*(?:이|가|은|는|도))?\s*있고$/,'').replace(/([가-힣])\s?하고$/,'$1').replace(/고$/,'기');
only=date&&!due&&!lo?date:null;
if(!k||(!en&&when.length&&time===null&&/^(오전|오후|낮|밤|새벽)?\s*\d{0,2}$/.test(k)))return null;
if(time!==null&&time>=1440){date=date||today;date=new Date(date.getFullYear(),date.getMonth(),date.getDate()+1);time-=1440;if(till)till-=1440;if(due&&!time){date.setDate(date.getDate()-1);time=null;}}
m=(en?/\b(\d{1,2}|an?|one|two|three)\s*(?:hours?|hrs?)\b(\s+and\s+a\s+half)?/i:/(\d{1,2}|한|두|세|네|다섯)\s*시간(\s*반)?(?!\s*전)/).exec(k);var n=(en?/(\d{1,3})\s*(?:minutes?|mins?)\b/i:/(\d{1,3})\s*분(?!기|\s*전)/).exec(k),u=m&&(/half\s+an?\s+hour/i.test(k)?0.5:+m[1]||{an:1,a:1,one:1,two:2,three:3,한:1,두:2,세:3,네:4,다섯:5}[m[1].toLowerCase()]),own=m||n?Math.max(5,(m?u*60:0)+(n?+n[1]:0)+(m&&m[2]?30:0)):0,said=date&&!due&&!lo?date:null;
if(time!==null&&!due)return{ev:1,title:k,raw:when,said:said,day:date||(time>nowMin?today:plus(1)),s:time,e:till||time+(own||60)};
if(time!==null&&!date)date=time>nowMin?today:plus(1);
h=30;c=10;LONG.some(function(r){if(r[0].test(k)){h=r[1];c=r[2];return true;}});
h=own||h;m=due?null:PART[part];
return{title:k,raw:when,said:said,day:date,by:time,open:x,est:h,own:!!own,like:m?m[1]:c*60,lo:date&&!due?lo||date:null,one:!!date&&!due&&!lo,a:m?m[0]:0,b:m?m[2]:1260};
}
var CUT=en?/,(?!\d{3}(?!\d))|[;\n]|[.!?]\s+|\s+and\s+/ig:/,(?!\d{3}(?!\d))|[，\n;]|[.!?。]\s+|\s그리고\s|\s및\s|[가-힣]고\s+(?!싶|있|나서|말고|계)/g;
var DOES=/^(call|buy|send|email|text|pay|book|clean|finish|write|get|pick|meet|go|plan|pack|study|submit|read|reply|make|prepare|wash|take|schedule|review|update|fix|order|return|visit|work|start|do|check|cook|water|walk|renew|print|sign|practice)\b/i,
TIME=rx('\\b(today|tonight|tomorrow|noon|midnight|weekend)\\b|\\b'+WD+'|\\d\\s*'+AM+'|\\bat\\s+\\d|\\d(?:st|nd|rd|th)\\b');
var DAY=/오늘|내일|모레|주말|[월화수목금토일](?:요일|욜)|\d일/,KOT=/오늘|내일|모레|주말|[월화수목금토일](?:요일|욜)|(?:\d{1,2}|한|두|세|네|다섯|여섯|일곱|여덟|아홉|열|열한|열두)\s?시(?!간)|\d일/;
function clauses(t){
var a=[],i=0,m,z;CUT.lastIndex=0;
while((m=CUT.exec(t))){
z=m.index+m[0].length;
if(en&&m[0]===','&&/^\s*20\d\d\b/.test(t.slice(z))&&rx(MO+'\\s+\\d{1,2}(?:st|nd|rd|th)?$').test(t.slice(i,m.index)))continue;
if(/^[.!?。]/.test(m[0])&&!/\n/.test(m[0])){
var P=t.slice(i,m.index),N=t.slice(z);
if(/^\s*\d+$/.test(P)||(en?/\b(?:dr|mrs?|ms|st|vs|no|jr|sr|prof|etc|jan|feb|mar|apr|jun|jul|aug|sept?|oct|nov|dec|mon|tues?|wed|thu|thur|thurs|fri|sat|sun)$/i.test(P)||!/^[A-Z0-9]/.test(N)||(/\s\d{1,2}$/.test(P)&&!/\b(?:at|by|to|till|until|before|after|from)\s+\d{1,2}$/i.test(P))||(/[ap]\.?m$/i.test(P)&&/^(?:on|this|next|today|tonight|tomorrow|mon|tue|wed|thu|fri|sat|sun|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i.test(N)):/\d$/.test(P))||!(a.length||read(P.trim())))continue;
}
if(!en&&/^[가-힣]고\s+$/.test(m[0])){
var A=t.slice(i,m.index),B=t.slice(z).split(/[,，\n;]/)[0];
if(KOT.test(A)&&KOT.test(B)&&!/^(?:광|최|재|참|창|장|신|중|보|사|잔|원)/.test(m[0])&&(/시(?!간)/.test(A)||DAY.test(B))){a.push([i,m.index+m[0].trim().length,true]);i=z;}
continue;
}
if(en&&/and/i.test(m[0])&&!DOES.test(t.slice(z))&&!(TIME.test(t.slice(i,m.index))&&/^[a-z]/.test(t.slice(z))))continue;
a.push([i,m.index]);i=z;
}
a.push([i,t.length]);return a;
}
function split(t){
var day=null,all=[];
clauses(t).forEach(function(p){
var c=t.slice(p[0],p[1]).trim(),x=c&&read(c,day,p[2]),last=all[all.length-1];
var r=[p[0],p[1]];
if(!x&&c&&last&&!last.raw.length){x=read(last.c+' '+c,day);if(x){all.pop();c=last.c+' '+c;r[0]=last.r[0];}}
if(x){x.c=c;x.r=r;day=x.said||day;all.push(x);}else if(c)day=only||day;
});
return all;
}
function fit(ev,tk){
var days=[],open=[],first;
var add=function(d){if(!days.some(function(x){return+x===+d;}))days.push(d);};
ev.forEach(function(e){add(e.day);});
if(!days.length&&nowMin<1200)add(today);
if(!days.length||days.some(function(d){return+d===+today;}))add(plus(1));
days.sort(function(a,b){return a-b;});
first=days[0];
tk.forEach(function(t){if(t.lo&&t.lo-first&&gap(t.lo)>=0){add(t.lo);if(!t.one&&t.lo<t.day)add(new Date(t.lo.getFullYear(),t.lo.getMonth(),t.lo.getDate()+1));}});
tk.forEach(function(t){if(t.day?t.day<first:gap(first)>6)add(nowMin<1200?today:plus(1));});
days.forEach(function(d){
var t=+d===+today?Math.max(600,Math.ceil((nowMin+15)/30)*30):600;
ev.filter(function(e){return+e.day===+d;}).sort(function(a,b){return a.s-b.s;}).concat({s:1260,e:1260}).forEach(function(e){
var z=Math.min(e.s,1260);
if(z-t>=15)open.push({d:d,s:t,e:z});
t=Math.max(t,e.e);
});
});
function place(t,need){
var best=null;
open.forEach(function(g){
if((t.day&&g.d>t.day)||(t.lo&&g.d<t.lo))return;
var z=t.by!==null&&+g.d===+t.day?Math.min(g.e,t.by):g.e,a=Math.max(g.s,t.a);
z=Math.min(z,t.b);
[Math.max(a,t.like),a].some(function(s){
var far=Math.round((g.d-days[0])/864e5)*1440+Math.abs(s-t.like);
if(z-s<need)return false;
if(!best||far<best.far)best={g:g,s:s,z:z,far:far};
return true;
});
});
if(!best)return false;
var g=best.g,e=best.s+Math.min(t.est,best.z-best.s);
t.at={day:g.d,s:best.s,e:e};
open.push({d:g.d,s:e+15,e:g.e});g.e=best.s-15;
return true;
}
function late(t){
for(var n=gap(t.day),i=n,d,a,z,k,b,s,e;i>=Math.max(0,gap(t.lo||today),n-1);i--){
d=plus(i);a=i?420:Math.ceil((nowMin+15)/30)*30;z=i===n&&t.by!==null?Math.min(1440,t.by):1440;
b=ev.concat(tk.filter(function(x){return x.at;}).map(function(x){return{day:x.at.day,s:x.at.s-15,e:x.at.e+15};})).filter(function(x){return+x.day===+d;}).sort(function(p,q){return p.s-q.s;}).concat({s:z,e:z});
for(k=0;k<b.length;k++){
e=Math.min(b[k].s,z);s=z<1440?Math.floor((e-t.est)/15)*15:a;
if(s>=a&&e-s>=t.est){
t.at={day:d,s:s,e:s+t.est};
open.forEach(function(g){if(+g.d===+d&&g.s<s+t.est+15&&g.e>s-15){open.push({d:g.d,s:s+t.est+15,e:g.e});g.e=s-15;}});
return true;
}
a=Math.max(a,b[k].e);
}
}
return false;
}
tk.forEach(function(t){if(!place(t,t.est)&&!(t.day&&!t.a&&late(t))&&!t.own&&t.est>30)t.tight=place(t,30);});
tk.filter(function(t){return t.at;}).sort(function(a,b){return a.at.day-b.at.day||a.at.s-b.at.s;}).forEach(function(t,k){t.at.n=k+1;});
tk.sort(function(a,b){return(a.at?a.at.n:99)-(b.at?b.at.n:99);});
}
var form = $('#pg-form'),sec=$('#try'),input=$('#pg-in'),field=$('.field',form),lit=$('.lit',form),out=$('#pg-out'),err=$('#pg-err'),left=$('.left',form),said=$('#pg-say'),pen=$('.pen',form),wipe=$('.wipe',form),exs=$$('.exs [data-s]',form),MAX=200;
var still=matchMedia('(prefers-reduced-motion: reduce)'),wide=matchMedia('(min-width:56.25em)'),SPRING='cubic-bezier(.2,.9,.24,1)',HR=26;
// demo = 손대기 전, last = 지금 앉아 있는 것, seen = 표식이 섰던 자리, kept = 적용해 둔 할 일의 시간
var demo=true,full='',typed=0,plan=[],timer=0,sayT=0,last=[],seen={},kept={},rows=[],quiet=false,moved=0;
function el(tag,cls,text){var n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;}
function put(n,kids){kids.forEach(function(k){if(k)n.append(k);});return n;}
function hue(n,x){n.style.setProperty('--k',x.k);return n;}
function wait(f,ms,v){clearTimeout(timer);timer=setTimeout(f,ms,v);}
function hard(t){return innerWidth<360?t:t.replace(/([^,]) /g,'$1\u00a0');}
function soft(t){return t.replace(/\u00a0/g,' ');}
function fresh(t){var d=new Date().getDay();return d===5?t.replace('금요일','월요일').replace('Friday','Monday'):d===6?t.replace('토요일','화요일').replace('Saturday','Tuesday'):t;}
function dateOf(x){var d=DAYS[x.getDay()];return en?d+', '+MON[x.getMonth()]+' '+x.getDate():(x.getMonth()+1)+'월 '+x.getDate()+'일 '+d+'요일';}
function hour(h){h%=24;return h===12?[T.noon]:!h?[T.mid]:en?[h%12+half(h*60)]:[el('b','',half(h*60)),h%12+'시'];}
function when(x){return dayName(x.p.day)+' '+span(x.p.s,x.p.e);}
function about(x){
var d=!x.ev&&!x.open&&!x.one&&x.day&&T.due(dayName(x.day)+(x.by!==null?' '+(en?hm(x.by)+half(x.by):half(x.by)+hm(x.by)):''));
x.ab.textContent='';
[x.ev?T.ev:x.on?T.tk:T.sg,x.ev?T.min(x.e-x.s).replace(/^(약|about) /,''):!x.tight&&T.min(x.est),d].filter(Boolean).forEach(function(w){x.ab.append(el('span','nb',w));});
}
function spots(c,x){
var r=[],z=[],m;
x.raw.forEach(function(w){var i=-1;do i=c.indexOf(w,i+1);while(i>=0&&/시$/.test(w)&&c.charAt(i+w.length)==='간');if(i>=0)r.push([i,i+w.length]);});
r.sort(function(a,b){return a[0]-b[0];});
r.forEach(function(p){var q=z[z.length-1];if(q&&!c.slice(q[1],p[0]).trim())q[1]=Math.max(q[1],p[1]);else z.push(p);});
if(!en&&z.length&&(m=/^\s*까지/.exec(c.slice(z[z.length-1][1]))))z[z.length-1][1]+=m[0].length;
return z;
}
function lines(n){
var r=document.createRange(),w=document.createTreeWalker(n,4),L=[],t,m,re;
function add(b){var q=L[L.length-1],y=(b.top+b.bottom)/2;if(q&&Math.abs(q.y-y)<b.height/2){q.l=Math.min(q.l,b.left);q.r=Math.max(q.r,b.right);}else L.push({l:b.left,r:b.right,y:y});}
while((t=w.nextNode()))for(re=/\S+/g;(m=re.exec(t.data));){r.setStart(t,m.index);r.setEnd(t,m.index+m[0].length);[].forEach.call(r.getClientRects(),add);}
return L;
}
// 글 뒤에 겹친 줄: 하루에 앉은 마디가 그 표식과 같은 꼴을 입음
function paint(){
var t=demo?full:input.value,end=demo?typed:t.length,at=0,car=el('i','car'),p=null,o,em;
function add(n,a,b){
if(a<end)put(n,[t.slice(a,Math.min(b,end))]);
if(!car.parentNode&&b>=end)n.append(car);
if(b>end)n.append(el('s','',t.slice(Math.max(a,end),b)));
}
sec.classList.toggle('num',/\d,\d/.test(t));
lit.textContent='';
(demo?plan:last).forEach(function(x,i){
var q=demo?last[i]:x,a=soft(t).indexOf(x.c,at),k=a,s=el('span','nw');
if(q)q.sp=null;
if(a<0)return;
add(lit,at,a);lit.append(s);at=a+x.c.length;
if(q){q.sp=s;q.fin=at===t.length;spots(x.c,x).forEach(function(r){var u=el('u');add(s,k,a+r[0]);s.append(u);add(u,a+r[0],k=a+r[1]);});}
add(s,k,at);
});
add(lit,at,t.length);put(lit,['\u200b']);
o=lit.getBoundingClientRect();em=parseFloat(getComputedStyle(lit).fontSize);
last.forEach(function(x){
x.cs=[];x.nm=null;
if(!x.sp||!x.p)return;
var read=[].concat.apply([],$$('u',x.sp).map(lines));
lines(x.sp).forEach(function(q,i,L){
var c=hue(el('i','blk '+x.w+(x.on?' on':'')+(i?' b':'')+(i<L.length-1?' a':'')),x),l=(x.ev&&!i?.46:.34)*em,r=(x.fin?.44:.28)*em,g;
if(p&&Math.abs(p.y-q.y)<em&&(g=q.l-p.r-.16*em)<p.pad+l){g=Math.max(0,g);p.n.style.width=p.r-p.l+p.in+g*.42+'px';l=g*.58;}
if(x.ev&&!i&&l<.34*em)c.classList.add('thin');
c.style.left=q.l-l-o.left+'px';c.style.top=q.y-o.top+'px';c.style.width=q.r-q.l+l+r+'px';
read.forEach(function(d){
var a=d.l-q.l<em*.3,z=q.r-d.r<em*.3,n=el('i','seg'+(a?' l':'')+(z?' r':''));
if(Math.abs(d.y-q.y)>em/2)return;
n.style.left=a?0:d.l-q.l+l-em*.13+'px';if(z)n.style.right=0;else n.style.width=d.r-d.l+em*.13+(a?l:em*.13)+'px';
c.append(n);
});
if(!i){x.nm=el('small');x.nm.style.left=l+'px';c.append(x.nm);}
lit.append(c);x.cs.push(c);p={l:q.l,r:q.r,y:q.y,in:l,pad:r,n:c};
});
});
tags();
}
function tags(){
var L=last.filter(function(x){return x.nm;});
L.forEach(function(x){x.nm.textContent=x.ev?T.ev:T.tk+(x.on?'':' '+x.at.n);});
L.forEach(function(x,i){
var a=x.nm.getBoundingClientRect(),b=L[i+1]&&L[i+1].nm.getBoundingClientRect();
if(b&&!x.ev&&Math.abs(a.top-b.top)<4&&a.right>b.left-6)x.nm.textContent=x.on?'':x.at.n;
});
}
function label(x){x.bt.textContent=x.on?T.undo:T.apply;x.bt.setAttribute('aria-label',x.title+', '+when(x)+', '+x.bt.textContent);}
function apply(x){
if(demo)adopt();
x.on=!x.on;
if(x.on){for(var q in kept)if(+kept[q].day===+x.at.day&&kept[q].s<x.at.e&&kept[q].e>x.at.s)delete kept[q];kept[x.q]=x.at;}else delete kept[x.q];
x.cs.concat(x.m,x.bt).forEach(function(m){m.classList.toggle('on',x.on);});
label(x);about(x);tags();
if(!still.matches)x.cs.concat(x.m).forEach(function(m){m.animate([{transform:'scale(.88)'},{transform:'none'}],{duration:460,easing:'cubic-bezier(.2,1.6,.4,1)'});});
clearTimeout(sayT);said.textContent=x.on?T.put(when(x)):T.off;
levels();
}
// 글 하나를 나눠 하루에 앉힘
function show(t){
t=soft(t);clock();
var all=split(t),ev,tk,days=[],lo=540,hi=1260,was=seen,n=0,f=last.filter(function(x){return x.bt&&x.bt===document.activeElement;})[0];
function byTime(a,b){return a.p.day-b.p.day||a.p.s-b.p.s;}
ev=all.filter(function(x){return x.ev;});ev.forEach(function(x){x.p=x;});ev.sort(byTime);
tk=all.filter(function(x){return!x.ev;});
tk.forEach(function(x,i){
var k=kept[x.q=x.title+'/'+tk.slice(0,i).filter(function(y){return y.title===x.title;}).length];
x.on=!!k&&!(x.day&&k.day>x.day||x.lo&&k.day<x.lo||x.by&&+k.day===+x.day&&k.e>x.by||x.a&&(k.s<x.a||k.e>x.b)||ev.some(function(e){return+e.day===+k.day&&e.s<k.e&&e.e>k.s;}));
if(x.on)x.at=k;else delete kept[x.q];
});
fit(ev.concat(tk.filter(function(x){return x.on;}).map(function(x){return{day:x.at.day,s:x.at.s-15,e:x.at.e+15};})),tk.filter(function(x){return!x.on;}).sort(function(a,b){return(a.day||9e15)-(b.day||9e15);}));
tk.filter(function(x){return(x.p=x.at);}).sort(byTime).forEach(function(x,k){x.at.n=k+1;});
last=all;seen={};rows=[];out.textContent='';
if(!all.length){clearTimeout(sayT);said.textContent='';}
all.forEach(function(x,i){
var p=x.p;
x.c=t.slice(x.r[0],x.r[1]).trim();x.i=i;x.w=x.ev?'e':'s';x.k=x.ev?'var(--ev'+(ev.indexOf(x)%2+1)+')':'var(--c'+((p?p.n-1:0)%3+1)+')';
if(!p)return;
if(!days.some(function(d){return+d===+p.day;}))days.push(p.day);
lo=Math.min(lo,Math.floor(p.s/60)*60);hi=Math.max(hi,Math.ceil(Math.max(p.e,Math.min(p.s+60,1440))/60)*60);
});
if(!days.length)days.push(plus(1));
days.sort(function(a,b){return a-b;}).forEach(function(d){
var L=all.filter(function(x){return x.p&&+x.p.day===+d;}).sort(byTime),cut=!wide.matches&&days.length>1;
out.append(dayOf(d,L,cut?Math.max(lo,Math.floor(L[0].p.s/60)*60-60):lo,cut?Math.min(hi,Math.ceil(Math.max.apply(0,L.map(function(x){return x.p.e;}))/60)*60+60):hi));
});
tk.forEach(function(x){if(!x.at)out.append(put(el('p','nope'),[el('i'),el('b','',x.title),el('span','',T.noF)]));});
if(!demo&&!tk.length)(all.length?out:rows[0].tr.parentNode.parentNode).append(el('p','more',all.length?T.more:T.wait));
paint();levels();
wipe.hidden=demo||!input.value;
if(f&&(f=all[f.i])&&f.bt)f.bt.focus({preventScroll:true});
all.forEach(function(x){
if(!x.p)return;
var k=x.w+x.i+'/'+(+x.p.day),a=x.m.getBoundingClientRect(),b=sec.getBoundingClientRect(),z=was[k],q=seen[k]=[a.left-b.left,a.top-b.top];
if(still.matches||quiet)return;
if(!z){drop(x,110*n++);moved=Date.now();}
else if(Math.abs(z[0]-q[0])+Math.abs(z[1]-q[1])>1)x.m.animate([{transform:'translate('+(z[0]-q[0])+'px,'+(z[1]-q[1])+'px)'},{transform:'none'}],{duration:420,easing:SPRING});
});
}
function dayOf(d,list,lo,hi){
var rl=el('div','rl'+(hi<1260?' cut':'')),tr=el('div','lane'),ul=el('ul','who'),hs=[],t;
function at(n,t){n.t=t;tr.append(n);return n;}
for(t=lo;t<=hi;t+=60)at(el('i','tick'),t);
if(!gap(d)&&nowMin>lo&&nowMin<hi){at(el('i','here'),nowMin);hs.push(at(el('i','hh red',T.now),nowMin));}
for(t=Math.ceil(lo/180)*180;t<=hi;t+=180)hs.push(at(put(el('i','hh'),hour(t/60)),t));
rl.setAttribute('aria-hidden','true');ul.setAttribute('role','list');
list.forEach(function(x){
x.m=hue(el('i','mk '+x.w+(x.on?' on':'')),x);tr.append(x.m);
x.ab=el('small','ab');about(x);
x.li=put(hue(el('li',x.w),x),[el('i','st'),put(el('div'),[el('b','',x.title),el('small','at',span(x.p.s,x.p.e)),x.ab])]);ul.append(x.li);
if(x.ev)return;
put(x.m,[el('em','',String(x.at.n)),el('b')]);
x.bt=el('button','add'+(x.on?' on':''));x.bt.type='button';label(x);
x.bt.addEventListener('click',function(){apply(x);});
x.li.append(x.bt);
});
rows.push({tr:tr,ul:ul,list:list,hs:hs,lo:lo,hi:hi});
return put(el('div','dy'),[put(el('h3'),gap(d)<2?[el('b','',dayName(d)),' ',el('span','',dateOf(d))]:[el('b','',dateOf(d))]),put(el('div','axis'),[put(rl,[moon.cloneNode(true),tr,moon.cloneNode(true)]),list.length&&ul])]);
}
function levels(){rows.forEach(wide.matches?across:down);}
function ticks(r,pos,side,near){$$('.tick,.here',r.tr).forEach(function(n){var v=pos(n.t);n.style[side]=v+'px';if(n.className==='tick')n.style.visibility=r.list.some(function(q){return v>q.a-near&&v<q.a+q.z+near;})?'hidden':'';});}
function share(L,w,side,at){
var g=[],run=[],end=0;
function part(){var h=(w+4)/g.length-4;run.forEach(function(x){x.m.style.setProperty('--h',h+'px');x.m.style[side]=at+x.g*(h+4)+'px';});g=[];run=[];}
L.forEach(function(x){if(!x.ev)return;if(x.p.s>=end)part();for(x.g=0;g[x.g]>x.p.s;)x.g++;g[x.g]=x.p.e;end=Math.max(end,x.p.e);run.push(x);});part();
}
// 넓은 화면: 하루가 가로
function across(r){
var W=r.tr.clientWidth,L=r.list,X=function(t){return(t-r.lo)/(r.hi-r.lo)*W;},ends=[],tops=[0],deep,a,t;
share(L,52,'bottom',0);
L.forEach(function(x,k){
var s=X(x.p.s),h=52;
x.z=Math.max(X(x.p.e)-s-4,Math.min(h,(L[k+1]?X(L[k+1].p.s)-4:W-2)-s));x.a=Math.min(s+2,W-x.z);
x.m.style.left=x.a+'px';x.m.style.width=x.z+'px';x.m.classList.toggle('sl',x.z<15);
});
r.hs.forEach(function(n){
var w=n.offsetWidth,x=Math.max(0,Math.min(W-w,X(n.t)-w/2)),ok=!ends.some(function(e){return x<e[1]+8&&x+w>e[0]-8;});
n.style.left=x+'px';n.style.visibility=ok?'':'hidden';if(ok)ends.push([x,x+w]);
});
ticks(r,X,'left',7);
function lay(k){
var d=[],bad=0;
a=L.map(function(x){var w=x.li.offsetWidth;return{x:x,w:w,h:x.li.offsetHeight,c:Math.max(0,Math.min(x.a,W-w)),l:x.a+Math.min(25,x.z/2-1)};});
function sit(q,late){for(q.t=0;d.some(function(o){return o.t>=q.t&&(late?o.c+o.w+14>q.c:q.c+q.w+14>o.c);});)q.t++;d.push(q);}
var z=a.slice(k);
z.forEach(function(q){sit(q,1);});
z.reverse().forEach(function(q){z.forEach(function(o){if(o.t>q.t&&o.l>q.l)q.c=Math.max(0,Math.min(q.c,o.l-10-q.w));});});
a.slice(0,k).reverse().forEach(function(q){sit(q);});
a.forEach(function(p){a.forEach(function(q){if(q.t<p.t)bad+=p.l>q.c-4&&p.l<q.c+q.w+4;else if(p!==q&&q.t===p.t&&p.c+p.w+8>q.c&&q.c+q.w+8>p.c)bad+=9;});});
deep=Math.max.apply(0,a.map(function(q){return q.t;}).concat(0));
return bad;
}
function stack(){var k=L.length,j=k,m=1e9,b;for(;k>=0&&m;k--){b=lay(k);if(b<m){m=b;j=k;}}if(m)lay(j);}
r.ul.classList.remove('side');stack();
if(deep){r.ul.classList.add('side');stack();}
for(t=0;t<=deep;t++)tops[t+1]=tops[t]+a.reduce(function(h,q){return q.t===t?Math.max(h,q.h+16):h;},0);
a.forEach(function(q){
var s=q.x.li.style,st=q.x.li.firstChild.style;
s.flexDirection=deep&&q.x.bt&&q.x.a-q.c>q.x.bt.offsetWidth*.6?'row-reverse':'';
s.left=q.c+'px';s.top=tops[q.t]+'px';st.left=q.l-q.c+'px';st.height=q.t?tops[q.t]-2+'px':0;
});
r.ul.style.height=tops[deep+1]+'px';
}
// 좁은 화면: 하루가 세로
function down(r){
var L=r.list,pins=[[r.lo,0]],more=0,H,z=L[L.length-1];
function Y(t){for(var i=1;i<pins.length-1&&pins[i][0]<t;i++);var a=pins[i-1],b=pins[i];return b[0]===a[0]?b[1]:a[1]+(t-a[0])/(b[0]-a[0])*(b[1]-a[1]);}
L.forEach(function(x,i){
var y=(x.p.s-r.lo)/60*HR+more,p=L[i-1],low=p?p.a+Math.max(p.li.offsetHeight+10,38):0;
if(y<low){more+=low-y;y=low;}
x.a=y;pins.push([x.p.s,y]);
});
H=(r.hi-r.lo)/60*HR+more;
if(z)H=Math.max(H,z.a+z.li.offsetHeight+4);
pins.push([r.hi,H]);r.tr.style.height=H+'px';
share(L,32,'left',47);
L.forEach(function(x,i){
var q=L[i+1];
x.z=Math.max(32,q&&q.p.s<x.p.e?Y(x.p.e)-x.a-4:Math.min((x.p.e-x.p.s)/60*HR,(q?q.a:H+9)-x.a-4));x.m.style.top=x.li.style.top=x.a+'px';x.m.style.height=x.z+'px';
});
r.hs.forEach(function(n){var y=Y(n.t);n.style.top=y+'px';n.style.visibility=n.className==='hh'&&(L.some(function(q){return q.z<60&&y>q.a+9&&y<q.a+q.z+14;})||r.hs.some(function(o){return o.className!=='hh'&&Math.abs(Y(o.t)-y)<32;}))?'hidden':'';});
ticks(r,Y,'top',6);
}
// 낱말이 문장에서 떠올라 하루의 제자리로
function drop(x,ms){
var b=sec.getBoundingClientRect(),f=x.cs[0]&&x.cs[0].getBoundingClientRect(),m=x.m.getBoundingClientRect(),n,r,k,to;
x.m.animate([{opacity:0,transform:'scale(.5)'},{opacity:1,transform:'none'}],{duration:440,delay:ms+530,easing:SPRING,fill:'backwards'});
x.li.animate([{opacity:0,transform:wide.matches?'translateY(-10px)':'translateX(-10px)'},{opacity:1,transform:'none'}],{duration:400,delay:ms+590,easing:SPRING,fill:'backwards'});
if(!f)return;
n=hue(el('span','fly blk '+x.w,x.c),x);n.setAttribute('aria-hidden','true');
n.style.left=0;sec.append(n);n.style.left=Math.max(0,Math.min(f.left-b.left,b.width-n.offsetWidth-8))+'px';n.style.top=(f.top+f.bottom)/2-b.top+'px';r=n.getBoundingClientRect();
k=Math.min(1,m.height/r.height);
to='translate('+(m.left-r.left)+'px,'+(m.top+m.height/2-r.top-r.height/2)+'px) scale(';
n.animate([
{opacity:0,transform:'none',easing:'ease-out'},
{opacity:1,transform:'translateY(-6px)',offset:.16,easing:'cubic-bezier(.5,0,.2,1)'},
{opacity:1,transform:to+k*.8+')',offset:.84,easing:'linear'},
{opacity:0,transform:to+k*.7+')'}
],{duration:720,delay:ms,fill:'both'}).onfinish=function(){n.remove();};
}
function tell(s){if(err.textContent!==s)err.textContent=s;form.classList.toggle('bad',!!s);if(s)input.setAttribute('aria-invalid','true');else input.removeAttribute('aria-invalid');}
function count(){var n=input.value.length;left.textContent=(left.hidden=n<=MAX-40)?'':n+' / '+MAX;tell(n>MAX?T.long:'');return n<=MAX;}
function say(full){
var e=last.filter(function(x){return x.ev;}),t=last.filter(function(x){return!x.ev;}),h=T.sum(t.length,e.length);
if(full||said.textContent!==h)said.textContent=h+(full?' '+e.concat(t).map(function(x){return x.title+' '+(x.p?when(x):T.noF);}).join(', '):'');
}
function reveal(){
var v=window.visualViewport||{offsetTop:0,height:innerHeight},y=Math.min(out.getBoundingClientRect().bottom-v.height+16,form.getBoundingClientRect().top-76)-v.offsetTop;
if(y>=12)scrollBy({top:y,behavior:still.matches?'auto':'smooth'});
}
function live(full){
clearTimeout(timer);clearTimeout(sayT);
if(!count())return;
show(input.value);
if(last.length){sayT=setTimeout(say,900,full);reveal();}
}
function send(){
if(!count())return input.focus();
if(!input.value.trim()){tell(T.none);return input.focus();}
if(Date.now()-moved>900)seen={};
live(true);
if(!last.length){tell(T.what);return input.focus();}
if(matchMedia('(pointer: coarse)').matches)input.blur();
}
// 손대기 전: 예시가 한 번만 스스로 쳐짐
function play(){
sec.classList.add('typing');
(function f(){
if(!demo)return;
typed++;paint();
if(full.charAt(typed)===',')show(full.slice(0,typed));
if(typed<full.length)wait(f,full.charAt(typed-1)===' '?70:48);
else wait(function(){sec.classList.remove('typing');show(full);},240);
})();
}
function mine(){demo=false;clearTimeout(timer);sec.classList.remove('typing');sec.classList.add('mine');}
function clear(){last=[];seen={};kept={};input.value='';field.style.minHeight='';grow();count();show('');}
function take(){sec.classList.add('slim');field.style.minHeight='';if(demo){mine();clear();}}
function adopt(){var part=typed<full.length;field.style.minHeight=field.offsetHeight+'px';mine();input.value=hard(full);grow();paint();wipe.hidden=false;if(part)wait(live,60);}
var auto=window.CSS&&CSS.supports('field-sizing','content');
function grow(){if(!auto){input.style.height='auto';input.style.height=input.scrollHeight+'px';}}
input.addEventListener('focus',take);
pen.addEventListener('click',function(){input.focus();});
wipe.addEventListener('click',function(){clear();input.focus();});
input.addEventListener('input',function(){
var t=input.value,old=err.textContent,ok,z;
if(demo)mine();
if(/\n/.test(t)){z=t.slice(input.selectionEnd).trim().length;input.value=t=t.replace(/^[ \t]*(?:[-–•*☐✓]|\d+[.)](?![ \t]*\d{1,2}(?![\d:\/가-힣]|\.\d|[ \t]*[a-z])))[ \t]+(?:\[[ x]?\][ \t]*)?/gim,'').trim().replace(/[\s,]*\n\s*/g,', ');input.setSelectionRange(t.length-z,t.length-z);}
ok=count();grow();paint();clearTimeout(sayT);clearTimeout(timer);wipe.hidden=!t;
if(!ok){if(!old)err.scrollIntoView({block:'nearest'});return;}
if(!input.value.trim()){kept={};show('');return;}
wait(live,/[,，;]\s?$/.test(input.value)?40:350);
});
input.addEventListener('keydown',function(e){if(e.key!=='Enter'||e.shiftKey||e.isComposing||e.keyCode===229)return;e.preventDefault();send();});
form.addEventListener('submit',function(e){e.preventDefault();if(demo)input.focus();else send();});
field.addEventListener('click',function(e){if(e.target!==input&&!e.target.closest('button'))input.focus();});
exs.forEach(function(b){
var n=$('b',b),t=fresh(b.dataset.s);
n.textContent=t;b.setAttribute('aria-label',$('em',b).textContent+', '+t);
b.addEventListener('click',function(){
var i=still.matches?t.length-1:0,h=hard(t);
mine();clear();
(function f(){input.value=h.slice(0,++i);grow();paint();if(i<t.length)wait(f,22);else wait(live,still.matches?0:160,true);})();
});
});
var moon=$('.moon',out).cloneNode(true);
$$('button',form).forEach(function(b){b.disabled=false;});input.readOnly=false;
full=fresh(exs[0].dataset.s);input.placeholder=hard(full);
var near=field.getBoundingClientRect(),hold=input===document.activeElement;
clock();plan=split(full);plan.forEach(function(x){x.c=full.slice(x.r[0],x.r[1]).trim();});
input.value='';grow();
// 대본이 늦게 와서 이미 보고 있던 칸이면, 서 있던 그림을 지우지 않고 그대로 이어받음. 아니면 비워 두었다가 쓰는 자리가 보일 때 시작
if(still.matches||(!sec.classList.contains('wait')&&near.top<innerHeight&&near.bottom>0)){typed=full.length;quiet=true;show(full);quiet=false;}
else{
show('');
var eye=new IntersectionObserver(function(e){if(!demo)return eye.disconnect();if(e[e.length-1].isIntersecting){eye.disconnect();wait(play,250);}},{threshold:.6,rootMargin:'0px 0px -12% 0px'});
eye.observe(field);
}
sec.classList.remove('wait');
if(hold)take();
function again(){quiet=true;field.style.minHeight='';grow();show(demo?full.slice(0,typed===full.length?typed:last.length?last[last.length-1].r[1]:0):input.value);quiet=false;}
var was=innerWidth;
addEventListener('resize',function(){if(innerWidth!==was){was=innerWidth;requestAnimationFrame(again);}});
document.fonts.ready.then(function(){paint();levels();});
})();
