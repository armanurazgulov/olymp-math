// Lesson plans, retrieval practice and two-topic training
function link12(k,part='all'){
 const [g,id]=k.split('-'),f=pace09(g);
 const n=window.school11.routes[g+'/'+f+'/3'].findIndex(r=>r[2]===+id);
 return n<0?'#work/'+k:'#program/'+g+'/route/'+f+'/3/'+(n+1)+'/teacher/'+part
}
function size12(k){
 const [g,id]=k.split('-'),f=pace09(g);
 const row=window.school11.routes[g+'/'+f+'/3'].find(r=>r[2]===+id);
 if(!row)return count(10);
 const c=window.school11.lessons[k].flatMap(z=>z[2]).length;
 return c+' в классе · '+(row[3].length-c)+' дома'
}
function archive12(){
 const {series,index,izho,rounds,annual}=window.archiveData12;
 const [,,code,choice]=location.hash.split('/');
 const offers=(list)=>`<div class="l12-papers">${list.map(([key,[,,title,ids]])=>`<a href="#program/paper/${key}/student"><span>${esc(title)}</span><small>${count(ids.length)} →</small></a>`).join('')}</div>`;
 if(code==='papers')return `<section class="read l12-library"><div class="p9-switch"><a href="#tasks/archive">← Мировой архив</a><a href="#tasks/olymp12">По отдельным задачам</a></div><h2>Олимпиады целиком</h2><p>${ntext(Object.keys(rounds).length,'вариант','варианта','вариантов')} с решениями. Нумерация и порядок заданий сохранены. Условия даны в редакции сайта. Сначала открывается версия для ученика без тем и подсказок.</p>
 ${[...new Set(Object.values(rounds).map(r=>r[0]))].map(id=>`<h3>${esc(series[id])}</h3>${offers(Object.entries(rounds).filter(([,r])=>r[0]===id))}`).join('')}</section>`;
 const id=Object.hasOwn(series,code)?code:'aime';
 const title=series[id],name=esc(title),all=Object.keys(index);
 const sort=(x,y)=>x.localeCompare(y,'ru',{numeric:true});
 const number=r=>+(r.match(/№\s*(\d+)/)?.[1]||0);
 const native=db.tasks.filter(r=>!r.archiveAlt12).flatMap(r=>r.refs.filter(z=>z[0]===title).map(([,tag,href])=>({r,tag,href,year:(()=>{const a=tag.match(/((?:19|20)\d\d)(?:[\/–-](\d{2,4}))?/);return a?String(+a[1]+(a[2]&&+a[2]%100===(+a[1]+1)%100?1:0)):''})()}))).filter(x=>x.year);
 const years=[...new Set([...Object.keys(index[id]),...Object.keys(annual[id]||{}),...native.map(x=>x.year).filter(x=>!(id==='aime'&&+x>=2000)),...(id==='zhautykov'?Object.keys(izho):[])])].sort((a,b)=>sort(b,a));
 const focus={aime:'1983',usamo:'1972','ru-allrussian':'2026',igo:'2017',sharygin:'2025','ru-spb':'2025','kz-junior':'2021',zhautykov:'2026',tstst:'2012','fr-tst':'2024','in-tst':'2001','cn-tst':'2011','ir-tst':'2002'};
 const y=years.includes(choice)?choice:focus[id]||years[0];
 const readable=x=>x.replace(/-fall$/,' · осень').replace(/-spring$/,' · весна').replace(/a$/,' I').replace(/b$/,' II');
 const relevant=(x,y)=>x.year===y.slice(0,4)&&(!/^\d{4}[ab]$/.test(y)||new RegExp('\\b'+(y.endsWith('a')?'I':'II')+'\\b').test(x.tag));
 const inside=native.filter(x=>relevant(x,y)).sort((a,b)=>sort(a.tag,b.tag));
 const external=(index[id][y]||[]).slice().sort(sort);
 const root='https://github.com/tamnd/olymmath/blob/0d0cea3de707dce90479609b8f3479e2a6ebcb0b/problems/'+id+'/'+y+'/';
 const total=Object.values(index).flatMap(a=>Object.values(a)).reduce((n,b)=>n+b.length,0);
 const links=(to,label)=>`<a href="${esc(to)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`;
 const guides={'kz-smagulov':'https://matol.kz/nodes/157','kz-mo-district':'https://matol.kz/nodes/11','kz-mo':'https://matol.kz/nodes/13','kz-mo-regional':'https://matol.kz/nodes/12','kz-junior':'https://matol.kz/nodes/468',igo:'https://matol.kz/nodes/166','kz-al-farabi':'https://matol.kz/nodes/127','kz-almaty':'https://matol.kz/nodes/110',balkan:'https://matol.kz/nodes/107',tuymaada:'https://matol.kz/nodes/99',jbmo:'https://matol.kz/nodes/108',egmo:'https://matol.kz/nodes/515','ru-allrussian':'https://olympiads.mccme.ru/vmo/','ru-spb':'https://www.pdmi.ras.ru/~olymp/',sharygin:'https://geometry.ru/olimp/',zhautykov:'https://matol.kz/nodes/98',imo:'https://www.imo-official.org/problems.aspx','kz-zhautykov-city':'https://matol.kz/nodes/111'};
 const wiki=['aime','usamo','usajmo'].includes(id)?'https://artofproblemsolving.com/wiki/index.php/'+y.slice(0,4)+'_'+id.toUpperCase()+(id==='aime'&&y.length>4?y.endsWith('a')?'_I':'_II':'')+'_Problems':'';
 const sources=[...new Set(inside.map(x=>x.href).filter(x=>x&&x.startsWith('https://')&&!x.includes('artofproblemsolving.com')&&!x.includes('github.com')))];
 const shortcuts=['ru-allrussian','ru-spb','sharygin','igo','zhautykov','kz-mo','kz-junior','kz-smagulov','aime','usamo','tstst','cn-tst','fr-tst'];
 const labels=['ВсОШ','Петербург','Шарыгин','Иран · геометрия','ИЖО','Республика','Юниорская','Смагулов','AIME','USAMO','США · сборы','Китай','Франция'];
 return `<section class="read l12-library">
  <div class="p9-switch"><a href="#tasks">← Банк задач</a><a href="#tasks/archive/papers">Олимпиады целиком</a><a href="#tasks/olymp12">Новые задачи с решениями</a></div>
  <h2>Мировой архив</h2><p>Выберите олимпиаду и год. В карточках банка есть русское условие, подсказка при наличии и решение. Внешние материалы открываются отдельно.</p>
  <div class="l12-quick">${shortcuts.map((c,n)=>`<a href="#tasks/archive/${c}" ${id===c?'aria-current="page"':''}>${labels[n]}</a>`).join('')}</div>
  <div class="l12-choose"><label>Олимпиады и отборы · ${all.length}<select id="l12-event">${all.sort((a,b)=>sort(series[a],series[b])).map(k=>`<option value="${k}" ${k===id?'selected':''}>${esc(series[k])}</option>`).join('')}</select></label><label>Год окончания / тур<select id="l12-year">${years.map(k=>`<option value="${k}" ${k===y?'selected':''}>${esc(readable(k))}${native.some(x=>relevant(x,k))?' · в банке':''}</option>`).join('')}</select></label></div>
  <h3>${name} · ${esc(readable(y))}</h3>
  <div class="l12-sources">${guides[id]?links(guides[id],'Архив олимпиады'):''}${annual[id]?.[y]?links(annual[id][y],'Материалы года на Matol.kz'):''}${wiki?links(wiki,'Вариант на AoPS'):''}${id==='zhautykov'&&izho[y]?links(izho[y],'Вариант на Matol.kz'):''}${sources.length<6?sources.filter(x=>id!=='zhautykov'||x!==izho[y]).map((url,i)=>links(url,'Источник'+(sources.length>1?' '+(i+1):''))).join(''):''}</div>
  ${offers(Object.entries(rounds).filter(([,r])=>r[0]===id&&r[1]===y))}
  ${inside.length?`<h4>В банке с решениями · ${count(new Set(inside.map(x=>x.r.id)).size)}</h4><div class="l12-native">${inside.map(({r,tag})=>`<a href="#card/${r.id}"><small>${esc(tag)}</small><b>${esc(r.main)}</b>${dots([r])}<span>→</span></a>`).join('')}</div>`:'<p>За этот тур в банке пока нет русских разборов.</p>'}
  ${external.length?`<h4>Внешние записи · ${external.length}</h4><p>Номер ведёт к записи в открытом каталоге OlympMath на GitHub. В ней указан первоисточник, иногда есть и условие. Коды зависят от тура и класса.</p><div class="l12-ext">${external.map(p=>links(root+p+'.md',p.replace(/^p(?=\d)/,'№ '))).join('')}</div>`:''}
  <p class="l12-foot">Указатель содержит ${total.toLocaleString('ru-RU')} внешних записей из ${links('https://github.com/tamnd/olymmath','tamnd/olymmath')}. Это отдельный счётчик. Для сезона из двух лет указан год окончания. Варианты и годы представлены с пропусками.</p>
 </section>`
}
document.addEventListener('change',e=>{
 if(e.target.id==='l12-event')location.hash='#tasks/archive/'+e.target.value;
 if(e.target.id==='l12-year')location.hash='#tasks/archive/'+document.getElementById('l12-event').value+'/'+e.target.value
});
