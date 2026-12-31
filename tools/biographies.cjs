'use strict';
const assert=require('node:assert/strict');
const {aliases,local}=require('../data/biography-names.json');

// A biography can span many chapters. Resolve each ambiguous reference in its own story.
module.exports=function indexBiographies(people){
  const candidates=new Map();
  const add=(term,name)=>{
    assert(term.length>=2&&people.has(name),'小传词条错误 '+term+' → '+name);
    if(!candidates.has(term))candidates.set(term,new Set());
    candidates.get(term).add(name);
  };
  for(const name of people.keys())add(name.split('（')[0],name);
  for(const [term,name]of Object.entries(aliases))add(term,name);
  const terms=new Set(candidates.keys());
  for(const [owner,row]of Object.entries(local)){
    for(const [term,name]of Object.entries(row)){
      assert(term.length>=2&&people.get(owner)?.bio.includes(term),'小传中找不到 '+owner+' '+term);
      assert(name===null||people.has(name),'小传人物错误 '+term+' → '+name);
      terms.add(term);
    }
  }
  const dictionary=new Map();
  for(const term of terms){
    if(!dictionary.has(term[0]))dictionary.set(term[0],[]);
    dictionary.get(term[0]).push(term);
  }
  for(const group of dictionary.values())group.sort((a,b)=>b.length-a.length);
  let count=0;
  for(const p of people.values()){
    const row=local[p.name]||{};
    const used=new Set();
    p.bioLinks=p.bio.split('\n').map(text=>{
      const spans=[];
      for(let i=0;i<text.length;){
        const term=dictionary.get(text[i])?.find(t=>text.startsWith(t,i)&&(candidates.has(t)||Object.hasOwn(row,t)));
        if(!term){i++;continue}
        let name;
        if(Object.hasOwn(row,term)){
          used.add(term);
          name=row[term];
          if(name===null){i++;continue}
        }else{
          const names=candidates.get(term);
          if(names.has(p.name))name=p.name;
          else if(names.size===1)name=names.values().next().value;
          else assert.fail('请核对小传中的同名人物 '+p.name+' → '+term);
        }
        // Consume the entire name even for self-references, so no substring becomes a link.
        if(name!==p.name){
          spans.push([i,term.length,people.get(name).portrait-1]);
          count++;
        }
        i+=term.length;
      }
      return spans;
    });
    for(const term of Object.keys(row))assert(used.has(term),'小传规则未命中 '+p.name+' '+term);
  }
  return count;
};
