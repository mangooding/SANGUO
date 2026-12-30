'use strict';
(()=>{
 const $=id=>document.getElementById(id);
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
 if(number>1)$('prev').href=chapterURL(number-1);
 if(number<120){
   $('next').href=$('continue').href=chapterURL(number+1);
   $('continue').textContent='下一回 · 第'+(number+1)+'回 ›';
 }else{
   $('continue').href='index.html#book';
   $('continue').textContent='回人物志 ›';
 }
 let marked=null;
 function locate(){
   if(!marked)return;
   const head=document.querySelector('header').offsetHeight;
   const point=head+Math.max(18,(innerHeight-head)*.3);
   window.scrollBy(0,marked.getBoundingClientRect().top-point);
 }
 function show({number:n,title,paragraphs,anchors}){
   if(n!==number)return fail();
   document.title=caption+' '+title+' · 三国演义';
   for(const half of title.split(/\s+/)){
     const line=document.createElement('span');
     line.textContent=half;$('title').append(line);
   }
   const anchor=name&&Object.hasOwn(anchors,name)?anchors[name]:'';
   const frag=document.createDocumentFragment();
   for(const text of paragraphs){
     const p=document.createElement('p');
     const pos=anchor&&!marked?text.indexOf(anchor):-1;
     if(pos>=0){
       marked=document.createElement('mark');marked.id='passage';marked.textContent=anchor;
       p.append(text.slice(0,pos),marked,text.slice(pos+anchor.length));
     }else p.textContent=text;
     frag.append(p);
   }
   $('prose').replaceChildren(frag);
   if(marked){
     $('back').href=index+'/'+encodeURIComponent(name);
     $('back').textContent='‹ '+name;
     $('back').title='查看'+name+'人物卡';
     $('locate').hidden=false;$('locate').onclick=locate;
     document.title=name+' · '+document.title;
     document.fonts.ready.then(()=>requestAnimationFrame(locate));
   }
 }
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
 data.src='data/text/'+id+'.js';
 data.onload=()=>window.CHAPTER_TEXT?show(window.CHAPTER_TEXT):fail();
 data.onerror=fail;
 document.head.append(data);
})();
