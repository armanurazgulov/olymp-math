'use strict';
if(typeof db==='undefined'||db.tasks.length!==11932||Object.keys(db.math).length!==9192||Object.keys(packIndex).length!==8598){
 document.querySelector('#main').innerHTML='<p>Не удалось загрузить весь каталог. Проверьте подключение и <a href="./index.html">откройте его заново</a>.</p>';
 throw new Error('Incomplete catalog');
}

const $=s=>document.querySelector(s), main=$('#main'), query=$('#query');
const sections=Object.keys(db.groups),topics=Object.keys(db.theory);
const byTopic=new Map(topics.map(t=>[t,[]]));db.tasks.forEach(r=>byTopic.get(r.main).push(r));const list=topic=>byTopic.get(topic)||[];
const tasksIn=s=>db.tasks.filter(r=>r.sec===s);
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fmt=s=>String(s||'').split('$').map((x,i)=>i%2?(db.math[x]||esc(x)):esc(x)).join('');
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
let statusFilter=0;let batch=0;let saved=new Set(), timer,limit=15,level=0,source=0,grade=7,advanced=false,freq=2;
try{saved=new Set(JSON.parse(localStorage.getItem(savedKey)||'[]').filter(id=>db.tasks.some(x=>x.id===id)))}catch{}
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
 return '<div class="layout"><aside><div class="label">Разделы</div>'+nav+'</aside><div style="min-width:0">'+select('section',['Все разделы',...sections],cur+1,'Раздел','mobile')+blocks+'<p class="muted" style="margin-top:24px">Синие точки показывают, какие уровни сложности от 1 до 5 есть в теме.</p></div></div>';
}
const back='<a href="#topics">Каталог тем</a>';
function theory(t){
 const a=db.theory[t],s=list(t)[0].sec;
 return '<div class="breadcrumb">'+back+chev+'<a href="#topics/'+sections.indexOf(s)+'">'+esc(s)+'</a></div><h2 class="big">'+esc(t)+'</h2><div class="details"><h3>Теория</h3><p>'+fmt(a[0])+'</p><details><summary>Обоснование и комментарий преподавателю</summary><p>'+fmt(a[1])+'</p>'+(a[2]?'<p><strong>На занятии. </strong>'+fmt(a[2])+'</p>':'')+'</details></div>';
}
function mark(r){
 const ok=saved.has(r.id),txt=ok?'Убрать из избранного':'В избранное';
 return '<button class="mark '+(ok?'selected':'')+'" data-save="'+r.id+'" title="'+txt+'" aria-pressed="'+ok+'" aria-label="'+txt+'">'+ico('M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-5Z')+'</button>';
}
const series = n=>({'Уральский турнир юных математиков':'утюм','Санкт-Петербургская математическая олимпиада':'спбмо','Всесибирская олимпиада':'всесиб всесибирская','ВсОШ':'всеросс всероссийская олимпиада школьников вош всош','Московская математическая олимпиада':'ммо','Международная математическая олимпиада':'imo имо','Турнир городов':'тургор','Олимпиада имени Шалтая Смагулова':'смагуловская смагулов','Олимпиада Эйлера':'эйлер','Турнир имени А. П. Савина':'турсавин'})[n]||'';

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
 const refs=r.refs.map(([nm,info,link,note])=>'<div class="ref"><strong>'+esc(nm)+'</strong>'+(info?' · '+esc(info):'')+(note?'<div class="variant">'+esc(note)+'</div>':'')+'</div>').join('');
 const scan=(src,alt)=>'<img decoding="async" class="scan pending" alt="'+esc(alt)+'" data-pic="'+esc(src)+'">';
 const support=(r.needs||[]).map(id=>db.tasks.find(x=>x.id===id)).map(item=>'<details class="lemma"><summary>Опорная задача '+esc(item.id)+' · '+esc(item.main)+'</summary>'+scan(item.condition,'Условие '+item.id)+'<details><summary>Показать её решение</summary>'+scan(item.solution,'Решение '+item.id)+'</details></details>').join('');
 const caption=({opening:'Первый шаг',method:'Приём темы',book:'Подсказка автора'})[r.method]||'Подсказка';
 const buttons=(src,sol)=>'<button class="action" data-image="'+src+'">'+ico('M9 9h12v12H9zM3 16H3V3h13v2')+'Копировать '+(sol?'решение':'условие')+'</button><button class="action" data-dl="'+src+'">Скачать PNG</button>';
 return '<article class="task batch" id="task-'+r.id+'"><div class="head">'+tag+'<span class="rank">'+dots([r])+'Уровень '+r.level+'/5</span>'+mark(r)+'</div><h3 class="taskTitle">'+esc(r.title)+'</h3>'+refs+(r.context?'<p class="precond">'+esc(r.context)+'</p>':'')+scan(r.condition,r.q)+
 '<details><summary>'+caption+'</summary><p>'+esc(r.hint)+'</p></details><details><summary>Решение</summary>'+scan(r.solution,'Разбор задачи '+r.id)+support+(r.textSolution?'<p>'+fmt(r.textSolution)+'</p>':'')+(related?'<p class="small">Связанные темы · '+related+'</p>':'')+'<div class="tools">'+buttons(r.solution,true)+'</div></details><div class="tools">'+buttons(r.condition,false)+'<span class="code">'+r.id+'</span></div></article>'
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
document.addEventListener('click',e=>{if(e.target.matches('img.scan')){const i=zoom.querySelector('img');i.src=e.target.src;i.alt=e.target.alt;zoom.showModal();zoom.scrollTop=0;zoom.scrollLeft=0}});
zoom.onclick=e=>{if(e.target===zoom||e.target.matches('button'))zoom.close()};


function archiveCard(r,tag,related){
 const refs=r.refs.map(([nm,info])=>'<div class="ref"><strong>'+esc(nm)+'</strong>'+(info?' · '+esc(info):'')+'</div>').join('');
 const art=(r.art||[]).map((src,i)=>'<div class="art"><img decoding="async" class="scan pending" alt="Рисунок '+(i+1)+'" data-pic="'+esc(src)+'"><button class="action" data-dl="'+src+'">Скачать рисунок</button></div>').join('');
 const draft=r.state==='draft', full=r.state==='full';
 const label=draft?'Черновик · требуется проверка':full?(r.kind==='Вычисление'?'Решение · автоматическое вычисление':'С решением'):'Приём темы · без решения';
 const answer=r.answer?'<p class="ans"><b>Ответ. </b>'+fmt(r.answer)+'</p>':'';
 const reveal=r.sol?'<details><summary>'+(draft?'Открыть непроверенный разбор':'Решение')+'</summary><p class="textline">'+fmt(r.sol)+'</p>'+answer+'</details>':answer;
 const example=r.example?'<p><button class="sampleLink" data-sample="'+r.example+'">Пример с решением по теме · '+esc(r.example)+' ↗</button></p>':'';
 return '<article class="task batch archive" id="task-'+r.id+'"><div class="head">'+tag+'<span class="rank">'+dots([r])+'Уровень '+r.level+'/5</span>'+mark(r)+'</div><div class="kind '+r.state+'">'+label+'</div>'+refs+(r.context?'<p class="precond">'+fmt(r.context)+'</p>':'')+'<p class="textline">'+fmt(r.q)+'</p>'+art+
 '<details><summary>'+(full&&r.kind==='Редакторское решение'?'Подсказка':'Приём темы')+'</summary><p>'+fmt(r.hint)+'</p>'+(related?'<p class="small">Связанные темы · '+related+'</p>':'')+'</details>'+reveal+example+'<div class="tools"><button class="action" data-copy="'+r.id+'">Скопировать условие</button>'+(full?'<button class="action" data-sol="'+r.id+'">Скопировать решение</button>':'')+'<span class="code">'+r.id+'</span></div></article>'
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
 const origin=r.refs.map(([name,detail,link,note])=>'<div class="ref"><a rel="noopener noreferrer" target="_blank" title="Открыть источник" href="'+esc(link)+'"><strong>'+esc(name)+'</strong> · '+esc(detail)+'</a>'+(note?'<div class="variant">'+esc(note)+'</div>':'')+'</div>').join('');
 const tag=own?'':'<a class="link" href="'+url(r.main)+'">'+esc(r.main)+'</a>';
 const related=r.extra.filter(t=>topics.includes(t)).slice(0,4).map(t=>'<a class="link" href="'+url(t)+'">'+esc(t)+'</a>').join(' · ');
 if(r.batch===3&&!r.condition)return archiveCard(r,tag,related);if(r.batch)return photoCard(r,tag,related);
 const steps=s=>s.split('\n').map(x=>'<p>'+fmt(x)+'</p>').join('');
 const fig=r.fig?'<div class="drawing">'+r.fig+'</div>':'';
 return '<article class="task" id="task-'+r.id+'"><div class="head">'+tag+ '<span class="rank">'+dots([r])+'Уровень '+r.level+'/5</span>'+mark(r)+'</div><h3 class="taskTitle">'+esc(r.title)+'</h3>'+origin+
 '<div class="statement '+(fig?'hasFig':'')+'"><p class="question">'+fmt(r.q)+'</p>'+fig+'</div>'+
 '<details><summary>Подсказка</summary><p>'+fmt(r.hint)+'</p></details><details><summary>Идея и решение</summary><p class="idea">'+fmt(r.idea)+'</p>'+steps(r.sol)+(r.proofFig?'<div class="drawing">'+r.proofFig+'</div>':'')+(r.answer?'<p class="ans"><b>Ответ. </b>'+fmt(r.answer)+'</p>':'')+(r.alt?'<div class="other"><strong>'+esc(r.altlabel||'Другой способ')+'</strong>'+steps(r.alt)+'</div>':'')+
 (r.prereq?'<p class="small">Что нужно знать · '+fmt(r.prereq)+'</p>':'')+(related?'<p class="small">Связанные темы · '+related+'</p>':'')+
 (r.author?'<p class="small">Автор задачи · '+esc(r.author)+'</p>':'')+'</details>'+
 '<div class="tools"><button class="action" data-copy="'+r.id+'">'+ico('M9 9h12v12H9zM5 16H3V3h13v2')+'Скопировать условие</button><button class="action" data-sol="'+r.id+'">Скопировать решение</button><span class="code">'+r.id+'</span></div></article>';
}
function problems(mode){
 const q=norm(query.value), words=q.split(/\s+/),t=mode==='topic'?topics[idx()]:null;
 const rows=db.tasks.filter(r=>(!batch||[0,3,2,1,0][batch]===(r.batch||0))&&(!statusFilter||r.state===['','full','method','draft'][statusFilter])&&(mode!=='saved'||saved.has(r.id))&&(!t||r.main===t)&&(!level||level===r.level)&&(!source||r.refs.some(a=>a[0]===sources[source]))&&(!q||words.every(w=>norm([r.title,r.main,r.sec,r.id,r.q,r.hint,r.idea,r.author,...r.extra,...r.refs.map(x=>x[0]+' '+x[1]+' '+series(x[0]))].join(' ')).includes(w))));
 if(!t)rows.sort((a,b)=>a.level-b.level);
 const title=q?'Результаты поиска':mode==='saved'?'Избранное':'Все задачи';
 const h=t?theory(t):'<h2>'+title+'</h2>';
 const available=new Set(db.tasks.filter(r=>(mode!=='saved'||saved.has(r.id))&&(!t||r.main===t)).flatMap(r=>r.refs.map(x=>x[0])));
 const pick=available.size||source?'<select id="source" aria-label="Олимпиада">'+sources.map((s,i)=>i===0||available.has(s)||i===source?'<option value="'+i+'" '+(source===i?'selected':'')+'>'+esc(i===0?'Фильтр по олимпиаде':s)+'</option>':'').join('')+'</select>':'';
 const opts='<div class="opts"><strong>'+count(rows.length)+'</strong>'+select('statusFilter',['Все материалы','С решением','Только приём','Черновики'],statusFilter,'Наличие решения')+select('batch',['Весь каталог','Из архива · 7 769','Подборка 3 000','Первая 1 000','Первые 163'],batch,'Подборка')+select('level',levels,level,'Сложность')+pick+'</div>';
 const empty=mode==='saved'&&!saved.size?'<p>Отмечайте задачи значком закладки. Они сохранятся в этом браузере.</p><a class="link" href="#tasks">Посмотреть задачи</a>':'<p>Задач по этим условиям пока нет.</p><button class="link" id="reset">Сбросить фильтры</button>';
 return '<section class="read">'+h+(mode==='saved'&&saved.size?'<p class="muted">Сохранено в этом браузере</p>':'')+opts+(rows.length?rows.slice(0,limit).map(r=>task(r,t)).join(''):'<div class="empty">'+empty+'</div>')+(rows.length>limit?'<div class="tagline"><button id="more" class="action primary">Показать ещё '+Math.min(rows.length-limit,15)+'</button><span class="small">Показано '+limit+' из '+rows.length+'</span></div>':'')+'</section>';
}
function plan(){
 const buttons=Array.from({length:7},(_,i)=>'<button data-grade="'+(i+5)+'" class="pill '+(grade===i+5?'on':'')+'">'+(i+5)+' класс</button>').join('');
 const blocks=db.plan.filter(x=>x.grade===grade).map(x=>'<article class="lesson"><h3><span>'+x.block+'</span>'+esc(x.title)+'</h3><p>'+esc(x.goal)+'</p><p><b>'+(advanced?'Углубление':'Базовый маршрут')+'. </b>'+esc(advanced?x.strong:x.base)+'</p><p class="review"><b>Повторение. </b>'+esc(x.repeat)+'</p></article>'+(x.block%2===0?'<div class="details"><h3>Тренировочная олимпиада № '+(x.block/2)+'</h3><p class="small">Выберите две новые задачи из последних двух тем, одну на повторение и одну на самостоятельный поиск идеи. На следующей встрече разберите решения.</p><a class="link" href="#tasks">Перейти к подбору задач</a></div>':'')).join('');
 const rhythm=['За встречу разберите 3–4 опорные задачи. На неделю предложите от 7 задач, включая две на повторение.','На первой встрече введите метод, на второй разберите самостоятельные решения и вариации. После каждой встречи предложите 4–5 задач.','Разделите неделю на разбор нового метода, самостоятельную практику и смешанный мини-тур. Между встречами давайте по 3–5 задач.'];
 return '<section class="read"><h2>Программа по классам</h2><div class="tagline">'+buttons+'</div><div class="tagline">'+select('route',['Базовый маршрут','Углублённый маршрут'],Number(advanced),'Маршрут')+select('freq',['1 занятие в неделю','2 занятия в неделю','3 занятия в неделю'],freq-1,'Частота занятий')+'</div><p>'+rhythm[freq-1]+'</p>'+blocks+'</section>';
}
function notice(msg){clearTimeout(timer);$('#notice').textContent=msg;timer=setTimeout(()=>$('#notice').textContent='',2400)}
function draw(){
 const p=query.value.trim()?'search':page();
 $('#total').textContent=saved.size;
 $('#hero').hidden=['plan','topic'].includes(page());
 document.querySelectorAll('header a:not(.logo)').forEach(a=>a.classList.toggle('active',a.hash==='#'+(p==='topic'?'topics':p==='search'?'tasks':p)));
 main.innerHTML=p==='plan'?plan():['tasks','saved','topic','search'].includes(p)?problems(p):catalog();
 watchImages();
 document.title=(main.querySelector('h2')?.textContent&&p!=='topics'?main.querySelector('h2').textContent:'Олимпиадная математика')+' · ОлимпМат';
}
function reset(){level=source=0;limit=15;query.value='';draw()}
function navigate(){batch=statusFilter=0;reset();scrollTo(0,0)}
addEventListener('hashchange',navigate);
query.oninput=()=>{level=source=0;limit=15;draw()};
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)&&!$('#hero').hidden){e.preventDefault();query.focus();query.scrollIntoView({block:'center'})}
 if(e.key==='Escape'&&query.value&&!document.querySelector('dialog[open]')){reset();query.focus()}
});
document.addEventListener('change',e=>{
 const id=e.target.id,v=Number(e.target.value);
 if(id==='section'){location.hash='topics'+(v?'/'+(v-1):'');return}
 if(id==='statusFilter')statusFilter=v;else if(id==='batch')batch=v;else if(id==='source')source=v;else if(id==='level')level=v;else if(id==='freq')freq=v+1;else if(id==='route')advanced=!!v;else return;
 limit=15;draw();$('#'+id)?.focus({preventScroll:true})
});
document.addEventListener('click',async e=>{
 const a=e.target.closest('a');
 if(a&&a.getAttribute('href')?.startsWith('#')&&a.hash===location.hash){e.preventDefault();navigate();return}
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(b.id==='reset'){batch=statusFilter=0;reset()};
 if(b.id==='more'){limit+=15;draw()}
 if(d.grade){grade=+d.grade;draw()}
 if(d.save){
 const id=d.save;
 if(saved.has(id))saved.delete(id);else saved.add(id);
 try{localStorage.setItem(savedKey,JSON.stringify([...saved]));notice(saved.has(id)?'Добавлено в избранное':'Удалено из избранного')}catch{notice('Избранное доступно до обновления страницы')}
 $('#total').textContent=saved.size;
 if(page()==='saved'&&!query.value)draw();else b.outerHTML=mark(db.tasks.find(x=>x.id===id));
 }
 if(d.copy||d.sol){
 const r=db.tasks.find(x=>x.id===(d.copy||d.sol));
 const value=d.copy?r.q:r.sol+(r.alt?'\n\nДругой способ. '+r.alt:'')+(r.answer?'\nОтвет. '+r.answer:'');
 try{await navigator.clipboard.writeText(value);notice('Скопировано')}catch{prompt('Скопируйте текст',value)}
 }
});
$('#info').innerHTML=['5–11 классы',ntext(sections.length,'раздел','раздела','разделов'),ntext(topics.length,'тема','темы','тем'),count(db.tasks.length),db.tasks.filter(x=>x.state==='full').length+' с решением'].join('<i></i>');
draw();
