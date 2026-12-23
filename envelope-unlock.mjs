import {PIECES} from './core.mjs?v=61';
import {pieceArt} from './packing.mjs?v=61';
import {shouldPlayEnvelopeUnlock,markEnvelopeOpened} from './ending-progress.mjs?v=61';
import {getRecipient} from './confession-config.mjs?v=61';
export const ENVELOPE_TOKENS=[
 {id:'normal',stage:'ending',label:'水晶',art:'<img src="assets/art16/crystal.svg" alt="">'},
 {id:'horror',stage:'horror',label:'血月',art:'<img src="assets/art16/blood-moon.svg" alt="">'},
 {id:'snow',stage:'wallpaper',label:'雪花',art:'<img src="assets/art16/snowflake.svg" alt="">'}
];
export const ENVELOPE_TIMING={lift:900,fly:1500,gap:650,travel:1050,gather:5950,open:6650,end:7600};
const clamp=value=>Math.max(0,Math.min(1,value)),ease=value=>value*value*(3-2*value);
export function envelopeTokenFrame(index,elapsed,{origins,width,targetX,targetY,radius=90,reduced=false}){
 const origin=origins?.[index]||{x:width*[.13,.5,.87][index],y:targetY-155},lift=ease(clamp((elapsed-index*90)/720)),from={x:origin.x,y:origin.y-52},departure=ENVELOPE_TIMING.fly+index*ENVELOPE_TIMING.gap,arrival=departure+ENVELOPE_TIMING.travel,base=-Math.PI/2+index*Math.PI*2/3;
 const orbit=time=>({x:targetX+Math.cos(base+(time-arrival)/750)*radius,y:targetY+Math.sin(base+(time-arrival)/750)*36});
 let x=origin.x,y=origin.y-52*lift,scale=.4+.6*lift,opacity=clamp((elapsed-index*90)/320),phase='lift',rotation=Math.sin(elapsed/400+index)*10;
 if(elapsed>=ENVELOPE_TIMING.lift&&elapsed<departure){y=from.y+Math.sin(elapsed/190+index)*3;phase='hover'}
 if(elapsed>=departure&&elapsed<arrival){const p=clamp((elapsed-departure)/ENVELOPE_TIMING.travel),q=ease(p),to=orbit(arrival);x=from.x+(to.x-from.x)*q+Math.sin(p*Math.PI)*(index-1)*24;y=from.y+(to.y-from.y)*q-Math.sin(p*Math.PI)*70;scale=1-.15*q;phase='flight'}
 if(elapsed>=arrival){({x,y}=orbit(elapsed));scale=.85;phase='orbit';if(index===2)rotation=(elapsed-arrival)/8}
 if(elapsed>=ENVELOPE_TIMING.gather){const p=ease(clamp((elapsed-ENVELOPE_TIMING.gather)/(ENVELOPE_TIMING.open-ENVELOPE_TIMING.gather))),at=orbit(ENVELOPE_TIMING.gather);x=at.x+(targetX-at.x)*p;y=at.y+(targetY-at.y)*p;scale=.85*(1-p);opacity=1-p;phase='gather'}
 if(reduced){x=targetX+(index-1)*48;y=targetY-36;scale=.85;rotation=0}
 return{x,y,scale,opacity,rotation,phase,arrived:elapsed>=arrival,depth:Math.round(y-targetY)};
}
export function mountEnvelopeUnlock(scene,ctx){
 if(!shouldPlayEnvelopeUnlock(ctx.state))return()=>{};
 const button=scene.querySelector('#open-envelope'),paper=scene.querySelector('.envelope-letter'),seal=button.querySelector?.('.mail-seal'),scope=scene.closest?.('main')||document,sourceButtons=ENVELOPE_TOKENS.map(token=>scope.querySelector('[data-ending-stage="'+token.stage+'"]')),controls=scope.querySelector('.home-ending-controls'),layer=document.createElement('div');
 layer.className='envelope-token-layer envelope-token-ceremony';layer.setAttribute('aria-hidden','true');layer.innerHTML='<div class="envelope-orbit-aura"></div>'+ENVELOPE_TOKENS.map((token,index)=>'<span class="envelope-ending-token token-'+token.id+'" data-token="'+index+'">'+token.art+'<small>'+token.label+'</small><i class="keepsake-trail"></i><i class="keepsake-spark">✧</i></span>').join('')+'<div class="envelope-unseal-flare"><b></b><em>✦</em>'+Array.from({length:18},(_,i)=>'<i style="--ray:'+i*20+'deg;--reach:'+(50+i%4*22)+'px;--delay:'+i%3*.025+'s">'+(i%2?'✦':'✧')+'</i>').join('')+'</div>';
 document.body.appendChild(layer);
 const actors=[...layer.querySelectorAll('[data-token]')],aura=layer.querySelector('.envelope-orbit-aura'),flare=layer.querySelector('.envelope-unseal-flare'),caption=scene.parentElement?.querySelector('.gift-caption');let alive=true,raf,start=null,opened=false,focusedSources=false,focusedLetter=false,frozenOrigins=null,flarePoint=null,departed=new Set(),stamped=new Set();
 const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;if(reduced)layer.classList.add('envelope-tokens-reduced');
 button.disabled=true;button.setAttribute('aria-busy','true');button.classList.remove('letter-unsealed');button.classList.add('letter-sealed-ready');scene.classList.remove('gift-scene-unsealed');scene.classList.add('envelope-unlock-active');sourceButtons.forEach((source,index)=>source?.classList.add('ending-token-source','ending-token-source-'+ENVELOPE_TOKENS[index].id));
 if(caption)caption.textContent='✦ 三段旅程，正在把心意送来。✦';
 function origins(){const fallback=button.getBoundingClientRect();return sourceButtons.map((source,index)=>{const box=source?.getBoundingClientRect?.();return box&&box.width?{x:box.left+box.width/2,y:box.top+box.height*.5}:{x:fallback.left+fallback.width*(index+.5)/3,y:fallback.top-95}})}
 function open(geometry){
  if(!alive||opened)return;opened=true;ctx.sound?.('seal');flarePoint={x:geometry.targetX,y:geometry.targetY};markEnvelopeOpened(ctx.state);ctx.save();ctx.onEnvelopeOpened?.();button.disabled=false;button.setAttribute('aria-busy','false');button.setAttribute('aria-label','打开给 '+(getRecipient(ctx.state)||'你')+' 的最后一封信');button.classList.remove('letter-sealed-ready');button.classList.add('letter-unsealed');scene.classList.add('gift-scene-unsealed');scene.classList.remove('envelope-unlock-active');layer.classList.add('envelope-unseal-burst');if(caption)caption.textContent='✦ 三份心意打开了信封。点击读一读最后的信。✦';ctx.burst?.('✦');
 }
 function draw(now){
  if(!alive)return;start??=now+350;const elapsed=(now-start)*(reduced?5:1);if(elapsed>=0&&!focusedSources){focusedSources=true;controls?.scrollIntoView?.({block:'center',behavior:reduced?'instant':'smooth'})}
  const measured=origins();if(elapsed>=ENVELOPE_TIMING.lift&&!frozenOrigins)frozenOrigins=measured;
  if(elapsed>=950&&!focusedLetter){focusedLetter=true;scene.scrollIntoView?.({block:'center',behavior:reduced?'instant':'smooth'})}
  const target=(seal||paper||button).getBoundingClientRect(),geometry={origins:frozenOrigins||measured,width:window.innerWidth,targetX:target.left+target.width/2,targetY:target.top+target.height*(seal?.5:.24),radius:Math.min(96,button.getBoundingClientRect().width*.36),reduced};let arrived=0;
  actors.forEach((actor,index)=>{const frame=envelopeTokenFrame(index,elapsed,geometry);actor.style.transform='translate('+frame.x+'px,'+frame.y+'px) translate(-50%,-50%) rotate('+frame.rotation+'deg) scale('+frame.scale+')';actor.style.opacity=String(frame.opacity);actor.style.zIndex=String(10+(frame.depth>0?2:0));actor.dataset.phase=frame.phase;if(['flight','orbit','gather'].includes(frame.phase)&&!departed.has(index)){departed.add(index);sourceButtons[index]?.classList.add('keepsake-departed');ctx.sound?.('fly',.6)}if(frame.arrived){arrived++;if(!stamped.has(index)){stamped.add(index);paper?.querySelector?.('[data-keepsake="'+ENVELOPE_TOKENS[index].id+'"]')?.classList.add('stamp-arrived');ctx.sound?.('orbit',.5)}}});
  button.dataset.chargedCount=String(arrived);aura.style.transform='translate('+geometry.targetX+'px,'+geometry.targetY+'px) translate(-50%,-50%)';aura.style.opacity=arrived&&elapsed<ENVELOPE_TIMING.open?'1':'0';if(elapsed>=ENVELOPE_TIMING.open)open(geometry);const burst=flarePoint||geometry;flare.style.left=(burst.x??burst.targetX)+'px';flare.style.top=(burst.y??burst.targetY)+'px';
  if(elapsed>=ENVELOPE_TIMING.end){layer.remove();sourceButtons.forEach((source,index)=>source?.classList.remove('ending-token-source','ending-token-source-'+ENVELOPE_TOKENS[index].id,'keepsake-departed'));return}raf=requestAnimationFrame(draw);
 }
 raf=requestAnimationFrame(draw);
 return()=>{alive=false;cancelAnimationFrame(raf);layer.remove();button.disabled=false;button.setAttribute('aria-busy','false');scene.classList.remove('envelope-unlock-active');delete button.dataset.chargedCount;sourceButtons.forEach((source,index)=>source?.classList.remove('ending-token-source','ending-token-source-'+ENVELOPE_TOKENS[index].id,'keepsake-departed'))};
}
