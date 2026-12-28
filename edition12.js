'use strict';
// Archive IDs and all links to earlier worksheets stay valid.
function install10(){
 const {edits,bank,ideas,expected}=release10;
 if(Object.keys(edits).length!==expected||Object.keys(ideas).length!==477)throw Error('Программа загружена не полностью');
 for(const [id,x] of Object.entries(edits)){
  const r=indexTasks.get(id);
  if(!r||!r.condition||r.textSolution||!x.sol)throw Error('Архив '+id);
  r.sol=r.textSolution=x.sol;r.transcribed=true;r.plate10=!!x.pic;
  r.audit.solution='text';
  if(x.q){r.q=x.q;r.typed=true;r.corrected09=!r.scanRequired;r.audit.condition=r.scanRequired?'image':'edited'}
 }
 for(const [id,edit] of Object.entries(release10.fixes)){
  const r=indexTasks.get(id);if(!r)throw Error(id);
  Object.assign(r,edit);if(edit.hint)r.personalHint=edit.hint;
  if(edit.sol&&r.textSolution)r.textSolution=edit.sol;
 }
 const drawings=diagrams10();
 for(const r of db.tasks)if(r.scanRequired&&r.typed&&r.condition&&release10.plain.includes(r.id)){
  r.scanRequired=false;
  r.audit.condition='edited';
  if(drawings[r.id])r.fig=drawings[r.id];
 }
 for(const x of bank){
  if(indexTasks.has(x.id)||!sectionsByTopic.has(x.main))throw Error('Задача '+x.id);
  const r={title:'Задача '+x.id,extra:[],batch:5,release:10,kind:'Редакторское решение',state:'full',hint:'',answer:'',...x,sec:sectionsByTopic.get(x.main),personalHint:x.hint||'',checked:true,audit:{solution:'text',condition:'edited',math:'checked',method:'checked'}};
  indexTasks.set(r.id,r);db.tasks.push(r);
 }
}
function original10(r,inSheet=false){
 if(!r.transcribed||inSheet&&!r.plate10)return '';
 const src='<img decoding="async" class="scan pending" alt="Исходный разбор '+esc(r.id)+'" data-pic="'+esc(r.solution)+'">';
 return '<details class="original p10-source"'+(r.plate10?' open':'')+'><summary>'+(r.plate10?'Рисунок и исходный разбор':'Оригинал решения')+'</summary>'+src+'</details>'
}
function entry10(st,home,j,r){
 if(home||st.mix||st.plain)return '';
 if(j===0)return '<div class="p10-idea"><strong>Идея</strong>'+fmt(release10.ideas[st.k])+'</div>';
 return ''
}
function help10(st,home,j,r){
 if(st.key||home||st.mix||st.plain||j===0||!r.personalHint)return '';
 return '<details class="p10-help no9"><summary>Подсказка к задаче '+(j+1)+'</summary><p>'+fmt(r.personalHint)+'</p></details>'
}
function mode10(st){
 if(st.mix||st.part==='home')return '';
 return '<a class="action p10-switch" href="'+link09(st,{plain:!st.plain})+'">'+(st.plain?'Показать пояснения':'Только задачи')+'</a>'
}

function statusSelect10(labels,current){
 const item=i=>'<option value="'+i+'"'+(i===current?' selected':'')+'>'+esc(labels[i])+'</option>';
 const group=(title,ids)=>'<optgroup label="'+title+'">'+ids.map(item).join('')+'</optgroup>';
 const retired=[1,2,3,9,24,27];
 return '<select aria-label="Подборки и материалы" id="statusFilter" class="">'+item(0)+
  group('Подборки',[34,31,32,33,8,30,11])+
  group('Календарные листки',[13,14,15,16,18,19,20])+
  group('Архив',[29,28,26,25,23,22,21,17,12,10,7,6,5,4])+
  (retired.includes(current)?item(current):'')+'</select>';
}

// Only task IDs and marks per local profile. No names or student results in the URL or in exports.
const gradeNames10=['Пропустить','Сам','С подсказкой','Не решил'];
function profile10(){
 const n=Number(stored09('student10','1'));
 return Number.isInteger(n)&&n>=1&&n<=50?n:1
}
function recorded10(n){
 try{
  const v=JSON.parse(stored09('results10-'+n,'{}'));
  return Object.fromEntries(Object.entries(v).filter(([id,k])=>indexTasks.has(id)&&[1,2,3].includes(k)))
 }catch{return {}}
}
function outcomePanel10(st){
 if(!st.key)return '';
 const n=profile10();
 return '<details class="p10-outcomes no9"><summary>Итоги занятия</summary><div class="p10-book"><label>Ученик <select data-profile10>'+Array.from({length:50},(_,i)=>'<option value="'+(i+1)+'"'+(n===i+1?' selected':'')+'>№ '+(i+1)+'</option>').join('')+'</select></label><p>Выберите номер ученика. Отметки хранятся только в этом браузере. В ссылку и печатный листок они не попадают.</p></div><div class="p10-grid">'+marks10(st,n)+'</div><div class="p10-out" aria-live="polite">'+advice10(st,n)+'</div></details>'
}
function marks10(st,n){
 const log=recorded10(n),blocks=[];
 for(const h of [false,true]){
  if(st.part===(h?'class':'home'))continue;
  const ids=h?st.items.slice(st.split):st.items.slice(0,st.split),label=h?'Дом':'Класс';
  blocks.push('<div class="p10-row"><b>'+label+'</b><span>Как справился ученик</span></div>');
  ids.forEach((id,j)=>{
   const task=esc(id),key=log[id]||0;
   blocks.push('<div class="p10-row"><a href="#card/'+task+'" class="link" title="Открыть задачу '+task+'">№ '+(j+(st.first||1))+' ↗</a><div class="p10-choice" role="group" aria-label="'+label+', задача '+(j+(st.first||1))+'">'+gradeNames10.map((t,s)=>s?'<button type="button" aria-pressed="'+(s===key)+'" data-log10="'+task+'" data-score10="'+s+'">'+t+'</button>':'').join('')+'</div></div>')
  })
 }
 return blocks.join('')+'<p class="p10-foot">Нажмите на выбранную отметку ещё раз, чтобы снять её. При смене деления на класс и дом отметки остаются у своих задач.</p>';
}
function advice10(st,n){
 const log=recorded10(n),active=st.items.filter((_,i)=>st.part==='all'||(st.part==='class')===(i<st.split));
 const total=active.filter(id=>log[id]).length;
 const count=score=>active.filter(id=>log[id]===score).length;
 const header='<p><b>В выбранной части</b> · '+total+' из '+active.length+' отмечено<br>Сам — '+count(1)+', с подсказкой — '+count(2)+', не решил — '+count(3)+'.</p>';
 const focus=Object.keys(log).filter(id=>log[id]>1).sort((a,b)=>log[b]-log[a]||Number(active.includes(b))-Number(active.includes(a)));
 if(!focus.length)return header+'<p>'+(total?'Сейчас нет заданий на повторение.':'После первых отметок здесь появится список для повторения.')+'</p>';
 const used=new Set([...st.items,...Object.keys(log)]);
 const pool=new Map();
 for(const t of db.tasks){
  if(!t.checked||t.state!=='full'||t.scanRequired||used.has(t.id))continue;
  if(!pool.has(t.main))pool.set(t.main,[]);
  pool.get(t.main).push(t)
 }
 for(const values of pool.values())values.sort((a,b)=>b.level-a.level||Number(!!b.personalHint)-Number(!!a.personalHint));
 const rows=focus.map(id=>{
  const r=indexTasks.get(id),target=Math.max(1,r.level-(log[id]===3?1:0));
  const other=pool.get(r.main)?.find(t=>t.level<=target&&!used.has(t.id)&&t.q!==r.q);
  if(other)used.add(other.id);
  return '<li><div><a class="link" href="#card/'+esc(id)+'">'+esc(id)+' · '+esc(r.main)+'</a><small>'+gradeNames10[log[id]]+' · '+r.level+'/5</small></div><div>'+(other?'<a class="link" href="#card/'+esc(other.id)+'">'+(other.level<r.level?'Проще':'Тот же уровень')+' · '+esc(other.id)+' ↗</a>':'<a class="link" href="'+url(r.main)+'">Открыть тему ↗</a>')+'<button type="button" data-learnt10="'+esc(id)+'" aria-label="Отметить '+esc(id)+' как решённую самостоятельно">Уже решил</button></div></li>'
 }).join('');
 return header+'<details class="p10-review"><summary>На повторение · все занятия ученика № '+n+' · '+focus.length+'</summary><p>Сначала вернитесь к нерешённым задачам. Если ученик снова застрял, предложите соседнюю задачу на тот же метод.</p><ul>'+rows+'</ul></details>'
}
function record10(el,change,finish=false){
 const page=el.closest('.p10-outcomes'),select=page.querySelector('[data-profile10]'),n=+select.value,st=workState09();
 if(!st?.key)return;
 const data=recorded10(n);
 const reviewOpen=!!page.querySelector('.p10-review[open]');
 try{
  if(change){
   const id=el.dataset.log10||el.dataset.learnt10,score=finish?1:+el.dataset.score10;
   if(!indexTasks.has(id)||![1,2,3].includes(score))return;
   if(score===data[id]&&!finish)delete data[id];else data[id]=score;
   localStorage.setItem('om-09-results10-'+n,JSON.stringify(data))
  }else localStorage.setItem('om-09-student10',String(n))
 }catch{notice('Не удалось сохранить отметку. Проверьте доступ к хранилищу браузера.');if(!change)select.value=String(profile10());return}
 const box=page.querySelector('.p10-grid');
 if(change&&!finish){
  for(const a of el.parentNode.querySelectorAll('button'))a.setAttribute('aria-pressed',String(+a.dataset.score10===data[a.dataset.log10]))
 }else box.innerHTML=marks10(st,n);
 const out=page.querySelector('.p10-out');
 out.innerHTML=advice10(st,n);
 const panel=out.querySelector('.p10-review');
 if(panel&&reviewOpen&&change)panel.open=true;
 if(finish)(panel?.querySelector('summary')||select).focus({preventScroll:true})
}
document.addEventListener('change',e=>{if(e.target.matches('[data-profile10]'))record10(e.target,false)});
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-log10],[data-learnt10]');
 if(button)record10(button,true,!!button.dataset.learnt10)
});

// Scalable drawings of the conditions, independent of the scanned proof.
function diagrams10(){
 const charts={};
 const wrap=(w,h,caption,art,size=w)=>'<svg xmlns="http://www.w3.org/2000/svg" class="diagram p10-vector" aria-label="'+caption+'" role="img" viewBox="0 0 '+w+' '+h+'" style="position:static!important;max-width:100%;width:'+size+'px;height:auto;display:block;margin:14px auto;break-inside:avoid;background:white;border-radius:10px"><g stroke="#192e56" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" fill="none">'+art+'</g></svg>';
 const p=(d,c='none',w=2)=>'<path d="'+d+'" stroke-width="'+w+'" fill="'+c+'"/>';
 const circ=(x,y,r=3,c='#163560',w=0)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke-width="'+w+'" fill="'+c+'"/>';
 const label=(x,y,t,sz=17)=>'<text x="'+x+'" y="'+y+'" font-size="'+sz+'" text-anchor="middle" fill="#13203b" font-family="Cambria,Georgia,serif" stroke="none">'+t+'</text>';
 charts['M-0335']=wrap(334,246,'Два прямоугольника на общей прямой. Правый поставлен на короткую сторону.',
  p('M20 228V144L230 18H314Z','#adc1ff')+p('M20 228V144H230V18H314V228ZM230 144V228','none',3));
 // Unit of length 21. The sides measure 8 and 73/6. The extra detail of the altitudes is saved for the teacher.
 {
  const b=73/6,s=8/b,c=1-3/b;
  const pt=(x,y)=>(30+21*x).toFixed(2)+' '+(343-21*y).toFixed(2);
  const x=8-8*c,h=8*s, A=pt(0,0),B=pt(0,b),C=pt(8,b),D=pt(8,0),X=pt(x,h),Y=pt(8+3*s,b+3*c),Z=pt(16,b-3),P=pt(x,0),Q=pt(x,b);
  const line=(...points)=>'M'+points.join('L');
  const art=p(line(A,B,Q,P)+'Z','#adc1ff',1)+p(line(A,B,C,D)+'Z'+line(X,Y,Z,D)+'Z'+line(Q,P))+
   '<g stroke-dasharray="4 4">'+p(line(Z,pt(16,-.9))+line(A,pt(0,-.9)),'none',1)+'</g>'+
   p(line(pt(0,-.9),pt(16,-.9))+'M39 358L30 362L39 366M357 358L366 362L357 366','none',1.3)+label(198,382,16)+
   [[19,356,'A'],[21,81,'B'],[182,83,'C'],[207,356,'D'],[x*21+35,358,'P'],[x*21+33,79,'Q'],[x*21+49,343-21*h+4,'X'],[242,29,'Y'],[377,150,'Z'],[203,54,'3',19]].map(v=>label(...v)).join('');
  charts['M-0336']=wrap(400,394,'Прямоугольники ABCD и XYZD. C лежит на XY, CY равно трём. Расстояние от прямой AB до Z равно шестнадцати. Выделена полоса ABQP.',art)
 }
 {
  const pts=Array.from({length:12},(_,i)=>[+(80*Math.sin(i*Math.PI/6)).toFixed(4),+(-80*Math.cos(i*Math.PI/6)).toFixed(4)]);
  const dot=i=>i===12?'0 0':pts[i%12].join(' ');
  const go=(...is)=>'M'+is.map((i,j)=>(j?(i<0?'A80 80 0 0 1 ':'L'):'')+dot(Math.abs(i))).join('')+'Z';
  const fans=[...[1,3,5,7,9,11].map(i=>go(7,i,-(i+1===12?24:i+1)))];
  const colors=['#ffdc62','#e99abb','#8ec7ed','#9cd277','#7994ee','#f5a569'];
  const shapes=[fans,[go(12,0,-1),go(12,3,-4),go(12,5,-8),go(12,9,-10)],[go(0,-4),go(8,-10),go(11,5,7)],[go(9,-11),go(1,-3),go(0,4,-5,12,7,-8)],[go(8,-9,11,-24),go(0,-1,3,-4),go(4,-5,7,-8)],[go(9,-10,11,-24),go(8,1,-2,7,-8),go(3,-4,5,-6)]];
  const art=shapes.map((a,i)=>'<g transform="translate('+(98+(i%3)*185)+' '+(94+Math.floor(i/3)*182)+')">'+circ(0,0,80,'white',1.4)+a.map(d=>p(d,colors[i],1.45)).join('')+pts.map(v=>circ(...v,2.4)).join('')+([1,2,3].includes(i)?circ(0,0,2.6):'')+'</g>').join('');
  charts['M-0496']=wrap(565,370,'Шесть кругов с двенадцатью отметками по окружности. В каждом своя закрашенная область.',art,640)
 }
 {
  const pairs=[['M0 1H1V0H3V1H2V3H1V2H0Z','M0 1H2V0H3V2H2V3H1V2H0Z',3],
   ['M0 2H1V1H3V0H4V2H2V3H0Z','M0 2H2V1H3V0H4V2H3V3H0Z',4],
   ['M0 3L1 2V0L2 1V3Z','M0 2V1L1 0V1H2L3 2Z',3]];
  const art=pairs.map(([a,b,n],j)=>{
   const grid=Array.from({length:4},(_,i)=>'M0 '+i+'H'+n).join('')+Array.from({length:n+1},(_,i)=>'M'+i+' 0V3').join('');
   return label(24,62+108*j,['а)','б)','в)'][j],20)+[a,b].map((d,i)=>'<g transform="translate('+(110+i*164-n*13)+' '+(16+108*j)+') scale(26)"><g stroke-dasharray=".1 .12" stroke="#7186a4">'+p(grid,'none',.04)+'</g>'+p(d,'#dfe8ff',.145)+'</g>').join('')
  }).join('');
  charts['M-1645']=wrap(354,326,'Три пары фигур на квадратной сетке.',art)
 }
 charts['M-0550']=wrap(412,198,'Кёнигсберг. Первый остров связан с каждым берегом двумя мостами, второй одним. Ещё один мост между островами.',
  p('M10 44Q94 26 203 39T402 44V147Q308 162 202 154T10 153Z','#d4e8ff')+
  '<ellipse cx="124" cy="99" rx="76" ry="31" fill="#fff"/>'+circ(299,99,31,'#fff',2)+
  '<g stroke="#314cc1">'+p('M85 28L95 81M147 28L143 82M305 36L299 81M183 99H283M81 164L95 119M144 168L138 117M303 169L298 117','none',9)+'</g>',400);
 charts['M-0551']=wrap(354,194,'Прямоугольник с двумя внутренними узлами и пересекающимися отрезками.',
   p('M25 19H329V175H25ZM25 19L122 112H232L329 19M122 112L329 175M232 112L25 175')+[[25,19],[25,175],[329,19],[329,175],[122,112],[232,112]].map(v=>circ(...v,4.4)).join(''));
 charts['M-0554']=wrap(350,245,'План сада. Внутри внешнего контура пять участков, включая два треугольных.',
  p('M80 20H270L330 80V120L175 225L20 120V80Z','#eef3ff')+p('M20 80H80V20M270 20V80H330M80 80L175 142L270 80M175 142V225'));
 charts['M-0858']=wrap(260,260,'Вершины A–I расположены в три ряда по три. В сетке отсутствуют рёбра EF и EH, проведено EI.',
  p('M35 35H225V225H35ZM35 130H130V35M130 130L225 225')+Array.from({length:9},(_,i)=>{
   const x=35+i%3*95,y=35+Math.floor(i/3)*95;
   return circ(x,y,21,'#eef3ff',2)+label(x,y+5,i===0?'A=0':i===8?'I=1':'ABCDEFGHI'[i],16)
  }).join(''));
 return charts;
}
