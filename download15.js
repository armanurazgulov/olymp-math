/* A4 export for the current worksheet. All text, glyphs and MathML stay local.
   Embedded serif and math subsets, see FONT-15.txt. */
(() => {
'use strict';
const paper=595.28,height=841.89,left=49,right=paper-left,measure=right-left,limit=height-52;
const fonts=window.worksheetFonts;
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const num=x=>String(+x.toFixed(3));
const hex=x=>x.toString(16).padStart(4,'0');
const pct=(x,y)=>num(x)+' '+num(y);
const glyph=(c,i=0)=>fonts[i].gid[c.codePointAt(0)]??fonts[i].gid[63];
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
// Each embedded font has its own glyph widths and Unicode map for text selection.
 let nextId=3;const refs=[];
 used.forEach((map,i)=>{
  if(!map.size)return;
  const face=fonts[i],id=nextId;nextId+=5;refs.push('/F'+i+' '+id+' 0 R');
  obj(id,`<< /Type /Font /Subtype /Type0 /BaseFont /${face.name} /Encoding /Identity-H /DescendantFonts [${id+1} 0 R] /ToUnicode ${id+4} 0 R >>`);
  obj(id+1,`<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${face.name} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /CIDToGIDMap /Identity /FontDescriptor ${id+2} 0 R /W [0 [${face.widths.join(' ')}]] >>`);
  obj(id+2,`<< /Type /FontDescriptor /FontName /${face.name} /Flags ${i===2?70:6} /FontBBox [${face.box.join(' ')}] /Ascent 900 /Descent -245 /CapHeight 660 /ItalicAngle ${i===2?-15:0} /StemV ${i===1?120:80} /FontFile2 ${id+3} 0 R >>`);
  obj(id+3,'/Length1 '+face.raw+' /Filter /FlateDecode',bytes(face.font));
  const entries=[...map].map(([g,c])=>'<'+hex(g)+'> <'+hex(c)+'>');
  let uni='/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /OlympMat-UCS'+i+' def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n';
  for(let k=0;k<entries.length;k+=90){
   const a=entries.slice(k,k+90);uni+=a.length+' beginbfchar\n'+a.join('\n')+'\nendbfchar\n'
  }
  obj(id+4,'',enc.encode(uni+'endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend\n'));
 });
 const first=nextId+2*pages.length;
 obj(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,j)=>(nextId+2*j)+' 0 R').join(' ')+'] >>');
 const res='<< /Font << '+refs.join(' ')+' >> /XObject << '+photos.map((_,i)=>'/Im'+i+' '+(first+i)+' 0 R').join(' ')+' >> >>';
 pages.forEach((p,j)=>{
  const id=nextId+j*2;
  obj(id,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+paper+' '+height+'] /Resources '+res+' /Contents '+(id+1)+' 0 R >>');
  obj(id+1,'',enc.encode('q 1 0 0 -1 0 '+height+' cm\n'+p.map(pdfCommand).join('\n')+'\nQ'))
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
function fit(v,w){
 if(v.w<=w)return v;
 const scale=w/v.w;
 return {...box(w,v.a*scale,v.d*scale),scale,child:v}
}
function text(s,z,bold=false,italic=false){
 s=s.normalize('NFC').replace(/[\u200b-\u200f\u2060-\u2064\ufeff\u00ad]/g,'').replace(/[\u2000-\u200a\u202f\xa0]/g,' ').replaceAll('⟂','⊥');
 const preferred=bold?1:italic?2:0,fragments=[];
 for(const char of s){
  const code=char.codePointAt(0),f=fonts[preferred].gid[code]?preferred:fonts[0].gid[code]?0:fonts[3].gid[code]?3:0;
  let part=fragments.at(-1);
  if(!part||part.font!==f){
   part={...box(0,z*.77,z*.21),s:'',z,font:f};fragments.push(part)
  }
  part.s+=char;part.w+=fonts[f].widths[glyph(char,f)]*z/1000
 }
 if(italic&&fragments.length)fragments.at(-1).w+=z*.045;
 return fragments.length===1?fragments[0]:row(fragments)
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
   const up=get(tag==='msup'?1:2,.72);place(b,up,base.w+.4,-Math.max(.45*z,base.a-up.a*.55))
  }
  if(tag!=='msup')place(b,get(1,.72),base.w+.3,Math.max(.26*z,base.d*.8));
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
  const root=(children[0]?.textContent==='∑'||children[0]?.textContent==='∏')?get(0,1.31):get(0),b=box(),upper=tag!=='munder',lower=tag!=='mover';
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
  if(v.s&&children[i].getAttribute("stretchy")!=="false"&&/^[()[\]{}|⌈⌉⌊⌋]$/.test(v.s)){v.stretch=(a+d)/(z*.98);v.shift=d-z*.17*v.stretch;v.a=a;v.d=d}
 });
 return row(parts)
}

// Process only worksheet sections, never teacher controls or hidden hint panels.
function paragraph(node,z,width,{bold=false,italic=false,align='justify',leading=1.32,display=false}={}){
 const tokens=[],space=z*.25;
 let gap=0,soft=false,newline=false;
 function emit(v,str='',formula=false){
  if(!v.w)return;
  const prev=tokens.at(-1);
  if(!gap&&prev&&!prev.br&&(!soft||/^[,.;:?!»)\]]+$/.test(str))){
   prev.v=row([prev.v,v]);prev.str+=str
  }else tokens.push({v,str,gap,formula,newline});
  gap=0;soft=false;newline=false
 }
 function walk(el,strong,em){
  if(typeof el==='string'||el.nodeType===3){
   for(const part of (typeof el==='string'?el:el.data).split(/(\s+)/u)){
    if(!part)continue;
    if(!part.trim()){gap=space;newline||=part.includes('\n');continue}
    emit(text(part,z,strong,em),part)
   }
  }else if(el.localName==='math')emit(math(el,z*1.015),'',true);
  else if(el.localName==='wbr')soft=true;
  else if(el.localName==='br'){tokens.push({br:true});gap=0}
  else if(!['annotation','svg','img','button','details'].includes(el.localName)){
   for(const c of el.childNodes)walk(c,strong||['strong','b'].includes(el.localName),em||['em','i'].includes(el.localName))
  }
 }
 walk(node,bold,italic);
const out=[];
 let words=[];
 function flush(){
  // Optimise the entire paragraph, allowing only a little contraction.
  const n=words.length,best=Array(n+1).fill(Infinity),next=[];
  best[n]=0;
  for(let i=n-1;i>=0;i--){
   let len=0,gaps=0;
   for(let j=i;j<n;j++){
    const word=words[j];
    len+=word.v.w+(j===i?0:word.gap);
    if(j>i&&word.gap)gaps++;
    const spare=width-len;
    if(spare<-.19*space*gaps-.001)break;
    const last=j===n-1,rel=spare/(space*Math.max(gaps,1));
    const uneven=rel<0?12*rel**2:last?0:Math.min(1.4,rel**2)+42*(spare/width)**2;
    const stranded=last&&i&&len<width*.23?4.5:0;
    const preposition=!last&&/^(в|к|с|и|у|а|о|на|об|по|от|за|из|не|для|при|до|во|но|что|—)$/iu.test(word.str)?2.5:0;
    const cost=3+uneven+stranded+preposition+best[j+1];
    if(cost<best[i]){best[i]=cost;next[i]=j+1}
   }
  }
  for(let i=0;i<n;i=next[i]){
   const items=words.slice(i,next[i]);
   const len=items.reduce((s,t,j)=>s+t.v.w+(j?t.gap:0),0);
   const gaps=items.filter((w,i)=>i&&w.gap).length;
   const stretch=gaps&&(len>width||(next[i]<n&&align==='justify'))?(width-len)/gaps:0;
   const extra=stretch<=space*.92?stretch:0,v=box();
   items.forEach(({v:b,gap},j)=>place(v,b,v.w+(j&&gap?gap+extra:0)));
   const asc=Math.max(v.a-z*.145,z*.77),desc=Math.max(v.d-z*.105,z*.21);
   out.push({v,h:asc+desc+(leading-.98)*z,baseline:asc+.11*z,align});
  }
  words=[]
 }
 for(let k=0;k<tokens.length;k++){
  const t=tokens[k];
  if(t.br){flush();continue}
  if(display&&t.formula&&(t.newline||t.v.w>width*.72||t.v.a+t.v.d>3.1*z)){
   flush();
   const a=[t.v];
   while(tokens[k+1]?.formula&&!tokens[k+1].gap&&tokens[k+1].v.w+a.reduce((n,b)=>n+b.w,0)<=width)a.push(tokens[++k].v);
   const b=fit(row(a),width);
   out.push({v:b,h:b.a+b.d+z*1.12,baseline:b.a+z*.52,align:'center',equation:true});
   continue
  }
  t.v=fit(t.v,width);words.push(t)
 }
 flush();
 return out

}
// A page is a single list of positioned text runs, strokes and images.
// Both the PDF encoder and native print consume these exact coordinates.
function drawBox(page,used,b,x,y,scale=1){
 if(b.child)return drawBox(page,used,b.child,x,y,scale*b.scale);
 if(b.photo!=null)page.push({photo:b.photo,w:b.w*scale,h:b.a*scale,x,y});
 if(b.path){
  const [u,v,l,r,w]=b.path;
  page.push({line:true,w:w*scale,x:x+scale*u,y:y+scale*v,x2:x+scale*l,y2:y+scale*r})
 }
 if(b.s){
  const f=b.font;let codes='';
  for(const c of b.s){
   const id=glyph(c,f);codes+=hex(id);
   if(!used[f].has(id))used[f].set(id,fonts[f].gid[c.codePointAt(0)]?c.codePointAt(0):63)
  }
  page.push({f,codes,s:b.s,z:b.z*scale,stretch:b.stretch||1,x,y:y+(b.shift||0)*scale})
 }
 for(const [u,v,item]of b.parts)drawBox(page,used,item,x+u*scale,y+v*scale,scale)
}
function pdfCommand(b){
 if(b.photo!=null)return `q ${num(b.w)} 0 0 -${num(b.h)} ${pct(b.x,b.y)} cm /Im${b.photo} Do Q`;
 if(b.line)return `q ${num(b.w)} w ${pct(b.x,b.y)} m ${pct(b.x2,b.y2)} l S Q`;
 return `BT /F${b.f} ${num(b.z)} Tf 1 0 0 -${num(b.stretch)} ${pct(b.x,b.y)} Tm <${b.codes}> Tj ET`
}
function sheetInfo(root){
 const title=root.querySelector('h2').textContent.trim();
 const sub=root.querySelector('.p9-sub,.course-kicker')?.textContent.trim()||'';
 const st=root.matches('.p9-work')?workState09():null;
 const teacher=!!root.querySelector('.p9-sol,.teacher-proof');
 const grade=st?.g||sub.match(/(\d+)\s*класс/)?.[1];
 const id=st?.root?st.n+1:sub.match(/(?:Занятие|Листок|Неделя)\s*(?:№\s*)?([\d.]+)/i)?.[1];
 const plain=st&&!teacher&&(st.plain||st.part==='home');
 const area=st&&!st.mix&&!plain?sectionsByTopic.get(topics[st.i]):null;
 const center=area||(!grade?'Олимпиада':'Олимпиадная математика');
 const rightText=[grade&&grade+' класс',id&&'Листок '+id].filter(Boolean).join('   /   ');
 return {title,teacher,st,center:teacher?center+'  ·  Решения':center,rightText}
}
function header(meta,label,star,continuation=false){
 const cells=[];
 const put=(v,x,y)=>cells.push({v,x,y});
 const mid=(v,y)=>put(v,(paper-v.w)/2,y);
 const brand=row(Array.from('ОЛИМПМАТ',s=>text(s,10.3,true)),1.16);
 const edge=fit(text(meta.rightText,11.4),151);
 const size=Math.max(brand.w,edge.w)+11;
 put(brand,left,38);mid(fit(text(meta.center,12,false,true),measure-2*size),38);
 put(edge,right-edge.w,38);put(rule(0,0,measure,0,.65),left,47);
 let title=meta.title;
 if(!meta.teacher&&meta.st?.plain)title=label;
 if(continuation){
  const sub=fit(text((title===label?label:title+'   ·   '+label)+'   ·   продолжение',13.5,true),measure);
  mid(sub,70);return {cells,top:89}
 }
 let y=85;
 let z=23.5;
 while(z>19&&text(title,z,true).w>measure)z-=.75;
 const rows=paragraph(title,z,measure,{bold:true,align:'center'});
 for(const line of rows){mid(line.v,y);y+=z*1.18}
 y+=36-z*1.18;
 if(title!==label){
  const name=fit(text(label,16.5,true),measure-85);
  const k=(measure-name.w)/2-15;
  put(rule(0,0,k,0,.45),left,y-4.6);mid(name,y);put(rule(0,0,k,0,.45),right-k,y-4.6)
 }else y-=30;
 if(star){y+=21;mid(text('★  по желанию',11.5,false,true),y)}
 return {cells,top:y+(label==='Домашняя работа'&&!meta.teacher?34:19)}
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
 const uri=canvas.toDataURL('image/jpeg',.95),jpeg=bytes(uri.split(',')[1]);
 const id=photos.push({jpeg,uri,w:canvas.width,h:canvas.height})-1;
 canvas.width=canvas.height=0;
 return {v:{...box(w,h),photo:id},h:h+8,x:(paper-w)/2}
}
// The question, its preceding idea and the start of its proof form one unit.
// Prefer a new task or a paragraph boundary when a long proof needs more room.
function paginate(items,firstTop,restTop){
 const best=Array(items.length+1).fill(Infinity),next=[];
 best[items.length]=0;
 for(let i=items.length-1;i>=0;i--){
  const room=limit-(i?restTop:firstTop);
  let h=0;
  for(let j=i;j<items.length;j++){
   const l=items[j];h+=l.h+(i===j?0:l.gap||0);
   if(h>room+.01)break;
   const tail=items[j+1],last=!tail;
   const inside=last||tail.start?0:tail.solution&&!tail.source&&l.solution?
      (tail.newPara?2:4)+(tail.last||l.newPara?9:0):75;
   const cost=10+inside+3*((room-h)/room)**2+(last&&i&&h<room*.19?4:0)+best[j+1];
   if(cost<best[i]){best[i]=cost;next[i]=j+1}
  }
 }
 const pages=[];
 for(let i=0;i<items.length;i=next[i]){
  if(!(next[i]>i))throw Error('Element exceeds PDF page');
  pages.push(items.slice(i,next[i]))
 }
 return pages
}
function compose(root,output=file){
 const meta=sheetInfo(root),pages=[],used=fonts.map(()=>new Map()),photos=[],images=[];
 const blocks=Array.from(root.querySelectorAll('.p9-block,.problem-group'));
 const sections=[];
 for(const block of blocks){
  const label=block.querySelector('h3')?.firstChild?.textContent.trim()||'Задачи';
  const star=!!block.querySelector('.p9-no sup');
  const tasks=Array.from(block.querySelectorAll('article.p9-problem,article.statement-row'));
  if(!tasks.length)continue;
  const home=label==='Домашняя работа';
  const head=header(meta,label,star),continued=header(meta,label,star,true);
  const items=[];
  const z=meta.teacher?14.15:home||meta.st?.mix?15.8:14.1;
  const between=meta.teacher?18:home?33:meta.st?.mix?24:10;
  const pad=24;
  for(const task of tasks){
   const body=task.querySelector(':scope > div:last-child'),idea=task.querySelector('.l12-idea,.p10-idea');
   const serial=task.querySelector('.p9-no,.serial')?.textContent.trim()||String(1+tasks.indexOf(task))+'.';
   const at=items.length;
   function append(node,size,indent,gap,style={}){
    const lines=paragraph(node,size,measure-indent,style);
    lines.forEach((l,i)=>{
     const width=measure-indent;
     const x=left+indent+(l.align==='center'?(width-l.v.w)/2:l.align==='right'?width-l.v.w:0);
     items.push({...l,x,gap:i?0:gap,newPara:!i,last:i===lines.length-1,solution:style.solution})
    })
   }
   if(idea){
    const a=idea.querySelector('strong'),b=idea.querySelector('div');
    if(a)append(a,15.1,0,0,{bold:true,align:'left'});
    append(b||idea,13.75,0,2,{display:true,leading:1.30})
   }
   const first=items.length;
   function readBody(container,solution=false){
    for(const e of container.children){
     if(e.matches('p,small')&&e.textContent.trim()){
      const tiny=e.matches('small');
      if(tiny)append(e,11.75,pad,4,{italic:true,align:'right',solution});
      else append(e,solution?12.75:z,pad,solution?4.5:7,{display:true,solution,leading:solution?1.34:home?1.40:1.33})
     }else if(e.matches('img,svg,figure,.drawing,.original[open]')){
      for(const pic of e.matches('img,svg')?[e]:e.querySelectorAll('img,svg')){
       const target={source:pic,gap:7,solution};
       images.push(target);items.push(target)
      }
     }else if(solution&&e.matches('div:not(.p9-meta)'))readBody(e,true)
    }
   }
   readBody(body);
   if(items.length===first)throw Error('Missing statement');
   items[first].prefix=fit(text(serial,z+.45,true),pad-3);
   items[at].start=true;items[at].gap=idea?16:between;
   const proof=body.querySelector('.p9-sol,.teacher-proof');
   if(proof){
    if(proof.matches('.teacher-proof'))append('Решение',13,pad,6,{bold:true,solution:true});
    readBody(proof,true)
   }else if(meta.st?.root&&!meta.st.mix&&!meta.st.plain){
    const refs=indexTasks.get(task.dataset.id)?.refs||[];
    const ref=refs.find(([name,year])=>name&&year&&/(?:19|20)\d{2}/.test(year));
    if(ref)append(ref[0]+', '+ref[1],11.8,pad,5,{italic:true,align:'right'})
   }
  }
  sections.push({head,continued,items})
 }
 if(!sections.length)throw Error('Empty worksheet');
 function render(){
  for(const {head,continued,items} of sections){
   // Reduce only excess paragraph spacing for a near miss. Never shrink the type.
   const gapSum=items.slice(1).reduce((s,l)=>s+(l.gap||0),0);
   const overflow=head.top+gapSum+items.reduce((s,l)=>s+l.h,0)-limit;
   if(overflow>0&&overflow<gapSum*.24){
    for(const item of items)item.gap*=1-(overflow+.1)/gapSum
   }
   const list=paginate(items,head.top,continued.top);
   list.forEach((group,j)=>{
    const page=[];pages.push(page);
    const draw=(v,x,y)=>drawBox(page,used,v,x,y);
    const {cells,top}=j?continued:head;
    for(const {v,x,y} of cells)draw(v,x,y);
    let y=top;
    for(const [n,l] of group.entries()){
     if(n)y+=l.gap||0;
     const at=y+(l.baseline??l.v.a);
     if(l.prefix)draw(l.prefix,left,at);
     draw(l.v,l.x,at);y+=l.h
    }
    const footer=text('—  '+pages.length+'  —',10.5);
    draw(footer,(paper-footer.w)/2,height-25)
   })
  }
  return output(pages,photos,used)
 }
 if(!images.length)return render();
 return (async()=>{
  for(const line of images)Object.assign(line,await imageFor(line.source,photos));
  return render()
 })()
}
// Print native vector pages, including on phones without a PDF viewer.
// Load only the faces used by this sheet, directly from the PDF font data.
const printFonts=new Map();
function loadFace(i){
 if(!printFonts.has(i)){
  const load=async()=>{
   const stream=new Blob([bytes(fonts[i].font)]).stream().pipeThrough(new DecompressionStream('deflate'));
   const face=new FontFace('OlympMatPrint'+i,await new Response(stream).arrayBuffer());
   document.fonts.add(await face.load())
  };
  printFonts.set(i,load().catch(e=>{printFonts.delete(i);throw e}))
 }
 return printFonts.get(i)
}
function svgNode(name,attrs){
 const node=document.createElementNS('http://www.w3.org/2000/svg',name);
 for(const [k,v] of Object.entries(attrs))node.setAttribute(k,typeof v==='number'?num(v):v);
 return node
}
const printStyle=`
 #om-print{display:none}
 @media print {
  @page{size:A4 portrait;margin:0}
  html,body{padding:0!important;margin:0!important;width:100%!important;max-width:none!important;height:auto!important;min-height:0!important}
  html body > :not(#om-print),html body > #main.wrap{display:none!important}
  #om-print{display:block;line-height:0;color:#000;background:#fff;print-color-adjust:exact;-webkit-print-color-adjust:exact}
  #om-print svg{display:block;width:100%;height:296.8mm;margin:0;stroke:none;fill:#000;break-inside:avoid;page-break-inside:avoid}
  #om-print svg+svg{page-break-before:always;break-before:page}
  #om-print text{white-space:pre;font-kerning:none;font-variant-ligatures:none;text-rendering:geometricPrecision}
 }
`;
let printJob;
function clearPrint(){
 printJob?.remove();printJob=null
}
window.addEventListener('hashchange',clearPrint);
window.addEventListener('afterprint',clearPrint);
async function printSheet(button,root){
 if(button.disabled)return;
 clearPrint();
 const hash=location.hash;
 const job=printJob=document.createElement('div');
 job.id='om-print';job.setAttribute('aria-hidden','true');
 const current=()=>printJob===job&&root.isConnected&&location.hash===hash;
 button.disabled=true;button.setAttribute('aria-busy','true');
 try{
  const {pages,photos,used}=await compose(root,(pages,photos,used)=>({pages,photos,used}));
  if(!current())return;
  await Promise.all(used.map((glyphs,i)=>glyphs.size?loadFace(i):null));
  if(!current())return;
  const style=document.createElement('style');style.textContent=printStyle;job.append(style);
  const ready=[];
  for(const page of pages){
   const svg=svgNode('svg',{viewBox:`0 0 ${paper} ${height}`});
   for(const b of page){
    if(b.photo!=null){
     const img=svgNode('image',{x:b.x,y:b.y-b.h,width:b.w,height:b.h,preserveAspectRatio:'none'});
     ready.push(new Promise((resolve,reject)=>{
      img.onload=resolve;img.onerror=reject;
      img.setAttribute('href',photos[b.photo].uri)
     }));
     svg.append(img)
    }else if(b.line){
     svg.append(svgNode('line',{x1:b.x,y1:b.y,x2:b.x2,y2:b.y2,stroke:'#000','stroke-width':b.w}))
    }else{
     const text=svgNode('text',{'font-family':'OlympMatPrint'+b.f,'font-size':b.z,
      transform:`translate(${pct(b.x,b.y)}) scale(1 ${num(b.stretch)})`});
     text.textContent=b.s;svg.append(text)
    }
   }
   job.append(svg)
  }
  document.body.append(job);
  await Promise.all(ready);
  if(current())window.print()
 }catch(e){
  if(current()){
   clearPrint();console.error(e);
   notice('Не удалось подготовить печать. Скачайте PDF и распечатайте его.')
  }
 }finally{
  button.disabled=false;button.removeAttribute('aria-busy');
  if(printJob===job&&!current())clearPrint()
 }
}
let activeURL;
function release(){
 if(!activeURL)return;
 const old=activeURL;activeURL=null;setTimeout(()=>URL.revokeObjectURL(old),60000)
}
addEventListener('hashchange',release);
document.addEventListener('click',async event=>{
 const button=event.target.closest('[data-pdf14],[data-act09="print"],[data-print]');
 if(!button||button.disabled)return;
 const root=button.closest('.p9-work,.sheet-page'),hash=location.hash;
 if(!root)return;
 if(!button.hasAttribute('data-pdf14'))return printSheet(button,root);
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
  if(root.isConnected){console.error(e);tools.textContent='Не удалось собрать PDF. Обновите листок и попробуйте ещё раз.'}
 }finally{button.disabled=false}
});
})();
