import {playEffect,setAmbience,setEffectsEnabled,effectsEnabled,effectForControl} from './festival-audio.mjs?v=64';
import {sticker,touchable,activateKeepsake,controlSpark,clearKeepsakes} from './keepsakes.mjs?v=64';
import {getSender} from './confession-config.mjs?v=64';
const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const root = 'assets/expanded/';
const STAGES = {
  memories:['bears-kissmas.gif','pink-christmas.gif','divider-gold-stars.gif'],
  maze:['deer-family.gif','white-christmas.gif','divider-ornaments.gif'],
  packing:['stocking-gift.gif','candy-cane.gif','divider-christmas-balls.gif'],
  sea:['blue-christmas.gif','snow-day.gif','divider-crystal-snowflakes.gif'],
  piano:['candle-peace.gif','holly-night.gif','divider-candles.gif'],
  marketing:['santa-wave.gif','blinkie-holiday.gif','divider-christmas-sparkles.gif'],
  ending:['greeting-glitter-gold.gif','tree-red-gold.gif','divider-christmas.gif']
};
const gif = (file,cls='',alt='') => '<img class="'+cls+'" src="'+root+file+'" alt="'+alt+'" loading="lazy" decoding="async">';
export function heroChrome(state){
  const theme = state.stage==='home' ? state.homeTheme : state.nightMode ? 'snow' : 'classic';
  return '<div class="festival-garland" aria-label="Christmas lights">'+Array.from({length:12},(_,i)=>'<button type="button" data-light="'+i+'" aria-label="Light bulb '+(i+1)+'" style="--bulb:'+['#e6b55f','#d47783','#a4cfbb','#9bc9db'][i%4]+';--delay:'+i*.15+'s"></button>').join('')+'</div><div class="hero-christmas-banner" aria-hidden="true">'+gif(theme==='snow'?'winter-wonderland.gif':theme==='blood'?'banner-winter-welcome.gif':'banner-pine-christmas.gif')+'</div>';
}
export function stageChrome(stage){
  const files = STAGES[stage]; if(!files) return '';
  return '<div class="stage-chrome stage-chrome-'+stage+'">'+sticker(stage,0,gif(files[0],'stage-sticker'))+'<img class="stage-divider" src="'+root+files[2]+'" alt="">'+sticker(stage,1,gif(files[1],'stage-sticker right'))+'</div>'+(stage==='piano'?'<div class="piano-room-set" aria-hidden="true"><div class="music-window"><i></i><b>❄</b></div><div class="piano-room-curtain"></div><img class="piano-listener listener-sender" src="assets/art16/sender.svg" alt=""><img class="piano-listener listener-recipient" src="assets/art16/recipient.svg" alt=""><div class="music-candles">♧　♧　♧</div></div>':'');
}
export function homeChristmasArt(state){
  const sender = esc(getSender(state,'Jim'));
  return '<div class="christmas-keepsake"><figure class="christmas-window"><img class="christmas-window-trim" src="'+root+'divider-xmas-trim.gif" alt="" loading="lazy"><div class="winter-postcard"><span class="postcard-pin" aria-hidden="true">✦</span>'+touchable('<img class="winter-postcard-scene" src="assets/winter-scene.gif" alt="">','Shake falling snow','snow','snowflake','fall')+'<p class="winter-caption">New York, Christmas Eve 1905</p></div><div class="christmas-mantel" aria-hidden="true"><img class="mantel-friends" src="assets/snow-friends.gif" alt="" loading="lazy">'+gif('tree-sparkle.gif','mantel-tree')+'<img class="mantel-candles" src="assets/candles.gif" alt="" loading="lazy"></div><span class="window-dust dust-one" aria-hidden="true">✧</span><span class="window-dust dust-two" aria-hidden="true">✧</span></figure><div class="christmas-note"><div class="note-paper-edge" aria-hidden="true"></div>'+gif('banner-santa-christmas.gif','note-greeting','Merry Christmas')+'<span class="note-rule" aria-hidden="true">✧　♡　✧</span><div class="minipost christmas-handwritten"><p>Eight dollars a week, two chops on the stove, and a <span class="red-text">quiet love</span> worth more than Broadway gold. ♡</p></div><div class="note-signature"><span>Yours always,</span><strong data-sender-name>'+sender+'</strong><img src="assets/goodies.gif" alt="Warm holiday basket" loading="lazy"></div><div class="christmas-stamp-strip" aria-label="Holiday keepsake stamps"><span class="christmas-stamp">'+touchable(gif('candy-cane-greeting.gif'),'Ring the chime','music','gift','swing')+'</span><span class="christmas-stamp">'+touchable(gif('greeting-let-it-snow.gif'),'Drift snow','snow','snowflake','rise')+'</span><span class="christmas-stamp">'+touchable(gif('greeting-glitter-stars.gif'),'Spin starlight','moon','full-moon','arc')+'</span></div></div></div>';
}
export function vintageBadges(){
  return '<div class="vintage-badge-cabinet" aria-hidden="true"><span class="badge-cabinet-heading">✧ HOLIDAY BLINKIES ✧</span><div class="badge-cabinet-grid">'+['blinkie-christmas.gif','blinkie-holiday.gif','blinkie-let-it-snow.gif','blinkie-love-snow.gif','blinkie-merry-christmas.gif','blinkie-santa.gif'].map(file=>'<span>'+gif(file)+'</span>').join('')+'</div></div>';
}
export function floatNote(rootEl,note,correct=true){
  if(!rootEl?.getBoundingClientRect) return;
  const box = rootEl.getBoundingClientRect(), spark = document.createElement('i');
  spark.className = 'floating-music-note '+(correct?'correct':'miss');
  spark.textContent = ['♪','♫','♬'][note%3];
  spark.style.cssText = 'left:'+(box.left+box.width/2)+'px;top:'+box.top+'px;--note-hue:'+(note*24)+'deg';
  document.body.appendChild(spark); setTimeout(()=>spark.remove(),1000);
  playEffect(correct?'note':'wrong',.55);
}
export function createFestivalExperience({state,app,sidebar}){
  let stage = state.stage, transition = null, transitionTimer, trailLast = 0, enrichFrame = 0;
  const reduced = () => typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function enrich(){
    enrichFrame = 0;
    for(const dialogue of app.querySelectorAll('.dialogue')){
      const avatar = dialogue.querySelector('.avatar');
      if(avatar && !avatar.querySelector('img')){
        const text = dialogue.querySelector('strong')?.textContent || '';
        const imgName = /Watchmaker|Sofronie|Merchant/i.test(text) ? 'santa-portrait.svg' : 'sender.svg';
        avatar.innerHTML = '<img src="assets/art16/'+imgName+'" alt="">';
        if(dialogue.dataset.paired==='true') avatar.insertAdjacentHTML('beforeend','<img class="paired-portrait" src="assets/art16/recipient.svg" alt="">');
        avatar.classList.add('portrait-avatar');
      }
    }
    if(!sidebar.querySelector('.vintage-badge-cabinet')) sidebar.insertAdjacentHTML('beforeend',vintageBadges());
    const controls = sidebar.querySelector('.music-controls');
    if(controls && !controls.querySelector('#fx-audio')){
      const b = document.createElement('button');
      b.id = 'fx-audio'; b.className = 'fx-sound-control';
      b.textContent = effectsEnabled()?'♬':'♩';
      b.title = 'Toggle sound effects'; b.setAttribute('aria-label',b.title);
      b.onclick = ()=>{setEffectsEnabled(!effectsEnabled());b.textContent=effectsEnabled()?'♬':'♩';if(effectsEnabled()){playEffect('bell');setAmbience(stage)}};
      controls.appendChild(b);
    }
  }
  function changed(){ if(!enrichFrame) enrichFrame = requestAnimationFrame(enrich); }
  const observer = typeof MutationObserver==='function' ? new MutationObserver(changed) : null;
  for(const el of [app,sidebar]) observer?.observe(el,{childList:true,subtree:true});
  function pressed(event){
    const target = event.target.closest?.('button,a,input');
    if(!target || target.disabled || target.hasAttribute('data-keepsake') || target.id==='fx-audio') return;
    const effect = effectForControl(target); if(effect) playEffect(effect,.7);
    if(target.dataset.light){
      target.classList.toggle('bulb-awake');
      target.animate?.([{transform:'rotate(-10deg)'},{transform:'rotate(12deg)'},{transform:'rotate(0)'}],{duration:400});
    }
    setAmbience(stage);
  }
  function pointer(event){
    if(reduced() || ['moon','true-ending'].includes(stage) || event.pointerType==='touch') return;
    const now = performance.now(); if(now-trailLast<55) return; trailLast = now;
    const fleck = document.createElement('i'); fleck.className = 'festival-cursor-fleck';
    fleck.textContent = document.body.classList.contains('night-mode')?'❄':'✧';
    fleck.style.cssText = 'left:'+event.clientX+'px;top:'+event.clientY+'px;--fleck-x:'+((Math.random()-.5)*28)+'px';
    document.body.appendChild(fleck); setTimeout(()=>fleck.remove(),650);
    const card = event.target.closest?.('.envelope,.memory-card,.piece-button');
    if(card){
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--glare-x',((event.clientX-rect.left)/rect.width*100)+'%');
      card.style.setProperty('--glare-y',((event.clientY-rect.top)/rect.height*100)+'%');
    }
  }
  function hovered(event){
    const button = event.target.closest?.('.festival-garland button,.side-links button');
    if(button && !button.contains(event.relatedTarget)) playEffect(button.dataset.light?'bell':'hover',.2);
  }
  function clicked(event){
    const button = event.target.closest?.('button,a'); if(!button || button.disabled) return;
    if(button.hasAttribute('data-keepsake')){activateKeepsake(button,playEffect);return}
    controlSpark(button,event,stage);
    if(event.detail===0 && button.id!=='fx-audio'){const cue=effectForControl(button);if(cue)playEffect(cue,.6)}
  }
  document.addEventListener('pointerdown',pressed,true);
  document.addEventListener('pointermove',pointer,{passive:true});
  document.addEventListener('pointerover',hovered,{passive:true});
  document.addEventListener('click',clicked,true);
  enrich();
  return{
    sound:playEffect,enrich,
    change(next){
      const previous = stage; stage = next; document.body.dataset.stage = next; setAmbience(next);
      if(next===previous) return;
      clearKeepsakes(); transition?.remove(); clearTimeout(transitionTimer);
      if(next==='maze' && !state.sleighCrashed) return;
      transition = document.createElement('div');
      transition.className = 'festival-page-transition transition-'+(next==='maze'?'pixel':next==='sea'?'water':'paper');
      transition.setAttribute('aria-hidden','true');
      transition.innerHTML = '<i></i><i></i><i></i><i></i><b>✦</b>';
      document.body.appendChild(transition);
      transitionTimer = setTimeout(()=>transition?.remove(),reduced()?120:700);
      playEffect(next==='home'?'paper':'door',.65);
    },
    destroy(){
      observer?.disconnect(); cancelAnimationFrame(enrichFrame); clearTimeout(transitionTimer); transition?.remove();
      document.removeEventListener('pointerdown',pressed,true);
      document.removeEventListener('pointermove',pointer);
      document.removeEventListener('pointerover',hovered);
      document.removeEventListener('click',clicked,true);
      clearKeepsakes();
    }
  };
}
