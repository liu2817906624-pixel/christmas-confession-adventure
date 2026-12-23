import {floatNote} from './festival.mjs?v=66';
import {createShopDisplay,shopDecision,shopWindow,audienceFace,commentFace} from './shop-art.mjs?v=66';
import {CONTENT,PHRASES,MARKETING,GROUPS,evaluateEnding,applyDecision} from './core.mjs?v=66';
import {moodChanges} from './story-state.mjs?v=66';
import {playMoodEffects} from './story-effects.mjs?v=66';
import {getSender} from './confession-config.mjs?v=66';
const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export {mountPacking} from './packing-ui.mjs?v=66';
export {mountSea} from './sea.mjs?v=66';
export {mountMaze} from './maze.mjs?v=66';

let audioContext;
export function playTone(note,duration=.42,delay=0){
  try{
    audioContext ??= new (window.AudioContext||window.webkitAudioContext)();
    if(audioContext.state==='suspended') audioContext.resume();
    const start = audioContext.currentTime + delay;
    const freq = 440*2**((note-69)/12);
    const filter = audioContext.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 2000;
    filter.connect(audioContext.destination);

    const o1 = audioContext.createOscillator(), g1 = audioContext.createGain();
    o1.type = 'sine'; o1.frequency.value = freq;
    g1.gain.setValueAtTime(.0001,start);
    g1.gain.exponentialRampToValueAtTime(.14,start+.018);
    g1.gain.exponentialRampToValueAtTime(.0001,start+duration);
    o1.connect(g1); g1.connect(filter);
    o1.start(start); o1.stop(start+duration+.02);

    const o2 = audioContext.createOscillator(), g2 = audioContext.createGain();
    o2.type = 'sine'; o2.frequency.value = freq*2;
    const hDur = duration*.55;
    g2.gain.setValueAtTime(.0001,start);
    g2.gain.exponentialRampToValueAtTime(.035,start+.012);
    g2.gain.exponentialRampToValueAtTime(.0001,start+hDur);
    o2.connect(g2); g2.connect(filter);
    o2.start(start); o2.stop(start+hDur+.02);
  }catch{}
}

export function mountPiano(el,ctx){
  const keys = [[62,'D4'],[63,'E♭4',true],[64,'E4'],[66,'F♯4',true],[67,'G4'],[69,'A4'],[71,'B4'],[72,'C5'],[74,'D5']];
  let phrase = 0, index = 0, playing = false, shown = false, timers = [], alive = true, audio = null;
  el.innerHTML = `<div class="dialogue"><span class="avatar">♫</span><p><strong>${esc(getSender(ctx.state,'Jim'))}</strong>Listen to each bar of Jingle Bells (1857), then replay it on the keys.</p></div><div class="piano-lines" id="piano-lines"></div><div class="lyrics" id="lyrics"></div><div class="translation" id="translation"></div><div class="center"><button class="primary-button" id="listen">♫ Play Phrase</button><button class="secondary-button small-button" id="piano-hint">Slow Demo</button></div><div class="piano" aria-label="Music box keys D4 to D5" id="piano">${keys.map(([note,name,accidental],i)=>`<button class="piano-key ${accidental?'piano-accidental':''}" data-note="${note}" aria-label="${name}">${name}<br>${i+1}</button>`).join('')}</div><div class="note-progress" id="note-progress"></div><div class="feedback" id="piano-feedback" role="status"></div><p class="subtle-note">Keys 1–9 also play notes.</p>`;
  function draw(){
    const p = PHRASES[phrase];
    el.querySelector('#piano-lines').innerHTML = PHRASES.map((_,i)=>`<span class="phrase-pill ${i<phrase?'complete':i===phrase?'active':''}">${i<phrase?'✓':'♫'} Bar ${i+1}</span>`).join('');
    el.querySelector('#lyrics').textContent = p.en;
    el.querySelector('#translation').textContent = p.sub;
    el.querySelector('#note-progress').innerHTML = p.notes.map((n,i)=>`<span class="note-dot ${i<index?'hit':''}">${shown||i<index?keys.find(([pitch])=>pitch===n)[1]:'·'}</span>`).join('');
    el.querySelector('#listen').disabled = playing;
    el.querySelector('#piano-hint').disabled = playing;
    el.querySelectorAll('[data-note]').forEach(k=>k.disabled=playing);
  }
  function later(fn,ms){ const t = setTimeout(()=>{ if(alive) fn(); },ms); timers.push(t); }
  function light(n,duration=280){ const b = el.querySelector(`[data-note="${n}"]`); b.classList.add('lit'); later(()=>b.classList.remove('lit'),duration); }
  function demo(slow=false){
    if(playing) return; playing=true; index=0; shown=slow;
    el.querySelector('#piano-feedback').textContent = 'Watch the glowing keys...'; draw();
    const p = PHRASES[phrase], gap = slow?720:460;
    audio?.pause();
    const customClip = CONTENT.phraseAudio[phrase];
    if(customClip){ audio = new Audio(customClip); audio.volume = .32; audio.play().catch(()=>{}); } else audio = null;
    p.notes.forEach((n,i)=>later(()=>{playTone(n,slow?.55:.35);light(n,slow?530:320)},i*gap));
    later(()=>{audio?.pause();playing=false;el.querySelector('#piano-feedback').textContent='Your turn from the first note.';draw()},Math.max(p.notes.length*gap+180,phrase===3?6200:3500));
  }
  function finale(){
    playing=true; shown=true; index=0; phrase=0; draw();
    el.querySelector('#piano-feedback').textContent = 'Playing all four phrases home...';
    const completed = new Set();
    function playLine(line){
      if(!alive) return;
      if(line===PHRASES.length){
        phrase=3; index=PHRASES[3].notes.length; draw();
        ctx.setMusic?.('pianoFinale',true); ctx.burst();
        ctx.complete('piano','All four phrases played! Next: the Broadway Watchmaker.'); return;
      }
      phrase=line; index=0; draw(); audio?.pause();
      const lengths = [3.19,3.19,3.2,5.92];
      audio = null;
      PHRASES[line].notes.forEach((note,i)=>later(()=>{index=i;draw();playTone(note,.45);light(note,420)},i*lengths[line]*1000/PHRASES[line].notes.length));
      later(()=>{if(!alive||completed.has(line))return;completed.add(line);playLine(line+1)},lengths[line]*1000);
    }
    playLine(0);
  }
  function hit(n){
    if(playing) return;
    floatNote(el.querySelector('[data-note="'+n+'"]'),n,n===PHRASES[phrase].notes[index]);
    el.querySelector('.piano')?.classList.toggle('piano-happy',n===PHRASES[phrase].notes[index]);
    playTone(n); light(n);
    if(n!==PHRASES[phrase].notes[index]){
      index=0; el.querySelector('#piano-feedback').textContent='Close—try this bar again.'; draw(); return;
    }
    index++; el.querySelector('#piano-feedback').textContent='♪ Lovely—keep going...'; draw();
    if(index===PHRASES[phrase].notes.length){
      playing=true; draw();
      later(()=>{ if(phrase===3) finale(); else { phrase++; index=0; playing=false; shown=false; el.querySelector('#piano-feedback').textContent='Bar complete ♡ Next phrase!'; draw(); } },800);
    }
  }
  el.querySelector('#listen').onclick = () => demo();
  el.querySelector('#piano-hint').onclick = () => demo(true);
  el.querySelectorAll('[data-note]').forEach(b=>b.onclick=()=>hit(+b.dataset.note));
  const keydown = e => {
    if(/INPUT|TEXTAREA/.test(e.target.tagName)||document.querySelector('.window-overlay,.story-overlay')) return;
    if(/^[1-9]$/.test(e.key)) hit(keys[+e.key-1][0]);
  };
  window.addEventListener('keydown',keydown); draw();
  return () => { alive=false; timers.forEach(clearTimeout); audio?.pause(); window.removeEventListener('keydown',keydown); };
}

export function mountMarketing(el,ctx){
  ctx.state.marketingPlayed = true; ctx.save();
  let turn = 0, values = [50,50,50,50], log = [], over = false, clearMoodEffects = () => {}, shop = createShopDisplay();
  function reset(){ ctx.setMusic?.('marketing',true); shop=createShopDisplay(); clearMoodEffects(); turn=0; values=[50,50,50,50]; log=[]; over=false; draw(); }
  function draw(){
    if(over) return; const q = MARKETING[turn];
    el.innerHTML = `<div class="dialogue"><span class="avatar">♧</span><p><strong>Broadway Watchmaker</strong>Eight Christmas Eve choices stand between here and the hearth. Keep every virtue between 16 and 84.</p></div><div class="game-hud"><span>Scene ${turn+1} / ${MARKETING.length}</span><span>Keep all 4 virtues in 16–84</span></div>${shopWindow(shop)}<div class="marketing-meters">${GROUPS.map((g,i)=>`<div class="meter-card" data-affinity="${i}">${audienceFace(i,values[i])}<span>${g}</span><br><strong>${values[i]}</strong><div class="meter-track"><div class="meter-marker" style="--value:${values[i]}"></div></div></div>`).join('')}</div><div class="comment-card"><div class="comment-user"><span class="comment-avatar">${commentFace(turn)}</span><span><b>${q.user}</b><br><small>Broadway · 1905</small></span></div><p class="comment-text">${q.text}</p></div><div class="decision-list">${q.choices.map((a,i)=>`<button class="decision-button" data-choice="${i}"><strong>${String.fromCharCode(65+i)}</strong><span class="decision-label">${a[0]}</span><small>${GROUPS.map((g,j)=>`<b class="affinity-chip ${a[1][j]<0?'loss':'gain'}">${g} ${a[1][j]>=0?'+':''}${a[1][j]}</b>`).join('')}</small></button>`).join('')}</div><div class="marketing-log">${log.length?'Last: '+log.at(-1):'Choose kindly to keep Devotion, Dignity, Warmth, and Wisdom steady.'}</div>`;
    el.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>choose(+b.dataset.choice));
  }
  function choose(i){
    if(over) return;
    const previousShop = {...shop}; shopDecision(shop,turn,i); ctx.sound?.('mood');
    const a = MARKETING[turn].choices[i], previousValues = [...values];
    values = applyDecision(values,a[1]);
    clearMoodEffects(); clearMoodEffects = playMoodEffects(el,moodChanges(previousValues,values),GROUPS);
    log.push(a[2]);
    const bad = evaluateEnding(values);
    if(bad){
      over = true;
      el.innerHTML = `<div class="bad-ending"><div class="chapter-kicker">CHRISTMAS EVE · TRY AGAIN</div><div class="window-icon">${bad.direction==='low'?'☂':'⚑'}</div><h2>${bad.title}</h2><p>${bad.copy}</p>${shopWindow(shop)}<div class="window-actions"><button class="primary-button" id="retry-marketing">Start Over</button><button class="secondary-button small-button" id="undo-choice">Step Back</button></div></div>`;
      ctx.sound?.('bad');
      el.querySelector('#retry-marketing').onclick = reset;
      el.querySelector('#undo-choice').onclick = () => {
        ctx.setMusic?.('marketing',true); const beforeUndo = [...values]; shop = previousShop; values = previousValues; log.pop(); over=false; draw();
        clearMoodEffects(); clearMoodEffects = playMoodEffects(el,moodChanges(beforeUndo,values),GROUPS);
      };
      ctx.nativeAlert('Broadway note: '+bad.title+'\nTake another path.');
      return;
    }
    turn++;
    if(turn===MARKETING.length){
      over = true;
      el.innerHTML = `<div class="marketing-success">${shopWindow(shop)}<img src="assets/runaway-sleigh.svg" alt="1905 winter post sleigh"><h2>Every heart stayed warm.</h2><p>The Dillingham Hearth awaits at the center of the map.</p><div class="window-actions"><button class="primary-button" id="continue-marketing">Go to Hearth →</button><button class="secondary-button" id="replay-marketing">Replay</button><button class="text-button" id="reward-again">View BINGO Card</button></div></div>`;
      el.querySelector('#continue-marketing').onclick = () => ctx.nextGame('marketing');
      el.querySelector('#replay-marketing').onclick = reset;
      el.querySelector('#reward-again').onclick = ctx.showCompensation;
      el.querySelector('.retro-shop-window')?.scrollIntoView?.({block:'nearest'});
      ctx.burst('✧'); ctx.complete('marketing','Both gifts are ready for the hearth.'); return;
    }
    draw();
    el.querySelector('.retro-shop-window')?.scrollIntoView?.({block:'nearest'});
  }
  draw();
  return () => { over=true; clearMoodEffects(); };
}
