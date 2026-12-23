// Small scenes share the original site's artwork. Their state lasts for one visit.
const art='assets/art16/';
const motifs={
 snow:['❄','✧','❅'],paper:['✉','✦','·'],bubble:['○','◌','◯'],music:['♪','♫','♩'],
 seal:['✦','✧','✿'],moon:['✧','☾','·'],glitch:['░','×','▥'],ribbon:['✧','♡','✦']
};
const rooms={
 memories:[['翻动相片角','paper','sender','turn'],['摇落相册里的雪','snow','snowflake','fall']],
 maze:[['让驯鹿跑过门廊','ribbon','reindeer','cross'],['让月光走过门廊','moon','full-moon','arc']],
 packing:[['摇一摇圣诞袜','ribbon','gift','hop'],['转动口袋水晶','seal','crystal','spin']],
 sea:[['放出小游艇','bubble','yacht','cross'],['吹出海面气泡','bubble','bubble','rise']],
 piano:[['轻敲烛台','music','snowflake','rise'],['摇响冬青铃','music','gift','swing']],
 marketing:[['让圣诞老人发货','paper','empty-sleigh','cross'],['拆开橱窗礼物','ribbon','gift','hop']],
 ending:[['拨亮星光','seal','crystal','spin'],['摇落树梢积雪','snow','snowflake','fall']]
};
export function sticker(stage,index,image){
 const [label,tone,asset,motion]=rooms[stage][index];
 return '<button class="keepsake-sticker" type="button" aria-label="'+label+'" title="'+label+'" data-keepsake="'+tone+'" data-asset="'+asset+'" data-motion="'+motion+'">'+image+'</button>';
}
export function touchable(image,label,tone,asset,motion,extra=''){
 return '<button type="button" class="touchable '+extra+'" title="'+label+'" aria-label="'+label+'" data-keepsake="'+tone+'" data-asset="'+asset+'" data-motion="'+motion+'">'+image+'</button>';
}
const active=new Set(),lastTouch=new WeakMap();
const quiet=()=>globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
function playSprite(node,frames,duration){
 document.body.append(node);active.add(node);
 const remove=()=>{node.remove();active.delete(node)};
 const animation=node.animate?.(frames,{duration,fill:'both',easing:'ease-out'});
 if(animation){animation.onfinish=remove;animation.oncancel=remove}else setTimeout(remove,duration);
}
export function clearKeepsakes(){for(const node of active)node.remove();active.clear()}
function speck(x,y){const node=document.createElement('i');node.className='keepsake-fx';node.setAttribute('aria-hidden','true');node.style.left=x+'px';node.style.top=y+'px';return node}
function scatter(x,y,tone){
 const glyphs=motifs[tone]||motifs.seal;
 const calm=quiet(),count=calm?1:7;
 for(let i=0;i<count;i++){
  const angle=i*2.4-.9,r=18+i*4,node=speck(x,y);
  node.dataset.tone=tone;node.textContent=glyphs[i%glyphs.length];
  const dx=calm?0:Math.cos(angle)*r,dy=calm?0:tone==='snow'?12+i*5:tone==='bubble'||tone==='music'?-r:Math.sin(angle)*r;
  playSprite(node,[{opacity:.95,transform:'scale(.7)'},{opacity:0,transform:'translate('+dx+'px,'+dy+'px) scale(1.1)'}],calm?220:550+i*45);
 }
}
const paths={
 cross:[[0,0,-7],[.55,-12,5],[1,-4,-4]],arc:[[0,0,-8],[.5,-38,0],[1,0,8]],
 fall:[[0,-30,-12],[.25,-10,18],[.45,22,-14]],rise:[[0,0,0],[.24,-30,-8],[.1,-60,8]],
 turn:[[0,0,-14],[.26,-22,25],[.4,-12,-10]],hop:[[0,0,-10],[.34,-42,15],[.48,0,0]],
 spin:[[0,0,0],[.15,-18,130],[.24,-6,300]],swing:[[0,0,-22],[.17,-16,24],[.06,0,-12]]
};
export function activateKeepsake(button,sound){
 const now=performance.now();if(now-(lastTouch.get(button)??-1000)<300)return;lastTouch.set(button,now);
 const {keepsake:tone,asset,motion}=button.dataset,box=button.getBoundingClientRect();
 const x=box.left+box.width/2,y=box.top+box.height/2;
 const frame=button.closest('.stage-chrome,.winter-postcard,.christmas-stamp,.postcard-ending,.wallpaper-scene,.horror-scene,.closing-letter');
 if(frame){
  frame.dataset.echo=tone;
  if(frame.matches('.christmas-stamp'))frame.classList.toggle('postmarked');
  if(frame.matches('.postcard-ending'))frame.classList.toggle('harbor-lit');
  if(frame.matches('.wallpaper-scene'))frame.classList.toggle('moonlit');
  if(frame.matches('.horror-scene'))frame.classList.toggle('signal-lost');
  const divider=frame.querySelector('.stage-divider');
  if(divider&&!quiet())divider.animate?.([{filter:'brightness(1)'},{filter:'brightness(1.42) drop-shadow(0 0 5px #eecf87)'},{filter:'brightness(1)'}],{duration:800});
 }
 sound('toy-'+tone,.7);scatter(x,y,tone);
 if(!quiet()){
  const node=speck(x,y);node.classList.add('keepsake-sprite');
  const img=document.createElement('img');img.alt='';img.src=art+asset+'.svg';node.append(img);
  const distance=button.closest('.stage-chrome')?.clientWidth*.57||85;
  const direction=x>innerWidth/2?-1:1;
  playSprite(node,paths[motion].map(([a,b,r],i)=>({opacity:i===2?0:1,transform:'translate('+a*distance*direction+'px,'+b+'px) rotate('+r+'deg)'})),1000);
  button.animate?.([{filter:'brightness(1)'},{filter:'brightness(1.27)'},{filter:'brightness(1)'}],{duration:430});
 }
}
export function controlSpark(button,event,stage){
 if(!button||active.size>65||stage==='moon'||button.matches('[data-dir],.boss-pad button,.piano-key,#fx-audio,input'))return;
 const box=button.getBoundingClientRect(),x=event.detail?event.clientX:box.left+box.width/2,y=event.detail?event.clientY:box.top+box.height/2;
 const tone=button.matches('[data-light]')?'seal':({sea:'bubble',marketing:'seal',packing:'ribbon',horror:'glitch',wallpaper:'snow',maze:'moon',boss:'snow'})[stage]||'paper';
 scatter(x,y,tone);
}
