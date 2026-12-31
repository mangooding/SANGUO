"use strict";
// The first six plates occupy the three larger front rows of the group painting.
const principals=96;
const match=(p,q)=>[p.name,p.alias,p.role,p.group,p.bio].some(s=>s?.includes(q));
const track=$('track'),sound=$('sound');
let muted=false;
function music(on){if(on){track.volume=.58;track.play().catch(()=>say("点右上角声波开启配乐"))}else track.pause()}
function audioLabel(){sound.classList.toggle('on',!track.paused);sound.setAttribute('aria-label',sound.title=track.paused?'播放配乐':'暂停配乐')}
track.onplay=track.onpause=audioLabel;sound.onclick=()=>{muted=!track.paused;music(!muted)};
$('enter').onclick=()=>{if(!muted)music(true)};
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
if(!document.fullscreenEnabled)$('full').hidden=true;
let page='home',group='全部',visible=cast.map((_,i)=>i),chapter=0;
let scope='all';
function openPerson(i,ev){
 if(!cast[i]||current===i)return;
 pos=ev?.clientX?[ev.clientX-innerWidth/2,ev.clientY-innerHeight/2]:[0,0];
 const url='#'+pagePath()+'/'+encodeURIComponent(cast[i].name);
 if(dialog.open)visitPerson(i,url);else location.hash=url;
}
const pagePath=()=>page==='album'?page+'/'+Album.number():page==='book'&&chapter?'book/'+chapter:page;
function exitCards(destination){
 if(current<0)return;
 const finish=()=>{history.replaceState(null,'','#'+destination);route()};
 const depth=cardFrame(current).depth;
 if(depth){
   window.addEventListener('popstate',finish,{once:true});
   history.go(-depth);
 }else finish();
}
function closeCard(){exitCards(pagePath())}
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
 if(page==='scroll'){
   Roll.show();
   if(part==='locate'){
     let i;try{i=byName.get(decodeURIComponent(character||''))}catch{}
     if(i!==undefined)Roll.locate(i);
   }
 }
 if(page==='lake'&&changed)Lake.enter();
 if(target===undefined){
   hidePerson();document.title=page==='album'?$('episode').textContent+' · 三国演义':'三国演义 · 江山如画';
   if(page==='lake')Lake.resume();
 }else{
   if(page==='lake')Lake.freeze();
   showPerson(target);
 }
}
cardActions={open:openPerson,close:closeCard,step:change,
 chapter:()=>page==='book'?chapter:0,extra:i=>Album.link(i),
 locate:i=>exitCards('scroll/locate/'+encodeURIComponent(cast[i].name)),
 link:()=>location.protocol==='file:'?'https://mangooding.github.io/SANGUO/'+location.hash:location.href
};
document.addEventListener('keydown',e=>{if(!dialog.open&&page==='lake'&&e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();$('toggle').click()}});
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
