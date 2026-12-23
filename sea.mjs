import {drawColoredText} from './colored-words.mjs?v=61';
import {drawArt} from './world-art.mjs?v=61';
export const SEA_CONFIG={flow:225,boostFlow:550,obstacleSpeed:175,boostMultiplier:2.35,rockInterval:1.85,shieldDuration:3,vortexInterval:.825,bubbleInterval:.7,giftInterval:6.7};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function createSeaState(){return{x:250,y:166,dir:-1,vx:0,rebound:0,hull:3,distance:900,time:0,shield:0,bubble:0,spin:0,spinAngle:0,hitDelay:0,flowOffset:0,particles:[],rings:[],impacts:[],objects:[],flash:0,shake:0,running:false,finished:false,dead:false,timers:{rock:1.1,vortex:.9,bubble:1.3,gift:4.3},spawned:{rock:0,vortex:0,bubble:0,gift:0}}}
function spray(s,x,y,kind,count,random=Math.random){
 const colors=kind==='stone'?['#646f75','#b6b4a6','#d0c8b3','#83959c']:kind==='bubble'?['#bcece7','#e2d8ff','#fff7c9']:['#a0f7eb','#e2c8ff','#fff4b7','#ffffff','#8acdf2'];
 for(let i=0;i<count;i++){const angle=random()*Math.PI*2,speed=45+random()*(kind==='pickup'?220:160);s.particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-40,life:.4+random()*.75,max:1.15,size:2+random()*5,color:colors[i%colors.length],kind})}
 s.rings.push({x,y,r:5,life:.6,max:.6,color:kind==='stone'?'#e5fdf2':'#a6fae9'});
}
export function resolveSeaCollision(s,o,random=Math.random){
 const events=[];o.hit=true;
 if(o.type==='gift'){s.shield=SEA_CONFIG.shieldDuration;s.bubble=0;s.spin=0;s.flash=.3;s.shake=.12;spray(s,s.x,s.y,'pickup',80,random);for(let i=0;i<3;i++)s.rings.push({x:s.x,y:s.y,r:10+i*12,life:.8,max:.8,color:i%2?'#f5d9ff':'#a4fff1'});events.push('收到圣诞包裹！水晶 Crystal 护盾与加速，持续 3 秒。');return events}
 if(s.shield>0){s.impacts.push({x:o.x,y:o.y,type:o.type,life:.65});if(o.type==='rock'){spray(s,o.x,o.y,'stone',28,random);spray(s,o.x,o.y,'crystal',35,random);s.shake=.18;s.flash=.15;events.push('水晶撞击！礁石碎成星屑 ✦')}else spray(s,o.x,o.y,o.type==='bubble'?'bubble':'crystal',28,random);return events}
 if(s.hitDelay>0)return events;
 if(o.type==='vortex'){s.spin=2.2;s.bubble=0;s.hitDelay=2.3;events.push('卷进旋涡了！原地转几圈，马上就能继续追。')}
 else if(o.type==='bubble'){s.bubble=1.8;s.hitDelay=1.9;spray(s,s.x,s.y,'bubble',12,random);events.push('被泡泡困住啦，等一小会儿就能挣脱。')}
 else if(o.type==='rock'){s.hull--;s.vx=(Math.sign(s.x-o.x)||-s.dir)*205;s.rebound=.23;s.hitDelay=1.6;s.shake=.3;s.flash=.2;spray(s,o.x,o.y,'stone',12,random);events.push('撞到礁石！游艇被弹开，损失 1 点完整度。')}
 return events;
}
export function stepSea(s,dt,random=Math.random){
 if(!s.running)return[];const events=[];s.time+=dt;
 for(const field of ['shield','bubble','spin','hitDelay','flash','shake'])s[field]=Math.max(0,s[field]-dt);
 const boost=s.shield>0?SEA_CONFIG.boostMultiplier:1;
 s.flowOffset=(s.flowOffset-dt*(s.shield>0?SEA_CONFIG.boostFlow:SEA_CONFIG.flow))%560;
 if(s.spin>0)s.spinAngle+=dt*15;
 s.rebound=Math.max(0,s.rebound-dt);
 if(s.spin>0)s.vx=0;
 else if(s.rebound===0){
  const target=s.dir*(s.bubble>0?10:150);
  s.vx+=(target-s.vx)*(1-Math.exp(-4.5*dt));
 }
 const nextX=s.x+s.vx*dt;
 s.x=clamp(nextX,45,455);
 if(s.x!==nextX)s.vx=0;
 s.distance=Math.max(0,s.distance-dt*(s.spin>0?0:s.bubble>0?3:s.shield>0?34:20));
 for(const type of ['rock','vortex','bubble','gift']){
  s.timers[type]-=dt;if(s.timers[type]<=0){const near=s.x+(random()-.5)*85;const x=type==='gift'?clamp(near,52,448):55+random()*390;s.objects.push({x,y:585,type});s.spawned[type]++;s.timers[type]+=SEA_CONFIG[type+'Interval']*(.9+random()*.2)}
 }
 for(const o of s.objects){o.y-=dt*SEA_CONFIG.obstacleSpeed*boost*(o.type==='gift'?.9:1);if(!o.hit&&Math.hypot(o.x-s.x,o.y-s.y)<(o.type==='gift'?39:29))events.push(...resolveSeaCollision(s,o,random))}
 s.objects=s.objects.filter(o=>o.y>-45&&!o.hit);
 if(s.shield>0){for(let i=0;i<2;i++)s.particles.push({x:s.x+(random()-.5)*28,y:s.y-18,vx:(random()-.5)*25,vy:-150-random()*200,life:.45,max:.45,size:1+random()*3,color:['#c9fff5','#f0d0ff','#fff3af'][i%3],kind:'trail'})}
 for(const hit of s.impacts)hit.life-=dt;s.impacts=s.impacts.filter(hit=>hit.life>0);
 for(const p of s.particles){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.kind==='stone')p.vy+=140*dt}s.particles=s.particles.filter(p=>p.life>0);
 for(const r of s.rings){r.life-=dt;r.r+=dt*150}s.rings=s.rings.filter(r=>r.life>0);
 if(s.hull<=0){s.running=false;s.dead=true;events.push('游艇需要修理了。再试一次，我们能追上他。')}
 if(s.distance<=0){s.running=false;s.finished=true}
 return events;
}

function crystal(c,x,y,size,angle=0){c.save();c.translate(x,y);c.rotate(angle);const image=drawArt(c,'crystal.svg',-size,-size,size*2,size*2);c.restore();if(image)return;c.save();c.translate(x,y);c.rotate(angle);c.beginPath();c.moveTo(0,-size);c.lineTo(size*.65,-size*.3);c.lineTo(size*.8,size*.25);c.lineTo(0,size);c.lineTo(-size*.8,size*.25);c.lineTo(-size*.65,-size*.3);c.closePath();c.fillStyle='#9ce8e5';c.fill();c.strokeStyle='#e7fff0';c.lineWidth=1.5;c.stroke();c.beginPath();c.moveTo(0,-size);c.lineTo(size*.18,size*.12);c.lineTo(0,size);c.moveTo(-size*.65,-size*.3);c.lineTo(size*.18,size*.12);c.lineTo(size*.65,-size*.3);c.stroke();c.restore()}

export function drawSea(c,s){
 c.save();if(s.shake>0)c.translate(Math.sin(s.time*95)*s.shake*10,Math.cos(s.time*81)*s.shake*7);
 const bg=c.createLinearGradient(0,0,500,560);bg.addColorStop(0,'#42788a');bg.addColorStop(1,'#6d9da2');c.fillStyle=bg;c.fillRect(-10,-10,520,580);
 // Every row scrolls upward. A shield accelerates both the water and every obstacle.
 for(let r=0;r<22;r++)for(let q=0;q<8;q++){const xx=q*73+(r%2)*25+Math.sin(s.time*.7+r)*7,yy=((r*32+s.flowOffset)%560+560)%560;c.strokeStyle=(r+q)%3?'#a0ccc060':'#335c7750';c.lineWidth=s.shield>0?2:1.5;c.beginPath();c.moveTo(xx,yy);c.lineTo(xx+3,yy-(s.shield>0?45:14));c.stroke();if((r+q)%4===0){c.fillStyle='#c1dbcf60';c.fillRect(xx+9,yy,14,2)}}
 for(let layer=0;layer<3;layer++)for(let i=0;i<14;i++){const yy=((i*49+s.flowOffset*(.55+layer*.35))%560+560)%560,xx=(i*83+layer*91)%480;c.strokeStyle=['#e5f5de25','#99d6d03a','#c5def330'][layer];c.lineWidth=1+layer*.7;c.beginPath();c.ellipse(xx,yy,22+layer*8,3+layer,Math.sin(i+s.time)*.1,0,Math.PI);c.stroke()}
 c.fillStyle='#ddcda5';c.fillRect(0,0,20,560);c.fillRect(480,0,20,560);c.fillStyle='#73927c';c.fillRect(0,0,12,560);c.fillRect(488,0,12,560);
 if(s.shield>0){for(let ghost=1;ghost<=4;ghost++){c.save();c.globalAlpha=.13*(1-ghost/5);drawArt(c,'yacht.svg',s.x-22-s.dir*ghost*7,s.y-36-ghost*19,44,66);c.restore()}for(let i=0;i<14;i++){const yy=((i*69+s.flowOffset*2)%560+560)%560,xx=25+(i*73)%450;c.strokeStyle=i%2?'#d7ccf770':'#d1fff170';c.lineWidth=1.5;c.beginPath();c.moveTo(xx,yy);c.lineTo(xx,yy-45-i%4*9);c.stroke()}}
 const sx=250+Math.sin(s.time*.8)*125,sy=485;const seaSleigh=drawArt(c,'sleigh.svg',sx-65,sy-38,130,58);if(!seaSleigh){c.fillStyle='#b3394c';c.fillRect(sx-24,sy,48,10);c.fillStyle='#efdcb3';c.fillRect(sx-20,sy+10,45,3);c.fillStyle='#bc4254';c.fillRect(sx-9,sy-23,18,21);c.fillStyle='#f6ebd6';c.fillRect(sx-8,sy-12,17,11);c.fillStyle='#e3b99b';c.fillRect(sx-6,sy-21,12,9);c.fillStyle='#a88251';c.fillRect(sx+11,sy-14,14,14);c.fillStyle='#f7e9be';c.textAlign='center';c.font='10px monospace';c.fillText('SANTA',sx,sy+29);}
 for(let i=0;i<5;i++){const yy=s.y-34-i*14-((s.time*35)%14);c.strokeStyle='#e8fff1'+(i%2?'77':'44');c.lineWidth=s.shield>0?3:1.5;c.beginPath();c.ellipse(s.x-s.vx*i*.022,yy,12+i*4,2+i,0,Math.PI,Math.PI*2);c.stroke()}
 for(const o of s.objects){
  if(o.type==='rock'&&drawArt(c,'rock.svg',o.x-25,o.y-27,50,50))continue;
  if(o.type==='vortex'){c.save();c.translate(o.x,o.y);c.rotate(s.time*2);const drawn=drawArt(c,'vortex.svg',-29,-29,58,58);c.restore();if(drawn)continue}
  if(o.type==='bubble'){c.save();c.translate(o.x,o.y);c.scale(1+Math.sin(s.time*4)*.06,1-Math.sin(s.time*4)*.06);const drawn=drawArt(c,'bubble.svg',-24,-24,48,48);c.restore();if(drawn)continue}
  if(o.type==='gift'&&drawArt(c,'gift.svg',o.x-20,o.y-21,40,40)){crystal(c,o.x,o.y-26,8,s.time);continue}
  if(o.type==='rock'){c.fillStyle='#526a73';c.beginPath();c.moveTo(o.x-19,o.y+13);c.lineTo(o.x-12,o.y-12);c.lineTo(o.x+2,o.y-20);c.lineTo(o.x+20,o.y+11);c.closePath();c.fill();c.fillStyle='#8f9b99';c.fillRect(o.x-7,o.y-8,9,10);c.strokeStyle='#bad6ce';c.lineWidth=1;c.beginPath();c.ellipse(o.x,o.y+14,24,6,0,0,Math.PI*2);c.stroke()}
  if(o.type==='vortex'){c.save();c.translate(o.x,o.y);c.rotate(s.time*2);for(let i=0;i<4;i++){c.strokeStyle=i%2?'#c2e1d680':'#295e78';c.lineWidth=3;c.beginPath();c.ellipse(0,0,24-i*5,15-i*2,i*.4,0,Math.PI*1.65);c.stroke()}c.restore()}
  if(o.type==='bubble'){const glow=c.createRadialGradient(o.x-6,o.y-6,1,o.x,o.y,21);glow.addColorStop(0,'#e3fce46b');glow.addColorStop(1,'#afa4ee45');c.fillStyle=glow;c.beginPath();c.arc(o.x,o.y,20,0,Math.PI*2);c.fill();c.strokeStyle='#d8edf0';c.lineWidth=2;c.stroke();c.strokeStyle='#f5d3ef';c.beginPath();c.arc(o.x,o.y,16,3.7,5.1);c.stroke();c.fillStyle='#e9fff2';c.fillRect(o.x-9,o.y-11,5,4)}
  if(o.type==='gift'){c.save();c.shadowColor='#fcdf98';c.shadowBlur=16;c.fillStyle='#bd4f65';c.fillRect(o.x-13,o.y-12,26,25);c.fillStyle='#f3d59a';c.fillRect(o.x-3,o.y-12,6,25);c.fillRect(o.x-13,o.y-5,26,5);c.restore();crystal(c,o.x,o.y-22,9,Math.sin(s.time)*.2);c.fillStyle='#fff2c0';c.font='16px serif';c.fillText('✦',o.x+24,o.y-10)}
 }
 if(s.shield>0){c.save();c.translate(s.x,s.y);c.rotate(s.time*1.2);c.shadowColor='#acf6ed';c.shadowBlur=22;c.strokeStyle='#b7fff0';c.lineWidth=3;c.beginPath();c.moveTo(0,-43);c.lineTo(36,-15);c.lineTo(31,28);c.lineTo(0,44);c.lineTo(-31,28);c.lineTo(-36,-15);c.closePath();c.stroke();c.fillStyle='#9fe9ec18';c.fill();c.restore();for(let i=0;i<4;i++){const a=s.time*2+i*Math.PI/2;crystal(c,s.x+Math.cos(a)*42,s.y+Math.sin(a)*42,7,a)}}
 c.save();c.translate(s.x,s.y);c.rotate(s.spin>0?s.spinAngle:s.vx*.002);const yacht=drawArt(c,'yacht.svg',-22,-36,44,66);if(!yacht){c.fillStyle='#f4e9c7';c.beginPath();c.moveTo(-14,-27);c.lineTo(14,-27);c.lineTo(16,12);c.lineTo(0,32);c.lineTo(-16,12);c.closePath();c.fill();c.fillStyle='#b87f70';c.fillRect(-9,-11,18,17);c.fillStyle='#b2d6d0';c.fillRect(-7,6,14,7);c.fillStyle='#e7c199';c.fillRect(-7,-7,5,5);c.fillRect(3,-7,5,5);c.strokeStyle='#d5ece0';c.lineWidth=s.shield>0?4:2;c.beginPath();c.moveTo(-12,-29);c.lineTo(-24,-(s.shield>0?75:45));c.moveTo(12,-29);c.lineTo(24,-(s.shield>0?75:45));c.stroke()}c.restore();
 for(const hit of s.impacts){c.save();c.globalAlpha=hit.life/.65;c.translate(hit.x,hit.y);c.rotate((.65-hit.life)*2);drawArt(c,hit.type==='rock'?'rock.svg':hit.type==='bubble'?'bubble.svg':'vortex.svg',-26,-26,52,52);c.strokeStyle='#eafffc';c.lineWidth=2;c.beginPath();if(hit.type==='rock'){c.moveTo(-15,-20);c.lineTo(4,1);c.lineTo(-7,18);c.moveTo(4,1);c.lineTo(20,6)}else if(hit.type==='bubble'){c.scale(1+(.65-hit.life)*.7,1-(.65-hit.life)*.3);c.arc(0,0,24+(.65-hit.life)*32,0,Math.PI*2)}else{c.ellipse(0,0,28+(.65-hit.life)*30,15+(.65-hit.life)*15,hit.life*5,0,Math.PI*1.8)}c.stroke();c.restore()}
 if(s.bubble>0){c.strokeStyle='#e6f9ed';c.lineWidth=3;c.beginPath();c.arc(s.x,s.y,35,0,Math.PI*2);c.stroke()}
 for(const r of s.rings){c.globalAlpha=Math.max(0,r.life/r.max);c.strokeStyle=r.color;c.lineWidth=2;c.beginPath();c.arc(r.x,r.y,r.r,0,Math.PI*2);c.stroke()}c.globalAlpha=1;
 for(const p of s.particles){c.globalAlpha=clamp(p.life/p.max,0,1);c.fillStyle=p.color;if(p.kind==='stone'){c.save();c.translate(p.x,p.y);c.rotate(s.time*5);c.fillRect(-p.size,-p.size,p.size*2,p.size*1.6);c.restore()}else if(p.kind==='trail'){c.fillRect(p.x,p.y,p.size,12)}else{c.fillRect(p.x-p.size,p.y,p.size*2,1.5);c.fillRect(p.x,p.y-p.size,1.5,p.size*2)}}c.globalAlpha=1;
 if(s.flash>0){c.fillStyle=`rgba(211,255,244,${s.flash*.5})`;c.fillRect(0,0,500,560)}
 if(!s.running){c.fillStyle='#23444dba';c.fillRect(36,229,428,106);c.fillStyle='#fff1ce';c.font='20px Georgia';drawColoredText(c,s.finished?'追上了！水晶还在闪闪发光。':s.dead?'再试一次，我们能追上他。':'他的雪橇……怎么开到海上了？',250,273,{theme:'snow',maxWidth:400});c.font='12px monospace';drawColoredText(c,s.finished?'可以再玩一次，也可以直接去下一关。':s.dead?'点击「重新出航」':'点击「开始追赶」，一起出发。',250,307,{theme:'snow',maxWidth:400})}
 c.restore();
}

export function mountSea(el,ctx){
 el.innerHTML=`<div class="game-hud"><span>⚓ 游艇完整度 <strong id="hull">♥ ♥ ♥</strong></span><span>距离圣诞老人 <strong id="distance">900 m</strong></span><span id="sea-status">准备出航</span></div><div class="sea-frame"><canvas class="sea-canvas" id="sea" width="500" height="560" tabindex="0" aria-label="海上追逐，用左下或右下方向避开障碍"></canvas><div class="boost-label" id="boost-label" hidden>✦ CRYSTAL RUSH ✦</div></div><div class="sea-controls"><button class="secondary-button" id="sea-left">↙ 向左下航行</button><button class="primary-button" id="sea-start">开始追赶</button><button class="secondary-button" id="sea-right">向右下航行 ↘</button></div><p class="subtle-note">← / A 和 → / D 改变航向，转向后会继续滑行一小段 · 碰礁石会反弹并损失 1 点完整度 · 旋涡使你原地打转 · 泡泡会短暂困住你<br>拾取包裹，开启 3 秒水晶 Crystal 加速护盾 ◆，迎面撞碎礁石！</p>`;
 const canvas=el.querySelector('#sea'),c=canvas.getContext('2d');let s=createSeaState(),raf,last=0,alive=true;
 function hud(){el.querySelector('#hull').textContent=Array.from({length:3},(_,i)=>i<s.hull?'♥':'♡').join(' ');el.querySelector('#distance').textContent=Math.ceil(s.distance)+' m';el.querySelector('#sea-status').textContent=s.shield>0?'◆ 水晶加速 '+Math.ceil(s.shield)+'s':s.spin>0?'↻ 旋涡中打转':s.bubble>0?'○ 被泡泡困住':s.finished?'追上啦！':s.running?'↙ / ↘ 全速追赶':'准备出航';el.querySelector('#boost-label').hidden=s.shield<=0}
 function update(now){if(!alive||!s.running)return;const dt=Math.min(.04,(now-last)/1000||.016);last=now;const events=stepSea(s,dt);if(events.length){ctx.toast(events.at(-1));const text=events.at(-1);ctx.sound?.(text.includes('水晶')?'crystal':text.includes('旋涡')?'vortex':text.includes('泡泡')?'bubble':'shatter')};hud();drawSea(c,s);if(s.finished){el.querySelector('#sea-start').disabled=false;el.querySelector('#sea-start').textContent='再玩一次';ctx.burst('✧');ctx.complete('sea','追上了！圣诞老人掉下了一张乐谱，还有一条指向乐器房间的线索。');return}if(s.dead){el.querySelector('#sea-start').disabled=false;el.querySelector('#sea-start').textContent='重新出航';return}raf=requestAnimationFrame(update)}
 function start(){if(s.running)return;if(s.dead||s.finished)s=createSeaState();s.running=true;el.querySelector('#sea-start').disabled=true;last=performance.now();raf=requestAnimationFrame(update)}
 const setdir=d=>{if(s.dir!==d)ctx.sound?.('fly',.25);s.dir=d;if(!s.running)drawSea(c,s)};el.querySelector('#sea-start').onclick=start;el.querySelector('#sea-left').onclick=()=>setdir(-1);el.querySelector('#sea-right').onclick=()=>setdir(1);
 const keydown=e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName)||document.querySelector('.window-overlay'))return;if(['ArrowLeft','ArrowRight','a','d'].includes(e.key)){e.preventDefault();setdir(['ArrowLeft','a'].includes(e.key)?-1:1)}if(e.code==='Space'){e.preventDefault();start()}};window.addEventListener('keydown',keydown);hud();drawSea(c,s);return()=>{alive=false;s.running=false;cancelAnimationFrame(raf);window.removeEventListener('keydown',keydown)};
}
