'use strict';
// A lesson in this index has a stable grade/topic address, independent of the calendar.
function install09(){
 const {branches,added,changes,approved}=window.release9;
 for(const [via,t,theory,hint] of branches){
  const parent=Object.keys(db.theory)[via],sec=sectionsByTopic.get(parent);
  const family=Object.values(db.groups[sec]).find(g=>g.includes(parent));
  if(!family||db.theory[t]) throw Error('Раздел '+t);
  db.theory[t]=[theory,hint,''];sectionsByTopic.set(t,sec);family.push(t);
 }
 for(const x of added){
  if(indexTasks.has(x.id))throw Error('Повтор '+x.id);
  const r={title:'Задача '+x.id,extra:[],batch:5,release:9,kind:'Редакторское решение',state:'full',hint:'',answer:'',...x,sec:sectionsByTopic.get(x.main),checked:true,audit:{solution:'text',condition:'edited',math:'checked',method:'checked'}};
  indexTasks.set(r.id,r);db.tasks.push(r)
 }
 for(const [k,d] of Object.entries(changes)){
  const r=indexTasks.get(k);
  if(!r)throw Error('Карточка '+k);
  if(d.main&&d.main!==r.main){
   r.extra=(r.extra||[]).filter(t=>t!==d.main);
   r.sec=sectionsByTopic.get(d.main);
  }
  if(d.sol||d.q||d.main)r.personalHint='';
  Object.assign(r,d);
  if(d.hint)r.personalHint=d.hint;
  if(d.sol){r.textSolution=d.sol;r.audit.solution='text';if(!Object.hasOwn(d,'answer'))r.answer=''}
  if(d.q)r.audit.condition='edited';
  if(r.scanRequired)r.audit.condition='image';
  if(d.q&&r.condition&&!r.scanRequired){r.typed=true;r.corrected09=true}
  r.revised09=true;if(d.refs)r.known09=true;
 }
 for(const k of approved){
  const r=indexTasks.get(k);r.checked=true;r.audit.math=r.audit.method='checked';r.audit09=true
 }
}
const path09=g=>'#program/'+g;
const range09=[5,6,7,8,9,10,11];
const title09=key=>{if(Object.hasOwn(window.school11.names,key))return window.school11.names[key];const [g,i]=key.split('-');return i.startsWith('m')?release9.mix[g][+i.slice(1)]:topics[+i]};
function route09(){
 const h=location.hash.split('/');
 const g=Number(h[1]?.split('-')[0]);
 if(range09.includes(g)){store09('last-grade',String(g));return g}
 const last=+stored09('last-grade',String(grade));return range09.includes(last)?last:grade
}
function links09(i){
 if(!topics[i])return '';
 const a=range09.filter(g=>release9.book[g+'-'+i]);
 return a.length?'<div class="p9-switch"><strong>Листки по теме</strong>'+a.map(g=>'<a href="'+link12(g+'-'+i)+'">'+g+' класс</a>').join('')+'</div>':'';
}
function tabs09(g,mode){
 if(mode==='old')store09('last-grade',String(g));
 const opts=[['topics',path09(g),'По темам'],['mix',path09(g)+'/mix','Разнобои'],['old','#program/'+g+'/route/'+pace09(g)+'/'+stored09('scope12-'+g,String(pace09(g))),'Календарь']];
 return '<nav class="p9-tabs" aria-label="Вид программы">'+opts.map(([k,a,t])=>'<a '+(k===mode?'aria-current="page"':'')+' href="'+a+'">'+t+'</a>').join('')+'</nav>'
}
const focus09={
5:'Учимся объяснять ответ. Начните с коротких задач на логику, затем переходите к перебору, чётности, разрезаниям и первым графам.',
6:'Связываем арифметику с доказательством. После делимости и остатков вернитесь к инвариантам в играх и к раскраскам досок.',
7:'Переходим к строгой геометрии. Сначала углы и параллельность, затем равенство треугольников, дополнительные построения и оценки.',
8:'Собираем несколько приёмов в одном решении. От тождеств и квадратных уравнений переходим к подобию, окружностям, графам и стратегиям.',
9:'Готовимся к длинным задачам регионального этапа. Чередуйте сравнения, многочлены, тригонометрию, геометрию окружности и графовые оценки.',
10:'Углубляем методы. После степеней по модулю и индукции переходите к LTE, после отношений площадей — к тригонометрическим теоремам Чевы и Менелая.',
11:'Отрабатываем выбор метода на задачах отборочного уровня. После тематических серий решайте разнобои без указания подхода и разбирайте полноту доказательств.'
};
const mixed09=['Проверьте исходный уровень до начала новых тем. Отметьте, где ученик не смог выбрать первый шаг.','Проведите после первого блока арифметики. Попросите объяснить выбор свойства числа.','Дайте после задач на выражения и величины. Обсудите переход от текста к математической записи.','Проверьте, где требуется полный перебор, а где помогает общий аргумент.','Сначала предложите построить собственный чертёж. Проверьте, какие свойства использованы без обоснования.','Вернитесь к старым темам после двух новых разделов. Разберите с учеником забытые методы.','Дайте без предварительного повторения. Попросите назвать идею каждой задачи после решения.','Проведите в два тура по пять задач. Во втором туре оценивайте и точность записи доказательства.'];
function stored09(k,otherwise){try{return localStorage.getItem('om-09-'+k)||otherwise}catch{return otherwise}}
function store09(k,value){try{localStorage.setItem('om-09-'+k,value)}catch{}}
function progress09(g){try{return new Set(JSON.parse(stored09('done-'+g,'[]')).filter(k=>release9.book[k]&&k.startsWith(g+'-')))}catch{return new Set()}}
function pace09(g){
 const n=+stored09('pace-'+g,'1');
 return [1,2,3].includes(n)?n:1;
}
function coming09(g,mode){
 const n=pace09(g),done=progress09(g),groups=release9.grades[g],next=[];
 const sectionEnd=release9.flow[g];
 if(mode)release9.mix[g].forEach((_,i)=>next.push('m'+i));
 else {
  next.push('m0');
  groups.forEach(([,ids],j)=>{
   next.push(...ids); 
   for(const [a,end] of sectionEnd.entries())if(j+1===end)next.push('m'+(a+1));
  });
 }
 const pending=next.map(i=>g+'-'+i).filter(k=>!done.has(k)).slice(0,n);
 return '<div class="p9-rate"><label>Встреч в неделю <select id="p9-pace">'+[1,2,3].map(x=>'<option '+(x===n?'selected':'')+'>'+x+'</option>').join('')+'</select></label><span>Объём зависит от темы и частоты встреч</span></div>'+
 (pending.length?'<ol>'+pending.map(k=>'<li><a class="link" href="'+link12(k)+'">'+esc(title09(k))+' →</a></li>').join('')+'</ol>':'<p>Здесь все листки отмечены как пройденные.</p>')+
 '<small>Список обновляется по отметкам на этом устройстве. После профильных разделов в него попадают разнобои. Вы можете открыть любой листок отдельно.</small>'
}
function reviews14(g){
 const f=pace09(g),scope=+stored09('scope12-'+g,String(f));
 const key=g+'/'+f+'/'+scope;
 const route=window.school11.routes[key]||window.school11.routes[g+'/'+f+'/3'];
 const list=route.map((row,n)=>{
  if(!row[7])return '';
  const methods=[...new Set(row[7].map(id=>{
    const name=indexTasks.get(id).main;
    return window.school11.names[g+'-'+topics.indexOf(name)]||name
  }))].join(' · ');
  const title='После занятия '+(n+1);
  return `<div class="p9-row review14" data-title="${esc(norm('разнобой повторение '+title+' '+methods))}"><span aria-hidden="true">↻</span><a href="#program/${g}/route/${f}/${scope}/${n+1}/teacher/review"><span>${title}<small>${esc(methods)}</small></span><span class="p9-count">${count(row[7].length)} <b>→</b></span></a></div>`
 }).join('');
 return `<section class="p9-unit" id="review14"><h3>Короткие разнобои</h3><p class="p9-aim">По текущему календарю · ${['','Основа','Расширенный курс','Все темы'][scope]}. <a class="link" href="#program/${g}/route/${f}/${scope}/practice">Выбрать объём и темп →</a></p>${list}</section>`
}
function program09(){
 const g=route09(),mix=location.hash.split('/')[2]==='mix',groups=release9.grades[g],n=groups.flatMap(a=>a[1]).length,done=progress09(g);
 const sets=mix?[['Диагностика, повторение и контроль',release9.mix[g].map((t,i)=>'m'+i)]]:groups;
 const gs=range09.map(x=>'<a href="'+path09(x)+(mix?'/mix':'')+'" '+(x===g?'aria-current="page"':'')+'>'+x+'</a>').join('');
 const rows=sets.map(([name,ids],j)=>'<section id="p9-unit-'+j+'" class="p9-unit"><h3><span>'+String(j+1).padStart(2,'0')+'</span>'+esc(name)+'</h3>'+(mix?'':'<p class="p9-aim">'+esc(release9.aims[g][j])+'</p>')+ids.map(i=>{
  const k=g+'-'+i,title=title09(k),ids=mix?release9.book[k]:window.school11.routes[g+'/'+pace09(g)+'/3'].find(z=>z[2]===+i)[3],r=ids.map(x=>indexTasks.get(x)),before=range09.filter(z=>z<g&&release9.book[z+'-'+i]).pop();
  const sub=mix?mixed09[+i.slice(1)]:window.school11.lessons[k].map(x=>x[0]).join(' · ');
  return '<div class="p9-row" data-title="'+esc(norm(name+' '+title+' '+sub))+'"><input class="p9-check" type="checkbox" data-progress="'+k+'" aria-label="Пройдено · '+esc(title)+'" '+(done.has(k)?'checked':'')+'><a href="'+link12(k)+'"><span>'+esc(title)+(sub?'<small>'+esc(sub)+'</small>':'')+'</span><span class="p9-count">'+dots(r)+' '+size12(k)+' <b>→</b></span></a></div>'
 }).join('')+'</section>').join('');
 return '<section class="read p9"><div class="p9-grades" aria-label="Выберите класс"><span>Класс</span>'+gs+'</div>'+tabs09(g,mix?'mix':'topics')+'<h2>'+(mix?'Разнобои':'Листки по темам')+' · '+g+' класс</h2><p class="p9-note">'+(mix?'В начале списка собраны отдельные листки на повторение, ниже — прежние подборки по 10 задач. Названия методов видны только преподавателю.':focus09[g])+'</p><div class="p9-stats"><span>'+groups.length+' разделов</span><span>'+ntext(n,'тематический листок','тематических листка','тематических листков')+'</span><a href="'+path09(g)+(mix?'':'/mix')+'">'+(mix?'Листки по темам':'Разнобои')+' →</a></div>'+
 '<details class="p9-plan"><summary>Ближайшие занятия и темп</summary><div id="p9-next">'+coming09(g,mix)+'</div><p>Каждую идею проверьте сразу на задаче. Дома закрепляйте тему листка. Повторение вынесено в отдельные разнобои. Задачи со звёздочкой можно пропустить. Чтобы чередовать разделы и возвращаться к пройденному, откройте календарь.</p><p>Для старта выберите первые задачи, для углубления перейдите к последним. Возвращайтесь к теме в следующем классе с новым набором. После двух разделов проведите разнобой, затем вернитесь к темам с пробелами.</p><p>Галочкой отмечайте пройденные листки. Отметки сохраняются только в этом браузере.</p></details>'+
 '<div class="p9-switch"><a href="#program/'+g+'/route/'+pace09(g)+'/'+stored09('scope12-'+g,String(pace09(g)))+'/practice">Тренировки по двум темам и туры →</a></div><div class="p9-tools">'+(mix?'':'<select id="p9-jump" aria-label="Перейти к разделу"><option value="">К разделу…</option>'+groups.map(([t],i)=>'<option value="'+i+'">'+esc(t)+'</option>').join('')+'</select>')+'<input id="p9-find" type="search" placeholder="Поиск по разделам и темам" aria-label="Найти листок"><span id="p9-done">Пройдено '+done.size+' из '+(n+8)+'</span></div><p id="p9-none" hidden>В этом классе совпадений нет. <a class="link" href="#topics">Все темы</a></p>'+(mix?reviews14(g):'')+rows+'<p class="p9-tail"><a class="link" href="#tasks/olymp10">Новые олимпиадные задачи →</a></p></section>';
}
function workState09(){
 const [,k,role,n,only]=location.hash.split('/');
 if(!Object.hasOwn(release9.book,k))return null;
 const [g,i]=k.split('-'),mix=i.startsWith('m'),split=['3','4','5'].includes(n)?+n:3;
 return {g:+g,i,k,mix,split,plain:location.hash.split('/')[5]==='plain',key:role==='teacher',part:['home','class'].includes(only)?only:'all',items:release9.book[k]};
}
function link09(st,override={}){
 const x={...st,...override};
 return '#work/'+x.k+'/'+(x.key?'teacher':'student')+'/'+x.split+'/'+x.part+(x.plain?'/plain':'')
}
function work09(){
 const st=workState09();if(!st)return program09();
 const {g,i,k,mix,split,key,part,items}=st;
 if(!mix){
  const dest=link12(k,part);
  if(dest.startsWith('#program/')){
   history.replaceState(null,'',dest.replace('/teacher/',key?'/teacher/':'/student/')+(st.plain?'/plain':''));
   return program09()
  }
 }
 store09('last-grade',String(g));
 const all=mix?release9.mix[g].map((_,n)=>'m'+n):release9.grades[g].flatMap(a=>a[1]).map(String);
 const idx=all.indexOf(i),title=title09(k),back=path09(g)+(mix?'/mix':'');
 const step=(p,prev)=>{const a=g+'-'+all[p];return all[p]==null?'':'<a class="link" href="'+link09(st,{k:a})+'">'+(prev?'← ':'')+esc(title09(a))+(prev?'':' →')+'</a>'};
 const option=(field,value,t)=>'<a '+(st[field]===value?'aria-current="page"':'')+' href="'+link09(st,{[field]:value})+'">'+t+'</a>';
 const lesson=mix?mixed09[+i.slice(1)]:'';
 const extraGrades=range09.filter(a=>a!==g&&release9.book[a+'-'+i]&&!mix);
 const same=extraGrades.length?'<p class="p9-again">Та же тема в других классах '+extraGrades.map(a=>'<a class="link" href="'+link09(st,{k:a+'-'+i})+'">'+a+'</a>').join(' · ')+'</p>':'';
 const theory=mix?'':'<details class="p9-th"><summary>Теория и приёмы</summary>'+db.theory[title].filter(Boolean).map(s=>'<p>'+fmt(s)+'</p>').join('')+'<a class="link" href="#topic/'+i+'">Все задачи по теме →</a>'+same+'</details>';
 function block(home){
  if(part===(home?'class':'home'))return '';
  const ids=home?items.slice(split):items.slice(0,split),name=home?'Домашняя работа':'Классная работа';
  return '<section class="p9-block"><h3>'+name+' <small>'+count(ids.length)+'</small></h3>'+ids.map((x,j)=>{
   const r=indexTasks.get(x);
   const desc=r.context?'<p>'+fmt(r.context)+'</p>':'';
   const scan=needsScan(r),answer=r.answer?'<p><b>Ответ. </b>'+fmt(r.answer)+'</p>':'';
   const proof=key?'<div class="p9-sol"><div class="p9-meta"><a class="link" href="'+url(r.main)+'">'+esc(r.main)+'</a>'+dots([r])+'<a class="link" href="#card/'+x+'">'+esc(x)+' ↗</a></div>'+r.refs.map(([a,b])=>'<small>'+esc(a)+' · '+esc(b)+'</small>').join('')+(r.personalHint?'<p><b>Подсказка. </b>'+fmt(r.personalHint)+'</p>':'')+'<p><b>Решение. </b>'+(scan?'':' '+fmt(r.textSolution||r.sol))+'</p>'+(scan?'<img class="scan pending" alt="Разбор '+x+'" data-pic="'+esc(r.solution)+'">':'')+(r.figure?solutionPreview(r):'')+original10(r,true)+answer+'</div>':'';
   return '<article class="p9-problem" data-id="'+x+'">'+entry10(st,home,j,r)+'<span class="p9-no">'+(j+1)+'.</span><div>'+desc+'<p>'+fmt(r.q)+'</p>'+help10(st,home,j,r)+proof+'</div></article>'
  }).join('')+'</section>';
 }
 return '<section class="read p9 p9-work"><div class="p9-tools no9"><a class="link" href="'+back+'">← '+(mix?'Разнобои':'Листки по темам')+' · '+g+' класс</a><span>Листок '+(idx+1)+' из '+all.length+'</span></div><h2>'+esc(title)+'</h2><p class="p9-sub">'+g+' класс'+(key?' · Решения для преподавателя':'')+'</p>'+
 '<div class="p9-panel no9"><div class="p9-group">'+option('key',false,'Ученик')+option('key',true,'Преподаватель')+'</div><div class="p9-group">'+option('part','all','Весь листок')+option('part','class','Класс')+option('part','home','Дом')+'</div><div class="p9-group" aria-label="Класс и дом">'+[3,4,5].map(x=>option('split',x,x+' + '+(10-x))).join('')+'</div></div>'+
 '<div class="p9-controls no9"><button class="action primary" data-pdf14>Скачать PDF</button><button class="action" data-act09="print">Печать</button><button class="action" data-act09="tex">Скачать LaTeX</button><button class="action" data-act09="copy">Ссылка на листок</button>'+mode10(st)+'</div>'+
 (st.plain||part==='home'?'':mix?(key?'<p class="p9-note no9">'+esc(lesson)+'</p>':''):theory)+outcomePanel10(st)+block(false)+block(true)+'<div class="p9-nav no9">'+step(idx-1,true)+step(idx+1,false)+'</div></section>';
}
function tex09(st){
 const {items,k,key,part,split,g}=st;
 let body='\\begin{center}\\textbf{'+texProse(title09(k))+'} · '+g+' класс\\end{center}\n';
 for(const home of [false,true]){
  if(part===(home?'class':'home'))continue;
  const ids=home?items.slice(split):items.slice(0,split);
  body+='\\subsection*{'+(home?'Домашняя':'Классная')+' работа}\n'+output(false,false,ids,home||st.mix||st.plain?'':release10.ideas[k])+'\n';
  if(key)body+='\\subsection*{Решения}\n'+output(true,false,ids)+'\n';
 }
 return latexDocument04(body,false);
}
document.addEventListener('input',e=>{
 if(e.target.id!=='p9-find')return;
 const words=norm(e.target.value).split(/\s+/);let found=0;
 for(const unit of main.querySelectorAll('.p9-unit')){
  let n=0;
  for(const row of unit.querySelectorAll('.p9-row')){row.hidden=!words.every(w=>row.dataset.title.includes(w));if(!row.hidden)n++}
  unit.hidden=!n;found+=n;
 }
 $('#p9-none').hidden=found>0
});
document.addEventListener('change',e=>{
 if(e.target.id==='p9-jump'){
  if(e.target.value!==''){
   const find=$('#p9-find');find.value='';find.dispatchEvent(new Event('input',{bubbles:true}));
   $('#p9-unit-'+e.target.value)?.scrollIntoView();e.target.value='';
  }
  return
 }
 if(e.target.id==='p9-pace'){
  const g=route09();store09('pace-'+g,e.target.value);
  $('#p9-next').innerHTML=coming09(g,location.hash.split('/')[2]==='mix');
  if(document.getElementById('review14')){draw();return}
  main.querySelectorAll('.p9-row').forEach(row=>{row.querySelector('a').href=link12(row.querySelector('input').dataset.progress);row.querySelector('.p9-count').innerHTML=size12(row.querySelector('input').dataset.progress)+' <b>→</b>'});
  $('#p9-pace').focus({preventScroll:true});return
 }
 const k=e.target.dataset.progress;if(!k)return;
 const g=route09(),done=progress09(g);
 if(e.target.checked)done.add(k);else done.delete(k);
 store09('done-'+g,JSON.stringify([...done]));
 $('#p9-next').innerHTML=coming09(g,location.hash.split('/')[2]==='mix');
 $('#p9-done').textContent='Пройдено '+done.size+' из '+(release9.grades[g].flatMap(a=>a[1]).length+8);
});
document.addEventListener('click',async e=>{
 const act=e.target.closest('button')?.dataset.act09;if(!act)return;
 const st=workState09();if(!st)return;
 if(act==='copy'){await clip(location.href);return}
 if(act==='tex'){
  const file=URL.createObjectURL(new Blob([tex09(st)],{type:'application/x-tex;charset=utf-8'}));
  const a=document.createElement('a');a.href=file;a.download='olymp-'+st.k+'-'+st.part+(st.key?'-key':'')+'.tex';a.click();setTimeout(()=>URL.revokeObjectURL(file),2000);
 }
 if(act==='print'){
  const where=location.hash;
  const imgs=[...main.querySelectorAll('.p9-sol img[data-pic]')];
  try{
   for(const img of imgs){if(!img.src)img.src=await loadPicture(img.dataset.pic);await img.decode();img.classList.remove('pending')}
   if(location.hash===where)window.print();
  }catch{notice('Не удалось загрузить скан решения. Проверьте соединение и повторите печать.')}
 }
});

function home09(cur){
 if(cur>=0)return '';
 return '<div class="p9-launch"><div><a class="link" href="#plan">Программа по классам →</a><a href="#tasks/olymp10" class="link">Новые задачи олимпиад →</a></div><div class="p9-grades" aria-label="Программа по классам">'+range09.map(g=>'<a href="'+path09(g)+'">'+g+'<span> класс</span></a>').join('')+'</div></div>';
}
