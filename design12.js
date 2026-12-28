/* ОлимпМат · геометрия интерфейса. Все маршруты и данные остаются в приложении. */
(() => {
  'use strict';
  if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
  const one = (selector, root=document) => root.querySelector(selector);
  const all = (selector, root=document) => Array.from(root.querySelectorAll(selector));
  const main = one('#main'), top = one('header .top'), hero = one('#hero');
  if (!main || !top || !hero || one('.d10-mode', top)) return;
  function element(tag, cls, label) {
    const node = document.createElement(tag);
    node.className = cls;
    if (label != null) node.textContent = label;
    return node;
  }
  const glyphs = {
    library:'<path d="M4 5h4v15H4zM8 5h4v15H8zM14 5l4-1 3 15-4 1zM4 9h8"/>',
    tasks:'<path d="M8 3H5a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h3m8-18h3a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1h-3M8 9h8M8 15h8"/>',
    plan:'<path d="M12 6C10 4 5 4 2 4v15c3 0 8 0 10 2 2-2 7-2 10-2V4c-3 0-8 0-10 2ZM12 6v15"/>',
    mix:'<path d="M3 6h2c6 0 7 12 13 12h3m-3 3 3-3-3-3M3 18h2c2 0 3-1 5-3m4-6c2-2 3-3 5-3h2m-3-3 3 3-3 3"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4m8-4v4M3 10h18m-13 5h.5m3.5 0h.5"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M19 5l-1.5 1.5M5 19l1.5-1.5M19 19l-1.5-1.5"/>',
    moon:'<path d="M21 13a9 9 0 1 1-10-10 7.8 7.8 0 0 0 10 10Z"/>',
    print:'<path d="M6 9V3h12v6M6 17H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M6 14h12v7H6zM17 11.5h1"/>',
    tex:'<path d="M5 9V3h10l4 4v2M13 3v5h5M12 11v9m-4-4 4 4 4-4M5 16v5m14-5v5"/>',
    copy:'<path d="m9 15 6-6m-4-2 3-3a4.25 4.25 0 0 1 6 6l-3 3m-4 4-3 3a4.25 4.25 0 0 1-6-6l3-3"/>',
    search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
    up:'<path d="M12 20V4m-7 7 7-7 7 7"/>',
    scan:'<path d="M3 8V4h4m10 0h4v4M3 16v4h4m10 0h4v-4M7 9h10M7 12h10M7 15h6"/>',
    hint:'<path d="M9 17v-1.6c0-1.7-3-3.1-3-7a6 6 0 0 1 12 0c0 3.9-3 5.3-3 7V17zm1.5 3.5h3M12 17v-5l-2-2m2 2 2-2"/>',
    proof:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="m8 12 3 3 5-6"/>',
    duplicate:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 16q-1 0-1-2V5q0-2 2-2h10q1 0 1 1"/>',
    down:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>'
  };
  const icon = key => '<svg aria-hidden="true" class="d10-icon d10-only" viewBox="0 0 24 24">'+glyphs[key]+'</svg>';
  function prependIcon(node, key) {
    if (node && glyphs[key] && !one('.d10-icon', node)) node.insertAdjacentHTML('afterbegin',icon(key));
  }
  const logo = one('.logo svg', top);
  if (logo) {
    logo.setAttribute('viewBox','0 0 40 36');
    logo.innerHTML = '<path d="M0 33 14 4l5 10-9.3 19Zm13 0L26 6l14 27H30L26 24l-4 9Z"/><circle cx="18.8" cy="4.3" r="3.5" fill="#ff913d"/>';
  }
  const nav = one('nav', top);
  nav?.setAttribute('aria-label','Разделы сайта');
  all('nav a', top).forEach((a,i)=>prependIcon(a,['library','tasks','plan'][i]));
  one('.saved',top)?.setAttribute('aria-label','Избранное');
  const mode = element('button','d10-mode d10-only');
  mode.type='button';
  top.append(mode);
  const scheme = window.matchMedia('(prefers-color-scheme: dark)');
  const themeKey = 'olympmat-appearance';
  let preference;
  try { preference=localStorage.getItem(themeKey); } catch {}
  function applyMode() {
    const dark = preference ? preference==='dark' : scheme.matches;
    document.documentElement.dataset.appearance=dark?'dark':'light';
    mode.title=dark?'Включить светлую тему':'Включить тёмную тему';
    mode.setAttribute('aria-label',mode.title);
    mode.innerHTML=icon(dark?'sun':'moon');
  }
  mode.addEventListener('click',()=>{
    preference=document.documentElement.dataset.appearance==='dark'?'light':'dark';
    try { localStorage.setItem(themeKey,preference); } catch {}
    applyMode();
  });
  scheme.addEventListener?.('change',applyMode);
  applyMode();

  // Луночки Гиппократа. AB² = 72·360, BC² = 288·360, AC = 360.
  const cover = one('.cover-figure',hero);
  if (cover) cover.outerHTML = [
    '<svg class="diagram cover-figure" viewBox="-20 -44 550 328" role="img" aria-label="Луночки Гиппократа на сторонах прямоугольного треугольника ABC">',
    '<g fill="none" stroke="currentColor" stroke-width="1" opacity=".38" stroke-dasharray="4 5">',
    '<path d="M-15 220H532M40 292 211-50M21 12.5 524 264M148-50V296M256-50V296"/>',
    '<circle cx="112" cy="148" r="80.49845"/><circle cx="292" cy="148" r="160.9969"/>',
    '<path d="M76 220A180 180 0 0 0 436 220M256 220 148 76"/></g>',
    '<path d="M76 220A80.49845 80.49845 0 0 1 148 76A180 180 0 0 0 76 220" fill="#ffa746"/>',
    '<path d="M148 76A160.9969 160.9969 0 0 1 436 220A180 180 0 0 0 148 76" fill="currentColor"/>',
    '<path d="M76 220A180 180 0 0 1 436 220" fill="none" stroke="currentColor" stroke-width="1.7"/>',
    '<path d="M76 220 148 76 436 220Z" fill="currentColor" fill-opacity=".09" stroke="currentColor" stroke-width="2.7" stroke-linejoin="round"/>',
    '<path d="m140 92 16 8 8-16M148 76V220m0-14h14v14" fill="none" stroke="currentColor" stroke-width="1.7"/>',
    '<path d="M344 70v40m-20-20h40" stroke="#fff" stroke-width="1.2" opacity=".67"/><circle cx="344" cy="90" r="5" fill="#ffad46"/>',
    '<g fill="var(--ink)" stroke="var(--sheet)" stroke-width="2"><circle cx="76" cy="220" r="5.6"/><circle cx="148" cy="76" r="5.6"/><circle cx="436" cy="220" r="5.6"/></g>',
    '<g fill="currentColor"><circle cx="256" cy="220" r="4"/><circle cx="148" cy="220" r="4"/></g>',
    '<g font-family="Georgia, serif" font-style="italic" font-size="24" fill="var(--ink)">',
    '<text x="54" y="247">A</text><text x="126" y="58">B</text><text x="442" y="247">C</text></g></svg>'
  ].join('');
  const title=one('h1',hero);
  if(title && title.textContent.trim()==='Олимпиадная математика') title.innerHTML='Олимпиадная <span>математика</span>';
  // Квадрат, разрезанный на четыре прямоугольных треугольника и центральный квадрат.
  const dissection = [
    '<svg class="diagram d10-proof d10-only" viewBox="0 0 320 210" aria-hidden="true">',
    '<g transform="rotate(-12 158 104)">',
    '<g fill="none" stroke="currentColor" stroke-width="1" opacity=".54" stroke-dasharray="4 5">',
    '<circle cx="158" cy="104" r="105"/><path d="M-20 30H350M-20 178H350M84-40V250M232-40V250M-10-64 330 276M-10 272 330-68"/></g>',
    '<path fill="currentColor" opacity=".15" d="M84 30H232V178H84Z"/>',
    '<path fill="currentColor" d="M84 30H178L84 84ZM232 178H138L232 124Z"/>',
    '<path fill="#ffa746" d="M84 178V84L138 178Z"/>',
    '<path fill="none" stroke="currentColor" stroke-width="2" d="M84 30H232V178H84ZM84 84 178 30 232 124 138 178Z"/>',
    '<g fill="var(--ink)" stroke="var(--sheet)" stroke-width="1.8"><circle cx="84" cy="84" r="4.7"/><circle cx="178" cy="30" r="4.7"/><circle cx="232" cy="124" r="4.7"/><circle cx="138" cy="178" r="4.7"/></g>',
    '</g></svg>'
  ].join('');

  // Счётчик всех листков включает разнобои. Рядом с разделом — число видимых листков в нём.
  let index=null, pending=false;
  function updateProgress() {
    if (!index || !index.bar) return;
    const numbers=index.text.textContent.match(/\d+/g);
    if(numbers?.length===2 && +numbers[1]>0) {
      index.bar.max=+numbers[1];
      index.bar.value=+numbers[0];
    }
    for (const {section, button, count} of index.items) {
      const shown=all('.p9-row:not([hidden])',section);
      const done=shown.filter(row=>one('input',row)?.checked).length;
      button.hidden=section.hidden;
      count.textContent=done?done+'/'+shown.length:shown.length;
      count.title='Пройдено '+done+' из '+shown.length;
    }
  }
  function updateCursor() {
    pending=false;
    if(!index) return;
    const {items,menu}=index;
    const visible=items.filter(i=>!i.section.hidden);
    let active=visible[0];
    for(const entry of visible) {
      if(entry.section.getBoundingClientRect().top>Math.min(innerHeight*.3,210))break;
      active=entry;
    }
    if(index.active===active)return;
    index.active?.button.removeAttribute('aria-current');
    index.active=active;
    if(!active)return;
    active.button.setAttribute('aria-current','location');
    const line=active.button.getBoundingClientRect(), box=menu.getBoundingClientRect();
    if(line.top<box.top || line.bottom>box.bottom)menu.scrollTop+=line.top-box.top-(box.height-line.height)/2;
  }
  function onScroll(){
    if(index && !pending){pending=true;requestAnimationFrame(updateCursor)}
  }
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',onScroll,{passive:true});
  document.addEventListener('input',e=>{
    if(e.target.id==='p9-find'){updateProgress();onScroll()}
  });
  document.addEventListener('change',e=>{
    if(e.target.matches('[data-progress]'))updateProgress();
  });
  function program(page) {
    if (one('.d10-board',page)) return;
    const select=one('#p9-jump',page), find=one('#p9-find',page), progress=one('#p9-done',page);
    const sections=all('.p9-unit',page);
    if(!find || !progress || !sections.length)return;
    const views=element('div','d10-views');
    page.prepend(views);
    views.append(one('.p9-grades',page),one('.p9-tabs',page));
    const guide=element('div','d10-guide');
    views.after(guide);
    guide.append(one('h2',page),one('.p9-note',page),one('.p9-stats',page));
    guide.insertAdjacentHTML('beforeend',dissection);
    const board=element('div','d10-board'), lessons=element('div','d10-lessons');
    const indexCol=element('div','d10-index'), meter=element('div','d10-meter');
    const bar=element('progress','d10-bar d10-only');
    bar.setAttribute('aria-label','Пройдено листков за год');
    meter.append(progress,bar);
    indexCol.append(meter);
    const menu=element('div','d10-menu d10-only');
    menu.setAttribute('role','navigation');
    menu.setAttribute('aria-label','Разделы программы');
    const entries=[];
    if(select) {
      for (const [i,section] of sections.entries()) {
        const name=select.options[i+1]?.textContent;
        if(!name)continue;
        const button=element('button','d10-item');
        button.type='button';
        button.setAttribute('aria-controls',section.id);
        const count=element('small','');
        button.append(element('span','d10-pos',String(i+1).padStart(2,'0')),element('span','',name),count);
        button.addEventListener('click',()=>{
          section.tabIndex=-1;
          section.focus({preventScroll:true});
          section.scrollIntoView({block:'start'});
        });
        menu.append(button);
        entries.push({section,button,count});
      }
      indexCol.append(element('div','label d10-only','Разделы'),menu);
    } else board.classList.add('d10-mixed');
    const tools=one('.p9-tools',page), planner=one('.p9-plan',page);
    const line=element('div','d10-filter');
    find.before(line);
    line.append(find);
    prependIcon(line,'search');
    lessons.append(tools,planner,one('#p9-none',page),...sections,one('.p9-tail',page));
    board.append(indexCol,lessons);
    guide.after(board);
    index={text:progress,bar,items:entries,menu};
    updateProgress();
    onScroll();
  }
  function calendar(page) {
    const menu=one('.course-index',page);
    if(!menu || one('.d10-calendar',page)) return;
    const modules=all('article.module',page);
    const buttons=all('button[data-jump]',menu);
    if(!modules.length || modules.length!==buttons.length) return;
    const holder=element('div','d10-board d10-calendar');
    const rails=element('div','d10-index');
    const content=element('div','d10-modules');
    const back=element('button','d10-top d10-only','К настройкам года');
    prependIcon(back,'up');
    back.type='button';
    back.addEventListener('click',()=>{
      one('.year-tab[aria-pressed=true]',page)?.focus({preventScroll:true});
      window.scrollTo(0,0);
    });
    const label=one('.subline',menu);
    holder.append(rails,content);
    menu.before(holder);
    menu.classList.add('d10-menu');
    rails.append(back);
    if(label)rails.append(label);
    rails.append(menu);
    content.append(...modules);
    const entries=buttons.map((button,i)=>{
      const section=modules[i];
      const title=button.textContent.replace(/^\d+\.\s*/,'');
      const name=element('span','',title);
      button.classList.add('d10-item');
      button.setAttribute('aria-controls',section.id);
      button.replaceChildren(element('span','d10-pos',String(i+1).padStart(2,'0')),name);
      button.addEventListener('click',()=>{
        // The application changes the route and redraws synchronously on data-jump.
        // After the new index has been inserted the header has its final height.
        requestAnimationFrame(()=>document.getElementById(section.id)?.scrollIntoView());
      });
      return {section,button};
    });
    index={text:menu,items:entries,menu};
    onScroll();
  }
  let keyboardSetting=null, restoreChoice;
  function worksheet(page) {
    const panel=one('.p9-panel',page);
    if(!panel || panel.classList.contains('d10-choice'))return;
    panel.classList.add('d10-choice');
    const groups=all('.p9-group',panel);
    const captions=['Версия','Часть листка','Задачи в классе и дома'];
    groups.forEach((g,i)=>{
      g.setAttribute('role','group');
      g.dataset.caption=captions[i];
      g.setAttribute('aria-label',captions[i]);
    });
    for (const link of all('.p9-group:nth-child(3) a',panel)) {
      const pair=link.textContent.match(/\d+/g);
      if(pair?.length===2) {
        link.title='В классе — '+pair[0]+', дома — '+pair[1];
        link.setAttribute('aria-label',link.title);
      }
    }
    const toggle=one('.p10-switch',page);
    if(toggle) {
      const enabled=toggle.hash.split('/').includes('plain');
      toggle.title=enabled?'Скрыть идею, теорию и подсказки':'Показать идею, теорию и подсказки';
      toggle.setAttribute('role','switch');
      toggle.setAttribute('aria-checked',String(enabled));
      toggle.addEventListener('keydown',e=>{
        if(e.key===' ') {
          e.preventDefault();
          if(!e.repeat)toggle.click();
        }
      });
      toggle.replaceChildren(element('span','','Пояснения'),element('span','d10-toggle'));
      panel.append(toggle);
      panel.classList.add('d10-notes');
    }
    if(keyboardSetting===location.hash) {
      one(restoreChoice,panel)?.focus({preventScroll:true});
    }
    keyboardSetting=null;
    panel.addEventListener('click',e=>{
      const link=e.target.closest('a');
      if(!link||e.detail||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      keyboardSetting=link.hash;
      if(link===toggle)restoreChoice='.p10-switch';
      else restoreChoice='.p9-group:nth-child('+(groups.indexOf(link.closest('.p9-group'))+1)+') [aria-current]';
    });
    for(const action of all('.p9-controls [data-act09]',page)) {
      const key=action.dataset.act09;
      const label={print:'Печать / PDF',tex:'LaTeX',copy:'Ссылка'}[key];
      if(!label)continue;
      action.title={print:'Распечатать или сохранить в PDF',tex:'Скачать файл LaTeX',copy:'Скопировать ссылку на эту версию листка'}[key];
      action.setAttribute('aria-label',action.title);
      action.replaceChildren(element('span','d10-long',action.textContent),element('span','d10-short d10-only',label));
      prependIcon(action,key);
    }
  }
  function taskMenu(card) {
    if(card.classList.contains('d10-card'))return;
    card.classList.add('d10-card');
    for(const summary of all('details > summary',card)) {
      const name=summary.textContent;
      const key=/скан|оригинал|рисунок и исходный/i.test(name)?'scan':
        /подсказка|первый шаг|намёк/i.test(name)?'hint':
        /решение|способ|разбор/i.test(name)?'proof':'';
      if(!key) continue;
      summary.parentElement.dataset.menu=key;
      prependIcon(summary,key);
    }
    const bar=one(':scope > .tools',card);
    if(!bar)return;
    const buttons=all('button:not([data-pick])',bar);
    if(!buttons.length)return;
    for(const button of buttons) {
      const data=button.dataset;
      const key=data.share?'copy':data.dl?'down':data.sol?'proof':data.copy?'duplicate':'';
      if(!key)continue;
      const label=button.textContent.trim();
      const full=data.share?'Скопировать ссылку на задачу':
        data.copy&&label.includes('LaTeX')?'Скопировать условие в LaTeX':label;
      button.title=full;
      button.setAttribute('aria-label',full);
      button.replaceChildren(element('span','d10-long',label));
      prependIcon(button,key);
      button.classList.add('d10-shortcut');
    }
    if(one('[data-pick]',bar)&&buttons.every(button=>button.classList.contains('d10-shortcut'))) {
      bar.classList.add('d10-actions');
      if(buttons.length===2 && buttons[0].title.includes('LaTeX')) {
        buttons[0].append(element('span','d10-short d10-only','LaTeX'));
      }
    }
  }
  function enhance() {
    if(index && !index.text.isConnected)index=null;
    for(const a of all('nav a, a.saved',top)) {
      if(a.classList.contains('active'))a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    }
    const page=one('.p9:not(.p9-work)',main);
    if(page) program(page);
    const year=one('.course-page',main);
    if(year) calendar(year);
    const tabs=one('.p9-tabs',main);
    if(tabs) all('a',tabs).forEach((a,i)=>prependIcon(a,['plan','mix','calendar'][i]));
    const work=one('.p9-work',main);
    if(work)worksheet(work);
    for(const card of all('.task:not(.d10-card)',main))taskMenu(card);
    for(const table of all('.layout .table',main)) {
      if(table.dataset.uniform)continue;
      const rows=all('.row',table);
      const same=rows.length&&rows.every(row=>one('.amount',row)?.textContent===one('.solved',row)?.textContent);
      table.dataset.uniform=same?'yes':'no';
      if(same) {
        const label=one('.table-key span:nth-child(3)',table);
        if(label) label.title='Все задачи с решениями';
      }
    }
  }
  new MutationObserver(enhance).observe(main,{childList:true});
  enhance();
})();
