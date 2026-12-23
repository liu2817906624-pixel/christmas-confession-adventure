import {drawColoredText} from './colored-words.mjs?v=64';
import {drawArt} from './world-art.mjs?v=64';
export const SEA_CONFIG = {flow:225,boostFlow:550,obstacleSpeed:175,boostMultiplier:2.35,rockInterval:1.85,shieldDuration:3,vortexInterval:.825,bubbleInterval:.7,giftInterval:6.7};
const clamp = (n,a,b) => Math.max(a,Math.min(b,n));
export function createSeaState(){
  return{x:250,y:166,dir:-1,vx:0,rebound:0,hull:3,distance:900,time:0,shield:0,bubble:0,spin:0,spinAngle:0,hitDelay:0,flowOffset:0,particles:[],rings:[],impacts:[],objects:[],flash:0,shake:0,running:false,finished:false,dead:false,timers:{rock:1.1,vortex:.9,bubble:1.3,gift:4.3},spawned:{rock:0,vortex:0,bubble:0,gift:0}};
}
function spray(s,x,y,kind,count,random=Math.random){
  const colors = kind==='stone' ? ['#d6e4f0','#9eb5c7','#ffffff','#7d8fa1'] : kind==='bubble' ? ['#e6f4fc','#c4dff2','#ffffff'] : ['#ffe9a6','#f5c668','#fff8db','#d9986c'];
  for(let i=0;i<count;i++){
    const angle = random()*Math.PI*2, speed = 45+random()*(kind==='pickup'?220:160);
    s.particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-40,life:.4+random()*.75,max:1.15,size:2+random()*5,color:colors[i%colors.length],kind});
  }
  s.rings.push({x,y,r:5,life:.6,max:.6,color:kind==='stone'?'#eef6fc':'#ffe6a2'});
}
export function resolveSeaCollision(s,o,random=Math.random){
  const events = []; o.hit = true;
  if(o.type==='gift'){
    s.shield = SEA_CONFIG.shieldDuration; s.bubble = 0; s.spin = 0; s.flash = .3; s.shake = .12;
    spray(s,s.x,s.y,'pickup',70,random);
    for(let i=0;i<3;i++) s.rings.push({x:s.x,y:s.y,r:10+i*12,life:.8,max:.8,color:i%2?'#ffe399':'#fff6d9'});
    events.push('$21.87 held tight! Warm gaslight dash for 3 seconds.');
    return events;
  }
  if(s.shield>0){
    s.impacts.push({x:o.x,y:o.y,type:o.type,life:.65});
    if(o.type==='rock'){ spray(s,o.x,o.y,'stone',24,random); spray(s,o.x,o.y,'crystal',30,random); s.shake=.18; s.flash=.15; events.push('Snowdrift cleared in golden light ✦'); }
    else spray(s,o.x,o.y,o.type==='bubble'?'bubble':'crystal',24,random);
    return events;
  }
  if(s.hitDelay>0) return events;
  if(o.type==='vortex'){ s.spin=2.2; s.bubble=0; s.hitDelay=2.3; events.push('Caught in a swirling carriage gust!'); }
  else if(o.type==='bubble'){ s.bubble=1.8; s.hitDelay=1.9; spray(s,s.x,s.y,'bubble',12,random); events.push('Blizzard gust slowed your steps.'); }
  else if(o.type==='rock'){ s.hull--; s.vx=(Math.sign(s.x-o.x)||-s.dir)*205; s.rebound=.23; s.hitDelay=1.6; s.shake=.3; s.flash=.2; spray(s,o.x,o.y,'stone',12,random); events.push('Slipped on a snowbank! Lost 1 warmth heart.'); }
  return events;
}
export function stepSea(s,dt,random=Math.random){
  if(!s.running) return[]; const events = []; s.time += dt;
  for(const field of ['shield','bubble','spin','hitDelay','flash','shake']) s[field] = Math.max(0,s[field]-dt);
  const boost = s.shield>0 ? SEA_CONFIG.boostMultiplier : 1;
  s.flowOffset = (s.flowOffset - dt*(s.shield>0?SEA_CONFIG.boostFlow:SEA_CONFIG.flow))%560;
  if(s.spin>0) s.spinAngle += dt*15;
  s.rebound = Math.max(0,s.rebound-dt);
  if(s.spin>0) s.vx = 0;
  else if(s.rebound===0){ const target = s.dir*(s.bubble>0?10:150); s.vx += (target-s.vx)*(1-Math.exp(-4.5*dt)); }
  const nextX = s.x + s.vx*dt; s.x = clamp(nextX,45,455); if(s.x!==nextX) s.vx = 0;
  s.distance = Math.max(0,s.distance - dt*(s.spin>0?0:s.bubble>0?3:s.shield>0?34:20));
  for(const type of ['rock','vortex','bubble','gift']){
    s.timers[type] -= dt;
    if(s.timers[type]<=0){
      const near = s.x + (random()-.5)*85;
      const x = type==='gift' ? clamp(near,52,448) : 55+random()*390;
      s.objects.push({x,y:585,type}); s.spawned[type]++;
      s.timers[type] += SEA_CONFIG[type+'Interval']*(.9+random()*.2);
    }
  }
  for(const o of s.objects){
    o.y -= dt*SEA_CONFIG.obstacleSpeed*boost*(o.type==='gift'?.9:1);
    if(!o.hit && Math.hypot(o.x-s.x,o.y-s.y)<(o.type==='gift'?39:29)) events.push(...resolveSeaCollision(s,o,random));
  }
  s.objects = s.objects.filter(o=>o.y>-45 && !o.hit);
  if(s.shield>0){
    for(let i=0;i<2;i++) s.particles.push({x:s.x+(random()-.5)*28,y:s.y-18,vx:(random()-.5)*25,vy:-150-random()*200,life:.45,max:.45,size:1+random()*3,color:['#ffe9a8','#fff9e0','#e8be6c'][i%3],kind:'trail'});
  }
  for(const hit of s.impacts) hit.life -= dt; s.impacts = s.impacts.filter(hit=>hit.life>0);
  for(const p of s.particles){ p.life-=dt; p.x+=p.vx*dt; p.y+=p.vy*dt; if(p.kind==='stone') p.vy+=140*dt; }
  s.particles = s.particles.filter(p=>p.life>0);
  for(const r of s.rings){ r.life-=dt; r.r+=dt*150; }
  s.rings = s.rings.filter(r=>r.life>0);
  if(s.hull<=0){ s.running=false; s.dead=true; events.push('Cold feet on Broadway—take a breath and run again.'); }
  if(s.distance<=0){ s.running=false; s.finished=true; }
  return events;
}

function medallion(c,x,y,size,angle=0){
  c.save(); c.translate(x,y); c.rotate(angle);
  const image = drawArt(c,'crystal.svg',-size,-size,size*2,size*2);
  c.restore(); if(image) return;
  c.save(); c.translate(x,y); c.fillStyle='#ecc467'; c.beginPath(); c.arc(0,0,size*.8,0,Math.PI*2); c.fill(); c.restore();
}

export function drawSea(c,s){
  c.save();
  if(s.shake>0) c.translate(Math.sin(s.time*95)*s.shake*10,Math.cos(s.time*81)*s.shake*7);
  // 1905 twilight snowy Broadway backdrop
  const bg = c.createLinearGradient(0,0,500,560);
  bg.addColorStop(0,'#2e3c4e'); bg.addColorStop(1,'#46586e');
  c.fillStyle = bg; c.fillRect(-10,-10,520,580);
  // Scrolling cobblestones
  for(let r=0;r<19;r++){
    const yy = ((r*32+s.flowOffset)%560+560)%560;
    for(let q=0;q<9;q++){
      const xx = 34 + q*48 + (r%2)*20;
      c.fillStyle = (r+q)%3 ? '#3b4a5c' : '#4a5a6c';
      c.fillRect(xx,yy,42,24);
      c.fillStyle = '#dde9f426';
      c.fillRect(xx+2,yy+2,38,2);
    }
  }
  // Snow-dusted Broadway sidewalks & glowing gas streetlamps
  c.fillStyle = '#dbe5ee'; c.fillRect(0,0,28,560); c.fillRect(472,0,28,560);
  c.fillStyle = '#8b99a8'; c.fillRect(28,0,5,560); c.fillRect(467,0,5,560);
  for(let i=0;i<5;i++){
    const ly = ((i*125+s.flowOffset)%560+560)%560;
    for(const lx of [16,484]){
      const halo = c.createRadialGradient(lx,ly,2,lx,ly,38);
      halo.addColorStop(0,'#ffe7a166'); halo.addColorStop(1,'#ffe7a100');
      c.fillStyle = halo; c.beginPath(); c.arc(lx,ly,38,0,Math.PI*2); c.fill();
      c.fillStyle = '#332c2c'; c.fillRect(lx-3,ly-4,6,10);
      c.fillStyle = '#fff0b8'; c.beginPath(); c.arc(lx,ly,5,0,Math.PI*2); c.fill();
    }
  }
  // Gentle drifting snowflakes over the avenue
  c.fillStyle = '#ffffffaa';
  for(let i=0;i<24;i++){
    const fx = (i*83+s.time*18)%460+20, fy = ((i*57+s.flowOffset*.9)%560+560)%560;
    c.beginPath(); c.arc(fx,fy,1.5+(i%2),0,Math.PI*2); c.fill();
  }
  // Speed trails when carrying the $20 lantern glow
  if(s.shield>0){
    for(let ghost=1;ghost<=4;ghost++){
      c.save(); c.globalAlpha = .15*(1-ghost/5);
      drawArt(c,'della-runner.svg',s.x-22-s.dir*ghost*7,s.y-36-ghost*19,44,66);
      c.restore();
    }
  }
  // Broadway Watch Shop glowing ahead at bottom
  const sx = 250 + Math.sin(s.time*.55)*40, sy = 492;
  const shop = drawArt(c,'sleigh.svg',sx-115,sy-52,230,90);
  if(!shop){
    c.fillStyle = '#5e312e'; c.fillRect(sx-70,sy-24,140,44);
    c.fillStyle = '#fff0c4'; c.textAlign='center'; c.font='11px Georgia'; c.fillText('WATCH SHOP',sx,sy);
  }
  // Obstacles & lantern parcels
  for(const o of s.objects){
    if(o.type==='rock' && drawArt(c,'rock.svg',o.x-25,o.y-27,50,50)) continue;
    if(o.type==='vortex'){ c.save(); c.translate(o.x,o.y); c.rotate(s.time*2); const drawn = drawArt(c,'vortex.svg',-29,-29,58,58); c.restore(); if(drawn) continue; }
    if(o.type==='bubble'){ c.save(); c.translate(o.x,o.y); c.scale(1+Math.sin(s.time*4)*.06,1-Math.sin(s.time*4)*.06); const drawn = drawArt(c,'bubble.svg',-24,-24,48,48); c.restore(); if(drawn) continue; }
    if(o.type==='gift' && drawArt(c,'gift.svg',o.x-20,o.y-21,40,40)){ medallion(c,o.x,o.y-26,8,s.time); continue; }
    c.fillStyle = o.type==='gift' ? '#b83c4e' : '#e0eaf2';
    c.beginPath(); c.arc(o.x,o.y,18,0,Math.PI*2); c.fill();
  }
  // Golden lantern aura when boosted
  if(s.shield>0){
    c.save(); c.translate(s.x,s.y); c.rotate(s.time*1.2);
    c.shadowColor='#ffe69e'; c.shadowBlur=22; c.strokeStyle='#fff0bd'; c.lineWidth=3;
    c.beginPath(); c.arc(0,0,40,0,Math.PI*2); c.stroke(); c.restore();
    for(let i=0;i<3;i++){ const a=s.time*2.2+i*Math.PI*2/3; medallion(c,s.x+Math.cos(a)*42,s.y+Math.sin(a)*42,7,a); }
  }
  // Della running down snowy Broadway
  c.save(); c.translate(s.x,s.y); c.rotate(s.spin>0?s.spinAngle:s.vx*.002);
  const runner = drawArt(c,'della-runner.svg',-22,-36,44,66);
  if(!runner){ c.fillStyle='#7c5238'; c.fillRect(-14,-20,28,36); c.fillStyle='#6b3922'; c.beginPath(); c.arc(0,-20,11,0,Math.PI*2); c.fill(); }
  c.restore();
  for(const hit of s.impacts){
    c.save(); c.globalAlpha=hit.life/.65; c.translate(hit.x,hit.y); c.rotate((.65-hit.life)*2);
    c.strokeStyle='#fff0c4'; c.lineWidth=2; c.beginPath(); c.arc(0,0,22+(.65-hit.life)*26,0,Math.PI*2); c.stroke(); c.restore();
  }
  if(s.bubble>0){ c.strokeStyle='#e6f4fc'; c.lineWidth=3; c.beginPath(); c.arc(s.x,s.y,35,0,Math.PI*2); c.stroke(); }
  for(const r of s.rings){ c.globalAlpha=Math.max(0,r.life/r.max); c.strokeStyle=r.color; c.lineWidth=2; c.beginPath(); c.arc(r.x,r.y,r.r,0,Math.PI*2); c.stroke(); }
  c.globalAlpha = 1;
  for(const p of s.particles){
    c.globalAlpha = clamp(p.life/p.max,0,1); c.fillStyle = p.color;
    c.fillRect(p.x-p.size/2,p.y-p.size/2,p.size,p.kind==='trail'?12:p.size);
  }
  c.globalAlpha = 1;
  if(s.flash>0){ c.fillStyle=`rgba(255,244,205,${s.flash*.4})`; c.fillRect(0,0,500,560); }
  if(!s.running){
    c.fillStyle='#242d3ad4'; c.fillRect(36,229,428,106);
    c.fillStyle='#fff1ce'; c.font='20px Georgia'; c.textAlign='center';
    drawColoredText(c,s.finished?'Reached the Watch Shop!':s.dead?'Snowed in—try once more.':'Rush before closing bell!',250,273,{theme:'snow',maxWidth:400});
    c.font='12px monospace';
    drawColoredText(c,s.finished?'Step inside for the platinum chain.':'Dodge snowbanks · catch warm gaslight',250,307,{theme:'snow',maxWidth:400});
  }
  c.restore();
}

export function mountSea(el,ctx){
  el.innerHTML = `<div class="game-hud"><span>Warmth <strong id="hull">♥ ♥ ♥</strong></span><span>To Watch Shop <strong id="distance">900 m</strong></span><span id="sea-status">Ready</span></div><div class="sea-frame"><canvas class="sea-canvas" id="sea" width="500" height="560" tabindex="0" aria-label="Snowy Broadway rush, steer left or right"></canvas><div class="boost-label" id="boost-label" hidden>✦ $21.87 GASLIGHT DASH ✦</div></div><div class="sea-controls"><button class="secondary-button" id="sea-left">↙ Left</button><button class="primary-button" id="sea-start">Run Broadway</button><button class="secondary-button" id="sea-right">Right ↘</button></div><p class="subtle-note">Use ← / A or → / D to dodge snowbanks and carriage gusts. Catch a warm lantern parcel for a 3s dash.</p>`;
  const canvas = el.querySelector('#sea'), c = canvas.getContext('2d');
  let s = createSeaState(), raf, last = 0, alive = true;
  function hud(){
    el.querySelector('#hull').textContent = Array.from({length:3},(_,i)=>i<s.hull?'♥':'♡').join(' ');
    el.querySelector('#distance').textContent = Math.ceil(s.distance)+' m';
    el.querySelector('#sea-status').textContent = s.shield>0?'◆ Dash '+Math.ceil(s.shield)+'s':s.spin>0?'↻ Gust swirl':s.bubble>0?'○ Slowed':s.finished?'Arrived!':s.running?'Dashing':'Ready';
    el.querySelector('#boost-label').hidden = s.shield<=0;
  }
  function update(now){
    if(!alive||!s.running) return;
    const dt = Math.min(.04,(now-last)/1000||.016); last = now;
    const events = stepSea(s,dt);
    if(events.length){
      const text = events.at(-1); ctx.toast(text);
      ctx.sound?.(/lantern|golden/i.test(text)?'crystal':/swirl/i.test(text)?'vortex':/gust/i.test(text)?'bubble':'shatter');
    }
    hud(); drawSea(c,s);
    if(s.finished){
      el.querySelector('#sea-start').disabled=false; el.querySelector('#sea-start').textContent='Run again';
      ctx.burst('✧'); ctx.complete('sea','With $21.87 in your purse, you reached the Watch Shop for the $21 platinum chain—87 cents to spare!'); return;
    }
    if(s.dead){ el.querySelector('#sea-start').disabled=false; el.querySelector('#sea-start').textContent='Try again'; return; }
    raf = requestAnimationFrame(update);
  }
  function start(){
    if(s.running) return;
    if(s.dead||s.finished) s = createSeaState();
    s.running = true; el.querySelector('#sea-start').disabled = true; last = performance.now(); raf = requestAnimationFrame(update);
  }
  const setdir = d => { if(s.dir!==d) ctx.sound?.('fly',.25); s.dir=d; if(!s.running) drawSea(c,s); };
  el.querySelector('#sea-start').onclick = start;
  el.querySelector('#sea-left').onclick = () => setdir(-1);
  el.querySelector('#sea-right').onclick = () => setdir(1);
  const keydown = e => {
    if(/INPUT|TEXTAREA/.test(e.target.tagName)||document.querySelector('.window-overlay')) return;
    if(['ArrowLeft','ArrowRight','a','d'].includes(e.key)){ e.preventDefault(); setdir(['ArrowLeft','a'].includes(e.key)?-1:1); }
    if(e.code==='Space'){ e.preventDefault(); start(); }
  };
  window.addEventListener('keydown',keydown); hud(); drawSea(c,s);
  return () => { alive=false; s.running=false; cancelAnimationFrame(raf); window.removeEventListener('keydown',keydown); };
}
