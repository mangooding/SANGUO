"use strict";
const $=id=>document.getElementById(id),cast=window.CAST,byName=new Map(cast.map((p,i)=>[p.name,i]));
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const art=i=>window.offlineArt?.[cast[i].portrait]||'art/people/'+cast[i].portrait+'.webp?v=3';
const thumb=i=>'<span class="thumb"><img alt="" src="'+art(i)+'"></span>';
const links=cast.map(p=>new Map(p.links.map(([n,t])=>[byName.get(n),t])));
cast.forEach((p,i)=>{p.links.forEach(([n,t])=>{const j=byName.get(n);if(j!=null&&!links[j].has(i))links[j].set(i,'← '+t)})});
const related=links.map((m,i)=>Array.from(m).filter(([j])=>j!=null&&i!==j));
const shortName=p=>p.name.split('（')[0];
// Keep spelling variants searchable without repeating the same name on the card.
const aliasesOf=p=>(p.alias||'').split(' ').filter(a=>a&&a.replace(/[鍾锺]/g,'钟').replace('縉','缙').replace('紳','绅').replace('進','进').replace('會','会')!==shortName(p));
const saveBlob=(data,name)=>{const a=el('a');a.href=URL.createObjectURL(data);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
let tm;function say(message){const e=$('toast');($('card').open?$('card'):document.body).append(e);e.textContent=message;e.className='show';clearTimeout(tm);tm=setTimeout(()=>e.className='',2300)}
const chapters=window.CHAPTERS;
const readURL=(n,name)=>'reader.html?chapter='+n+(name?'&name='+encodeURIComponent(name):'');
// The catalogue and the original text use the same card. Navigation stays with the host page.
document.body.insertAdjacentHTML('beforeend',`<dialog id="card" aria-labelledby="name bioTitle"><div class="leaf">
<div class="portrait"><img id="face" alt=""><div id="rank"></div><span id="name"></span><span id="alias"></span></div>
<div class="info">
<div class="cardnav"><button id="goBack">‹ 返回</button><button id="prev" aria-label="上一位">‹</button><button id="next" aria-label="下一位">›</button><button id="close" aria-label="关闭">×</button></div>
<article class="bio" aria-labelledby="bioTitle">
 <div class="biohead"><h3 id="bioTitle">人物小传</h3><span id="role"></span></div>
 <div id="otherNames"></div>
 <div id="story" aria-live="polite"></div>
<div id="source" aria-label="出场回目、原文及画页"></div>
</article>
<div class="relhead"><h3>人物关系</h3><span id="degree"></span><div id="pager"></div></div>
<div id="graph"></div>
<div class="cardops"><button id="inScroll">合影中定位</button><button id="share">复制链接</button><button id="download">存为画像</button></div>
</div></div></dialog>
<div role="status" id="toast"></div>`);
const dialog=$('card'),leaf=dialog.querySelector('.leaf');
const info=dialog.querySelector('.info');
let current=-1,pos=[0,0],sheet=0,cardActions;
// Each visit gets its own history entry, including a repeat visit to the same person.
function cardFrame(i){
 const frame=history.state?.card;
 return frame?.id===i?frame:{id:i,depth:0,previous:-1};
}
function visitPerson(target,url){
 let depth=0;
 if(current>=0){
   const frame=cardFrame(current);
   depth=frame.depth;
   const focus=[...dialog.querySelectorAll('#story a,#graph button')].indexOf(document.activeElement);
   const closed=[...$('source').querySelectorAll('details')].map(d=>!d.open);
   history.replaceState({card:{...frame,sheet,focus,closed,top:info.scrollTop,outer:leaf.scrollTop}},'');
 }
 history.pushState({card:{id:target,depth:depth+1,previous:current}},'',url);
 showPerson(target);
}
function showPerson(target){
 const frame=cardFrame(target);
 current=target;sheet=frame.sheet||0;renderCard(frame);
}
function hidePerson(){current=-1;dialog.close()}
function renderBiography(i){
 const p=cast[i];
 $('role').textContent=p.role;
 $('story').replaceChildren(...p.bio.split('\n').map((text,k)=>{
   const line=el('p');
   let cursor=0;
   for(const [start,length,j]of p.bioLinks[k]){
     const other=cast[j],a=el('a','bio-name',text.slice(start,start+length));
     a.dataset.person=other.name;
     a.href='index.html#book/'+encodeURIComponent(other.name);
     a.title=other.name+' · '+other.role;
     a.setAttribute('aria-haspopup','dialog');
     a.setAttribute('aria-label','查看'+other.name+'的人物卡');
     a.onclick=e=>{
       if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
       e.preventDefault();
       if(!e.detail||window.getSelection().isCollapsed)cardActions.open(j,e);
     };
     line.append(text.slice(cursor,start),a);
     cursor=start+length;
   }
   line.append(text.slice(cursor));
   return line;
 }));
 const source=$('source');
 source.replaceChildren();
 for(const [kind,label,nums] of [['appeared','出场回目',p.appearances],['mentioned','仅被提及',p.mentions]]){
   if(!nums.length)continue;
   const section=el('details','record '+kind),head=el('summary'),body=el('div','parts');
   section.open=true;
   head.append(el('span','sourceLabel',label),el('small','',nums.length+' 回'));
   for(const ch of nums){
     const a=el('a','chapter'),num='第'+ch+'回',title=chapters[ch-1].title;
     a.href=readURL(ch,p.name);a.target='_blank';a.rel='noopener';
     a.setAttribute('aria-label',num+' '+title+'，阅读'+p.name+'相关原文');
     if(cardActions.chapter()===ch)a.setAttribute('aria-current','true');
     const caption=el('span','part-title');
     for(const half of title.split(/\s+/))caption.append(el('span','',half));
     a.append(el('span','part-number',num),caption,el('span','open-text','↗'));
     body.append(a);
   }
   section.append(head,body);source.append(section);
 }
 cardActions.extra?.(i);
}
function renderCard(frame){
 const p=cast[current];
 document.title=p.name+' · 三国演义';
 const previous=cast[frame.previous];
 $('goBack').textContent=previous?'‹ '+previous.name:'‹ 返回';
 $('goBack').title=previous?'返回'+previous.name+'的人物卡':'关闭人物卡';
 $('name').textContent=shortName(p);
 if(shortName(p)!==p.name)$('name').append(el('span','which',p.name.slice(shortName(p).length)));
 $('name').dataset.size=p.name.length>=5?'long':p.name.length===4?'medium':'short';
 const aliases=aliasesOf(p);
 $('alias').textContent=aliases.slice(0,2).join(' · ')||p.role;
 const moreNames=aliases.slice(2).join(' · ');
 $('otherNames').textContent=moreNames?'别称　'+moreNames:'';
 $('alias').title=p.alias||'';
 $('rank').textContent=p.group;
 $('face').src=art(current);$('face').alt=p.name;
 renderBiography(current);graph();if(!dialog.open)dialog.showModal();
 $('source').querySelectorAll('details').forEach((d,k)=>d.open=!frame.closed?.[k]);
 info.scrollTop=frame.top||0;leaf.scrollTop=frame.outer||0;
 const focus=dialog.querySelectorAll('#story a,#graph button')[frame.focus];
 (focus||$('goBack')).focus({preventScroll:true});
 leaf.classList.remove('flip');leaf.style.setProperty('--x',pos[0]*.55+'px');leaf.style.setProperty('--y',pos[1]*.55+'px');
 void leaf.offsetWidth;leaf.classList.add('flip');pos=[0,0];
}
function graph(){
 const arr=related[current],limit=6,N=Math.ceil(arr.length/limit);
 $('degree').textContent=arr.length+' 人'+(arr.slice(sheet*limit,sheet*limit+limit).some(x=>x[1].startsWith('←'))?' · ← 反向':'');$('pager').textContent='';
 if(N>1){const move=(label,d)=>{const b=el('button','',label);b.onclick=()=>{sheet=(sheet+d+N)%N;graph()};return b};
 $('pager').append(move('‹',-1),(sheet+1)+' / '+N,move('›',1))}
 const g=$('graph'),slice=arr.slice(sheet*limit,sheet*limit+limit);
 let lines='',html='';
 slice.forEach(([i,r],k)=>{
  const n=slice.length,x=k%2?80:20,rows=k%2?Math.floor(n/2):Math.ceil(n/2),y=50+(Math.floor(k/2)-(rows-1)/2)*33;
  lines+='<line x1="50%" y1="50%" x2="'+x+'%" y2="'+y+'%"/>';
  html+='<button data-i="'+i+'" style="left:'+x+'%;top:'+y+'%;animation-delay:'+k*38+'ms">'+thumb(i)+'<span><b>'+escapeText(cast[i].name)+'</b><small>'+escapeText(r)+'</small></span></button>';
 });
 g.innerHTML='<svg aria-hidden="true">'+lines+'</svg>'+html+'<span class="center">'+escapeText(shortName(cast[current]))+'</span>';
 g.querySelectorAll('button').forEach(b=>b.onclick=e=>cardActions.open(+b.dataset.i,e));
 $('degree').title='← 表示从相邻人物指向本人的关联';
}
$('goBack').onclick=()=>cardFrame(current).previous>=0?history.back():cardActions.close();
$('close').onclick=()=>cardActions.close();$('prev').onclick=()=>cardActions.step(-1);$('next').onclick=()=>cardActions.step(1);
dialog.oncancel=e=>{e.preventDefault();cardActions.close()};dialog.onclick=e=>{if(e.target===dialog)cardActions.close()};
$('inScroll').onclick=()=>cardActions.locate(current);
$('share').onclick=async()=>{
 const url=cardActions.link();
 try{await navigator.clipboard.writeText(url);say('人物链接已复制')}catch{prompt('人物链接',url)}
}
$('download').onclick=async()=>{
 const p=cast[current],a=$('face');await a.decode();
 try{
 const c=el('canvas');c.width=900;c.height=1200;const ctx=c.getContext('2d');ctx.fillStyle='#f4d79d';ctx.fillRect(0,0,900,1200);
 const scale=Math.min(832/a.naturalWidth,916/a.naturalHeight);
 const width=a.naturalWidth*scale,height=a.naturalHeight*scale;
 ctx.drawImage(a,(900-width)/2,950-height,width,height);
 ctx.fillStyle='#1c2120';ctx.fillRect(0,950,900,250);ctx.textAlign='center';ctx.fillStyle='#ffe8b5';ctx.font='102px Brush,serif';ctx.fillText(p.name,450,1070,825);
 ctx.font='34px serif';ctx.fillText([p.group,p.alias?.split(' ')[0],p.role].filter(Boolean).join('　·　'),450,1140,834);
 ctx.strokeStyle='#cba45d';ctx.lineWidth=3;ctx.strokeRect(20,20,860,1160);c.toBlob(b=>saveBlob(b,p.name+'-三国.png'))
 }catch{say('可在线上版保存画像')}
};
let swipe;dialog.querySelector('.portrait').ontouchstart=e=>swipe=e.touches[0].clientX;
dialog.querySelector('.portrait').ontouchend=e=>{const d=e.changedTouches[0].clientX-swipe;if(Math.abs(d)>58)cardActions.step(d>0?-1:1)};
document.addEventListener('keydown',e=>{
 if(!dialog.open)return;
 if(e.key==='ArrowRight')cardActions.step(1);
 if(e.key==='ArrowLeft')cardActions.step(-1);
});
