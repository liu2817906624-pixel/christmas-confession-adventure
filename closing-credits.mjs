import {PIECES,BAD_ENDINGS,CONTENT} from './core.mjs?v=61';
import {pieceArt} from './packing.mjs?v=61';
import {createSeaState,drawSea} from './sea.mjs?v=61';
import {drawTale} from './horror.mjs?v=61';
import {getConfessionLetter,getContactUrl,getContactLabel} from './confession-config.mjs?v=61';
import {createAutoReader} from './auto-reader.mjs?v=61';
const esc=text=>String(text).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const GIFS=[['greeting.gif','最初的圣诞祝福'],['goodies.gif','一篮小心意'],['wreath.gif','门前的花环'],['snow-friends.gif','雪里的伙伴'],['candles.gif','等你来的灯光'],['santa-sleigh.gif','那辆乱飞的雪橇'],['stockings.gif','圣诞袜'],['winter-scene.gif','走过的冬天'],['snowflake-tree.gif','闪闪的圣诞树'],['red-silver.gif','红银色的圣诞回忆']];
export function creditsProps(){return[
 {kind:'gif',src:'assets/greeting.gif',label:'从一封圣诞来信开始'},
 ...PIECES.map(piece=>({kind:'piece',src:pieceArt(piece),label:piece.name})),
 {kind:'sea',label:'一起追赶的那片海'},
 ...BAD_ENDINGS.map(ending=>({kind:'tale',id:ending.id,label:ending.title})),
 {kind:'town',src:'assets/snow-town.svg',label:'我们走过的雪镇'},
 ...GIFS.map(([file,label])=>({kind:'gif',src:'assets/'+file,label})),
 {kind:'bingo',src:CONTENT.originalBingo,label:'故事开始的那张BINGO'}
]}
export function mountTrueEnding(el,ctx){
 const {paragraphs,sectionStarts}=getConfessionLetter(ctx.state);
 const contactUrl=getContactUrl();
 const contactMarkup=contactUrl?`<a href="${esc(contactUrl)}" target="_blank" rel="noopener noreferrer">${esc(getContactLabel(contactUrl))}</a>`:'';
 const props=creditsProps(),propHTML=(item,i)=>`<figure class="closing-prop prop-${item.kind}" style="--prop-angle:${i%2?3:-3}deg"><div class="closing-prop-art">${item.kind==='sea'?'<canvas width="250" height="280" data-credit-sea aria-hidden="true"></canvas>':item.kind==='tale'?`<canvas width="240" height="110" data-credit-tale="${item.id}" aria-hidden="true"></canvas>`:`<img src="${item.src}" alt="" loading="lazy" decoding="async">`}</div><figcaption>${esc(item.label)}</figcaption></figure>`;
 el.innerHTML=`<section class="closing-scene" aria-label="集齐三种结局后的最后一封信"><div class="closing-sky" aria-hidden="true"></div><div class="closing-scroll" id="closing-scroll" tabindex="0" aria-label="最后一封信，可以手动滚动；停下后会缓慢自动向下"><div class="closing-layout"><aside class="closing-props" aria-hidden="true">${props.filter((_,i)=>i%2===0).map(propHTML).join('')}</aside><article class="closing-letter"><header class="heart-ending-masthead"><div class="heart-title-keepsakes" aria-hidden="true"><img class="heart-jewel heart-jewel-crystal" src="assets/art16/crystal.svg" alt=""><img class="heart-jewel heart-jewel-moon" src="assets/art16/blood-moon.svg" alt=""><img class="heart-jewel heart-jewel-snow" src="assets/art16/snowflake.svg" alt=""></div><svg class="heart-title-frame" viewBox="0 0 600 250" fill="none" aria-hidden="true"><g stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M36 128c15-44 41-67 96-75m-92 91c-9-7-14-16-10-25s15-9 17-2c3 9-7 16-16 10m38-39c7 2 12 8 8 13s-10 2-9-2m496 29c-15-44-41-67-96-75m92 91c9-7 14-16 10-25s-15-9-17-2c-3 9 7 16 16 10m-38-39c-7 2-12 8-8 13s10 2 9-2"/><path d="M83 159c20 27 58 40 102 43m332-43c-20 27-58 40-102 43" opacity=".6"/><path d="m107 69 4-12 4 12 12 4-12 4-4 12-4-12-12-4 12-4Zm386 0 4-12 4 12 12 4-12 4-4 12-4-12-12-4 12-4Z"/><path d="M153 45h28m238 0h28M50 154v6m500-6v6" opacity=".55"/></g><g fill="currentColor"><circle cx="144" cy="49" r="1.8"/><circle cx="456" cy="49" r="1.8"/><circle cx="59" cy="171" r="1.5"/><circle cx="541" cy="171" r="1.5"/></g></svg><h1 class="heart-ending-title" aria-label="心结局"><span class="heart-title-core">心</span><span class="heart-title-rest">结局</span></h1><button type="button" class="touchable ending-medallion" data-keepsake="paper" data-motion="arc" data-asset="crystal" title="轻触信笺上的水晶" aria-label="轻触信笺上的水晶"><img src="assets/art16/crystal.svg" alt=""></button><svg class="heart-title-flourish" viewBox="0 0 360 32" fill="none" aria-hidden="true"><path d="M5 16h101c17 0 25 8 40 8m209-8H254c-17 0-25 8-40 8M128 14c12 0 18-9 32-9m72 9c-12 0-18-9-32-9" stroke="currentColor"/><path d="M180 24c-4-3-13-8-13-15 0-7 9-9 13-2 4-7 13-5 13 2 0 7-9 12-13 15Z" stroke="currentColor"/><circle cx="114" cy="16" r="2" fill="currentColor"/><circle cx="246" cy="16" r="2" fill="currentColor"/></svg><i class="heart-title-glint glint-one" aria-hidden="true">✧</i><i class="heart-title-glint glint-two" aria-hidden="true">✧</i><i class="heart-title-glint glint-three" aria-hidden="true">✦</i></header>${paragraphs.map((paragraph,i)=>`<p class="${[i===0?'closing-salutation':i===paragraphs.length-1?'closing-signature':paragraph.startsWith('There are')?'closing-english':'',sectionStarts.includes(i)?'closing-section-start':''].filter(Boolean).join(' ')}">${esc(paragraph)}</p>`).join('')}<div class="closing-stars">✧ ♡ ✧</div><div class="closing-postscript"><p>如果你读到了这里，记得悄悄告诉我你打出了真结局 ♡</p>${contactMarkup}</div><button class="secondary-button" id="closing-bottom-home">回到主页 ♡</button><div class="closing-endmark closing-wink">；）</div></article><aside class="closing-props" aria-hidden="true">${props.filter((_,i)=>i%2===1).map(propHTML).join('')}</aside></div></div><div class="closing-toolbar"><button class="wallpaper-home" id="closing-home">‹ 回到主页</button><button class="wallpaper-home closing-auto" id="closing-auto">Ⅱ 暂停自动阅读</button><span id="closing-progress" class="closing-progress">0%</span></div><div class="closing-read-hint" id="closing-read-hint">可以慢慢读，也可以自己向下滚动</div></section>`;
 const scroll=el.querySelector('#closing-scroll'),button=el.querySelector('#closing-auto'),progress=el.querySelector('#closing-progress'),hint=el.querySelector('#closing-read-hint'),reader=createAutoReader();
 let alive=true,raf,lastSaved=0,start=performance.now(),lastMode='',restored=false;const contexts=new Map(),visible=new Set(),sea=createSeaState();sea.running=true;sea.shield=6;sea.objects=[{type:'rock',x:102,y:400},{type:'vortex',x:362,y:280},{type:'bubble',x:172,y:330},{type:'gift',x:310,y:400}];
 const canvases=[...el.querySelectorAll('canvas')];for(const canvas of canvases)contexts.set(canvas,canvas.getContext('2d'));
 const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting)visible.add(entry.target);else visible.delete(entry.target)}},{root:scroll,rootMargin:'250px'}):null;
 if(observer)canvases.forEach(canvas=>observer.observe(canvas));else canvases.forEach(canvas=>visible.add(canvas));
 function interact(event){if(event.type==='keydown'&&!['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key))return;reader.interact(performance.now())}
 const events=['wheel','touchstart','touchmove','pointerdown','keydown'];events.forEach(event=>scroll.addEventListener(event,interact,{passive:true}));
 function saveProgress(){const max=scroll.scrollHeight-scroll.clientHeight;ctx.state.trueLetterProgress=max>0?Math.min(1,scroll.scrollTop/max):0;ctx.save()}
 function draw(now){
  if(!alive)return;const max=Math.max(0,scroll.scrollHeight-scroll.clientHeight);
  if(!restored&&max>0){scroll.scrollTop=max*((ctx.state.trueLetterProgress||0)>=.995?0:(ctx.state.trueLetterProgress||0));restored=true}
  const reading=reader.sample(now,scroll.scrollTop,max);if(Math.abs(reading.top-scroll.scrollTop)>.01)scroll.scrollTop=reading.top;
  if(reading.mode!==lastMode){lastMode=reading.mode;button.textContent=reader.enabled?'Ⅱ 暂停自动阅读':'▶ 继续自动阅读';hint.textContent=reading.mode==='waiting'?'按你的节奏读，停下几秒后会继续':reading.mode==='paused'?'自动阅读已暂停，可以自由滚动':reading.mode==='finished'?'谢谢你，读到了这里。♡':'可以慢慢读，也可以自己向下滚动'}
  progress.textContent=(max?Math.min(100,Math.round(scroll.scrollTop/max*100)):0)+'%';
  const t=(now-start)/1000;for(const canvas of visible){const c=contexts.get(canvas);if(canvas.hasAttribute('data-credit-tale'))drawTale(c,+canvas.dataset.creditTale,t);else{c.save();c.scale(.5,.5);sea.time=t;sea.flowOffset=-t*220%560;drawSea(c,sea);c.restore()}}
  if(now-lastSaved>2500){saveProgress();lastSaved=now}raf=requestAnimationFrame(draw);
 }
 el.querySelector('#closing-home').onclick=()=>ctx.navigate('home');el.querySelector('#closing-bottom-home').onclick=()=>ctx.navigate('home');button.onclick=()=>{reader.setEnabled(!reader.enabled,performance.now());lastMode=''};
 raf=requestAnimationFrame(draw);scroll.focus({preventScroll:true});
 return()=>{alive=false;cancelAnimationFrame(raf);observer?.disconnect();events.forEach(event=>scroll.removeEventListener(event,interact));saveProgress()};
}
