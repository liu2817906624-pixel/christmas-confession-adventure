import {WALL_HALF,DOOR_HALF,FLASHLIGHT_RANGE,mazeWalls,flashlightSight,flashlightOutline} from './maze-light.mjs?v=61';
import {glide,laserState,laserTouches,drawLaser,crackedGlass,blizzardFlakes,umbrellaAim,umbrellaIntercept,drawUmbrella,advanceFlashlight,drawCrystalShield,drawCrystalBreak,drawChargeTrail,shieldIntercepts} from './battle-effects.mjs?v=61';
import {drawRoomProp,drawWalker,drawArt} from './world-art.mjs?v=61';
import {ROOM_NAMES} from './hidden-rules.mjs?v=61';
import {getRecipient,getSender} from './confession-config.mjs?v=61';

const neighbors=id=>[id%5? id-1:-1,id%5<4?id+1:-1,id>=5?id-5:-1,id<20?id+5:-1].filter(n=>n>=0);
const edge=(a,b)=>Math.min(a,b)*25+Math.max(a,b);
const room=p=>Math.floor(p.y/100)*5+Math.floor(p.x/100);
const center=id=>({x:(id%5)*100+50,y:Math.floor(id/5)*100+50});
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
export function route(from,to,closed){
 const queue=[from],prev=new Map([[from,null]]);
 for(const here of queue){if(here===to)break;for(const n of neighbors(here))if(!prev.has(n)&&!closed.has(edge(here,n))){prev.set(n,here);queue.push(n)}}
 if(!prev.has(to))return [];const path=[];for(let n=to;n!==from;n=prev.get(n))path.unshift(n);return path;
}
export function chooseDoors(random=Math.random){
 const closed=new Set(),degree=Array.from({length:25},(_,i)=>neighbors(i).length);
 const edges=degree.flatMap((_,a)=>neighbors(a).filter(b=>b>a).map(b=>[a,b,random()])).sort((a,b)=>a[2]-b[2]);
 for(const [a,b] of edges){if(degree[a]<=2||degree[b]<=2)continue;const k=edge(a,b);closed.add(k);if(route(a,b,closed).length){degree[a]--;degree[b]--}else closed.delete(k);if(closed.size===8)break}
 return closed;
}
function accessible(p,closed){
 if(p.x<6||p.y<6||p.x>494||p.y>494)return false;
 const col=Math.floor(p.x/100),row=Math.floor(p.y/100),x=p.x%100,y=p.y%100,id=row*5+col;
 if(x<WALL_HALF||x>100-WALL_HALF){if(Math.abs(y-50)>DOOR_HALF||closed.has(edge(id,id+(x<WALL_HALF?-1:1))))return false}
 if(y<WALL_HALF||y>100-WALL_HALF){if(Math.abs(x-50)>DOOR_HALF||closed.has(edge(id,id+(y<WALL_HALF?-5:5))))return false}
 return true;
}
const giftVertices=Array.from({length:8},(_,i)=>[i&1?1:-1,i&2?1:-1,i&4?1:-1]);
const giftFaces=[[0,1,3,2],[4,5,7,6],[0,4,6,2],[1,5,7,3],[0,1,5,4],[2,3,7,6]];
function drawRollingGift(c,gift){
 const {x,y,rollX,rollY}=gift;
 const hop=3*Math.abs(Math.sin(rollX+rollY));
 c.fillStyle='#10213180';c.beginPath();c.ellipse(x,y+14,16,5,0,0,2*Math.PI);c.fill();
 const cx=Math.cos(rollX),sx=Math.sin(rollX),cy=Math.cos(rollY),sy=Math.sin(rollY);
 const corners=giftVertices.map(([a,b,d])=>{
  const yy=b*cx-d*sx, z=b*sx+d*cx, depth=z*cy-a*sy, k=19/(1-depth*.12);
  return {x:x+(a*cy+z*sy)*k,y:y+yy*k-hop,z:depth};
 });
 const polygon=(points,color)=>{c.fillStyle=color;c.beginPath();points.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.fill()};
 const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
 giftFaces.map((face,i)=>({i,points:face.map(j=>corners[j])}))
  .sort((a,b)=>a.points.reduce((sum,p)=>sum+p.z,0)-b.points.reduce((sum,p)=>sum+p.z,0))
  .forEach(({i,points})=>{
   const [a,b,d,e]=points;
   polygon(points,['#992c4f','#da4860','#a02e3d','#f16672','#ad3e54','#f47e83'][i]);
   polygon([mix(a,b,.4),mix(a,b,.6),mix(e,d,.6),mix(e,d,.4)],'#f2c36f');
   polygon([mix(a,e,.39),mix(b,d,.39),mix(b,d,.61),mix(a,e,.61)],'#ffdf91');
  });
}
export const patterns=['十','X','米','Ⅱ','川','二','三'];
export function laserLines(i){
 const line=(angle,offset=0)=>({x:250-Math.sin(angle)*offset,y:250+Math.cos(angle)*offset,a:angle});
 const axes=[0,Math.PI/2],diags=[Math.PI/4,-Math.PI/4];
 if(i===9)return [-65,65].flatMap(d=>[line(0,d),line(Math.PI/2,d)]);
 if(i<3)return [axes,diags,[...axes,...diags]][i].map(a=>line(a));
 return (i===3||i===5?[-55,55]:[-85,0,85]).map(d=>line(i<5?Math.PI/2:0,d));
}
export function shuffleSnowAttacks(random=Math.random){
 const attacks=[0,1,2,3];
 for(let i=attacks.length-1;i>0;i--){
  const j=Math.floor(random()*(i+1));
  [attacks[i],attacks[j]]=[attacks[j],attacks[i]];
 }
 return attacks;
}
const GIFT_MAX_HP=200, UMBRELLA_MAX_HP=25, SANTA_MAX_HP=5, VOLLEY_PAUSE=3.3, DOOR_INTERVAL=2.1;
const GIFT_KNOCKBACK=330, CHARGED_KNOCKBACK=GIFT_KNOCKBACK*5;
const INFERNO_HP=10, BLOOD_SANTA_HP=5, BLOOD_BASE_SPEED=40, BLOOD_ACCELERATION=48;
const infernoRules='三位圣诞老人同时出场。冰面会打滑，房门随机开关。手电筒会消除雪花，照住驯鹿一秒可让它掉头；持续照住血月圣诞老人两秒可使他受伤眩晕。小心礼盒蓄力冲刺。引雪花打爆礼盒，让驯鹿撞碎水晶盾，再用驯鹿或激光对付血月圣诞老人。每位圣诞老人退场后，他造成的场地效果也会结束。你有 10 HP，时间不限。';
const descriptions=[`吸引雪花攻击礼盒。雨伞自动对准最近的雪花，也是你的 ${UMBRELLA_MAX_HP} 点生命。伞破后，再碰到一枚雪花就会倒下。`,'躲避激光，引导驯鹿攻击圣诞老人','看向他让其减速。你只有1HP。'];
const colors=[['#193749','#2c5061','#90c2cd','#e2fdff'],['#294537','#476047','#ad9062','#ffedb5'],['#22151e','#38232d','#794654','#e8a3ab']];
export function mountBoss(ctx,{preview=false,inferno=false}={}){
 const hud=document.createElement('section');hud.className=inferno?'boss-stage inferno-stage':'boss-stage';hud.innerHTML='<canvas aria-label="BINGO 迷宫战场"></canvas><div class="boss-hud"><strong></strong><span></span></div><div class="boss-note" role="status"></div><button class="boss-leave">暂回主页</button><div class="boss-pad">'+['↑','←','↓','→'].map((x,i)=>'<button aria-label="'+['向上','向左','向下','向右'][i]+'">'+x+'</button>').join('')+'</div><div class="boss-dialog" hidden><h2></h2><p></p><button></button></div>';
 document.body.append(hud);document.body.classList.add('boss-active');
 const canvas=hud.querySelector('canvas'),c=canvas.getContext('2d'),dialog=hud.querySelector('.boss-dialog'),note=hud.querySelector('.boss-note'),label=hud.querySelector('strong'),meter=hud.querySelector('.boss-hud span');
 const sled=new Image();sled.src='assets/runaway-sleigh.svg';const keys=new Set(),dirs=[[0,-1],[-1,0],[0,1],[1,0]],codes={ArrowUp:0,w:0,ArrowLeft:1,a:1,ArrowDown:2,s:2,ArrowRight:3,d:3};
 let phase=0,time=0,frame,last=0,running=false,p,s,gift,target,closed,bullets,burstAt,laserAt,laserId,beams,chargeAt,hits,shield,shieldAt,doorsAt,invul,hp,facing,stepPlan,unlitTime,stopped=false;
 let ice,sledIce,charges,bossHealth,beamStart,beamAngle,beamDirection,laser,crackUntil,impact,spottedAt,wasSeen,moveSound,secondDeer,beamLit;
 let walls=[],snowSanta,bloodSanta,giftBlast,laserToken;
 const snowPhase=()=>inferno||phase===1, laserPhase=()=>inferno||phase===2;
 let snowQueue=[],volleyAngle=0,aimedBeams=[],nextAim=0,shakeAt=0,shakeStrength=0,knockback=null;
 let film=null,mode=0,shots=0,parcelImpact,umbrellaImpact,umbrellaHeading,light,tension=0;
 const reducedMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 let camX=0,camY=0,spriteScale=1,scale=1,w=1,h=1;
 function resize(){w=hud.clientWidth;h=hud.clientHeight;const d=Math.min(devicePixelRatio||1,2);canvas.width=w*d;canvas.height=h*d;c.setTransform(d,0,0,d,0,0);c.imageSmoothingEnabled=false;spriteScale=ctx.state.battleMapScale||Math.max(.9,Math.min(1.8,(w-24)/500));scale=Math.max(spriteScale,w/500,h/500)}
 function say(title,copy,action,callback){running=false;keys.clear();dialog.hidden=false;dialog.querySelector('h2').textContent=title;dialog.querySelector('p').textContent=copy;const btn=dialog.querySelector('button');btn.textContent=action;btn.onclick=()=>{dialog.hidden=true;callback()};btn.focus()}
 function begin(n){snowQueue=[];aimedBeams=[];shakeAt=0;shakeStrength=0;knockback=null;phase=n;ctx.state.bossPhase=n;ctx.save();ice={x:0,y:0};sledIce={x:0,y:0};charges=[];bossHealth=SANTA_MAX_HP;beamStart=-20;beamAngle=0;beamDirection=1;laser=laserState(-1,0,s,0,[]);crackUntil=-1;impact=null;spottedAt=-10;wasSeen=false;moveSound=0;secondDeer=false;beamLit=false;time=0;shots=0;parcelImpact=null;umbrellaImpact=null;umbrellaHeading=-Math.PI/2;light={held:0,off:0};tension=0;hp=n===1?UMBRELLA_MAX_HP:n===3?1:4;invul=n===3?0:1.5;p=center(17);s=center(12);gift={...center(7),health:GIFT_MAX_HP,rollX:.35,rollY:.45};target=center(4);closed=new Set();if(n===3)walls=mazeWalls(()=>false);bullets=[];burstAt=1.2;laserAt=2;laserId=-1;beams=[];chargeAt=1.5;hits=0;shield=true;shieldAt=0;doorsAt=0;unlitTime=0;facing={x:0,y:-1};stepPlan=null;running=true;note.textContent=descriptions[n-1];ctx.setMusic(['night','bossTwo','bossThree'][n-1],true);ctx.sound?.('bell',.5)}
 function resetInferno(){
  begin(3);
  hp=INFERNO_HP;
  invul=1.5;
  snowSanta={...center(2),velocity:{x:0,y:0}};
  bloodSanta={...center(22),velocity:{x:0,y:0},health:BLOOD_SANTA_HP};
  s.velocity={x:0,y:0};
  p.velocity=ice;
  gift.velocity={x:0,y:0};
  giftBlast=null;
  laserToken={};
  target=center(1);
  gift.dashWait=3.5;
  note.textContent='照射冻结 · 随机门 · 无限时';
 }
 function next(n){ctx.state.bossPhase=n;ctx.save();say(['','雪夜来客','失控的雪橇','血月将落'][n],descriptions[n-1],'进入战场',()=>{if(n===1)startFilm(1);else begin(n)})}
 function end(){const sender=getSender(ctx.state,'我'),recipient=getRecipient(ctx.state)||'你',pair=`${sender} 和 ${recipient}`;ctx.sound?.('success');ctx.state.bossPhase=4;ctx.save();say('圣诞老人','好吧，好吧！圣诞岛和礼物工厂都归你们了。',pair,()=>say(pair,'啊？我们只是想拿回自己的东西。','听他回答',()=>say('圣诞老人',`……抱歉！收件人是 ${recipient}，对吗？这次，我亲自送到。`,preview?'结束试玩':'收下那封信',()=>{Object.assign(ctx.state,{bossCleared:true,envelopeOpened:false,envelopeCeremonySeen:false});ctx.save();ctx.navigate('home')})))}
 function damage(){if(invul>0||knockback||!running)return;invul=1.6;hp--;ctx.sound?.('shatter',.5);if(!hp){if(inferno)say('炼狱挑战失败','三位圣诞老人还在等你。','重新挑战',resetInferno);else say('再试一次？','这一阶段会从头开始。','重试本阶段',()=>begin(phase))}}
 function approach(actor,to,speed){const d=distance(actor,to);if(!d)return true;const ratio=Math.min(1,speed/d);actor.x+=(to.x-actor.x)*ratio;actor.y+=(to.y-actor.y)*ratio;return ratio===1}
 function aim(){const sides=[{x:8,y:70+Math.random()*360},{x:492,y:70+Math.random()*360},{x:70+Math.random()*360,y:8},{x:70+Math.random()*360,y:492}];const q=sides[Math.floor(Math.random()*4)];return {...q,a:Math.atan2(p.y-q.y,p.x-q.x),at:time,fired:false}}
 function shake(strength){
  shakeAt=time;shakeStrength=strength;
 }
 function fireCue(width){
  const weight=Math.sqrt(width/8);
  shake(Math.min(24,3+weight*3));
  ctx.sound?.(width>=24?'laserHeavy':'laser',Math.min(1.7,.78+weight*.24));
 }
 function aimLaser(clock){
  const along=35+Math.random()*430;
  const origins=[{x:-40,y:along},{x:540,y:along},{x:along,y:-40},{x:along,y:540}];
  const from=origins[Math.floor(Math.random()*origins.length)];
  return {from,angle:Math.atan2(p.y-from.y,p.x-from.x),at:clock,fired:false};
 }
 function pushToWall(){
  const angle=distance(s,p)<.01?Math.PI/2:Math.atan2(p.y-s.y,p.x-s.x);
  knockback={x:Math.cos(angle)*640,y:Math.sin(angle)*640};
  invul=Math.max(invul,.85);
 }
 function moveKnockback(dt){
  // Sweep in small steps so a fast knockback cannot jump across a maze wall.
  const dx=knockback.x*dt,dy=knockback.y*dt;
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)));
  for(let i=0;i<steps;i++){
   const next={x:p.x+dx/steps,y:p.y+dy/steps};
   if(!accessible(next,closed)){
    knockback=null;invul=Math.max(invul,.45);
    shake(18);ctx.sound?.('impact',1.4);
    if(!bossHealth)startFilm(3);
    return;
   }
   p=next;
  }
 }
 function lightRate(actor){
  return inferno&&flashlightSight(p,actor,facing,walls)==='clear'?0:1;
 }
 function knockAway(actor,source,speed,angle=0){
  const heading=distance(actor,source)>.01?Math.atan2(actor.y-source.y,actor.x-source.x):angle;
  actor.stunnedUntil=Math.max(actor.stunnedUntil||0,time+.85);
  if(actor===s)return;
  actor.velocity??={x:0,y:0};
  if(actor===gift){
   gift.dash=null;
   gift.dashWait=2.8;
  }
  actor.velocity.x=Math.cos(heading)*speed;
  actor.velocity.y=Math.sin(heading)*speed;
  actor.waypoint=null;
 }
 function stunned(actor){return time<(actor.stunnedUntil||0)}
 function directionTo(actor,to){
  const d=distance(actor,to)||1;
  return {x:(to.x-actor.x)/d,y:(to.y-actor.y)/d};
 }
 function slide(actor,input,speed,dt,rate=lightRate(actor)){
  if(stunned(actor)){
   input={x:0,y:0};
   speed=0;
  }
  const elapsed=dt*rate;
  const steps=Math.max(1,Math.ceil(Math.max(speed,Math.abs(actor.velocity.x),Math.abs(actor.velocity.y))*elapsed/3));
  for(let step=0;step<steps;step++)glide(actor,actor.velocity,input,speed,stunned(actor)?2.45:2.8,elapsed/steps,q=>accessible(q,closed));
 }
 function chaseOnIce(actor,to,speed,dt){
  const from=room(actor),destination=room(to),waypoint=actor.waypoint;
  if(waypoint&&distance(actor,center(waypoint.to))<12)actor.waypoint=null;
  if(actor.waypoint&&closed.has(edge(waypoint.from,waypoint.to)))actor.waypoint=null;
  if(!actor.waypoint&&from!==destination&&distance(actor,center(from))<13){
   const next=route(from,destination,closed)[0];
   if(next!==undefined)actor.waypoint={from,to:next};
  }
  const target=actor.waypoint?center(actor.waypoint.to):from===destination?to:center(from);
  slide(actor,directionTo(actor,target),speed,dt);
 }
 function infernoDoors(){
  if(!bloodSanta.health){if(closed.size){closed.clear();walls=mazeWalls(()=>false)}return}
  if(time<doorsAt)return;
  closed=chooseDoors();
  // Keep an occupied doorway open until its occupants clear the threshold.
  for(const actor of [p,s,snowSanta,bloodSanta,gift]){
   const id=room(actor),x=actor.x%100,y=actor.y%100;
   if(x<=WALL_HALF||x>=100-WALL_HALF)closed.delete(edge(id,id+(x<=WALL_HALF?-1:1)));
   if(y<=WALL_HALF||y>=100-WALL_HALF)closed.delete(edge(id,id+(y<=WALL_HALF?-5:5)));
  }
  walls=mazeWalls((a,b)=>closed.has(edge(a,b)));
  doorsAt=time+DOOR_INTERVAL;
  ctx.sound?.('door',.4);
 }
 function hitBloodSanta(source,angle){
  if(!bloodSanta.health||time<(bloodSanta.immuneUntil||0))return;
  bloodSanta.health--;
  bloodSanta.immuneUntil=time+1.1;
  knockAway(bloodSanta,source,295,angle);
  shake(14);
  ctx.sound?.('impact',1);
 }
 function infernoChase(dt){
  if(!bloodSanta.health){
   bloodSanta.litTime=0;
   if(stunned(bloodSanta))slide(bloodSanta,{x:0,y:0},0,dt);
   return;
  }
  const illuminated=lightRate(bloodSanta)===0;
  unlitTime=illuminated?0:unlitTime+dt;
  bloodSanta.litTime=illuminated?(bloodSanta.litTime||0)+dt:0;
  if(bloodSanta.litTime>=2){
   bloodSanta.litTime=0;
   hitBloodSanta(p,0);
   if(bloodSanta.health){bloodSanta.stunnedUntil=Math.max(bloodSanta.stunnedUntil||0,time+1.25);ctx.sound?.('shatter',.75)}
  }
  chaseOnIce(bloodSanta,p,Math.min(176,BLOOD_BASE_SPEED+unlitTime*BLOOD_ACCELERATION),dt);
  const giftContact=gift.health&&distance(gift,bloodSanta)<44&&clearCollisionPath(gift,bloodSanta);
  if(giftContact&&!bloodSanta.giftContact)knockAway(bloodSanta,gift,GIFT_KNOCKBACK);
  bloodSanta.giftContact=giftContact;
  if(lightRate(bloodSanta)&&!stunned(bloodSanta)&&distance(bloodSanta,p)<14)damage();
 }
 function clearCollisionPath(a,b){
  const steps=Math.ceil(distance(a,b)/4);
  for(let i=1;i<steps;i++){
   if(!accessible({x:a.x+(b.x-a.x)*i/steps,y:a.y+(b.y-a.y)*i/steps},closed))return false;
  }
  return true;
 }
 function updateGiftDash(dt){
  const rate=lightRate(gift);
  if(!rate)return;
  if(stunned(gift)){slide(gift,{x:0,y:0},0,dt,rate);return}
  if(!gift.dash){
   gift.dashWait-=dt;
   if(gift.dashWait>0){chaseOnIce(gift,p,29,dt);return}
   gift.dash={charge:.9,remaining:.65,direction:directionTo(gift,p),hits:new Set()};
   ctx.sound?.('charge',.8);
  }
  const dash=gift.dash;
  if(dash.charge>0){
   dash.charge-=dt;
   slide(gift,{x:0,y:0},0,dt,rate);
   if(dash.charge<=0){
    gift.velocity.x=dash.direction.x*300;
    gift.velocity.y=dash.direction.y*300;
    ctx.sound?.('rush',1);
   }
   return;
  }
  const origin={x:gift.x,y:gift.y};
  slide(gift,dash.direction,300,dt,rate);
  const hits=(actor,radius)=>!dash.hits.has(actor)&&distance(gift,actor)<radius&&clearCollisionPath(gift,actor);
  for(const actor of [p,s,snowSanta,bloodSanta,...charges]){
   if(actor===s&&!bossHealth||actor===bloodSanta&&!bloodSanta.health||!hits(actor,44))continue;
   dash.hits.add(actor);
   knockAway(actor,gift,CHARGED_KNOCKBACK);
   if(actor===bloodSanta)bloodSanta.giftContact=true;
   if(actor===p)gift.playerContact=true;
   shake(10);ctx.sound?.('impact',.85);
  }
  bullets=bullets.filter(flake=>!hits(flake,42));
  dash.remaining-=dt;
  if(dash.remaining<=0||distance(origin,gift)<dt*30){
   gift.dash=null;
   gift.dashWait=5;
  }
 }
 function applyInfernoLaser(state,token){
  if(!state.live)return;
  const touches=actor=>state.lines.some(line=>laserTouches(actor,line,state.width));
  bullets=bullets.filter(flake=>!touches(flake));
  for(const actor of [snowSanta,bloodSanta]){
   if((actor===snowSanta?!gift.health:!actor.health)||actor.laserHits?.has(token)||!touches(actor))continue;
   (actor.laserHits??=new WeakSet()).add(token);
   if(actor===bloodSanta)hitBloodSanta(s,0);
   actor.stunnedUntil=Math.max(actor.stunnedUntil||0,time+.85);
   actor.velocity.x=actor.velocity.y=0;
   ctx.sound?.('crystal',.55);
  }
  // An aimed beam has its own token. A continuous sweep launches the parcel once.
  if(gift.health&&!gift.laserHits?.has(token)&&touches(gift)){
   const line=state.lines.find(line=>laserTouches(gift,line,state.width));
   const side=Math.sign((gift.y-line.y)*Math.cos(line.a)-(gift.x-line.x)*Math.sin(line.a))||1;
   const push=line.a+side*Math.PI/2;
   (gift.laserHits??=new WeakSet()).add(token);
   knockAway(gift,{x:gift.x-Math.cos(push),y:gift.y-Math.sin(push)},365);
   shake(12);ctx.sound?.('impact',1);
  }
 }
 function update(dt){
  time+=dt;invul-=dt;
  const k=[...keys].at(-1),[x,y]=dirs[k]||[0,0];
  if(k!==undefined&&(inferno?!stunned(p):!knockback))facing={x,y};
  if(inferno){
   infernoDoors();
   if(gift.health)slide(p,{x,y},114,dt,1);
   else {p.velocity.x=p.velocity.y=0;const next={x:p.x+x*114*dt,y:p.y+y*114*dt};if(accessible(next,closed))Object.assign(p,next)}
  }else if(phase===1){
   glide(p,ice,{x,y},103,k===undefined?1.65:3.3,dt,q=>accessible(q,closed));
  }else if(!knockback&&k!==undefined){
   const dest={x:p.x+x*dt*100,y:p.y+y*dt*100};
   if(accessible(dest,closed))p=dest;
  }
  const skates=inferno||phase===1;
  if((k!==undefined||skates&&Math.hypot(ice.x,ice.y)>14)&&time>moveSound){ctx.sound?.(skates?'skate':'step',.24);moveSound=time+.48}
  if(snowPhase()&&running)updateSnow(dt);
  if(laserPhase()&&running)updateLasers(dt);
  if(!running)return;
  if(inferno){
   infernoChase(dt);
   if(running&&!gift.health&&!bossHealth&&!bloodSanta.health&&!stunned(bloodSanta)&&!stunned(s)&&time-giftBlast.at>.85){
    ctx.sound?.('success');
    say('炼狱挑战完成','礼盒与三位圣诞老人全部退场。','再挑战一次',resetInferno);
   }
  }else if(phase===3)updateBloodMoon(dt);
 }
 function updateSnow(dt){
   if(inferno&&!gift.health){bullets=[];return}
   const snowBoss=inferno?snowSanta:s;
   if(gift.health){
    if(inferno&&lightRate(snowBoss)===0)burstAt+=dt;
    if(distance(snowBoss,target)<30||time>=target.until)target={x:35+Math.random()*430,y:35+Math.random()*430,until:time+5};
    const direction=directionTo(snowBoss,target);
    if(inferno)chaseOnIce(snowBoss,target,53,dt);
    else glide(snowBoss,sledIce,direction,53,1.15,dt,q=>q.x>=12&&q.x<=488&&q.y>=12&&q.y<=488);
    const beforeX=gift.x,beforeY=gift.y;
    if(inferno)updateGiftDash(dt);
    else approach(gift,p,dt*14.5);
    gift.rollX-=(gift.y-beforeY)/13;
    gift.rollY+=(gift.x-beforeX)/13;
   }
   if(gift.health&&time>=burstAt&&(!inferno||!stunned(snowBoss)&&lightRate(snowBoss))){
    ctx.sound?.('snowshot',.45);
    if(shots===0){
     if(!snowQueue.length)snowQueue=shuffleSnowAttacks();
     mode=snowQueue.pop();volleyAngle=Math.atan2(p.y-snowBoss.y,p.x-snowBoss.x);
     if(mode===3){
      ctx.sound?.('rush',.55);
     }
     if(!inferno)note.textContent=mode===3?'暴风雪正从礼盒身后吹向你。':descriptions[0];
    }
    if(mode===3)bullets.push(...blizzardFlakes(gift,p,shots));
    else{
     const count=[9,5,12][mode];
     for(let i=0;i<count;i++){
      const angle=mode===1?volleyAngle+(i-2)*.21:volleyAngle+i*Math.PI*2/count;
      bullets.push({x:snowBoss.x,y:snowBoss.y,a:angle,speed:mode===2?39+i%2*21:55,turn:mode===2?.28:0,life:12});
     }
    }
    shots=(shots+1)%10;
    burstAt=time+(shots===0?VOLLEY_PAUSE:.33);
   }
   if(!inferno&&hp>0)umbrellaHeading=umbrellaAim(p,bullets,facing);
   for(const b of bullets){
    const before={x:b.x,y:b.y};
    const travel=dt*lightRate(b);
    if(!travel){
     b.blocked=true;ctx.sound?.('crystal',.3);
     continue;
    }
    b.litDuration=0;
    b.life-=travel;
    b.a+=travel*b.turn;
    b.x+=travel*b.speed*Math.cos(b.a);
    b.y+=travel*b.speed*Math.sin(b.a);
    if(gift.health&&distance(b,gift)<(inferno?40:50)){
     b.blocked=true;
     parcelImpact={x:b.x,y:b.y,a:b.a,at:time};
     ctx.sound?.('parcel',.8);
     gift.health=Math.max(0,gift.health-1);
     if(inferno&&!gift.health){
      giftBlast={x:gift.x,y:gift.y,at:time};
      shake(22);
      ctx.sound?.('impact',1.4);
     }
    }else if(inferno&&distance(b,p)<9){
     b.blocked=true;
     damage();
     if(!running)break;
    }else if(!inferno&&((hp>0&&umbrellaIntercept(p,umbrellaHeading,before,b))||distance(b,p)<9)){
     b.blocked=true;
     if(hp===0){say('雪花穿过了破伞','礼盒还在冰面上。重新撑起伞，再试一次吧。','重试本阶段',()=>begin(1));break}
     hp--;
     umbrellaImpact={x:b.x,y:b.y,at:time};
     ctx.sound?.(hp?'crystal':'shatter',.55);
     if(hp===0)note.textContent='伞破了！躲开下一枚雪花。';
    }
   }
   bullets=bullets.filter(b=>!b.blocked&&b.life>0&&(b.storm||b.x>-5&&b.x<505&&b.y>-5&&b.y<505));
   if(inferno){
    const contact=gift.health&&lightRate(gift)&&distance(p,gift)<39&&clearCollisionPath(p,gift);
    if(contact&&!gift.playerContact)knockAway(p,gift,GIFT_KNOCKBACK);
    gift.playerContact=contact;
    return;
   }
   if(!gift.health&&running)startFilm(2);
   else if(distance(p,gift)<51&&hp>0&&invul<=0){hp--;invul=1.6;ctx.sound?.('impact',.45);if(hp===0)note.textContent='伞破了！躲开下一枚雪花。'}

 }
 function updateLasers(dt){
   if(inferno){
    if(!bossHealth){charges=[];aimedBeams=[];laser=laserState(-1,0,s,0,[]);return}
    advanceInfernoCharges(dt);
    if(!bossHealth){charges=[];aimedBeams=[];laser=laserState(-1,0,s,0,[]);return}
    if(!running)return;
   }
   if(knockback)moveKnockback(dt);
   if(!bossHealth)return;
   if(!shield&&time>=shieldAt){shield=true;ctx.sound?.('crystal',.6)}
   const clock=time;
   if(clock>=laserAt&&(!inferno||!stunned(s))){
    const order=[0,9,7,10,1,12,8,2,11,3,7,4,8,5,6];laserId=order[(++hits-1)%order.length];beamStart=clock;
    if(inferno)laserToken={};
    beamDirection=p.x<s.x?-1:1;
    beamAngle=Math.atan2(p.y-s.y,p.x-s.x)-.35*beamDirection;
    beams=laserId<7||laserId===9?laserLines(laserId):[];
    if(inferno)beams=beams.map(line=>({...line,x:line.x+s.x-250,y:line.y+s.y-250}));
    beamLit=false;aimedBeams=[];nextAim=clock;
    laserAt=clock+(laserId===8?8.3:laserId===7?6.6:laserId===12?6.25:laserId===10||laserId===11?5.15:3.3);ctx.sound?.('charge',.65)
   }
   const laserAge=clock-beamStart;
   laser=laserState(laserId===12?-1:laserId,laserAge,s,beamAngle+beamDirection*laserAge*.32,beams);
   if(laser.live&&!beamLit)fireCue(laser.width);
   beamLit=laser.live;
   if(laserId===12&&clock>=nextAim&&laserAge<5.25&&(!inferno||!stunned(s))){
    aimedBeams.push(aimLaser(clock));nextAim=clock+.73;ctx.sound?.('charge',.45);
   }
   aimedBeams=aimedBeams.filter(beam=>clock-beam.at<1.16);
   for(const beam of aimedBeams){
    beam.state=laserState(12,clock-beam.at,beam.from,beam.angle,[{...beam.from,a:beam.angle,ray:true}]);
    if(beam.state.live&&!beam.fired){beam.fired=true;fireCue(beam.state.width)}
    if(inferno)applyInfernoLaser(beam.state,beam);
    if(beam.state.live&&laserTouches(p,beam.state.lines[0],beam.state.width))damage();
   }
   if(inferno)applyInfernoLaser(laser,laserToken);
   if(laser.live&&laser.lines.some(b=>laserTouches(p,b,laser.width)))damage();
   if(inferno)return;
   if(time>=chargeAt){const deer=aim();deer.second=secondDeer;charges.push(deer);secondDeer=!secondDeer;chargeAt=time+(secondDeer?1.65:3.8)*(.35+.65*bossHealth/SANTA_MAX_HP);ctx.sound?.('hoof',.5)}
   charges=charges.filter(deer=>{
    if(!running||film)return false;
    if(time-deer.at<1.4)deer.a=Math.atan2(p.y-deer.y,p.x-deer.x);
    if(time-deer.at<2)return true;
    if(!deer.fired)ctx.sound?.('rush',.8);deer.fired=true;
    const before={x:deer.x,y:deer.y};
    const nose=deer.second?15:31;
    deer.x+=Math.cos(deer.a)*dt*165;deer.y+=Math.sin(deer.a)*dt*165;
    const tip={x:deer.x+Math.cos(deer.a)*nose,y:deer.y+Math.sin(deer.a)*nose};
    if(running&&shield&&shieldIntercepts(s,before,tip)){
     bossHealth--;shield=false;shieldAt=time+1.8;crackUntil=time+.82;impact={...s,at:time,direction:deer.a};
     ctx.sound?.('shatter',1.45);shake(24);pushToWall();note.textContent='雪橇撞碎了水晶！　圣诞老人 '+bossHealth+' / '+SANTA_MAX_HP;

     return false
    }
    if(distance(deer,p)<15)damage();
    return deer.x>=-45&&deer.x<=545&&deer.y>=-45&&deer.y<=545
   });
 }
 function advanceInfernoCharges(dt){
  const deerDelay=Math.max(.9,(secondDeer?1.65:3.8)*(.35+.65*bossHealth/SANTA_MAX_HP));
  if(time>=chargeAt){
   const deer=aim();
   deer.second=secondDeer;
   charges.push(deer);
   secondDeer=!secondDeer;
   chargeAt=time+deerDelay;
   ctx.sound?.('hoof',.5);
  }
  charges=charges.filter(deer=>{
   if(!running)return false;
   if(!lightRate(deer)){
    deer.litTime=(deer.litTime||0)+dt;
    if(deer.litTime>=1&&!deer.returning){
     deer.returning=true;deer.fired=true;deer.a+=Math.PI;
     deer.stunnedUntil=0;deer.velocity={x:0,y:0};
     ctx.sound?.('rush',.65);
    }
    if(!deer.returning){deer.at+=dt;return true}
   }else deer.litTime=0;
   if(deer.returning){
    deer.x+=Math.cos(deer.a)*165*dt;deer.y+=Math.sin(deer.a)*165*dt;
    return deer.x>=-65&&deer.x<=565&&deer.y>=-65&&deer.y<=565;
   }
   if(stunned(deer)){
    deer.at+=dt;
    const drift=Math.exp(-2.7*dt);
    deer.x+=deer.velocity.x*dt;
    deer.y+=deer.velocity.y*dt;
    deer.velocity.x*=drift;
    deer.velocity.y*=drift;
    return deer.x>=-65&&deer.x<=565&&deer.y>=-65&&deer.y<=565;
   }
   const age=time-deer.at;
   if(age<1.4)deer.a=Math.atan2(p.y-deer.y,p.x-deer.x);
   if(age<2)return true;
   if(!deer.fired)ctx.sound?.('rush',.8);
   deer.fired=true;
   const before={x:deer.x,y:deer.y},dx=Math.cos(deer.a),dy=Math.sin(deer.a);
   const nose=deer.second?15:31;
   const travel=165*dt;
   deer.x+=dx*travel;deer.y+=dy*travel;
   const tip={x:deer.x+dx*nose,y:deer.y+dy*nose};
   const contacted=(actor,radius)=>{
    const length=nose+travel;
    const projection=clamp((actor.x-before.x)*dx+(actor.y-before.y)*dy,0,length);
    return Math.hypot(actor.x-before.x-dx*projection,actor.y-before.y-dy*projection)<radius;
   };
   if(gift.health&&!deer.hitGift&&contacted(gift,38)){
    deer.hitGift=true;
    knockAway(gift,before,315,deer.a);
    ctx.sound?.('impact',.8);
   }
   if(!deer.hitBlood&&bloodSanta.health&&contacted(bloodSanta,17)){
    deer.hitBlood=true;
    hitBloodSanta(before,deer.a);
   }
   if(bossHealth&&shield&&shieldIntercepts(s,before,tip)){
    bossHealth--;shield=false;shieldAt=time+1.8;crackUntil=time+.82;impact={...s,at:time,direction:deer.a};
    const origin={x:s.x,y:s.y};
    knockAway(p,origin,470,deer.a);
    knockAway(s,before,320,deer.a);
    if(gift.health){
     knockAway(gift,origin,350,deer.a);
     knockAway(snowSanta,origin,350,deer.a);
    }
    if(bloodSanta.health)knockAway(bloodSanta,origin,350,deer.a);
    invul=Math.max(invul,.85);
    ctx.sound?.('shatter',1.45);shake(24);
    return false;
   }
   if(contacted(p,13))damage();
   return deer.x>=-45&&deer.x<=545&&deer.y>=-45&&deer.y<=545;
  });
 }
 function updateBloodMoon(dt){
   let doorCutBeam=false;
   if(time>=doorsAt){
    const previousSight=flashlightSight(p,s,facing,walls);
    ctx.sound?.('door',.4);
    closed=chooseDoors();
    for(const actor of [s,p]){
     const id=room(actor),x=actor.x%100,y=actor.y%100;
     if(x<6||x>94)closed.delete(edge(id,id+(x<6?-1:1)));
     if(y<6||y>94)closed.delete(edge(id,id+(y<6?-5:5)));
    }
    walls=mazeWalls((a,b)=>closed.has(edge(a,b)));
    doorsAt=time+DOOR_INTERVAL;
    stepPlan=null;
    doorCutBeam=previousSight==='clear';
   }
   const beamSight=flashlightSight(p,s,facing,walls);
   const wasDark=light.off>0;
   advanceFlashlight(light,dt,beamSight==='clear');
   const isDark=light.off>0;
   const sight=isDark?'none':beamSight;
   if(isDark!==wasDark){
    note.textContent=isDark?'手电筒熄灭了！':descriptions[2];
    ctx.sound?.(isDark?'locked':'bell',.6);
   }
   const targetTension=sight==='clear'?Math.min(1,.36+light.held*.28):0;
   tension+=(targetTension-tension)*Math.min(1,dt*8);
   if(sight==='clear'&&!wasSeen){spottedAt=time;ctx.sound?.('spotted',.8)}
   wasSeen=sight==='clear';
   if(!isDark&&doorCutBeam&&sight==='blocked')ctx.sound?.('shatter',.45);
   const illuminated=sight==='clear';
   unlitTime=illuminated?0:unlitTime+dt;
   const speed=(illuminated?16:BLOOD_BASE_SPEED+unlitTime*BLOOD_ACCELERATION)*dt;
   const before={x:s.x,y:s.y};
   if(sight!=='clear'||distance(p,s)>23){
    const here=room(s),there=room(p);
    if(stepPlan&&closed.has(edge(stepPlan.from,stepPlan.to)))stepPlan=null;
    if(stepPlan){if(approach(s,stepPlan.target,speed))stepPlan=null}
    else if(here===there)approach(s,p,sight==='clear'?Math.min(speed,Math.max(0,distance(p,s)-23)):speed);
    else{const mid=center(here);if(distance(s,mid)>1)approach(s,mid,speed);else{const n=route(here,there,closed)[0];if(n!==undefined)stepPlan={from:here,to:n,target:center(n)}}}
   }
   // A fast dash can cross the player within a single frame.
   const dx=s.x-before.x,dy=s.y-before.y;
   const contact=clamp(((p.x-before.x)*dx+(p.y-before.y)*dy)/(dx*dx+dy*dy||1),0,1);
   if(Math.hypot(p.x-before.x-contact*dx,p.y-before.y-contact*dy)<14)damage();
   if(time>=40&&running)startFilm(4);
 }
 function textAt(str,x,y,size,color){c.fillStyle=color;c.font='bold '+size+'px Georgia,serif';c.textAlign='center';c.fillText(str,x,y)}
 function drawInfernoActors(now){
  // The flashlight marks its actual reach without masking unlit rooms.
  c.save();
  c.beginPath();c.moveTo(p.x,p.y);
  for(const point of flashlightOutline(p,facing,walls))c.lineTo(point.x,point.y);
  c.closePath();
  const beam=c.createRadialGradient(p.x,p.y,2,p.x,p.y,FLASHLIGHT_RANGE);
  beam.addColorStop(0,'#fff4bc70');beam.addColorStop(.65,'#ffe4ad38');beam.addColorStop(1,'#ffe4ad1a');
  c.fillStyle=beam;c.fill();
  c.strokeStyle='#ffecad52';c.lineWidth=1;c.stroke();
  c.restore();
  for(const wall of walls){
   c.fillStyle='#5a3743';c.fillRect(wall.left,wall.top,wall.right-wall.left,wall.bottom-wall.top);
  }
  for(const id of closed){
   const a=center(Math.floor(id/25)),b=center(id%25),x=(a.x+b.x)/2,y=(a.y+b.y)/2;
   c.fillStyle='#d97582';
   c.fillRect(x-(a.x!==b.x?3:DOOR_HALF),y-(a.y!==b.y?3:DOOR_HALF),a.x!==b.x?6:DOOR_HALF*2,a.y!==b.y?6:DOOR_HALF*2);
  }
  if(bloodSanta.health||stunned(bloodSanta)){
   c.save();
   if(!bloodSanta.health)c.globalAlpha=Math.max(0,(bloodSanta.stunnedUntil-time)/.85);
   c.shadowColor='#ff4f62';c.shadowBlur=9;
   drawArt(c,'santa-portrait.svg',bloodSanta.x-15,bloodSanta.y-19,30,32);
   c.shadowBlur=0;c.fillStyle='#ff2442';
   for(const offset of [-2.3,2.3]){
    c.beginPath();c.arc(bloodSanta.x+offset,bloodSanta.y-7.5,1.45,0,Math.PI*2);c.fill();
   }
   c.restore();
  }
  const tags=[
   [snowSanta,gift.health,'Ⅰ 雪夜','#dbf5ff',22],
   [gift,gift.health,'礼盒','#ffe4ac',34],
   [s,bossHealth||stunned(s),'Ⅱ 水晶','#d4edc8',33],
   [bloodSanta,bloodSanta.health||stunned(bloodSanta),'Ⅲ 血月','#ffc1c9',24],
   [p,stunned(p),'','#fff2ac',25]
  ];
  for(const [actor,alive,name,color,height] of tags){
   if(!alive)continue;
   if(name){
    c.fillStyle='#1b1424e6';c.fillRect(actor.x-22,actor.y-height-11,44,14);
    textAt(name,actor.x,actor.y-height,10,color);
   }
   if(stunned(actor))textAt('✦ ✦',actor.x,actor.y-height-13+Math.sin(now/120)*2,11,'#ffdb81');
  }
 }
 function draw(now){
  const pal=colors[Math.max(0,phase-1)];c.fillStyle=pal[0];c.fillRect(0,0,w,h);if(!p)return;
  const camera=(v,size)=>size>=500*scale?(size-500*scale)/2:clamp(size/2-v*scale,size-500*scale,0);
  const isDark=!inferno&&phase===3&&light.off>0;
  const cameraTension=!inferno&&phase===3&&!reducedMotion?tension:0;
  if(laserPhase()){scale=Math.max(.1,Math.min(w/572,(h-(inferno?132:92))/572));camX=(w-500*scale)/2;camY=(h-500*scale)/2;
   if(!reducedMotion){const kick=shakeStrength*Math.max(0,1-(time-shakeAt)/.42)**2;camX+=Math.sin(now/13)*kick;camY+=Math.cos(now/17)*kick*.68}
  }
  else{
   scale=Math.max(spriteScale,w/500,h/500)*(1+cameraTension*.24);
   camX=camera(p.x+(s.x-p.x)*cameraTension*.14,w)+Math.sin(now/31)*cameraTension*4;
   camY=camera(p.y+(s.y-p.y)*cameraTension*.14,h)+Math.cos(now/37)*cameraTension*3;
  }
  c.save();c.translate(camX,camY);c.scale(scale,scale);
  if(phase===3&&!inferno){
   c.fillStyle='#09060c';
   c.fillRect(-camX/scale,-camY/scale,w/scale,h/scale);
   const wallGlow=c.createRadialGradient(p.x,p.y,16,p.x,p.y,108);
   wallGlow.addColorStop(0,'#7e555f');
   wallGlow.addColorStop(.58,'#60434d');
   wallGlow.addColorStop(1,'#60434d00');
   c.fillStyle=wallGlow;
   for(const wall of walls){
    if(wall.right<p.x-108||wall.left>p.x+108||wall.bottom<p.y-108||wall.top>p.y+108)continue;
    c.fillRect(wall.left,wall.top,wall.right-wall.left,wall.bottom-wall.top);
   }
   c.save();
   c.beginPath();
   c.moveTo(p.x,p.y);
   if(!isDark)for(const point of flashlightOutline(p,facing,walls))c.lineTo(point.x,point.y);
   c.closePath();
   c.clip();
  }
  for(let id=0;id<25;id++){const m=center(id),x=m.x-50,y=m.y-50;c.fillStyle=pal[1];c.fillRect(x+2,y+2,96,96);c.strokeStyle=pal[2];c.strokeRect(x+4,y+4,92,92);c.globalAlpha=.65;drawRoomProp(c,id%5,Math.floor(id/5),x,y,now,true,phase!==2);textAt(ROOM_NAMES[Math.floor(id/5)][id%5],m.x,y+84,10,pal[3]);c.globalAlpha=1;for(const n of neighbors(id)){if(closed.has(edge(id,n)))continue;const other=center(n);c.fillStyle=pal[1];const dx=Math.sign(other.x-m.x),dy=Math.sign(other.y-m.y);c.fillRect(m.x+dx*48-(dx?4:18),m.y+dy*48-(dy?4:18),dx?8:36,dy?8:36)}}
  if(snowPhase()){
   c.strokeStyle='#a3e6ff8c';c.lineWidth=1.4;c.beginPath();
   for(const b of bullets){
    if(!b.storm)continue;
    c.moveTo(b.x,b.y);c.lineTo(b.x-Math.cos(b.a)*15,b.y-Math.sin(b.a)*15);
   }
   c.stroke();
   for(const b of bullets)textAt('❄',b.x,b.y+4,b.storm?11:13,'#d5ffff');
   if(inferno&&gift.health&&gift.dash){
    const {charge,direction}=gift.dash;
    c.save();c.strokeStyle=charge>0?'#ffd17c':'#ff796d';c.lineWidth=charge>0?2:8;
    if(charge>0)c.setLineDash([7,5]);
    c.beginPath();c.moveTo(gift.x,gift.y);
    const reach=charge>0?120:-52;
    c.lineTo(gift.x+direction.x*reach,gift.y+direction.y*reach);c.stroke();
    c.restore();
   }
   if(gift.health){c.save();c.translate(gift.x,gift.y);const zoom=inferno?1.62:2;c.scale(zoom,zoom);drawRollingGift(c,{...gift,x:0,y:0});c.restore()}
   if(parcelImpact&&time-parcelImpact.at<.42){
    const {x,y,a,at}=parcelImpact;
    const age=(time-at)/.42;
    c.save();c.globalAlpha=1-age;c.strokeStyle='#dcfbff';c.lineWidth=2;
    c.beginPath();c.arc(x,y,3+age*19,0,Math.PI*2);c.stroke();
    for(let i=0;i<8;i++){
     const angle=a+Math.PI+(i-3.5)*.36;
     const radius=6+age*(18+i%3*9);
     c.fillStyle=i%2?'#e6fbff':'#9ce4ff';
     c.fillRect(x+Math.cos(angle)*radius,y+Math.sin(angle)*radius,3,3);
    }
    c.restore();
   }
   const snowBoss=inferno?snowSanta:s;
   if(gift.health&&sled.complete&&sled.naturalWidth)c.drawImage(sled,snowBoss.x-37,snowBoss.y-15,74,30);
   if(inferno&&giftBlast){
    const age=time-giftBlast.at;
    if(age<.85){
     c.save();c.globalAlpha=1-age/.85;c.strokeStyle='#ffcc79';c.lineWidth=5;
     c.beginPath();c.arc(giftBlast.x,giftBlast.y,9+age*80,0,Math.PI*2);c.stroke();
     c.restore();
     drawCrystalBreak(c,giftBlast.x,giftBlast.y,age,0);
     drawCrystalBreak(c,snowBoss.x,snowBoss.y,age,Math.PI/2);
    }
   }
  }
  const beamAge=time-beamStart;
  if(laserPhase()){
   const age=beamAge;
   if(bossHealth&&age<(laserId===7||laserId===8?5.95:laserId===10||laserId===11?4.45:1.95)){
    for(const b of laser.lines)drawLaser(c,b,laser.live,laser.width,time);
   }
   for(const beam of aimedBeams)if(bossHealth&&beam.state){
    drawLaser(c,beam.state.lines[0],beam.state.live,beam.state.width,time);
   }
   if(bossHealth||inferno&&stunned(s)){
    c.save();
    if(!bossHealth)c.globalAlpha=Math.max(0,(s.stunnedUntil-time)/.85);
    drawArt(c,'santa-portrait.svg',s.x-20,s.y-27,40,42);
    c.restore();
   }
   if(bossHealth&&shield)drawCrystalShield(c,s.x,s.y,time);
   if(impact)drawCrystalBreak(c,impact.x,impact.y,time-impact.at,impact.direction);
   for(const charge of charges){drawChargeTrail(c,charge,time);if(!charge.fired){c.strokeStyle='#ef7466';c.setLineDash([6,6]);c.beginPath();c.moveTo(charge.x,charge.y);c.lineTo(charge.x+Math.cos(charge.a)*720,charge.y+Math.sin(charge.a)*720);c.stroke();c.setLineDash([])}c.save();c.translate(charge.x,charge.y);c.rotate(charge.a);if(charge.second)drawArt(c,'reindeer.svg',-17,-17,34,34);else drawArt(c,'empty-sleigh.svg',-35,-13,70,27);c.restore()}}
  if(phase===3&&!inferno){
   c.fillStyle='#73434d';
   for(const wall of walls)c.fillRect(wall.left,wall.top,wall.right-wall.left,wall.bottom-wall.top);
   const falloff=c.createRadialGradient(p.x,p.y,0,p.x,p.y,FLASHLIGHT_RANGE);
   falloff.addColorStop(0,'#ffd7a22e');
   falloff.addColorStop(.6,'#ffd7a209');
   falloff.addColorStop(1,'#0b07158c');
   c.fillStyle=falloff;
   c.fillRect(p.x-FLASHLIGHT_RANGE,p.y-FLASHLIGHT_RANGE,2*FLASHLIGHT_RANGE,2*FLASHLIGHT_RANGE);
   drawArt(c,'santa-portrait.svg',s.x-15,s.y-20,30,32);
   if(time-spottedAt<.85){
    const age=time-spottedAt;
    c.globalAlpha=1-age/.85;
    textAt('!',s.x,s.y-22-age*9,16,'#ffd8b0');
    c.strokeStyle='#ff677c';c.beginPath();c.arc(s.x,s.y-8,6+age*24,0,Math.PI*2);c.stroke();
   }
   if(wasSeen&&!reducedMotion){
    // Dim the beam in place, so the visibility boundary and slowdown still agree.
    c.globalAlpha=(.18+.16*Math.sin(time*2*Math.PI*2.25))*(.6+tension*.4);
    c.fillStyle='#09060c';
    c.fillRect(-camX/scale,-camY/scale,w/scale,h/scale);
   }
   c.restore();
  }
  if(phase===3&&!inferno){
   // Keep just the eyes visible beyond the clipped flashlight beam.
   c.save();
   c.shadowColor='#ff1834';c.shadowBlur=8;c.fillStyle='#ff2442';
   for(const eye of [54,74]){
    const x=s.x-15+eye*30/128,y=s.y-20+46*32/128;
    c.beginPath();c.arc(x,y,1.25,0,2*Math.PI);c.fill();
   }
   c.restore();
  }
  if(inferno)drawInfernoActors(now);
  c.save();
  if(isDark)c.globalAlpha=.3;
  drawWalker(c,p.x-5,p.y+7,false,now,{moving:keys.size>0,scale:spriteScale/scale,direction:facing.y<0?3:facing.x<0?1:facing.x>0?2:0});drawWalker(c,p.x+6,p.y+7,true,now,{moving:keys.size>0,scale:spriteScale/scale,direction:facing.y<0?3:facing.x<0?1:facing.x>0?2:0});
  if(phase===1){
   if(hp>0)drawUmbrella(c,p,umbrellaHeading,hp);
   if(umbrellaImpact&&time-umbrellaImpact.at<.36){
    const age=(time-umbrellaImpact.at)/.36;
    c.globalAlpha=1-age;
    c.strokeStyle=hp?'#fff2bd':'#ff977e';
    c.lineWidth=2;
    c.beginPath();c.arc(umbrellaImpact.x,umbrellaImpact.y,3+age*16,0,Math.PI*2);c.stroke();
    if(!reducedMotion){
     const spokes=hp?5:10;
     for(let i=0;i<spokes;i++){
      const angle=umbrellaHeading+Math.PI*2*i/spokes,r=(hp?13:22)*age;
      const x=umbrellaImpact.x+Math.cos(angle)*r,y=umbrellaImpact.y+Math.sin(angle)*r;
      c.strokeStyle=i%2?'#c1edff':hp?'#fff1b8':'#fc9b93';
      c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(angle)*4,y+Math.sin(angle)*4);c.stroke();
     }
    }
    c.globalAlpha=1;
   }
  }
  if(invul>0){c.strokeStyle='#fffbd4';c.beginPath();c.arc(p.x,p.y,14,0,2*Math.PI);c.stroke()}
  c.restore();c.restore();
  if(laserPhase()&&bossHealth&&(laserId===10||laserId===11)&&beamAge>=0&&beamAge<3.4){
   c.save();
   const pulse=reducedMotion?.14:.08+.17*(.5+.5*Math.sin(beamAge*Math.PI*2));
   c.fillStyle='rgba(220,12,27,'+pulse+')';c.fillRect(0,0,w,h);
   c.strokeStyle='#ff665a';c.lineWidth=5;c.globalAlpha=.65;c.strokeRect(3,3,w-6,h-6);c.restore();
  }
  if(laserPhase())crackedGlass(c,w,h,crackUntil-time);
  if(inferno){
   label.textContent='炼狱挑战';
   meter.textContent=`${hp} HP　｜　礼盒 ${gift.health}　水晶 ${bossHealth}　血月 ${bloodSanta.health}`;
   return;
  }
  label.textContent=['','Ⅰ　雪夜追逐','Ⅱ　BINGO 光阵','Ⅲ　血月迷宫'][phase];meter.textContent=(phase===1?'':phase===3?hp+' HP　':'♥'.repeat(hp)+'　')+(phase===2?'圣诞老人 '+bossHealth+'/'+SANTA_MAX_HP:phase===1?'礼盒 '+gift.health+'/'+GIFT_MAX_HP+'　雨伞 '+hp+'/'+UMBRELLA_MAX_HP:'月落 '+Math.max(0,Math.ceil(40-time)))
 }
 function startFilm(destination){
  running=false;keys.clear();film={destination,elapsed:0};
  if(destination>1){ctx.state.bossPhase=destination;ctx.save()}
  ctx.sound?.(destination===4?'bell':destination===1?'fly':'shatter');
  note.textContent=['','地图落成一片冰场。听，邮袋里的铃铛正向我们靠近。','礼盒炸开，缎带惊动了驯鹿。圣诞老人摔向中央的邮站。','最后一撞击碎水晶。邮站的灯一盏盏熄灭，碎片上映出一轮血月。',`血月沉下去。天亮时，邮袋里露出了那封写着 ${getRecipient(ctx.state)||'你'} 的信。`][destination];
 }
 function drawFilm(now){
  const {destination,elapsed}=film,u=Math.min(1,elapsed/3.1),cx=w/2,cy=h*.52,size=Math.min(w*.25,145);
  const sky=c.createLinearGradient(0,0,0,h);
  const skies=[[],['#0b213c','#42717b'],['#4c1c32','#9c6045'],['#130f24','#502237'],['#251d35','#c38e74']];
  sky.addColorStop(0,skies[destination][0]);sky.addColorStop(1,skies[destination][1]);
  c.save();c.globalAlpha=Math.min(1,.25+u*5);c.fillStyle=sky;c.fillRect(0,0,w,h);c.restore();
  for(let i=0;i<34;i++){
   const x=(i*.618%1)*w,y=((i*.381+(reducedMotion?0:u*.12))%1)*h;
   c.fillStyle=i%3?'#fff7df77':'#ffdfadbb';c.fillRect(x,y,2+i%2,2);
  }
  if(destination===4){
   drawArt(c,'blood-moon.svg',cx-size*.5,h*(.18+u*.7),size,size);
   const horizon=h*.67;c.fillStyle='#29283b';c.fillRect(0,horizon,w,h-horizon);
   const y=horizon-55-Math.sin(Math.min(1,u*1.5)*Math.PI/2)*38;
   c.save();c.translate(cx,y);c.rotate(-.09*(1-u));c.fillStyle='#fff1cf';c.fillRect(-38,-22,76,44);
   c.strokeStyle='#aa805e';c.beginPath();c.moveTo(-38,-22);c.lineTo(0,4);c.lineTo(38,-22);c.stroke();
   c.fillStyle='#a13b49';c.beginPath();c.arc(0,3,5,0,Math.PI*2);c.fill();c.restore();
   drawWalker(c,cx-32,horizon+12,false,now,{scale:1.6});drawWalker(c,cx+32,horizon+12,true,now,{scale:1.6});return;
  }
  const slide=Math.min(1,u*1.6),launch=Math.max(0,(u-.28)/.72);
  if(destination===1){
   drawWalker(c,cx-18,cy+90+(1-slide)*h*.45,false,now,{moving:true,scale:1.7});
   drawWalker(c,cx+15,cy+90+(1-slide)*h*.45,true,now,{moving:true,scale:1.7});
   for(let i=0;i<2;i++){c.strokeStyle='#d6edf196';c.beginPath();c.moveTo(cx+size*.2,cy-46+i*6);c.quadraticCurveTo(cx+w*.24,cy-62+i*6,w,cy-34+i*6);c.stroke()}
   if(sled.complete&&sled.naturalWidth)c.drawImage(sled,cx-size/2+(1-slide)*w*.65,cy-65+8*Math.sin(u*5),size,size*.4);
  }else{
   if(destination===2){
    if(u<.34)drawRollingGift(c,{x:cx,y:cy+25,rollX:u*5,rollY:u*7});
    for(let i=0;i<28;i++){const a=i*2.4,r=Math.min(1,u*3)*(36+i%7*10);c.fillStyle=['#ffcc71','#de5070','#fff5cf'][i%3];c.fillRect(cx+Math.cos(a)*r,cy+Math.sin(a)*r+u*u*68,5,5)}
   }else{
    const rise=Math.max(0,(u-.35)/.65);drawArt(c,'blood-moon.svg',cx-size*.52,cy+h*.46-rise*h*.72,size,size);
   }
   c.save();c.translate(cx-50+launch*w*.62,cy+(destination===2?-25:12)-Math.sin(launch*Math.PI)*42);c.rotate(-.25*Math.sin(launch*Math.PI));drawArt(c,'empty-sleigh.svg',-size*.5,-size*.2,size,size*.4);c.restore();
   c.save();c.translate(cx-launch*w*.28,cy-25-Math.sin(launch*Math.PI)*h*.24+launch*60);c.rotate(-launch*4);drawArt(c,'santa-portrait.svg',-23,-26,46,52);c.restore();
  }
 }
 function loop(now){const dt=Math.min(.045,(now-last)/1000);last=now;if(film&&!document.hidden){film.elapsed+=dt;if(film.elapsed>=3.1){const n=film.destination;film=null;if(n===1)begin(1);else if(n===4)end();else next(n)}}else if(running&&!document.hidden)update(dt);draw(now);if(film){drawFilm(now);if(film.destination===3){drawCrystalBreak(c,w/2,h*.52,film.elapsed,impact?.direction??0);crackedGlass(c,w,h,.82-film.elapsed)}}if(!stopped)frame=requestAnimationFrame(loop)}
 hud.querySelector('.boss-leave').onclick=()=>ctx.leaveBoss();
 const key=(e,down)=>{const i=codes[e.key];if(i===undefined||!running)return;e.preventDefault();if(down)keys.add(i);else keys.delete(i)},keydown=e=>key(e,true),keyup=e=>key(e,false),blur=()=>keys.clear();
 hud.querySelectorAll('.boss-pad button').forEach((b,i)=>{b.onpointerdown=e=>{if(!running)return;b.setPointerCapture(e.pointerId);keys.add(i)};b.onlostpointercapture=()=>keys.delete(i)});
 window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('blur',blur);window.addEventListener('resize',resize);resize();
 if(inferno){
  resetInferno();
  say('炼狱挑战',infernoRules,'进入战场',resetInferno);
 }else{
  const start=Number(ctx.state.bossPhase)||1;
  begin(Math.min(start,3));
  if(start===4)end();else next(Math.min(start,3));
 }
 frame=requestAnimationFrame(loop);
 return()=>{stopped=true;cancelAnimationFrame(frame);hud.remove();document.body.classList.remove('boss-active');window.removeEventListener('resize',resize);window.removeEventListener('blur',blur);window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup)}
}
