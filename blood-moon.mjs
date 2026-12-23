const STICKERS=['santa-sleigh.gif','snowman.gif','wreath.gif','greeting.gif','snowflake-tree.gif','stockings.gif','goodies.gif','candles.gif','expanded/banner-winter-welcome.gif','expanded/tree-red-gold.gif','expanded/greeting-glitter-stars.gif'];
export const BLOOD_RULES=[
 '规则 01：如果祝福出现两遍，请只相信第一遍。',
 '规则 02：请不要回复第二个圣诞老人。',
 '规则 03：名单上没有多余的名字。刚才也是。',
 '规则 04：如果雪花开始像文字，请停止数雪花。',
 '规则 05：礼物还在增加。祝福没有增加。',
 '错误 1225：礼物找到了你。',
 '补充说明：驯鹿没有学会撤回。驯鹿没有学会撤回。',
 '本页没有第二位访客。请不要回头确认。'
];
export function corruptHauntedText(text,seed=0){
 let value=(seed+1)*2654435761>>>0;const noise='▒░▓□▯⌁⌇⍰';return Array.from(String(text)).map((char,index)=>{value=(Math.imul(value,1664525)+1013904223)>>>0;if(/\s/.test(char))return char;if(value%7<2)return noise[value%noise.length];if(value%7===3)return char+['̷','̸','̴'][index%3];return char}).join('');
}
let stopHaunting=null;
function startHaunting(art){
 let alive=true,tick=0;const tracked=new Map(),selector='.hero h1,.hero-kicker,.hero-subtitle,.panel-heading,.box-title,.profile-name,.post-intro,.minipost p';
 function refresh(){
  if(!alive||document.hidden)return;
  for(const [index,node]of [...(document.querySelectorAll?.(selector)||[])].entries()){
   if(!tracked.has(node))tracked.set(node,{original:node.getAttribute('data-haunt-original'),echo:node.getAttribute('data-haunt-echo'),hadClass:node.classList.contains('haunted-type')});
   const text=(node.innerText||node.textContent||'').trim().replace(/\s+/g,' ');node.classList.add('haunted-type');node.setAttribute('data-haunt-original',text);node.setAttribute('data-haunt-echo',corruptHauntedText(text,tick*17+index));node.style.setProperty('--haunt-delay',(-index*.47)+'s');
  }
  for(const[node,previous]of tracked)if(node.isConnected===false){restore(node,previous);tracked.delete(node)}
  const rule=art.querySelector?.('[data-blood-rule]');if(rule)rule.textContent=BLOOD_RULES[Math.floor(tick/2)%BLOOD_RULES.length];tick++;
 }
 function restore(node,previous){if(!previous.hadClass)node.classList.remove('haunted-type');for(const[key,value]of [['data-haunt-original',previous.original],['data-haunt-echo',previous.echo]]){if(value===null)node.removeAttribute(key);else node.setAttribute(key,value)}node.style.removeProperty('--haunt-delay')}
 queueMicrotask(refresh);const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches,timer=reduced?null:setInterval(refresh,1350);
 return()=>{alive=false;if(timer)clearInterval(timer);for(const[node,previous]of tracked)restore(node,previous);tracked.clear()};
}
export function setBloodMoonArt(active){
 let art=document.querySelector('#blood-moon-art');if(!active){stopHaunting?.();stopHaunting=null;art?.remove();return}if(art)return;
 art=document.createElement('div');art.id='blood-moon-art';art.className='blood-moon-art';art.setAttribute('aria-hidden','true');
 art.innerHTML='<div class="blood-moon-orb"></div>'+Array.from({length:20},(_,i)=>'<img class="corrupted-sticker" src="assets/'+STICKERS[i%STICKERS.length]+'" alt="" style="--corrupt-i:'+i+';--corrupt-x:'+(i%2?92-i%3:2+i%3)+'%;--corrupt-y:'+(i*19%107-4)+'%;--corrupt-angle:'+((i*37)%74-37)+'deg;--corrupt-delay:'+(-i*.77)+'s">').join('')+'<span class="corrupt-code code-one">H0 H0 HO / 祝福.exe ∞<br>礼物 × 礼物 × 礼物 × 礼物<br>叮叮当 d̷a̸n̴g̴ / SANTA 404</span><span class="corrupt-code code-two">MERRY MERRY MERRY?<br>圣诞快乐快乐快乐快乐<br>♡ ▒░ ✦ ʜᴏ ʜᴏ ʜᴏ ✦ ░▒ ♡</span><div class="blood-tv-static"></div><div class="blood-scanlines"></div><div class="blood-tracking"></div><div class="blood-rules"><b>圣诞访问须知 · 残页</b><span data-blood-rule>'+BLOOD_RULES[0]+'</span></div>'+Array.from({length:29},(_,i)=>'<i class="blood-letter-snow" style="--snow-x:'+(i*37%101)+'%;--snow-delay:'+(-i*.7)+'s;--snow-duration:'+(8+i%7)+'s">'+['░','▒','□','＊','⁂','·','⌁'][i%7]+'</i>').join('');
 document.body.appendChild(art);stopHaunting=startHaunting(art);
}
