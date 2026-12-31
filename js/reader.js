'use strict';
(()=>{
 const query=new URLSearchParams(location.search);
 const requested=Number(query.get('chapter'));
 const number=Number.isInteger(requested)&&requested>=1&&requested<=120?requested:1;
 const id=String(number).padStart(3,'0'),name=query.get('name');
 const index='index.html#book/'+number;
 const caption='第'+number+'回';
 const chapterURL=n=>'reader.html?chapter='+n;
 $('number').textContent=$('top').textContent=caption;
 $('top').onclick=()=>window.scrollTo(0,0);
 $('back').textContent='‹ 人物志';
 $('all').href=index;
 $('reference').href='https://zh.wikisource.org/zh-hans/三國演義/第'+id+'回';
 if(number>1)$('earlier').href=chapterURL(number-1);
 if(number<120){
   $('later').href=$('continue').href=chapterURL(number+1);
   $('continue').textContent='下一回 · 第'+(number+1)+'回 ›';
 }else{
   $('continue').href='index.html#book';
   $('continue').textContent='回人物志 ›';
 }
 const order=chapters[number-1].people.map(n=>byName.get(n));
 const cardURL=i=>index+'/'+encodeURIComponent(cast[i].name);
 let marked=null,origin,readingY,readingTitle;
 function rememberPage(event){
   if(!dialog.open){
     origin=event?.currentTarget;
     readingY=window.scrollY;
     readingTitle=document.title;
   }
 }
 function open(i,event){
   if(!cast[i]||i===current)return;
   rememberPage(event);
   if(event?.detail)pos=[event.clientX-innerWidth/2,event.clientY-innerHeight/2];
   visitPerson(i,location.href);
 }
 window.addEventListener('popstate',e=>{
   const target=e.state?.card?.id;
   if(cast[target]){
     rememberPage();
     showPerson(target);
     return;
   }
   if(!dialog.open)return;
   hidePerson();
   document.title=readingTitle;
   origin?.focus({preventScroll:true});
   window.scrollTo(0,readingY);
 });
 cardActions={open,close:()=>history.go(-cardFrame(current).depth),chapter:()=>number,
   step:d=>{
     const k=order.indexOf(current);
     open(k<0?(current+d+cast.length)%cast.length:order[(k+d+order.length)%order.length]);
   },
   locate:i=>window.open('index.html#scroll/locate/'+encodeURIComponent(cast[i].name),'_blank','noopener'),
   link:()=>new URL(cardURL(current),location.protocol==='file:'?'https://mangooding.github.io/SANGUO/':location.href).href
 };
 function bind(a,i){
   const p=cast[i];
   a.href=cardURL(i);
   a.dataset.person=p.name;
   a.title=p.name+' · '+p.role;
   a.setAttribute('aria-haspopup','dialog');
   a.onclick=e=>{
     if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
     e.preventDefault();
     if(!e.detail||window.getSelection().isCollapsed)open(i,e);
   };
   return a;
 }
 // Split only at offsets in the original text. A highlighted passage can contain several people.
 function appendRange(node,text,spans,start=0,end=text.length){
   let cursor=start;
   for(const [offset,len,i]of spans){
     if(offset>=end)break;
     if(offset+len<=start||!cast[i])continue;
     const left=Math.max(start,offset),right=Math.min(end,offset+len);
     if(left>cursor)node.append(text.slice(cursor,left));
     node.append(bind(el('a','person',text.slice(left,right)),i));
     cursor=right;
   }
   if(cursor<end)node.append(text.slice(cursor,end));
 }
 function locate(){
   if(!marked)return;
   const head=document.querySelector('header').offsetHeight;
   const point=head+Math.max(18,(innerHeight-head)*.3);
   window.scrollBy(0,marked.getBoundingClientRect().top-point);
 }
 function show({number:n,title,paragraphs,anchors},initial=true){
   if(n!==number)return fail();
   const refs=$('names').getAttribute('aria-pressed')==='true'?window.CHAPTER_LINKS?.[n-1]:null;
   marked=null;
   document.title=caption+' '+title+' · 三国演义';
   $('title').replaceChildren();
   for(const [k,half]of title.split(/\s+/).entries()){
     const line=el('span');
     appendRange(line,half,refs?.title[k]||[]);$('title').append(line);
   }
   const anchor=name&&Object.hasOwn(anchors,name)?anchors[name]:'';
   const frag=document.createDocumentFragment();
   for(const [k,text]of paragraphs.entries()){
     const p=el('p'),spans=refs?.paragraphs[k]||[];
     const pos=anchor&&!marked?text.indexOf(anchor):-1;
     if(pos>=0){
       marked=el('mark');marked.id='passage';
       appendRange(p,text,spans,0,pos);
       appendRange(marked,text,spans,pos,pos+anchor.length);
       p.append(marked);
       appendRange(p,text,spans,pos+anchor.length);
     }else appendRange(p,text,spans);
     frag.append(p);
   }
   $('prose').replaceChildren(frag);
   if(marked){
     bind($('back'),byName.get(name));
     $('back').textContent='‹ '+name;
     $('back').title='查看'+name+'人物卡';
     $('locate').hidden=false;$('locate').onclick=locate;
     document.title=name+' · '+document.title;
     if(initial)document.fonts.ready.then(()=>requestAnimationFrame(locate));
   }
 }
 $('names').onclick=()=>{
   if(!window.CHAPTER_TEXT)return;
   const enabled=$('names').getAttribute('aria-pressed')!=='true';
   $('names').setAttribute('aria-pressed',String(enabled));
   show(window.CHAPTER_TEXT,false);
 };
 function fail(){
   $('prose').textContent='本回未能载入，请刷新重试，或打开下方维基文库阅读。';
 }
 const size=()=>parseInt(getComputedStyle($('prose')).fontSize,10);
 function resize(step){
   const px=Math.max(16,Math.min(30,size()+step));
   const focus=document.elementFromPoint(innerWidth/2,innerHeight/2)?.closest('p');
   const offset=focus?.getBoundingClientRect().top;
   document.documentElement.style.setProperty('--size',px+'px');
   $('smaller').disabled=px<=16;$('larger').disabled=px>=30;
   if(focus)window.scrollBy(0,focus.getBoundingClientRect().top-offset);
 }
 $('smaller').onclick=()=>resize(-2);$('larger').onclick=()=>resize(2);
 const data=document.createElement('script');
 data.src='data/text/'+id+'.js?v=6';
 data.onload=()=>window.CHAPTER_TEXT?show(window.CHAPTER_TEXT):fail();
 data.onerror=fail;
 document.head.append(data);
})();
