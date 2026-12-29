(() => {
'use strict';
const model=window.school11;
const oldProgram=program09, oldState=workState09, oldTex=tex09;
const title={d:'Входная диагностика',m:'Разнобой',c:'Тренировочная олимпиада',f:'Итоговая олимпиада',r:'Дорешивание'};
const scope=['','Основа','Расширенный','Все темы'];
const base=(g,f,t)=>`#program/${g}/route/${f}/${t}`;
const href=(s,i=s.n,key=s.key,part=s.part,plain=s.plain)=>s.root+'/'+(i+1)+'/'+(key?'teacher':'student')+'/'+part+(plain?'/plain':'')+(i===s.n&&!['pair','review'].includes(part)&&s.pick?'/pick14-'+s.pick:'');
const word=(n,a,b,c)=>ntext(n,a,b,c);
const weeks=n=>word(n,'неделя','недели','недель');
const classes=n=>word(n,'занятие','занятия','занятий');
const names=n=>word(n,'тема','темы','тем');
const route=(g,f,t)=>model.routes[g+'/'+f+'/'+t];
const groups=(s,n)=>model.lessons[s.g+'-'+s.rows[n][2]]||[];
const division=(s,n)=>groups(s,n).flatMap(z=>z[2]).length;
const method=(g,name)=>model.names[g+'-'+topics.indexOf(name)]||name;
const pairNames=(row,g)=>[...new Set(row[6].map(x=>method(g,indexTasks.get(x).main)))].map(esc).join(' + ');
function paper(){
 const [page,kind,id,role]=location.hash.split('/');
 if(page!=='#program'||kind!=='paper'||!Object.hasOwn(archiveData12.rounds,id))return;
 const [code,y,name,items,first]=archiveData12.rounds[id];
 return {id,k:id,key:role==='teacher',part:'class',mix:true,kind:'tour',code,y,name,items,split:items.length,first}
}
function paperPage(s){
 const url='#program/paper/'+s.id+'/';
 return `<section class="read p9 p9-work s11-work">
  <div class="p9-tools no9"><a class="link" href="#tasks/archive/${s.code}/${s.y}">← К олимпиаде</a><a class="link" href="#tasks/archive/papers">Все варианты</a></div>
  <h2>${esc(s.name)}</h2>
  <div class="p9-panel no9"><div class="p9-group"><a href="${url}student"${active(!s.key)}>Ученик</a><a href="${url}teacher"${active(s.key)}>Преподаватель</a></div></div>
  <div class="p9-controls no9"><button class="action primary" data-pdf14>Скачать PDF</button><button class="action" data-act09="print">Печать</button><button class="action" data-act09="tex">Скачать LaTeX</button><button class="action" data-paper12>Ссылка ученику</button></div>
  ${outcomePanel10(s)}${block(s,false)}
 </section>`
}
function paperTex(s){
 const part=sol=>output(sol,false,s.items).replace('\\begin{enumerate}','\\begin{enumerate}\\setcounter{enumi}{'+(s.first-1)+'}');
 return latexDocument04('\\begin{center}\\textbf{'+texProse(s.name)+'}\\end{center}\n'+part(false)+(s.key?'\n\\subsection*{Решения}\n'+part(true):''),false)
}
document.addEventListener('click',e=>{if(e.target.closest('[data-paper12]'))clip(new URL('#program/paper/'+paper().id+'/student',location.href).href)});
function parse(){
 if(location.hash==='#plan'||location.hash==='#program'){
  const g=+stored09('last-grade','7'),id=range09.includes(g)?g:7;
  const f=pace09(id),t=+stored09('scope12-'+id,String(f));
  history.replaceState(null,'',base(id,f,[1,2,3].includes(t)?t:f))
 }
 const [p,grade,mode,freq,tier,num,role,part,style]=location.hash.split('/');
 if(p!=='#program'||mode!=='route')return null;
 const g=range09.includes(+grade)?+grade:7,f=[1,2,3].includes(+freq)?+freq:1,t=[1,2,3].includes(+tier)?+tier:f;
 const rows=route(g,f,t),n=Number(num)-1;
 const s={g,f,t,root:base(g,f,t),rows,phases:model.phases[g],n:-1,training:num==='practice'};
 if(!num||s.training){store09('last-grade',String(g));store09('pace-'+g,String(f));store09('scope12-'+g,String(t))}
 if(!Number.isInteger(n)||!rows[n])return s;
 if(part==='review'&&rows[n][7]?.length){
  const items=rows[n][7];return {...s,n,kind:'review',k:g+'-review-'+n,mix:true,items,split:items.length,key:role==='teacher',part:'class',plain:false}
 }
 if(part==='pair'&&rows[n][6]?.length){
  const items=rows[n][6];return {...s,n,kind:'pair',k:g+'-pair-'+n,mix:true,items,split:items.length,key:role==='teacher',part:'class',plain:false}
 }
 let [kind,pn,i]=rows[n],mix=kind!=='t',items=ids(s,kind==='r'?n-1:n);
 if(!mix){
  const fixed=division(s,n),origin=items.slice(fixed),spare=rows[n][5];
  const key=location.hash.split('/').find(x=>/^pick(?:14)?-[0-9a-z]{1,4}$/.test(x));
  s.supplement17=model.bank17[g+'-'+i]||[];
  const pool=origin.concat(spare,s.supplement17);
  let mask=key?parseInt(key.split('-')[1],36):0;
  const old=key?.startsWith('pick-')&&model.legacy[g+'/'+f+'/'+t]?.[n];
  if(old&&mask){
   const active=[...old].filter((_,j)=>(mask>>j)&1);
   mask=active.reduce((v,i)=>i==='-'?v:v|(1<<Number(i)),0);
   if(active.includes('-'))s.migrated=mask?'В старом выборе были задания, которых больше нет в этом листке. Сохранены остальные отмеченные задачи.':'Задания из старой ссылки перенесены. Показана текущая домашняя работа по теме.';
  }
  s.pool=pool;s.origin=origin;
  const marked=rows[n][4]?origin.slice(-rows[n][4]):[];
  s.options=marked;
  if(mask>0&&mask<2**pool.length){
   s.pick=mask.toString(36);
   const chosen=pool.filter((_,j)=>(mask>>j)&1);
   const extra=chosen.filter(x=>marked.includes(x));
   const ordinary=chosen.filter(x=>!marked.includes(x)).sort((a,b)=>indexTasks.get(a).level-indexTasks.get(b).level);
   items=items.slice(0,fixed).concat(ordinary,extra);
   s.rows=rows.slice();s.rows[n]=[kind,pn,i,items,extra.length,pool.filter(x=>!chosen.includes(x)),...rows[n].slice(6)];
  }
 }
 return {...s,kind,pn,i,k:g+'-'+i,n,mix,items,split:mix?items.length:division(s,n),key:role==='teacher',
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
const label=(s,n)=>s.rows[n][0]==='t'?(model.names[s.g+'-'+s.rows[n][2]]||topics[s.rows[n][2]]):title[s.rows[n][0]];
const active=on=>on?' aria-current="page"':'';
function choose(name,values,on,getKey,to){
 return `<div class="s11-choose"><span>${name}</span><div role="group" aria-label="${name}">${values.map(k=>`<a href="${to(k)}"${active(k===on)}>${getKey(k)}</a>`).join('')}</div></div>`
}
const countFor=(s,t)=>route(s.g,s.f,t).filter(r=>r[0]==='t').length;
function guide(s){
 const {g,f,t}=s;
 return `<details class="s11-guide"><summary>Как пользоваться календарём</summary>
 <p><b>Выберите объём.</b> Начните с основы, если на диагностике ученик часто останавливается на первом шаге. Для уверенной группы возьмите расширенный курс. В полном есть все тематические листки класса. Частота встреч влияет на длительность курса, объём ДЗ и интервалы повторения. Объём меняется отдельно.</p>
 <p><b>На занятии.</b> Разберите первый приём и сразу дайте задачу на него. Затем спросите, что изменилось в следующем условии. Два доказательства с обсуждением могут занять целый урок. Если ученик застрял, перенесите оставшуюся часть листка на следующую встречу.</p>
 <p><b>Дома.</b> В домашней работе и резерве остаются только задачи по теме листка. Объём зависит от сложности и частоты встреч. Звёздочки можно пропустить. Нужные задачи можно отметить в «Подобрать ДЗ».</p>
 <p><b>Повторение.</b> Короткие разнобои вынесены в отдельные листки. Берите их после нескольких тем или пропускайте, если выбрали только одно занятие. Во вкладке «Тренировки и туры» видны все такие работы.</p>
 <p><b>Ещё одна попытка.</b> После двух связанных тем откройте тренировку. Ученик получает отдельные задачи без названий приёмов. Предложите её вместо части домашнего задания или перед разнобоем. В календаре дополнительная работа не занимает отдельную неделю.</p>
 <p><b>Как проверить перенос.</b> В разнобое предложите выбрать метод без названия темы. На олимпиаде попросите сдать полные доказательства. Если ученик узнаёт приём только после подсказки, отложите новую тему и посвятите следующую встречу разбору ошибки.</p>
 <p>Порядок опирается на открытые программы <a href="https://math.mosolymp.ru/2025_khamovniki_7" rel="noopener" target="_blank">Хамовников</a>, <a href="https://mmmf.msu.ru/archive/20242025/z7/" target="_blank" rel="noopener">Малого мехмата</a> и <a href="https://systematika.org/online-courses/live-math/programma" target="_blank" rel="noopener">Систематики</a>. Интервалы и объём выбраны для этого курса. <a href="https://github.com/armanurazgulov/olymp-math/blob/main/REVIEW-14.md" target="_blank" rel="noopener">Как устроены листки ↗</a></p>
 </details>`
}
function list(s){
 const {g,f,t,rows,phases}=s,nt=countFor(s,t),nw=week(s,rows.length-1);
 const outline=phases.map(([name,goal],j)=>{
  const start=rows.findIndex(x=>x[1]===j),end=rows.findLastIndex(x=>x[1]===j);
  return {name,goal,start,end}
 });
 const info={d:'Четыре задачи для выбора уровня группы',m:'Четыре задачи из пройденных тем без подсказок',c:'Четыре задачи с полным обоснованием',f:'Четыре задачи из разных разделов',r:'Вернуться к нерешённым задачам прошедшего тура'};
 function row(n){
  const [kind,pn,id]=rows[n],theme=kind==='t';
  const discipline=theme?sectionsByTopic.get(topics[id]):kind==='r'?'Разбор':kind==='m'?'Повторение':kind==='d'?'Старт':'Тур';

  const related='mcf'.includes(kind)?ids(s,n).map(id=>indexTasks.get(id).main):[];
  const c=division(s,n),home=theme?rows[n][3].length-c:0,star=rows[n][4];
  const ideas=theme?groups(s,n).map(z=>esc(z[0])).join(' · '):'';
  const review=rows[n][7];
  const extra=(rows[n][6]?.length?`<a class="s11-row l12-pair" id="pair12-${n}" href="${href(s,n,true,'pair',false)}"><span class="s11-time">После занятия ${n+1}</span><span class="s11-title"><b>Тренировка по двум темам</b><small>${pairNames(rows[n],g)}</small></span><span class="s11-area">${count(rows[n][6].length)}</span><span>→</span></a>`:'')+(review?`<a class="s11-row l12-pair" id="review14-${n}" href="${href(s,n,true,'review',false)}"><span class="s11-time">После занятия ${n+1}</span><span class="s11-title"><b>Разнобой на повторение</b><small>${[...new Set(review.map(x=>method(g,indexTasks.get(x).main)))].map(esc).join(' · ')}</small></span><span class="s11-area">${count(review.length)}</span><span>→</span></a>`:'');
  if(s.training&&theme)return extra;
  const sub=theme?'':info[kind];
  return `<a class="s11-row s11-${kind}" id="s11-n${n}" data-check11="${esc(related.join(' · '))}" href="${href(s,n,true,'all',false)}">
   <span class="s11-time">Неделя ${week(s,n)}<small>Занятие ${n+1}</small></span>
   <span class="s11-title"><b>${esc(label(s,n))}</b>${theme?`<small class="l12-skills">${ideas}</small><small class="l12-size">${c} в классе · ${home} дома${star?' · '+star+' из них по желанию':''}</small>`:''}${sub?`<small>${sub}</small>`:''}${related.length?'<small class="s11-found" hidden></small>':''}</span>
   <span class="s11-area" data-area="${discipline}">${discipline}</span><span class="s11-go" aria-hidden="true">→</span>
  </a>`+extra;
 }
 const dest=(g,f,t)=>base(g,f,t)+(s.training?'/practice':'');
 const current=s.training?`${rows.filter(r=>r[0]!=='t').length} контрольных встреч`:`${names(nt)} · ${classes(rows.length)} · ${weeks(nw)}`;
 return `<section class="s11${s.training?' l12-practice':''}">
  <div class="s11-tools"><span>Программа</span><div>
   <a href="${s.training?s.root:s.root+'/practice'}">${s.training?'Все занятия':'Тренировки и туры'}</a>
   <a href="#program/${g}">Листки по темам</a>
   <a href="#tasks/archive">Архив олимпиад</a>
   <a href="./index.html#plan/${g}/0/${f}">Прежний календарь ↗</a></div></div>
  <div class="s11-heading"><h2>${s.training?'Тренировки и туры':'Порядок занятий'} · ${g} класс</h2>${choose('Класс',range09,g,k=>k,k=>dest(k,f,t))}</div>
  <div class="s11-options">
   ${choose('Встреч в неделю',[1,2,3],f,k=>k,k=>dest(g,k,t))}
   ${choose('Объём курса',[1,2,3],t,k=>scope[k]+' <small>'+countFor(s,k)+'</small>',k=>dest(g,f,k))}
   <div class="s11-count"><strong>${current}</strong><span>${rows.filter(x=>x[6]?.length).length} тренировок по двум темам · ${word(rows.filter(x=>x[7]).length,'разнобой','разнобоя','разнобоев')} на повторение</span></div>
  </div>
  ${guide(s)}
  <div class="s11-body">
   <div class="s11-index"><div class="s11-sticky">
    <input id="s11-find" type="search" aria-label="Найти тему или повторение" placeholder="Поиск по календарю" autocomplete="off">
    <label class="l12-jump">Перейти к неделе<select id="s11-jump"><option value="">Выбрать неделю</option>${Array.from({length:nw},(_,i)=>`<option value="${i*f}">${i+1} · ${esc(label(s,i*f))}</option>`).join('')}</select></label>
    <div class="s11-menu">${outline.map(({start,end,name},i)=>`<button data-jump11="${start}"><small>${start+1}–${end+1}</small>${esc(name)}</button>`).join('')}</div>
    <button class="link s11-print" data-print11>Распечатать план</button></div>
   </div>
   <div class="s11-list"><p id="s11-info" role="status" hidden></p>${outline.map(({start,end,name,goal},i)=>`<section class="s11-stage" data-stage12="${start}"><div class="s11-caption"><span>${String(i+1).padStart(2,'0')}</span><div><h3>${esc(name)}</h3><p>${esc(goal)}</p></div></div>
   ${rows.slice(start,end+1).map((_,j)=>row(start+j)).join('')}</section>`).join('')}</div>
  </div></section>`
}
function head(s){
 if(s.kind==='review')return 'Разнобой на повторение';
 if(s.kind==='pair')return s.key?'Тренировка · '+pairNames(s.rows[s.n],s.g):'Тренировочная работа';
 if((s.part==='home'||s.plain)&&!s.key)return s.part==='home'?'Домашняя работа':'Классная работа';
 return label(s,s.n)
}
function ideaFor(s,id){
 return s.mix||s.plain?null:groups(s,s.n).find(z=>z[2][0]===id)
}
// Preserve the pick14 link format. Only an explicit instructor action changes the homework.
function change17(s,id){
 const active=s.items.slice(s.split);
 const other=s.pool.filter(i=>!active.includes(i)&&indexTasks.get(i).main===topics[s.i]);
 if(!other.length)return '';
 const rr=indexTasks.get(id);
 const options=other.map(x=>{
  const r=indexTasks.get(x);
  const next=active.filter(i=>i!==id).concat(x);
  const mask=next.reduce((n,i)=>n|(1<<s.pool.indexOf(i)),0);
  const pick=mask===(1<<s.origin.length)-1?'':mask.toString(36);
  const label=s.supplement17.includes(x)?'Из банка':s.origin.includes(x)?'Исходное ДЗ':'Резерв';
  const diff=r.level===rr.level?'тот же уровень':r.level<rr.level?'проще':'сложнее';
  return '<li><div class="switch17-meta">'+label+' · '+diff+' ('+r.level+'/5)</div><div>'+fmt((r.context?r.context+' ':'')+r.q)+'</div><div class="switch17-links"><a class="action" data-swap17="'+x+'" href="'+href({...s,pick})+'">Выбрать</a><a class="link" href="#card/'+x+'" target="_blank" rel="noopener">Решение ↗</a></div></li>'
 });
 return '<details class="no9 switch17"><summary>Заменить задачу</summary><ul>'+options.join('')+'</ul></details>'
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[data-swap17]');
 if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
 const target=a.hash,id=a.dataset.swap17;
 window.addEventListener('hashchange',()=>{
  if(location.hash!==target)return;
  requestAnimationFrame(()=>{
   const row=[...main.querySelectorAll('article[data-id]')].find(el=>el.dataset.id===id);
   if(row){
    row.scrollIntoView({block:'center'});
    row.tabIndex=-1;row.focus({preventScroll:true});
    notice('Задача заменена. Обновлены ссылка ученику и файлы.')
   }
  })
 },{once:true})
});

function chooser(s){
 if(!s.key||s.mix||s.part==='class')return '';
 const base=s.items.slice(s.split);
 return `<details class="no9 l12-edit"><summary>Подобрать ДЗ · ${count(base.length)}${s.pick?' · свой вариант':''}</summary>
 <p>Отметьте задания и нажмите «Применить». Выбор сохранится в ссылке ученику, PDF и LaTeX. Задания «Из банка» подобраны по теме. Проверьте уровень и разбор перед выдачей.</p>
 ${s.pool.map((id,j)=>{
  const v=indexTasks.get(id);
  return `<label><input type="checkbox" data-hw12="${j}" ${base.includes(id)?'checked':''}><span><small>${j<s.origin.length?'ДЗ '+(j+1):s.supplement17.includes(id)?'Из банка':'Резерв'}${s.options.includes(id)?' ★':''} · по теме · уровень ${v.level} <a href="#card/${id}" target="_blank" rel="noopener">Разбор ↗</a></small>${v.context?fmt(v.context)+' ':''}${fmt(v.q)}</span></label>`
 }).join('')}
 <div><button class="action primary" data-use12>Применить · ${base.length}</button> <a class="link" href="${href({...s,pick:''})}" data-reset12>Вернуть исходное ДЗ</a></div></details>`
}
function materials(s){
 if(!s.key||s.mix)return '';
 const pair=s.rows[s.n][6].length?`<a class="link" href="${href(s,s.n,true,'pair',false)}">Тренировка · ${pairNames(s.rows[s.n],s.g)} →</a>`:'';
 const review=s.rows[s.n][7]?`<a class="link" href="${href(s,s.n,true,'review',false)}">Отдельный листок · разнобой на повторение →</a>`:'';
 return pair||review?`<div class="no9 l12-spares">${pair} ${review}</div>`:''
}
document.addEventListener('change',e=>{
 if(!e.target.matches('[data-hw12]'))return;
 const b=main.querySelector('[data-use12]'),n=main.querySelectorAll('[data-hw12]:checked').length;
 b.disabled=!n;b.textContent=n?'Применить · '+n:'Выберите хотя бы одну задачу'
});
document.addEventListener('click',e=>{
 if(e.target.closest('[data-reset12]')){
  const el=main.querySelector('.l12-edit');
  if(el&&e.target.closest('a').hash===location.hash){e.preventDefault();draw()}return
 }
 if(!e.target.closest('[data-use12]'))return;
 const s=parse(),mask=[...main.querySelectorAll('[data-hw12]:checked')].reduce((v,b)=>v|(1<<Number(b.dataset.hw12)),0);
 if(s&&!s.mix&&mask){
   const hash=href({...s,pick:mask===(1<<s.origin.length)-1?'':mask.toString(36)});
   if(hash===location.hash)main.querySelector('.l12-edit').open=false;
   else location.hash=hash;
 }
});
function coaching(s){
 if(!s.key)return '';
 const {kind,g,f,t,rows,n}=s;
 const time=g<7?45:g<9?60:90;
 const cues={review:'Ученик получает отдельный листок без названий тем. Попросите сначала выбрать метод, затем обосновать решение.',pair:'Темы видны только преподавателю. Попросите ученика сначала выбрать приём для каждой задачи, а после решения объяснить, по какому признаку он его выбрал.',d:'Дайте 25–35 минут на самостоятельный поиск. Попросите рассказать, с чего ученик начал и что удалось доказать. Задачи проверяют стартовый уровень, отдельные приёмы встретятся позже.',
 m:'Сначала ученик сам выбирает ход. После решения попросите назвать признак, по которому он узнал знакомый приём.',
 c:'Предложите '+time+' минут на самостоятельную работу. Оставьте разбор до следующей встречи.',
 f:'Предложите '+time+' минут на тур. Сравните с диагностикой, как ученик выбирает метод и оформляет доказательство.',
 r:'Возьмите первую нерешённую задачу тура. Дайте 10 минут восстановить попытку, 20 минут на поиск недостающего шага и ещё 15 минут на чистовую запись. В конце попросите объяснить, что теперь помогло узнать приём.'};
 const note=cues[kind]||'';
 const linkBack=i=>s.rows.findIndex(row=>row[0]==='t'&&topics[row[2]]===i);
 const match=s.mix&&kind!=='d'?`<details><summary>Какие темы проверяем</summary>${s.items.map((id,j)=>{
  const name=indexTasks.get(id).main;
  const prev=linkBack(name);
  return `<p>№ ${j+1} · <a class="link" href="${href(s,prev,true,'class',false)}">${esc(method(g,name))}</a> · занятие ${prev+1}</p>`
 }).join('')}</details>`:'';
 return note||match?`<div class="s11-coach no9"><p>${esc(note)}</p>${match}</div>`:''
}
function block(s,home){
 if(home&&s.mix||s.part===(home?'class':'home'))return '';
 const list=home?s.items.slice(s.split):s.items.slice(0,s.split);
 const name=home?'Домашняя работа':s.mix?(s.kind==='r'?'Задачи прошедшего тура':'Задачи'):'Классная работа';
 return `<section class="p9-block"><h3>${name} <small>${count(list.length)}${home&&s.rows[s.n][4]?' · ★ по желанию':''}</small></h3>${list.map((id,j)=>{
  const r=indexTasks.get(id);
  const proof=!s.key?'':`<div class="p9-sol"><div class="p9-meta"><a class="link" href="./index.html${url(r.main)}">${esc(method(s.g,r.main))}</a>${dots([r])}<a class="link" href="./index.html#card/${id}" target="_blank" rel="noopener">${esc(id)} ↗</a></div>
   ${r.refs.map(([a,b,src,detail])=>`<small>${esc(a)} · ${esc(b)}${detail?' · '+esc(detail):''}</small>`).join('')}
   ${r.nextHint?'<p><b>Подсказка 1. </b>'+fmt(r.personalHint)+'</p><p><b>Подсказка 2. </b>'+fmt(r.nextHint)+'</p>':r.personalHint?'<p><b>Подсказка. </b>'+fmt(r.personalHint)+'</p>':''}
   <p><b>Решение. </b>${fmt(r.textSolution||r.sol)}</p>
   ${r.figure?solutionPreview(r):''}${more17(r)}${original10(r,true)}${r.answer?'<p><b>Ответ. </b>'+fmt(r.answer)+'</p>':''}</div>`;
  const z=home?null:ideaFor(s,id);
  const idea=z?`<div class="p10-idea l12-idea"><strong>${esc(z[0])}</strong><div>${fmt(z[1])}</div></div>`:'';
  const star=home&&j>=list.length-s.rows[s.n][4];
  return `<article class="p9-problem" data-id="${id}">${idea}<span class="p9-no">${j+(s.first||1)}.${star?'<sup aria-label="По желанию">★</sup>':''}</span><div>${r.context?'<p>'+fmt(r.context)+'</p>':''}<p>${fmt(r.q)}</p>${r.fig||''}${!s.key&&!s.mix&&!s.plain&&r.nextHint?hints17(r,true):help10(s,home,j,r)}${s.key&&home&&!s.mix?change17(s,id):''}${proof}</div></article>`
 }).join('')}</section>`
}
function sheet11(s){
 const {n,rows,g,k,mix,key,part,plain}=s;
 const sw=(flag,label,role,section)=>`<a href="${href(s,n,role,['pair','review'].includes(s.kind)?s.kind:section)}"${active(flag)}>${label}</a>`;
 const step=i=>rows[i]?`<a class="link" href="${href(s,i,key,'all',false)}">${i<n?'← ':''}${esc(label(s,i))}${i>n?' →':''}</a>`:'';
 const theory=mix||plain||part==='home'?'':`<details class="p9-th no9"><summary>Теория и приёмы</summary>${(model.names[k]||model.revised17.has(k)?groups(s,n).map(z=>z[1]):db.theory[topics[s.i]]).filter(Boolean).map(v=>'<p>'+fmt(v)+'</p>').join('')}<a class="link" href="./index.html#topic/${s.i}">Все задачи по теме →</a></details>`;
 return `<section class="read p9 p9-work s11-work">
  <div class="p9-tools no9"><a class="link" data-back11="${n}" href="${s.root}">← Календарь · ${g} класс</a><span>Занятие ${n+1} из ${rows.length}</span></div>
  <h2>${esc(head(s))}</h2><p class="p9-sub">${g} класс · Неделя ${week(s,n)} · Занятие ${n+1}${key?' · Для преподавателя':''}</p>
  <div class="p9-panel no9"><div class="p9-group">${sw(!key,'Ученик',false,part)}${sw(key,'Преподаватель',true,part)}</div>
  ${mix?'':`<div class="p9-group">${sw(part==='all','Весь листок',key,'all')}${sw(part==='class','Класс',key,'class')}${sw(part==='home','Дом',key,'home')}</div>`}</div>
  <div class="p9-controls no9"><button class="action primary" data-pdf14>Скачать PDF</button><button class="action" data-act09="print">Печать</button><button class="action" data-act09="tex">Скачать LaTeX</button><button class="action" data-student11>Ссылка ученику</button>
   ${mix||part==='home'&&!s.items.some(id=>indexTasks.get(id).nextHint)?'':`<a class="action p10-switch" href="${href(s,n,key,part,!plain)}">${plain?(part==='home'?'Показать подсказки':'Показать пояснения'):'Только задачи'}</a>`}</div>
  ${s.migrated?`<p class="no9" role="status">${s.migrated}</p>`:''}${chooser(s)}${coaching(s)}${outcomePanel10(s)}${block(s,false)}${block(s,true)}${materials(s)}${theory}
  <div class="p9-nav no9">${key?['pair','review'].includes(s.kind)?`<a class="link" href="${s.root}/practice">Все тренировки</a>`:step(n-1)+step(n+1):''}</div></section>`
}
function tex(s){
 let body='\\begin{center}\\textbf{'+texProse(head(s))+'} · '+s.g+' класс · Занятие '+(s.n+1)+'\\end{center}\n';
 for(const home of [false,true]){
  if(home&&s.mix||s.part===(home?'class':'home'))continue;
  const ids=home?s.items.slice(s.split):s.items.slice(0,s.split);
  body+='\\subsection*{'+(home?'Домашняя работа':s.mix?'Задачи':'Классная работа')+'}\n'+output(false,false,ids).replace(/\\item /g,(()=>{let j=-1;return ()=>{
    j++;const z=home?null:ideaFor(s,ids[j]);
    const star=home&&j>=ids.length-s.rows[s.n][4];
    return (z?'\\item[] \\textbf{'+texProse(z[0])+'}\\par\\nobreak '+texProse(z[1])+'\\par\\nobreak\n':'')+'\\item '+(star?'$\\star$ (по желанию) ':'')
  }})())+'\n';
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
 const current=section?'s11-n'+section.dataset.stage12:'';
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
 const row=document.getElementById('s11-n'+n)||main.querySelector('[data-stage12="'+n+'"] .s11-row');if(!row)return;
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
  const s=parse();if(s)clip(new URL(href(s,s.n,false,['pair','review'].includes(s.kind)?s.kind:s.part),location.href).href)
 }
});
program09=function(){
 if(paper())return paperPage(paper());
 const s=parse();
 if(!s)return oldProgram();
 if(s.n>=0)return sheet11(s);
 if(back!==undefined){const target=back;back=undefined;requestAnimationFrame(()=>jump(target))}
 update();return list(s)
};
workState09=function(){
 if(paper())return paper();
 const s=parse();if(!s||s.n<0)return oldState();
 return {...s,originalK:s.k,k:(s.kind==='review'?'review-':s.kind==='pair'?'practice-':'plan-')+s.g+'-'+s.f+'-'+s.t+'-'+(s.n+1)}
};
tex09=function(s){return s.kind==='tour'?paperTex(s):s.root?tex({...s,k:s.originalK}):oldTex(s)};
if(!location.hash&&location.pathname.endsWith('sequence.html'))history.replaceState(null,'',base(7,1,1));
if(parse()||page()==='work'||page()==='program'||page()==='topic')draw();
})();
