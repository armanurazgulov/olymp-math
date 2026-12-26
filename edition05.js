'use strict';
// Merge card amendments by stable ID before the catalogue is indexed.
window.program04.cards=Array.from(new Map(window.program04.cards.map(card=>[card.id,card])).values());
// A week is an absolute position in the school year. The module owns a group of four.
const validWeek05=x=>/^(?:[1-9]|[12][0-9]|3[0-2])$/.test(x);
const weeks06=(g=grade)=>program04.yearWeeks[g]||[];
const module05=w=>grade+'.'+Math.ceil(w/4);
const tourLink05=w=>courseHash('test',grade+'.'+Math.ceil(w/8)*2);
function yearIndex05(){
 const active=Number(location.hash.split('/')[5]);
 const modules=db.plan.filter(x=>x.grade===grade);
 return '<details class="year05"><summary>Календарь '+grade+' класса · 32 недели</summary><div class="year05-list">'+modules.map(({block,title})=>{
  const first=(block-1)*4;
  return '<section><h4>'+esc(title)+'</h4>'+weeks06().slice(first,first+4).map(({title},i)=>{
   const w=first+i+1;
   return '<a '+(w===active?'aria-current="page"':'')+' href="'+courseHash('plan',grade)+'/'+block+'/'+w+'"><b>'+w+'</b><span>'+esc(title)+'</span></a>'
  }).join('')+(block%2?'':'<a class="year05-test" href="'+tourLink05(first+4)+'">Тур '+(block/2)+' · '+esc(olympRoadmap.tests[grade+'.'+block].time)+'</a>')+'</section>';
 }).join('')+'</div><a class="link" href="#tasks/year'+grade+'">Все 384 задачи недельных листков →</a></details>';
}
function guideExtras05(d,w){
 const nums=visibleNumbers04();
 const repeats=d.home.slice(4,6).map((id,i)=>'<p><button class="link" data-serial="'+id+'">№ '+nums.get(id)+'</button> · '+fmt(d.recall[i])+'</p>');
 const mode=sheetMode().mode,showRepeat=mode==='home'||mode==='all';
 const exam=olympRoadmap.tests[module05(w)];
 return (showRepeat?'<div class="repeat05"><b>Повторение в домашней работе</b>'+repeats.join('')+'</div>':'')+
 (mode==='all'||mode==='class'?'<details class="key05"><summary>Усложнение и разбор</summary>'+(advanced?'':'<p>'+fmt(d.strong)+'</p>')+'<p><b>Решение.</b> '+fmt(d.strongKey)+'</p></details>':'')+
 (w%8===0?'<p><a class="link" href="'+tourLink05(w)+'/teacher">Тур '+(w/8)+' · '+esc(exam.time)+'</a>. Проведите отдельно. После проверки дайте время на дорешивание.</p>':'');
}
function weekFooter05(w,mode,teacher){
 const link=j=>weekURL04(module05(j),j)+(mode==='all'?'':'/'+mode)+(teacher?'/teacher':'');
 const days=grade===11&&w===32?[1,2].map(n=>'<a class="action" href="'+tourLink05(w)+'/day'+n+(teacher?'/teacher':'')+'">День '+n+'</a>').join(''):'';
 const next=w<32?'<a class="link" href="'+link(w+1)+'">Неделя '+(w+1)+' →</a>':grade===11?'<a class="link" href="'+courseHash('plan',grade)+'">Календарь 11 класса</a>':'<a class="link" href="'+courseHash('plan',grade+1)+'">'+(grade+1)+' класс →</a>';
 return '<div role="navigation" class="step05" aria-label="Дальше по программе">'+(w>1?'<a class="link" href="'+link(w-1)+'">← Неделя '+(w-1)+'</a>':'')+
 (w%8===0?'<a class="action primary" href="'+tourLink05(w)+(teacher?'/teacher':'')+'">Тур '+(w/8)+'</a>':'')+days+next+'</div>';
}
