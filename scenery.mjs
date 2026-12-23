import {artImage,drawWalker} from './world-art.mjs?v=61';
import {createDialogueCycle} from './wallpaper-dialogue.mjs?v=61';
import {getRecipient,getSender} from './confession-config.mjs?v=61';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function drawHandholdingPair(c,x,y,scale,phase=0,holding=1){
 c.save();c.translate(x,y);c.scale(scale,scale);drawWalker(c,-7,0,false,phase*180,{moving:true});drawWalker(c,7,0,true,phase*180,{moving:true});if(holding>0){c.strokeStyle='#51444a';c.lineWidth=2.4;c.beginPath();c.moveTo(-3,-7);c.lineTo(0,-7);c.stroke();c.strokeStyle='#e9c69e';c.beginPath();c.moveTo(0,-7);c.lineTo(3,-7);c.stroke()}c.restore();
}

export function drawBirthdayCake(c,x,y,now,elapsed=null,night=false){
 const progress=elapsed===null?1:Math.max(0,Math.min(1,elapsed/1100)),ease=1-(1-progress)**3,opacity=Math.min(1,progress*3),rise=14*(1-ease),scale=.65+.35*ease;
 c.save();c.translate(x,y+rise-Math.sin(now/480)*1.7);c.scale(scale,scale);c.globalAlpha=opacity;
 c.shadowColor=night?'#e7fff0':'#ffe1a1';c.shadowBlur=night?11:6;c.fillStyle=night?'#c6e9df':'#ebc6ce';c.fillRect(-16,-16,32,11);c.fillStyle='#fff9e4';c.fillRect(-18,-6,36,3);c.fillRect(-14,-24,28,10);c.shadowBlur=0;
 c.fillStyle=night?'#8bbeb5':'#c77f98';c.fillRect(-16,-15,32,3);c.fillRect(-14,-23,28,3);c.fillStyle='#fffef4';for(let i=-13;i<15;i+=6){c.fillRect(i,-15,3,4);c.fillRect(i,-23,3,3)}
 c.fillStyle='#b96d80';c.fillRect(-10,-26,4,3);c.fillRect(6,-26,4,3);c.fillStyle='#91c7bd';c.fillRect(-1,-32,3,9);c.fillStyle='#e7fff4';c.fillRect(0,-31,1,6);
 c.shadowColor='#ffe5a3';c.shadowBlur=10;c.fillStyle='#ffdb83';c.fillRect(-1,-37+Math.sin(now/100)*.5,3,5);c.fillStyle='#fff7cd';c.fillRect(0,-36,1,3);c.shadowBlur=0;
 if(elapsed!==null&&elapsed<4500){const burst=Math.max(0,1-elapsed/4500);for(let i=0;i<18;i++){const angle=i*Math.PI*2/18+now/1700,radius=12+elapsed/70+i%3*4;c.globalAlpha=burst*.85;c.fillStyle=['#eafff3','#a8dfd5','#f5dba1'][i%3];const xx=Math.cos(angle)*radius,yy=-18+Math.sin(angle)*radius*.65;c.fillRect(xx,yy,i%3?2:3,i%2?3:2)}}
 c.restore();return{opacity,rise,scale};
}

export const SNOW_ENDING_INTRO='经过清晨的门,又一起拨开遮住月光的云。不去追求最终胜利又何尝不是一种结局呢？';

export function mountWallpaper(el,ctx){
 const sender=getSender(ctx.state,'寄信人'),recipient=getRecipient(ctx.state)||'你';
 el.innerHTML=`<section class="wallpaper-scene" aria-label="${esc(sender)}与${esc(recipient)}牵手走在下雪的圣诞小镇"><div class="wallpaper-town" aria-hidden="true"><div class="town-layer town-far"></div><div class="town-layer town-mid"></div><div class="town-layer town-near"></div><div class="town-clouds"></div><i class="chimney-smoke"></i></div><header class="snow-ending-title"><span class="snow-ending-kicker">MORNING · MOONLIGHT · YOU</span><h1>回到我们的雪镇<span>Our Snowy Christmas Town</span></h1><p>${SNOW_ENDING_INTRO}</p><button class="touchable ending-medallion" type="button" data-keepsake="moon" data-motion="arc" data-asset="full-moon" aria-label="拨动月光" title="拨动月光"><img src="assets/art16/full-moon.svg" alt=""></button></header><div class="wallpaper-glow glow-one"></div><div class="wallpaper-glow glow-two"></div><canvas id="wallpaper-canvas" aria-label="两个人牵手，雪花与步伐不断循环"></canvas><div class="wallpaper-dialogues" id="wallpaper-dialogues" aria-live="polite" aria-atomic="true"></div><button class="wallpaper-home" id="wallpaper-home">‹ 回到主页</button><button class="wallpaper-music" id="wallpaper-music" aria-label="开启或暂停音乐">♫ 音乐</button></section>`;
 const canvas=el.querySelector('canvas'),c=canvas.getContext('2d'),musicButton=el.querySelector('#wallpaper-music');let width=innerWidth,height=innerHeight,raf,alive=true,start=performance.now();
 const dialogueCycle=createDialogueCycle(),bubbles=el.querySelector('#wallpaper-dialogues');let dialogueSignature='';
 const flakes=Array.from({length:115},(_,i)=>({x:((i*73.31)%101)/101,y:((i*41.67)%103)/103,speed:16+i%9*5,size:.7+i%4*.65,alpha:.28+i%5*.13}));
 function resize(){width=innerWidth;height=innerHeight;const dpr=Math.min(2,devicePixelRatio||1);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);c.setTransform(dpr,0,0,dpr,0,0)}
 function draw(now){if(!alive)return;const t=(now-start)/1000;c.clearRect(0,0,width,height);const scale=Math.max(2.9,Math.min(5.3,height/160));
  for(let i=0;i<17;i++){const yy=(height*.44+i*height*.045+t*13)%(height*.7)+height*.3,spread=Math.max(4,(yy-height*.38)*.1);c.fillStyle='#cbd6da23';c.beginPath();c.ellipse(width/2+(i%2?spread:-spread),yy,1.5+spread*.04,1.2+spread*.02,-.3,0,Math.PI*2);c.fill()}
  const settle=Math.min(1,t/2.2),ease=settle*settle*(3-2*settle),pairY=height*(.52+.15*ease),pairScale=scale*(1.08-.08*ease);drawHandholdingPair(c,width/2,pairY,pairScale,t*Math.PI/1.38,1);
  const dialogue=dialogueCycle.sample(now-start),signature=dialogue?dialogue.id+':'+dialogue.lines.length:'';
  if(signature!==dialogueSignature){dialogueSignature=signature;ctx.sound?.(dialogue?.lines?.length>1?'bell':'paper',.12);bubbles.replaceChildren();for(const[speaker,text]of dialogue?.lines||[]){const bubble=document.createElement('div');bubble.className='snow-speech snow-speech-'+speaker;const label=document.createElement('strong');label.textContent=speaker===1?sender:recipient;const line=document.createElement('p');line.textContent=text;bubble.dataset.mood=/[😤😛😮🙂🥰🫡]/u.test(text)?'expressive':'soft';bubble.append(label,line);bubbles.appendChild(bubble)}}
  bubbles.style.setProperty('--speech-y',(pairY-22*pairScale-18)+'px');bubbles.style.setProperty('--speech-gap',(7*pairScale+12)+'px');bubbles.style.opacity=dialogue?.fade??0;
  for(const f of flakes){const yy=(f.y*height+t*f.speed)%height,xx=((f.x*width+Math.sin(t*.42+f.y*30)*15+t*(f.y-.5)*6)%width+width)%width;c.fillStyle=`rgba(248,249,233,${f.alpha})`;c.beginPath();c.arc(xx,yy,f.size,0,Math.PI*2);c.fill()}
  const label=ctx.isMusicAudible()?'♫ 暂停音乐':'♫ 开启音乐';if(musicButton.textContent!==label)musicButton.textContent=label;raf=requestAnimationFrame(draw);
 }
 el.querySelector('#wallpaper-home').onclick=()=>ctx.navigate('home');musicButton.onclick=()=>{if(ctx.isMusicAudible())ctx.toggleMusic();else ctx.setMusic('walk',true)};
 window.addEventListener('resize',resize);resize();raf=requestAnimationFrame(draw);return()=>{alive=false;cancelAnimationFrame(raf);window.removeEventListener('resize',resize)};
}
