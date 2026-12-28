'use strict';
function texProse(s){
 const symbols={'△':'triangle','∠':'angle','∼':'sim','≥':'ge','≤':'le','≠':'ne','→':'to','±':'pm','×':'times','∞':'infty','⊥':'perp','∥':'parallel','∈':'in','√':'surd'};
 return String(s||'').split('$').map((part,i)=>i%2?part.replace(/\\(tg|ctg|arctg)\b/g,'\\operatorname{$1}').replace(/\\divby\b/g,'\\mathrel{\\vdots}').replace(/\\([NZR])\b/g,'\\mathbb{$1}'):part.replace(/(?<!\\)([%_&#])/g,'\\$1').replace(/[△∠∼≥≤≠→±×∞⊥∥∈√]/gu,c=>'$\\'+symbols[c]+'$').replaceAll('ᶜ','$^{c}$').replaceAll('"','\\textquotedbl{}')).join('$')
}
async function printLesson(b){
 const owner=b.closest('.sheet-page'),old=b.textContent;
 if(!owner)return;
 b.disabled=true;b.textContent='Готовим рисунки…';
 try{
  await Promise.all([...owner.querySelectorAll('img')].map(async img=>{
   if(img.dataset.pic){
    look.unobserve(img);
    if(!img.src)img.src=await loadPicture(img.dataset.pic);
   }
   await img.decode();img.classList.remove('pending','retry');
  }));
  await document.fonts.ready;
  if(owner.isConnected)window.print();
 }catch{notice('Не все рисунки загрузились. Повторите печать.')}
 finally{b.textContent=old;b.disabled=false}
}
// A single route keeps class, path and lesson frequency when a topic is opened.
function rememberCourse(){
 const h=location.hash.split('/');
 if(h[0]==='#plan' && /^(?:[5-9]|10|11)$/.test(h[1])){
  grade=+h[1];advanced=h[2]==='1';freq=/^[123]$/.test(h[3])?+h[3]:1;
 }else if(['#test','#sheet','#week'].includes(h[0])&&/^(?:[5-9]|10|11)\.[1-8]$/.test(h[1])){
  grade=+h[1].split('.')[0];advanced=h[2]==='1';freq=/^[123]$/.test(h[3])?+h[3]:1;
 }else if(h[0]==='#plan'){
  try{const p=JSON.parse(localStorage.getItem('om-course-3'));if(p&&Number.isInteger(p[0])&&p[0]>=5&&p[0]<=11&&[1,2,3].includes(p[2]))[grade,advanced,freq]=p}catch{}
 }
}
function courseHash(key='plan',v=grade){return '#'+key+'/'+v+'/'+Number(advanced)+'/'+freq}
function setCourse(resetModule=false){
 try{localStorage.setItem('om-course-3',JSON.stringify([grade,advanced,freq]))}catch{}
 if(page()==='plan'){const rest=resetModule?'':location.hash.split('/').slice(4,6).filter((x,i)=>i===0?/^[1-8]$/.test(x):validWeek05(x)).map(x=>'/'+x).join('');history.replaceState(null,'',courseHash()+rest)}
}
function courseView(){
 const c=window.olympRoadmap;
 const year=c.years[grade],rhythm=c.rhythms[freq],track=advanced?'Сильный маршрут':'Базовый маршрут';
 const yearTabs=Array.from({length:7},(_,i)=>'<button data-grade="'+(i+5)+'" class="year-tab" aria-pressed="'+(grade===i+5)+'">'+(i+5)+'<span> класс</span></button>').join('');
 const blocks=db.plan.filter(x=>x.grade===grade).map(x=>{
  const n=x.block,k=grade+'.'+n,mod=c.modules[k],test=c.tests[k],week=n*4-3;
  const hasWeeks=program04.modules[k],from='/from/'+courseHash('plan',grade).slice(6)+'/'+n+(hasWeeks?'/'+selectedWeek04(k):'');const topicLinks=mod.topics.map(t=>'<a href="'+url(t)+from+'">'+esc(t)+'</a>').join('');
  const warm=mod.needs.map(s=>{const [g,b]=String(s).split('.').map(Number),m=db.plan.find(z=>z.grade===g&&z.block===b);return m?'<a class="link" href="'+courseHash('plan',g)+'/'+b+'">'+s+' · '+esc(m.title)+'</a>':''}).filter(Boolean).join(' · ');
  const actions='<div class="course-links"><a class="action" href="'+courseHash('sheet',k)+'">'+(hasWeeks?'Обзор модуля · возможны повторы':'Подборка модуля · 11 задач')+'</a>'+planRef(x)+'</div>';
  const explore='<details class="week-detail"><summary>План четырёх недель</summary>'+(warm?'<p class="course-note">Опора на пройденное &nbsp; '+warm+'</p>':'')+'<ol>'+mod.weeks.map((s,i)=>'<li><span>Неделя '+(week+i)+'</span><div>'+fmt(s)+'</div></li>').join('')+'</ol><p><strong>Когда двигаться дальше. </strong>'+fmt(mod.check)+'</p><p><strong>Если пока трудно. </strong>'+fmt(mod.fix)+'</p></details>';
  const exam=test?'<div class="trial"><div><div class="subline">Тренировочная олимпиада '+(n/2)+' · '+esc(test.time)+'</div><h4>'+esc(test.title)+'</h4><p>'+fmt(test.pass)+'</p><details class="audit-detail"><summary>Как разобрать тур</summary><p>'+fmt(test.review)+'</p><ol>'+test.items.map(t=>'<li>'+fmt(t)+'</li>').join('')+'</ol></details></div><a class="action" href="'+courseHash('test',k)+'">Открыть тур ↗</a></div>':'';
  return '<article class="module" id="mod-'+n+'"><div class="mod-id">'+String(n).padStart(2,'0')+'</div><div class="mod-text">'+context04(k,track)+'<h3>'+esc(x.title)+'</h3>'+(hasWeeks?weekPanel04(k,mod):'<p class="mod-goal">'+fmt(x.goal)+'</p>'+actions+'<p class="course-note">Недели '+week+'–'+(week+3)+' · общий комплект на модуль</p>')+'<div class="course-topics">'+topicLinks+'</div>'+supplement04(k,from)+(hasWeeks?'':'<p>'+fmt(advanced?x.strong:x.base)+'</p>'+(advanced?'<p><b>Углубление. </b>'+fmt(mod.stretch)+'</p>':''))+recall04(k,mod)+explore+(hasWeeks?actions:'')+exam+'</div></article>'
 }).join('');
 const sourceList=Object.entries(c.sources).filter(([id,s])=>/^https?:\/\//.test(s.url)).map(([id,s])=>'<li><a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.title)+' ↗</a> '+esc(s.note)+'</li>').join('');
 return '<section class="course-page"><div class="course-kicker">Программа подготовки · 5–11 классы</div><h2>Путь к международной олимпиаде</h2><div class="years" role="group" aria-label="Год обучения">'+yearTabs+'</div><div class="course-intro"><div><span class="subline">'+grade+' класс · 32 недели · 4 тура</span><h3>'+esc(year.headline)+'</h3><p>'+fmt(year.goal)+'</p><p class="course-note">'+year.events.map(esc).join(' · ')+'</p></div><div class="preferences"><label>Уровень '+select('route',['Базовый маршрут','Сильный маршрут'],Number(advanced),'Маршрут')+'</label><label>Расписание '+select('freq',['1 занятие в неделю','2 занятия в неделю','3 занятия в неделю'],freq-1,'Частота занятий')+'</label></div></div>'+
 '<div class="course-context"><details><summary>С чего начать</summary><p>'+fmt(year.entry)+'</p><p>'+fmt(year.recovery)+'</p></details><details><summary>Занятия и домашняя работа</summary><p>'+fmt(rhythm.lessons)+'</p><p>'+fmt(rhythm.homework)+'</p><p>'+fmt(rhythm.feedback)+'</p></details></div>'+
 (weeks06().length===32?yearIndex05():'')+'<div class="tour04"><b>Туры</b>'+[2,4,6,8].map(i=>'<a class="link" href="'+courseHash('test',grade+'.'+i)+'">№ '+(i/2)+' · '+(4*i)+'-я неделя</a>').join('')+'</div><div class="course-index"><div class="subline">'+track+' · Перейти к модулю</div>'+db.plan.filter(m=>m.grade===grade).map(x=>'<button data-jump="'+x.block+'">'+x.block+'. '+esc(x.title)+'</button>').join('')+'</div>'+
 blocks+'<div class="year-end"><div class="subline">Итог года</div><h3>'+esc(year.exit)+'</h3><a class="link" href="#tasks/imo">Задачи IMO и шорт-листа →</a> '+(grade<11?'<button class="action primary" data-next-year>Перейти в '+(grade+1)+' класс →</button>':'')+'</div><details class="sources"><summary>Методические ориентиры и архивы</summary><ul>'+sourceList+'</ul></details></section>'
}
function moduleJump(i){document.querySelector('#mod-'+Number(i))?.scrollIntoView({block:'start'})}
function toModule(){
 if(page()==='plan' && !query.value.trim() && location.hash.split('/')[4])requestAnimationFrame(()=>moduleJump(location.hash.split('/')[4]));
}
function assignment(){
 const [,k]=location.hash.split('/'),tour=page()==='test',obj=window.omSheets?.[k];
 const unit=db.plan.find(x=>x.grade+'.'+x.block===k);
 if(!unit||!obj||tour&&!obj.test?.length)return '<div class="read"><a href="#plan" class="link">К программе</a></div>';
 const [g,n]=k.split('.').map(Number);
 const test=window.olympRoadmap.tests[k];
 const w=page()==='week'?selectedWeek04(k):0;if(page()==='week'&&!w)return '<a href="#plan" class="link">К программе</a>'; const groups=lessonGroups();
 const chosen=groups.filter(([s,ids])=>ids?.length);
 const ids=chosen.flatMap(x=>x[1]),title=tour?test.title:w?weeks06()[w-1].title:unit.title;
 const solutions=location.hash.endsWith('/teacher');
 const {mode}=sheetMode(),numbers=visibleNumbers04();
 const label=tour?'Тренировочная олимпиада '+(n/2):w?'Неделя '+w+' · '+(advanced?'Сильный':'Базовый')+' · '+freq+' '+(freq===1?'раз':'раза')+' в неделю':'Подборка модуля '+k;
 const content=chosen.map(([name,group])=>'<section class="problem-group'+(tour?' day':'')+'"><h3>'+esc(name)+'</h3>'+group.map(id=>{
  const r=indexTasks.get(id),i=numbers.get(id);
  if(!r)return '';
  const src=r.refs.map(([event,place])=>esc([event,place].filter(Boolean).join(' · '))).join(' / ');
  const fig=r.figure&&(r.release||r.revision06||r.revision07)?solutionPreview(r):'';
  const analysis=needsScan(r)?'<img class="scan pending" alt="Разбор '+r.id+'" data-pic="'+esc(r.solution)+'">':'<div>'+fig+'<p>'+fmt(r.textSolution||r.sol)+'</p>'+(r.proofFig?'<div class="drawing">'+r.proofFig+'</div>':'')+(r.answer?'<p><b>Ответ. </b>'+fmt(r.answer)+'</p>':'')+'</div>';
  return '<article class="statement-row" data-task="'+id+'"><span class="serial">'+i+'.</span><div><span class="permanent-id">'+esc(id)+'</span>'+(r.context?'<p>'+fmt(r.context)+'</p>':'')+'<p>'+fmt(r.q)+'</p>'+(src&&(!tour||solutions)?'<small>'+src+'</small>':'')+(r.fig?'<div class="drawing">'+r.fig+'</div>':'')+(r.art||[]).map(src=>'<img data-pic="'+esc(src)+'" class="scan pending" alt="Рисунок к условию">').join('')+(r.scanRequired?'<img data-pic="'+esc(r.condition)+'" class="scan pending" alt="Исходный рисунок">':'')+(solutions?'<div class="teacher-proof"><b>'+proofLabel(r)+'</b>'+hintPanel(r,'Как навести на решение')+analysis+(r.teacherNote?'<p class="point04"><strong>'+(tour?'Как оценивать. ':'На занятии. ')+'</strong>'+fmt(r.teacherNote)+'</p>':'')+'<a class="link" href="#card/'+id+'/from/'+g+'/'+Number(advanced)+'/'+freq+'/'+n+(w?'/'+w:'')+'">'+id+' · Открыть карточку ↗</a></div>':'')+'</div></article>'
 }).join('')+'</section>').join('');
 const root=w?weekURL04(k,w):courseHash(tour?'test':'sheet',k),href=root+(mode==='all'?'':'/'+mode);
 return '<section class="sheet-page read"><div class="sheet-nav"><a class="link" href="'+courseHash('plan',g)+'/'+n+(w?'/'+w:tour&&program04.modules[k]?'/'+(n*4):'')+'">← '+g+' класс · Программа</a><a class="action" href="'+href+(solutions?'':'/teacher')+'">'+(solutions?'Только условия':'Показать решения')+'</a></div><div class="course-kicker">'+g+' класс · '+label+(tour?' · '+esc(test.time):'')+(solutions?' · Для преподавателя':'')+'</div><h2>'+esc(title)+'</h2>'+
 (w?weekTabs04(k,w,mode,solutions):'')+lessonNavigation(root,solutions)+'<div class="sheet-actions"><button class="action primary" data-pdf14>Скачать PDF</button><button class="action" data-print>Печать</button><button class="action" data-handout title="Автономный HTML только с условиями">Файл ученику · HTML</button><button class="action" data-export-lesson>'+(solutions?'Решения · .tex':'Условия · .tex')+'</button><button class="action" data-whole>В подборку · '+ids.length+'</button></div>'+
 '<p class="fine04">Файл ученику содержит только условия и открывается без интернета.</p>'+texWarning(ids,solutions)+quickNav04(ids,numbers)+(solutions?(w?weekGuide04(w):tour||mode==='all'?'<p class="mentor">'+fmt(tour?test.review:obj.note||unit.goal)+'</p>':''):'')+content+(w?weekFooter05(w,mode,solutions):'')+'</section>'
}
function sheetMode(){
 const v=location.hash.split('/')[page()==='week'?5:4];
 const two=['10.8','11.8'].includes(location.hash.split('/')[1]);
 const opts=page()==='test'?(two?[['all','Оба дня'],['day1','День 1'],['day2','День 2']]:[['all','Тур']]):[['all','Весь листок'],['class','В классе'],['home','Домашняя работа'],['hard','Углубление']];
 return {opts,mode:opts.some(([key])=>key===v)?v:'all'};
}
function lessonGroups(force){
 const k=location.hash.split('/')[1],s=window.omSheets[k],{opts}=sheetMode(),mode=force||sheetMode().mode; if(page()==='week'){const g=weekly04(k,selectedWeek04(k));return mode==='all'?Object.values(g).flat():g[mode]}
 if(page()==='test'){
  if(opts.length===1)return [['Задачи тура',s.test]];
  const days=[['День 1',s.test.slice(0,3)],['День 2',s.test.slice(3)]];
  return mode==='all'?days:[days[Number(mode.at(-1))-1]];
 }
 const home=[...s.home],extra=[...window.omPractice[k]],stretch=[...s.hard];
 if(advanced){const warm=extra.shift();extra.push(...stretch.splice(0,1));stretch.push(warm)}
 const ordered=[home[0],home[1],extra[0],s.review[0],home[2],extra[1],extra[2]];
 const portions=freq===1?[['На дом',ordered.slice(0,3)],['Повторение',ordered.slice(3,4)],['Самостоятельная практика',ordered.slice(4)]]:
  freq===2?[['После первого занятия',ordered.slice(0,4)],['После второго занятия',ordered.slice(4)]]:
  [['После первого занятия',ordered.slice(0,3)],['После второго занятия',ordered.slice(3,5)],['После третьего занятия',ordered.slice(5)]];
 const groups={class:[['В классе',s.class]],home:portions,hard:[[advanced?'Разминка по выбору':'Углубление',stretch]]};
 return mode==='all'?Object.values(groups).flat():groups[mode];
}
function sheetIds(){return lessonGroups().flatMap(g=>g[1])}
function lessonNavigation(root,teacher){
 const {mode,opts}=sheetMode();
 if(opts.length<2)return '';
 return '<div class="sheet-variants" aria-label="Часть листка">'+opts.map(([key,label])=>'<a href="'+root+(key==='all'?'':'/'+key)+(teacher?'/teacher':'')+'"'+(key===mode?' aria-current="page"':'')+'>'+(advanced&&key==='hard'?'Разминка':label)+'</a>').join('')+'</div>';
}

document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b)return;
 const d=b.dataset;
 if(d.jump){setCourse();history.replaceState(null,'',courseHash()+'/'+d.jump);draw();moduleJump(d.jump)}
 if(d.nextYear!==undefined){grade=Math.min(11,grade+1);setCourse(true);draw();scrollTo(0,0)}
 if(d.print!==undefined)printLesson(b); if(d.handout!==undefined)downloadHandout04(b);
 if(d.whole!==undefined){
  const incoming=sheetIds().filter(id=>edited.has(id)&&!sheet.includes(id));
  sheet.push(...incoming);sheetSync();notice('Добавлено в подборку · '+incoming.length)
 }
 if(d.exportLesson!==undefined){
  const ids=sheetIds(),teacher=location.hash.endsWith('/teacher');
  const k=location.hash.split('/')[1],s=window.omSheets[k];
  const sections=lessonGroups(),{mode}=sheetMode();
  const w=page()==='week'?selectedWeek04(k):0;
  const title=page()==='test'?window.olympRoadmap.tests[k].title:w?'Неделя '+w+'. '+weeks06()[w-1].title:db.plan.find(x=>x.grade+'.'+x.block===k).title;
  const tex=studentFile04(ids,teacher,sections,title,mode);





  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([tex],{type:'text/plain;charset=utf-8'}));a.download=page()+'-'+k+(w?'-'+w:'')+(page()==='test'?'':'-'+(advanced?'plus':'base')+'-'+freq+'x')+(mode==='all'?'':'-'+mode)+(teacher?'-solutions':'')+'.tex';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 }
});
