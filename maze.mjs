import {drawColoredText} from './colored-words.mjs?v=62';
import {knownRooms,followCamera,screenToTile} from './map-progress.mjs?v=62';
import {drawRoomProp,drawWalker} from './world-art.mjs?v=62';
import {CONTENT} from './core.mjs?v=62';
import {isInitialMaze,roomPalette,hasPlayedMarketing,promptMarketingReplay} from './story-state.mjs?v=62';
import {addSleighWreck} from './story-effects.mjs?v=62';
import {ROOM_NAMES,roomFromTile} from './hidden-rules.mjs?v=62';
import {getRecipient,getSender} from './confession-config.mjs?v=62';

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const GLYPHS={B:['1110','1001','1110','1001','1110'],I:['111','010','010','010','111'],N:['1001','1101','1011','1001','1001'],G:['0111','1000','1011','1001','0111'],O:['0110','1001','1001','1001','0110']};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

export function mountMaze(el,ctx){
 const state=ctx.state;
 const initial=isInitialMaze(state.done);
 let pos={...(state.mazePos||{x:12,y:8})},raf,lastFrame=-Infinity,alive=true,camera={zoom:1.8,x:250,y:180},footprints=[],lastMove=0,facing=0,doorPulse=null;
 const senderLabel=getSender(state,'我'),recipientLabel=getRecipient(state)||'你';
 el.innerHTML=`<div class="dialogue" data-paired="true"><span class="avatar">✣</span><p><strong>${esc(senderLabel)} &amp; ${esc(recipientLabel)}</strong><span id="map-narration">${state.done.marketing?'名字找回来了，快去中央的圣诞老人房间领取圣诞来信吧！':'我们一起走。沿着亮星标的房间依次完成挑战，就可以找回被带走的名字。'}</span></p></div><div class="map-bottom map-toolbar"><div class="map-help"><span class="room-indicator" id="room-current">BINGO 广场</span><br>方向键 / WASD 移动 · 走入房间<br>点击相邻格也可以走</div><div class="dpad"><button data-dir="up" aria-label="向上">↑</button><button data-dir="left" aria-label="向左">←</button><button data-dir="down" aria-label="向下">↓</button><button data-dir="right" aria-label="向右">→</button></div></div><div class="map-wrap"><canvas id="map" class="map-canvas" width="700" height="560" data-following="true" tabindex="0" aria-label="${esc(senderLabel)}与${esc(recipientLabel)}的BINGO迷宫，方向键移动，走入房间"></canvas></div><div class="legend"><span><i></i>未探索</span><span><i class="done"></i>已完成</span><span><i class="locked"></i>暂未开放</span></div>`;
 const canvas=el.querySelector('canvas'),c=canvas.getContext('2d'),wrap=canvas.closest('.map-wrap');
 c.imageSmoothingEnabled=false;
 let viewWidth=700,viewHeight=560;
 function sizeCanvas(){
  const width=typeof innerWidth==='number'&&innerWidth<=700?500:700;
  const height=560;
  if(width===viewWidth&&height===viewHeight)return;
  viewWidth=canvas.width=width;
  viewHeight=canvas.height=height;
  c.imageSmoothingEnabled=false;
 }
 sizeCanvas();
 window.addEventListener('resize',sizeCanvas);
 const mapBg=CONTENT.mapImage?new Image():null;if(mapBg)mapBg.src=CONTENT.mapImage;
 const at=()=>roomFromTile(pos.x,pos.y);
 const info=(col,row)=>({col,row,name:ROOM_NAMES[row]?.[col]});
 const stage=r=>r.col===0&&r.row===0?'packing':r.col===0&&r.row===1?'sea':r.col===0&&r.row===2?'piano':r.col===1&&r.row===2?'marketing':r.col===2&&r.row===2?'ending':null;
 const mainAllowed=r=>{const st=stage(r);return st==='packing'||st==='sea'&&state.done.packing||st==='piano'&&state.done.sea||st==='marketing'&&state.done.piano||st==='ending'&&state.done.marketing};
 function say(title,message){ctx.sound?.('locked');wrap.classList.add('door-blocked');setTimeout(()=>wrap.classList.remove('door-blocked'),400);ctx.modal(title,message,[{label:'知道啦',action:()=>{}}])}
 function blocked(r){
  let message='圣诞老人的脚印没有通向这个房间，沿着亮星标的房间继续找回名字吧 ♡';
  if(stage(r)&&!mainAllowed(r))message='这个房间还没有准备好。先完成上一站，再一起回来。';
  say('房间的提示',message);
 }
 function persist(){
  state.mazePos={...pos};
  ctx.save();
  const r=at();
  el.querySelector('#room-current').textContent=r?`${knownRooms(state).has(r.col+','+r.row)?ROOM_NAMES[r.row][r.col]:'未知房间'} · ${r.col+1} 列 ${r.row+1} 行`:'BINGO 广场';
 }
 function commit(next){
  const dx=next.x-pos.x,dy=next.y-pos.y;
  facing=dy<0?3:dy>0?0:dx<0?1:2;
  footprints.push({x:pos.x*20+18,y:pos.y*20+19,t:performance.now()});
  footprints=footprints.slice(-22);
  lastMove=performance.now();
  pos={...next};
  ctx.sound?.('step',.4);
  persist();
 }
 function tryRoom(r,next){
  if(!mainAllowed(r)){blocked(r);return}
  doorPulse={col:r.col,row:r.row,until:performance.now()+650};
  ctx.sound?.('door');
  commit(next);
  const st=stage(r);
  if(st==='ending'){state.done.ending=true;ctx.save();ctx.navigate('ending');return}
  if(st==='marketing'&&hasPlayedMarketing(state)){promptMarketingReplay(ctx);return}
  if(!state.done[st])ctx.navigate(st);
 }
 function move(dx,dy){
  const nx=pos.x+dx,ny=pos.y+dy;
  if(nx<0||nx>23||ny<1||ny>33){ctx.toast('已经到地图边缘啦，我们得一起留在地图里。');return}
  const next={x:nx,y:ny},to=roomFromTile(nx,ny),from=at();
  if(to&&(!from||from.col!==to.col||from.row!==to.row)){tryRoom(info(to.col,to.row),next);return}
  commit(next);
 }
 function draw(now){
  if(!alive)return;
  if(now-lastFrame<30){raf=requestAnimationFrame(draw);return}
  lastFrame=now;
  camera=followCamera(state.mazeCrashViewing?{x:11.5,y:21.7}:pos,{width:viewWidth,height:viewHeight,zoom:1.8,previous:camera,smoothing:state.mazeCrashViewing?.22:.18});
  const known=knownRooms(state);
  c.fillStyle='#d7ddbb';c.fillRect(0,0,viewWidth,viewHeight);
  c.save();c.translate(viewWidth/2,viewHeight/2);c.scale(camera.zoom,camera.zoom);c.translate(-camera.x,-camera.y);
  for(let y=0;y<35;y++)for(let x=0;x<25;x++){
   c.fillStyle=y<10?((x+y)%2?'#d9dfbb':'#d4dbb6'):((x+y)%2?'#e7dfbb':'#e2d8b4');
   c.fillRect(x*20,y*20,20,20);
   if((x*17+y*11)%13===0){c.fillStyle='#bac49c';c.fillRect(x*20+5,y*20+13,3,2)}
  }
  if(mapBg?.complete&&mapBg.naturalWidth)c.drawImage(mapBg,0,200,500,500);
  c.fillStyle='#61784f';c.fillRect(0,0,500,5);c.fillRect(0,0,5,700);c.fillRect(495,0,5,700);c.fillRect(0,695,500,5);
  for(let i=0;i<25;i++){c.fillStyle=i%3?'#66805a':'#57704c';c.fillRect(i*20,8,17,17);c.fillRect(i*20+5,3,8,25)}
  const letterWidth=9,gap=18,total=[...'BINGO'].reduce((w,ch)=>w+GLYPHS[ch][0].length*9,0)+gap*4;let gx=(500-total)/2;
  for(const ch of [...'BINGO']){
   c.save();c.fillStyle='#354537';
   for(const[yy,line]of GLYPHS[ch].entries())for(const[xx,v]of [...line].entries())if(v==='1')c.fillRect(gx+xx*9,55+yy*9,8,8);
   c.restore();gx+=GLYPHS[ch][0].length*letterWidth+gap;
  }
  c.textAlign='center';c.fillStyle='#76835d';c.font='9px monospace';c.fillText('a little adventure for two',250,126);
  const progress=state.done.marketing?'ending':state.done.piano?'marketing':state.done.sea?'piano':state.done.packing?'sea':'packing';
  for(let row=0;row<5;row++)for(let col=0;col<5;col++){
   const r=info(col,row),x=col*100,y=200+row*100,st=stage(r),done=st?!!state.done[st]:false,target=!initial&&st===progress,open=!!mainAllowed(r);
   const palette=roomPalette({initial,complete:done,highlight:target,locked:!open});
   c.save();c.fillStyle=palette.floor;c.fillRect(x+7,y+7,86,86);
   c.fillStyle=palette.wall;c.fillRect(x,y,100,5);c.fillRect(x,y,5,100);c.fillRect(x+95,y,5,100);c.fillRect(x,y+95,100,5);
   c.fillStyle=palette.door;c.fillRect(x+42,y,16,7);if(col>0&&row>=2)c.fillRect(x,y+42,7,16);
   c.fillStyle=palette.label;c.font='13px "Songti SC",serif';
   drawRoomProp(c,col,row,x,y,now,known.has(col+','+row),false);
   if(known.has(col+','+row)&&r.name==='Make it shine.'){
    c.font='11px Georgia,serif';
    drawColoredText(c,'Make it',x+50,y+56,{theme:'paper',whole:true,accent:true});
    drawColoredText(c,'shine.',x+50,y+70,{theme:'paper',whole:true,accent:true});
   }else{
    drawColoredText(c,known.has(col+','+row)?r.name:'???',x+50,y+62,{theme:'paper',whole:true,accent:true});
   }
   c.font='8px monospace';
   c.fillText(st==='ending'?'★ FINISH':done?'✓':target&&known.has(col+','+row)?'★':st?'· · ·':'',x+50,y+80);
   c.restore();
  }
  for(const foot of footprints){c.fillStyle='#75846b38';c.fillRect(foot.x-4,foot.y,3,2);c.fillRect(foot.x+2,foot.y+3,3,2)}
  if(doorPulse&&now<doorPulse.until){c.strokeStyle='#f3e9b3';c.lineWidth=2;c.strokeRect(doorPulse.col*100+8,doorPulse.row*100+208,84,84)}
  drawWalker(c,pos.x*20+12,pos.y*20+20,false,now,{direction:facing,moving:now-lastMove<250});
  drawWalker(c,Math.min(24,pos.x+1)*20+12,pos.y*20+20,true,now,{direction:facing,moving:now-lastMove<250});
  c.fillStyle='#713944';c.font='7px monospace';
  drawColoredText(c,senderLabel,pos.x*20+10,pos.y*20-2,{theme:'paper',whole:true});
  drawColoredText(c,recipientLabel,Math.min(24,pos.x+1)*20+10,pos.y*20-2,{theme:'paper',whole:true});
  c.restore();
  raf=requestAnimationFrame(draw);
 }
 el.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>{const d={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[b.dataset.dir];move(...d)});
 canvas.onclick=e=>{const box=canvas.getBoundingClientRect(),t=screenToTile({x:e.clientX,y:e.clientY},box,camera,viewWidth,viewHeight),dx=t.x-pos.x,dy=t.y-pos.y;if(!dx&&!dy)return;if(Math.abs(dx)>=Math.abs(dy))move(Math.sign(dx),0);else move(0,Math.sign(dy))};
 const keydown=e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName)||document.querySelector('.window-overlay,.story-overlay'))return;const m={ArrowUp:[0,-1],w:[0,-1],W:[0,-1],ArrowDown:[0,1],s:[0,1],S:[0,1],ArrowLeft:[-1,0],a:[-1,0],A:[-1,0],ArrowRight:[1,0],d:[1,0],D:[1,0]}[e.key];if(m){e.preventDefault();move(...m)}};
 window.addEventListener('keydown',keydown);
 persist();
 if(state.sleighCrashed&&!state.done.marketing)addSleighWreck(canvas,true,recipientLabel);
 raf=requestAnimationFrame(draw);
 return()=>{alive=false;cancelAnimationFrame(raf);window.removeEventListener('resize',sizeCanvas);window.removeEventListener('keydown',keydown)};
}
