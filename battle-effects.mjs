// Velocities are in map units per second. Steering changes velocity gradually.
export function glide(actor,velocity,input,speed,grip,dt,canMove){
 const blend=1-Math.exp(-grip*dt);
 for(const axis of ['x','y']){
  velocity[axis]+=(input[axis]*speed-velocity[axis])*blend;
  const next={...actor,[axis]:actor[axis]+velocity[axis]*dt};
  if(canMove(next))actor[axis]=next[axis];else velocity[axis]*=-.24;
 }
}
export function laserState(id,age,origin,angle,regular){
 if(id<0)return {lines:[],live:false,width:0};
 if(id===7)return {lines:[{...origin,a:angle,ray:true}],live:age>=1.4&&age<5.9,width:24};
 if(id===10||id===11)return {lines:[{...origin,a:id===10?0:Math.PI/2}],live:age>=3.4&&age<4.45,width:270};
 if(id===12)return {lines:regular,live:age>=.93&&age<1.16,width:9};
 if(id===8)return {lines:[{x:-28+Math.min(age/5.6,1)*556,y:250,a:Math.PI/2}],live:age>=.75&&age<5.6&&(age-.75)%1.65<.66,width:15};
 return {lines:regular,live:age>=1.35&&age<1.95,width:8};
}
export function laserTouches(p,beam,width){
 const x=p.x-beam.x,y=p.y-beam.y,dx=Math.cos(beam.a),dy=Math.sin(beam.a);
 return (!beam.ray||x*dx+y*dy>=0)&&Math.abs(x*dy-y*dx)<width/2+4;
}
export function drawLaser(c,beam,live,width,time){
 const dx=Math.cos(beam.a),dy=Math.sin(beam.a),start=beam.ray?0:-760;
 c.save();c.lineCap='round';
 if(!live&&width>=200){
  const pulse=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches?.25:.16+.12*(.5+.5*Math.sin(time*Math.PI*2));
  c.strokeStyle='rgba(255,45,57,'+pulse+')';c.lineWidth=width;c.lineCap='butt';
  c.beginPath();c.moveTo(beam.x+start*dx,beam.y+start*dy);c.lineTo(beam.x+760*dx,beam.y+760*dy);c.stroke();
  c.strokeStyle='#ffb3aa';c.lineWidth=1.5;c.setLineDash([9,7]);
  for(const side of [-1,1]){
   const ox=-dy*width/2*side,oy=dx*width/2*side;
   c.beginPath();c.moveTo(beam.x+start*dx+ox,beam.y+start*dy+oy);c.lineTo(beam.x+760*dx+ox,beam.y+760*dy+oy);c.stroke();
  }
  c.setLineDash([]);
 }
 const layers=live?[[width+Math.max(14,width*.16),'#ff47576b'],[width,'#ff5e42'],[width*.72,'#ffbc68'],[Math.max(3,width*.36),'#ffffed']]:[[Math.max(2,width*.06),'#ffc38c']];
 if(!live){c.setLineDash([6,7]);c.lineDashOffset=-time*22}
 for(const [w,color] of layers){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(beam.x+start*dx,beam.y+start*dy);c.lineTo(beam.x+760*dx,beam.y+760*dy);c.stroke()}
 c.restore();
}
export function crackedGlass(c,w,h,remaining){
 if(remaining<=0)return;
 c.save();c.globalAlpha=Math.min(1,remaining*2);c.strokeStyle='#fff4d7';c.lineWidth=1.4;
 const x=w*.53,y=h*.46,r=Math.max(w,h);
 for(let i=0;i<9;i++){const a=i*.698+.12*Math.sin(i*19),dx=Math.cos(a),dy=Math.sin(a);c.beginPath();c.moveTo(x,y);
 for(let j=1;j<5;j++){const d=r*j*.115,k=Math.sin(7*i+j*13)*r*.025;c.lineTo(x+dx*d-dy*k,y+dy*d+dx*k);if(j===2){c.save();c.stroke();c.beginPath();c.moveTo(x+dx*d-dy*k,y+dy*d+dx*k);c.lineTo(x+dx*d*1.3-dy*22,y+dy*d*1.3+dx*22);c.stroke();c.restore();c.beginPath();c.moveTo(x+dx*d-dy*k,y+dy*d+dx*k)}}
 c.stroke()}c.restore();
}

export function blizzardFlakes(gift, player, shot) {
 const angle=Math.atan2(player.y-gift.y,player.x-gift.x);
 const dx=Math.cos(angle),dy=Math.sin(angle);
 const vertical=Math.abs(dy)>Math.abs(dx);
 const axis=vertical?dy:dx;
 const boundary=axis>0?-36:536;
 return Array.from({length:15},(_,lane)=>{
  const offset=lane===7?0:(lane-7)*16+Math.sin(lane*3+shot*2)*5;
  const x=gift.x-dy*offset,y=gift.y+dx*offset;
  const upstream=((vertical?y:x)-boundary)/axis+lane%3*12;
  return {
   x:x-dx*upstream,y:y-dy*upstream,
   a:angle,speed:125+lane%4*9,turn:0,storm:true,life:8
  };
 });
}

const UMBRELLA_REACH=11;
const UMBRELLA_HALF_WIDTH=11;
export function umbrellaAim(player,flakes,facing) {
 let nearestDistance=Infinity;
 let angle=Math.atan2(facing.y,facing.x);
 for(const flake of flakes){
  const x=flake.x-player.x,y=flake.y-player.y;
  const distanceSquared=x*x+y*y;
  if(distanceSquared<nearestDistance){
   nearestDistance=distanceSquared;
   angle=Math.atan2(y,x);
  }
 }
 return angle;
}

export function umbrellaIntercept(player,angle,from,flake) {
 const nx=Math.cos(angle),ny=Math.sin(angle);
 const start=(from.x-player.x)*nx+(from.y-player.y)*ny;
 const end=(flake.x-player.x)*nx+(flake.y-player.y)*ny;
 if(start<UMBRELLA_REACH||end>UMBRELLA_REACH||end>=start)return false;
 const t=(start-UMBRELLA_REACH)/(start-end);
 const x=from.x+(flake.x-from.x)*t-player.x;
 const y=from.y+(flake.y-from.y)*t-player.y;
 return Math.abs(y*nx-x*ny)<=UMBRELLA_HALF_WIDTH;
}

export function drawUmbrella(c,player,angle,health) {
 c.save();
 c.translate(player.x,player.y);
 c.rotate(angle);
 c.strokeStyle='#efd69a';
 c.lineWidth=2;
 c.beginPath();c.moveTo(8,1);c.lineTo(UMBRELLA_REACH,1);c.stroke();
 c.fillStyle='#153039';
 c.beginPath();
 c.moveTo(UMBRELLA_REACH-2,-UMBRELLA_HALF_WIDTH);
 c.quadraticCurveTo(UMBRELLA_REACH+6.5,0,UMBRELLA_REACH-2,UMBRELLA_HALF_WIDTH);
 c.quadraticCurveTo(UMBRELLA_REACH,9,UMBRELLA_REACH-5,5);
 c.quadraticCurveTo(UMBRELLA_REACH,0,UMBRELLA_REACH-5,-5);
 c.quadraticCurveTo(UMBRELLA_REACH,-9,UMBRELLA_REACH-2,-UMBRELLA_HALF_WIDTH);
 c.closePath();c.fill();c.strokeStyle='#bde9dc';c.stroke();
 c.fillStyle=health<=2?'#ffae8c':'#9cddc7';
 for(let i=0;i<Math.ceil(health/2.5);i++)c.fillRect(UMBRELLA_REACH+1,-9+i*2,2,1);
 c.restore();
}

export function advanceFlashlight(light,dt,illuminated) {
 if(light.off>0){
  light.off=Math.max(0,light.off-dt);
  return;
 }
 light.held=illuminated?light.held+dt:0;
 if(light.held>=3){
  light.held=0;
  light.off=1.25;
 }
}

function shieldVertices(x,y){
 return [{x,y:y-38},{x:x+34,y:y-5},{x,y:y+31},{x:x-34,y:y-5}];
}
export function shieldIntercepts(center,from,to){
 const vertices=shieldVertices(center.x,center.y);
 let enter=0,exit=1;
 for(let i=0;i<vertices.length;i++){
  const a=vertices[i],b=vertices[(i+1)%vertices.length];
  const side=p=>(b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x);
  const start=side(from),end=side(to);
  if(start<0&&end<0)return false;
  if(start<0)enter=Math.max(enter,start/(start-end));
  if(end<0)exit=Math.min(exit,start/(start-end));
 }
 return enter<=exit;
}
export function drawCrystalShield(c,x,y,time) {
 const [top,right,bottom,left]=shieldVertices(x,y);
 const core={x:x+Math.sin(time*1.6)*9,y:y-5};
 const facets=[[top,left,core],[top,core,right],[bottom,left,core],[bottom,core,right]];
 c.save();
 for(const [i,[a,b,d]] of facets.entries()){
  c.fillStyle=['#72e9ff3b','#b9f8ff40','#3095c657','#65c5ec4f'][i];
  c.strokeStyle='#a9f2ff82';c.lineWidth=1;
  c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.lineTo(d.x,d.y);c.closePath();c.fill();c.stroke();
 }
 c.shadowColor='#5cdfff';c.shadowBlur=12;
 c.strokeStyle='#cbf9ff';c.lineWidth=2;
 c.beginPath();c.moveTo(top.x,top.y);c.lineTo(right.x,right.y);
 c.lineTo(bottom.x,bottom.y);c.lineTo(left.x,left.y);c.closePath();c.stroke();
 for(let i=0;i<5;i++){
  const angle=time*1.8+i*Math.PI*2/5;
  c.fillStyle='#b6f7ff';
  c.fillRect(x+Math.cos(angle)*40-1,y-4+Math.sin(angle)*36-1,2,2);
 }
 c.restore();
}

export function drawCrystalBreak(c,x,y,age,direction) {
 if(age<0||age>=.85)return;
 const progress=age/.85;
 c.save();
 c.globalAlpha=1-progress;
 c.strokeStyle='#8de9ff';c.lineWidth=2;
 c.beginPath();c.arc(x,y,19+age*92,0,Math.PI*2);c.stroke();
 c.fillStyle='#e5fcff';
 for(let i=0;i<20;i++){
  const angle=i*2.4, radius=16+age*(48+i%6*15);
  c.save();
  c.translate(x+Math.cos(angle)*radius+Math.cos(direction)*age*46,
   y+Math.sin(angle)*radius+Math.sin(direction)*age*46);
  c.rotate(angle+age*(2+i%4));
  c.fillStyle=['#e5fcff','#6dddf6','#55a8e5'][i%3];
  c.beginPath();c.moveTo(5+i%4,0);c.lineTo(-3,3);c.lineTo(-5,-2);c.closePath();c.fill();
  c.restore();
 }
 c.restore();
}

export function drawChargeTrail(c,charge,time) {
 if(!charge.fired)return;
 const length=Math.max(0,Math.min(170,(time-charge.at-2)*165));
 if(!length)return;
 c.save();
 c.translate(charge.x,charge.y);c.rotate(charge.a);
 const glow=c.createLinearGradient(8,0,-length,0);
 glow.addColorStop(0,charge.second?'#fff1b4de':'#ffab81e8');
 glow.addColorStop(1,'#ff7b6000');
 c.strokeStyle=glow;c.lineCap='round';
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 const count=Math.floor(length/7);
 for(let i=0;i<count;i++){
  const phase=(time*1.5+i*.617)%1;
  const distance=8+i*7;
  const spread=4+distance*.11;
  const y=Math.sin(i*2.4+(reduced?0:phase*3))*spread;
  const radius=2+distance*.025;
  c.globalAlpha=(1-distance/180)*.48;
  c.fillStyle=i%2?'#ead8b4':'#b6a38c';
  c.beginPath();c.ellipse(-distance,y,radius*1.7,radius,0,0,Math.PI*2);c.fill();
 }
 c.globalAlpha=1;
 for(const [i,y] of [-9,0,9].entries()){
  c.lineWidth=i===1?5:2;
  c.beginPath();c.moveTo(-8,y);c.lineTo(-length,y*1.65);c.stroke();
 }
 c.restore();
}
