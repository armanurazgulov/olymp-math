/* Progressive layout for the local and GitHub Pages editions. */
(() => {
  'use strict';
  const one = (selector, root=document) => root.querySelector(selector);
  const all = (selector, root=document) => [...root.querySelectorAll(selector)];
  const el = (tag, cls, label) => {
    const node = document.createElement(tag);
    node.className = cls;
    if (label != null) node.textContent = label;
    return node;
  };
  const host=one('#main'), hero=one('#hero'), input=one('#query'), top=one('header .top');
  if (!host || !input || !hero || !top || typeof MutationObserver === 'undefined') return;
  const title=one('h1',hero), info=one('#info',hero);
  const label=el('div','eyebrow','5–11 классы');
  title.before(label);
  const figure=el('img','diagram cover-figure');
  figure.src='./hero.svg';
  figure.alt='Высота прямоугольного треугольника. BH² = AH · HC';
  one('.diagram',hero)?.replaceWith(figure);
  input.placeholder='Тема, метод или номер задачи';
  const sheetButton=el('button','sheet-access','Подборка · '+(typeof sheet!=='undefined'?sheet.length:0));
  sheetButton.dataset.showSheet='';
  sheetButton.title='Открыть подборку для занятия';
  top.append(sheetButton);
  const comma = n => Number(n).toLocaleString('ru-RU');
  const range = values => {
    const groups=[];
    for(let i=0;i<values.length;i++){
      const start=values[i];
      while(i+1<values.length&&values[i+1]===values[i]+1)i++;
      groups.push(start===values[i]?start:start+'–'+values[i]);
    }
    return groups.join(', ')||'—';
  };
  function setStats(){
    if(!info || info.dataset.styled || !info.textContent.trim())return;
    const entries=[...info.childNodes].filter(t=>t.nodeType===3).map(t=>t.data.trim()).filter(Boolean);
    if(entries.length<2)return;
    const grades=entries[0].includes('класс')?entries.shift():'';
    if(grades)label.textContent=grades;
    info.replaceChildren(...entries.map(t=>el('span','stat',t.replace(/^\d{4,}/,comma))));
    info.dataset.styled='1';
  }
  function decorateIndex(layout){
    all('.line.on',layout).forEach(item=>item.setAttribute('aria-current','page'));
    all('.line span',layout).forEach(n=>{if(/^\d+$/.test(n.textContent))n.textContent=comma(n.textContent)});
    const help=one('.layout > div > p.muted',layout);
    if(help)help.textContent='Уровни сложности идут от 1 до 5. Заполненные точки показывают, какие уровни есть в теме.';
    all('.row',layout).forEach(row=>{
      const amount=one('.amount',row), dots=one('.dots',row);
      if(!amount||!dots||!one('small',amount))return;
      const total=amount.firstChild.textContent.match(/^[\d\u00A0\u202F ]+/)?.[0].trim();
      const solved=one('small',amount).textContent.split(' ')[0];
      if(!total || !solved)return;
      const available=all('b',dots).flatMap((b,i)=>b.classList.contains('yes')?[i+1]:[]);
      dots.dataset.range=range(available);
      dots.title=dots.getAttribute('aria-label');
      amount.textContent=total;
      amount.setAttribute('aria-label','Всего задач — '+total);
      const ready=el('span','solved',solved);
      ready.setAttribute('aria-label','С решением — '+solved);
      amount.after(ready);
    });
    all('.table',layout).forEach(t=>{
      const head=el('div','table-key');
      ['Тема','Уровни','Задач','Решено'].forEach((w,i)=>{
        const span=el('span','',w);
        if(i===3){span.textContent='С решением';span.title='Количество задач с решением'}
        head.append(span);
      });
      t.prepend(head);
    });
    const shelves=one('.shelf',layout);
    if(shelves)all('.feature',shelves).forEach(node=>{
      node.title=one('small',node)?.textContent||'';
    });
  }
  const descriptions=['','Знакомство','Закрепление','Выбор метода','Сочетание идей','Углубление'];
  function decorateCard(card){
    const head=one('.head',card);
    const code=one(':scope > .tools .code',card);
    const id=card.id.replace(/^(task|example)-/,'');
    if(!head||!id||one('.cardno',head))return;
    const rank=one('.rank',head), level=Number(rank?.textContent.match(/([1-5])\s*\/\s*5/)?.[1]);
    if(descriptions[level]){
      const display=el('span','level-text',level+'/5 · '+descriptions[level]);
      const dots=one('.dots',rank);
      rank.replaceChildren(...(dots?[dots]:[]),display);
    }
    const number=el('a','cardno',id);
    number.href='#card/'+encodeURIComponent(id);
    number.title='Открыть задачу отдельно';
    head.prepend(number);
    code?.remove();
    const tools=one(':scope > .tools',card);
    if(tools&&!one('[data-share]',tools)){
      const share=el('button','action','Ссылка');
      share.dataset.share=id;
      tools.append(share);
    }
  }
  let expanded=false;
  function decorateFilters(opts){
    const selectors=all('select',opts);
    if(!selectors.length)return;
    const active=selectors.filter(s=>s.selectedIndex>0).length;
    selectors.forEach(s=>s.title=s.selectedOptions[0]?.textContent||'');
    const count=one('strong',opts);
    if(count)count.textContent=count.textContent.replace(/^\d{4,}/,comma);
    const toggle=el('button','action filter-toggle','Фильтры'+(active?' · '+active:''));
    const reset=el('button','link filter-reset','Сбросить');
    const sync=()=>{opts.classList.toggle('expanded',expanded);toggle.setAttribute('aria-expanded',String(expanded))};
    const existing=one('#reset');
    if(!existing)reset.id='reset';
    else reset.addEventListener('click',()=>existing.click());
    reset.hidden=!active;
    toggle.addEventListener('click',()=>{expanded=!expanded;sync()});
    const ids=selectors.map(s=>s.id).filter(Boolean);
    if(ids.length)toggle.setAttribute('aria-controls',ids.join(' '));
    one('strong',opts)?.after(toggle,reset);
    sync();
  }
  function render(){
    setStats();
    const route=location.hash.slice(1).split('/')[0]||'topics';
    document.body.dataset.view=route;
    hero.classList.toggle('compact',route!=='topics');
    hero.hidden=['sheet','test','week'].includes(route);
    const layout=one('.layout',host);
    if(layout&&!layout.dataset.styled){decorateIndex(layout);layout.dataset.styled='1'}
    all('.task[id^="task-"]',host).forEach(decorateCard);
    const opts=one('.read > .opts',host);
    if(opts&&!one('.filter-toggle',opts))decorateFilters(opts);
  }
  window.addEventListener('hashchange',()=>{expanded=false});
  new MutationObserver(render).observe(host,{childList:true});
  const sample=one('#sampleBody');
  if(sample)new MutationObserver(()=>all('.task',sample).forEach(decorateCard)).observe(sample,{childList:true});
  render();
})();
