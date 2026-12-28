/* A4 export for the current worksheet. All text, glyphs and MathML stay local.
   Embedded subset of DejaVu Sans, see FONT-14.txt. */
(() => {
'use strict';
const paper=595.28,height=841.89,left=40,right=paper-left,limit=height-43;
const ink='0.085 0.137 0.20',blue='0.06 0.24 0.43',grey='0.20 0.30 0.40',line='0.67 0.75 0.82';
const face=window.font14;
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const num=x=>String(+x.toFixed(3));
const hex=x=>x.toString(16).padStart(4,'0');
const pct=(x,y)=>num(x)+' '+num(y);
const glyph=c=>face.gid[c.codePointAt(0)]??face.gid[63];
function file(pages,photos,used){
 const enc=new TextEncoder(),parts=[],offsets=[0];let length=0;
 const write=s=>{const b=typeof s==='string'?enc.encode(s):s;parts.push(b);length+=b.length};
 const obj=(id,s,b)=>{
  offsets[id]=length;write(id+' 0 obj\n');
  if(b){write('<< '+s+' /Length '+b.length+' >>\nstream\n');write(b);write('\nendstream')}
  else write(s);
  write('\nendobj\n')
 };
 write('%PDF-1.7\n%âãÏÓ\n');
 obj(1,'<< /Type /Catalog /Pages 2 0 R /Lang (ru-RU) >>');
 obj(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,j)=>(8+2*j)+' 0 R').join(' ')+'] >>');
 obj(3,'<< /Type /Font /Subtype /Type0 /BaseFont /OlympMatText /Encoding /Identity-H /DescendantFonts [4 0 R] /ToUnicode 7 0 R >>');
 obj(4,'<< /Type /Font /Subtype /CIDFontType2 /BaseFont /OlympMatText /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /CIDToGIDMap /Identity /FontDescriptor 5 0 R /W [0 ['+face.widths.join(' ')+']] >>');
 obj(5,'<< /Type /FontDescriptor /FontName /OlympMatText /Flags 4 /FontBBox [-1050 -480 1850 1280] /Ascent 928 /Descent -236 /CapHeight 729 /ItalicAngle 0 /StemV 80 /FontFile2 6 0 R >>');
 obj(6,'/Length1 '+face.raw+' /Filter /FlateDecode',bytes(face.font));
 const entries=[...used].map(([g,c])=>'<'+hex(g)+'> <'+hex(c)+'>');
 let uni='/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /OlympMat-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n';
 for(let k=0;k<entries.length;k+=90){
  const a=entries.slice(k,k+90);uni+=a.length+' beginbfchar\n'+a.join('\n')+'\nendbfchar\n'
 }
 obj(7,'',enc.encode(uni+'endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend\n'));
 const first=8+2*pages.length;
 const res='<< /Font << /F 3 0 R >> /XObject << '+photos.map((_,i)=>'/Im'+i+' '+(first+i)+' 0 R').join(' ')+' >> >>';
 pages.forEach((p,j)=>{
  const id=8+j*2;
  obj(id,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+paper+' '+height+'] /Resources '+res+' /Contents '+(id+1)+' 0 R >>');
  obj(id+1,'',enc.encode('q 1 0 0 -1 0 '+height+' cm\n'+p.join('\n')+'\nQ'))
 });
 photos.forEach(({w,h,jpeg},i)=>obj(first+i,`/Type /XObject /Subtype /Image /Width ${w} /Height ${h} /BitsPerComponent 8 /ColorSpace /DeviceRGB /Filter /DCTDecode`,jpeg));
 const start=length;
 write('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
 for(const off of offsets.slice(1))write(String(off).padStart(10,'0')+' 00000 n \n');
 write('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n');
 return new Blob(parts,{type:'application/pdf'})
}
// Boxes use a baseline, with an ascent and descent in PDF points.
const box=(w=0,a=0,d=0,parts=[])=>({w,a,d,parts});
function place(b,v,x=0,y=0){
 b.w=Math.max(b.w,x+v.w);b.a=Math.max(b.a,v.a-y);b.d=Math.max(b.d,v.d+y);
 b.parts.push([x,y,v]);return b
}
function text(s,z,bold=false,italic=false){
 s=s.normalize('NFC').replace(/[\u200b-\u200f\u2060-\u2064\ufeff\u00ad]/g,'').replace(/[\u2000-\u200a\u202f\xa0]/g,' ').replaceAll('⟂','⊥');
 const w=Array.from(s).reduce((v,c)=>v+face.widths[glyph(c)]*z/1000,0);
 return {...box(w+(italic?z*.055:0),.81*z,.23*z),s,z,bold,italic}
}
const rule=(x,y,v,h,t=.65)=>({...box(),path:[x,y,v,h,t]});
function row(arr,gap=0){
 const b=box();for(const item of arr)place(b,item,b.w+(b.w?gap:0));return b
}
function math(el,z){
 if(!el)return box();
 const tag=el.localName,children=Array.from(el.children),val=el.textContent;
 const get=(i,k=1)=>math(children[i],Math.max(5.6,z*k));
 if(tag==='mspace')return box(Math.max(0,parseFloat(el.getAttribute('width'))||.2)*z);
 if(tag==='mphantom'){const v=get(0);return box(v.w,v.a,v.d)}
 if(tag==='msup'||tag==='msub'||tag==='msubsup'){
  const base=get(0),b=place(box(),base);
  if(tag!=='msub'){
   const up=get(tag==='msup'?1:2,.69);place(b,up,base.w+.4,-Math.max(.45*z,base.a-up.a*.55))
  }
  if(tag!=='msup')place(b,get(1,.69),base.w+.3,Math.max(.26*z,base.d*.8));
  return b
 }
 if(tag==='mfrac'){
  const top=get(0,.85),bottom=get(1,.85),w=Math.max(top.w,bottom.w)+.34*z,y=-z*.28;
  const b=box(w);place(b,top,(w-top.w)/2,y-top.d-.12*z);place(b,bottom,(w-bottom.w)/2,y+bottom.a+.12*z);
  if(!/^0(?:px|em|pt)?$/.test(el.getAttribute('linethickness')))place(b,rule(.6,y,w-.6,y));
  return b
 }
 if(tag==='msqrt'||tag==='mroot'){
  const rad=tag==='mroot'?get(0):row(children.map(c=>math(c,z))),idx=tag==='mroot'?get(1,.56):box();
  const x=Math.max(0,idx.w-z*.38),a=rad.a+.13*z,d=rad.d;
  const b=box(x+rad.w+z*.86,a+.04*z,d);
  const points=[[x,-z*.16],[x+z*.19,-z*.23],[x+z*.38,d-.7],[x+z*.7,-a],[b.w,-a]];
  for(let i=1;i<points.length;i++)place(b,rule(...points[i-1],...points[i],.82));
  place(b,rad,x+.78*z);if(idx.w)place(b,idx,0,-.46*z);
  return b
 }
 if(['mover','munder','munderover'].includes(tag)){
  const root=get(0),b=box(),upper=tag!=='munder',lower=tag!=='mover';
  const up=upper?get(lower?2:1,.7):box(),down=lower?get(1,.7):box(),w=Math.max(root.w,up.w,down.w);
  place(b,root,(w-root.w)/2);
  if(upper){
   const mark=children[lower?2:1]?.textContent,y=-root.a-.07*z;
   if(/^[¯‾―ˉ̅→⃗]$/.test(mark)){
    place(b,rule(0,y,w,y));b.a+=.22*z;
    if(/[→⃗]/.test(mark))place(b,rule(w-3,y-2,w,y)),place(b,rule(w-3,y+2,w,y))
   }else if(/^[⌢ˆ^∧]$/.test(mark)){
    place(b,rule(0,y,w/2,y-2.3));place(b,rule(w/2,y-2.3,w,y));b.a+=.3*z
   }else place(b,up,(w-up.w)/2,y-up.d);
  }
  if(lower){
   const y=root.d+.08*z;
   if(children[1].textContent==='⏟'){
    place(b,rule(0,y,w/2,y+2));place(b,rule(w/2,y+2,w,y));b.d=y+3
   }else place(b,down,(w-down.w)/2,y+down.a)
  }
  return b
 }
 if(tag==='mtable'){
  const rows=children.map(c=>Array.from(c.children,v=>math(v,z*.91)));
  const widths=Array.from({length:Math.max(0,...rows.map(r=>r.length))},(_,j)=>Math.max(...rows.map(r=>r[j]?.w||0)));
  const lines=rows.map(r=>row(r.map((v,j)=>place(box(widths[j]),v,(widths[j]-v.w)/2)),z*.9));
  let y=-lines.reduce((sum,v)=>sum+v.a+v.d+z*.28,0)/2-z*.13;
  const b=box();for(const v of lines){place(b,v,0,y+v.a);y+=v.a+v.d+z*.28}return b
 }
 if(tag==='menclose'){
  const b=get(0);if((el.getAttribute('notation')||'').includes('diagonal'))place(b,rule(0,b.d,b.w,-b.a));return b
 }
 if(!children.length){
  const italic=tag==='mi'&&val.length===1&&!['normal','bold','double-struck'].includes(el.getAttribute('mathvariant'));
  const v=text(val,z,el.getAttribute('mathvariant')==='bold',italic);
  return tag==='mo'&&/^[+−=×≈≡≠≤≥<>∈∣∤⇒→÷±:]+$/.test(val)?row([box(z*.13),v,box(z*.13)]):v
 }
 const parts=children.map(c=>math(c,z));
 const a=Math.max(...parts.map(x=>x.a)),d=Math.max(...parts.map(x=>x.d));
 if(a+d>1.5*z)parts.forEach((v,i)=>{
  if(v.s&&/^[()[\]{}|⌈⌉⌊⌋]$/.test(v.s)){v.stretch=(a+d)/(z*.98);v.shift=d-z*.17*v.stretch;v.a=a;v.d=d}
 });
 return row(parts)
}

// Process only worksheet sections, never teacher controls or hidden hint panels.
function lines(node,z,width,bold=false,color=ink){
 const out=[];let current=box(),gap=0;
 const end=()=>{
  if(current.w)out.push({v:current,h:Math.max(.87*z,current.a)+Math.max(.24*z,current.d)+.27*z,color});
  current=box();gap=0
 };
 function add(v,punct=false){
  if(!v.w)return;
  if(current.w&&current.w+gap+v.w>width-(punct?0:z*.33)&&!punct)end();
  if(v.w>width-.5){
   const ratio=(width-.5)/v.w;
   v={...box(v.w*ratio,v.a*ratio,v.d*ratio),scale:ratio,child:v}
  }
  place(current,v,current.w+(current.w?gap:0));gap=0
 }
 function walk(el,heavy){
  if(typeof el==='string'||el.nodeType===3){
   for(const s of (typeof el==='string'?el:el.data).split(/(\s+)/u)){
    if(!s)continue;
    if(s.trim()===''){gap=.31*z;continue}
    add(text(s,z,heavy),!!current.w&&!gap&&/^[.,?!:;»)\]]+$/.test(s))
   }
  }else if(el.localName==='math')add(math(el,z*1.018));
  else if(el.localName==='br')end();
  else if(!['annotation','svg','img','button','details'].includes(el.localName)){
   for(const child of el.childNodes)walk(child,heavy||['strong','b'].includes(el.localName))
  }
 }
 walk(node,bold);end();return out
}
async function imageFor(src,photos){
 const img=new Image();
 if(src.localName==='svg'){
  const copy=src.cloneNode(true);copy.setAttribute('xmlns','http://www.w3.org/2000/svg');
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(copy))
 }else img.src=src.getAttribute('src')||(await loadPicture(src.dataset.pic));
 await img.decode();
 const a=img.naturalWidth,b=img.naturalHeight;
 if(!a||!b)throw Error('image');
 const plate=src.hasAttribute('data-pic'),ratio=Math.min(plate?440/a:326/a,plate?380/b:200/b);
 const w=a*ratio,h=b*ratio,k=Math.min(3,1600/w);
 const canvas=document.createElement('canvas');canvas.width=Math.round(w*k);canvas.height=Math.round(h*k);
 const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.drawImage(img,0,0,canvas.width,canvas.height);
 const jpeg=bytes(canvas.toDataURL('image/jpeg',.95).split(',')[1]);
 const id=photos.push({jpeg,w:canvas.width,h:canvas.height})-1;
 canvas.width=canvas.height=0;
 return {v:{...box(w,h),photo:id},h:h+8,x:(paper-w)/2}
}
function compose(root){
 const pages=[[]],used=new Map(),photos=[];
 let page=pages[0],y=36;
 const draw=(b,x,y,tone=ink,scale=1)=>{
  if(b.child)return draw(b.child,x,y,tone,scale*b.scale);
  if(b.photo!=null)page.push(`q ${num(b.w)} 0 0 -${num(b.a)} ${pct(x,y)} cm /Im${b.photo} Do Q`);
  if(b.path){
   const [u,v,l,r,w]=b.path;
   page.push(`q ${tone} RG ${num(w*scale)} w ${pct(x+scale*u,y+scale*v)} m ${pct(x+scale*l,y+scale*r)} l S Q`)
  }
  if(b.s){
   let codes='';
   for(const c of b.s){
    const id=glyph(c);codes+=hex(id);
    if(!used.has(id))used.set(id,face.gid[c.codePointAt(0)]?c.codePointAt(0):63)
   }
   const z=b.z*scale,style=b.bold?`${tone} RG ${num(z*.031)} w 2 Tr`:'';
   page.push(`q ${tone} rg BT /F ${num(z)} Tf ${style} 1 0 ${b.italic?'.18':0} -${num(b.stretch||1)} ${pct(x,y+(b.shift||0)*scale)} Tm <${codes}> Tj ET Q`)
  }
  for(const [u,v,item]of b.parts)draw(item,x+u*scale,y+v*scale,tone,scale)
 };
 const title=root.querySelector('h2').textContent.trim();
 const sub=root.querySelector('.p9-sub,.course-kicker')?.textContent.trim()||'';
 const top=38;
 function next(){
  page=[];pages.push(page);y=top
 }
 function print(items){
  for(const l of items){
   if(y+l.h>limit){
    if(!l.v)continue;
    next()
   }
   if(l.v){
    const at=y+l.v.a+1.3;
    if(l.prefix)draw(l.prefix,left,at,blue);
    draw(l.v,l.x??left,at,l.color)
   }
   y+=l.h
  }
 }
 const sum=items=>items.reduce((k,l)=>k+l.h,0);
 function chunk(items,hold=0){
  if(!items.length)return;
  const h=sum(items)+hold;
  if(y>top&&y+h>limit&&h<=limit-top)next();
  print(items)
 }
 const fmtLines=(node,z,indent=0,bold=false,c=ink)=>lines(node,z,right-left-indent,bold,c).map(v=>({...v,x:left+indent}));
 if(sub)print(fmtLines(sub,9.2,0,false,grey));
 y+=4;print(fmtLines(title,17.7,0,true,blue));y+=5;
 draw(rule(0,0,right-left,0,.8),left,y,line);y+=8;
 const blocks=Array.from(root.querySelectorAll('.p9-block,.problem-group'));
 if(!blocks.length)throw Error('empty worksheet');
 const queue=[];
 for(const block of blocks){
  const section=block.querySelector('h3');
  const label=section?.firstChild.textContent.trim()||'Задачи';
  const stars=!!block.querySelector('.p9-no sup');
  const sectionTitle=(blocks.length===1&&label===title?'':label)+(stars?'    ·    ★ по желанию':'');
  const intro=sectionTitle?fmtLines(sectionTitle.trim(),13.4,0,true,blue).concat({h:6}):[{h:5}];
  const tasks=Array.from(block.querySelectorAll('article.p9-problem,article.statement-row'));
  tasks.forEach((task,j)=>{
   const body=task.querySelector(':scope > div:last-child'),idea=task.querySelector('.l12-idea,.p10-idea');
   const label=task.querySelector('.p9-no,.serial')?.textContent.trim()||String(j+1)+'.';
   const head=[],problem=[],answer=[];
   if(idea){
    const a=idea.querySelector('strong'),b=idea.querySelector('div');
    if(a)head.push(...fmtLines(a,11.9,0,true,blue),{h:2});
    head.push(...fmtLines(b||idea,11.25,0,false,grey),{h:6})
   }
   const pad=28;
   function readBody(container,items,solution=false){
    for(const e of container.children){
     if(e.matches('p,small')&&e.textContent.trim()){
      const tiny=e.matches('small');
      items.push(...fmtLines(e,tiny?9.1:solution?11.15:12.05,pad,false,tiny?grey:ink),{h:tiny?2:4})
     }else if(e.matches('img,svg,figure,.drawing,.original[open]')){
      for(const pic of e.matches('img,svg')?[e]:e.querySelectorAll('img,svg'))items.push({source:pic})
     }else if(solution&&e.matches('div:not(.p9-meta)'))readBody(e,items,true)
    }
   }
   readBody(body,problem);
   if(!problem.length)throw Error('missing statement');
   problem[0].prefix=text(label,11.1,true);
   const proof=body.querySelector('.p9-sol,.teacher-proof');
   if(proof){
    if(proof.matches('.teacher-proof'))answer.push(...fmtLines('Решение',11.25,pad,true,blue));
    readBody(proof,answer,true)
   }
   queue.push({intro:j?[]:intro,head,problem,answer})
  })
 }
 if(!queue.length)throw Error('empty');
 const images=queue.flatMap(q=>q.problem.concat(q.answer)).filter(l=>l.source);
 const render=()=>{
  for(const q of queue){
   const front=q.intro.concat(q.head,q.problem),all=front.concat(q.answer);
   const space=limit-y;
   // Keep each question and its preceding explanation together. Allow long proofs to continue.
   if(sum(all)<=limit-top&&(sum(all)<=space||space<150||!q.answer.length||q===queue.at(-1)||q.answer.some(x=>x.source)))chunk(all);
   else{
    const n=Math.min(q.answer.length,3);
    chunk(front,sum(q.answer.slice(0,n)));
    for(let i=0;i<q.answer.length;i++){
     const v=q.answer[i];
     if(v.v&&y+v.h>limit)next();
     if(v.v&&i+1<q.answer.length&&q.answer[i+1].v&&y+v.h+q.answer[i+1].h>limit&&i+2===q.answer.length)next();
     print([v])
    }
   }
   y+=q.answer.length?11:8
  }
  pages.forEach((p,k)=>{
   page=p;draw(rule(0,0,right-left,0,.42),left,height-33,line);
   draw(text('ОлимпМат',8.9,true),left,height-19,grey);
   const counter=text((k+1)+' / '+pages.length,9);
   draw(counter,right-counter.w,height-19,grey)
  });
  return file(pages,photos,used)
 };
 if(!images.length)return render();
 return (async()=>{
  for(const line of images)Object.assign(line,await imageFor(line.source,photos));
  return render()
 })()
}
let activeURL;
function release(){
 if(!activeURL)return;
 const old=activeURL;activeURL=null;setTimeout(()=>URL.revokeObjectURL(old),60000)
}
addEventListener('hashchange',release);
document.addEventListener('click',async event=>{
 const button=event.target.closest('[data-pdf14]');
 if(!button||button.disabled)return;
 const root=button.closest('.p9-work,.sheet-page'),hash=location.hash;
 const panel=button.parentElement;
 let tools=panel.nextElementSibling;
 if(!tools?.matches('.pdf14-actions')){
  tools=document.createElement('div');tools.className='no9 pdf14-actions';tools.setAttribute('role','status');panel.after(tools)
 }
 tools.textContent='Готовим PDF…';button.disabled=true;
 release();
 try{
  const result=compose(root);
  const pdf=result instanceof Blob?result:await result;
  if(!root.isConnected||location.hash!==hash)return;
  const name=root.querySelector('h2').textContent.trim().replace(/[^\p{L}\p{N} ._–-]/gu,'').slice(0,70);
  const s=root.classList.contains('p9-work')?workState09():null;
  const variant=s?.part==='home'&&name!=='Домашняя работа'?' – ДЗ':s?.part==='class'&&!s.mix&&name!=='Классная работа'?' – класс':'';
  const fileName=(s?.g?s.g+' класс – '+(s.root?'занятие '+(s.n+1)+' – ':''):'')+name+variant+(root.querySelector('.p9-sol,.teacher-proof')?' – решения':'')+'.pdf';
  const link=document.createElement('a');link.textContent='Сохранить PDF';link.className='link';
  link.download=fileName;link.href=activeURL=URL.createObjectURL(pdf);link.target='_blank';link.rel='noopener';
  tools.replaceChildren('Файл готов. ',link);
  link.click();
  if(navigator.canShare&&window.File){
   const files=[new File([pdf],fileName,{type:'application/pdf'})];
   let canShare=false;try{canShare=navigator.canShare({files})}catch{}
   if(canShare){
    const share=document.createElement('button');share.className='link';share.textContent='Поделиться';
    share.onclick=()=>navigator.share({files,title:name}).catch(()=>{});
    tools.append(' · ',share)
   }
  }
 }catch(e){
  if(root.isConnected){console.error(e);tools.textContent='Не удалось собрать PDF. Обновите листок и попробуйте ещё раз. Доступна также кнопка «Печать».'}
 }finally{button.disabled=false}
});
})();
