// Rebuild the browser catalogue from the editable source tables.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const names = require('../data/portraits.json');
const cast = ['shu-wu','wei-jin','han-qun','supplement'].flatMap(stem=>require('../data/'+stem+'.json'));
const chapters = require('../data/chapters.json');
const identify = require('./identify.cjs');
const rules = require('../data/reader-names.json');
const readerLinks = [];
const people = new Map(cast.map(p=>[p.name,p]));
for(const n of Object.keys(rules.names))assert(people.has(n),'称谓缺少人物 '+n);
for(const section of [rules.local,rules.context,rules.skip]){
  for(const ch of Object.keys(section))assert(chapters[Number(ch)-1]&&String(Number(ch))===ch,'称谓回目有误 '+ch);
}
const images = new Map();
const errors = [];
const check=(condition,message)=>{ if(!condition)errors.push(message) };
for(const [i,n] of names.entries()){
  check(people.has(n),'画像缺人 '+n);
  const file='art/people/'+(i+1)+'.webp';
  if(!fs.existsSync(file))errors.push('画像缺图 '+n);
  else {
    const raw=fs.readFileSync(file);
    check(raw.toString('ascii',0,4)==='RIFF'&&raw.toString('ascii',8,12)==='WEBP','画像格式 '+n);
    const key=createHash('sha256').update(raw).digest('hex');
    check(!images.has(key),'重复画像 '+n+' '+images.get(key));
    images.set(key,n);
  }
  if(people.has(n))people.get(n).portrait=i+1;
}
assert.equal(names.length,new Set(names).size);
assert.equal(names.length,cast.length,'人物与画像数量不一致');
const seen=new Set();
for (const p of cast) {
  check(!seen.has(p.name),'重名 '+p.name);
  check(p.portrait,'缺少彩像 '+p.name);
  seen.add(p.name);
  check(['name','role','bio','group','gender','look'].every(k=>typeof p[k]==='string'&&p[k].trim()),'空字段 '+p.name);
  check(['男','女'].includes(p.gender),'性别 '+p.name);
  check(Number.isInteger(p.chapter)&&p.chapter>0&&p.chapter<=120,'回目 '+p.name);
  check(p.bio.trim()===p.bio && p.bio.split('\n').every(t=>t.trim() && /[。？！》”]$/.test(t)), '小传分段或结尾 '+p.name);
  if(p.chapters){
    check(p.chapters.includes(p.chapter)&&p.chapters.every((n,i)=>Number.isInteger(n)&&n>=1&&n<=120&&(!i||n>p.chapters[i-1])),'小传选读回目 '+p.name);
  }
  check(p.links.length>0,'无关系 '+p.name);
  const links=new Set();
  for(const [n,r] of p.links) {
    check(people.has(n)&&n!==p.name&&r,'关系 '+p.name+' → '+n);
    check(!links.has(n),'重复关系 '+p.name+' → '+n);
    links.add(n);
  }
}
assert.equal(chapters.length,120);
const appearances=new Map(cast.map(p=>[p.name,[]]));
const mentions=new Map(cast.map(p=>[p.name,[]]));
for(const [i,{title,people:list,mentions:reported}] of chapters.entries()){
  check(title&&list.length&&new Set(list).size===list.length,'回目为空或人名重复 '+(i+1));
  const ch=i+1;
  const text=fs.readFileSync('data/text/'+String(ch).padStart(3,'0')+'.js','utf8').trim();
  assert(text.startsWith('window.CHAPTER_TEXT=')&&text.endsWith(';'),'原文格式 '+ch);
  const entry=JSON.parse(text.slice('window.CHAPTER_TEXT='.length,-1));
  assert.equal(entry.number,ch);
  assert.equal(entry.title,title);
  const {paragraphs,anchors}=entry;
  readerLinks.push(identify(entry,chapters[i],people,rules));
  check(paragraphs.length>0&&paragraphs.every(s=>s.trim()===s&&s.length&&!/[�□]/.test(s)),'原文段落 '+ch);
  check(reported.length===new Set(reported).size&&reported.every(n=>list.includes(n)),'提及名单 '+ch);
  check(Object.keys(anchors).length===list.length,'原文定位数量 '+ch);
  for(const n of list){
    check(people.has(n),'回目缺人 '+ch+' '+n);
    const phrase=anchors[n];
    check(typeof phrase==='string'&&phrase.trim().length>=2&&paragraphs.some(s=>s.includes(phrase)),'原文无法定位 '+ch+' '+n);
    (reported.includes(n)?mentions:appearances).get(n)?.push(ch);
  }
}
for(const p of cast){
  for(const n of p.chapters||[p.chapter])check(chapters[n-1]?.people.includes(p.name),'回目未索引 '+n+' '+p.name);
  p.appearances=appearances.get(p.name);
  p.mentions=mentions.get(p.name);
  check(p.appearances.length+p.mentions.length>0,'无原文记录 '+p.name);
}
const pages=fs.readFileSync('js/album.js','utf8').split('const pages = [')[1].split('];')[0];
let total=0;
for(const [,list] of pages.matchAll(/,'([^']+)'\]/g)){
  check(fs.existsSync('art/story/'+(++total)+'.webp'),'缺图 '+total);
  for(const n of list.split(' '))check(people.has(n),'画页缺人 '+n);
}
assert.equal(total,24);
if(errors.length){console.error(errors.join('，'));process.exit(1)}
cast.sort((a,b)=>a.portrait-b.portrait);
const bioCount=require('./biographies.cjs')(people);
console.log(cast.length+' 篇小传，'+bioCount+' 处人物链接');
fs.writeFileSync('data/links.js','window.CHAPTER_LINKS=[\n'+readerLinks.map(row=>JSON.stringify(row)).join(',\n')+'\n];\n');
fs.writeFileSync('data/cast.js','window.CAST='+JSON.stringify(cast)+';\nwindow.CHAPTERS='+JSON.stringify(chapters)+';\n');
console.log(cast.length+' 人，'+cast.reduce((a,p)=>a+p.links.length,0)+' 条关系，'+names.length+' 张彩像，'+total+' 幅画页');
console.log(chapters.length+' 回，'+cast.reduce((a,p)=>a+p.appearances.length,0)+' 条出场，'+cast.reduce((a,p)=>a+p.mentions.length,0)+' 条提及');
