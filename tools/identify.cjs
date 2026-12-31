// Resolve printed forms against the cast of this chapter, not a global first match.
'use strict';
const assert=require('node:assert/strict');
const base=name=>name.split('（')[0];
const surname=name=>name.match(/^(?:诸葛|司马|夏侯|公孙|太史|皇甫|毌丘|淳于|东郭|濮阳|鲜于|单于|[^\s])/u)[0];
const titleWords=new Set(['车骑将军','国舅','吴主','魏主','魏王','晋王','燕王','琅琊王','豫章王','齐王','陈留王','乌程侯','白马将军','南蛮王','丞相','大王','先帝','主公','先主']);
const compound=(n,a)=>Array.from(a).length===2&&!a.startsWith(surname(n))&&!/[氏妻母姊弟子女王君后帝侯]$/u.test(a)&&!titleWords.has(a);
const figures={
 '操':'曹操','备':'刘备','飞':'张飞','羽':'关羽','亮':'诸葛亮','云':'赵云','卓':'董卓','布':'吕布','绍':'袁绍','术':'袁术','坚':'孙坚','权':'孙权','策':'孙策','瑜':'周瑜','肃':'鲁肃','逊':'陆逊','蒙':'吕蒙','懿':'司马懿','维':'姜维','丕':'曹丕','睿':'曹叡','禅':'刘禅','延':'魏延','艾':'邓艾','获':'孟获','统':'庞统','庶':'徐庶','诩':'贾诩','谡':'马谡','璋':'刘璋','表':'刘表','超':'马超','昭':'司马昭','师':'司马师','会':'钟会'
};
const reaction=/^(?:(?:大|笑|正色|叱|厉声|怒|喝|答|又|问|泣|惊|叫|谏|哭|忙|应|喜|奏|谢|叹|对|乃|拍手|拊掌|跪|谓.{1,4}|大笑|大怒|大惊|大喜)?曰|大[怒喜惊笑哭]|闻言|闻报|见之|一听|听罢|乃问|遂令|乃令|喝令|下令|传令|使人|急令|便问|叹息|不悦|不答|从之|从其言|亲自|引兵|引军|拜谢|大喝|回马|纵马|挺枪|拔剑|拔刀)/u;
const prefix=/(?:^|[，。！？；：“”‘’])(?:却说|且说|只见|时|原来|那|忽见|于是|当下|其时|是时|却见|此时|只说)?$/u;
function identify(record,chapter,people,rules){
 const {number:ch,title,paragraphs}=record;
 const local=rules.local[ch]||{},context=rules.context[ch]||[],skip=rules.skip[ch]||[];
 const pool=new Set(chapter.people);
 const terms=new Map(),pairs=new Map(),speakers=new Map();
 const lines=[...title.split(/\s+/),...paragraphs];
 const present=s=>s&&lines.some(t=>t.includes(s));
 const unique=(map,key,n)=>map.set(key,map.has(key)&&map.get(key)!==n?null:n);
 const add=(text,n,priority=1)=>{
   if(!text||text.length<2)return;
   const val=terms.get(text);
   if(!val||priority>val.priority)terms.set(text,{priority,n});
   else if(priority===val.priority&&n!==val.n)val.n=null;
 };
 for(const n of pool){
   const p=people.get(n),key=base(n),family=surname(key);
   if(!key.startsWith('许贡家客'))add(key,n,3);
   const given=key.slice(family.length);
   const aliases=(p.alias||'').split(' ').concat(rules.names[n]||[]);
   for(const form of [key,...aliases]){
     if(!form||form.length<2)continue;
     const f=surname(form),g=form.slice(f.length);
     if(g&&g.length<=3&&(form===key||form.length===2)){
       add('姓'+f+'，名'+g,n,4);
       add('姓'+f+'名'+g,n,4);
     }
   }
   for(const a of aliases){
     if(!a||['车骑将军','国舅','吴主','燕王'].includes(a))continue;
     add(a,n);
     if(compound(key,a))add(family+a,n,2);
   }
   if(given&&Array.from(given).length===1){
     if(!/[氏妻母人女父后公王帝妃弟叔舅]$/u.test(key)){
       unique(speakers,given,n);
     }
     const token=given+'，字';
     for(const a of aliases){
       if(a.length===2)unique(pairs,token+a,n);
     }
   }
 }
 for(const [token,n]of Object.entries(local)){
   assert(pool.has(n)&&present(token),'回目中未收录 '+ch+' '+n+' '+token);
   add(token,n,5);
 }
 for(const [phrase,part,n]of context){
   assert(part&&phrase.includes(part)&&pool.has(n)&&present(phrase),'定位或人名错误 '+ch+' '+phrase+' '+n);
 }
 for(const phrase of skip)assert(present(phrase),'找不到排除短语 '+ch+' '+phrase);
 const dictionary=new Map();
 for(const [token,{n}] of terms)if(n){
   if(!dictionary.has(token[0]))dictionary.set(token[0],[]);
   dictionary.get(token[0]).push([token,n]);
 }
 for(const group of dictionary.values())group.sort((a,b)=>b[0].length-a[0].length);
 const match=(text,heading=false)=>{
   const reserved=new Map(),blocked=new Set(),spans=[];
   // Exceptions are scoped to the exact passage. Never infer a king from a title alone.
   for(const [phrase,part,n]of context){
     for(let k=text.indexOf(phrase);k>=0;k=text.indexOf(phrase,k+phrase.length)){
       const offset=k+phrase.indexOf(part);
       if(reserved.has(offset))assert.deepEqual(reserved.get(offset),[part,n],'同一位置指向不同人名 '+ch+' '+phrase);
       reserved.set(offset,[part,n]);
     }
   }
   for(const phrase of skip)for(let k=text.indexOf(phrase);k>=0;k=text.indexOf(phrase,k+phrase.length)){
     for(let i=k;i<k+phrase.length;i++)blocked.add(i);
   }
   for(let i=0;i<text.length;){
     let hit=reserved.get(i);
     if(!hit&&!blocked.has(i)){
       hit=dictionary.get(text[i])?.find(([term])=>{
         if(!text.startsWith(term,i))return false;
         for(let j=i+1;j<i+term.length;j++)if(reserved.has(j))return false;
         return true;
       });
       if(!hit&&!heading){
         const glyph=text[i],tail=text.slice(i+1,i+17);
         if(tail.startsWith('，字')){
           const n=pairs.get(text.slice(i,i+5));
           if(n)hit=[glyph,n];
         }
         const speaker=speakers.get(glyph),n=figures[glyph];
         if(!hit&&(speaker||n)&&prefix.test(text.slice(Math.max(0,i-6),i))){
           if(speaker&&/^(?:笑|怒|大惊|大笑|大怒|泣|问|答|谏|对|奏|叹|又)?曰/u.test(tail))hit=[glyph,speaker];
           else if(n&&pool.has(n)&&reaction.test(tail)&&(!['昭','师'].includes(glyph)||ch>=91))hit=[glyph,n];
         }
       }
     }
     if(!hit){i++;continue}
     const [word,n]=hit;
     spans.push([i,word.length,people.get(n).portrait-1]);
     i+=word.length;
   }
   return spans;
 };
 return {title:title.split(/\s+/).map(t=>match(t,true)),paragraphs:paragraphs.map(t=>match(t))};
}
module.exports=identify;
