'use strict';
// Separate the availability of a proof from its editorial status.
const needsScan=r=>!!(r.condition&&!r.reviewed&&!r.textSolution);
function yearStatus07(g){return g+(g>8?9:8)}
function installEdition04(){
 Object.assign(solutionFigures,program04.illustrations06,program04.illustrations07);
 const seen=new Set(),hints=new Map();
 for(const x of window.program04.cards){
  let r=indexTasks.get(x.id);
  if(seen.has(x.id)||!sectionsByTopic.has(x.main)||!x.q||!x.sol)throw Error('Ошибка редакции '+x.id);
  seen.add(x.id);
  if(!r){
   r={id:x.id,refs:[],batch:5,title:'Задача '+x.id,extra:[]};
   db.tasks.push(r);indexTasks.set(x.id,r);
  }
  const oldScan=r.condition, oldSol=r.solution, prevTopic=r.main;
  Object.assign(r,x,{teacherNote:x.note||'',note:'',extra:[...new Set([...(r.extra||[]),...(['L-052','L-078','A-04737'].includes(x.id)?[prevTopic]:[])])].filter(y=>y!==x.main),
   sec:sectionsByTopic.get(x.main),state:'full',kind:x.checked?'Редакторское решение':'Разбор до вычитки',
   idea:'',context:x.keepContext?r.context||'':'',answer:x.answer??(x.keepAnswer?r.answer||'':''),alt:'',method:'',example:null,editorial04:true,typed:!!oldScan,scanRequired:false,
   sourceScan:oldScan,sourceProof:oldSol,condition:null,solution:null,release:r.release||0,textSolution:x.sol});
 }
 for(const [g,weeks] of Object.entries(program04.yearWeeks))weeks.forEach((week,i)=>{for(const id of [...week.class,...week.home,week.hard]){const task=indexTasks.get(id);task.courseGrade=+g;task.courseWeek=i+1;if(+g===5)task.week05=i+1}});const bank=window.omSheets,course=window.olympRoadmap;
 bank['5.1'].review=['A-08119'];
 bank['5.3'].home[1]='M-1675';medianFigure04();bank['5.3'].review=['P53-01']; bank['8.1'].home=['A-03780','A-03698','A-03791'];window.omPractice['8.1']=['A-04194','A-03766','A-03792'];
 bank['5.3'].note='Сравните, как меняется номер места при одном обгоне и как меняется число платков после одного действия.';
 for(const [k,start] of Object.entries(program04.modules))course.modules[k].weeks=weeks06(k.split(".")[0]).slice(start-1,start+3).map(w=>w.title+'. '+w.goal);course.modules['5.2'].topics=['Анализ с конца','Арифметические модели','Логика и неполная информация'];course.tests['5.2'].pass='Отдельно проверьте обратный ход и полноту перебора. Для зачёта перебора нужны все варианты и объяснение, почему других нет.';
 course.tests['5.2'].review='Оцените четыре навыка по отдельности. Если в № 4 перечислены ответы без доказательства полноты, попросите разбить случаи по месту Гали и предложите новый сюжет. Пропущенный обратный ход проверьте на короткой цепочке с прямой проверкой.';
 course.tests['5.2'].items=['Выделить существенную подсказку','Обратить операции и проверить ответ','Обосновать исключения в таблице','Объяснить полноту перебора'];
 for(const r of db.tasks)if(r.hint)hints.set(r.hint,(hints.get(r.hint)||0)+1);
 for(const r of db.tasks){
  // Archive templates and labels of a method do not count as hints.
  const individual=r.release===8||r.editorial04||r.reviewed||!r.batch||r.condition&&r.method!=='method';
  r.personalHint=individual&&r.hint&&(r.editorial04||hints.get(r.hint)===1)?r.hint:'';
  r.audit={solution:r.state!=='full'?'missing':needsScan(r)?'scan':'text',
    condition:r.editorial04?'edited':r.scanRequired?'image':'catalog',
    math:r.checked?'checked':r.kind==='Разбор до вычитки'?'pending':'unmarked',
    method:r.checked?'checked':'unmarked'};
 }
}
function hintPanel(r,title='Подсказка'){
 if(r.nextHint)return hints17(r);
 return r.personalHint?'<details class="own-hint"><summary>'+title+'</summary><p>'+fmt(r.personalHint)+'</p></details>':'';
}
function mathInline(x){
 if(/^\d{1,15}$/.test(x))return x;
 const math=program04.math[x]||pilotMath[x]||db.math[x]||solutionMath[x]||courseMath[x];
 if(!math||typeof math!=='string')return esc(x);
 return wrapMath06(math);
}
// Keep fractions, exponents and bracketed expressions together. For a long
// calculation allow a line break before a relation or after a list separator.
const wrapped06=new Map();
function wrapMath06(math){
 if(wrapped06.has(math))return wrapped06.get(math);
 const run=m=>'<span class="math-run'+(m.includes("<mfrac>")&&m.replace(/<[^>]*>/g,"").length>=24?" long-frac08":"")+'">'+m+'</span>';
 let result=run(math);
 const open='<math><mrow>',close='</mrow></math>';
 if(math.length>78&&math.startsWith(open)&&math.endsWith(close)){
  const body=math.slice(open.length,-close.length),cuts=[];
  let depth=0,parens=0,chars=0,last=0;
  for(const item of body.matchAll(/<\/?[\w-]+(?:\s[^<>]*)?\/?>|[^<>]+/g)){
   const t=item[0],at=item.index;
   if(t[0]==='<'){
    if(depth===0&&!parens&&chars-last>=4&&t==='<mrow>'&&body.slice(0,at).endsWith(')</mo></mrow>')&&/^<mrow><mo[^>]*>\(<\/mo>/.test(body.slice(at))){
     cuts.push(at);last=chars;
    }
    if(t.startsWith('</'))depth--;else if(!t.endsWith('/>'))depth++;
    continue;
   }
   if(body.indexOf('</mo>',at)===at+t.length){
    if(depth===1&&!parens&&t==='('&&chars-last>=4){
     const atOpen=body.lastIndexOf('<mo',at);
     if(body.slice(0,atOpen).endsWith(')</mo>')){cuts.push(atOpen);last=chars}
    }
    if('([{'.includes(t))parens++;else if(')]}'.includes(t))parens--;
    if(depth===1&&(!parens||chars-last>=8&&/^[+−⋅⋆]$/.test(t))&&chars-last>=1){
     let sep=/^[,;]$/.test(t);
     if(sep||/^(?:[=≡≈≠≤≥⩽⩾→⇒⇔<>∪∩]|&[gl]t;)$/.test(t)||chars-last>=4&&/^[+−⋅⋆]$/.test(t)){
      const cut=sep?body.indexOf('</mo>',at)+5:body.lastIndexOf('<mo',at);
      if(cut>0&&cut<body.length){cuts.push(cut);last=chars}
     }
    }
   }
   chars+=t.length;
  }
  if(chars>=10&&!depth&&!parens&&cuts.length){
   const parts=[];let start=0;
   for(const end of [...cuts,body.length]){
    const part=body.slice(start,end);
    if(part)parts.push(run(open+part+close));
    start=end;
   }
   result=parts.join('<wbr>');
  }
 }
 wrapped06.set(math,result);
 return result;
}
function proofLabel(r){
 return r.checked?'Разбор проверен':r.state!=='full'?'Нет полного решения':needsScan(r)?'Решение на скане':r.kind==='Разбор до вычитки'?'До вычитки':'Решение';
}
function card04(r,own){
 const src=r.refs.map(([event,place,url])=>{
  const label=esc([event,place].filter(Boolean).join(' · '));
  return '<p class="ref">'+(/^https?:\/\//.test(url)?'<a href="'+esc(url)+'" target="_blank" rel="noopener">'+label+' ↗</a>':label)+'</p>'
 }).join('');
 const scan=r.sourceScan?'<details class="original"><summary>Исходное условие</summary><img class="scan pending" alt="Архивное условие '+r.id+'" data-pic="'+esc(r.sourceScan)+'"></details>':'';
 const fig=(r.figure&&solutionFigures[r.figure]?solutionPreview(r):'')+(r.proofFig?'<div class="drawing">'+r.proofFig+'</div>':'');
 return '<article class="task batch archive" id="task-'+r.id+'"><div class="head">'+(own?'':'<a class="link" href="'+url(r.main)+'">'+esc(r.main)+'</a>')+'<span class="rank">'+dots([r])+'Уровень '+r.level+'/5</span>'+mark(r)+'</div>'+(r.courseWeek&&statusFilter===yearStatus07(r.courseGrade)?'<a class="link module-back" href="'+courseHash('plan',r.courseGrade)+'/'+Math.ceil(r.courseWeek/4)+'/'+r.courseWeek+'">Неделя '+r.courseWeek+' · '+esc(weeks06(r.courseGrade)[r.courseWeek-1].title)+' →</a>':'')+src+
 (r.context?'<p class="precond">'+fmt(r.context)+'</p>':'')+'<p class="textline">'+fmt(r.q)+'</p>'+(r.fig?'<div class="drawing">'+r.fig+'</div>':'')+(r.art||[]).map(key=>'<img data-pic="'+esc(key)+'" class="scan pending" alt="Рисунок к условию">').join('')+(r.id==='M-1647'?'<p class="small">Редакция для тура. В исходной задаче расположение по кругу не уточнялось.</p>':'')+scan+hintPanel(r)+
 '<details class="proof-body"><summary>Решение</summary>'+fig+'<p class="textline">'+fmt(r.sol)+'</p>'+more17(r)+(r.answer?'<p><b>Ответ. </b>'+fmt(r.answer)+'</p>':'')+'<p class="small">'+proofLabel(r)+'</p></details>'+
 '<div class="tools">'+pickBtn(r)+'<button class="action" data-copy="'+r.id+'">Скопировать условие</button><button class="action" data-sol="'+r.id+'">Скопировать решение</button><span class="code">'+r.id+'</span></div></article>';
}
function texWarning(ids,sol){
 const missing=ids.map(k=>indexTasks.get(k)).filter(r=>r&&(sol?(needsScan(r)||r.state!=='full'):r.scanRequired||r.art?.length||r.fig));
 return missing.length?'<p class="small file-warning">Для '+missing.length+' из '+ids.length+' задач в .tex '+(sol?'нет полного текстового разбора':'рисунок доступен по ссылке')+'. Для печати с изображениями выберите PDF, если он доступен.</p>':'';
}
function theory04(t){
 if(t!=='Логические таблицы')return '';
 return '<div class="demo04"><b>Первая таблица · 5 класс</b><p>У Ани, Жени и Нурлана по одному питомцу. У Жени питомец с перьями, а у Ани нет кота. Как распределены животные?</p>'+
 '<details><summary>Показать таблицу и ход рассуждений</summary><p>1. Перья есть только у попугая. Ставим плюс у Жени и исключаем остальные клетки его строки и столбца попугая.</p>'+
 '<table><thead><tr><th>Кто</th><th>Попугай</th><th>Кот</th><th>Рыбка</th></tr></thead><tbody><tr><th>Аня</th><td>−</td><td>−</td><td>+</td></tr><tr><th>Женя</th><td>+</td><td>−</td><td>−</td></tr><tr><th>Нурлан</th><td>−</td><td>+</td><td>−</td></tr></tbody></table>'+
 '<p>2. У Ани нет кота. В её строке остаётся только рыбка.</p><p>3. Нурлану достаётся кот. У каждого ребёнка и у каждого питомца ровно один плюс.</p><p><b>Проверка.</b> Если убрать запрет про кота, Аня и Нурлан смогут поменяться питомцами. Других вариантов нет.</p></details></div>';
}
function rememberOpen04(){
 return Array.from(document.querySelectorAll('#main .task details[open]')).map(v=>{const a=v.closest('.task');return [a.id,[...a.querySelectorAll('details')].indexOf(v)]});
}
function reopen04(ids){
 for(const [id,n] of ids||[]){const node=document.getElementById(id)?.querySelectorAll('details')[n];if(node)node.open=true}
}
function saveList04(){
 if(!['tasks','topic','topics','saved','plan','card'].includes(page()))return;
 const rec={hash:location.hash,q:query.value,level,source,limit,batch,statusFilter,y:scrollY,open:rememberOpen04(),
  details:Array.from(document.querySelectorAll('#main details')).map((n,i)=>n.open?i:-1).filter(i=>i>=0)};
 try{history.replaceState({om04:rec},'')}catch{}
}
function restoreList04(){
 const rec=history.state?.om04;
 if(!rec||rec.hash!==location.hash)return false;
 ({level,source,limit,batch,statusFilter}=rec);query.value=rec.q;
 draw();reopen04(rec.open);
 const all=document.querySelectorAll('#main details');for(const i of rec.details)if(all[i])all[i].open=true;
 requestAnimationFrame(()=>{if(location.hash===rec.hash)scrollTo(0,rec.y)});
 return true;
}
if(typeof history!=='undefined'){
 if('scrollRestoration' in history)history.scrollRestoration='manual';
 document.addEventListener('click',e=>{
  const jump=e.target.closest('button[data-serial]');if(jump){const entry=[...document.querySelectorAll('.statement-row')].find(t=>t.dataset.task===jump.dataset.serial);if(entry){entry.scrollIntoView({block:'start'});entry.tabIndex=-1;entry.focus({preventScroll:true})}return}
  const a=e.target.closest('a[href^="#"]');if(!a||a.hash===location.hash||e.metaKey||e.ctrlKey)return;
  saveList04();
 },true);
}
function decorate04(p){
 if(!main.querySelectorAll)return;
 if(p==='topic'||p==='card'){
  const dest=location.hash.split('/').slice(2);
  if(dest[0]==='from'&&/^(?:[5-9]|10|11)$/.test(dest[1])&&/^[01]$/.test(dest[2])&&/^[123]$/.test(dest[3])&&/^[1-8]$/.test(dest[4])){
   const back=document.createElement('a');back.className='link module-back';
   back.href='#plan/'+dest.slice(1,5).join('/')+(validWeek05(dest[5])?'/'+dest[5]:'');back.textContent='← К модулю '+dest[1]+'.'+dest[4]+(validWeek05(dest[5])?' · неделя '+Number(dest[5]):'');
   main.querySelector('.read')?.prepend(back)
  }
 }
}

// Week URLs carry the module, level, rhythm, absolute week and optional part.
function selectedWeek04(k){
 const w=Number(location.hash.split('/')[page()==='plan'?5:4]);
 const start=program04.modules[k];
 return start?(w>=start&&w<start+4&&Number.isInteger(w)&&location.hash.split('/')[page()==='plan'?4:1]===(page()==='plan'?k.split('.')[1]:k)?w:start):0;
}
function weekly04(k,w){
 const data=weeks06(k.split('.')[0])[w-1],s=data.class,h=data.home;
 // The fourth in-class problem becomes an independent transfer on the shorter path.
 const cl=advanced?[s[0],s[2],s[3],data.hard]:s.slice(0,freq===1?3:4);
 const hw=advanced?[s[1],h[1],h[2],h[3],h[4],h[5],h[6]]:[...h];
 const bonus=advanced?[h[0]]:freq===1?[s[3],data.hard]:[data.hard];
 const cls=freq===1?[['В классе',cl]]:freq===2?[['1 · Разбор метода',cl.slice(0,2)],['2 · Самостоятельный перенос',cl.slice(2)]]:
 [['1 · Знакомство с методом',cl.slice(0,2)],['2 · Выбор способа',cl.slice(2,3)],['3 · Мини-тур и защита',cl.slice(3)]];
 const tasks=freq===1?[['На дом',hw.slice(0,4)],['Повторение',hw.slice(4,6)],['Выберите способ',hw.slice(6)]]:
 freq===2?[['После первой встречи',[hw[0],hw[1],hw[2],hw[4]]],['После второй встречи',[hw[3],hw[5],hw[6]]]]:
 [['После первой встречи',[hw[0],hw[1],hw[4]]],['После второй встречи',[hw[2],hw[3]]],['После третьей · повторение и самостоятельная работа',[hw[5],hw[6]]]];
 return {class:cls,home:tasks,hard:[[advanced?'Разминка по выбору':'Дополнительно',bonus]]};
}
function weekTabs04(k,w,part,teacher){
 const first=program04.modules[k];
 return '<div class="w-tabs" role="group" aria-label="Учебная неделя">'+Array.from({length:4},(_,i)=>{
 const j=first+i,href=part?courseHash('week',k)+'/'+j+(part==='all'?'':'/'+part)+(teacher?'/teacher':''):courseHash('plan',grade)+'/'+k.split('.')[1]+'/'+j;
 return '<a '+(w===j?'aria-current="page"':'')+' href="'+href+'">Нед. '+j+'</a>';
 }).join('')+'</div>';
}
const weekURL04=(k,w)=>courseHash('week',k)+'/'+w;
function weekPanel04(k,mod){
 const w=selectedWeek04(k),d=weeks06()[w-1],url=weekURL04(k,w);
 const stages=weekly04(k,w);
 const n=stages.class.flatMap(g=>g[1]).length;
 return weekTabs04(k,w)+
 '<h4 class="w-title">'+esc(d.title)+'</h4><p>'+fmt(d.goal)+'</p>'+
 '<div class="w-links"><a class="action primary" href="'+url+'/class">В классе · '+n+'</a><a class="action" href="'+url+'/home">На дом · 7</a><a class="link" href="'+url+'/teacher">Разборы</a></div>'+
 '<div class="w-check"><b>Проверка</b> '+fmt(d.check)+'</div>'+
 (advanced?'<p><b>Углубление.</b> '+fmt(d.strong)+'</p>':'')+
 '<details class="w-notes"><summary>'+(advanced?'Если трудно':'Если трудно и как усложнить')+'</summary><p>'+fmt(d.fix)+'</p>'+(advanced?'':'<p><b>Усложнение.</b> '+fmt(d.strong)+'</p>')+'</details>'+
 '<div class="course-links"><a class="link" href="'+url+'">Вся неделя →</a><a class="link" href="'+tourLink05(w)+'">Тур после '+(Math.ceil(w/8)*8)+'-й недели →</a></div>';
}
function context04(k,track){
 return '<div class="subline module-context">'+grade+' класс · '+track+' · '+freq+' '+(freq===1?'раз':'раза')+' в неделю</div>';
}
function recall04(k,mod){
 if(grade>5&&program04.modules[k]){
  const w=selectedWeek04(k),d=weeks06()[w-1],dest='/from/'+courseHash('plan',grade).slice(6)+'/'+k.split('.')[1]+'/'+w;
  const items=d.recall.map((title,i)=>'<p><a class="link" href="#card/'+d.home[4+i]+dest+'">'+fmt(title.replace(/\.$/,''))+' ↗</a></p>').join('');
  return '<div class="recall"><b>Повторение в ДЗ · неделя '+w+'</b>'+items+'<details class="week-detail"><summary>Когда вернуться к теме модуля</summary>'+mod.recall.map(t=>'<p>'+fmt(t)+'</p>').join('')+'</details></div>';
 }
 const targets={
 '5.1':[['A-08119',2,'Восстановить таблицу и объяснить каждый запрет.'],['P52-08',5,'Найти все коды, разбив случаи по позиции двойки.']],
 '5.2':[['P52-17',6,'Обратить обмен и восстановить промежуточные количества.'],['P53-01',9,'Объяснить, как одна замена меняет число колёс, и проверить исходные числа.']], '5.3':[['A-07950',10,'Восстановить чётности по разности.'],['A-08010',13,'Найти, что сохраняется при изменении двух чисел.']], '5.4':[['A-06062',14,'Восстановить разрезание и проверить число квадратов.'],['L-088',17,'Использовать раскраску и предъявить укладку.']], '5.5':[['KZ-30',18,'Объяснить, сколько раз при подсчёте учтён каждый треугольник.'],['A-05448',21,'Разобрать запрет на ноль в старшем разряде.']], '5.6':[['M-0319',22,'Выразить число через десятки и единицы.'],['A-09776',25,'Совместить два признака делимости.']], '5.7':[['A-06232',26,'Уравнять кучки и объяснить ответный ход.'],['A-06281',29,'Обосновать, что симметричный ответ всегда допустим.']], '5.8':[['M-0126',30,'Проверить и верхнюю границу, и пример.'],['A-07517',33,'После окончания курса разобрать оценку по площади и построить укладку.']]
 }[k];
 return '<div class="recall"><b>'+(targets?'Устное повторение':'Повторение')+'</b>'+mod.recall.map((t,i)=>{
  if(!targets)return '<p>'+fmt(t)+'</p>';
  const [id,w,action]=targets[i];
  const url='/from/'+courseHash('plan',grade).slice(6)+'/'+k.split('.')[1]+(selectedWeek04(k)?'/'+selectedWeek04(k):'');return '<p>'+(w===33?'После курса':(selectedWeek04(k)===w?'На этой неделе':i?'Через 4 недели от начала модуля':'Через 7 дней от начала модуля')+' · неделя '+w)+' · <a class="link" href="#card/'+id+url+'">'+id+'</a> — '+action+'</p>';
 }).join('')+'</div>';
}
function weekGuide04(w){
 const d=weeks06()[w-1];
 const plan=[null,'Начните с устной проверки. Первую задачу разберите вместе, последнюю предложите без подсказки. Одно решение из домашней работы попросите сдать письменно.',
 'На первой встрече сравните два хода решения. Вторую начните с разбора первой ошибки в домашнем задании. Завершите самостоятельной попыткой.',
 'После знакомства с методом попросите выбрать приём в новом сюжете. На третьей встрече дайте короткую самостоятельную работу, затем попросите устно защитить решение и дописать пропущенный шаг.'];
 return '<details class="guide04" open><summary>План занятия и проверка</summary><p><b>План встреч.</b> '+plan[freq]+'</p><p><b>Проверка.</b> '+fmt(d.check)+'</p><p><b>'+(advanced?'Углубление. ':'Если трудно. ')+'</b>'+fmt(advanced?d.strong:d.fix)+'</p>'+
 guideExtras05(d,w)+'</details>';
}
function visibleNumbers04(){
 const full=lessonGroups('all').flatMap(g=>g[1]);
 return new Map(full.map((id,i)=>[id,i+1]));
}
function studentFile04(ids,sol,sections,title,mode){
 // Retain full-set numbers even in a filtered handout and after a page break.
 const numbers=visibleNumbers04();
 let tex=output(sol,true,ids),i=0,n=0;
 const breaks=new Map();
 for(const [name,arr] of sections){breaks.set(i,name);i+=arr.length}
 tex=tex.replace('\\begin{enumerate}',()=> '\\begin{center}\\textbf{'+texProse(title)+'}\\end{center}\n\\begin{enumerate}');
 if(page()==='week'&&sol&&(mode==='class'||mode==='all')){const w=selectedWeek04(location.hash.split('/')[1]),d=weeks06()[w-1];tex=tex.replace('\\end{enumerate}',()=>'\\end{enumerate}\n\\medskip\\noindent\\textbf{Усложнение.} '+texProse(d.strong)+'\n\n\\noindent\\textbf{Разбор.} '+texProse(d.strongKey)+'\n\n\\noindent\\textbf{Критерий.} '+texProse(d.check)+'\n')}return tex.replace(/^\\item /gm,()=>{
  const name=breaks.get(n),id=ids[n++],pos=numbers.get(id);
  const t=(name?(mode==='all'&&name==='День 2'?'\\clearpage\n':'')+'\\item[] \\textbf{'+texProse(name)+'}\n':'');
  return t+'\\item[\\textbf{'+pos+'.}] '+(sol?'':'{\\footnotesize '+id+'}\\quad ');
 });
}
function drawTex04(r,file,web){
 if(!r.figure||!(r.nextHint||r.release||r.revision06||r.revision07))return '';
 const src='\n\\begin{center}\n'+solutionFigures[r.figure][1]+'\n\\end{center}\n';
 return file?'\n\\ifomdraw'+src+'\\else\\quad\\href{'+web+'}{Чертёж на сайте}\\fi\n':src;
}
function latexDocument04(body,sol){
 return [
  '\\IfFileExists{extarticle.cls}{\\documentclass[a4paper,14pt]{extarticle}}{\\documentclass[a4paper,12pt]{article}\\AtBeginDocument{\\fontsize{14}{18}\\selectfont}}',
  '\\usepackage{fontspec}',
  '\\IfFileExists{polyglossia.sty}{\\usepackage{polyglossia}\\setmainlanguage{russian}\\newfontfamily\\cyrillicfont{Times New Roman}}{\\usepackage[russian]{babel}}',
  '\\setmainfont{Times New Roman}',
  '\\usepackage[top=1cm,bottom=2cm,left=1.1cm,right=1cm]{geometry}',
  '\\usepackage[cmex10]{amsmath}\\usepackage{amssymb,hyperref}',
  '\\newif\\ifomdraw\\IfFileExists{tikz.sty}{\\usepackage{tikz}\\omdrawtrue}{\\omdrawfalse}',
  '\\IfFileExists{extarticle.cls}{}{\\DeclareMathSizes{14}{14}{8}{8}\\DeclareMathSizes{14.4}{14}{8}{8}}','\\linespread{1.3}','\\pagestyle{empty}','\\hyphenpenalty=10000','\\emergencystretch=3em',
  '\\DeclareFontShape{OMX}{cmex}{m}{n}{<->cmex10}{}','\\begin{document}','\\raggedright',sol?'\\centerline{\\textbf{Решения}}':'',body,'\\end{document}'].join('\n')
}
// Render a data-only handout. Never serialize the public page, the answer key or the lesson model.
async function downloadHandout04(btn){
 const title=btn.closest('.sheet-page').querySelector('h2').textContent,writeOne=page()==='week'&&freq===1&&['all','home'].includes(sheetMode().mode),isTour=page()==='test';
 const parts=lessonGroups(),numbers=visibleNumbers04(),k=location.hash.split('/')[1],w=page()==='week'?selectedWeek04(k):0;
 const name='olympmat-'+page()+'-'+k+(w?'-'+w:'')+(page()==='test'?'':'-'+(advanced?'plus':'base')+'-'+freq+'x')+'-'+sheetMode().mode+'.html';
 const label=grade+' класс · '+(w?'Неделя '+w:page()==='test'?'Тренировочная олимпиада · '+olympRoadmap.tests[k].time:'Подборка '+k)+(page()==='test'?'':' · '+(advanced?'Сильный':'Базовый')+' · '+freq+' '+(freq===1?'раз':'раза')+' в неделю');
 btn.disabled=true;const old=btn.textContent;btn.textContent='Готовим файл…';
 try{
 let body='';
 for(const [caption,ids] of parts){
  body+='<section><h2>'+esc(caption)+'</h2>';
  for(const id of ids){
   const r=indexTasks.get(id);
   if(!r||!r.q||r.state==='draft')throw Error('Incomplete task');
   let art=r.fig||'';
   for(const key of [...r.art||[],...(r.scanRequired?[r.condition]:[])]){
    art+='<img alt="Рисунок к задаче '+esc(id)+'" src="'+await loadPicture(key)+'">';
   }
   body+='<article><b>'+numbers.get(id)+'.</b><div><small>'+esc(id)+'</small>'+(r.context?'<p>'+fmt(r.context)+'</p>':'')+'<p>'+fmt(r.q)+'</p>'+art+'</div></article>';
  }
  body+='</section>';
 }
 const html='<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
 '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'">'+
 '<title>'+esc(title)+'</title><style>body{margin:0 auto;padding:24px;max-width:780px;color:#153237;font:20px/1.53 Georgia,serif}header,h2,small{font:600 14px/1.5 system-ui,sans-serif;letter-spacing:.02em;color:#006658}h1{font:normal clamp(27px,5vw,39px)/1.16 Georgia,serif;margin:12px 0 30px}h2{font-size:17px;margin:20px 0 6px}article{display:grid;grid-template-columns:30px minmax(0,1fr);padding:14px 0;border-top:1px solid #c9d6d3}p{margin:0;white-space:pre-line;overflow-wrap:anywhere}p+p{margin-top:7px}small{float:right;color:#546765;margin:5px 0 3px 12px;font-size:12px}img,svg{display:block;max-width:100%;height:auto;max-height:300px;margin:15px auto}math{overflow:visible}.math-run{display:inline-block;vertical-align:middle;line-height:1.28;max-width:100%;overflow-x:auto;overflow-y:hidden;padding-block:.38em;margin-block:-.22em}.math-run:has(munder),.math-run:has(mover){padding-block:.82em}@media(max-width:500px){body{padding:16px;font-size:18px}}@page{size:A4;margin:14mm}@media print{body{padding:0;font:14pt/1.36 "Times New Roman",serif;color:#000}h2,h1{break-after:avoid}article{break-inside:avoid;padding:7pt 0;border:0}section+section h2{margin-top:13pt}.math-run{overflow:visible}small{font-size:8pt}'+(isTour?'section+section{break-before:page}':'')+'}</style></head>'+
 '<body><header>'+esc(label)+'</header><h1>'+esc(title)+'</h1>'+(writeOne?'<p>Запишите полное решение одной задачи из домашней работы.</p>':'')+body+'</body></html>';
 const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=UTF-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 }catch{notice('Не удалось собрать полный файл. Проверьте подключение и повторите попытку.')}
 finally{btn.textContent=old;btn.disabled=false}
}
function medianFigure04(){
 const pts={A:[0,0,-18,8],B:[24,0,9,7],C:[0,10,-16,-7],G:[8,10/3,-21,-8],N:[12,0,4,-10],P:[16,-10/3,6,16]};
 const points=Object.entries(pts).map(([id,[x,y,dx,dy]])=>'<circle r="3.3" cx="'+(52+19*x)+'" cy="'+(242-19*y)+'" fill="#103e44"/><text x="'+(52+19*x+dx)+'" y="'+(242-19*y+dy)+'">'+id+'</text>').join('');
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 550 340" fill="#103e44" font-family="Georgia,serif" font-size="18"><path fill="#f3f8f6" stroke="#103e44" stroke-width="2.4" d="M52 242V52L508 242Z"/><path d="M52 242L204 178.667L508 242L356 305.333Z" stroke="#12675d" fill="#97d4c7" fill-opacity=".29" stroke-width="2"/><path stroke="#b4512d" fill="none" stroke-width="2.3" d="M52 52L356 305.333"/><path d="M52 227h15v15" fill="none" stroke="#103e44" stroke-width="1.6"/><text x="20" y="152">10</text><text x="204" y="266">24</text><text x="280" y="134">26</text>'+points+'</svg>';
 const tikz=String.raw`\begin{tikzpicture}[x=0.36cm,y=0.36cm]
\coordinate (A) at (0,0); \coordinate (B) at (24,0); \coordinate (C) at (0,10);
\coordinate (G) at (8,{10/3}); \coordinate (N) at (12,0); \coordinate (P) at (16,{-10/3});
\draw[thick] (A)--node[left]{10}(C)--node[above right]{26}(B)--(A);
\node[below] at (8,0) {24}; \draw (0,.8)--(.8,.8)--(.8,0);
\draw[teal,thick] (A)--(G)--(B)--(P)--cycle; \draw[brown,thick] (C)--(P);
\foreach \p/\d in {A/left,B/right,C/above,G/above left,N/above right,P/below}
\fill (\p) circle(1.4pt) node[\d] {$\p$};
\end{tikzpicture}`;
 solutionFigures['medians04']=[svg,tikz];
 const r=indexTasks.get('A-03613');r.figure='medians04';r.caption='Параллелограмм AGBP и медиана CN. Точка P симметрична G относительно N.';
}
function supplement04(k,from){
 const roles=program04.support[k];if(!roles)return '';
 return '<details class="w-notes"><summary>Опорные и дополнительные темы</summary>'+Object.entries(roles).map(([name,ts])=>'<p><b>'+esc(name)+'</b></p><div class="course-topics">'+ts.map(t=>'<a href="'+url(t)+from+'">'+esc(t)+'</a>').join('')+'</div>').join('')+'</details>';
}
function quickNav04(ids,numbers){
 return ids.length<2?'':'<div class="jump04" role="group" aria-label="Перейти к задаче"><span>Задача</span>'+ids.map(id=>'<button data-serial="'+id+'" aria-label="Перейти к задаче '+numbers.get(id)+'">'+numbers.get(id)+'</button>').join('')+'</div>';
}
