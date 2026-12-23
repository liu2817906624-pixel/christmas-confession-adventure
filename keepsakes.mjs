// Small scenes share the 1905 pixel artwork. Their state lasts for one visit.
const art = 'assets/art16/';
const motifs = {
  snow:['❄','✧','❅'],paper:['✉','✦','·'],bubble:['○','◌','◯'],music:['♪','♫','♩'],
  seal:['✦','✧','✿'],moon:['✧','☾','·'],glitch:['░','×','▥'],ribbon:['✧','♡','✦']
};
const rooms = {
  memories:[['Turn keepsake corner','paper','sender','turn'],['Shake snow off card','snow','snowflake','fall']],
  maze:[['Watch the sleigh trot','ribbon','empty-sleigh','cross'],['Arc the moonlight','moon','full-moon','arc']],
  packing:[['Shake gift parcel','ribbon','gift','hop'],['Spin heirloom watch','seal','crystal','spin']],
  sea:[['Send Della dashing','bubble','della-runner','cross'],['Swirl winter frost','bubble','bubble','rise']],
  piano:[['Tap parlor candle','music','snowflake','rise'],['Ring brass chime','music','gift','swing']],
  marketing:[['Dispatch post sleigh','paper','empty-sleigh','cross'],['Unwrap shop parcel','ribbon','gift','hop']],
  ending:[['Spin heirloom watch','seal','crystal','spin'],['Shake pine snow','snow','snowflake','fall']]
};
export function sticker(stage,index,image){
  const [label,tone,asset,motion] = rooms[stage][index];
  return '<button class="keepsake-sticker" type="button" aria-label="'+label+'" title="'+label+'" data-keepsake="'+tone+'" data-asset="'+asset+'" data-motion="'+motion+'">'+image+'</button>';
}
export function touchable(image,label,tone,asset,motion,extra=''){
  return '<button type="button" class="touchable '+extra+'" title="'+label+'" aria-label="'+label+'" data-keepsake="'+tone+'" data-asset="'+asset+'" data-motion="'+motion+'">'+image+'</button>';
}
const active = new Set(), lastTouch = new WeakMap();
const quiet = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
function playSprite(node,frames,duration){
  document.body.append(node); active.add(node);
  const remove = () => { node.remove(); active.delete(node); };
  const animation = node.animate?.(frames,{duration,fill:'both',easing:'ease-out'});
  if(animation){animation.onfinish=remove;animation.oncancel=remove}else setTimeout(remove,duration);
}
export function clearKeepsakes(){ for(const node of active) node.remove(); active.clear(); }
function speck(x,y){
  const node = document.createElement('i'); node.className = 'keepsake-fx'; node.setAttribute('aria-hidden','true');
  node.style.left = x+'px'; node.style.top = y+'px'; return node;
}
function scatter(x,y,tone){
  const glyphs = motifs[tone]||motifs.seal, calm = quiet(), count = calm?1:7;
  for(let i=0;i<count;i++){
    const angle = i*2.4-.9, r = 18+i*4, node = speck(x,y);
    node.dataset.tone = tone; node.textContent = glyphs[i%glyphs.length];
    const dx = calm?0:Math.cos(angle)*r, dy = calm?0:tone==='snow'?12+i*5:tone==='bubble'||tone==='music'?-r:Math.sin(angle)*r;
    playSprite(node,[{opacity:.95,transform:'scale(.7)'},{opacity:0,transform:'translate('+dx+'px,'+dy+'px) scale(1.1)'}],calm?220:550+i*45);
  }
}
const paths = {
  cross:[[0,0,-7],[.55,-12,5],[1,-4,-4]],arc:[[0,0,-8],[.5,-38,0],[1,0,8]],
  fall:[[0,-30,-12],[.25,-10,18],[.45,22,-14]],rise:[[0,0,0],[.24,-30,-8],[.1,-60,8]],
  turn:[[0,0,-14],[.26,-22,25],[.4,-12,-10]],hop:[[0,0,-10],[.34,-42,15],[.48,0,0]],
  spin:[[0,0,0],[.15,-18,130],[.24,-6,300]],swing:[[0,0,-22],[.17,-16,24],[.06,0,-12]]
};
export function activateKeepsake(button,sound){
  const now = performance.now(); if(now-(lastTouch.get(button)??-1000)<300) return; lastTouch.set(button,now);
  const {keepsake:tone,asset,motion} = button.dataset, box = button.getBoundingClientRect();
  const x = box.left+box.width/2, y = box.top+box.height/2;
  const frame = button.closest('.stage-chrome,.winter-postcard,.christmas-stamp,.postcard-ending,.closing-letter');
  if(frame){
    frame.dataset.echo = tone;
    if(frame.matches('.christmas-stamp')) frame.classList.toggle('postmarked');
    if(frame.matches('.postcard-ending')) frame.classList.toggle('harbor-lit');
    const divider = frame.querySelector('.stage-divider');
    if(divider && !quiet()) divider.animate?.([{filter:'brightness(1)'},{filter:'brightness(1.42) drop-shadow(0 0 5px #eecf87)'},{filter:'brightness(1)'}],{duration:800});
  }
  sound('toy-'+tone,.7); scatter(x,y,tone);
  if(!quiet()){
    const node = speck(x,y); node.classList.add('keepsake-sprite');
    const img = document.createElement('img'); img.alt = ''; img.src = art+asset+'.svg'; node.append(img);
    const distance = button.closest('.stage-chrome')?.clientWidth*.57||85;
    const direction = x>innerWidth/2?-1:1;
    playSprite(node,paths[motion].map(([a,b,r],i)=>({opacity:i===2?0:1,transform:'translate('+a*distance*direction+'px,'+b+'px) rotate('+r+'deg)'})),1000);
    button.animate?.([{filter:'brightness(1)'},{filter:'brightness(1.27)'},{filter:'brightness(1)'}],{duration:430});
  }
}
export function controlSpark(button,event,stage){
  if(!button || active.size>65 || stage==='moon' || button.matches('[data-dir],.piano-key,#fx-audio,input')) return;
  const box = button.getBoundingClientRect(), x = event.detail?event.clientX:box.left+box.width/2, y = event.detail?event.clientY:box.top+box.height/2;
  const tone = button.matches('[data-light]')?'seal':({sea:'bubble',marketing:'seal',packing:'ribbon',maze:'moon'})[stage]||'paper';
  scatter(x,y,tone);
}
