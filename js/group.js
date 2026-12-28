// A continuous ensemble painting. Draw the ranks back to front, hit-test in reverse.
const Roll=(()=>{
 const c=$('group'),ctx=c.getContext('2d'),W=4392,sky=new Image();
 const lead=Math.min(principals,cast.length);
 const preview=new Image();
 let printed=false;
 const tiers=[{count:lead,cols:32,pitch:178},{count:cast.length-lead,cols:39,pitch:148}];
 const H=380+tiers.reduce((sum,t)=>sum+Math.ceil(t.count/t.cols)*t.pitch,0);
 let z=0,ox=0,oy=0,base=1,w,h,focus=-1,moved=0,ready,frame=0;
 const spots=[],photos=[],pointers=new Map();
 // Place the principal cast centrally on the front ranks.
 let next=0,baseY=H-74;
 for(const {count,cols,pitch} of tiers){
  const rows=Math.ceil(count/cols),step=(W-72)/cols;
  for(let r=0;r<rows;r++){
   const n=Math.floor(count/rows)+(r<count%rows?1:0),size=step-5,y=baseY;
   for(let k=0;k<n;k++){
     const j=(Math.floor(n/2)+(k%2?-(k+1)/2:k/2)+n)%n;
     spots.push({i:next++,x:W/2+(j-(n-1)/2)*step,y,size,pitch});
   }
   baseY-=pitch;
  }
 }
 function paint(){if(z&&!frame&&document.body.dataset.page==='scroll')frame=requestAnimationFrame(()=>{frame=0;ctx.clearRect(0,0,w,h);ctx.save();ctx.translate(ox,oy);ctx.scale(z,z);draw(ctx,false);ctx.restore()})}
 function draw(g,full){
   g.imageSmoothingEnabled=true;g.imageSmoothingQuality=full||z<.6?'high':'medium';
   if(printed&&!full)g.drawImage(preview,0,0,W,H);
   else background(g);
   if(!printed||full||z>1){
    for(let k=spots.length-1;k>=0;k--){
     const {x,y,i,size:s,pitch}=spots[k];
     if(!full&&(x*z+ox<-s*z||x*z+ox>w+s*z||y*z+oy<0||(y-s*1.5)*z+oy>h))continue;
     if(!photos[i]&&printed){
       const img=photos[i]=new Image();
       img.decoding='async';img.onload=paint;img.src=art(i);
     }
     const img=photos[i];
     if(!img?.naturalWidth)continue;
     const sw=Math.min(img.naturalWidth,img.naturalHeight*.8);
     g.drawImage(img,(img.naturalWidth-sw)/2,0,sw,sw*1.25,x-s/2,y+5-pitch,s,s*1.25);
    }
   }
   if(full||z>.24){
    for(const {i,x,y,size} of spots){
     const name=cast[i].name;
     if(!full&&((x+70)*z+ox<0||(x-70)*z+ox>w||y*z+oy<-20||y*z+oy>h+20))continue;
     if(printed&&z<=1&&focus!==i)continue;
     g.fillStyle=i===focus&&!full?'#bc3217':'#16191a';g.fillRect(x-size/2,y-size*.22,size,size*.22);
     g.textAlign='center';g.font=Math.round(size*.2)+'px Brush,serif';g.fillStyle='#ffe4a6';g.fillText(name,x,y-5,size-8);
    }
   }
   if(!full&&focus>=0){const {x,y,size,pitch}=spots[focus];g.lineWidth=3/z;g.strokeStyle='#ffce59';g.strokeRect(x-size/2,y-pitch+5,size,pitch-5)}
 }
 function background(g){
   g.fillStyle='#efdbb5';g.fillRect(0,0,W,H);
   if(sky.naturalWidth){g.drawImage(sky,0,0,W,980);
     const fade=g.createLinearGradient(0,250,0,980);fade.addColorStop(0,'#f4e2ba00');fade.addColorStop(1,'#efdbb5');
     g.fillStyle=fade;g.fillRect(0,250,W,730);
   }
   g.strokeStyle='#886842';g.lineWidth=3;g.strokeRect(10,10,W-20,H-20);
   g.textAlign='center';g.fillStyle='#271a17';g.font='132px Brush,serif';g.fillText('三 国 群 英 图',W/2,163);
   g.font='36px serif';g.fillText('汉末风云　·　三分归晋　　共 '+cast.length+' 位',W/2,230);
   g.fillStyle='#50351f';g.font='27px serif';g.fillText('三 国 演 义　　·　　罗 贯 中　著',W/2,H-27);
 }
 function fit(){z=base;focus=-1;ox=(w-W*z)/2;oy=(h-H*z)/2;paint()}
 function bounds(){
   ox=W*z<=w?(w-W*z)/2:Math.min(0,Math.max(w-W*z,ox));
   oy=H*z<=h?(h-H*z)/2:Math.min(0,Math.max(h-H*z,oy));paint()
 }
 function zoom(x,y,k){const nz=Math.max(base,Math.min(3,z*k));ox=x+(ox-x)*nz/z;oy=y+(oy-y)*nz/z;z=nz;bounds()}
 function locate(i){focus=i;z=Math.max(1.4,base*3);ox=w/2-spots[i].x*z;oy=h/2-(spots[i].y-spots[i].pitch/2)*z;bounds();$('found').replaceChildren();$('locate').value=cast[i].name;$('locate').blur()}
 async function assemble(){
   sky.src=window.offlineArt?.[0]||'art/sky.webp';sky.onload=paint;
   for(let i=0;i<cast.length;i+=20){
     await Promise.all(cast.slice(i,i+20).map(async(_,j)=>{
       const img=new Image(240,312);photos[i+j]=img;img.src=art(i+j);await img.decode()
     }));paint();
     await new Promise(resolve=>setTimeout(resolve,4));
   }
 }
 async function load(){
   // Serve the finished print at overview scale. Offline export assembles the original plates.
   if(!window.offlineArt){
     preview.src='art/scroll.jpg?v=3';
     try{await preview.decode();printed=preview.naturalWidth===W&&preview.naturalHeight===H}catch{}
   }
   if(!printed)await assemble();
   $('groupCount').textContent='全卷 '+cast.length+' 人';paint();
 }
 function show(){
   if(!ready){$('groupCount').textContent='正在展卷…';ready=load();document.fonts.ready.then(paint)}
   if(w===c.clientWidth&&h===c.clientHeight){paint();return}
   w=c.clientWidth;h=c.clientHeight;let d=Math.min(2,devicePixelRatio);
   c.width=w*d;c.height=h*d;ctx.setTransform(d,0,0,d,0,0);base=Math.min(w/W,h/H);fit()
 }
 function point(e){const r=c.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 function nearest([a,b]){
   let best=-1,dist=Infinity;
   for(const {i,x,y,size,pitch} of spots){const dx=(a-ox)/z-x,dy=(b-oy)/z-y+pitch/2,d=dx*dx+dy*dy;
   if(Math.abs(dx)<size/2+2&&Math.abs(dy)<pitch/2&&d<dist){best=i;dist=d}}
   return best
 }
 function distance(){const [a,b]=[...pointers.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])||1}
 const cap=$('caption');
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);pointers.set(e.pointerId,point(e));moved=pointers.size>1?10:0;cap.textContent=''};
 c.onpointermove=e=>{
   const a=point(e),b=pointers.get(e.pointerId);
   if(!b){
     const i=nearest(a);c.style.cursor=i>=0?'pointer':'grab';cap.textContent=cast[i]?.name||'';
     cap.style.left=Math.max(48,Math.min(w-48,a[0]))+'px';cap.style.top=e.clientY+'px';return
   }
   let d=pointers.size===2?distance():0;pointers.set(e.pointerId,a);
   if(d){zoom(...a,distance()/d);moved=12;return}
   moved+=Math.hypot(a[0]-b[0],a[1]-b[1]);ox+=a[0]-b[0];oy+=a[1]-b[1];bounds()
 };
 c.onpointerleave=()=>cap.textContent='';c.onpointercancel=e=>pointers.delete(e.pointerId);
 c.onpointerup=e=>{pointers.delete(e.pointerId);const i=nearest(point(e));if(moved<7&&i>=0){focus=i;paint();openPerson(i,e)}};
 c.onwheel=e=>{e.preventDefault();zoom(...point(e),Math.exp(-e.deltaY*.0018))};
 $('fit').onclick=fit;$('plus').onclick=()=>zoom(w/2,h/2,1.65);$('minus').onclick=()=>zoom(w/2,h/2,1/1.65);
 const search=$('locate'),found=$('found');
 search.oninput=()=>{
   const q=search.value.trim();found.replaceChildren();if(!q)return;
   const results=cast.map((p,i)=>[p,i]).filter(([p])=>[p.name,p.alias,p.group].some(s=>s?.includes(q))).sort(([a],[b])=>Number(b.name===q)-Number(a.name===q));
   for(const [p,i] of results.slice(0,12)){const b=el('button','',p.name+' · '+(p.group));b.onclick=()=>locate(i);found.append(b)}
   if(!results.length)found.append('未找到该人物')
 };
 search.onkeydown=e=>{if(e.key==='Enter')found.querySelector('button')?.click();if(e.key==='Escape')found.replaceChildren()};
 search.onfocus=search.oninput;
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('.locate'))found.replaceChildren()});
 $('saveall').onclick=async()=>{
   const b=$('saveall');b.disabled=true;b.textContent='制图中';
   try{
   await ready;
   if(printed){const link=el('a');link.href=preview.src;link.download='三国群英图.jpg';link.click();return}
   await Promise.all([sky.decode(),document.fonts.ready]);const paper=el('canvas');paper.width=W;paper.height=H;draw(paper.getContext('2d'),true);
   paper.toBlob(blob=>blob?saveBlob(blob,'三国群英图.jpg'):say('请在桌面版保存'),'image/jpeg',.96)}
   catch{say('本地浏览器限制导出，请从在线版保存')}finally{b.disabled=false;b.textContent='保存合影'}
 };
 addEventListener('resize',()=>{if(page==='scroll')show()});
 return {show,locate};
})();
