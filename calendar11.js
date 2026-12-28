// Optional calendar. Only sequence.html loads this file.
(() => {
'use strict';
const model=window.school11;
const oldProgram=program09, oldState=workState09, oldTex=tex09;
const title={d:'Входная диагностика',m:'Разнобой',c:'Тренировочная олимпиада',f:'Итоговая олимпиада',r:'Дорешивание'};
const scope=['','Основа','Расширенный','Все темы'];
const base=(g,f,t)=>`#program/${g}/route/${f}/${t}`;
const href=(s,i=s.n,key=s.key,part=s.part,plain=s.plain)=>s.root+'/'+(i+1)+'/'+(key?'teacher':'student')+'/'+part+(plain?'/plain':'');
const word=(n,a,b,c)=>ntext(n,a,b,c);
const weeks=n=>word(n,'неделя','недели','недель');
const classes=n=>word(n,'занятие','занятия','занятий');
const names=n=>word(n,'тема','темы','тем');
const route=(g,f,t)=>model.routes[g+'/'+f+'/'+t];
function parse(){
 const [p,grade,mode,freq,tier,num,role,part,style]=location.hash.split('/');
 if(p!=='#program'||mode!=='route')return null;
 const g=range09.includes(+grade)?+grade:7,f=[1,2,3].includes(+freq)?+freq:1,t=[1,2,3].includes(+tier)?+tier:f;
 const rows=route(g,f,t),n=Number(num)-1;
 const s={g,f,t,root:base(g,f,t),rows,phases:model.phases[g],split:f===1?3:5,n:-1};
 if(!Number.isInteger(n)||!rows[n])return s;
 const [kind,pn,i]=rows[n],mix=kind!=='t',items=ids(s,kind==='r'?n-1:n);
 return {...s,kind,pn,i,k:g+'-'+i,n,mix,items,split:mix?items.length:s.split,key:role==='teacher',
  part:mix?'class':['class','home'].includes(part)?part:'all',plain:!mix&&style==='plain'};
}
function ids(s,n){
 return s.rows[n][3].map(code=>{
  if(typeof code==='string')return code;
  const id=Math.floor(code/10);
  return release9.book[s.g+'-'+(id<220?id:'m'+(id-220))][code%10]
 })
}
const week=(s,n)=>1+Math.floor(n/s.f);
const label=(s,n)=>s.rows[n][0]==='t'?topics[s.rows[n][2]]:title[s.rows[n][0]];
function returns(s,n){
 if(s.rows[n][0]!=='t')return [];
 return ids(s,n).slice(s.split).flatMap((id,k)=>{
  const name=indexTasks.get(id).main;
  if(name===label(s,n))return [];
  const before=s.rows.findIndex(row=>row[0]==='t'&&topics[row[2]]===name);
  return [{name,k:k+1,before,lag:week(s,n)-week(s,before)}]
 })
}
const active=on=>on?' aria-current="page"':'';
function choose(name,values,on,getKey,to){
 return `<div class="s11-choose"><span>${name}</span><div role="group" aria-label="${name}">${values.map(k=>`<a href="${to(k)}"${active(k===on)}>${getKey(k)}</a>`).join('')}</div></div>`
}
const countFor=(s,t)=>route(s.g,s.f,t).filter(r=>r[0]==='t').length;
function guide(s){
 const {g,f,t}=s,split=s.split;
 return `<details class="s11-guide"><summary>Как пользоваться календарём</summary>
 <p><b>Выберите объём.</b> Начните с основы, если на диагностике ученик часто останавливается на первом шаге. Для уверенной группы возьмите расширенный курс. В полном есть все тематические листки класса. Увеличение частоты встреч меняет длительность курса и интервалы повторения. Объём меняется отдельно.</p>
 <p><b>Одна главная идея за встречу.</b> Сначала разберите её на первой задаче. Для класса предусмотрено ${split}, для дома — ${10-split} задач. В домашнюю работу постепенно входят одна или две новые задачи по прошлым темам. Первый возврат возможен через 1–2 учебные недели, следующий через 3–5. Если у темы нет письменного повторения, преподаватель найдёт на следующем или более позднем занятии устный вопрос с ответом.</p>
 <p><b>Как проверить перенос.</b> В разнобое предложите выбрать метод без названия темы. На олимпиаде попросите сдать полные доказательства. Если ученик узнаёт приём только после подсказки, отложите новую тему и посвятите следующую встречу разбору ошибки.</p>
 <p>Порядок опирается на открытые программы <a href="https://math.mosolymp.ru/2025_khamovniki_7" rel="noopener" target="_blank">Хамовников</a>, <a href="https://mmmf.msu.ru/archive/20242025/z7/" target="_blank" rel="noopener">Малого мехмата</a> и <a href="https://systematika.org/online-courses/live-math/programma" target="_blank" rel="noopener">Систематики</a>. Интервалы и объём выбраны для этого курса. <a href="https://github.com/armanurazgulov/olymp-math/blob/main/CALENDAR-11.md" target="_blank" rel="noopener">Подробнее о методике и проверке на группе ↗</a></p>
 </details>`
}
function questions(s,n){
 return model.warm[s.g+'/'+s.f+'/'+s.t][n]||[]
}
function list(s){
 const {g,f,t,rows,phases}=s,nt=countFor(s,t),nw=week(s,rows.length-1);
 const outline=phases.map(([name,goal],j)=>{
  const start=rows.findIndex(x=>x[1]===j),end=rows.findLastIndex(x=>x[1]===j);
  return {name,goal,start,end}
 });
 const info={d:'Четыре задачи для выбора уровня группы',m:'Четыре задачи из пройденных тем без подсказок',c:'Четыре задачи с полным обоснованием',f:'Четыре задачи из разных разделов',r:'Вернуться к нерешённым задачам прошедшего тура'};
 function row(n){
  const [kind,pn,id]=rows[n],theme=kind==='t',rev=returns(s,n);
  const discipline=theme?sectionsByTopic.get(topics[id]):kind==='r'?'Разбор':kind==='m'?'Повторение':kind==='d'?'Старт':'Тур';
  const oral=questions(s,n);
  const related='mcf'.includes(kind)?ids(s,n).map(id=>indexTasks.get(id).main):[];
  const sub=theme?(rev.length?'В ДЗ повторяем · '+rev.map(r=>esc(r.name)).join(' · '):''):info[kind];
  return `<a class="s11-row s11-${kind}" id="s11-n${n}" data-check11="${esc(related.join(' · '))}" href="${href(s,n,true,'all',false)}">
   <span class="s11-time">Неделя ${week(s,n)}<small>Занятие ${n+1}</small></span>
   <span class="s11-title"><b>${esc(label(s,n))}</b>${sub?`<small>${sub}</small>`:''}${related.length?'<small class="s11-found" hidden></small>':''}${oral.length?`<small>Устно · ${oral.map(i=>esc(topics[i])).join(' · ')}</small>`:''}</span>
   <span class="s11-area" data-area="${discipline}">${discipline}</span><span class="s11-go" aria-hidden="true">→</span>
  </a>`;
 }
 const current=`${names(nt)} · ${classes(rows.length)} · ${weeks(nw)}`;
 return `<section class="s11">
  <div class="s11-tools"><span>Вариант для сравнения</span><div>
   <a href="./index.html#program/${g}">Листки по темам</a>
   <a href="./index.html#plan/${g}/0/${f}">Прежний календарь ↗</a></div></div>
  <div class="s11-heading"><h2>Порядок занятий · ${g} класс</h2>${choose('Класс',range09,g,k=>k,k=>base(k,f,t))}</div>
  <div class="s11-options">
   ${choose('Встреч в неделю',[1,2,3],f,k=>k,k=>base(g,k,t))}
   ${choose('Объём курса',[1,2,3],t,k=>scope[k]+' <small>'+countFor(s,k)+'</small>',k=>base(g,f,k))}
   <div class="s11-count"><strong>${current}</strong><span>${s.split} в классе · ${10-s.split} дома</span></div>
  </div>
  ${guide(s)}
  <div class="s11-body">
   <div class="s11-index"><div class="s11-sticky">
    <input id="s11-find" type="search" aria-label="Найти тему или повторение" placeholder="Поиск по календарю" autocomplete="off">
    <label>Перейти к неделе<select id="s11-jump"><option value="">Выбрать неделю</option>${Array.from({length:nw},(_,i)=>`<option value="${i*f}">${i+1} · ${esc(label(s,i*f))}</option>`).join('')}</select></label>
    <div class="s11-menu">${outline.map(({start,end,name},i)=>`<button data-jump11="${start}"><small>${start+1}–${end+1}</small>${esc(name)}</button>`).join('')}</div>
    <button class="link s11-print" data-print11>Распечатать план</button></div>
   </div>
   <div class="s11-list"><p id="s11-info" role="status" hidden></p>${outline.map(({start,end,name,goal},i)=>`<section class="s11-stage"><div class="s11-caption"><span>${String(i+1).padStart(2,'0')}</span><div><h3>${esc(name)}</h3><p>${esc(goal)}</p></div></div>
   ${rows.slice(start,end+1).map((_,j)=>row(start+j)).join('')}</section>`).join('')}</div>
  </div></section>`
}
function head(s){
 if(s.part==='home'&&!s.key)return 'Домашняя работа';
 return label(s,s.n)
}
const opener=s=>s.mix||s.plain?'':model.openers[s.k]||release10.ideas[s.k];
function coaching(s){
 if(!s.key)return '';
 const {kind,g,f,t,rows,n}=s,rev=returns(s,n);
 const time=g<7?45:g<9?60:90;
 const cues={d:'Дайте 25–35 минут на самостоятельный поиск. Попросите рассказать, с чего ученик начал и что удалось доказать. Задачи проверяют стартовый уровень, отдельные приёмы встретятся позже.',
 m:'Сначала ученик сам выбирает ход. После решения попросите назвать признак, по которому он узнал знакомый приём.',
 c:'Предложите '+time+' минут на самостоятельную работу. Оставьте разбор до следующей встречи.',
 f:'Предложите '+time+' минут на тур. Сравните с диагностикой, как ученик выбирает метод и оформляет доказательство.',
 r:'Возьмите первую нерешённую задачу тура. Дайте 10 минут восстановить попытку, 20 минут на поиск недостающего шага и ещё 15 минут на чистовую запись. В конце попросите объяснить, что теперь помогло узнать приём.'};
 const note=s.mix?cues[kind]:s.part==='home'?'':model.notes[s.k]||'';
 const linkBack=i=>s.rows.findIndex(row=>row[0]==='t'&&topics[row[2]]===i);
 const match=s.mix&&kind!=='d'?`<details><summary>Какие темы проверяем</summary>${s.items.map((id,j)=>{
  const name=indexTasks.get(id).main;
  const prev=linkBack(name);
  return `<p>№ ${j+1} · <a class="link" href="${href(s,prev,true,'class',false)}">${esc(name)}</a> · занятие ${prev+1}</p>`
 }).join('')}</details>`:'';
 const quick=questions(s,n);
 const warm=s.part==='home'||!quick.length?'':`<div class="s11-oral"><b>Разминка · 1–2 минуты на вопрос</b>${quick.map(i=>{
   const [q,a]=model.prompts[i];
   return `<details><summary>${esc(q)}</summary><p>${esc(a)}</p><small>${esc(topics[i])}</small></details>`
 }).join('')}</div>`;
 const reviews=s.part!=='class'&&rev.length?`<div><b>Повторение в домашней работе</b>${rev.map(x=>`<p>№ ${x.k} · <a class="link" href="${href(s,x.before,true,'class',false)}">${esc(x.name)}</a> · занятие ${x.before+1}, ${x.lag===1?'неделю':weeks(x.lag)} назад</p>`).join('')}</div>`:'';
 return !note&&!reviews&&!warm?'':`<div class="s11-coach no9">${note?`<p>${esc(note)}</p>`:''}${reviews}${warm}${match}</div>`
}
function block(s,home){
 if(s.part===(home?'class':'home'))return '';
 const list=home?s.items.slice(s.split):s.items.slice(0,s.split);
 const name=home?'Домашняя работа':s.mix?(s.kind==='r'?'Задачи прошедшего тура':'Задачи'):'Классная работа';
 return `<section class="p9-block"><h3>${name} <small>${count(list.length)}</small></h3>${list.map((id,j)=>{
  const r=indexTasks.get(id);
  const proof=!s.key?'':`<div class="p9-sol"><div class="p9-meta"><a class="link" href="./index.html${url(r.main)}">${esc(r.main)}</a>${dots([r])}<a class="link" href="./index.html#card/${id}" target="_blank" rel="noopener">${esc(id)} ↗</a></div>
   ${r.refs.map(([a,b])=>`<small>${esc(a)} · ${esc(b)}</small>`).join('')}
   ${r.personalHint?'<p><b>Подсказка. </b>'+fmt(r.personalHint)+'</p>':''}
   <p><b>Решение. </b>${fmt(r.textSolution||r.sol)}</p>
   ${r.figure?solutionPreview(r):''}${original10(r,true)}${r.answer?'<p><b>Ответ. </b>'+fmt(r.answer)+'</p>':''}</div>`;
  const idea=!home&&!j&&opener(s)?'<div class="p10-idea"><strong>Идея</strong>'+fmt(opener(s))+'</div>':'';
  return `<article class="p9-problem" data-id="${id}">${idea}<span class="p9-no">${j+1}.</span><div>${r.context?'<p>'+fmt(r.context)+'</p>':''}<p>${fmt(r.q)}</p>${r.fig||''}${help10(s,home,j,r)}${proof}</div></article>`
 }).join('')}</section>`
}
function sheet11(s){
 const {n,rows,g,k,mix,key,part,plain}=s;
 const sw=(flag,label,role,section)=>`<a href="${href(s,n,role,section)}"${active(flag)}>${label}</a>`;
 const step=i=>rows[i]?`<a class="link" href="${href(s,i,key,'all',false)}">${i<n?'← ':''}${esc(label(s,i))}${i>n?' →':''}</a>`:'';
 const theory=mix||plain||part==='home'?'':`<details class="p9-th no9"><summary>Теория и приёмы</summary>${db.theory[topics[s.i]].filter(Boolean).map(v=>'<p>'+fmt(v)+'</p>').join('')}<a class="link" href="./index.html#topic/${s.i}">Все задачи по теме →</a></details>`;
 return `<section class="read p9 p9-work s11-work">
  <div class="p9-tools no9"><a class="link" data-back11="${n}" href="${s.root}">← Календарь · ${g} класс</a><span>Занятие ${n+1} из ${rows.length}</span></div>
  <h2>${esc(head(s))}</h2><p class="p9-sub">${g} класс · Неделя ${week(s,n)} · Занятие ${n+1}${key?' · Для преподавателя':''}</p>
  <div class="p9-panel no9"><div class="p9-group">${sw(!key,'Ученик',false,part)}${sw(key,'Преподаватель',true,part)}</div>
  ${mix?'':`<div class="p9-group">${sw(part==='all','Весь листок',key,'all')}${sw(part==='class','Класс',key,'class')}${sw(part==='home','Дом',key,'home')}</div>`}</div>
  <div class="p9-controls no9"><button class="action primary" data-act09="print">Печать / PDF</button><button class="action" data-act09="tex">Скачать LaTeX</button><button class="action" data-student11>Ссылка ученику</button>
   ${mix||part==='home'?'':`<a class="action p10-switch" href="${href(s,n,key,part,!plain)}">Пояснения</a>`}</div>
  ${coaching(s)}${theory}${outcomePanel10(s)}${block(s,false)}${block(s,true)}
  <div class="p9-nav no9">${key?step(n-1)+step(n+1):''}</div></section>`
}
function tex(s){
 let body='\\begin{center}\\textbf{'+texProse(head(s))+'} · '+s.g+' класс · Занятие '+(s.n+1)+'\\end{center}\n';
 for(const home of [false,true]){
  if(s.part===(home?'class':'home'))continue;
  const ids=home?s.items.slice(s.split):s.items.slice(0,s.split);
  body+='\\subsection*{'+(home?'Домашняя работа':s.mix?'Задачи':'Классная работа')+'}\n'+output(false,false,ids,home?'':opener(s))+'\n';
  if(s.key)body+='\\subsection*{Решения}\n'+output(true,false,ids)+'\n';
 }
 return latexDocument04(body,false)
}
let back;
function search11(term){
 const norm=s=>s.toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]/g,'');
 let found=0;
 const q=norm(term);
 for(const stage of main.querySelectorAll('.s11-stage')){
  let hits=0;
  for(const row of stage.querySelectorAll('.s11-row')){
   const found=row.querySelector('.s11-found');
   if(found){
    const hits=q?row.dataset.check11.split(' · ').filter(t=>norm(t).includes(q)):[];
    found.hidden=!hits.length;
    found.textContent=hits.length?'Проверяем · '+hits.join(' · '):'';
   }
   row.hidden=!norm(row.textContent).includes(q);
   if(!row.hidden)hits++
  }
  stage.hidden=!hits;found+=hits
 }
 const info=document.querySelector('#s11-info');
 info.hidden=!q;info.textContent=found?'По запросу «'+term+'» — '+classes(found):'Совпадений нет. Попробуйте выбрать другой объём курса.';
}
document.addEventListener('input',e=>{if(e.target.id==='s11-find')search11(e.target.value)});
document.querySelector('header nav a[href="#plan"]')?.addEventListener('click',e=>{
 const s=parse();
 if(!s||e.ctrlKey||e.metaKey||e.shiftKey)return;
 e.preventDefault();location.hash=s.root;scrollTo(0,0)
});
let waiting=false;
function stageActive(){
 waiting=false;
 const sections=Array.from(main.querySelectorAll('.s11-stage:not([hidden])'));
 const section=sections.filter(a=>a.getBoundingClientRect().top<=100).pop()||sections[0];
 const current=section?.querySelector('.s11-row')?.id;
 main.querySelectorAll('[data-jump11]').forEach(el=>{
  if(current==='s11-n'+el.dataset.jump11)el.setAttribute('aria-current','location');
  else el.removeAttribute('aria-current');
 })
}
function update(){if(!waiting){waiting=true;requestAnimationFrame(stageActive)}}
addEventListener('scroll',update,{passive:true});
function jump(n){
 const input=main.querySelector('#s11-find');
 if(input&&input.value){input.value='';search11('')}
 const row=document.getElementById('s11-n'+n);if(!row)return;
 const target=row.previousElementSibling?.classList.contains('s11-caption')?row.parentElement:row;
 target.scrollIntoView({block:'start'});row.focus({preventScroll:true});
}
document.addEventListener('change',e=>{if(e.target.id==='s11-jump'&&e.target.value!==''){jump(+e.target.value);e.target.value=''}});
document.addEventListener('click',e=>{
 const hit=e.target.closest('a,button');
 if(!hit)return;
 if(hit.hasAttribute('data-print11'))window.print();
 if(hit.hasAttribute('data-jump11'))jump(+hit.dataset.jump11);
 if(hit.hasAttribute('data-back11'))back=+hit.dataset.back11;
 if(hit.hasAttribute('data-student11')){
  const s=parse();if(s)clip(new URL(href(s,s.n,false),location.href).href)
 }
});
program09=function(){
 const s=parse();
 if(!s)return oldProgram();
 if(s.n>=0)return sheet11(s);
 if(back!==undefined){const target=back;back=undefined;requestAnimationFrame(()=>jump(target))}
 update();return list(s)
};
workState09=function(){
 const s=parse();if(!s||s.n<0)return oldState();
 return {...s,originalK:s.k,k:'plan-'+s.g+'-'+s.f+'-'+s.t+'-'+(s.n+1)}
};
tex09=function(s){return s.root?tex({...s,k:s.originalK}):oldTex(s)};
if(!location.hash)history.replaceState(null,'',base(7,1,1));
if(parse())draw();
})();
