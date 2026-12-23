import {playEffect} from './festival-audio.mjs?v=66';
import {getRecipient} from './confession-config.mjs?v=66';
const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SLEIGH = 'assets/runaway-sleigh.svg';
const pause = (ms,signal) => new Promise(resolve=>{
  if(signal?.aborted){resolve(false);return}
  const t = setTimeout(()=>{signal?.removeEventListener('abort',abort);resolve(true)},ms);
  const abort = ()=>{clearTimeout(t);resolve(false)};
  signal?.addEventListener('abort',abort,{once:true});
});
const transform = p => `translate3d(${p.x}px,${p.y}px,0) rotate(${p.angle||0}deg) scale(${p.scale??1})`;
export function theftRoute({width,height,pickupX,pickupY,shipWidth}){
  const left = pickupX - shipWidth*.5, top = pickupY - shipWidth*.18;
  return[
    {offset:0,x:width+30,y:height*.46,angle:-28},
    {offset:.14,x:width*.35,y:height*.05,angle:23},
    {offset:.28,x:width*.05,y:height*.47,angle:-34},
    {offset:.42,x:width*.63,y:height*.64,angle:32},
    {offset:.55,x:left,y:top,angle:-7},
    {offset:.65,x:left+28,y:top-25,angle:24},
    {offset:.8,x:width*.54,y:height*.23,angle:-25},
    {offset:1,x:8-shipWidth*.24,y:7-shipWidth*.1,angle:-13,scale:.48}
  ];
}
export function crashRoute({width,height,targetX,targetY,shipWidth}){
  const end = {x:targetX-shipWidth/2,y:targetY-shipWidth*140/720};
  return[
    {offset:0,x:8-shipWidth*.24,y:7-shipWidth*.1,angle:-13,scale:.48},
    {offset:.2,x:width*.05,y:height*.06,angle:26,scale:.65},
    {offset:.43,x:width*.42,y:height*.12,angle:175,scale:.9},
    {offset:.68,x:width*.18,y:height*.4,angle:395},
    {offset:1,...end,angle:740,scale:1}
  ];
}
function lockPage(){
  const shell = document.querySelector('.site-shell'), old = shell?.inert;
  if(shell) shell.inert = true;
  const noScroll = e => e.preventDefault();
  const noPageKeys = e => { if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','PageUp','PageDown','Home','End',' '].includes(e.key)) e.preventDefault(); };
  window.addEventListener('wheel',noScroll,{passive:false,capture:true});
  window.addEventListener('touchmove',noScroll,{passive:false,capture:true});
  window.addEventListener('keydown',noPageKeys,true);
  return()=>{
    if(shell) shell.inert = !!old;
    window.removeEventListener('wheel',noScroll,true);
    window.removeEventListener('touchmove',noScroll,true);
    window.removeEventListener('keydown',noPageKeys,true);
  };
}
function scene(caption,width,recipientName=''){
  const tag = esc(recipientName||'Della');
  const overlay = document.createElement('div');
  overlay.className = 'story-overlay';
  overlay.setAttribute('role','status');
  overlay.setAttribute('aria-live','polite');
  overlay.innerHTML = `<div class="story-sleigh" style="width:${width}px"><img src="${SLEIGH}" alt="1905 winter post sleigh"><span class="stolen-name-tag">${tag}</span><span class="sleigh-question">?!</span><div class="sleigh-flying-ribbons" aria-hidden="true">${Array.from({length:20},(_,i)=>`<i style="--spark-i:${i}">${i%2?'✦':'❄'}</i>`).join('')}</div></div><div class="story-caption">${caption}</div>`;
  document.body.appendChild(overlay);
  return{overlay,actor:overlay.querySelector('.story-sleigh')};
}
async function run(actor,route,duration,signal){
  if(signal?.aborted) return false;
  if(!actor.animate){actor.style.transform=transform(route.at(-1));return pause(duration,signal)}
  const animation = actor.animate(route.map(p=>({offset:p.offset,transform:transform(p)})),{duration,easing:'linear',fill:'forwards'});
  const abort = ()=>animation.cancel();
  signal?.addEventListener('abort',abort,{once:true});
  try{await animation.finished;return !signal?.aborted}catch{return false}finally{signal?.removeEventListener('abort',abort)}
}
export async function playNameTheft({onPickup,signal,recipientName=''}){
  playEffect('fly');
  const display = recipientName || getRecipient() || 'Della';
  window.scrollTo({top:0,behavior:'instant'});
  await new Promise(resolve=>requestAnimationFrame(resolve));
  if(signal?.aborted) return false;
  const width = window.innerWidth, height = window.innerHeight, shipWidth = Math.max(230,Math.min(360,width*.76));
  const name = document.querySelector('.hero [data-recipient-name]'), box = name?.getBoundingClientRect();
  const pickupX = box ? box.left+box.width/2 : width/2, pickupY = box ? box.top+box.height/2 : height*.3;
  const {overlay,actor} = scene('A Broadway parcel sleigh sweeps past the flat window!',shipWidth,display);
  const unlock = lockPage(), reduced = matchMedia('(prefers-reduced-motion: reduce)').matches, duration = reduced?950:4200;
  let route = theftRoute({width,height,pickupX,pickupY,shipWidth});
  if(reduced) route = [route[0],route[4],route.at(-1)];
  const envelope = document.querySelector('#open-envelope');
  if(envelope && !reduced && overlay.animate){
    const rect = envelope.getBoundingClientRect(), letter = document.createElement('i');
    letter.className = 'flying-letter'; letter.textContent = '✉'; overlay.append(letter);
    const x = Math.max(25,Math.min(width-25,rect.left+rect.width/2)), y = Math.max(30,Math.min(height-30,rect.top+rect.height/2));
    letter.animate([{opacity:0,transform:`translate(${x}px,${y}px) rotate(-8deg) scale(1.3)`},{opacity:1,offset:.18},{opacity:1,transform:`translate(${pickupX}px,${pickupY}px) rotate(-24deg) scale(.5)`}],{delay:duration*.32,duration:duration*.23,fill:'none'});
  }
  let pickedUp = false;
  const pickUp = ()=>{
    if(signal?.aborted||pickedUp) return;
    pickedUp = true; playEffect('paper'); actor.classList.add('carrying-name'); onPickup();
    overlay.querySelector('.story-caption').textContent = `Winter dusk—${display}'s card slips out toward snowy Broadway!`;
  };
  const pickup = setTimeout(pickUp,duration*.55);
  try{const finished=await run(actor,route,duration,signal);if(finished)pickUp();return finished}finally{clearTimeout(pickup);unlock();overlay.remove()}
}
export function syncLostSleigh(state){
  const old = document.querySelector('#lost-name-sleigh');
  if(!state.stolen || state.sleighCrashed || state.done.marketing){old?.remove();return}
  const name = getRecipient(state) || 'Della';
  if(old){
    const sp = old.querySelector('span'); if(sp) sp.textContent = '✉ ' + name;
    old.setAttribute('aria-label',`A winter gust carried ${name}'s card toward Broadway`);
    return;
  }
  const corner = document.createElement('div');
  corner.id = 'lost-name-sleigh'; corner.className = 'lost-name-sleigh';
  corner.setAttribute('aria-label',`A winter gust carried ${name}'s card toward Broadway`);
  corner.innerHTML = `<img src="${SLEIGH}" alt=""><span>✉ ${esc(name)}</span><b>?</b>`;
  document.body.appendChild(corner);
}
export function addSleighWreck(canvas,carrying=true,recipientName=''){
  if(!canvas?.isConnected || canvas.dataset?.following==='true') return;
  const wrap = canvas.closest('.map-wrap'); if(!wrap || wrap.querySelector('.map-sleigh-wreck')) return;
  const name = esc(recipientName || getRecipient() || 'Della');
  const wreck = document.createElement('div');
  wreck.className = 'map-sleigh-wreck';
  wreck.innerHTML = `<img src="${SLEIGH}" alt="Broadway parcel sleigh beside the vestibule">${carrying?`<span>${name} ✉</span>`:''}`;
  wrap.appendChild(wreck);
}
export async function playMazeCrash(canvas,{onImpact,signal,recipientName=''}){
  if(!canvas?.isConnected || signal?.aborted) return false;
  document.querySelector('#lost-name-sleigh')?.remove();
  canvas.scrollIntoView({block:'center',behavior:'instant'});
  await new Promise(resolve=>requestAnimationFrame(resolve));
  if(signal?.aborted) return false;
  const box = canvas.getBoundingClientRect(), targetX = box.left+box.width*.5;
  const targetY = box.top+box.height*(canvas.dataset?.following==='true'?.5:450/700);
  const width = innerWidth, height = innerHeight, shipWidth = Math.max(220,Math.min(300,width*.67));
  playEffect('fly');
  const name = recipientName || getRecipient() || 'Della';
  const {overlay,actor} = scene('The Broadway sleigh glides toward Dillingham Flat...',shipWidth,name);
  const unlock = lockPage(); actor.classList.add('carrying-name');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let route = crashRoute({width,height,targetX,targetY,shipWidth});
  if(reduced) route = [route[0],route.at(-1)];
  try{
    if(!await run(actor,route,reduced?650:2200,signal)) return false;
    playEffect('shatter'); actor.classList.add('sleigh-crashed');
    overlay.querySelector('.story-caption').textContent = 'It halted beside the Dillingham vestibule!';
    const impact = document.createElement('div');
    impact.className = 'sleigh-impact'; impact.style.cssText = `left:${targetX}px;top:${targetY}px`;
    impact.innerHTML = '<b>✦</b>' + Array.from({length:13},(_,i)=>`<i style="--a:${i*28}deg;--r:${35+i%4*11}px">${i%2?'✦':'✧'}</i>`).join('');
    overlay.appendChild(impact); canvas.classList.add('map-impact-shake');
    onImpact(); addSleighWreck(canvas,true,name);
    await pause(reduced?300:700,signal); return true;
  }finally{canvas.classList.remove('map-impact-shake');unlock();overlay.remove()}
}
export function clearStoryEffects(){
  document.querySelectorAll('.story-overlay,.lost-name-sleigh,.mood-fx-stage').forEach(el=>el.remove());
}
export function playMoodEffects(root,changes,groups){
  if(!changes.length) return()=>{};
  playEffect('mood');
  const overlay = document.createElement('div');
  overlay.className = 'mood-fx-stage';
  overlay.setAttribute('role','status');
  overlay.setAttribute('aria-live','polite');
  changes.forEach(({index,delta})=>{
    const meter = root.querySelector(`[data-affinity="${index}"]`), box = meter?.getBoundingClientRect();
    const visible = box && box.top>=45 && box.bottom<innerHeight-90;
    const x = visible ? box.left+box.width/2 : innerWidth*(index+.5)/4;
    const y = visible ? box.top+box.height/2 : 95+(index%2)*28;
    const burst = document.createElement('div');
    burst.className = 'mood-fx ' + (delta>0?'mood-up':'mood-down');
    burst.style.cssText = `left:${x}px;top:${y}px`;
    burst.innerHTML = `<div class="mood-face">${delta>0?'☺':'☹'}</div><strong>${groups[index]} ${delta>0?'+':''}${delta}</strong><span class="mood-ring"></span>${Array.from({length:9},(_,n)=>`<i style="--mx:${Math.cos(n*Math.PI*2/9)*76}px;--my:${Math.sin(n*Math.PI*2/9)*66}px;--delay:${n*.025}s">${delta>0?'♥':'☹'}</i>`).join('')}`;
    overlay.appendChild(burst);
  });
  document.body.appendChild(overlay);
  const timer = setTimeout(()=>overlay.remove(),1700);
  return()=>{clearTimeout(timer);overlay.remove()};
}
