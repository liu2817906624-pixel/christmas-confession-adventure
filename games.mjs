import {SHOP_ENDING_TRACKS} from './soundtrack.mjs?v=61';
import {floatNote} from './festival.mjs?v=61';
import {createShopDisplay,shopDecision,shopWindow,audienceFace,commentFace} from './shop-art.mjs?v=61';
import {drawTale} from './horror.mjs?v=61';
import {CONTENT,key,PHRASES,MARKETING,GROUPS,BAD_ENDINGS,evaluateEnding,applyDecision} from './core.mjs?v=61';
import {moodChanges,hasAllFailures,recordFailure} from './story-state.mjs?v=61';
import {playMoodEffects} from './story-effects.mjs?v=61';
import {getSender} from './confession-config.mjs?v=61';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export {mountPacking} from './packing-ui.mjs?v=61';
export {mountSea} from './sea.mjs?v=61';

export {mountMaze} from './maze.mjs?v=61';

let audioContext;
export function playTone(note,duration=.34,delay=0){try{audioContext??=new(window.AudioContext||window.webkitAudioContext)();if(audioContext.state==='suspended')audioContext.resume();const o=audioContext.createOscillator(),g=audioContext.createGain();o.type='triangle';o.frequency.value=440*2**((note-69)/12);g.gain.setValueAtTime(.0001,audioContext.currentTime+delay);g.gain.exponentialRampToValueAtTime(.48,audioContext.currentTime+delay+.015);g.gain.exponentialRampToValueAtTime(.0001,audioContext.currentTime+delay+duration);o.connect(g);g.connect(audioContext.destination);o.start(audioContext.currentTime+delay);o.stop(audioContext.currentTime+delay+duration+.01)}catch{}}

export function mountPiano(el,ctx){
 const keys=[[62,'D4'],[63,'E♭4',true],[64,'E4'],[66,'F♯4',true],[67,'G4'],[69,'A4'],[71,'B4'],[72,'C5'],[74,'D5']];
 let phrase=0,index=0,playing=false,shown=false,timers=[],alive=true,audio=null;
 el.innerHTML=`<div class="dialogue"><span class="avatar">♫</span><p><strong>${esc(getSender(ctx.state,'寄信人'))}</strong>有些话，放进旋律里比较容易说出口。先听一遍，看琴键亮起，再把这一句弹给我听。</p></div><div class="piano-lines" id="piano-lines"></div><div class="lyrics" id="lyrics"></div><div class="translation" id="translation"></div><div class="center"><button class="primary-button" id="listen">♫ 听这一句 / 看琴键</button><button class="secondary-button small-button" id="piano-hint">慢一点示范</button></div><div class="piano" aria-label="从 D4 到 D5 的旋律琴键" id="piano">${keys.map(([note,name,accidental],i)=>`<button class="piano-key ${accidental?'piano-accidental':''}" data-note="${note}" aria-label="${name}">${name}<br>${i+1}</button>`).join('')}</div><div class="note-progress" id="note-progress"></div><div class="feedback" id="piano-feedback" role="status"></div><p class="subtle-note">也可以按键盘 1–9 演奏 · 弹错后会保留本句，再试一遍就好<br>听八音盒示范，再按亮起的音符顺序弹奏。</p>`;
 function draw(){const p=PHRASES[phrase];el.querySelector('#piano-lines').innerHTML=PHRASES.map((p,i)=>`<span class="phrase-pill ${i<phrase?'complete':i===phrase?'active':''}">${i<phrase?'✓':'♫'} 第 ${i+1} 句</span>`).join('');el.querySelector('#lyrics').textContent=p.en;el.querySelector('#translation').textContent=p.zh;el.querySelector('#note-progress').innerHTML=p.notes.map((n,i)=>`<span class="note-dot ${i<index?'hit':''}">${shown||i<index?keys.find(([pitch])=>pitch===n)[1]:'·'}</span>`).join('');el.querySelector('#listen').disabled=playing;el.querySelector('#piano-hint').disabled=playing;el.querySelectorAll('[data-note]').forEach(k=>k.disabled=playing);}
 function later(fn,ms){const t=setTimeout(()=>{if(alive)fn()},ms);timers.push(t)}
 function light(n,duration=280){const b=el.querySelector(`[data-note="${n}"]`);b.classList.add('lit');later(()=>b.classList.remove('lit'),duration)}
 function demo(slow=false){if(playing)return;playing=true;index=0;shown=slow;el.querySelector('#piano-feedback').textContent='仔细听，看亮起的琴键……';draw();const p=PHRASES[phrase],gap=slow?720:460;
  audio?.pause();const customClip=CONTENT.phraseAudio[phrase];if(customClip){audio=new Audio(customClip);audio.volume=.32;audio.play().catch(()=>{})}else audio=null;
  p.notes.forEach((n,i)=>later(()=>{playTone(n,slow?.55:.35);light(n,slow?530:320)},i*gap));later(()=>{audio?.pause();playing=false;el.querySelector('#piano-feedback').textContent='轮到你啦。从第一个音开始。';draw()},Math.max(p.notes.length*gap+180,phrase===3?6200:3500))
 }
 function finale(){
  playing=true;shown=true;index=0;phrase=0;draw();
  el.querySelector('#piano-feedback').textContent='把这四句心愿，连起来听一遍。';
  const completed=new Set();
  function playLine(line){
   if(!alive)return;
   if(line===PHRASES.length){
    phrase=3;index=PHRASES[3].notes.length;draw();
    ctx.setMusic?.('pianoFinale',true);ctx.burst();
    ctx.complete('piano','四句心愿，都弹给你听了。门后是圣诞老人的线上礼品店。');
    return;
   }
   phrase=line;index=0;draw();
   audio?.pause();
   const lengths=[3.19,3.19,3.2,5.92];
   const customClip=CONTENT.phraseAudio[line];
   if(!customClip){audio=null;PHRASES[line].notes.forEach((note,i)=>later(()=>{index=i;draw();playTone(note,.45);light(note,420)},i*lengths[line]*1000/PHRASES[line].notes.length));later(()=>{if(!alive||completed.has(line))return;completed.add(line);playLine(line+1)},lengths[line]*1000);return}
   const clip=new Audio(customClip);
   audio=clip;clip.volume=.65;
   let lit=-1,started=false,failed=false;
   const update=()=>{
    if(!alive||audio!==clip)return;
    const count=PHRASES[line].notes.length;
    const duration=Number.isFinite(clip.duration)&&clip.duration>0?clip.duration:lengths[line];
    const step=Math.min(count-1,Math.floor(clip.currentTime/duration*count));
    if(step!==lit){
     lit=step;index=step;draw();
     light(PHRASES[line].notes[step],Math.max(140,duration/count*900));
    }
   };
   const advance=()=>{
    if(!alive||completed.has(line))return;
    completed.add(line);clip.pause();
    playLine(line+1);
   };
   const fallback=()=>{
    if(started||failed||!alive)return;failed=true;
    PHRASES[line].notes.forEach((note,i)=>later(()=>{
     index=i;draw();playTone(note,.45);light(note,420);
    },i*lengths[line]*1000/PHRASES[line].notes.length));
    later(advance,lengths[line]*1000);
   };
   clip.addEventListener('playing',()=>{if(failed){clip.pause();return}started=true;update()},{once:true});
   clip.addEventListener('timeupdate',update);
   clip.addEventListener('ended',advance,{once:true});
   clip.addEventListener('error',fallback,{once:true});
   later(()=>{if(!started)fallback()},5000);
   clip.play().catch(fallback);
  }
  playLine(0);
 }
 function hit(n){if(playing)return;floatNote(el.querySelector('[data-note="'+n+'"]'),n,n===PHRASES[phrase].notes[index]);el.querySelector('.piano')?.classList.toggle('piano-happy',n===PHRASES[phrase].notes[index]);playTone(n);light(n);if(n!==PHRASES[phrase].notes[index]){index=0;el.querySelector('#piano-feedback').textContent='差一点点。从这句的开头再来，或者再听一次。';draw();return}index++;el.querySelector('#piano-feedback').textContent='♪ 很好，接着弹……';draw();if(index===PHRASES[phrase].notes.length){playing=true;draw();later(()=>{if(phrase===3){finale()}else{phrase++;index=0;playing=false;shown=false;el.querySelector('#piano-feedback').textContent='这一句完成了 ♡ 来听下一句吧。';draw()}},800)}}
 el.querySelector('#listen').onclick=()=>demo();el.querySelector('#piano-hint').onclick=()=>demo(true);el.querySelectorAll('[data-note]').forEach(b=>b.onclick=()=>hit(+b.dataset.note));const keydown=e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName)||document.querySelector('.window-overlay,.story-overlay'))return;if(/^[1-9]$/.test(e.key))hit(keys[+e.key-1][0])};window.addEventListener('keydown',keydown);draw();return()=>{alive=false;timers.forEach(clearTimeout);audio?.pause();window.removeEventListener('keydown',keydown)};
}

export function mountMarketing(el,ctx){
 ctx.state.marketingPlayed=true;ctx.save();
 let turn=0,values=[50,50,50,50],log=[],over=false,clearMoodEffects=()=>{},shop=createShopDisplay(),badRaf=null;
 function reset(){ctx.setMusic?.('marketing',true);cancelAnimationFrame(badRaf);shop=createShopDisplay();clearMoodEffects();turn=0;values=[50,50,50,50];log=[];over=false;draw()}
 function draw(){
  if(over)return;const q=MARKETING[turn];el.innerHTML=`<div class="dialogue"><span class="avatar">♧</span><p><strong>圣诞老人</strong>我今年开了线上礼品店……但我把「发送礼物」按成了「全选名字」！帮我把小店经营好，我就能找到被错收的名字。</p></div><div class="game-hud"><span>评论 ${turn+1} / ${MARKETING.length}</span><span>四组好感度都保持在 16–84</span></div>${shopWindow(shop)}<div class="marketing-meters">${GROUPS.map((g,i)=>`<div class="meter-card" data-affinity="${i}">${audienceFace(i,values[i])}<span>${g}</span><br><strong>${values[i]}</strong><div class="meter-track"><div class="meter-marker" style="--value:${values[i]}"></div></div></div>`).join('')}</div><div class="comment-card"><div class="comment-user"><span class="comment-avatar">${commentFace(turn)}</span><span><b>${q.user}</b><br><small>Christmas Shop · 公开评论</small></span></div><p class="comment-text">${q.text}</p></div><div class="decision-list">${q.choices.map((a,i)=>`<button class="decision-button" data-choice="${i}"><strong>${String.fromCharCode(65+i)}</strong><span class="decision-label">${a[0]}</span><small>${GROUPS.map((g,j)=>`<b class="affinity-chip ${a[1][j]<0?'loss':'gain'}">${g} ${a[1][j]>=0?'+':''}${a[1][j]}</b>`).join('')}</small></button>`).join('')}</div><div class="marketing-log">${log.length?'上一次：'+log.at(-1):'没人想看见凑齐八个失败之后会发生什么......'}</div><div class="endings-shelf">${BAD_ENDINGS.map(e=>`<div class="ending-stamp ${ctx.state.endings.includes(e.id)?'found':''}">${ctx.state.endings.includes(e.id)?e.title:'? 未发现'}<br>${GROUPS[e.group]}${e.direction==='low'?' ↓':' ↑'}</div>`).join('')}</div>`;
  el.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>choose(+b.dataset.choice));
 }
 function choose(i){
  if(over)return;const previousShop={...shop};shopDecision(shop,turn,i);ctx.sound?.('mood');const a=MARKETING[turn].choices[i],previousValues=[...values];values=applyDecision(values,a[1]);clearMoodEffects();clearMoodEffects=playMoodEffects(el,moodChanges(previousValues,values),GROUPS);log.push(a[2]);const bad=evaluateEnding(values);
  if(bad){over=true;const horrorUnlocked=recordFailure(ctx.state,bad.id);if(horrorUnlocked)ctx.state.horrorUnlocked=false;ctx.save();const endingTrack=SHOP_ENDING_TRACKS[bad.id];if(endingTrack)ctx.setMusic?.(endingTrack,true);el.innerHTML=`<div class="bad-ending tale-${bad.id}"><div class="chapter-kicker">CHRISTMAS SHOP · ENDING ${bad.id+1}/8</div><canvas class="bad-ending-art" id="bad-ending-art" width="480" height="220" aria-label="${bad.title}"></canvas><div class="window-icon">${bad.direction==='low'?'☂':'⚑'}</div><h2>${bad.title}</h2><p>${bad.copy}</p>${shopWindow(shop)}${horrorUnlocked?'<button class="primary-button" id="unlock-horror">查看最后的结局</button>':'<button class="primary-button" id="retry-marketing">重新开张</button><button class="secondary-button small-button" id="undo-choice">回到这条评论</button>'}</div>`;const art=el.querySelector('#bad-ending-art');art?.scrollIntoView?.({block:'nearest'});if(art?.getContext){const cc=art.getContext('2d');const animate=now=>{if(!over)return;cc.save();cc.scale(2,2);drawTale(cc,bad.id,now/1000);cc.restore();badRaf=requestAnimationFrame(animate)};badRaf=requestAnimationFrame(animate)}ctx.sound?.('bad');if(horrorUnlocked){el.querySelector('#unlock-horror').onclick=()=>{ctx.state.horrorUnlocked=true;ctx.finishHorror()};return}el.querySelector('#retry-marketing').onclick=reset;el.querySelector('#undo-choice').onclick=()=>{ctx.setMusic?.('marketing',true);const beforeUndo=[...values];cancelAnimationFrame(badRaf);shop=previousShop;values=previousValues;log.pop();over=false;draw();clearMoodEffects();clearMoodEffects=playMoodEffects(el,moodChanges(beforeUndo,values),GROUPS)};ctx.nativeAlert('圣诞礼品店提示：'+bad.title+'\n别担心，名字还在。换一种回应，再试一次。');return}
  turn++;if(turn===MARKETING.length){over=true;el.innerHTML=`<div class="marketing-success">${shopWindow(shop)}<img src="assets/santa-sleigh.gif" alt="圣诞老人与雪橇"><h2>每一个心愿，都听见了。</h2><p>名字已经找回。中央第三列第三行的圣诞老人房间，是我们的最后一站。</p><div class="window-actions"><button class="primary-button" id="continue-marketing">继续前往终点 →</button><button class="secondary-button" id="replay-marketing">重新开张</button><button class="text-button" id="reward-again">再看看 BINGO 与水晶</button></div></div>`;el.querySelector('#continue-marketing').onclick=()=>ctx.nextGame('marketing');el.querySelector('#replay-marketing').onclick=reset;el.querySelector('#reward-again').onclick=ctx.showCompensation;el.querySelector('.retro-shop-window')?.scrollIntoView?.({block:'nearest'});ctx.burst('✧');ctx.complete('marketing','名字找回来了。');return}draw();
  el.querySelector('.retro-shop-window')?.scrollIntoView?.({block:'nearest'});
 }
 draw();if(hasAllFailures(ctx.state.endings)&&!ctx.state.horrorUnlocked)queueMicrotask(()=>{if(over)return;over=true;ctx.state.horrorUnlocked=true;ctx.save();ctx.finishHorror()});return()=>{over=true;cancelAnimationFrame(badRaf);clearMoodEffects()};
}
