'use strict';
if(typeof workedExamples==='undefined'||Object.keys(workedExamples).length!==2897||
 typeof solutionMath==='undefined'||Object.keys(solutionMath).length!==8423||
 typeof solutionFigures==='undefined'||Object.keys(solutionFigures).length!==199||
 typeof typedArchive==='undefined'||Object.keys(typedArchive).length!==4232||
 typeof moreSolutions==='undefined'||Object.keys(moreSolutions).length!==921||
 typeof courseMath==='undefined'||Object.keys(courseMath).length!==9674||
 !window.omSheets||!window.omPractice||!window.olympRoadmap||typeof courseView==='undefined'||
 typeof db==='undefined'||db.tasks.length!==11932||Object.keys(db.math).length!==9192||Object.keys(packIndex).length!==8598){
 document.querySelector('#main').innerHTML='<p>Не удалось загрузить весь каталог. Проверьте подключение и <a href="./index.html">откройте его заново</a>.</p>';
 throw new Error('Incomplete catalog');
}

const editions=new Map(), edited=new Map();
const indexTasks=new Map(db.tasks.map(r=>[r.id,r]));
const sectionsByTopic=new Map();
for(const [i,c] of chapters.entries()){
 c.sectionName=Object.keys(db.groups)[c.section];
 if(!Object.hasOwn(db.theory,c.title)){
  db.theory[c.title]=[c.desc,'',''];
  db.groups[c.sectionName][c.group].unshift(c.title);
 }
 editions.set(c.title,c);
}
for(const [section,units] of Object.entries(db.groups))
 for(const topic of Object.values(units).flat())sectionsByTopic.set(topic,section);
function applyCard(x,topic,edition){
 const sec=sectionsByTopic.get(topic);
 let r=indexTasks.get(x.id);
 if(x.add&&!r){
  r={id:x.id,refs:[],batch:5};
  db.tasks.push(r);indexTasks.set(r.id,r);
 }
 if(!r||!sec)throw Error('Missing card or topic: '+x.id);
 Object.assign(r,x,{main:topic,sec,extra:x.extra||[],example:null});
 if(!x.sol){r.idea=x.hint;return}
 Object.assign(r,{edition,reviewed:true,state:'full',kind:'Редакторское решение',context:'',alt:''});
 edited.set(r.id,r);
}
for(const [i,c] of chapters.entries())for(const x of c.rows)applyCard(x,c.title,i+1);
for(const x of [...otherCards,...topicCorrections])applyCard(x,x.main,0);
// Merge by stable archive ID after the editorial corrections. Never overwrite an existing full solution.
for(const [id,x] of Object.entries(workedExamples)){
 const r=indexTasks.get(id),topic=x.main||r?.main,sec=sectionsByTopic.get(topic);
 if(!r||!sec||r.state==='full'||!x.sol||!x.method||x.figure&&!solutionFigures[x.figure])
  throw Error('Invalid solution record '+id);
 const originalQ=x.q&&x.q!==r.q?r.q:'';
 const previousTopic=r.main!==topic?r.main:'';
 const extra=(r.extra||[]).filter(t=>t!==topic);
 Object.assign(r,x,{main:topic,sec,extra,originalQ,previousTopic,
  hint:x.method,idea:x.method,answer:x.answer||'',note:x.note||'',state:'full',
  kind:'Разбор до вычитки',example:null});
 edited.set(id,r);
}
for(const [id,x] of Object.entries(moreSolutions)){
 let r=indexTasks.get(id);
 if(!r){
  r={id,refs:[],batch:5,extra:[],title:x.title||'Задача '+id,level:x.level};
  db.tasks.push(r);indexTasks.set(id,r);
 }
 const topic=x.main||r.main,sec=sectionsByTopic.get(topic);
 if(!sec||r.state==='full'||!x.sol||!x.method)throw Error('Missing or duplicate solution '+id);
 const originalQ=x.q&&r.q&&x.q!==r.q?r.q:'';
 Object.assign(r,x,{main:topic,sec,originalQ,release:3,extra:r.extra.filter(t=>t!==topic),hint:x.method,idea:x.method,
  answer:x.answer||'',note:x.note||'',state:'full',kind:'Разбор до вычитки',example:null});
 edited.set(id,r);
}
for(const [id,x] of Object.entries(typedArchive)){
 const r=indexTasks.get(id);
 if(!r||r.reviewed||!r.condition)continue;
 Object.assign(r,{q:x.q,typed:true,scanRequired:!!x.art,scanNote:x.note||''});
}
for(const r of db.tasks){
 if(r.example&&indexTasks.get(r.example)?.main!==r.main)r.example=null;
}

const sameTask=new Map([['A-10110','M-3837'],['A-08953','M-3837'],['M-1983','M-2178'],['A-04238','M-0639'],['A-09948','A-09911']]);
const canonicalId=id=>sameTask.get(id)||id;
for(const [id,k] of sameTask){
 const dst=edited.get(k);
 if(!dst||!indexTasks.has(id))throw Error('Missing cross-reference '+id);
 dst.alias+=' '+id;
}
db.tasks=db.tasks.filter(r=>!sameTask.has(r.id));
for(const id of ['A-04531','A-08644']){
 const r=indexTasks.get(id);
 if(!r.sol.startsWith(r.hint))r.sol=r.hint+' '+r.sol;
}
const six=indexTasks.get('A-06239');
six.q=six.q.replace('преподают по два предмета из шести.', 'преподают по два предмета. Шесть предметов — география, французский язык, биология, математика, английский язык и история — распределены между ними без повторений.');
for(const [id,prefix] of Object.entries({"M-2676":"Для числовой последовательности $(x_k)$ положим $\\Delta x_k=x_{k+1}-x_k$. Оператор $\\Delta^n$ означает $n$ последовательных применений этой операции. Здесь $C_n^l$ — число сочетаний из $n$ по $l$.","M-2678":"Зафиксируем шаг $h$. Первая разность функции равна $\\Delta_h f(x)=f(x+h)-f(x)$. Каждую следующую разность получаем, применяя ту же операцию к предыдущей.","A-06079":"На острове живут только рыцари, которые всегда говорят правду, и лжецы, которые всегда лгут.","A-06075":"Рыцари всегда говорят правду, лжецы всегда лгут.","A-04929":"Рассматривается простой неориентированный граф без петель и кратных рёбер. В каждом пункте перечислены степени всех его вершин.","A-09752":"Показатель числа $a$ по модулю $n$ — это наименьшее натуральное $t$, для которого $a^t\\equiv1\\pmod n$.","A-06703":"Разрешается записывать несколько семёрок подряд как одно число.","A-05466":"Все слова на доске различны. Предложения с разным порядком слов считаются разными.","A-02712":"Банк удерживает комиссию сразу при выдаче кредита.","A-06050":"Среди монет ровно одна фальшивая.","M-2640":"Рассматриваются функции $f:\\mathbb R\\to\\mathbb R$. Уравнение должно выполняться для каждого действительного $x$.","A-10062":"Пусть $n$ — положительное целое число.","A-09975":"Пусть $n$ — положительное целое число.","M-2441":"Числа Фибоначчи заданы равенствами $F_0=0$, $F_1=1$, $F_{k+2}=F_{k+1}+F_k$ при $k\\ge0$. Равенство понимается как тождество формальных степенных рядов.","M-2444":"Числа Фибоначчи заданы равенствами $F_0=0$, $F_1=1$, $F_{k+2}=F_{k+1}+F_k$ при $k\\ge0$.","M-2440":"Числа Фибоначчи заданы равенствами $F_0=0$, $F_1=1$, $F_{k+2}=F_{k+1}+F_k$ при $k\\ge0$.","M-2447":"Числа Фибоначчи заданы равенствами $F_0=0$, $F_1=1$, $F_{k+2}=F_{k+1}+F_k$ при $k\\ge0$. Последнее деление с нулевым остатком тоже считается шагом.","M-2445":"Числа Фибоначчи заданы равенствами $F_0=0$, $F_1=1$, $F_{k+2}=F_{k+1}+F_k$ при $k\\ge0$. Пусть $n\\ge1$ — целое число.","A-08801":"Числа Фибоначчи заданы равенствами $F_0=0$, $F_1=1$, $F_{k+2}=F_{k+1}+F_k$ при $k\\ge0$.","A-09971":"Докажите следующее утверждение.","A-04227":"Докажите следующее утверждение.","A-04727":"Докажите следующее утверждение.","A-04729":"Докажите следующее утверждение.","A-04731":"Докажите следующее утверждение.","A-04734":"Докажите следующее утверждение.","A-04962":"Докажите следующее утверждение.","A-04969":"Докажите следующее утверждение."})){
 const r=indexTasks.get(id);
 if(!r||!r.q)throw Error('Missing context target '+id);
 r.q=prefix.trim()+' '+r.q.trim();
}
Object.assign(solutionFigures,program04.illustrations08);
// The bank patch is keyed by task ID. A review never replaces an unrelated record.
for (const [id,delta] of Object.entries(program04.updates08)) {
 const r=indexTasks.get(id), fresh=r?.state!=='full';
 if(!r||!fresh&&r.kind!=='Разбор до вычитки'||!sectionsByTopic.has(delta.main||r.main))throw Error('Неверная запись выпуска 08 · '+id);
 if(fresh){r.release=8;r.example=null;r.answer=''}
 Object.assign(r,delta,{checked:true,revision08:true,kind:'Редакторское решение',state:'full'});
 r.sec=sectionsByTopic.get(r.main);
 if(!r.sol||!r.q)throw Error('Нет решения или условия · '+id);
}
installEdition04(); install09(); install10(); install17(); for(const r of db.tasks)if(r.q)edited.set(r.id,r);
const batchLabels=['Весь каталог',...['Из архива','Подборка','Первая подборка','Исходная подборка','Новые задачи'].map((name,i)=>name+' · '+db.tasks.filter(x=>(x.batch||0)===[3,2,1,0,5][i]).length.toLocaleString('ru-RU'))];
const $=s=>document.querySelector(s), main=$('#main'), query=$('#query');
const sections=Object.keys(db.groups),topics=Object.keys(db.theory);
const byTopic=new Map(topics.map(t=>[t,[]]));db.tasks.forEach(r=>byTopic.get(r.main).push(r));const list=topic=>byTopic.get(topic)||[];
for(const t of editions.keys())list(t).sort((a,b)=>a.number-b.number);
const tasksIn=s=>db.tasks.filter(r=>r.sec===s);
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fmt=s=>String(s??'').split('$').map((x,i)=>i%2?mathInline(x):esc(x)).join('').replace(/(<span class="math-run[^"]*"><math>(?:(?!<\/math>).)*<\/math><\/span>)([.,!?;:»]+)/g,(all,run,mark)=>{
 return '<span class="end17">'+run+mark+'</span>'
});
const norm=s=>s.toLowerCase().replaceAll('ё','е').trim();
const ntext=(n,one,two,many)=>n+' '+(n%100>=11&&n%100<=14?many:n%10===1?one:n%10>1&&n%10<5?two:many);
const count=n=>ntext(n,'задача','задачи','задач');
const ico=p=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+p+'"/></svg>';
const paths=[
 'M4 7h6M7 4v6M14 7h6M5 15l5 5M5 20l5-5M14 15h6m-6 4h6',
 'M5 20h14M6 17h12l-2-9-4 4-4-4-2 9ZM12 3v5M10 5h4',
 'm12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5',
 'M10 3 6 21M18 3l-4 18M4 9h17M3 15h17',
 'M20 5H8l8 14M5 19 18 5M3 9h6',
 'M3 20 12 4l9 16H3ZM12 4v16M15 20v-3h-3',
 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM17 14v6m-3-3h6',
 'M9 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0M2 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0M16 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0M6.5 15.4 10.5 8M13.5 8l4 7.4M8 18h8'];
const colors=['#2552d8','#7d49c1','#b25b20','#137674','#385ab5','#197d54','#9d4c86','#426094'];
const grid='M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',chev=ico('m9 6 6 6-6 6');
const levels=['Все уровни','1 · Знакомство','2 · Закрепление','3 · Выбор метода','4 · Сочетание идей','5 · Углубление'];
const sources=['Все задачи',...[...new Set(db.tasks.flatMap(x=>x.refs.map(y=>y[0])))].sort((a,b)=>a==='ВсОШ'?-1:b==='ВсОШ'?1:a.localeCompare(b,'ru'))];
const savedKey='olympmath-favorites-1';
let statusFilter=0;let batch=0;let saved=new Set(), timer,limit=15,level=0,source=0,grade=5,advanced=false,freq=1;
try{saved=new Set(JSON.parse(localStorage.getItem(savedKey)||'[]').map(canonicalId).filter(id=>db.tasks.some(x=>x.id===id)))}catch{}
const page=()=>location.hash.slice(1).split('/')[0]||'topics';
const idx=()=>Number(location.hash.split('/')[1]??-1);
const url=t=>'#topic/'+topics.indexOf(t);
function dots(rows){
 const set=new Set(rows.map(r=>r.level)),label='Уровни сложности: '+[...set].sort().join(', ');
 return '<span class="dots" title="'+label+'" role="img" aria-label="'+label+'">'+levels.slice(1).map((_,i)=>'<b class="'+(set.has(i+1)?'yes':'')+'"></b>').join('')+'</span>';
}
function select(id,options,value,label,cls=''){
 return '<select aria-label="'+label+'" id="'+id+'" class="'+cls+'">'+options.map((x,i)=>'<option value="'+i+'" '+(i===value?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select>';
}
function diagram(key){
 const ink='#283f62',blue='#2456ce',green='#10816e',pale='#dbe7ff',mint='#caf1e6';
 const label=(x,y,t,c=ink,s=16,it=true)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'" font-size="'+s+'" font-family="'+(it?'Georgia':'Segoe UI,Arial')+'" font-style="'+(it?'italic':'normal')+'">'+t+'</text>';
 const path=(d,c=ink,fill='none',w=1.6)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="'+fill+'"/>';
 const box=(x,y,w,h,fill=pale)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="6" fill="'+fill+'"/>';
 const dot=(x,y,c=ink,r=3)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
 const svg=(alt,body,h=188)=>'<svg class="diagram sketch" role="img" aria-label="'+alt+'" viewBox="0 0 300 '+h+'">'+body+'</svg>';
 const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 if(key==='pairs')return svg('Четыре варианта дополнения до пяти',seq(4,i=>{let y=6+i*45;return box(9,y,41*(i+1)-3,36,pale)+box(9+41*(i+1),y,41*(4-i)-3,36,mint)+seq(5,j=>dot(28+j*41,y+18,j<=i?blue:green,7))+label(258,y+24,(i+1)+' + '+(4-i),ink,18,false)}));
 if(key==='factor')return svg('360 разлагается на 8, 9 и 5, затем на простые',path('M150 31L65 86M150 31V86M150 31L247 86M65 86L24 148M65 86L65 148M65 86L106 148M150 86L151 148M150 86L195 148M247 86V148','#9baed4')+box(110,6,80,40,pale)+label(150,33,'360',blue,22,false)+[65,150,247].map((x,i)=>box(x-20,68,40,36,pale)+label(x,92,[8,9,5][i],blue,18,false)).join('')+[24,65,106,151,195,247].map((x,i)=>box(x-18,135,36,36,mint)+label(x,159,[2,2,2,3,3,5][i],green,18,false)).join(''));
 if(key==='area')return svg('Треугольники ABD и ACD имеют общую высоту',path('M109 24L28 161H170Z',ink,pale)+path('M109 24L170 161H273Z',ink,mint)+path('M109 24L170 161',blue,'none',2.4)+path('M94 49 Q104 59 121 51 M124 58 Q136 55 138 48',green)+label(108,17,'A')+label(22,177,'B')+label(280,177,'C')+label(169,180,'D')+label(106,74,'α',blue)+label(143,71,'β',green));
 if(key==='compare'){
 const t=path('M100 20L65 128H248Z',ink,'#f1f5fe')+label(96,15,'A')+label(57,144,'B')+label(254,144,'C')+label(157,146,'D');
 return '<div class="twin">'+svg('Три медианы проходят через одну точку',t+path('M100 20L156.5 128 M65 128L174 74 M248 128L82.5 74',blue)+dot(137.67,92,blue)+label(184,71,'E')+label(70,71,'F')+label(150,173,'Чева · общая точка',blue,15,false))+
 svg('Секущая с одной внешней точкой',path('M90 60L138 132H282Z',ink,'#f1f5fe')+path('M66 24L90 60',ink)+path('M54 15L222 141',green,'none',2.3)+dot(210,132,green)+dot(138,78,green)+dot(66,24,green)+label(78,68,'A')+label(132,149,'B')+label(282,149,'C')+label(206,151,'D')+label(146,71,'E')+label(68,16,'F')+label(150,173,'Менелай · секущая',green,15,false))+'</div>';
 }
 if(key==='circle')return svg('Хорды AB и XY пересекаются в C', '<circle cx="150" cy="106" r="85" fill="#f3f7ff" stroke="'+ink+'" stroke-width="1.6"/>'+path('M65 106L99 38L235 106L218 157Z','#93abd5')+path('M65 106H235',blue,'none',2.3)+path('M99 38L218 157',green,'none',2.3)+dot(167,106)+label(179,98,'C')+label(50,111,'X')+label(249,111,'Y')+label(87,33,'A')+label(230,170,'B'),213);
 const b=(x,y,w,h,c)=>box(x*34+17,y*34+8,34*w-3,34*h-3,c)+seq(w*h,i=>dot(x*34+32.5+i%w*34,y*34+23.5+Math.floor(i/w)*34,c===mint?green:blue,4));
 if(key==='king')return svg('Каждая горизонтальная пара состоит из соседних клеток',seq(32,i=>b(i%4*2,Math.floor(i/4),2,1,(i+Math.floor(i/4))%2?mint:pale)),287);
 if(key==='frame')return svg('Четыре домино по кругу, ноль в центре','<g transform="translate(49 0) scale(1.5)">'+b(0,0,2,1,pale)+b(2,0,1,2,mint)+b(1,2,2,1,pale)+b(0,1,1,2,mint)+label(66,63,'0',ink,15,false)+'</g>');
 if(key==='board')return svg('В шахматном порядке чередуются блоки горизонтальных и вертикальных пар',seq(16,i=>{let x=i%4*2,y=Math.floor(i/4)*2;return (i+y/2)%2?b(x,y,1,2,mint)+b(x+1,y,1,2,mint):b(x,y,2,1,pale)+b(x,y+1,2,1,pale)}),287);
 return '';
}
function bridges(c){
 const items=c.next.map(([id,text])=>'<a class="bridge" href="#card/'+id+'"><span>'+esc(text)+'</span>'+chev+'</a>').join('');
 return '<details class="bridges"><summary>Связанные задачи из других тем</summary>'+items+'</details>'
}
function linkedMethods(r){
 const names=r.extra.filter(t=>topics.includes(t));
 if(!names.length)return '';
 return '<p class="small">Дополнительные методы · '+names.map(t=>'<a class="link" href="'+url(t)+'">'+esc(t)+'</a>').join(' · ')+'</p>';
}
function searchCard(r,words){
 const data=norm([r.title,r.main,r.sec,r.id,r.q,r.personalHint,r.release?r.method:'',r.author,...r.extra,r.alias,...r.refs.map(x=>x[0]+' '+x[1]+' '+series(x[0]))].join(' '));
 return words.every(w=>{
  if(w==='ота')return r.main==='Основная теорема арифметики'||r.edition===2||(!r.reviewed&&/основн[а-я]+ теорем[а-я]* арифметики/.test(data));
  if(w==='imo')return r.refs.some(ref=>ref[0]==='Международная математическая олимпиада');
  if(w==='crl')return r.edition===4||/\bcrl\b/.test(data);
  if(w==='чева'||w==='чевы')return r.reviewed?/чев[аы](?![а-я])/.test(norm([r.title,r.alias,r.q,r.idea,r.sol].join(' '))): /чев[аы](?![а-я])/.test(data);
  if(w==='менелай'||w==='менелая')return r.reviewed?/менела[йя]/.test(norm([r.title,r.alias,r.q,r.idea,r.sol].join(' '))): /менела[йя]/.test(data);
  return data.includes(w);
 });
}
function shelf(cur=-1,q=''){
 const words=norm(q).split(/\s+/);
 const cards=chapters.filter(c=>(cur<0||c.section===cur)&&words.every(w=>norm(c.keywords+' '+c.title+' '+c.desc).includes(w)));
 if(!cards.length)return '';
 return '<div class="shelf"><div class="label">Подробные главы</div>'+cards.map(c=>'<a href="'+url(c.title)+'" class="feature" style="--accent:'+colors[c.section]+'">'+ico(paths[c.section])+'<span><b>'+esc(c.title)+'</b><small>'+esc(c.desc)+'</small></span><i>'+c.grade+' кл. · '+count(list(c.title).length)+'</i>'+chev+'</a>').join('')+'</div>';
}
const courseLink = c=>'<a class="link" href="'+url(c.title)+'">'+esc(c.title)+' ↗</a>';
const pickKey='olympmath-sheet-v1';
let sheet=[];
try{sheet=[...new Set(JSON.parse(localStorage.getItem(pickKey)||'[]').map(canonicalId))].filter(k=>edited.has(k))}catch{}
const pickBtn=r=>r.state==='draft'?'<span class="small">Не выдаётся · проверяем рисунок</span>':'<button class="action pick" data-pick="'+r.id+'" aria-pressed="'+sheet.includes(r.id)+'">'+(sheet.includes(r.id)?'✓ В подборке':'+ В подборку')+'</button>';
const toolbar=()=>'<div class="bar"><button class="action primary" data-show-sheet>Подборка · '+sheet.length+'</button><button class="jump" data-up>К началу ↑</button></div>';
function lines(s){
 return s.split('\n').map(l=>{
 const eq=/^\$[^$]+\$[,.]?$/.test(l);
 return '<p'+(eq?' class="formula"':'')+'>'+fmt(l)+'</p>'
 }).join('')
}
function textbook(c){
 let lessons=c.lessons.map(([name,body,proof,fig],i)=>{
  let sketch=diagram(i?fig:c.fig);
  let content='<div class="spread '+(sketch&&fig!=='compare'?'split':'')+'"><div>'+lines(body)+'</div>'+sketch+'</div><details class="proof"><summary>Почему это работает</summary>'+lines(proof)+'</details>';
  return i?'<details class="unit"><summary>'+esc(name)+'</summary>'+content+'</details>':'<div class="leadUnit"><h3>'+esc(name)+'</h3>'+content+'</div>'
 }).join('');
 const route=['До начала','Базовый маршрут','Углубление','Повторение и контроль'];
 return '<div class="breadcrumb">'+back+chev+'<a href="#topics/'+c.section+'">'+c.sectionName+'</a></div>'+
 '<div class="chapter"><div class="meta">'+c.grade+' классы &nbsp; · &nbsp; '+count(list(c.title).length)+' с решениями</div><h2 class="big">'+c.title+'</h2><div class="quick"><button class="action primary" data-down>К задачам ↓</button><button class="action" data-ped>Преподавателю</button><button class="action" data-tex-theory="'+chapters.indexOf(c)+'">Теория в LaTeX</button></div>'+
 '<div class="lessonBook">'+lessons+'</div><details id="ped"><summary>Как построить занятия</summary>'+c.guide.map((g,i)=>'<p><b>'+route[i]+'. </b>'+esc(g)+'</p>').join('')+'<p><b>Ритм занятий. </b>При одной встрече в неделю соберите от семи посильных задач, включая повторение. При двух разделите ввод и самостоятельную практику. При трёх оставьте последнюю встречу для смешанного мини-тура и разбора ошибок.</p></details>'+bridges(c)+'</div><div class="bankHead"><h2>Задачи</h2><span class="muted">От простого к сложному</span></div>'
}
function lessonCard(r,own){
 const c=chapters[r.edition-1]||{title:r.main},num=r.edition?String(r.number).padStart(2,'0'):'';
 const origin=r.refs.map(([nm,info,link])=>{let str='<strong>'+esc(nm)+'</strong> · '+esc(info);return '<div class="ref">'+(link?'<a target="_blank" rel="noopener" href="'+esc(link)+'">'+str+' ↗</a>':str)+'</div>'}).join('');
 const img=diagram(({'M-0154':'king','M-0157':'board','M-0148':'frame','A-05364':'area','A-05365':'compare','A-02990':'circle'})[r.id]);
 return '<article class="task clean" id="task-'+r.id+'"><div class="head">'+(own?'':courseLink(c))+'<span class="rank">'+dots([r])+'Уровень '+r.level+'/5</span>'+mark(r)+'</div>'+
 '<h3 class="taskTitle"><span>'+num+'</span>'+esc(r.title)+'</h3>'+origin+(r.note?'<p class="small">'+esc(r.note)+'</p>':'')+'<div class="typed">'+lines(r.q)+'</div>'+
 hintPanel(r)+
 '<details><summary>Идея и решение</summary><p class="idea">'+fmt(r.idea)+'</p>'+img+lines(r.sol)+(r.answer?'<p class="ans"><b>Ответ. </b>'+fmt(r.answer)+'</p>':'')+more17(r)+linkedMethods(r)+'<button class="action" data-sol="'+r.id+'">Копировать решение</button></details>'+
 '<div class="tools">'+pickBtn(r)+'<button class="action" data-copy="'+r.id+'">Условие · LaTeX</button><button class="action" data-share="'+r.id+'">Ссылка</button><span class="code">'+r.id+'</span></div></article>'
}
const basket=$('#basket');
function basketView(){
 const row=(id,i)=>{
 let r=edited.get(id);
 return '<li><div><b>'+esc(r.title)+'</b><small>'+esc(chapters[r.edition-1]?.short||r.main)+' · '+id+'</small></div>'+[-1,1,0].map((step,j)=>'<button data-move="'+step+'" data-at="'+i+'" aria-label="'+['Выше','Ниже','Удалить'][j]+' · '+esc(r.title)+'" '+(i+step<0||i+step>=sheet.length?'disabled':'')+'>'+['↑','↓','×'][j]+'</button>').join('')+'</li>'
 };
 basket.innerHTML='<div class="basketHead"><h2>Подборка · '+sheet.length+'</h2><button data-close aria-label="Закрыть">×</button></div><p class="muted">'+(sheet.length?'Меняйте порядок стрелками. Ученик получит только условия.':'Добавляйте задачи кнопкой «В подборку». Для рисунков условия и печатных решений в LaTeX добавляются ссылки. Порядок сохранится в этом браузере.')+'</p><ol>'+sheet.map(row).join('')+'</ol>'+
 (sheet.length?'<div class="quick">'+['Условия','Решения'].map((s,i)=>'<div><button class="action primary" data-out="'+i+'">'+s+' · LaTeX</button> <button class="action" data-out="'+i+'" data-file="1">Скачать .tex</button></div>').join('')+'</div>'+texWarning(sheet,true)+'<p class="small">Копирование даёт список enumerate. Файлы рассчитаны на XeLaTeX, Times New Roman и русский язык.</p>':'')+'<div id="copymsg" role="status"></div>'
}
function sheetSync(){
 try{localStorage.setItem(pickKey,JSON.stringify(sheet))}catch{notice('Подборка доступна до обновления')}
 document.querySelectorAll('[data-pick]').forEach(b=>b.outerHTML=pickBtn(edited.get(b.dataset.pick)));
 document.querySelectorAll('[data-show-sheet]').forEach(b=>b.textContent='Подборка · '+sheet.length);
}
function output(sol,file,ids=sheet,opener=""){
 const entries=ids.map((id,j)=>{
 const r=edited.get(id);
 const web='https://armanurazgulov.github.io/olymp-math/\\#card/'+r.id;
 const question=(opener&&!j?'\\textbf{Идея.} '+texProse(opener)+'\\par\\nobreak\n':'')+texProse((r.context?r.context+' ':'')+r.q)+((r.scanRequired||r.art?.length||r.fig)?' \\href{'+web+'}{[Рисунок]}':'');
 const solution=r.condition&&!r.reviewed?(texProse(r.textSolution)||'\\href{'+web+'}{Открыть печатный разбор}'):(r.state==='full'?texProse(r.sol):'Полный разбор пока не добавлен.');
 return '\\item '+(sol?'\\textbf{'+id+'.} '+hintTex17(r)+solution+extraTex17(r)+drawTex04(r,file,web)+(r.plate10?' \\href{'+web+'}{[Рисунок к решению]}':'')+(r.answer?'\n\\textbf{Ответ.} '+texProse(r.answer):''):question)
 }).join('\n\n');
 const body='\\begin{enumerate}\n'+entries+'\n\\end{enumerate}';
 if(!file)return body;
 return latexDocument04(body,sol);
}
async function clip(text){
 try{await navigator.clipboard.writeText(text);if(basket.open)$('#copymsg').textContent='Скопировано';else notice('Скопировано')}
 catch{prompt('Скопируйте текст',text)}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(e.target===basket){if(e.clientX< basket.getBoundingClientRect().left||e.clientX>basket.getBoundingClientRect().right)basket.close();return}
 if(!b)return;
 const d=b.dataset;
 if(d.down!==undefined)$('.bankHead').scrollIntoView();
 if(d.up!==undefined)scrollTo(0,0);
 if(d.ped!==undefined){$('#ped').open=true;$('#ped').scrollIntoView()}
 if(d.texTheory!==undefined){const c=chapters[+d.texTheory];clip(c.lessons.map(([name,body,proof])=>'\\subsection*{'+name+'}\n'+body+'\n\n'+proof).join('\n\n'))}
 if(d.tikz)clip(solutionFigures[d.tikz][1]);
 if(d.share)clip(location.href.split('#')[0]+'#card/'+d.share);
 if(d.pick){
 const k=d.pick;if(sheet.includes(k))sheet.splice(sheet.indexOf(k),1);else sheet.push(k);
 sheetSync();notice('В подборке · '+sheet.length)
 }
 if(d.showSheet!==undefined){basketView();basket.showModal()}
 if(d.close!==undefined)basket.close();
 if(d.move!==undefined){
 const i=+d.at,s=+d.move;
 if(!s)sheet.splice(i,1);else [sheet[i],sheet[i+s]]=[sheet[i+s],sheet[i]];
 sheetSync();basketView()
 }
 if(d.out!==undefined){
 const val=output(+d.out,!!d.file);
 if(!d.file)clip(val);
 else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([val],{type:'text/plain;charset=utf-8'}));a.download=+d.out?'solutions.tex':'problems.tex';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
 }
});
function single(){
 const r=indexTasks.get(canonicalId(location.hash.split('/')[1]));
 return r?'<section class="read"><div class="breadcrumb">'+back+chev+courseLink({title:r.main})+'</div>'+task(r,true)+(edited.has(r.id)?toolbar():'')+'</section>':catalog()
}
function planRef(x){
 const i={'5.7':0,'6.8':0,'8.8':0,'11.6':0,'6.1':1,'10.2':1,'10.8':1,'11.2':1,'9.6':2,'11.3':2}[x.grade+'.'+x.block];
 return i===undefined?'':'<p>'+courseLink(chapters[i])+(i===2&&x.grade===11?' · '+courseLink(chapters[3]):'')+'</p>'
}

function catalog(){
 const cur=sections[idx()]?idx():-1;
 const nav=['Все разделы',...sections].map((s,i)=>'<a class="line '+(cur===i-1?'on':'')+'" href="#topics'+(i?'/'+(i-1):'')+'">'+ico(i?paths[i-1]:grid)+esc(s)+'<span>'+(i?tasksIn(s).length:db.tasks.length)+'</span></a>').join('');
 const blocks=sections.map((s,i)=>{
 if(cur>=0&&cur!==i)return '';
 const rows=Object.entries(db.groups[s]).map(([name,tt])=>'<h3 class="subhead">'+esc(name)+'</h3>'+tt.map(t=>{
 let a=list(t);
 return '<a class="row" href="'+url(t)+'"><span class="name">'+esc(t.replace('Многочлены. ',''))+'</span>'+dots(a)+'<span class="amount">'+count(a.length)+'<small>'+a.filter(x=>x.state==='full').length+' с реш.</small></span>'+chev+'</a>';
 }).join('')).join('');
 return '<section><div class="group"><div class="symbol" style="--color:'+colors[i]+';--soft:'+colors[i]+'17">'+ico(paths[i])+'</div><h2>'+esc(s)+'</h2><small>'+count(tasksIn(s).length)+'</small></div><div class="table">'+rows+'</div></section>';
 }).join('');
 return '<div class="layout"><aside><div class="label">Разделы</div>'+nav+'</aside><div style="min-width:0">'+select('section',['Все разделы',...sections],cur+1,'Раздел','mobile')+home09(cur)+shelf(cur)+blocks+'<p class="muted" style="margin-top:24px">Синие точки показывают, какие уровни сложности от 1 до 5 есть в теме.</p></div></div>';
}
const back='<a href="#topics">Каталог тем</a>';
function theory(t){
 if(editions.has(t))return textbook(editions.get(t));
 const a=db.theory[t],s=sectionsByTopic.get(t);
 return '<div class="breadcrumb">'+back+chev+'<a href="#topics/'+sections.indexOf(s)+'">'+esc(s)+'</a></div><h2 class="big">'+esc(t)+'</h2>'+theory04(t)+'<div class="details"><h3>Теория</h3><p>'+fmt(a[0])+'</p><details><summary>Обоснование и комментарий преподавателю</summary><p>'+fmt(a[1])+'</p>'+(a[2]?'<p><strong>На занятии. </strong>'+fmt(a[2])+'</p>':'')+'</details></div>';
}
function mark(r){
 const ok=saved.has(r.id),txt=ok?'Убрать из избранного':'В избранное';
 return '<button class="mark '+(ok?'selected':'')+'" data-save="'+r.id+'" title="'+txt+'" aria-pressed="'+ok+'" aria-label="'+txt+'">'+ico('M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-5Z')+'</button>';
}
const series = n=>({'Международная Жаутыковская олимпиада':'ижо мжо izho zhautykov казахстан','Республиканская олимпиада Казахстана':'респа рк казахстан','Юниорская олимпиада Казахстана':'юниорка казахстан','Областная олимпиада Казахстана':'область казахстан','Уральский турнир юных математиков':'утюм','Санкт-Петербургская математическая олимпиада':'спбмо','Всесибирская олимпиада':'всесиб всесибирская','ВсОШ':'всеросс всероссийская олимпиада школьников вош всош','Московская математическая олимпиада':'ммо','Международная математическая олимпиада':'imo имо','Турнир городов':'тургор','Олимпиада имени Шалтая Смагулова':'смагуловская смагулов казахстан','Олимпиада Эйлера':'эйлер','Турнир имени А. П. Савина':'турсавин'})[n]||'';

const loadedPacks=new Map(),fetching=new Map();
function receivePack(i,entries){
 loadedPacks.set(i,entries);
 if(loadedPacks.size>12)loadedPacks.delete(loadedPacks.keys().next().value);
}
async function loadPicture(key){
 const i=packIndex[key];
 if(!Number.isInteger(i))throw new Error('Нет изображения '+key);
 if(!loadedPacks.has(i)){
  if(!fetching.has(i)){
   const pending=new Promise((ok,fail)=>{
    const el=document.createElement('script');
    el.src='./media/p'+String(i).padStart(3,'0')+'.js?v='+packHashes[i];
    el.onload=()=>{el.remove();loadedPacks.has(i)?ok():fail(new Error(key))};
    el.onerror=()=>{el.remove();fail(new Error(key))};
    document.head.appendChild(el);
   }).finally(()=>fetching.delete(i));
   fetching.set(i,pending);
  }
  await fetching.get(i);
 }
 const data=loadedPacks.get(i)?.[key];
 if(!data)throw new Error(key);
 return 'data:image/webp;base64,'+data;
}
async function fillImage(img){
 if(!img.isConnected||img.dataset.busy)return;
 img.dataset.busy='1';img.classList.remove('retry');
 try{
  img.src=await loadPicture(img.dataset.pic);
  await img.decode();img.classList.remove('pending');
 }catch{
  if(img.isConnected){img.classList.add('retry');img.alt='Загрузить ещё раз';img.removeAttribute('src');}
 }finally{delete img.dataset.busy}
}
const look=new IntersectionObserver(items=>{
 for(const item of items){
  if(item.isIntersecting){
   look.unobserve(item.target);fillImage(item.target);
  }
 }
},{rootMargin:'500px 0px'});
function watchImages(){
 look.disconnect();
 document.querySelectorAll('img[data-pic]:not([src]):not(.retry)').forEach(im=>look.observe(im));
}
document.addEventListener('click',e=>{
 if(e.target.matches('img[data-pic].pending')){
  e.stopImmediatePropagation();
  if(e.target.matches('.retry'))fillImage(e.target);
 }
},true);

function photoCard(r,tag,related){
 const refs=r.refs.map(([nm,info,link,note])=>'<div class="ref">'+(link&&link.startsWith('https://')?'<a target="_blank" rel="noopener noreferrer" href="'+esc(link)+'">':'')+'<strong>'+esc(nm)+'</strong>'+(info?' · '+esc(info):'')+(link&&link.startsWith('https://')?' ↗</a>':'')+(note?'<div class="variant">'+esc(note)+'</div>':'')+'</div>').join('');
 const scan=(src,alt)=>'<img decoding="async" class="scan pending" alt="'+esc(alt)+'" data-pic="'+esc(src)+'">';
 const support=(r.needs||[]).map(id=>db.tasks.find(x=>x.id===id)).filter(Boolean).map(item=>item.reviewed||item.textSolution||item.corrected09?'<p><a class="link" href="#card/'+item.id+'">Опорная задача · '+esc(item.title)+'</a></p>':'<details class="lemma"><summary>Опорная задача '+esc(item.id)+' · '+esc(item.main)+'</summary>'+(item.typed?'<p>'+fmt(item.q)+'</p>':'')+scan(item.condition,'Условие '+item.id)+'<details><summary>Показать её решение</summary>'+scan(item.solution,'Решение '+item.id)+'</details></details>').join('');
 const caption=r.method==='opening'?'Первый шаг':r.method==='book'?'Подсказка автора':'Подсказка';
 const buttons=(src,sol)=>'<button class="action" data-image="'+src+'">'+ico('M9 9h12v12H9zM3 16H3V3h13v2')+'Копировать '+(sol?'решение':'условие')+'</button><button class="action" data-dl="'+src+'">Скачать PNG</button>';
 const image=scan(r.condition,'Исходное условие '+r.id);
 const original=r.corrected09?'':r.scanRequired||!r.typed?image:'<details class="original"><summary>Скан условия</summary>'+image+'</details>';
 return '<article class="task batch photo" id="task-'+r.id+'"><div class="head">'+tag+'<span class="rank">'+dots([r])+'Уровень '+r.level+'/5</span>'+mark(r)+'</div>'+refs+(r.context?'<p class="precond">'+fmt(r.context)+'</p>':'')+
 (r.typed?'<p class="textline">'+fmt(r.q)+'</p>':'')+(r.fig?'<div class="drawing p10-figure">'+r.fig+'</div>':'')+(r.scanNote?'<p class="scan-note">'+fmt(r.scanNote)+'</p>':'')+original+
 hintPanel(r,caption)+'<details><summary>Решение</summary>'+(r.textSolution?'<p>'+fmt(r.textSolution)+'</p>'+(r.answer?'<p><b>Ответ. </b>'+fmt(r.answer)+'</p>':''):scan(r.solution,'Разбор задачи '+r.id))+(r.nextHint&&r.figure?solutionPreview(r):'')+more17(r)+original10(r)+support+'<p class="small">'+proofLabel(r)+(needsScan(r)?' · скан':'')+'</p>'+(related?'<p class="small">Связанные темы · '+related+'</p>':'')+'<div class="tools">'+(r.textSolution?'<button class="action" data-sol="'+r.id+'">Скопировать решение</button>':buttons(r.solution,true))+'</div></details><div class="tools">'+pickBtn(r)+'<button class="action" data-copy="'+r.id+'">Условие · LaTeX</button><button class="action" data-share="'+r.id+'">Ссылка</button>'+(r.corrected09?'':'<button class="action" data-dl="'+esc(r.condition)+'">Скачать скан</button>')+'<span class="code">'+r.id+'</span></div></article>'
}
async function asPNG(key){
 const img=new Image();img.src=await loadPicture(key);await img.decode();
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 const r=db.tasks.find(x=>x.condition===key),lines=[];
 ctx.font='25px Georgia';if(r?.context){let s='';for(const w of r.context.split(' ')){if(ctx.measureText(s+' '+w).width>img.width){lines.push(s);s=''}s+=(s?' ':'')+w}lines.push(s)}
 const dh=lines.length*36;canvas.width=img.width+32;canvas.height=img.height+dh+32;ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='black';ctx.font='25px Georgia';lines.forEach((s,i)=>ctx.fillText(s,16,40+i*36));ctx.drawImage(img,16,16+dh);
 return new Promise((ok,no)=>canvas.toBlob(x=>x?ok(x):no(),'image/png'));
}
function downloadPNG(blob,key){
 const href=URL.createObjectURL(blob),a=document.createElement('a');a.href=href;a.download=key.split('/').pop().replace('.webp','.png');a.click();setTimeout(()=>URL.revokeObjectURL(href),30000)
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button[data-image],button[data-dl]');if(!b)return;
 const key=b.dataset.image||b.dataset.dl,binary=asPNG(key);
 if(b.dataset.dl){try{downloadPNG(await binary,key)}catch{notice('Не удалось получить рисунок. Повторите загрузку.')}return}
 try{await navigator.clipboard.write([new ClipboardItem({'image/png':binary})]);notice('Изображение скопировано')}
 catch{try{downloadPNG(await binary,key);notice('Сохранено в PNG.')}catch{notice('Не удалось получить рисунок.')}}
});
const zoom=$('#zoom');
document.addEventListener('click',e=>{if(e.target.matches('img.scan')){const i=zoom.querySelector('img');i.src=e.target.src;i.alt=e.target.alt;i.classList.remove('enlarged');i.title='Нажмите, чтобы изменить масштаб';zoom.showModal();zoom.scrollTop=0;zoom.scrollLeft=0}});
zoom.onclick=e=>{if(e.target===zoom||e.target.matches('button'))zoom.close();else if(e.target.matches('img')){e.target.classList.toggle('enlarged');zoom.scrollLeft=0;zoom.scrollTop=0}};


function solutionPreview(r){
 const [svg]=solutionFigures[r.figure];
 const title=r.caption||'Чертёж к задаче '+r.id;
 return '<figure class="solution-figure"><img decoding="async" src="data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)+'" alt="'+esc(title)+'"><figcaption>'+(r.caption?esc(title)+(/[.!?]$/.test(title)?' ':' · '):'')+'<button class="link" data-tikz="'+r.figure+'">Копировать TikZ</button></figcaption></figure>';
}
function workedCard(r,tag,related,refs,art){
 const changes=r.originalQ?'<details><summary>Исходная формулировка</summary><p class="textline">'+fmt(r.originalQ)+'</p></details>':'';
 const info=r.note?'<p class="editor-note"><b>Примечание. </b>'+fmt(r.note)+'</p>':'';
 const answer=r.answer?'<p class="ans"><b>Ответ. </b>'+fmt(r.answer)+'</p>':'';
 const fig=r.figure?solutionPreview(r):'';
 const methods=related?'<p class="small">Связанные темы · '+related+'</p>':'';
 return '<article class="task batch archive worked" id="task-'+r.id+'"><div class="head">'+tag+'<span class="rank">'+dots([r])+'Уровень '+r.level+'/5</span>'+mark(r)+'</div>'+
 '<div class="kind full">'+(r.type?'Теория · ':'')+'С решением · выпуск '+String(r.revision08?8:r.release).padStart(2,'0')+' <span>'+proofLabel(r)+'</span></div>'+refs+
 '<p class="textline">'+fmt(r.q)+'</p>'+art+changes+
 hintPanel(r)+methods+
 '<details class="proof-body"><summary>Решение'+(r.figure?' с чертежом':'')+'</summary>'+fig+'<p class="textline">'+fmt(r.sol)+'</p>'+answer+info+more17(r)+(r.second10?'<details class="p10-alternative"><summary>Другой способ · '+esc(r.secondLabel)+'</summary><p class="textline">'+fmt(r.second10)+'</p></details>':'')+
 '<button class="action" data-sol="'+r.id+'">Скопировать решение</button></details>'+
 '<div class="tools">'+pickBtn(r)+'<button class="action" data-copy="'+r.id+'">Условие · LaTeX</button><button class="action" data-share="'+r.id+'">Ссылка</button><span class="code">'+r.id+'</span></div></article>';
}
function archiveCard(r,tag,related){
 const refs=r.refs.map(([nm,info,link])=>{
  const label='<strong>'+esc(nm)+'</strong>'+(info?' · '+esc(info):'');
  return '<div class="ref">'+(/^https?:\/\//i.test(link)?'<a href="'+esc(link)+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>':label)+'</div>'
 }).join('');
 const art=(r.art||[]).map((src,i)=>'<div class="art"><img decoding="async" class="scan pending" alt="Рисунок '+(i+1)+'" data-pic="'+esc(src)+'"><button class="action" data-dl="'+src+'">Скачать рисунок</button></div>').join('');
 if(r.release)return workedCard(r,tag,related,refs,art);
 const draft=r.state==='draft', full=r.state==='full';
 const label=r.checked?'Разбор проверен':draft?'Черновик · требуется проверка':full?(r.kind==='Вычисление'?'Решение · автоматическое вычисление':r.kind==='Разбор до вычитки'?'С решением · до вычитки':'С решением'):'Без полного решения';
 const answer=r.answer?'<p class="ans"><b>Ответ. </b>'+fmt(r.answer)+'</p>':'';
 const reveal=r.sol?'<details><summary>'+(draft?'Открыть непроверенный разбор':'Решение')+'</summary><p class="textline">'+fmt(r.sol)+'</p>'+answer+(r.nextHint&&r.figure?solutionPreview(r):'')+more17(r)+'</details>':answer;
 const example=r.example?'<p><button class="sampleLink" data-sample="'+r.example+'">Пример с решением по теме · '+esc(r.example)+' ↗</button></p>':'';
 return '<article class="task batch archive" id="task-'+r.id+'"><div class="head">'+tag+'<span class="rank">'+dots([r])+'Уровень '+r.level+'/5</span>'+mark(r)+'</div><div class="kind '+r.state+'">'+label+'</div>'+refs+(r.context?'<p class="precond">'+fmt(r.context)+'</p>':'')+'<p class="textline">'+fmt(r.q)+'</p>'+art+
 hintPanel(r)+(related?'<p class="small">Связанные темы · '+related+'</p>':'')+reveal+example+'<div class="tools">'+pickBtn(r)+'<button class="action" data-copy="'+r.id+'">Скопировать условие</button>'+(full?'<button class="action" data-sol="'+r.id+'">Скопировать решение</button>':'')+'<span class="code">'+r.id+'</span></div></article>'
}
const sampleBox=$('#sample'),sampleBody=$('#sampleBody');
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-sample]');
 if(b){
 const r=db.tasks.find(x=>x.id===b.dataset.sample);
 sampleBody.innerHTML=task(r,false).replace('id="task-','id="example-');
 sampleBox.showModal();watchImages();sampleBox.scrollTop=0
 }else if(e.target.closest('#backSample,#sample a')||e.target===sampleBox)sampleBox.close()
});
sampleBox.onclose=()=>{sampleBody.innerHTML=''};

function task(r,own){
 if(r.editorial04)return card04(r,own); if(r.reviewed)return lessonCard(r,own);
 const origin=r.refs.map(([name,detail,link,note])=>'<div class="ref"><a rel="noopener noreferrer" target="_blank" title="Открыть источник" href="'+esc(link)+'"><strong>'+esc(name)+'</strong> · '+esc(detail)+'</a>'+(note?'<div class="variant">'+esc(note)+'</div>':'')+'</div>').join('');
 const tag=own?'':'<a class="link" href="'+url(r.main)+'">'+esc(r.main)+'</a>';
 const related=r.extra.filter(t=>topics.includes(t)).slice(0,4).map(t=>'<a class="link" href="'+url(t)+'">'+esc(t)+'</a>').join(' · ');
 if(r.release||r.batch===3&&!r.condition)return archiveCard(r,tag,related);if(r.batch)return photoCard(r,tag,related);
 const steps=s=>s.split('\n').map(x=>'<p>'+fmt(x)+'</p>').join('');
 const fig=r.fig?'<div class="drawing">'+r.fig+'</div>':'';
 return '<article class="task" id="task-'+r.id+'"><div class="head">'+tag+ '<span class="rank">'+dots([r])+'Уровень '+r.level+'/5</span>'+mark(r)+'</div><h3 class="taskTitle">'+esc(r.title)+'</h3>'+origin+
 '<div class="statement '+(fig?'hasFig':'')+'"><p class="question">'+fmt(r.q)+'</p>'+fig+'</div>'+
 hintPanel(r)+'<details><summary>Идея и решение</summary><p class="idea">'+fmt(r.idea)+'</p>'+steps(r.sol)+(r.proofFig?'<div class="drawing">'+r.proofFig+'</div>':'')+(r.answer?'<p class="ans"><b>Ответ. </b>'+fmt(r.answer)+'</p>':'')+(r.alt?'<div class="other"><strong>'+esc(r.altlabel||'Другой способ')+'</strong>'+steps(r.alt)+'</div>':'')+
 (r.extension17?more17(r):'')+(r.prereq?'<p class="small">Что нужно знать · '+fmt(r.prereq)+'</p>':'')+(related?'<p class="small">Связанные темы · '+related+'</p>':'')+
 (r.author?'<p class="small">Автор задачи · '+esc(r.author)+'</p>':'')+'</details>'+
 '<div class="tools">'+pickBtn(r)+'<button class="action" data-copy="'+r.id+'">'+ico('M9 9h12v12H9zM5 16H3V3h13v2')+'Скопировать условие</button><button class="action" data-sol="'+r.id+'">Скопировать решение</button><span class="code">'+r.id+'</span></div></article>';
}
function gradeForStatus07(s){return s>=13&&s<=16?s-8:s>=18&&s<=20?s-9:0}
function matchesStatus(r){
 switch(statusFilter){
 case 1:return r.state==='full';
 case 2:return r.state!=='full';
 case 3:return r.state==='draft';
 case 4:return !!r.release;
 case 5:return !!r.release&&!!r.figure;
 case 6:return r.release===3;
 case 7:return !!r.typed;
 case 9:return r.kind==='Разбор до вычитки'; case 10:return !!r.editorial04&&(!r.revision05&&!r.revision06&&!r.revision07||r.from04); case 12:return !!r.revision05; case 13:case 14:case 15:case 16:return r.courseGrade===statusFilter-8; case 17:return !!r.revision06; case 18:case 19:case 20:return r.courseGrade===statusFilter-9; case 21:return !!r.revision07; case 22:return !!r.revision08; case 23:return r.release===8; case 24:return !!r.checked; case 25:return r.release===8&&!!r.figure; case 26:return r.release===8&&r.type==='Теория'; case 27:return r.audit.math!=='checked'; case 28:return r.release===9; case 29:return r.known09||r.release===9&&r.refs.length>0; case 11:return r.transcribed||needsScan(r); case 30:return r.release===10;case 31:return !!r.refs.length;case 32:return !!r.personalHint;case 34:return r.release===12;case 33:return !!(r.fig||r.figure||r.plate10||r.art?.length||r.proofFig); case 8:return r.refs.some(ref=>ref[0]==='Международная математическая олимпиада');
 default:return true;
 }
}
function problems(mode){
 if(mode==='tasks'&&!query.value.trim()&&location.hash.split('/')[1]==='archive')return archive12();
 const q=norm(query.value), words=q.split(/\s+/),t=mode==='topic'?topics[idx()]:null;
 const rows=db.tasks.filter(r=>(r.state!=='draft'||statusFilter===2||statusFilter===3||mode==='saved'||q===norm(r.id))&&(!batch||[0,3,2,1,0,5][batch]===(r.batch||0))&&matchesStatus(r)&&(mode!=='saved'||saved.has(r.id))&&(!t||r.main===t)&&(!level||level===r.level)&&(!source||r.refs.some(a=>a[0]===sources[source]))&&(!q||searchCard(r,words)));
 rows.sort((a,b)=>(gradeForStatus07(statusFilter)?a.courseWeek-b.courseWeek:0)||a.level-b.level||(t&&editions.has(t)?(a.number??Infinity)-(b.number??Infinity):q?Number(!!b.reviewed)-Number(!!a.reviewed):0));
 const title=q?'Результаты поиска':mode==='saved'?'Избранное':statusFilter===4?'Новые разборы':statusFilter===5?'Новые разборы с чертежами':statusFilter===6?'Разборы · выпуск 03':statusFilter===7?'Оцифрованные условия':statusFilter===8?'IMO и шорт-лист':statusFilter===9?'До вычитки':statusFilter===10?'Выпуск 04':statusFilter===12?'Выпуск 05':statusFilter===17?'Выпуск 06':statusFilter===21?'Выпуск 07':statusFilter===22?'Выпуск 08':statusFilter===23?'Новые решения · 08':statusFilter===24?'Проверенные разборы':statusFilter===25?'Чертежи · выпуск 08':statusFilter===26?'Теория · выпуск 08':statusFilter===27?'Ожидают проверки':statusFilter===28?'Выпуск 09':statusFilter===29?'Новые олимпиады · 09':statusFilter===30?'Олимпиадные задачи · выпуск 10':statusFilter===31?'Задачи олимпиад':statusFilter===32?'Задачи с подсказкой':statusFilter===34?'Новые олимпиады · выпуск 12':statusFilter===33?'Задачи с рисунком':gradeForStatus07(statusFilter)?gradeForStatus07(statusFilter)+' класс · 32 недели':statusFilter===11?'Решения со сканов · выпуск 10':statusFilter===2?'Без полного решения':'Все задачи';
 const h=t?theory(t):(q&&mode!=='saved'?shelf(-1,q):'')+'<h2>'+title+'</h2>';
 const available=new Set(db.tasks.filter(r=>(mode!=='saved'||saved.has(r.id))&&(!t||r.main===t)).flatMap(r=>r.refs.map(x=>x[0])));
 const pick=available.size||source?'<select id="source" aria-label="Олимпиада">'+sources.map((s,i)=>i===0||available.has(s)||i===source?'<option value="'+i+'" '+(source===i?'selected':'')+'>'+esc(i===0?'Фильтр по олимпиаде':s)+'</option>':'').join('')+'</select>':'';
 const opts=editions.has(t)?'<div class="opts"><strong>'+count(rows.length)+'</strong>'+select('level',levels,level,'Сложность')+pick+'<button class="action" data-show-sheet>Подборка · '+sheet.length+'</button></div>':'<div class="opts"><strong>'+count(rows.length)+'</strong>'+statusSelect10(['Все материалы','С решением','Без полного решения','Черновики','Все новые разборы','Новые с чертежом','Выпуск 03','Оцифрованные условия','IMO и шорт-лист','До вычитки','Выпуск 04','Выпуск 10 · со скана в текст','Выпуск 05',...[5,6,7,8].map(g=>g+' класс · 32 недели'),'Выпуск 06',...[9,10,11].map(g=>g+' класс · 32 недели'),'Выпуск 07','Выпуск 08','Новые решения · 08','Проверенные разборы','Чертежи · выпуск 08','Теория · выпуск 08','Ожидают проверки','Выпуск 09','Новые олимпиады · 09','Новые олимпиады · 10','Все олимпиады','С подсказкой','С рисунком','Новые олимпиады · 12'],statusFilter)+select('batch',batchLabels,batch,'Подборка')+select('level',levels,level,'Сложность')+pick+'<button class="action" data-show-sheet>Подборка · '+sheet.length+'</button></div>';
 const finished=mode==='tasks'&&(statusFilter===2||statusFilter===9)&&!db.tasks.some(r=>statusFilter===2?r.state!=='full':r.kind==='Разбор до вычитки');
 const empty=mode==='tasks'&&statusFilter===27&&!db.tasks.some(t=>t.audit.math!=='checked')?'<p>Все разборы проверены.</p><a class="link" href="#tasks/checked">К проверенным задачам</a>':finished?'<p>'+(statusFilter===2?'У каждой карточки есть решение или разбор. Рисунки сохранены в карточках.':'Все разборы из очереди прошли вычитку.')+'</p><a class="link" href="#tasks/solutions08">Открыть новые решения</a>':mode==='saved'&&!saved.size?'<p>Отмечайте задачи значком закладки. Они сохранятся в этом браузере.</p><a class="link" href="#tasks">Посмотреть задачи</a>':'<p>Задач по этим условиям пока нет.</p><button class="link" id="reset">Сбросить фильтры</button>';
 return '<section class="read">'+h+(t?links09(idx()):mode==='tasks'?'<div class="p9-switch"><a href="#tasks/olymp12">Новые олимпиады</a><a href="#tasks/archive/papers">Олимпиады целиком</a><a href="#tasks/archive">Мировой архив</a><a href="#tasks/competitions">Все олимпиады в банке</a><a href="#tasks/transcribed">Со скана в текст</a><a href="#tasks/olymp09">Олимпиады · 09</a><a href="#tasks/checked">Проверенные решения</a></div>':'')+(mode==='saved'&&saved.size?'<p class="muted">Сохранено в этом браузере</p>':'')+opts+(rows.length?rows.slice(0,limit).map(r=>task(r,t)).join(''):'<div class="empty">'+empty+'</div>')+(rows.length>limit?'<div class="tagline"><button id="more" class="action primary">Показать ещё '+Math.min(rows.length-limit,15)+'</button><span class="small">Показано '+limit+' из '+rows.length+'</span></div>':'')+(editions.has(t)||rows.slice(0,limit).some(r=>r.reviewed)?toolbar():'')+'</section>';
}
function plan(){
 if(window.olympRoadmap&&window.omSheets)return courseView();
 const buttons=Array.from({length:7},(_,i)=>'<button data-grade="'+(i+5)+'" class="pill '+(grade===i+5?'on':'')+'">'+(i+5)+' класс</button>').join('');
 const blocks=db.plan.filter(x=>x.grade===grade).map(x=>'<article class="lesson"><h3><span>'+x.block+'</span>'+esc(x.title)+'</h3><p>'+esc(x.goal)+'</p><p><b>'+(advanced?'Углубление':'Базовый маршрут')+'. </b>'+esc(advanced?x.strong:x.base)+'</p><p class="review"><b>Повторение. </b>'+esc(x.repeat)+'</p>'+planRef(x)+'</article>'+(x.block%2===0?'<div class="details"><h3>Тренировочная олимпиада № '+(x.block/2)+'</h3><p class="small">Выберите две новые задачи из последних двух тем, одну на повторение и одну на самостоятельный поиск идеи. На следующей встрече разберите решения.</p><a class="link" href="#tasks">Перейти к подбору задач</a></div>':'')).join('');
 const rhythm=['За встречу разберите 3–4 опорные задачи. На неделю предложите от 7 задач, включая две на повторение.','На первой встрече введите метод, на второй разберите самостоятельные решения и вариации. После каждой встречи предложите 4–5 задач.','Разделите неделю на разбор нового метода, самостоятельную практику и смешанный мини-тур. Между встречами давайте по 3–5 задач.'];
 return '<section class="read"><h2>Программа по классам</h2><div class="tagline">'+buttons+'</div><div class="tagline">'+select('route',['Базовый маршрут','Углублённый маршрут'],Number(advanced),'Маршрут')+select('freq',['1 занятие в неделю','2 занятия в неделю','3 занятия в неделю'],freq-1,'Частота занятий')+'</div><p>'+rhythm[freq-1]+'</p>'+blocks+'</section>';
}
function notice(msg){clearTimeout(timer);$('#notice').textContent=msg;timer=setTimeout(()=>$('#notice').textContent='',2400)}
function draw(){
 const p=query.value.trim()&&page()!=='saved'?'search':page();
 $('#total').textContent=saved.size;
 $('#hero').hidden=['plan','program','work','topic','card','week','sheet','test'].includes(page());
 document.querySelectorAll('header a:not(.logo)').forEach(a=>a.classList.toggle('active',a.hash==='#'+(p==='topic'?'topics':p==='search'?'tasks':['sheet','test','week','program','work'].includes(p)?'plan':p)));
 main.innerHTML=p==='card'?single():['sheet','test','week'].includes(p)?assignment():p==='work'?work09():p==='program'||p==='plan'&&!location.hash.split('/')[1]?program09():p==='plan'?'<section class="read">'+tabs09(grade,'old')+'</section>'+plan():['tasks','saved','topic','search'].includes(p)?problems(p):catalog();
 decorate04(p);watchImages();
 document.title=(main.querySelector('h2')?.textContent&&p!=='topics'?main.querySelector('h2').textContent:'Олимпиадная математика')+' · ОлимпМат';
}
function reset(){level=source=0;limit=15;query.value='';draw()}
function routeFilter(){
 return location.hash==='#tasks/olymp12'?34:location.hash==='#tasks/competitions'?31:location.hash==='#tasks/hints'?32:location.hash==='#tasks/drawings'?33:location.hash==='#tasks/new'?4:location.hash==='#tasks/figures'?5:location.hash==='#tasks/03'?6:location.hash==='#tasks/text'?7:location.hash==='#tasks/imo'?8:location.hash==='#tasks/proof'?9:location.hash==='#tasks/04'?10:location.hash==='#tasks/scans'||location.hash==='#tasks/transcribed'?11:location.hash==='#tasks/olymp10'||location.hash==='#tasks/10'?30:location.hash==='#tasks/05'?12:location.hash==='#tasks/06'?17:location.hash==='#tasks/07'?21:location.hash==='#tasks/08'?22:location.hash==='#tasks/solutions08'?23:location.hash==='#tasks/checked'?24:location.hash==='#tasks/missing'?2:location.hash==='#tasks/figures08'?25:location.hash==='#tasks/theory08'?26:location.hash==='#tasks/unmarked'?27:location.hash==='#tasks/09'?28:location.hash==='#tasks/olymp09'?29:/^#tasks\/year(?:[5-9]|10|11)$/.test(location.hash)?yearStatus07(Number(location.hash.slice(11))):0;
}
function navigate(){if(basket.open)basket.close();if(sampleBox.open)sampleBox.close();if(zoom.open)zoom.close();rememberCourse();batch=0;statusFilter=routeFilter();if(restoreList04())return;reset();scrollTo(0,0);toModule()}
addEventListener('hashchange',navigate);
query.oninput=()=>{limit=15;draw()};
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)&&!$('#hero').hidden){e.preventDefault();query.focus();query.scrollIntoView({block:'center'})}
 if(e.key==='Escape'&&query.value&&!document.querySelector('dialog[open]')){reset();query.focus()}
});
document.addEventListener('change',e=>{
 const id=e.target.id,v=Number(e.target.value);
 if(id==='section'){location.hash='topics'+(v?'/'+(v-1):'');return}
 if(id==='statusFilter'){
 statusFilter=v;
 if(page()==='tasks')history.replaceState(null,'',v===4?'#tasks/new':v===5?'#tasks/figures':v===6?'#tasks/03':v===7?'#tasks/text':v===8?'#tasks/imo':v===9?'#tasks/proof':v===10?'#tasks/04':v===11?'#tasks/transcribed':v===30?'#tasks/olymp10':v===31?'#tasks/competitions':v===32?'#tasks/hints':v===34?'#tasks/olymp12':v===33?'#tasks/drawings':v===12?'#tasks/05':v===17?'#tasks/06':v===21?'#tasks/07':v===22?'#tasks/08':v===23?'#tasks/solutions08':v===24?'#tasks/checked':v===25?'#tasks/figures08':v===26?'#tasks/theory08':v===27?'#tasks/unmarked':v===28?'#tasks/09':v===29?'#tasks/olymp09':v===2?'#tasks/missing':v>=18&&v<=20?'#tasks/year'+(v-9):v>=13&&v<=16?'#tasks/year'+(v-8):'#tasks');
}else if(id==='batch')batch=v;else if(id==='source')source=v;else if(id==='level')level=v;else if(id==='freq')freq=v+1;else if(id==='route')advanced=!!v;else return;
 if(id==='freq'||id==='route')setCourse();limit=15;draw();$('#'+id)?.focus({preventScroll:true})
});
document.addEventListener('click',async e=>{
 const a=e.target.closest('a');
 if(a&&a.getAttribute('href')?.startsWith('#')&&a.hash===location.hash){e.preventDefault();navigate();return}
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(b.id==='reset'){batch=statusFilter=0;if(page()==='tasks')history.replaceState(null,'','#tasks');reset()};
 if(b.id==='more'){const old=limit,opened=rememberOpen04();limit+=15;draw();reopen04(opened);document.querySelectorAll('.task')[old]?.querySelector('a,button')?.focus({preventScroll:true})}
 if(d.grade){grade=+d.grade;setCourse(true);draw()}
 if(d.save){
 const id=d.save;
 if(saved.has(id))saved.delete(id);else saved.add(id);
 try{localStorage.setItem(savedKey,JSON.stringify([...saved]));notice(saved.has(id)?'Добавлено в избранное':'Удалено из избранного')}catch{notice('Избранное доступно до обновления страницы')}
 $('#total').textContent=saved.size;
 if(page()==='saved')draw();else b.outerHTML=mark(db.tasks.find(x=>x.id===id));
 }
 if(d.copy||d.sol){
 const r=db.tasks.find(x=>x.id===(d.copy||d.sol));
 const value=d.copy?(r.context?r.context+' ':'')+r.q:(r.textSolution||r.sol)+(r.alt?'\n\nДругой способ. '+r.alt:'')+(r.answer?'\nОтвет. '+r.answer:'');
 try{await navigator.clipboard.writeText(value);notice('Скопировано')}catch{prompt('Скопируйте текст',value)}
 }
});
rememberCourse();statusFilter=routeFilter();
$('#info').innerHTML=['5–11 классы',ntext(Object.keys(release9.book).length,'листок','листка','листков'),ntext(topics.length,'тема','темы','тем'),count(db.tasks.length)+' с решениями'].join('<i></i>');
draw();

toModule();
