// Each scene is linked to one representative chapter of the novel.
const Album = (() => {
  const volumes = ['桃园初盟', '风云中原', '赤壁鏖兵', '三分之计', '英雄迟暮', '天下归一'];
  const pages = [
    [1,'桃园结义','涿县城门下，刘备对着招军榜叹了口气。身后一声断喝，结识了卖酒屠猪的张飞。两人去店里吃酒，又遇见推车来的关羽。次日，张家庄后桃花正盛，三人焚香拜了天地，依年齿排定兄弟。','刘备 关羽 张飞'],
    [5,'温酒斩华雄','诸侯营里，报马接连奔来，出战的两员将领都折在华雄刀下。一个马弓手应声请战，袁术嫌他位卑，曹操却斟了一杯热酒。关羽把酒留下，提刀出帐。等到辕门外铃声响起，这杯酒还温着。','关羽 华雄 曹操'],
    [8,'凤仪亭','趁董卓入朝，吕布偷回相府，与貂蝉相约在凤仪亭。貂蝉掩面啼哭，说罢便要投池，吕布忙将她抱住。池边的方天画戟无人照管，偏在此时，董卓大步赶到，一把夺过了戟。','貂蝉 吕布 董卓 王允'],
    [21,'青梅煮酒','刘备在许都后园种菜，忽然被请去喝酒。青梅一盘，煮酒一樽。曹操请他品评天下英雄，听了许多名字，只把手指向刘备，又指自己。刘备手里的匙箸落了地。恰好一声雷响，给他遮了过去。','刘备 曹操'],
    [26,'挂印封金','白马解围，关羽自觉已报曹操厚恩。忽然得了刘备的消息，他几次去相府辞行，门上总挂着回避牌。关羽索性写下书信，将赏赐原封留下，把汉寿亭侯的印悬在堂上，护送两位嫂嫂出城去了。','关羽 曹操 刘备'],
    [30,'火烧乌巢','官渡相持，曹军的粮快吃完了。偏在这时，许攸连夜来投，曹操连鞋也来不及穿就跑出去迎他。听说袁绍的粮都屯在乌巢，曹操当夜挑了五千人，换上袁军旗号，人衔枚，马勒口，背着柴草直奔粮仓。','曹操 袁绍 许攸'],
    [38,'三顾茅庐','前两趟没见着卧龙。这一回，童子说先生在家，正在草堂午睡。刘备让关、张在门外等着，独自进去，拱手立在阶下。诸葛亮一觉醒来，铺开西川地图，把荆、益二州指给他看。','刘备 诸葛亮 张飞'],
    [41,'单骑救主','当阳一场乱军，把刘备一家冲散。赵云掉转马头，几次杀回去寻人，终于在一堵土墙下找着了糜夫人和阿斗。他松开甲绦，放下掩心镜，把孩子抱在怀里，提枪上马，迎面又是一层曹兵。','赵云 糜夫人 刘禅'],
    [42,'大闹长坂桥','张飞叫二十余骑砍下树枝，拴在马尾上，在桥东林子里来回驰骋。曹军追到桥西，只见尘土冲天，桥上却只有一人一马。张飞倒竖虎须，连喝三声，桥那头的人马竟一齐往后退去。','张飞 赵云 曹操'],
    [46,'草船借箭','军令状写的是三日十万枝箭。到了第三天四更，诸葛亮才邀鲁肃登船。江上大雾，二十只船一字排开，擂鼓呐喊。曹军不敢出寨，只顾放箭。等这一边草把扎满，诸葛亮又叫掉转船头。','诸葛亮 鲁肃 周瑜 曹操'],
    [49,'七星坛借风','船已连环，降书也送到了。周瑜望着江面，想起隆冬刮的尽是西北风，病倒在床。诸葛亮要来纸笔，写了十六个字，末一句是“只欠东风”，又请人在南屏山筑坛。到了约定的夜里，周瑜出帐一看，旗脚果然飘向西北。','诸葛亮 周瑜 庞统'],
    [49,'火烧赤壁','黄盖的船顺风而来，曹操站在大船上等他投降。程昱一眼看出不对，船若装满粮草，怎会吃水这样浅？话音未落，火船已闯进水寨。铁索把大船拴在一处，一条也解不开了。','黄盖 周瑜 曹操 程昱'],
    [50,'义释华容','几番败逃，曹操只剩一队饥寒人马。山口忽然横出一把青龙刀。曹操上前，提起许都旧事。关羽望着这群狼狈的军士，勒转马头，叫军士四散排开。曹军看出了意思，一拥而过。','关羽 曹操 张辽'],
    [54,'弄假成真','周瑜想用一场假亲事把刘备扣在江东。赵云却依锦囊行事，进城就叫随行军士披红挂彩，闹得满城皆知。吴国太在甘露寺见过刘备，越看越欢喜。这一来，孙权只好当真把妹妹嫁了。','刘备 孙夫人 孙权 周瑜'],
    [58,'割须弃袍','潼关阵前，马超追得急。背后有人喊，穿红袍的是曹操！曹操忙脱了袍。又听人喊，长髯的是曹操！他拔剑割去胡须。待喊声改成了短髯，曹操只好扯起一面旗角，裹住下巴逃命。','曹操 马超'],
    [63,'落凤坡','出兵雒城前，庞统坐骑眼生，竟把主人掀下马来。刘备怜他，把自己的白马让给了他。小路两边树木丛杂，庞统勒马问这里叫什么。军士答道，落凤坡。坡上伏兵认准那匹白马，乱箭齐发。','庞统 刘备 张任'],
    [66,'单刀赴会','鲁肃在陆口摆酒，席间讨还荆州，廊下伏着刀斧手。关羽只带几个随从渡江而来。酒到半酣，他右手提刀，左手挽住鲁肃，笑说改日再谈。伏兵怕伤着自家都督，眼看二人一直走到江边。','关羽 鲁肃 周仓'],
    [74,'水淹七军','连下几日大雨，关羽登高望见魏军七座营寨都扎在低洼处，便暗中调集船筏。夜里水声震地，平地顷刻成了大河。于禁退到一块高阜，四下望去，关羽的战船已从水面围来。','关羽 于禁 庞德'],
    [77,'败走麦城','荆州已失，军士听说家小平安，趁夜纷纷回家。关羽点看城中人马，能随他突围的所剩无几。他留下王甫、周仓守城，带关平从北门出走。前面的小路尽是枯木，两旁静得出奇。','关羽 关平 吕蒙'],
    [85,'白帝城托孤','夷陵败后，刘备留在永安宫，一病不起。他把诸葛亮从成都召来，又把刘永、刘理唤到床前，吩咐他们往后待丞相如父。诸葛亮听到托付，伏地叩头，泪水把衣襟都湿透了。','刘备 诸葛亮 刘禅 陆逊'],
    [95,'空城计','街亭失守，西城只剩两千五百军士。诸葛亮叫人把四门大开，每门派二十人扮成百姓洒扫，自己带两个小童登楼抚琴。司马懿远远听着琴声，认定他平生谨慎，城中必有埋伏，竟传令退兵。','诸葛亮 司马懿 马谡'],
    [104,'星落五丈原','秋风吹进中军帐，诸葛亮叫人扶他上小车，最后看了一遍营寨。身后如何退军，他向姜维、杨仪一一交代。那天夜里，一颗大星从天边划过，沉入蜀营。渭水对岸，司马懿也在仰头看天。','诸葛亮 姜维 司马懿'],
    [117,'偷渡阴平','姜维守住剑阁，钟会一路大军不得前进。邓艾却领兵走了阴平险道。山穷路绝，脚下就是深谷。他叫人取来毡毯，裹住自身，带头滚下山坡。等这支兵马出现在江油城下，守将全无防备。','邓艾 姜维 钟会'],
    [120,'三分归晋','蜀汉已亡，魏帝也把天下让给了司马氏。王濬的楼船从益州顺江东下，烧断横江铁索，一直驶到石头城。孙皓出降。桃园里那一炷香，至此已过了近百年。江水依旧向东流去。','王濬 孙皓 司马炎']
  ];
  const chapters=$('chapters'),zoom=$('zoomPic');
  let index=-1;
  const num=i=>String(i+1).padStart(2,'0');
  const label=i=>'卷'+ '壹贰叁肆伍陆'[i]+'　'+volumes[i];
  const url=i=>'art/story/'+(i+1)+'.webp';
  function go(i){
    if(i<0||i>=pages.length)return;
    chapters.close();zoom.close();
    location.hash='album/'+(i+1);
  }
  function show(part){
    const i=Number(part)-1;
    const n=pages[i]?i:0;
    if(n===index)return;
    index=n;
    const [ch,title,body,names]=pages[n];
    $('panel').src=url(n);$('panel').alt=title;
    $('volume').textContent=label(Math.floor(n/4));$('episode').textContent=title;
    $('telling').textContent=body;
    $('original').textContent='读原著 · 第'+ch+'回 ↗';
    $('original').href='https://zh.wikisource.org/zh-hans/三國演義/第'+String(ch).padStart(3,'0')+'回';
    $('players').replaceChildren();
    names.split(' ').forEach(name=>{
      const j=byName.get(name),b=el('button');
      if(j===undefined)throw new Error('人物未收录 '+name);
      b.innerHTML=thumb(j)+name;b.onclick=e=>openPerson(j,e);
      $('players').append(b);
    });
    $('number').textContent=num(n)+' / '+pages.length;
    [...$('dots').children].forEach((b,j)=>b.classList.toggle('here',j===n));
    $('before').disabled=!n;
    $('after').textContent=n===pages.length-1?'重读　↻':'下一幅　›';
    $('album').scrollTop=0;
    const spread=document.querySelector('.spread');
    spread.classList.remove('turning');void spread.offsetWidth;spread.classList.add('turning');
    if(n+1<pages.length)new Image().src=url(n+1);
  }
  function link(j){
    const i=pages.findIndex(row=>row[3].split(' ').includes(cast[j].name));
    if(i<0)return;
    const a=el('a','inStory','画页 · '+pages[i][1]+' ›');
    a.href='#album/'+(i+1);$('source').append(a);
  }
  pages.forEach(([,title],i)=>{
    const b=el('button');b.title=title;b.setAttribute('aria-label',title);b.onclick=()=>go(i);
    $('dots').append(b);
    if(i%4===0)$('ch-list').append(el('h3','',label(i/4)));
    const a=el('button','',num(i)+'　'+title);a.onclick=b.onclick;$('ch-list').append(a);
  });
  $('before').onclick=()=>go(index-1);$('after').onclick=()=>go((index+1)%pages.length);
  $('contents').onclick=()=>{chapters.querySelectorAll('#ch-list button').forEach((b,i)=>b.classList.toggle('chosen',index===i));chapters.showModal()};
  chapters.onclick=e=>{if(e.target===chapters||e.target.closest('.ch-head button'))chapters.close()};
  $('expand').onclick=()=>{zoom.querySelector('img').src=$('panel').src;zoom.showModal()};
  zoom.onclick=()=>zoom.close();
  document.addEventListener('keydown',e=>{
    if(page!=='album'||document.querySelector('dialog[open]'))return;
    if(e.key==='ArrowLeft')go(index-1);
    if(e.key==='ArrowRight')go(index+1);
  });
  let touch;
  $('album').ontouchstart=e=>{touch=e.touches.length===1?e.touches[0]:null};
  $('album').ontouchend=e=>{
    if(!touch||document.querySelector('dialog[open]'))return;
    const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
    if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.65)go(index+(dx<0?1:-1));
  };
  return {show,link,number:()=>index+1};
})();
