let dispose=()=>{};
export function syncFinaleHome(active,flash=false){
 dispose();dispose=()=>{};document.body.classList.toggle('finale-home',active);
 if(!active)return;
 const layer=document.createElement('div');layer.className='finale-home-art';layer.setAttribute('aria-hidden','true');
 layer.innerHTML='<canvas></canvas><div class="finale-light-curtain">'+Array.from({length:36},(_,i)=>'<i style="--column:'+i+';--tone:'+['#ffce75','#e96b8c','#93e7c7','#9dcfff'][i%4]+';--drop:'+(18+i%7*7)+'px;--phase:-'+i*.17+'s"></i>').join('')+'</div>';
 document.body.append(layer);
 const canvas=layer.querySelector('canvas'),c=canvas.getContext('2d'),sled=new Image();sled.src='assets/runaway-sleigh.svg';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let w,h,frame,last=0,elapsed=0,x=0,y=80,vx=0,vy=0,targetX=100,targetY=120,mouseX=innerWidth*.5,mouseY=innerHeight*.5,shots=0,burst=1,angle=0,mode=0;
 let flakes=[],alive=true;
 function resize(){w=innerWidth;h=innerHeight;const d=Math.min(devicePixelRatio||1,2);canvas.width=w*d;canvas.height=h*d;c.setTransform(d,0,0,d,0,0)}
 function pointer(e){mouseX=e.clientX;mouseY=e.clientY}
 function draw(now){
  if(!alive)return;
  const dt=last?Math.min(.04,(now-last)/1000):0;last=now;
  if(document.hidden){frame=requestAnimationFrame(draw);return}
  elapsed+=dt;
  if(Math.hypot(x-targetX,y-targetY)<60||elapsed%6<dt){
   targetX=60+Math.random()*Math.max(1,w-120);targetY=80+Math.random()*Math.max(1,h-150);
  }
  const distance=Math.max(1,Math.hypot(targetX-x,targetY-y)),speed=reduced?0:65;
  vx+=((targetX-x)/distance*speed-vx)*dt*1.4;vy+=((targetY-y)/distance*speed-vy)*dt*1.4;x+=vx*dt;y+=vy*dt;
  c.clearRect(0,0,w,h);
  if(elapsed>=burst&&!reduced){
   if(!shots){mode=Math.floor(Math.random()*3);angle=Math.atan2(mouseY-y,mouseX-x)}
   const count=mode===1?5:mode===2?12:9;
   for(let i=0;i<count;i++)flakes.push({x,y,a:angle+(mode===1?(i-2)*.19:i*Math.PI*2/count),life:8});
   shots=(shots+1)%10;burst=elapsed+(shots?.33:3.3);
  }
  flakes=flakes.filter(f=>f.life>0);
  for(const f of flakes){f.life-=dt;f.x+=Math.cos(f.a)*dt*62;f.y+=Math.sin(f.a)*dt*62;c.globalAlpha=Math.min(.65,f.life);c.fillStyle='#e9fcff';c.font='15px Georgia';c.fillText('❄',f.x,f.y)}
  c.globalAlpha=1;
  if(sled.complete&&sled.naturalWidth){c.save();c.translate(x,y);c.scale(vx<0?-1:1,1);c.drawImage(sled,-65,-27,130,54);c.restore()}
  frame=requestAnimationFrame(draw);
 }
 resize();x=w*.18;window.addEventListener('resize',resize);window.addEventListener('pointermove',pointer,{passive:true});frame=requestAnimationFrame(draw);
 let white;
 if(flash){white=document.createElement('div');white.className='finale-whiteout';document.body.append(white);const a=white.animate([{opacity:1},{opacity:1,offset:.22},{opacity:0}],{duration:reduced?350:1450,fill:'both'});a.onfinish=()=>white.remove()}
 dispose=()=>{alive=false;cancelAnimationFrame(frame);window.removeEventListener('resize',resize);window.removeEventListener('pointermove',pointer);layer.remove();white?.remove()};
}
