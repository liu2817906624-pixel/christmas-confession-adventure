import {drawColoredText} from './colored-words.mjs?v=61';
import {knownRooms,followCamera,overviewCamera,screenToTile} from './map-progress.mjs?v=61';
import {drawRoomProp,drawWalker,morningWindow} from './world-art.mjs?v=61';
import {CONTENT} from './core.mjs?v=61';
import {isInitialMaze,roomPalette,hasPlayedMarketing,promptMarketingReplay} from './story-state.mjs?v=61';
import {addSleighWreck} from './story-effects.mjs?v=61';
import {ROOM_NAMES,roomFromTile,branchDecision,morningAccess,validBirthday} from './hidden-rules.mjs?v=61';
import {drawHandholdingPair,drawBirthdayCake} from './scenery.mjs?v=61';
import {getRecipient,getSender,getBirthdayHint} from './confession-config.mjs?v=61';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const BINGO_LINES=["B is for being there","I is for inside my heart","N is for knowing I'm going to stay","G is for giving it all to you","O is for only you that I adore"];
const LYRIC_BEAT=2250, lettersEnd=2450+5*LYRIC_BEAT, flightStart=lettersEnd+300, sequenceEnd=flightStart+1250;
const GLYPHS={B:['1110','1001','1110','1001','1110'],I:['111','010','010','010','111'],N:['1001','1101','1011','1001','1001'],G:['0111','1000','1011','1001','0111'],O:['0110','1001','1001','1001','0110']};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function mountMaze(el,ctx){
 const state=ctx.state;
 if(state.wallpaperUnlocked&&state.santaGuideSpoken&&state.mazePos?.y<=1){state.mazePos={x:12,y:8};state.guideUntil=0}
 const initial=isInitialMaze(state.done);let pos={...(state.mazePos||{x:12,y:8})},raf,lastFrame=-Infinity,lastBlur='',morningCache=null,alive=true,sequenceStart=null,transitionStart=null,dissolve=null,camera={zoom:1.8,x:250,y:180},birthdayRevealAt=null,footprints=[],lastMove=0,facing=0,doorPulse=null,lastSequenceTone=-1;
 const senderLabel=getSender(state,'我'),recipientLabel=getRecipient(state)||'你';
 el.innerHTML=`<div class="dialogue" data-paired="true"><span class="avatar">✣</span><p><strong>${esc(senderLabel)} &amp; ${esc(recipientLabel)}</strong><span id="map-narration">${state.easterUnlocked?'BINGO 的光还亮着。圣诞老人换了个地方，好像在等我们。':state.done.marketing?'名字找回来了。地图上，也许还留着别的故事。':'我们一起走。每个房间都有自己的要求——先看看，我们拥有什么。'}</span></p></div><div class="map-bottom map-toolbar"><div class="map-help"><span class="room-indicator" id="room-current">BINGO 广场</span><br>方向键 / WASD 移动 · 走入房间<br>点击相邻格也可以走</div><div class="dpad"><button data-dir="up" aria-label="向上">↑</button><button data-dir="left" aria-label="向左">←</button><button data-dir="down" aria-label="向下">↓</button><button data-dir="right" aria-label="向右">→</button></div></div><div class="map-wrap"><canvas id="map" class="map-canvas" width="700" height="560" data-following="true" tabindex="0" aria-label="${esc(senderLabel)}与${esc(recipientLabel)}的BINGO迷宫，方向键移动，走入房间"></canvas></div><p class="egg-lyrics" aria-live="polite"></p><div class="legend"><span><i></i>未探索</span><span><i class="done"></i>已完成</span><span><i class="locked"></i>缺少条件</span></div>`;
 const canvas=el.querySelector('canvas'),c=canvas.getContext('2d'),wrap=canvas.closest('.map-wrap'),sleigh=new Image();sleigh.src='assets/runaway-sleigh.svg';c.imageSmoothingEnabled=false;
 let portrait=false,viewWidth,viewHeight,mapExpansion,focusOnFirstFrame=true;
 const lyric=el.querySelector('.egg-lyrics');let lastLyric=-1;
 const toolbar=el.querySelector('.map-toolbar');
 const reducedMotion=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 function sizeCanvas(){
  const width=portrait||typeof innerWidth==='number'&&innerWidth<=700?500:700;
  const height=portrait?700:560;
  if(width===viewWidth&&height===viewHeight)return;
  viewWidth=canvas.width=width;
  viewHeight=canvas.height=height;
  c.imageSmoothingEnabled=false;
 }
 function expandMap(animate=false){
  const before=wrap.getBoundingClientRect?.().height;
  portrait=true;
  wrap.classList.add('secret-map-view');
  sizeCanvas();
  const after=wrap.getBoundingClientRect?.().height;
  if(animate&&!reducedMotion()&&before>0&&after>before){
   mapExpansion=wrap.animate?.([{maxHeight:before+'px'},{maxHeight:after+'px'}],{duration:440,easing:'cubic-bezier(.22,.61,.36,1)'});
  }
 }
 function keepMapPointVisible(worldY,{center=false,behavior='instant'}={}){
  if(!portrait||typeof window.scrollBy!=='function')return;
  const box=canvas.getBoundingClientRect();
  const viewportHeight=window.innerHeight;
  const top=(toolbar?.getBoundingClientRect?.().height||0)+20,bottom=viewportHeight-24;
  const y=box.top+((worldY-camera.y)*camera.zoom/viewHeight+.5)*box.height;
  let delta=0;
  if(box.height<=bottom-top){
   if(box.top<top)delta=box.top-top;
   else if(box.bottom>bottom)delta=box.bottom-bottom;
  }else if(center||y<top+25||y>bottom-25){
   delta=clamp(y-(top+bottom)/2,box.top-top,box.bottom-bottom);
  }
  if(Math.abs(delta)>2)window.scrollBy({top:delta,behavior});
 }
 const onResize=()=>{mapExpansion?.cancel();sizeCanvas()};
 sizeCanvas();
 if(state.easterUnlocked&&!state.wallpaperUnlocked)expandMap();
 window.addEventListener('resize',onResize);
 const mapBg=CONTENT.mapImage?new Image():null;if(mapBg)mapBg.src=CONTENT.mapImage;
 const at=()=>roomFromTile(pos.x,pos.y),info=(col,row)=>({col,row,name:ROOM_NAMES[row]?.[col]}),stage=r=>r.col===0&&r.row===0?'packing':r.col===0&&r.row===1?'sea':r.col===0&&r.row===2?'piano':r.col===1&&r.row===2?'marketing':r.col===2&&r.row===2?'ending':null;
 const mainAllowed=r=>{const st=stage(r);return st==='packing'||st==='sea'&&state.done.packing||st==='piano'&&state.done.sea||st==='marketing'&&state.done.piano||st==='ending'&&state.done.marketing};
 function visualAllowed(r){if(r.col===1&&r.row===3){const minute=Math.floor(Date.now()/60000);if(!morningCache||morningCache.minute!==minute||morningCache.bypass!==state.morningBypass)morningCache={minute,bypass:state.morningBypass,value:morningAccess(new Date(),state.morningBypass).allowed};return morningCache.value}const b=branchDecision(r,null,{dx:0,dy:0},state,null);if(!b)return!!mainAllowed(r);return b.kind==='egg'?!!state.easterUnlocked:b.kind==='birthday'?!!state.birthdayVerified:b.allowed}
 function completed(r){const st=stage(r);if(st)return!!state.done[st];if(r.col===0&&r.row===3)return state.easterUnlocked;if(r.col===1&&r.row===3)return state.morningVisited;if(r.col===0&&r.row===4)return state.birthdayVerified;if(r.col===1&&r.row===4)return state.moonSolved;return false}
 function say(title,message){ctx.sound?.('locked');wrap.classList.add('door-blocked');setTimeout(()=>wrap.classList.remove('door-blocked'),400);ctx.modal(title,message,[{label:'知道啦',action:()=>{}}])}
 function blocked(r){
  const lines=['先整理行李，才能启程。','猫狗房间：需要带一只猫或狗。我们今天没有带毛茸茸的伙伴。','米饭房间：要吃下好多好多米饭。我们的胃好像装不下……','家人房间：需要带着满满的家庭合照通关。今天我们先去别处逛逛吧。','需要熟练掌握三门语言才能进入。我们还在努力学习中。'];
  let message=r.row===0?lines[r.col]:'圣诞老人的脚印没有通向这个房间。先沿着已经找到的线索走吧。';
  if(r.col===1&&r.row===1)message=`${esc(senderLabel)}：我会一点小小把戏！<br>门：这里要求的是舞台魔术。<br>${esc(senderLabel)}：……那还是去乐器房间吧。`;
  if(stage(r)&&!mainAllowed(r))message='这个房间还没有准备好。先完成上一站，再一起回来。';say('房间的要求',message);
 }
 function persist(){state.mazePos={...pos};ctx.save();const r=at();el.querySelector('#room-current').textContent=r?`${knownRooms(state).has(r.col+','+r.row)?ROOM_NAMES[r.row][r.col]:'未知房间'} · ${r.col+1} 列 ${r.row+1} 行`:'BINGO 广场'}
 function maybeGuide(){if(state.easterUnlocked&&!state.santaGuideSpoken&&pos.y<10&&Math.abs(pos.x-12)+Math.abs(pos.y-8)<=3){state.santaGuideSpoken=true;state.guideUntil=Date.now()+19000;ctx.save();el.querySelector('#map-narration').textContent='圣诞老人好像发现了什么。'} }
 function commit(next){const dx=next.x-pos.x,dy=next.y-pos.y;facing=dy<0?3:dy>0?0:dx<0?1:2;footprints.push({x:pos.x*20+18,y:pos.y*20+19,t:performance.now()});footprints=footprints.slice(-22);lastMove=performance.now();pos={...next};ctx.sound?.('step',.4);persist();maybeGuide();if(portrait&&sequenceStart===null)keepMapPointVisible(pos.y*20+12,{behavior:reducedMotion()?'instant':'smooth'})}
 function birthdayPrompt(accept){
  ctx.modal('生日房间','门上有一个小小的问题：请输入这个页面的暗号日期（'+esc(getBirthdayHint())+'）',[{label:'先回去想想',action:()=>{}}],'<form id="birthday-form"><input id="birthday-entry" aria-label="暗号日期" placeholder="月 / 日" autocomplete="off" required><button class="primary-button small-button">确定</button><p class="feedback" id="birthday-feedback" role="status"></p></form>');
  const form=document.querySelector('#birthday-form');form.onsubmit=e=>{e.preventDefault();if(!validBirthday(form.querySelector('input').value)){form.querySelector('#birthday-feedback').textContent='好像不对，再想一想？';return}state.birthdayVerified=true;state.done.birthday=true;ctx.save();ctx.dismissModal();accept();ctx.sound?.('success');birthdayRevealAt=performance.now();el.querySelector('#map-narration').textContent='生日房间里，蛋糕慢慢浮现了。'};
 }
 function startSequence(){
  sequenceStart=performance.now();state.easterSequencePending=true;ctx.save();wrap.querySelector('.map-sleigh-wreck')?.remove();expandMap(true);el.querySelectorAll('[data-dir]').forEach(b=>b.disabled=true);el.querySelector('#map-narration').textContent='门从这一侧打开了。有什么正在连成一条线……';
 }
 function tryRoom(r,from,direction,next){
  if(state.moonSolved&&from?.col===1&&from.row===4&&r.col===1&&r.row===3){
   commit(next);return;
  }
  const b=branchDecision(r,from,direction,state);
  if(b){
   if(b.kind==='birthday'&&b.needsBirthday){birthdayPrompt(()=>commit(next));return}
   if(!b.allowed){if(b.kind==='morning'){ctx.sound?.('locked');ctx.modal('早起房间',b.message,[{label:'知道啦',action:()=>{}}],morningWindow(b.clock,b.early));return}say(knownRooms(state).has(r.col+','+r.row)?r.name:'未知房间',b.message);return}
   if(b.kind==='morning'){ctx.modal('早起房间',b.message,[{label:'通过这里 →',action:()=>{state.morningVisited=true;state.done.morning=true;commit(next);ctx.sound?.('reveal')}}],morningWindow(b.clock,b.early));return}
   commit(next);
   if(b.kind==='moon'&&!state.moonSolved){ctx.navigate('moon');return}
   if(b.kind==='egg'&&!state.easterUnlocked)startSequence();
   return;
  }
  if(!mainAllowed(r)){blocked(r);return}doorPulse={col:r.col,row:r.row,until:performance.now()+650};ctx.sound?.('door');commit(next);const st=stage(r);
  if(st==='ending'){state.done.ending=true;ctx.save();ctx.navigate('ending');return}
  if(st==='marketing'&&hasPlayedMarketing(state)){promptMarketingReplay(ctx);return}if(!state.done[st])ctx.navigate(st);
 }
 function startDream(){if(transitionStart!==null)return;transitionStart=performance.now();el.querySelectorAll('[data-dir]').forEach(b=>b.disabled=true);dissolve=document.createElement('div');dissolve.className='night-town-dissolve';document.body.appendChild(dissolve);ctx.setMusic('walk',true)}
 function move(dx,dy){
  if(ctx.isMoonTransitionPlaying?.()||sequenceStart!==null||transitionStart!==null)return;const nx=pos.x+dx,ny=pos.y+dy;
  if(state.santaGuideSpoken&&dy<0&&ny<=1){pos={x:clamp(nx,0,23),y:1};persist();startDream();return}
  if(nx<0||nx>23||ny<1||ny>33){ctx.toast('已经到地图边缘啦，我们得一起留在地图里。');return}
  const next={x:nx,y:ny},to=roomFromTile(nx,ny),from=at();
  if(to&&(!from||from.col!==to.col||from.row!==to.row)){tryRoom(info(to.col,to.row),from,{dx,dy},next);return}commit(next);
 }
 function bubble(x,y,text){c.save();c.font='10px "Songti SC",serif';const w=Math.min(235,c.measureText(text).width+20),left=clamp(x-w/2,5,495-w),top=Math.max(34,y-48);c.fillStyle='#fff6db';c.strokeStyle='#b2957a';c.lineWidth=1;c.fillRect(left,top,w,29);c.strokeRect(left,top,w,29);c.beginPath();c.moveTo(x-4,top+29);c.lineTo(x,top+35);c.lineTo(x+4,top+29);c.fill();c.fillStyle='#825561';c.textAlign='center';drawColoredText(c,text,left+w/2,top+18,{theme:'paper'});c.restore()}
 function draw(now){
  if(!alive)return;if(now-lastFrame<30){raf=requestAnimationFrame(draw);return}lastFrame=now;const elapsed=sequenceStart===null?-1:now-sequenceStart,zoomProgress=state.santaGuideSpoken?clamp((8-pos.y)/7,0,1):0,fade=transitionStart===null?0:clamp((now-transitionStart)/1700,0,1),zoom=(portrait?1:1.8)+zoomProgress*2.2+fade*3.7;
  const index=elapsed>=2450&&elapsed<lettersEnd?Math.floor((elapsed-2450)/LYRIC_BEAT):-1;
  if(index!==lastLyric){lastLyric=index;if(lyric)lyric.textContent=BINGO_LINES[index]||''}
  const showFullMap=portrait&&(elapsed>=0||zoom===1);
  camera=showFullMap?overviewCamera({width:viewWidth,height:viewHeight,padding:0}):followCamera(state.mazeCrashViewing?{x:11.5,y:21.7}:pos,{width:viewWidth,height:viewHeight,zoom,previous:camera,smoothing:state.mazeCrashViewing?.22:.18});
  if(focusOnFirstFrame){
   focusOnFirstFrame=false;
   if(portrait)keepMapPointVisible(pos.y*20+12,{center:true});
  }
  if(elapsed>=440&&elapsed<2350&&!reducedMotion()){
   const climb=clamp((elapsed-490)/1730,0,1);
   keepMapPointVisible(650-(650-100)*(climb*climb*(3-2*climb)),{center:true});
  }else if(elapsed>=2350&&elapsed<(flightStart+50)&&reducedMotion())keepMapPointVisible(100);
  else if(elapsed>=(flightStart+50)&&elapsed<(sequenceEnd+50))keepMapPointVisible(450-(450-166)*clamp((elapsed-(flightStart+50))/1200,0,1));
  else if(zoomProgress>0||fade>0)keepMapPointVisible(pos.y*20+12);
  const known=knownRooms(state);
  document.body.classList.toggle('secret-zoom',zoomProgress>0||fade>0);const blur=`${zoomProgress*7+fade*7}px`;if(blur!==lastBlur){document.documentElement.style.setProperty('--dream-blur',blur);lastBlur=blur}if(dissolve)dissolve.style.opacity=String(fade);
  c.fillStyle=state.nightMode?'#23384f':'#d7ddbb';c.fillRect(0,0,viewWidth,viewHeight);c.save();c.translate(viewWidth/2,viewHeight/2);c.scale(camera.zoom,camera.zoom);c.translate(-camera.x,-camera.y);
  for(let y=0;y<35;y++)for(let x=0;x<25;x++){c.fillStyle=state.nightMode?((x+y)%2?'#6f8392':'#778c99'):y<10?((x+y)%2?'#d9dfbb':'#d4dbb6'):((x+y)%2?'#e7dfbb':'#e2d8b4');c.fillRect(x*20,y*20,20,20);if((x*17+y*11)%13===0){c.fillStyle=state.nightMode?'#b9cbd0':'#bac49c';c.fillRect(x*20+5,y*20+13,3,2)}}
  if(mapBg?.complete&&mapBg.naturalWidth)c.drawImage(mapBg,0,200,500,500);
  c.fillStyle=state.nightMode?'#4e696b':'#61784f';c.fillRect(0,0,500,5);c.fillRect(0,0,5,700);c.fillRect(495,0,5,700);c.fillRect(0,695,500,5);
  for(let i=0;i<25;i++){c.fillStyle=state.nightMode?'#56766f':i%3?'#66805a':'#57704c';c.fillRect(i*20,8,17,17);c.fillRect(i*20+5,3,8,25);if(state.nightMode){c.fillStyle=['#ecc68b','#c07885','#b2d1b8'][i%3];c.fillRect(i*20+8,16,3,3)}}
  const letterWidth=9,gap=18,total=[...'BINGO'].reduce((w,ch)=>w+GLYPHS[ch][0].length*9,0)+gap*4;let gx=(500-total)/2;
  for(const[chIndex,ch]of [...'BINGO'].entries()){
   const blink=elapsed>=2450&&elapsed<lettersEnd&&Math.floor((elapsed-2450)/LYRIC_BEAT)===chIndex,all=state.easterUnlocked||elapsed>=lettersEnd;
   c.save();c.fillStyle=blink||all?'#ffe8a0':state.nightMode?'#d0d9ca':'#354537';if(blink||all){c.shadowColor='#ffe59b';c.shadowBlur=12}for(const[yy,line]of GLYPHS[ch].entries())for(const[xx,v]of [...line].entries())if(v==='1')c.fillRect(gx+xx*9,55+yy*9,8,8);c.restore();gx+=GLYPHS[ch][0].length*letterWidth+gap;
  }
  c.textAlign='center';c.fillStyle=state.nightMode?'#b9c6bd':'#76835d';c.font='9px monospace';c.fillText('a little adventure for two',250,126);
  const progress=state.done.marketing?'ending':state.done.piano?'marketing':state.done.sea?'piano':state.done.packing?'sea':'packing';
  for(let row=0;row<5;row++)for(let col=0;col<5;col++){
   const r=info(col,row),x=col*100,y=200+row*100,done=completed(r),target=!initial&&!state.easterUnlocked&&elapsed<0&&stage(r)===progress,open=visualAllowed(r),palette=roomPalette({initial,complete:done,highlight:target,locked:!open});
   if(state.nightMode){palette.floor=done?'#526d77':'#687c89';palette.wall='#384d62';palette.door=open?'#b7b893':'#6b7180';palette.label=target?'#f2d499':'#e2dbc7'}
   const colGlow=col===0&&(state.easterUnlocked||elapsed>=2090||elapsed>=490&&elapsed<2090&&4-Math.floor((elapsed-490)/320)===row);c.save();if(colGlow){c.shadowColor='#ffe1a0';c.shadowBlur=16;c.fillStyle='#e8cf8f'}else c.fillStyle=palette.floor;c.fillRect(x+7,y+7,86,86);c.shadowBlur=0;c.fillStyle=palette.wall;c.fillRect(x,y,100,5);c.fillRect(x,y,5,100);c.fillRect(x+95,y,5,100);c.fillRect(x,y+95,100,5);c.fillStyle=palette.door;c.fillRect(x+42,y,16,7);if(col>0&&row>=2)c.fillRect(x,y+42,7,16);c.fillStyle=colGlow?'#785147':palette.label;c.font='13px "Songti SC",serif';drawRoomProp(c,col,row,x,y,now,known.has(col+','+row),state.nightMode);if(known.has(col+','+row)&&r.name==='Make it shine.'){c.font='11px Georgia,serif';drawColoredText(c,'Make it',x+50,y+56,{theme:state.nightMode?'snow':'paper',whole:true,accent:!colGlow});drawColoredText(c,'shine.',x+50,y+70,{theme:state.nightMode?'snow':'paper',whole:true,accent:!colGlow})}else drawColoredText(c,known.has(col+','+row)?r.name:'???',x+50,y+62,{theme:state.nightMode?'snow':'paper',whole:true,accent:!colGlow});c.font='8px monospace';c.fillText(stage(r)==='ending'?'★ FINISH':done?(row===4&&col===0?'':'✓'):target&&known.has(col+','+row)?'★':row<2?'?':'· · ·',x+50,y+80);c.restore();
  }
  for(const foot of footprints){c.fillStyle=state.nightMode?'#d7e5e552':'#75846b38';c.fillRect(foot.x-4,foot.y,3,2);c.fillRect(foot.x+2,foot.y+3,3,2)}
  if(doorPulse&&now<doorPulse.until){c.strokeStyle='#f3e9b3';c.lineWidth=2;c.strokeRect(doorPulse.col*100+8,doorPulse.row*100+208,84,84)}
  if(state.sleighCrashed&&!state.easterUnlocked&&elapsed<flightStart&&sleigh.complete&&sleigh.naturalWidth)c.drawImage(sleigh,210,433,80,35);
  if(state.birthdayVerified)drawBirthdayCake(c,50,686,now,birthdayRevealAt===null?null:now-birthdayRevealAt,state.nightMode);
  if(state.easterUnlocked||elapsed>=2090){c.save();c.strokeStyle='#f8de8a';c.shadowColor='#ffe5a1';c.shadowBlur=10;c.lineWidth=2;c.beginPath();c.moveTo(50,250);c.lineTo(50,650);c.stroke();c.restore()}
  if(state.easterUnlocked||elapsed>=flightStart){let sx=250,sy=166;if(elapsed>=flightStart&&elapsed<sequenceEnd){const p=(elapsed-flightStart)/1250;sx+=Math.sin(p*Math.PI)*82;sy=450+(166-450)*p}const mirror=Math.floor(now/3000)%2?-1:1;c.save();c.translate(sx,sy+Math.sin(now/700)*2);c.scale(mirror,1);if(sleigh.complete&&sleigh.naturalWidth)c.drawImage(sleigh,-44,-18,88,35);c.restore();if(state.santaGuideSpoken&&Date.now()<state.guideUntil&&zoomProgress<.4)bubble(sx,sy,'你一直往上走走看：）')}
  if(zoomProgress>0||fade>0)drawHandholdingPair(c,pos.x*20+20,pos.y*20+20,1,now/250,clamp((zoomProgress-.35)/.65,0,1));else{drawWalker(c,pos.x*20+12,pos.y*20+20,false,now,{direction:facing,moving:now-lastMove<250});drawWalker(c,Math.min(24,pos.x+1)*20+12,pos.y*20+20,true,now,{direction:facing,moving:now-lastMove<250});c.fillStyle=state.nightMode?'#f5ddbe':'#713944';c.font='7px monospace';drawColoredText(c,senderLabel,pos.x*20+10,pos.y*20-2,{theme:state.nightMode?'snow':'paper',whole:true});drawColoredText(c,recipientLabel,Math.min(24,pos.x+1)*20+10,pos.y*20-2,{theme:state.nightMode?'snow':'paper',whole:true})}
  if(!ctx.isMoonTransitionPlaying?.()&&Date.now()<state.snowQuestionUntil&&zoomProgress<.3)bubble(pos.x*20+12,pos.y*20,'为什么新加坡会下雪......');c.restore();
  if(!portrait){c.save();c.translate(viewWidth-700,0);c.fillStyle='#152b38c9';c.fillRect(591,10,99,139);c.fillStyle='#e8e2c3';c.font='8px monospace';c.textAlign='center';drawColoredText(c,'BINGO',640,23,{theme:'snow',whole:true});for(let rr=0;rr<5;rr++)for(let cc=0;cc<5;cc++){c.fillStyle=known.has(cc+','+rr)?(completed(info(cc,rr))?'#e7c782':'#88a5a2'):'#394c58';c.fillRect(600+cc*16,49+rr*18,14,16);if(cc===2&&rr===2){c.fillStyle='#fff1b1';c.fillText('★',607+cc*16,61+rr*18)}}c.fillStyle='#fffaf0';c.fillRect(600+pos.x/5*16,pos.y<10?33+pos.y/10*13:49+(pos.y-10)/5*18,4,4);c.restore();}
  if(elapsed>=490&&elapsed<lettersEnd){const tone=elapsed<2090?Math.floor((elapsed-490)/320):elapsed>=2450?5+Math.floor((elapsed-2450)/LYRIC_BEAT):-1;if(tone>=0&&tone!==lastSequenceTone){lastSequenceTone=tone;ctx.sound?.('bell',.6)}}
  if(elapsed>=sequenceEnd){sequenceStart=null;state.easterUnlocked=true;state.easterSequencePending=false;keepMapPointVisible(pos.y*20+12,{center:true,behavior:reducedMotion()?'instant':'smooth'});ctx.save();el.querySelectorAll('[data-dir]').forEach(b=>b.disabled=false);el.querySelector('#map-narration').textContent='BINGO 连成了一条线。圣诞老人飞回了我们最初站着的地方。'}
  if(fade>=1){state.wallpaperUnlocked=true;state.guideUntil=0;state.mazePos={x:12,y:8};ctx.save();ctx.navigate('wallpaper');return}
  raf=requestAnimationFrame(draw);
 }
 const dirs={ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]};
 const keydown=e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName)||document.querySelector('.window-overlay,.story-overlay'))return;const d=dirs[e.key];if(d){e.preventDefault();move(...d)}};
 window.addEventListener('keydown',keydown);el.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>move(...{up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[b.dataset.dir]));
 canvas.onclick=e=>{const point=screenToTile({x:e.clientX,y:e.clientY},canvas.getBoundingClientRect(),camera,viewWidth,viewHeight),x=point.x,y=point.y,dx=x-pos.x,dy=y-pos.y;if(Math.abs(dx)+Math.abs(dy)===1)move(dx,dy);else ctx.toast('点相邻格，或用上方方向键，一步一步走。')};
 persist();if(state.easterSequencePending)startSequence();maybeGuide();raf=requestAnimationFrame(draw);
 return()=>{const ratio=canvas.getBoundingClientRect?.()?.width/viewWidth;if(ratio>0)state.battleMapScale=ratio*(portrait?1:1.8);alive=false;cancelAnimationFrame(raf);window.removeEventListener('keydown',keydown);window.removeEventListener('resize',onResize);mapExpansion?.cancel();dissolve?.remove();document.body.classList.remove('secret-zoom');document.documentElement.style.removeProperty('--dream-blur')};
}
