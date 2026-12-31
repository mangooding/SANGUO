// Run after tools/catalog.cjs. Exercise the actual assets used by both file: and HTTPS.
'use strict';
const assert=require('node:assert/strict');
const rules=require('../data/reader-names.json');
global.window={};
require('../data/cast.js');
require('../data/links.js');
const {CAST,CHAPTERS,CHAPTER_LINKS}=window;
assert.equal(CHAPTER_LINKS.length,CHAPTERS.length);
const people=new Set(),forms=new Map();
let total=0;
for(const [i,refs]of CHAPTER_LINKS.entries()){
  const ch=i+1;
  require('../data/text/'+String(ch).padStart(3,'0')+'.js');
  const {number,title,paragraphs}=window.CHAPTER_TEXT;
  assert.equal(number,ch);
  const pool=new Set(CHAPTERS[i].people);
  function check(lines,links){
    assert.equal(links.length,lines.length);
    for(const [j,text]of lines.entries()){
      const at=new Map();
      let end=0;
      for(const [start,len,id]of links[j]){
        const n=CAST[id]?.name;
        assert(pool.has(n)&&start>=end&&len>0&&start+len<=text.length,'错链或重叠 '+ch+' '+n);
        end=start+len;
        const label=text.slice(start,end);
        assert(!/[\uD800-\uDFFF]/u.test(label),'断字 '+ch+' '+n);
        at.set(start,[label,n]);
        const key=ch+' '+label;
        if(!forms.has(key))forms.set(key,[]);
        forms.get(key).push(n);
        people.add(n);
        total++;
      }
      for(const [phrase,part,n]of rules.context[ch]||[]){
        for(let k=text.indexOf(phrase);k>=0;k=text.indexOf(phrase,k+phrase.length)){
          assert.deepEqual(at.get(k+phrase.indexOf(part)),[part,n],ch+' '+phrase);
        }
      }
    }
  }
  check(title.split(/\s+/),refs.title);
  check(paragraphs,refs.paragraphs);
}
for(const [ch,label,n]of [
  [1,'姓刘名备','刘备'],[1,'阿瞒','曹操'],[9,'诸葛','诸葛亮'],
  [35,'单福','徐庶'],[36,'卧龙','诸葛亮'],[41,'赵子龙','赵云'],
  [42,'钟缙','钟缙'],[42,'钟绅','钟绅'],[42,'张翼德','张飞'],[42,'刘豫州','刘备'],
  [42,'玄德','刘备'],[42,'子龙','赵云'],[64,'张翼','张翼'],[64,'张翼德','张飞'],
  [17,'吕布','吕布'],[17,'之女','吕布之女'],
  [13,'公明','徐晃'],[69,'公明','管辂'],[30,'子远','许攸'],[108,'子远','孙峻'],
  [77,'马忠','马忠（吴）'],[87,'马忠','马忠（蜀）'],
  [17,'李丰','李丰（袁术）'],[94,'李丰','李丰（蜀）'],[109,'李丰','李丰'],
  [113,'孙𬘭','孙綝'],[119,'汉寿亭侯','关彝']
])assert.deepEqual([...new Set(forms.get(ch+' '+label))],[n],ch+' '+label);
assert.deepEqual(forms.get('106 燕王'),['公孙渊','公孙渊',...Array(5).fill('曹宇')]);
assert.deepEqual(forms.get('119 晋王'),[...Array(3).fill('司马昭'),...Array(6).fill('司马炎')]);
for(const key of ['16 公明','17 子明','29 许家三客','29 许贡家客','42 张翼','42 许昌','117 琅琊王'])
  assert(!forms.has(key),'误认 '+key);
console.log(CHAPTERS.length+' 回，'+total+' 处原文人名链接，指向 '+people.size+' 张人物卡');

const biographies=new Map();
let bioCount=0;
for(const p of CAST){
  const paragraphs=p.bio.split('\n');
  assert.equal(p.bioLinks.length,paragraphs.length,p.name);
  const refs=new Map();
  for(const [k,spans]of p.bioLinks.entries()){
    const text=paragraphs[k];
    let end=0;
    for(const [start,len,id]of spans){
      const name=CAST[id]?.name;
      assert(name&&name!==p.name&&start>=end&&len>0&&start+len<=text.length,'小传错链或重叠 '+p.name);
      end=start+len;
      const term=text.slice(start,end);
      assert(!/[\uD800-\uDFFF]/u.test(term),'小传断字 '+p.name);
      if(!refs.has(term))refs.set(term,new Set());
      refs.get(term).add(name);
      bioCount++;
    }
  }
  biographies.set(p.name,refs);
}
for(const [owner,term,name]of [
  ['刘备','关羽','关羽'],['关羽','刘备','刘备'],['关羽','曹操','曹操'],
  ['曹操','献帝','刘协'],['庞统','卧龙','诸葛亮'],['司马徽','凤雏','庞统'],
  ['潘璋','马忠','马忠（吴）'],['祝融夫人','马忠','马忠（蜀）'],
  ['袁熙','张南','张南（幽州）'],['孙桓','张南','张南（蜀）'],
  ['孙峻','吴主','孙亮'],['王戎','吴主','孙皓'],['臧旻','许昌','许昌']
])assert.deepEqual([...biographies.get(owner).get(term)||[]],[name],owner+' → '+term);
for(const [owner,term]of [['张辽','许昌'],['张郃','张先'],['王谋','王允'],['赵统','云长'],['潘璋','山民']])
  assert(!biographies.get(owner).has(term),'小传误认 '+owner+' → '+term);
console.log(biographies.size+' 篇小传，'+bioCount+' 处人物链接');
