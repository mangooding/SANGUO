"use strict";
const $=id=>document.getElementById(id),cast=window.CAST,byName=new Map(cast.map((p,i)=>[p.name,i]));
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const art=i=>window.offlineArt?.[cast[i].portrait]||'art/people/'+cast[i].portrait+'.webp?v=3';
// The first six plates occupy the three larger front rows of the group painting.
const principals=96;
const thumb=i=>'<span class="thumb"><img alt="" src="'+art(i)+'"></span>';
const links=cast.map(p=>new Map(p.links.map(([n,t])=>[byName.get(n),t])));
cast.forEach((p,i)=>{p.links.forEach(([n,t])=>{const j=byName.get(n);if(j!=null&&!links[j].has(i))links[j].set(i,'← '+t)})});
const related=links.map((m,i)=>Array.from(m).filter(([j])=>j!=null&&i!==j));
const match=(p,q)=>[p.name,p.alias,p.role,p.group,p.bio].some(s=>s?.includes(q));
const shortName=p=>p.name.split('（')[0];
// Keep spelling variants searchable without repeating the same name on the card.
const aliasesOf=p=>(p.alias||'').split(' ').filter(a=>a&&a.replace(/[鍾锺]/g,'钟').replace('縉','缙').replace('紳','绅').replace('進','进').replace('會','会')!==shortName(p));
const saveBlob=(data,name)=>{const a=el('a');a.href=URL.createObjectURL(data);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
let tm;function say(message){const e=$('toast');($('card').open?$('card'):document.body).append(e);e.textContent=message;e.className='show';clearTimeout(tm);tm=setTimeout(()=>e.className='',2300)}
const track=$('track'),sound=$('sound'),dialog=$('card'),leaf=dialog.querySelector('.leaf');
let muted=false;
function music(on){if(on){track.volume=.58;track.play().catch(()=>say("点右上角声波开启配乐"))}else track.pause()}
function audioLabel(){sound.classList.toggle('on',!track.paused);sound.setAttribute('aria-label',sound.title=track.paused?'播放配乐':'暂停配乐')}
track.onplay=track.onpause=audioLabel;sound.onclick=()=>{muted=!track.paused;music(!muted)};
$('enter').onclick=()=>{if(!muted)music(true)};
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
if(!document.fullscreenEnabled)$('full').hidden=true;
let page='home',current=-1,stack=[],pos=[0,0],sheet=0,group='全部',visible=cast.map((_,i)=>i),chapter=0;
const chapters=window.CHAPTERS;
const readURL=(n,name)=>'reader.html?chapter='+n+(name?'&name='+encodeURIComponent(name):'');
let scope='all';
function openPerson(i,ev){
 if(!cast[i]||current===i)return;
 pos=ev?.clientX?[ev.clientX-innerWidth/2,ev.clientY-innerHeight/2]:[0,0];
 location.hash=pagePath()+'/'+encodeURIComponent(cast[i].name);
}
const pagePath=()=>page==='album'?page+'/'+Album.number():page==='book'&&chapter?'book/'+chapter:page;
function closeCard(){
 if(current>=0){history.replaceState(null,'','#'+pagePath());route()}
}
function change(n){
 const a=page==='book'&&visible.includes(current)&&visible.length>1?visible:cast.map((_,i)=>i);
 openPerson(a[(a.indexOf(current)+n+a.length)%a.length]);
}
function route(){
 const [url,part,character]=location.hash.slice(1).split('/'),next=['album','lake','scroll','book'].includes(url)?url:'home';
 if(next==='album')Album.show(part);
 else { $('chapters').close();$('zoomPic').close() }
 const ch=next==='book'&&/^\d+$/.test(part)&&chapters[Number(part)-1]?Number(part):0;
 const name=next==='album'||ch?character:part;
 let target;try{target=byName.get(decodeURIComponent(name||''))}catch{}
 const changed=next!==page;
 if(changed&&page==='lake')Lake.leave();
 page=next;document.body.dataset.page=page;
 document.querySelectorAll('main section').forEach(s=>s.hidden=s.id!==page);
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+page));
 if(page==='book'&&(chapter!==ch||!$('list').childElementCount)){
   if(chapter!==ch){group='全部';scope='all';$('query').value=''}
   chapter=ch;renderBook();
 }
 if(page==='scroll')Roll.show();
 if(page==='lake'&&changed)Lake.enter();
 if(target===undefined){
   current=-1;stack=[];dialog.close();document.title=page==='album'?$('episode').textContent+' · 三国演义':'三国演义 · 江山如画';
   if(page==='lake')Lake.resume();
 }else{
   if(page==='lake')Lake.freeze();
   if(stack.at(-1)===target)stack.pop();else if(current>=0&&current!==target)stack.push(current);
   current=target;sheet=0;renderCard();
 }
}
function renderBiography(i){
 const p=cast[i];
 $('role').textContent=p.role;
 $('story').replaceChildren(...p.bio.split('\n').map(t=>el('p','',t)));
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
     if(chapter===ch&&page==='book')a.setAttribute('aria-current','true');
     const caption=el('span','part-title');
     for(const half of title.split(/\s+/))caption.append(el('span','',half));
     a.append(el('span','part-number',num),caption,el('span','open-text','↗'));
     body.append(a);
   }
   section.append(head,body);source.append(section);
 }
 Album.link(i);
}
function renderCard(){
 const p=cast[current];
 document.title=p.name+' · 三国演义';
 $('goBack').textContent=stack.length?'‹ '+cast[stack.at(-1)].name:'‹ 返回';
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
 dialog.querySelector('.info').scrollTop=0;
 leaf.scrollTop=0;leaf.classList.remove('flip');leaf.style.setProperty('--x',pos[0]*.55+'px');leaf.style.setProperty('--y',pos[1]*.55+'px');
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
 g.querySelectorAll('button').forEach(b=>b.onclick=e=>openPerson(+b.dataset.i,e));
 $('degree').title='← 表示从相邻人物指向本人的关联';
}
$('goBack').onclick=()=>stack.length?openPerson(stack.at(-1)):closeCard();
$('close').onclick=closeCard;$('prev').onclick=()=>change(-1);$('next').onclick=()=>change(1);
dialog.oncancel=e=>{e.preventDefault();closeCard()};dialog.onclick=e=>{if(e.target===dialog)closeCard()};
$('inScroll').onclick=()=>{const i=current;history.replaceState(null,'','#scroll');route();Roll.locate(i)};
$('share').onclick=async()=>{try{await navigator.clipboard.writeText(location.protocol==='file:'?'https://mangooding.github.io/SANGUO/'+location.hash:location.href);say('人物链接已复制')}catch{prompt('人物链接',location.href)}};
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
dialog.querySelector('.portrait').ontouchend=e=>{const d=e.changedTouches[0].clientX-swipe;if(Math.abs(d)>58)change(d>0?-1:1)};
document.addEventListener('keydown',e=>{if(dialog.open){if(e.key==='ArrowRight')change(1);if(e.key==='ArrowLeft')change(-1)}else if(page==='lake'&&e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();$('toggle').click()}});
$('total').textContent=cast.length;
for(const [name,x,y] of [['曹操',44.6,43],['刘备',56.5,14],['诸葛亮',61.8,47],['孙权',73,15],['关羽',84.3,34]]){
 const i=byName.get(name);
 const b=el('button');b.innerHTML=thumb(i)+cast[i].name;b.onclick=e=>openPerson(i,e);$('lineup').append(b);
 const pin=el('button');pin.setAttribute('aria-label','查看'+name);pin.style.cssText='left:'+x+'%;top:'+y+'%';pin.append(el('span','',cast[i].name));pin.onclick=b.onclick;$('pins').append(pin)
}
chapters.forEach(({title},i)=>$('byChapter').add(new Option('第'+(i+1)+'回　'+title,i+1)));
const chooseChapter=n=>{location.hash=n?'book/'+n:'book'};
$('byChapter').onchange=e=>chooseChapter(+e.target.value);
$('prevChapter').onclick=()=>chooseChapter(chapter-1);
$('nextChapter').onclick=()=>chooseChapter(chapter+1);
$('clearChapter').onclick=()=>chooseChapter(0);
const groups=[...new Set(['全部','本次补录','主要人物','蜀汉','曹魏','东吴','群雄','汉室','西晋','南中',...cast.map(p=>p.group)])];
groups.forEach(v=>{const b=el('button','',v);b.onclick=()=>{group=v;renderBook()};$('filters').append(b)});
function renderBook(){
 $('book').scrollTop=0;
 $('byChapter').value=String(chapter);
 $('prevChapter').disabled=chapter<2;$('nextChapter').disabled=chapter>=chapters.length;
 $('clearChapter').hidden=$('chapterText').hidden=$('chapterHint').hidden=!chapter;
 if(chapter){
   $('chapterText').href=readURL(chapter);
   const {people,mentions}=chapters[chapter-1];
   $('chapterHint').replaceChildren();
   for(const [key,label,num] of [['all','本回全部',people.length],['appeared','出场',people.length-mentions.length],['mentioned','仅提及',mentions.length]]){
     const b=el('button','',label+' '+num);
     b.setAttribute('aria-pressed',String(scope===key));b.disabled=!num;
     b.onclick=()=>{scope=key;renderBook()};
     $('chapterHint').append(b);
   }
 }
 for(const b of $('filters').children)b.classList.toggle('chosen',b.textContent===group);
 const indexed=chapter?chapters[chapter-1].people.map(n=>byName.get(n)):null;
 const q=$('query').value.trim().replace(/^字(?=.)/,"");visible=[];const out=document.createDocumentFragment();
 const score=p=>p.name===q?0:p.alias?.split(' ').includes(q)?1:p.name.includes(q)?2:p.alias?.includes(q)?3:4;
 for(const i of indexed||cast.keys()){
   const p=cast[i];
   if(chapter&&scope!=='all'&&p.mentions.includes(chapter)!==(scope==='mentioned'))continue;
   if((group==='全部'||p.group===group||group==='主要人物'&&i<principals||group==='本次补录'&&i>=603)&&match(p,q))visible.push(i);
 }
 if(q)visible.sort((a,b)=>score(cast[a])-score(cast[b]));
 visible.forEach(i=>{
 const p=cast[i],b=el('button','entry'),img=el('img');img.alt='';img.decoding="async";img.loading='lazy';img.src=art(i);
 if(chapter&&p.mentions.includes(chapter))b.append(el('em','reference','提及'));
 const s=el('span',p.name.length>5?'longName':'',p.name);s.append(el('small','',aliasesOf(p)[0]||p.role));b.append(img,s);
 b.onclick=e=>openPerson(i,e);out.append(b);
 });
 $('count').textContent=visible.length+' / '+(indexed||cast).length+' 人';
 if(!visible.length)out.append('未找到人物，请换个称谓或选择全部。');
 $('list').replaceChildren(out)
}
$('query').oninput=renderBook;
window.addEventListener('hashchange',route);
window.addEventListener('DOMContentLoaded',route);
