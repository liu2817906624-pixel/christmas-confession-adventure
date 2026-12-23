import {shopCanvasCharacter} from './shop-cast.mjs?v=61';
import {drawColoredText} from './colored-words.mjs?v=61';
import {artImage} from './world-art.mjs?v=61';
import {BAD_ENDINGS} from './core.mjs?v=61';
import {getRecipient} from './confession-config.mjs?v=61';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const HORROR_COPY='你架空了落后于时代的圣诞老人，成为了圣诞坏人，专门通过媒体和营销手段激化社会矛盾。爱被明码标价，但所有的礼物都是你的了。圣诞恐惧！';
const TALES=['没有收到礼物的孩子，在熄灯的树下等待。','玩具永不停机，童年困在旋转木马上。','购物车关闭，橱窗只剩“售罄”。','工具取代所有礼物，工厂日夜轰鸣。','愿望无人回应，屏幕只剩空白。','热评筑起围墙，礼物只送给墙内。','长辈拿着手抄的取件号，扫码门始终没有打开。','钟表停止前进，小镇不敢改变。'];
function box(c,x,y,w,h,color,t=0){
 c.fillStyle='#08080f70';c.fillRect(x+4,y+4,w,h);c.fillStyle=color;c.fillRect(x,y,w,h);c.fillStyle='#ffffff22';c.fillRect(x,y,w,3);c.fillStyle='#e5ba73';c.fillRect(x+w*.42,y,Math.max(3,w*.12),h);c.fillRect(x,y+h*.27,w,3);c.strokeStyle='#f3cb8790';c.lineWidth=1.5;c.beginPath();c.ellipse(x+w*.4,y-2,Math.max(3,w*.13),3,-.3+Math.sin(t)*.1,0,Math.PI*2);c.ellipse(x+w*.63,y-2,Math.max(3,w*.13),3,.3,0,Math.PI*2);c.stroke();
}
function tree(c,x,y,h,color){
 c.fillStyle='#594443';c.fillRect(x-2,y-h*.14,4,h*.14);c.fillStyle=color;for(let k=0;k<3;k++){const top=y-h+k*h*.23,half=h*(.19+k*.06);c.beginPath();c.moveTo(x,top);c.lineTo(x+half,top+h*.5);c.lineTo(x-half,top+h*.5);c.closePath();c.fill()}
}
function person(c,x,y,color,scale=1,seated=false){
 c.save();c.translate(x,y);c.scale(scale,scale);c.fillStyle='#352535';c.fillRect(-5,-28,10,10);c.fillRect(-6,-24,3,13);c.fillRect(4,-24,3,13);c.fillStyle='#ebc7ae';c.fillRect(-3,-25,7,7);c.fillStyle='#411f30';c.fillRect(-1,-23,1,1);c.fillRect(2,-23,1,1);c.fillStyle=color;c.fillRect(-5,-17,11,12);c.fillStyle='#efc8b7';c.fillRect(-7,-12,3,5);c.fillRect(6,-12,3,5);c.fillStyle='#552d46';c.fillRect(-3,-5,3,seated?4:6);c.fillRect(2,-5,3,seated?4:6);c.fillStyle='#eadbbf';c.fillRect(-4,seated?-2:1,5,2);c.fillRect(2,seated?-2:1,5,2);c.restore();
}
function doorEnding(c,t) {
 const loop=t%7;
 const press=loop>1.1&&loop<3.45?Math.pow(Math.max(0,Math.sin((loop-1.1)*Math.PI*2.6)),5):0;
 const denied=loop>=3.4;
 c.fillStyle='#c9dfdd';c.fillRect(0,89,240,21);
 c.fillStyle='#adccd5';c.fillRect(0,96,240,14);
 // Warm shop windows and gifts stand directly behind the locked glass.
 c.fillStyle='#354d5b';c.fillRect(108,17,132,75);
 c.fillStyle='#b77a74';c.fillRect(102,17,138,10);
 c.fillStyle='#eecba0';c.fillRect(112,30,124,57);
 c.fillStyle='#3b505c';c.fillRect(142,31,8,58);
 for(let i=0;i<6;i++)box(c,155+(i%3)*25,64+Math.floor(i/3)*14,19,13,['#aa5671','#628875','#ad8654'][i%3],t+i);
 c.fillStyle='#516d7e';c.fillRect(113,30,29,59);
 c.fillStyle='#a9c4c583';c.fillRect(116,33,23,52);
 c.strokeStyle='#e0e7d482';c.beginPath();c.moveTo(118,67);c.lineTo(135,46);c.stroke();
 c.fillStyle='#edbd78';c.fillRect(134,61,4,9);
 c.fillStyle='#e6dbbc';c.fillRect(108,87,132,4);
 c.fillStyle='#36424c';c.fillRect(95,47,14,27);
 c.fillStyle=denied?'#d76778':'#7ecfc3';c.fillRect(97,49,10,11);
 c.fillStyle='#213542';
 for(const [x,y] of [[98,50],[103,50],[98,55],[102,54],[104,57]])c.fillRect(x,y,2,2);
 c.fillStyle=press>.45?'#fff2a1':'#c3a4a0';c.fillRect(100,64,4,4);
 if(press>.45){
  c.strokeStyle='#ffe298';c.lineWidth=1;
  c.beginPath();c.arc(102,66,8+press*5,-2,2);c.stroke();
 }
 // His other hand keeps the paper number visible throughout the loop.
 const x=loop<1.1?49+loop*16:67;
 c.save();c.translate(x,91);
 c.fillStyle='#425365';c.fillRect(-10,-5,10,6);c.fillRect(3,-5,11,6);
 c.fillStyle='#876889';c.fillRect(-10,-28,23,25);
 c.fillStyle='#d9d6ce';c.fillRect(-11,-45,21,15);
 c.fillStyle='#eac5a9';c.fillRect(-6,-40,16,12);c.fillRect(-3,-27,11,4);
 c.strokeStyle='#584b58';c.lineWidth=1.5;c.strokeRect(2,-39,8,5);c.fillRect(4,-37,2,2);
 c.fillStyle='#acc5c8';c.fillRect(-10,-28,22,4);c.fillRect(-9,-27,5,13);
 c.strokeStyle='#b694ac';c.lineWidth=5;c.beginPath();c.moveTo(10,-22);c.lineTo(19+press*13,-21-press*4);c.stroke();
 c.fillStyle='#eac5a9';c.fillRect(18+press*13,-24-press*4,5,5);
 c.fillStyle='#fff0cb';c.fillRect(-21,-23,16,12);
 c.fillStyle='#95566c';c.font='6px monospace';c.textAlign='center';c.fillText('1225',-13,-15);
 c.strokeStyle='#745b58';c.lineWidth=2;c.beginPath();c.moveTo(-19,-12);c.lineTo(-21,3);c.stroke();
 c.restore();
 c.fillStyle='#253d4b';c.fillRect(153,36,79,19);
 c.fillStyle='#c4ead9';c.textAlign='center';c.font='7px sans-serif';
 c.fillText(denied?'服务无障碍率 100%':'扫码取礼',192,48);
 if(denied){c.font='bold 13px sans-serif';c.fillStyle='#ffbfad';c.fillText('×',102,43)}
}

function stuckClock(c,t) {
 tree(c,39,93,61,'#50596a');tree(c,201,93,61,'#50596a');
 c.fillStyle='#9e6956';c.fillRect(113,76,14,18);
 c.fillStyle='#65454c';c.fillRect(97,92,46,5);
 c.save();c.translate(120,48);
 for(const [radius,color] of [[39,'#382e42'],[36,'#c0966a'],[32,'#f3d7a1'],[29,'#4b3b52']]){
  c.fillStyle=color;c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.fill();
 }
 for(let i=0;i<12;i++){
  c.save();c.rotate(i*Math.PI/6);
  c.fillStyle=i%3===0?'#ffe4a8':'#c39d83';c.fillRect(-1,-27,2,i%3===0?5:3);c.restore();
 }
 c.strokeStyle='#ffe0a1';c.lineWidth=3;c.beginPath();c.moveTo(-12,7);c.lineTo(0,0);c.lineTo(-6,-21);c.stroke();
 // The thin hand winds up, hits the brass stopper and springs back.
 const cycle=t%1.55, hit=.82;
 const eased=Math.min(1,cycle/hit)**2;
 const recoil=cycle<hit?0:Math.min(1,(cycle-hit)/.42);
 const swing=.945;
 const angle=-.98+swing*(eased-Math.sin(recoil*Math.PI/2));
 c.save();c.rotate(angle);
 c.strokeStyle='#fb8d91';c.lineWidth=2;c.beginPath();c.moveTo(0,6);c.lineTo(0,-25);c.stroke();
 c.restore();
 c.fillStyle='#f2ac68';c.fillRect(-1,-26,6,8);
 c.fillStyle='#936047';c.fillRect(1,-24,2,4);
 if(cycle>=hit&&cycle<hit+.2){
  const n=(cycle-hit)/.2;c.strokeStyle='#fff2af';c.lineWidth=1.5;
  c.beginPath();c.moveTo(5+n*8,-27-n*6);c.lineTo(10+n*8,-31-n*6);
  c.moveTo(-5-n*6,-27-n*6);c.lineTo(-9-n*6,-32-n*6);c.stroke();
 }
 c.fillStyle='#fed7a4';c.beginPath();c.arc(0,0,3.5,0,Math.PI*2);c.fill();
 c.restore();
}
export function drawTale(c,id,t){
 c.clearRect(0,0,240,110);const g=c.createLinearGradient(0,0,0,110);const skies=[['#172e4a','#614954'],['#391d4c','#aa5551'],['#152e40','#536b75'],['#3d2532','#926647'],['#202444','#655779'],['#442239','#914560'],['#163649','#627f91'],['#393049','#88765f']];g.addColorStop(0,skies[id][0]);g.addColorStop(1,skies[id][1]);c.fillStyle=g;c.fillRect(0,0,240,110);c.fillStyle='#d4b8b532';c.fillRect(0,93,240,17);c.lineWidth=2;
 if(id===0){tree(c,77,93,69,'#343344');if(!shopCanvasCharacter(c,0,149,90,.63,'worried'))person(c,149,90,'#7c657c',1);c.fillStyle='#706a76';c.fillRect(94,90,15,4);c.strokeStyle='#898088';c.strokeRect(119,66,14,14)}
 if(id===1){c.strokeStyle='#b07983';c.beginPath();c.ellipse(120,75,65,13,0,0,Math.PI*2);c.stroke();c.fillStyle='#cfa16f';c.fillRect(118,18,4,68);c.fillStyle='#83414e';c.beginPath();c.moveTo(41,35);c.lineTo(120,7);c.lineTo(199,35);c.closePath();c.fill();for(let i=0;i<4;i++){const x=120+Math.sin(t*.8+i*Math.PI/2)*59;box(c,x-9,60+Math.cos(t*.8+i*Math.PI/2)*10,18,19,['#a66d83','#5a7c7b'][i%2],t)}}
 if(id===2){c.strokeStyle='#8c6574';c.strokeRect(58,23,122,63);c.fillStyle='#392c3f';c.fillRect(64,28,110,48);c.fillStyle='#c59a98';c.font='13px monospace';c.textAlign='center';c.fillText('SOLD OUT',119,52);if(!shopCanvasCharacter(c,4,34,95,.63,'worried'))person(c,34,95,'#697888',1);c.strokeStyle='#a0a0ad';c.beginPath();c.moveTo(182,63);c.lineTo(198,80);c.lineTo(222,80);c.lineTo(228,61);c.lineTo(185,61);c.stroke()}
 if(id===3){c.fillStyle='#332f3b';c.fillRect(30,39,175,47);for(let i=0;i<5;i++){c.fillStyle='#b19177';c.fillRect(45+i*31,48,9,24);c.fillRect(41+i*31,48,17,6)}c.fillStyle='#a9928a';c.fillRect(20,85,204,8);for(let i=0;i<10;i++){c.fillStyle='#3f303b';c.fillRect((i*27+t*19)%235,86,8,6)}c.fillStyle='#7c435d';c.fillRect(169,11,20,29);c.fillStyle='#bb7d8550';for(let i=0;i<4;i++)c.fillRect(171+Math.sin(t+i)*8,5-i*7-(t*9%8),17,5)}
 if(id===4){c.fillStyle='#8a788c';c.fillRect(79,19,81,53);c.fillStyle='#293240';c.fillRect(84,24,71,41);c.strokeStyle='#9e7591';c.beginPath();c.moveTo(97,39);c.lineTo(141,39);c.moveTo(97,49);c.lineTo(133,49);c.stroke();c.fillStyle='#bc99a0';c.fillRect(104,74,30,4);if(!shopCanvasCharacter(c,3,55,99,.63,'worried'))person(c,55,99,'#a07993',1);if(!shopCanvasCharacter(c,1,184,99,.63,'neutral'))person(c,184,99,'#956e8d',1)}
 if(id===5){box(c,103,38,36,40,'#9a5775',t);for(let i=0;i<6;i++){c.fillStyle='#bd8f76';c.fillRect(30+i*36,62,5,31)}c.strokeStyle='#ca9ca2';c.beginPath();c.moveTo(32,69);c.bezierCurveTo(92,92,146,92,212,69);c.stroke();c.fillStyle='#efd3ae';c.font='12px monospace';c.textAlign='center';c.fillText('VIP ONLY',120,20)}
 if(id===6)doorEnding(c,t);
 if(id===7)stuckClock(c,t);
 // Moving details carry each miniature's story even with the captions hidden.
 c.save();
 if(id===0){const y=61+Math.sin(t*2)*2;c.fillStyle='#3e4945';c.fillRect(128,y,16,22);c.fillStyle='#cde6b5';c.fillRect(130,y+2,12,5);for(let n=0;n<9;n++){c.fillStyle=n===Math.floor(t*3)%9?'#ffc668':'#93aaa1';c.fillRect(131+n%3*4,y+10+Math.floor(n/3)*3,2,2)}}
 if(id===1){for(let n=0;n<15;n++){c.fillStyle=(n+Math.floor(t*4))%3?'#ffe39f':'#e88ea8';c.fillRect(44+n*10.5,34,3,3)}c.fillStyle='#ffde91';c.font='bold 10px monospace';c.fillText('×2',178,58+Math.sin(t*2)*3)}
 if(id===2){c.fillStyle='#e5b39b';for(let n=0;n<6;n++)c.fillRect(64,23+n*5+5*Math.sin(t),110,2);c.fillStyle='#fff0bd';c.fillRect(192+Math.sin(t)*7,85,4,4)}
 if(id===3){for(let n=0;n<5;n++)box(c,(n*48+t*19)%240-9,74,12,11,'#be865c',t)}
 if(id===4){const x=60+(t*.24%1)*99;c.globalAlpha=1-(t*.24%1);c.fillStyle='#ffe5cd';c.fillRect(x,46,16,11);c.strokeStyle='#a56a79';c.beginPath();c.moveTo(x,46);c.lineTo(x+8,52);c.lineTo(x+16,46);c.stroke()}
 if(id===5){for(let n=0;n<6;n++){const x=15+n*39,y=90-(t*14+n*13)%67;c.fillStyle='#982e58';c.fillRect(x,y,21,11);c.fillStyle='#ffe1cf';c.font='9px monospace';c.fillText('♥',x+10,y+9)}}
 c.restore();
 c.fillStyle='#efd9cf60';for(let i=0;i<20;i++){const x=(i*37+t*(3+i%3))%240,y=(i*23+t*(9+i%5))%110;c.fillRect(x,y,1.5,1.5)}
}
export function mountHorror(el,ctx){
 const recipientName=getRecipient(ctx.state)||'你';
 el.innerHTML=`<section class="horror-scene" aria-label="圣诞恐惧隐藏结局"><canvas id="horror-world" aria-label="${esc(recipientName)}坐在礼物山上，八种失败的景象在山下循环"></canvas><div class="horror-vignette-shade"></div><div class="horror-commerce" aria-hidden="true"><i style="--receipt-i:0">GIFT / SOLD</i><i style="--receipt-i:1">LOVE · 00:00</i><i style="--receipt-i:2">ORDER #1225</i><i style="--receipt-i:3">ALL MINE</i><i style="--receipt-i:4">GIFT / SOLD</i><i style="--receipt-i:5">LOVE · 00:00</i><i style="--receipt-i:6">ORDER #1225</i><i style="--receipt-i:7">ALL MINE</i><i style="--receipt-i:8">GIFT / SOLD</i><i style="--receipt-i:9">LOVE · 00:00</i><i style="--receipt-i:10">ORDER #1225</i><i style="--receipt-i:11">ALL MINE</i><i style="--receipt-i:12">GIFT / SOLD</i><i style="--receipt-i:13">LOVE · 00:00</i></div><header class="horror-title"><div class="horror-kicker">ALL GIFTS BELONG TO YOU · 8 / 8</div><h1>圣诞恐惧<span>Christmas Horror.</span></h1><p>${HORROR_COPY}</p><button class="touchable ending-medallion" data-keepsake="glitch" data-motion="turn" data-asset="blood-moon" aria-label="扰动血月信号" title="扰动血月信号"><img src="assets/art16/blood-moon.svg" alt=""></button></header><div class="horror-tales">${BAD_ENDINGS.map((e,i)=>`<figure class="horror-tale" aria-label="${TALES[i]}"><canvas data-tale="${i}" width="240" height="110" aria-hidden="true"></canvas><figcaption><small>0${i+1} / ${e.direction==='low'?'被遗忘':'过度迎合'}</small><span>${e.title}</span></figcaption></figure>`).join('')}</div><button class="wallpaper-home" id="horror-home">‹ 回到主页</button><button class="wallpaper-music horror-music" id="horror-music">♫ 音乐</button><div class="horror-caption">爱被明码标价 · ALL I WANT FOR CHRISTMAS IS MINE</div></section>`;
 const canvas=el.querySelector('#horror-world'),c=canvas.getContext('2d'),music=el.querySelector('#horror-music'),title=el.querySelector('.horror-title'),tales=el.querySelector('.horror-tales');
 const miniature=[...el.querySelectorAll('[data-tale]')].map(n=>n.getContext('2d'));let width=innerWidth,height=innerHeight,raf,alive=true,start=performance.now(),titleBottom=210,talesTop=height-180;
 const gifts=Array.from({length:109},(_,i)=>({color:['#7c354a','#37636a','#8d6b55','#7b5177','#62683f','#a2535f'][i%6],phase:i*.63}));
 function resize(){width=innerWidth;height=innerHeight;const dpr=Math.min(2,devicePixelRatio||1);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);c.setTransform(dpr,0,0,dpr,0,0);titleBottom=title.getBoundingClientRect().bottom;talesTop=tales.getBoundingClientRect().top}
 function draw(now){if(!alive)return;const t=(now-start)/1000;c.clearRect(0,0,width,height);
  const illustration=artImage('horror-mountain.png');if(illustration){const ratio=Math.max(width/illustration.naturalWidth,height/illustration.naturalHeight),iw=illustration.naturalWidth*ratio,ih=illustration.naturalHeight*ratio;c.drawImage(illustration,(width-iw)/2,(height-ih)/2,iw,ih);const shade=c.createLinearGradient(0,0,0,height);shade.addColorStop(0,'#140e2599');shade.addColorStop(.45,'#2a10230a');shade.addColorStop(1,'#130d28b3');c.fillStyle=shade;c.fillRect(0,0,width,height)}else{
  const sky=c.createLinearGradient(0,0,0,height);sky.addColorStop(0,'#0f1020');sky.addColorStop(.52,'#4a1e35');sky.addColorStop(1,'#211b2e');c.fillStyle=sky;c.fillRect(0,0,width,height);
  const base=Math.max(talesTop+10,titleBottom+100),available=base-titleBottom,actorScale=Math.min(3.4,Math.max(1.1,available/105)),peak=titleBottom+actorScale*29+40,hillH=Math.max(25,base-peak),half=Math.min(width*.47,hillH*1.45),unit=hillH/8.4;
  c.save();c.globalAlpha=.3;c.fillStyle='#cb677f';c.beginPath();c.arc(width*.73,peak+hillH*.2,Math.min(60,width*.11),0,Math.PI*2);c.fill();c.fillStyle='#301b32';c.beginPath();c.arc(width*.73+14,peak+hillH*.2-9,Math.min(57,width*.1),0,Math.PI*2);c.fill();c.restore();
  for(let i=0;i<9;i++){const x=width*(i/8),yy=base+20-Math.sin(i*1.7)*17;tree(c,x,yy,75+(i%4)*15,'#162331')}
  const halo=c.createRadialGradient(width/2,peak+25,5,width/2,peak+hillH*.4,Math.max(160,hillH));halo.addColorStop(0,'#e4a57526');halo.addColorStop(1,'#d86e8000');c.fillStyle=halo;c.fillRect(0,Math.max(0,peak-hillH),width,height);
  c.fillStyle='#2b172d';c.beginPath();c.moveTo(width/2,peak);c.lineTo(width/2+half,base+20);c.lineTo(width/2-half,base+20);c.closePath();c.fill();
  let index=0;for(let row=0;row<8;row++){const count=15-row*2,span=half*(1-row/8),boxW=span*2/count,yy=base-row*unit;for(let j=0;j<count;j++){const item=gifts[index++%gifts.length],x=width/2-span+j*boxW,h=unit*(.81+(j%3)*.11);box(c,x+1,yy-h,boxW-2,h,item.color,t+item.phase)}}
  const crownY=peak-unit*.2;box(c,width/2-22,crownY+5,44,18,'#85455c',t);person(c,width/2,crownY+5+Math.sin(t*.9)*1.2,'#cc8caa',actorScale,true);
  c.fillStyle='#e3b86c';const cx=width/2,cy=crownY+5-29*actorScale;c.beginPath();c.moveTo(cx-9,cy);c.lineTo(cx-11,cy-8);c.lineTo(cx-3,cy-4);c.lineTo(cx,cy-13);c.lineTo(cx+4,cy-4);c.lineTo(cx+12,cy-8);c.lineTo(cx+9,cy);c.closePath();c.fill();
  c.fillStyle='#f6d8ba';c.font='11px Georgia';c.textAlign='center';drawColoredText(c,recipientName,cx,cy-21,{theme:'blood',whole:true});
  for(let i=0;i<10;i++){const a=i*Math.PI/5+t*.07,r=half*.75+Math.sin(i+t*.2)*10,x=width/2+Math.cos(a)*r,y=peak+hillH*.5+Math.sin(a)*hillH*.33;c.fillStyle='#cf9a6b88';c.fillRect(x,y,2,2)}
  }
  for(let i=0;i<95;i++){const xx=((i*81.73+t*(3+i%4))%width+width)%width,yy=(i*37.61+t*(15+i%9*3))%height;c.fillStyle=i%5?'#fff3e34d':'#e49d9480';c.fillRect(xx,yy,i%5?1.5:2.5,i%5?2:3)}
  miniature.forEach((cc,id)=>drawTale(cc,id,t));const label=ctx.isMusicAudible()?'♫ 暂停音乐':'♫ 开启音乐';if(music.textContent!==label)music.textContent=label;raf=requestAnimationFrame(draw);
 }
 el.querySelector('#horror-home').onclick=()=>ctx.navigate('home');music.onclick=()=>ctx.isMusicAudible()?ctx.toggleMusic():ctx.setMusic('horror',true);
 window.addEventListener('resize',resize);resize();document.fonts?.ready.then(()=>{if(alive)resize()});raf=requestAnimationFrame(draw);
 return()=>{alive=false;cancelAnimationFrame(raf);window.removeEventListener('resize',resize)};
}
