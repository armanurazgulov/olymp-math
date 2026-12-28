(() => {
'use strict';
const model=window.school11;
const oldProgram=program09, oldState=workState09, oldTex=tex09;
const title={d:'Входная диагностика',m:'Разнобой',c:'Тренировочная олимпиада',f:'Итоговая олимпиада',r:'Дорешивание'};
const scope=['','Основа','Расширенный','Все темы'];
const base=(g,f,t)=>`#program/${g}/route/${f}/${t}`;
const href=(s,i=s.n,key=s.key,part=s.part,plain=s.plain)=>s.root+'/'+(i+1)+'/'+(key?'teacher':'student')+'/'+part+(plain?'/plain':'')+(i===s.n&&part!=='pair'&&s.pick?'/pick-'+s.pick:'');
const word=(n,a,b,c)=>ntext(n,a,b,c);
const weeks=n=>word(n,'неделя','недели','недель');
const classes=n=>word(n,'занятие','занятия','занятий');
const names=n=>word(n,'тема','темы','тем');
const route=(g,f,t)=>model.routes[g+'/'+f+'/'+t];
const groups=(s,n)=>model.lessons[s.g+'-'+s.rows[n][2]]||[];
const division=(s,n)=>groups(s,n).flatMap(z=>z[2]).length;
const pairNames=row=>[...new Set(row[6].map(x=>indexTasks.get(x).main))].map(esc).join(' + ');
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
  <div class="p9-controls no9"><button class="action primary" data-act09="print">Печать / PDF</button><button class="action" data-act09="tex">Скачать LaTeX</button><button class="action" data-paper12>Ссылка ученику</button></div>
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
 if(part==='pair'&&rows[n][6]?.length){
  const items=rows[n][6];return {...s,n,kind:'pair',k:g+'-pair-'+n,mix:true,items,split:items.length,key:role==='teacher',part:'class',plain:false}
 }
 let [kind,pn,i]=rows[n],mix=kind!=='t',items=ids(s,kind==='r'?n-1:n);
 if(!mix){
  const fixed=division(s,n),origin=items.slice(fixed),spare=rows[n][5];
  const key=location.hash.split('/').find(x=>/^pick-[0-9a-z]{1,4}$/.test(x));
  const mask=key?parseInt(key.slice(5),36):0, pool=origin.concat(spare);
  s.pool=pool;s.origin=origin;
  const marked=rows[n][4]?origin.slice(-rows[n][4]):[];
  s.options=marked;
  if(mask>0&&mask<2**pool.length){
   s.pick=mask.toString(36);
   const chosen=pool.filter((_,j)=>(mask>>j)&1);
   const extra=chosen.filter(x=>marked.includes(x));
   const ordinary=chosen.filter(x=>!marked.includes(x)).sort((a,b)=>indexTasks.get(a).level-indexTasks.get(b).level);
   items=items.slice(0,fixed).concat(ordinary,extra);
   s.rows=rows.slice();s.rows[n]=[kind,pn,i,items,extra.length,pool.filter(x=>!chosen.includes(x)),rows[n][6]];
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
const label=(s,n)=>s.rows[n][0]==='t'?topics[s.rows[n][2]]:title[s.rows[n][0]];
function returns(s,n){
 if(s.rows[n][0]!=='t')return [];
 return ids(s,n).slice(division(s,n)).flatMap((id,k)=>{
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
 const {g,f,t}=s;
 return `<details class="s11-guide"><summary>Как пользоваться календарём</summary>
 <p><b>Выберите объём.</b> Начните с основы, если на диагностике ученик часто останавливается на первом шаге. Для уверенной группы возьмите расширенный курс. В полном есть все тематические листки класса. Увеличение частоты встреч меняет длительность курса и интервалы повторения. Объём меняется отдельно.</p>
 <p><b>На занятии.</b> Разберите первый приём и сразу дайте задачу на него. Затем спросите, что изменилось в следующем условии. Два доказательства с обсуждением могут занять целый урок. Если ученик застрял, перенесите оставшуюся часть листка на следующую встречу.</p>
 <p><b>Дома.</b> В недельной работе обычно 5–8 задач, при двух встречах 4–6, при трёх 3–5. Звёздочки можно пропустить. В числе заданий есть новые задачи на пройденное через 1–2 или 3–5 недель. В блоке «Повторение приёмов» преподаватель выбирает одну старую задачу для устного обсуждения. В конце курса оставшиеся приёмы собраны для повторения после итогового тура.</p>
 <p><b>Ещё одна попытка.</b> После двух связанных тем откройте тренировку. Ученик получает отдельные задачи без названий приёмов. Предложите её вместо части домашнего задания или перед разнобоем. В календаре дополнительная работа не занимает отдельную неделю.</p>
 <p><b>Как проверить перенос.</b> В разнобое предложите выбрать метод без названия темы. На олимпиаде попросите сдать полные доказательства. Если ученик узнаёт приём только после подсказки, отложите новую тему и посвятите следующую встречу разбору ошибки.</p>
 <p>Порядок опирается на открытые программы <a href="https://math.mosolymp.ru/2025_khamovniki_7" rel="noopener" target="_blank">Хамовников</a>, <a href="https://mmmf.msu.ru/archive/20242025/z7/" target="_blank" rel="noopener">Малого мехмата</a> и <a href="https://systematika.org/online-courses/live-math/programma" target="_blank" rel="noopener">Систематики</a>. Интервалы и объём выбраны для этого курса. <a href="https://github.com/armanurazgulov/olymp-math/blob/main/REVIEW-12.md" target="_blank" rel="noopener">Подробнее о методике и проверке на группе ↗</a></p>
 </details>`
}
// Revisit each explanation once without reassigning the original problem.
const recallCache=new Map();
function recall(s,n){
 const key=s.g+'/'+s.f+'/'+s.t;
 if(!recallCache.has(key)){
  const plan=s.rows.map(()=>[]),end=plan.length-1;
  for(let j=0;j<s.rows.length;j++){
   if(s.rows[j][0]!=='t')continue;
   const cells=groups(s,j),used=new Set();
   for(let i=0;i<cells.length;i++){
    const near=i%2===0,lo=near?1:3,hi=near?2:5;
    const candidates=[];
    for(let k=j+1;k<=end;k++){
     const dt=week(s,k)-week(s,j);
     if(dt>hi)break;
     if(dt>=lo&&s.rows[k][0]==='t')candidates.push(k)
    }
    if(!candidates.length){
     for(let k=j+1;k<=end;k++){
      const dt=week(s,k)-week(s,j);
      if(dt>5)break;
      if(dt>=1&&s.rows[k][0]==='t')candidates.push(k)
     }
    }
    const score=k=>plan[k].length+Number(used.has(k))*3;
    const to=candidates.sort((a,b)=>score(a)-score(b)||a-b)[0]??end;
    plan[to].push([j,i]);used.add(to)
   }
  }
  recallCache.set(key,plan)
 }
 return recallCache.get(key)[n]
}
function memory(s){
 if(!s.key||s.kind==='pair'||s.part==='home')return '';
 const items=recall(s,s.n);if(!items.length)return '';
 const last=s.n===s.rows.length-1;
 return `<details class="no9 l12-edit l12-recall"><summary>${last?'После итогового тура · что повторить':'Повторение приёмов · выберите один'}</summary>
 <p>Покажите только условие старой задачи. Попросите восстановить первый шаг, объяснить, какое условие его разрешает, и придумать пример, где он не сработает. Если ход вспомнился сразу, переходите к новому материалу.</p>
 ${items.map(([j,i])=>{
 const [name,body,x]=groups(s,j)[i],r=indexTasks.get(x[0]);
 return `<details><summary>${esc(name)} <small>· занятие ${j+1}</small></summary>
 <p>${r.context?fmt(r.context)+' ':''}${fmt(r.q)}</p><details><summary>Вспомнить объяснение</summary><p>${fmt(body)}</p></details><a class="link" href="${href(s,j,true,'class',false)}">К разбору · ${esc(label(s,j))} →</a></details>`
 }).join('')}</details>`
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
  const c=division(s,n),home=theme?rows[n][3].length-c:0,star=rows[n][4];
  const ideas=theme?groups(s,n).map(z=>esc(z[0])).join(' · '):'';
  const extra=rows[n][6]?.length?`<a class="s11-row l12-pair" id="pair12-${n}" href="${href(s,n,true,'pair',false)}"><span class="s11-time">После занятия ${n+1}</span><span class="s11-title"><b>Тренировка по двум темам</b><small>${pairNames(rows[n])}</small></span><span class="s11-area">${count(rows[n][6].length)}</span><span>→</span></a>`:'';
  if(s.training&&theme)return extra;
  const sub=theme?(rev.length?'В ДЗ повторяем · '+rev.map(r=>esc(r.name)).join(' · '):''):info[kind];
  return `<a class="s11-row s11-${kind}" id="s11-n${n}" data-check11="${esc(related.join(' · '))}" href="${href(s,n,true,'all',false)}">
   <span class="s11-time">Неделя ${week(s,n)}<small>Занятие ${n+1}</small></span>
   <span class="s11-title"><b>${esc(label(s,n))}</b>${theme?`<small class="l12-skills">${ideas}</small><small class="l12-size">${c} в классе · ${home} дома${star?' · '+star+' из них по желанию':''}</small>`:''}${sub?`<small>${sub}</small>`:''}${related.length?'<small class="s11-found" hidden></small>':''}${oral.length?`<small>Устно · ${oral.map(i=>esc(topics[i])).join(' · ')}</small>`:''}</span>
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
   <div class="s11-count"><strong>${current}</strong><span>${rows.filter(x=>x[6]?.length).length} тренировок по двум темам</span></div>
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
 if(s.kind==='pair')return s.key?'Тренировка · '+pairNames(s.rows[s.n]):'Тренировочная работа';
 if((s.part==='home'||s.plain)&&!s.key)return s.part==='home'?'Домашняя работа':'Классная работа';
 return label(s,s.n)
}
function ideaFor(s,id){
 return s.mix||s.plain?null:groups(s,s.n).find(z=>z[2][0]===id)
}
function chooser(s){
 if(!s.key||s.mix||s.part==='class')return '';
 const base=s.items.slice(s.split);
 return `<details class="no9 l12-edit"><summary>Подобрать ДЗ · ${count(base.length)}${s.pick?' · свой вариант':''}</summary>
 <p>Отметьте задания и нажмите «Применить». Выбор сохранится в ссылке ученику, PDF и LaTeX. Задачи для тренировок хранятся отдельно.</p>
 ${s.pool.map((id,j)=>{
  const v=indexTasks.get(id);
  return `<label><input type="checkbox" data-hw12="${j}" ${base.includes(id)?'checked':''}><span><small>${j<s.origin.length?'ДЗ '+(j+1):'Резерв'}${s.options.includes(id)?' ★':''} · ${v.main===topics[s.i]?'по теме':'повторение · '+esc(v.main)} · уровень ${v.level} <a href="#card/${id}" target="_blank" rel="noopener">Разбор ↗</a></small>${v.context?fmt(v.context)+' ':''}${fmt(v.q)}</span></label>`
 }).join('')}
 <div><button class="action primary" data-use12>Применить · ${base.length}</button> <a class="link" href="${href({...s,pick:''})}" data-reset12>Вернуть исходное ДЗ</a></div></details>`
}
function materials(s){
 if(!s.key||s.mix||!s.rows[s.n][6].length)return '';
 return `<div class="no9 l12-spares"><a class="link" href="${href(s,s.n,true,'pair',false)}">Тренировка · ${pairNames(s.rows[s.n])} →</a></div>`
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
 const {kind,g,f,t,rows,n}=s,rev=returns(s,n);
 const time=g<7?45:g<9?60:90;
 const cues={pair:'Темы видны только преподавателю. Попросите ученика сначала выбрать приём для каждой задачи, а после решения объяснить, по какому признаку он его выбрал.',d:'Дайте 25–35 минут на самостоятельный поиск. Попросите рассказать, с чего ученик начал и что удалось доказать. Задачи проверяют стартовый уровень, отдельные приёмы встретятся позже.',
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
 const quick=kind==='pair'?[]:questions(s,n);
 const warm=s.part==='home'||!quick.length?'':`<div class="s11-oral"><b>Разминка · 1–2 минуты на вопрос</b>${quick.map(i=>{
   const [q,a]=model.prompts[i];
   return `<details><summary>${esc(q)}</summary><p>${esc(a)}</p><small>${esc(topics[i])}</small></details>`
 }).join('')}</div>`;
 const reviews=s.part!=='class'&&rev.length?`<div><b>Повторение в домашней работе</b>${rev.map(x=>`<p>№ ${x.k} · <a class="link" href="${href(s,x.before,true,'class',false)}">${esc(x.name)}</a> · занятие ${x.before+1}, ${x.lag===1?'неделю':weeks(x.lag)} назад</p>`).join('')}</div>`:'';
 return !note&&!reviews&&!warm?'':`<div class="s11-coach no9">${note?`<p>${esc(note)}</p>`:''}${reviews}${warm}${match}</div>`
}
function block(s,home){
 if(home&&s.mix||s.part===(home?'class':'home'))return '';
 const list=home?s.items.slice(s.split):s.items.slice(0,s.split);
 const name=home?'Домашняя работа':s.mix?(s.kind==='r'?'Задачи прошедшего тура':'Задачи'):'Классная работа';
 return `<section class="p9-block"><h3>${name} <small>${count(list.length)}${home&&s.rows[s.n][4]?' · ★ по желанию':''}</small></h3>${list.map((id,j)=>{
  const r=indexTasks.get(id);
  const proof=!s.key?'':`<div class="p9-sol"><div class="p9-meta"><a class="link" href="./index.html${url(r.main)}">${esc(r.main)}</a>${dots([r])}<a class="link" href="./index.html#card/${id}" target="_blank" rel="noopener">${esc(id)} ↗</a></div>
   ${r.refs.map(([a,b,src,detail])=>`<small>${esc(a)} · ${esc(b)}${detail?' · '+esc(detail):''}</small>`).join('')}
   ${r.personalHint?'<p><b>Подсказка. </b>'+fmt(r.personalHint)+'</p>':''}
   <p><b>Решение. </b>${fmt(r.textSolution||r.sol)}</p>
   ${r.figure?solutionPreview(r):''}${original10(r,true)}${r.answer?'<p><b>Ответ. </b>'+fmt(r.answer)+'</p>':''}</div>`;
  const z=home?null:ideaFor(s,id);
  const idea=z?`<div class="p10-idea l12-idea"><strong>${esc(z[0])}</strong><div>${fmt(z[1])}</div></div>`:'';
  const star=home&&j>=list.length-s.rows[s.n][4];
  return `<article class="p9-problem" data-id="${id}">${idea}<span class="p9-no">${j+(s.first||1)}.${star?'<sup aria-label="По желанию">★</sup>':''}</span><div>${r.context?'<p>'+fmt(r.context)+'</p>':''}<p>${fmt(r.q)}</p>${r.fig||''}${help10(s,home,j,r)}${proof}</div></article>`
 }).join('')}</section>`
}
function sheet11(s){
 const {n,rows,g,k,mix,key,part,plain}=s;
 const sw=(flag,label,role,section)=>`<a href="${href(s,n,role,s.kind==='pair'?'pair':section)}"${active(flag)}>${label}</a>`;
 const step=i=>rows[i]?`<a class="link" href="${href(s,i,key,'all',false)}">${i<n?'← ':''}${esc(label(s,i))}${i>n?' →':''}</a>`:'';
 const theory=mix||plain||part==='home'?'':`<details class="p9-th no9"><summary>Теория и приёмы</summary>${db.theory[topics[s.i]].filter(Boolean).map(v=>'<p>'+fmt(v)+'</p>').join('')}<a class="link" href="./index.html#topic/${s.i}">Все задачи по теме →</a></details>`;
 return `<section class="read p9 p9-work s11-work">
  <div class="p9-tools no9"><a class="link" data-back11="${n}" href="${s.root}">← Календарь · ${g} класс</a><span>Занятие ${n+1} из ${rows.length}</span></div>
  <h2>${esc(head(s))}</h2><p class="p9-sub">${g} класс · Неделя ${week(s,n)} · Занятие ${n+1}${key?' · Для преподавателя':''}</p>
  <div class="p9-panel no9"><div class="p9-group">${sw(!key,'Ученик',false,part)}${sw(key,'Преподаватель',true,part)}</div>
  ${mix?'':`<div class="p9-group">${sw(part==='all','Весь листок',key,'all')}${sw(part==='class','Класс',key,'class')}${sw(part==='home','Дом',key,'home')}</div>`}</div>
  <div class="p9-controls no9"><button class="action primary" data-act09="print">Печать / PDF</button><button class="action" data-act09="tex">Скачать LaTeX</button><button class="action" data-student11>Ссылка ученику</button>
   ${mix||part==='home'?'':`<a class="action p10-switch" href="${href(s,n,key,part,!plain)}">${plain?'Показать пояснения':'Только задачи'}</a>`}</div>
  ${chooser(s)}${memory(s)}${coaching(s)}${outcomePanel10(s)}${block(s,false)}${block(s,true)}${materials(s)}${theory}
  <div class="p9-nav no9">${key?s.kind==='pair'?`<a class="link" href="${s.root}/practice">Все тренировки</a>`:step(n-1)+step(n+1):''}</div></section>`
}
function tex(s){
 let body='\\begin{center}\\textbf{'+texProse(head(s))+'} · '+s.g+' класс · Занятие '+(s.n+1)+'\\end{center}\n';
 for(const home of [false,true]){
  if(s.part===(home?'class':'home'))continue;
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
  const s=parse();if(s)clip(new URL(href(s,s.n,false,s.kind==='pair'?'pair':s.part),location.href).href)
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
 return {...s,originalK:s.k,k:(s.kind==='pair'?'practice-':'plan-')+s.g+'-'+s.f+'-'+s.t+'-'+(s.n+1)}
};
tex09=function(s){return s.kind==='tour'?paperTex(s):s.root?tex({...s,k:s.originalK}):oldTex(s)};
if(!location.hash&&location.pathname.endsWith('sequence.html'))history.replaceState(null,'',base(7,1,1));
if(parse()||page()==='program'||page()==='topic')draw();
})();
