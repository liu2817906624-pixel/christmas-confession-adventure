import {mountPostcard} from './postcard-ending.mjs?v=66';
import {christmasEnvelope} from './christmas-envelope.mjs?v=66';
import {startTextColors,setDynamicHighlightNames} from './colored-words.mjs?v=66';
import {bingoFigureMarkup} from './bingo-viewer.mjs?v=66';
import {heroChrome,stageChrome,homeChristmasArt,createFestivalExperience} from './festival.mjs?v=66';
import {playEffect} from './festival-audio.mjs?v=66';
import {CONTENT,CHAPTERS} from './core.mjs?v=66';
import {mountPacking,mountMaze,mountSea,mountPiano,mountMarketing} from './games.mjs?v=66';
import {STORAGE_KEY,createInitialState,resetAdventureState,navigationItems,migrateStoredAdventure} from './story-state.mjs?v=66';
import {playNameTheft,playMazeCrash,syncLostSleigh,clearStoryEffects} from './story-effects.mjs?v=66';
import {createMusicPlayer} from './music.mjs?v=66';
import {trackForScene} from './soundtrack.mjs?v=66';
import {pageTheme,homeGiftRoute,homeEnvelopeRoute} from './ending-progress.mjs?v=66';
import {applyRecoveryRequest} from './recovery.mjs?v=66';
import {initConfessionProfile,getProfile,saveProfile,setRecipientName,getRecipient,getDisplayRecipient,getSender,buildPostcardParagraphs,buildShareUrl,cleanContactUrl} from './confession-config.mjs?v=66';

const app = document.querySelector('#app'), sidebar = document.querySelector('#sidebar'), modalRoot = document.querySelector('#modal-root');
const bootProfile = initConfessionProfile(window.location.href);
const defaults = createInitialState();
let stored; try{ stored = JSON.parse(localStorage.getItem(STORAGE_KEY)); }catch{}
stored = migrateStoredAdventure(stored);
const state = {...structuredClone(defaults),...stored,done:{...defaults.done,...stored?.done}};
if(bootProfile.fromUrl && bootProfile.changed){
  resetAdventureState(state,localStorage,{recipientName:bootProfile.profile.to,senderName:bootProfile.profile.from,recipientConfirmed:false});
} else {
  if(!state.recipientName && bootProfile.profile.to) state.recipientName = bootProfile.profile.to;
  if(!state.senderName && bootProfile.profile.from) state.senderName = bootProfile.profile.from;
}
if(!CHAPTERS.map(c=>c[0]).includes(state.stage)) state.stage = 'home';
delete state.mazeCrashViewing;
const musicPlayer = createMusicPlayer(()=>{ musicOn = musicPlayer.playing; updateMusic(); });
let festival = null, cleanup = () => {}, toastTimer, musicOn = false, musicPausedForPiano = false, firstRender = true, previousFocus = null;
let openingBusy = false, mazeCrashBusy = false, sceneController = null, openLetterNext = false;
if(stored && !Object.hasOwn(stored,'sleighCrashed') && (['maze','packing','sea','piano','marketing','ending'].includes(stored.stage)||(stored.done?.packing||stored.done?.sea||stored.done?.piano||stored.done?.marketing||stored.done?.ending))) state.sleighCrashed = true;

const escapeHtml = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const save = () => { try{ localStorage.setItem(STORAGE_KEY,JSON.stringify(state)); }catch{} };
function syncRecipientGlobals(){
  const r = getRecipient(state) || 'Della', s = getSender(state,'Jim');
  document.title = `The Gift of the Magi · For ${r} ♡`;
  const footerRec = document.querySelector('[data-footer-recipient]');
  if(footerRec) footerRec.textContent = r;
  setDynamicHighlightNames({recipient:r,sender:s});
}
const recoveryRequest = applyRecoveryRequest(state,window.location.href);
if(recoveryRequest){ save(); try{ window.history.replaceState(window.history.state,'',recoveryRequest.cleanURL); }catch{} }

function toast(message){
  const t = document.querySelector('#toast'); t.textContent = message; t.classList.add('visible');
  clearTimeout(toastTimer); toastTimer = setTimeout(()=>t.classList.remove('visible'),3800);
}
function burst(symbol='✧'){
  playEffect('reveal',.8);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for(let i=0;i<19;i++){
    const s = document.createElement('span'); s.className = 'sparkle'; s.textContent = symbol;
    s.style.cssText = `left:${30+Math.random()*40}vw;top:${35+Math.random()*20}vh;--dx:${(Math.random()-.5)*350}px;--dy:${(Math.random()-.6)*300}px;font-size:${10+Math.random()*17}px`;
    document.body.append(s); setTimeout(()=>s.remove(),1100);
  }
}
function closeModal(){ if(modalRoot.innerHTML) playEffect('close',.4); modalRoot.innerHTML=''; previousFocus?.focus?.(); }
function modal(title,body,actions=[{label:'Okay',action:()=>{}}],extra=''){
  playEffect('open',.6); previousFocus = document.activeElement;
  modalRoot.innerHTML = `<div class="window-overlay"><section class="retro-window" role="dialog" aria-modal="true" aria-labelledby="dialog-title"><div class="window-title"><span id="dialog-title">✦ ${escapeHtml(title)}</span><button class="window-close" aria-label="Close dialog">×</button></div><div class="window-body">${extra}${body?`<p>${body}</p>`:''}${actions.length?`<div class="window-actions">${actions.map((a,i)=>`<button class="${i===0?'primary-button':'secondary-button'} small-button" data-action="${i}">${escapeHtml(a.label)}</button>`).join('')}</div>`:''}</div></section></div>`;
  modalRoot.querySelector('.window-close').onclick = closeModal;
  modalRoot.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{const a=actions[+b.dataset.action];closeModal();a.action?.()});
  modalRoot.querySelector('input,button[data-action]')?.focus();
}
document.addEventListener('keydown',e=>{
  const dialog = modalRoot.querySelector('[role=dialog]'); if(!dialog) return;
  if(e.key==='Escape'){ if(dialog.dataset.alert) dialog.querySelector('[data-action]').click(); else closeModal(); return; }
  if(e.key==='Tab'){
    const focus = [...dialog.querySelectorAll('button,input,textarea,a')].filter(el=>!el.disabled);
    const first = focus[0], last = focus.at(-1);
    if(e.shiftKey && document.activeElement===first){ e.preventDefault(); last.focus(); }
    else if(!e.shiftKey && document.activeElement===last){ e.preventDefault(); first.focus(); }
  }
});
function nativeAlert(s,after=()=>{}){
  modal('New York Post · Dec. 24, 1905',escapeHtml(s).replaceAll('\n','<br>'),[{label:'Continue',action:after}],'<div class="window-icon">✉</div>');
  modalRoot.querySelector('.retro-window').dataset.alert = 'true';
  modalRoot.querySelector('.window-close').onclick = () => { closeModal(); after(); };
}
function nextGame(stage){ const next = {packing:'sea',sea:'piano',piano:'marketing',marketing:'maze'}[stage]; if(next) navigate(next); }

function updateCompletionControls(){
  const stages = ['packing','sea','piano','marketing'];
  let bar = app.querySelector('#completed-controls');
  if(!stages.includes(state.stage)||!state.done[state.stage]){ bar?.remove(); return; }
  if(!bar){ bar = document.createElement('div'); bar.id='completed-controls'; bar.className='completed-controls'; app.querySelector('#game-root')?.before(bar); }
  bar.innerHTML = `<span>✓ Chapter complete.</span><div><button class="secondary-button small-button" data-replay>Replay</button><button class="primary-button small-button" data-next>${state.stage==='marketing'?'Dillingham Hearth →':'Next Chapter →'}</button><button class="text-button" data-map>Map</button></div>`;
  bar.querySelector('[data-replay]').onclick = () => navigate(state.stage);
  bar.querySelector('[data-next]').onclick = () => nextGame(state.stage);
  bar.querySelector('[data-map]').onclick = () => navigate('maze');
}

function showCompensation(){
  const recipient = escapeHtml(getRecipient(state)||'Della'), sender = escapeHtml(getSender(state,'Jim'));
  modal('The Magi Keepsake Card',`<b>Broadway Watchmaker:</b> "${recipient}, the $21 platinum fob chain is wrapped. Every snowy step you and ${sender} took tonight is stamped upon this keepsake card."`,[{label:'Go to the Hearth →',action:()=>{state.done.ending=true;save();navigate('ending')}},{label:'Stay here',action:()=>{}}],`<button class="bingo-card-link" id="show-bingo-card" type="button">${bingoFigureMarkup(CONTENT.originalBingo,{recipientName:getRecipient(state)||'Della'})}<span>✧ Tap to enlarge ✧</span></button>`);
  modalRoot.querySelector('.retro-window').classList.add('reward-window');
  modalRoot.querySelector('#show-bingo-card').onclick = () => {
    playEffect('paper');
    modal('Dillingham Keepsake Card','Column 2, Row 3 holds your Christmas Eve keepsake stamp.',[{label:'Back',action:showCompensation}],bingoFigureMarkup(CONTENT.originalBingo,{large:true,recipientName:getRecipient(state)||'Della'}));
    modalRoot.querySelector('.retro-window').classList.add('bingo-lightbox');
  };
}

function complete(stage,message){
  playEffect('success');
  state.done[stage] = true;
  const locations = {packing:{x:2,y:12},sea:{x:2,y:17},piano:{x:2,y:22},marketing:{x:7,y:22}};
  if(locations[stage]) state.mazePos = locations[stage];
  save(); updateCompletionControls(); renderSidebar();
  if(stage==='marketing'){
    const title = app.querySelector('.hero h1');
    if(title) title.textContent = `Merry Christmas, ${getRecipient(state)||'Della'}!`;
    showCompensation(); return;
  }
  modal('Chapter Complete ♡',message,[{label:'Back to Broadway →',action:()=>navigate('maze')},{label:'Replay',action:()=>navigate(stage)}],'<div class="window-icon">☆</div>');
}

const ctx = {state,save,toast,modal,navigate,complete,burst,sound:playEffect,nativeAlert,nextGame,showCompensation,dismissModal:closeModal,setMusic:setMusicMode,toggleMusic:musicToggle,isMusicAudible:()=>musicPlayer.audible};
function musicToggle(){ musicPausedForPiano = false; musicPlayer.toggle(); musicOn = musicPlayer.playing; updateMusic(); }
function setMusicMode(track,autoplay=true){ musicPlayer.set(track,autoplay); musicOn = musicPlayer.playing; updateMusic(); }
function updateMusic(){
  const progress = document.querySelector('#music-progress'), stamp = document.querySelector('#music-elapsed'), seconds = Math.floor(musicPlayer.elapsed);
  if(progress){ progress.max = Number.isFinite(musicPlayer.duration)&&musicPlayer.duration>0?musicPlayer.duration:Math.max(1,seconds); progress.value = seconds; }
  if(stamp) stamp.textContent = Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  const d = document.querySelector('#music-status'), b = document.querySelector('#music-play'), title = document.querySelector('#music-title'), caption = document.querySelector('#music-caption');
  if(d) d.textContent = musicPlayer.autoplayBlocked?'TAP PLAY':musicOn?'PLAYING':'PAUSED';
  if(b){ b.textContent = musicOn?'Ⅱ':'▶'; b.setAttribute('aria-label',musicOn&&!musicPlayer.autoplayBlocked?'Pause music':'Play music'); }
  if(title) title.textContent = musicPlayer.displayTrack.title;
  if(caption) caption.textContent = musicPlayer.displayTrack.caption;
}

function leaveWish(name,message){
  name = name.trim(); message = message.trim(); if(!name||!message) return;
  state.guestbook.push({name,message,date:new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',year:'numeric',timeZone:'America/New_York'}).format(new Date())});
  save(); renderSidebar(); toast('Wish saved on this device ♡');
}

function syncTheme(stage){
  const theme = pageTheme(state,stage), track = trackForScene(stage,theme,state);
  if(musicPlayer.track!==track) setMusicMode(track,musicOn||stage==='ending');
}

function renderSidebar(){
  const active = state.stage, links = navigationItems(state);
  const displayName = escapeHtml(getDisplayRecipient(state,'Della'));
  const defaultGuestName = escapeHtml(getRecipient(state)||'Della');
  sidebar.innerHTML = `<section class="side-box"><h2 class="box-title">About This Flat</h2><div class="side-content"><img class="profile-sticker" src="assets/goodies.gif" alt="Festive holiday basket"><p class="profile-name">Dear, <span data-recipient-name>${displayName}</span><span style="color:#bc7d75;font-size:15px"> ♡</span></p><p class="profile-description">Rent: $8 a week.<br>Warmth: priceless.</p><div class="online">NEW YORK · 1905</div><button type="button" class="side-share-btn" id="side-customizer">♡ Craft Your Own Magi Gift Link</button></div></section><section class="side-box"><h2 class="box-title">Chapters</h2><div class="side-content side-links">${links.map(([id,t,i])=>`<button data-nav="${id}" class="${active===id||id==='maze'&&['packing','sea','piano','marketing'].includes(active)?'active':''}"><span>${i}</span>${t}</button>`).join('')}</div></section><section class="side-box music-panel"><h2 class="box-title">♫ Music Box</h2><div class="side-content"><div class="music-display">♪ <span id="music-title">O Christmas Tree (1824)</span><br>──────────── ♫ ─<br><span id="music-caption">U.S. ARMY BAND · PUBLIC DOMAIN</span></div><div class="music-position"><progress id="music-progress" aria-label="Playback progress" max="1" value="0"></progress><span id="music-elapsed">0:00</span></div><div class="music-controls"><button id="music-prev" aria-label="Restart">↶</button><button id="music-play" aria-label="Play music">▶</button><button id="music-stop" aria-label="Stop music">■</button><span class="music-state" id="music-status">PAUSED</span></div></div></section><section class="side-box"><h2 class="box-title">Wish Board</h2><div class="side-content"><form id="guest-form"><textarea class="guest-input" aria-label="Wish note" maxlength="280" placeholder="Leave a Christmas wish..." required></textarea><input class="guest-name" aria-label="Your name" maxlength="24" placeholder="Name" value="${defaultGuestName}" required><button class="primary-button small-button" style="width:100%">Pin Wish ♡</button></form><div id="guest-entries">${state.guestbook.slice(-2).reverse().map(g=>`<div class="guest-entry"><strong>${escapeHtml(g.name)}</strong><div class="guest-date">${escapeHtml(g.date)}</div>${escapeHtml(g.message)}</div>`).join('')}<div class="guest-entry"><strong>Jim</strong><div class="guest-date">DEC 24 · 1905</div>Keep the stove warm until I am home.</div></div><p class="subtle-note" style="font-size:9px">Saved locally on this device</p></div></section><div class="center visitor-keepsake"><span class="tiny-label">YOU ARE VISITOR NO.</span><div class="visitor-counter"><span>0</span><span>0</span><span>0</span><span>0</span><span>1</span></div><div class="side-badge">✧ HANDMADE WITH LOVE ✧</div><div class="side-badge">800 × 600 · FOREVER IN MY HEART</div></div>`;
  sidebar.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>navTo(b.dataset.nav));
  sidebar.querySelector('#side-customizer').onclick = openShareModal;
  sidebar.querySelector('#music-play').onclick = musicToggle;
  sidebar.querySelector('#music-stop').onclick = () => { musicPausedForPiano=false; musicOn=false; musicPlayer.pause(); updateMusic(); };
  sidebar.querySelector('#music-prev').onclick = () => { musicPlayer.restart(); musicOn=true; updateMusic(); };
  updateMusic();
  sidebar.querySelector('#guest-form').onsubmit = e => { e.preventDefault(); leaveWish(sidebar.querySelector('.guest-name').value,sidebar.querySelector('.guest-input').value); };
}

function navTo(id){
  if(id==='home'){ navigate(id); return; }
  if(id==='memories'){ state.stolen?navigate(id):identity(); return; }
  if(id==='maze'){ state.done.memories?navigate(id):toast('Unseal the letter first to reveal the clues.'); return; }
  if(id==='ending'){ state.done.ending?navigate(id):state.done.marketing?(toast('Step into the Dillingham Hearth at the center.'),navigate('maze')):toast('Finish snowy Broadway to reach the letter.'); }
}

function header(){
  const displayName = escapeHtml(getDisplayRecipient(state,'Della'));
  return `<section class="hero">${heroChrome(state)}<img class="welcome-gif" src="assets/greeting.gif" alt="Merry Christmas glitter banner"><div class="hero-kicker">THE GIFT OF THE MAGI · 1905</div><h1>Merry Christmas, <span data-recipient-name>${displayName}</span>!</h1><p class="hero-subtitle">~ The $1.87 Christmas Eve ~</p><div class="hero-date">DEC. 24, 1905 <span class="blink">✦</span> NEW YORK</div>${state.stolen?'<img class="hero-sleigh" src="assets/runaway-sleigh.svg" alt="">':''}<img class="hero-corner left" src="assets/snowman.gif" alt=""><img class="hero-corner right" src="assets/snowflake-tree.gif" alt=""></section><nav class="nav" aria-label="Primary navigation"><button data-nav="home">Home</button><button data-nav="memories">Treasures</button>${state.stolen?'<button data-nav="maze">Broadway</button>':''}<button id="nav-guestbook">Wishes</button><button id="nav-customizer" class="nav-share-btn" type="button">♡ Craft Your Own Magi Gift Link</button></nav>`;
}

function art(n,extra=''){
  const url = CONTENT.photos[n];
  return `<div class="memory-art art-${n%3+1}">${url?`<img class="photo-img" src="${escapeHtml(url)}" alt="Keepsake ${n+1}">`:`<span class="doodle">${['$','∿','◷','✂','❄','☖','∞','▯','♥'][n]}</span>`}${extra}</div>`;
}

function renderHome(){
  const recRaw = getRecipient(state)||'Della', recDisplay = escapeHtml(getDisplayRecipient(state,'Della'));
  const postTag = escapeHtml(`FOR ${recRaw.toUpperCase()}`);
  const finished = !!state.done.ending;
  app.innerHTML = header()+`<article class="panel"><h2 class="panel-heading">♫ One Dollar and Eighty-Seven Cents <span class="post-date">DEC. 24 / ${postTag}</span></h2><div class="post-intro">Dear <span class="red-text" data-recipient-name>${recDisplay}</span>,<br>Tomorrow is Christmas, and only <span class="red-text">$1.87</span> rests on the table.<br>Past the snowy window lies <span class="blue-text">Broadway</span>—and a <span class="green-text">gift worthy of Jim’s watch</span>.</div>${state.stolen&&!state.done.marketing&&!finished?'':christmasEnvelope({hasEndings:finished,opened:finished,recipientName:recRaw})}<div class="gift-caption">${finished?'✦ Unseal the hearth letter again anytime. ✦':'✧ A quiet parcel waits beneath the wax seal ✧'}</div><div class="center"><button class="primary-button" id="start-gift">${finished?'Open the Letter':state.stolen?'Continue Broadway':'Begin Christmas Eve'} →</button></div><p class="subtle-note">Turn on the music box for 19th-century Christmas carols.</p><div class="home-customizer-callout"><span class="callout-copy"><strong>Personalise This 1905 Gift:</strong> rewrite names &amp; letter into a private link.</span><button type="button" class="home-share-cta" id="home-customizer" data-no-color>♡ Craft Your Own Magi Gift Link</button></div><div class="divider">✦ ♡ ✦</div><section class="home-memory-album" aria-label="Dillingham keepsakes"><p class="tiny-label center">THREE TINY KEEPSAKES</p><div class="memory-strip">${[0,1,2].map(n=>`<div class="polaroid">${art(n)}<p>${['$1.87 Pennies',"Della's Hair","Jim's Watch"][n]}</p></div>`).join('')}</div></section></article><article class="panel"><h2 class="panel-heading">☆ A Note by the Hearth</h2>${homeChristmasArt(state)}</article>`;
  app.querySelector('#start-gift').onclick = () => { const target = homeGiftRoute(state); target==='identity'?identity():navigate(target); };
  app.querySelector('#home-customizer')?.addEventListener('click', openShareModal);
  const envelopeButton = app.querySelector('#open-envelope');
  if(envelopeButton) envelopeButton.onclick = () => {
    if(finished){ openLetterNext=true; navigate('ending'); return; }
    const target = homeEnvelopeRoute(state); target==='identity'?identity():navigate(target);
  };
}

function identity(){
  if(openingBusy) return;
  const prefill = escapeHtml(getRecipient(state)||'Della');
  modal('Confirm Recipient','',[],`<div class="window-icon">✉</div><p class="modal-lead">This 1905 Christmas Eve parcel is addressed to <b>${prefill}</b>.</p><form id="identity-form" class="identity-form"><input id="identity-name-input" class="confession-input" maxlength="24" value="${prefill}" placeholder="Recipient name" aria-label="Recipient name" autocomplete="off"><p class="confession-error" id="identity-name-error" role="alert"></p><div class="window-actions"><button type="submit" class="primary-button small-button">Open Parcel ♡</button><button type="button" class="secondary-button small-button" id="identity-cancel">Cancel</button></div></form>`);
  const form = modalRoot.querySelector('#identity-form'), input = modalRoot.querySelector('#identity-name-input'), err = modalRoot.querySelector('#identity-name-error');
  modalRoot.querySelector('#identity-cancel').onclick = closeModal;
  form.onsubmit = e => {
    e.preventDefault();
    const chosen = input.value.trim().slice(0,24);
    if(!chosen){ err.textContent = 'Please enter a name first.'; input.focus(); return; }
    state.recipientName = chosen; state.recipientConfirmed = true; setRecipientName(chosen); save(); syncRecipientGlobals();
    document.querySelectorAll('[data-recipient-name]').forEach(el=>{el.textContent=chosen});
    const postDate = app.querySelector('.post-date'); if(postDate) postDate.textContent = `DEC. 24 / FOR ${chosen.toUpperCase()}`;
    const guestNameEl = sidebar.querySelector('.guest-name'); if(guestNameEl) guestNameEl.value = chosen;
    closeModal(); beginNameTheft();
  };
  input.focus(); input.select?.();
}

function openShareModal(){
  const current = getProfile();
  const initialDraft = {
    to:getRecipient(state)||current.to||'Della',
    from:getSender(state,'')||current.from||'Jim',
    msg:current.msg||'',
    contact:current.contact||''
  };
  modal('Craft Your Own Magi Gift Link','',[],`<p class="modal-lead">Build a private, zero-backend gift link right in your browser ♡</p><form id="confession-builder-form" class="confession-form">
   <div class="confession-row">
    <label class="confession-field"><span>To</span><input id="cb-to" class="confession-input" maxlength="24" value="${escapeHtml(initialDraft.to)}" placeholder="Della" autocomplete="off"></label>
    <label class="confession-field"><span>From</span><input id="cb-from" class="confession-input" maxlength="24" value="${escapeHtml(initialDraft.from)}" placeholder="Jim" autocomplete="off"></label>
   </div>
   <label class="confession-field"><span>Custom Letter <small>(leave blank for default Magi letter)</small></span><textarea id="cb-msg" class="confession-textarea" maxlength="1800" placeholder="Write your Christmas note...">${escapeHtml(initialDraft.msg)}</textarea></label>
   <label class="confession-field"><span>Reply Link <small>(optional, http/https only)</small></span><input id="cb-contact" class="confession-input" maxlength="240" value="${escapeHtml(initialDraft.contact)}" placeholder="https://..." autocomplete="off"></label>
   <label class="confession-toggle" data-no-color><input id="cb-compact" type="checkbox" checked><span>Compact link (?c= Base64URL)</span></label>
   <div class="confession-url-preview"><label for="cb-url">Shareable URL</label><input id="cb-url" readonly aria-label="Shareable URL"></div>
   <p class="confession-error" id="cb-error" role="alert"></p>
   <div class="confession-builder-actions">
    <button type="button" class="primary-button small-button" id="cb-copy">Copy Link</button>
    <button type="submit" class="secondary-button small-button" id="cb-preview">Preview Here</button>
    <button type="button" class="text-button" id="cb-close">Close</button>
   </div>
  </form>`);
  modalRoot.querySelector('.retro-window')?.classList.add('confession-builder-window');
  const form = modalRoot.querySelector('#confession-builder-form');
  const fTo = modalRoot.querySelector('#cb-to'), fFrom = modalRoot.querySelector('#cb-from'), fMsg = modalRoot.querySelector('#cb-msg'), fContact = modalRoot.querySelector('#cb-contact'), fCompact = modalRoot.querySelector('#cb-compact'), fUrl = modalRoot.querySelector('#cb-url'), fErr = modalRoot.querySelector('#cb-error');
  const readDraft = () => ({to:fTo.value,from:fFrom.value,msg:fMsg.value,contact:fContact.value,bday:''});
  const updatePreview = () => {
    const rawContact = fContact.value.trim();
    if(rawContact && !cleanContactUrl(rawContact)) fErr.textContent = 'Only http:// or https:// links are allowed.'; else fErr.textContent = '';
    fUrl.value = buildShareUrl(readDraft(),{baseHref:window.location.href,compact:fCompact.checked});
  };
  [fTo,fFrom,fMsg,fContact,fCompact].forEach(el=>el.addEventListener(el.type==='checkbox'?'change':'input',updatePreview));
  updatePreview();
  modalRoot.querySelector('#cb-copy').onclick = async () => {
    updatePreview();
    try{ await navigator.clipboard.writeText(fUrl.value); toast('Gift link copied ♡'); }
    catch{ fUrl.select(); document.execCommand?.('copy'); toast('Selected—press Cmd/Ctrl+C to copy ♡'); }
  };
  modalRoot.querySelector('#cb-close').onclick = closeModal;
  form.onsubmit = e => {
    e.preventDefault();
    const saved = saveProfile(readDraft());
    const shareUrl = buildShareUrl(saved,{baseHref:window.location.href,compact:fCompact.checked});
    try{ window.history.replaceState(window.history.state,'',shareUrl); }catch{}
    resetAdventureState(state,localStorage,{recipientName:saved.to,senderName:saved.from,recipientConfirmed:false});
    syncRecipientGlobals(); closeModal(); navigate('home'); toast('Preview loaded ♡');
  };
}

async function beginNameTheft(){
  if(openingBusy||state.stolen) return; openingBusy=true;
  const controller = new AbortController(); sceneController = controller;
  const stolenName = getRecipient(state)||'Della';
  try{
    const finished = await playNameTheft({
      signal:controller.signal,recipientName:stolenName,
      onPickup:()=>{
        setMusicMode('theft',true); state.stolen=true; save();
        const mail = app.querySelector('.christmas-mail'); if(mail) mail.style.visibility='hidden';
        document.querySelectorAll('[data-recipient-name]').forEach(n=>{n.textContent='_ _ _ _';n.classList.add('name-was-stolen')});
      }
    });
    if(!finished||controller.signal.aborted) return;
    renderSidebar(); syncLostSleigh(state);
    nativeAlert(`A Broadway sleigh gust swept ${stolenName}'s card past the silent vestibule letter-box!\nUncover all nine Dillingham keepsakes before the shops close.`,()=>navigate('memories'));
  }finally{ if(sceneController===controller){sceneController=null;openingBusy=false} }
}

async function firstMazeCrash(){
  if(mazeCrashBusy||sceneController||state.sleighCrashed||!state.stolen) return;
  mazeCrashBusy=true; state.mazeCrashViewing=true;
  const controller = new AbortController(); sceneController = controller;
  try{
    await playMazeCrash(app.querySelector('#map'),{signal:controller.signal,recipientName:getRecipient(state)||'Della',onImpact:()=>{state.sleighCrashed=true;save();syncLostSleigh(state)}});
  }finally{ if(sceneController===controller){sceneController=null;mazeCrashBusy=false;delete state.mazeCrashViewing;save()} }
}

function resetWebsite(){
  sceneController?.abort(); sceneController=null; openingBusy=false; mazeCrashBusy=false; cleanup(); cleanup=()=>{};
  musicPlayer.set('greeting',false); musicOn=false; musicPausedForPiano=false; clearTimeout(toastTimer);
  document.querySelector('#toast').textContent=''; document.querySelector('#toast').classList.remove('visible');
  document.querySelectorAll('.sparkle').forEach(el=>el.remove());
  clearStoryEffects(); document.querySelector('.site-shell').inert=false; closeModal();
  let storage; try{ storage=localStorage; }catch{}
  resetAdventureState(state,storage); navigate('home');
}

function gameFrame(kicker,title,copy){
  const isMaze = state.stage==='maze';
  app.innerHTML = header()+`<section class="game-panel"><div class="chapter-top"><div class="chapter-heading"><div class="chapter-kicker">${kicker}</div><h2 class="chapter-title">${title}</h2><p class="chapter-copy no-margin">${copy}</p></div><button type="button" class="tutor-pass-btn" id="tutor-pass-btn" title="Marker shortcut: clear this stage in one click"><span class="tutor-pass-tag">TUTOR ONLY</span><span class="tutor-pass-label">${isMaze?'Pass All → Finale':'Pass Stage →'}</span></button></div>${stageChrome(state.stage)}<div id="game-root"></div></section>`;
  return app.querySelector('#game-root');
}

function tutorPassCurrentStage(stage){
  sceneController?.abort(); sceneController = null; openingBusy = false; mazeCrashBusy = false; closeModal();
  state.stolen = true; state.sleighCrashed = true;
  if(stage==='memories'){
    state.memoryFaces = [0,1,2,3,4,5,6,7,8]; state.done.memories = true; state.mazePos = {x:2,y:9};
    save(); burst('✧'); toast('✓ Chapter I cleared (Tutor) → Snowy Broadway'); navigate('maze'); return;
  }
  if(stage==='packing'){
    state.done.memories = true; state.done.packing = true; state.mazePos = {x:2,y:12};
    save(); burst('✧'); toast('✓ Room 01 cleared (Tutor) → Broadway Rush'); navigate('sea'); return;
  }
  if(stage==='sea'){
    state.done.memories = true; state.done.packing = true; state.done.sea = true; state.mazePos = {x:2,y:17};
    save(); burst('✧'); toast('✓ Room 02 cleared (Tutor) → Music Box'); navigate('piano'); return;
  }
  if(stage==='piano'){
    state.done.memories = true; state.done.packing = true; state.done.sea = true; state.done.piano = true; state.mazePos = {x:2,y:22};
    save(); burst('✧'); toast('✓ Room 03 cleared (Tutor) → Magi’s Dilemma'); navigate('marketing'); return;
  }
  if(stage==='marketing'){
    state.done.memories = true; state.done.packing = true; state.done.sea = true; state.done.piano = true;
    state.marketingPlayed = true; state.done.marketing = true; state.done.ending = true; state.mazePos = {x:12,y:22};
    save(); burst('✧'); toast('✓ Room 04 cleared (Tutor) → The Wisest Gifts'); navigate('ending'); return;
  }
  if(stage==='maze'){
    state.memoryFaces = [0,1,2,3,4,5,6,7,8];
    state.done.memories = true; state.done.packing = true; state.done.sea = true; state.done.piano = true;
    state.marketingPlayed = true; state.done.marketing = true; state.done.ending = true; state.mazePos = {x:12,y:22};
    save(); burst('✧'); toast('✓ All Broadway rooms cleared (Tutor) → The Wisest Gifts'); navigate('ending');
  }
}

function renderMemories(){
  const root = gameFrame('CHAPTER I / DILLINGHAM FLAT','Treasures of Dillingham Flat','Flip all nine Christmas Eve keepsakes to replay how Della and Jim’s gifts came to be.');
  const clues = ['B','✧','I','♡','N','♫','G','☆','O'];
  const labels = ['$1.87 Pennies',"Della's Hair",'Gold Watch',"Sofronie's Sign",'Snowy Broadway','Tortoise Combs','Platinum Chain','Pier-Glass','Hearth'];
  const faces = new Set(state.memoryFaces??(state.done.memories?[...clues.keys()]:[]));
  let revealTimers = [];
  root.innerHTML = `<div class="dialogue"><span class="avatar">✉</span><p><strong>${escapeHtml(getSender(state,'Jim'))}</strong>Turn all nine treasures face-up to trace the BINGO map.</p></div><div class="memory-grid">${clues.map((_,i)=>`<button class="memory-card" data-photo="${i}" aria-label="${labels[i]}"></button>`).join('')}</div><div class="clue-row" aria-live="polite">${[...'BINGO'].map(()=>'<span>?</span>').join('')}</div><div class="center"><button class="primary-button small-button" id="unlock-bingo" disabled>Enter Broadway →</button> <button class="secondary-button small-button" id="reset-memory-photos" type="button">Reset</button></div>`;
  const cards = [...root.querySelectorAll('[data-photo]')], letters = [...root.querySelectorAll('.clue-row span')], next = root.querySelector('#unlock-bingo');
  function renderCard(i){
    const open = faces.has(i), card = cards[i];
    card.classList.toggle('revealed',open); card.setAttribute('aria-pressed',String(open));
    card.innerHTML = open ? art(i,`<span class="memory-letter">${clues[i]}</span>`)+`<small>${labels[i]}</small>` : '<span class="memory-cover" aria-hidden="true">❄</span>';
  }
  function reveal(){
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    [...'BINGO'].forEach((letter,i)=>{ revealTimers.push(setTimeout(()=>{letters[i].textContent=letter;letters[i].classList.add('clue-revealed');if(i===4)next.disabled=false},reduced?0:200+i*230)); });
  }
  cards.forEach((card,i)=>{
    renderCard(i);
    card.onclick = () => {
      if(faces.size===9) return;
      cards.forEach((_,j)=>{ if(Math.abs(i%3-j%3)+Math.abs(Math.floor(i/3)-Math.floor(j/3))>1) return; if(faces.has(j)) faces.delete(j); else faces.add(j); renderCard(j); });
      state.memoryFaces = [...faces]; save(); playEffect('reveal',.5); if(faces.size===9) reveal();
    };
  });
  if(faces.size===9) reveal();
  root.querySelector('#reset-memory-photos').onclick = () => {
    revealTimers.forEach(clearTimeout); revealTimers=[]; faces.clear(); state.memoryFaces=[]; save();
    cards.forEach((_,i)=>renderCard(i)); letters.forEach(l=>{l.textContent='?';l.classList.remove('clue-revealed')}); next.disabled=true;
  };
  next.onclick = () => {
    if(next.disabled) return;
    state.done.memories = true; save(); burst();
    document.body.classList.add('bingo-memory-fold'); setTimeout(()=>document.body.classList.remove('bingo-memory-fold'),1000);
    modal('B · I · N · G · O','Nine treasures revealed—snowy Broadway awaits.',[{label:'Enter Broadway →',action:()=>navigate('maze')}]);
  };
  cleanup = () => revealTimers.forEach(clearTimeout);
}

function renderEnding(){
  setMusicMode('walk',true);
  const shouldOpen = openLetterNext; openLetterNext = false;
  mountPostcard(app,ctx,buildPostcardParagraphs(state),resetWebsite,{openLetter:shouldOpen});
}

function navigate(stage,scroll=true){
  if(!CHAPTERS.map(c=>c[0]).includes(stage)) stage = 'home';
  festival?.change(stage); cleanup(); cleanup = () => {}; closeModal();
  if(stage!=='piano' && musicPausedForPiano){ musicPausedForPiano = false; musicOn = true; }
  state.stage = stage; syncTheme(stage); save(); renderSidebar();
  if(stage==='home') renderHome();
  if(stage==='memories') renderMemories();
  if(stage==='maze') cleanup = mountMaze(gameFrame('CHAPTER II / BROADWAY','Snowfall Over Broadway','Replay four Christmas Eve memories across Broadway to unlock the Dillingham Hearth.'),ctx);
  if(stage==='packing') cleanup = mountPacking(gameFrame('ROOM 01 / GIFT CASE',"Della's Gift & Dressing Case",'Memory I: arrange the winter coat, watch, combs, and $1.87 keepsakes from that Eve.'),ctx);
  if(stage==='sea') cleanup = mountSea(gameFrame('ROOM 02 / BROADWAY RUSH','Hurrying Down Snowy Broadway','Memory II: hurry past snowy Broadway with $21.87 to buy the $21 platinum chain.'),ctx);
  if(stage==='piano') cleanup = mountPiano(gameFrame('ROOM 03 / MUSIC BOX','Street-Corner Music Box','Memory III: replay Pierpont’s 1857 Jingle Bells by the snowy street-corner music box.'),ctx);
  if(stage==='marketing') cleanup = mountMarketing(gameFrame("ROOM 04 / MAGI'S DILEMMA","The Magi's Dilemma on Broadway",'Memory IV: relive eight turning points—from Mme. Sofronie’s salon to Jim’s return at seven.'),ctx);
  if(stage==='ending') renderEnding();
  const tutorPassBtn = app.querySelector('#tutor-pass-btn');
  if(tutorPassBtn) tutorPassBtn.onclick = () => tutorPassCurrentStage(stage);
  updateCompletionControls(); syncLostSleigh(state);
  app.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>navTo(b.dataset.nav));
  const customBtn = app.querySelector('#nav-customizer'); if(customBtn) customBtn.onclick = openShareModal;
  const g = app.querySelector('#nav-guestbook');
  if(g) g.onclick = () => {
    const f = sidebar.querySelector('#guest-form');
    if(getComputedStyle(f.closest('.side-box')).display==='none') showGuestbook();
    else { f.scrollIntoView({behavior:'smooth',block:'center'}); f.querySelector('textarea').focus(); }
  };
  if(stage==='piano' && musicOn){ musicPausedForPiano=true; musicOn=false; musicPlayer.pause(); updateMusic(); }
  const initialRender = firstRender; firstRender = false;
  requestAnimationFrame(()=>{
    if(state.stage!==stage) return;
    if(scroll && !initialRender){ if(stage==='home') window.scrollTo({top:0,behavior:'instant'}); else app.querySelector('.game-panel')?.scrollIntoView({block:'start',behavior:'instant'}); }
    if(stage==='maze' && state.stolen && !state.sleighCrashed) firstMazeCrash();
    else if(stage==='maze') app.querySelector('.map-wrap')?.scrollIntoView({block:'center',behavior:'instant'});
  });
}

function showGuestbook(){
  let guestValue = '', guestName = getRecipient(state)||'Della';
  modal('Wish Board','Leave a quiet Christmas note on this device.',[{label:'Pin Wish ♡',action:()=>leaveWish(guestName,guestValue)}],`<textarea id="mobile-guest" class="guest-input" maxlength="280" aria-label="Wish" placeholder="Your Christmas wish..."></textarea><input id="mobile-guest-name" class="guest-name" aria-label="Name" value="${escapeHtml(guestName)}" placeholder="Name" maxlength="24">`);
  modalRoot.querySelector('#mobile-guest').oninput = e => guestValue = e.target.value;
  modalRoot.querySelector('#mobile-guest-name').oninput = e => guestName = e.target.value;
  modalRoot.querySelector('#mobile-guest').focus();
}

festival = createFestivalExperience({state,app,sidebar,modalRoot});
const snow = document.querySelector('.snowfall');
for(let i=0;i<72;i++){
  const f = document.createElement('span'); f.className = 'flake';
  f.innerHTML = '<span class="snow-day-glyph">'+(i%3?'·':'✧')+'</span><span class="snow-night-glyph">'+(i%5?'❄':'❅')+'</span>';
  f.style.cssText = `left:${Math.random()*100}%;--night-speed:${4+Math.random()*5}s;--night-size:${34+Math.random()*44}px;animation-duration:${12+Math.random()*17}s;animation-delay:-${Math.random()*30}s;font-size:${6+Math.random()*7}px`;
  snow.appendChild(f);
}
const lights = document.createElement('div'); lights.className = 'winter-lights'; lights.setAttribute('aria-hidden','true');
lights.innerHTML = Array.from({length:28},(_,i)=>`<i style="--bulb-color:${['#e7b683','#c98191','#b5d4b3','#9fc4dc'][i%4]};--bulb-delay:${i*.17}s"></i>`).join('');
document.body.appendChild(lights);
document.querySelector('#footer-customizer')?.addEventListener('click',openShareModal);
document.querySelector('#floating-reset-btn')?.addEventListener('click', () => {
  modal('Reset Progress', 'Clear saved stage progress and return to Christmas Eve 1905?', [
    { label: 'Reset Progress', action: () => { resetWebsite(); toast('Progress reset to Christmas Eve 1905.'); } },
    { label: 'Cancel', action: () => {} }
  ]);
});
syncRecipientGlobals();
navigate(state.stage,false);
if(state.stage!=='piano' && !musicPlayer.playing) setMusicMode(trackForScene(state.stage,pageTheme(state,state.stage),state),true);
function unlockBackgroundMusic(event){
  if(!musicPlayer.playing || state.stage==='piano') return;
  if(event?.target?.closest?.('.music-controls,[data-note]')) return;
  if(!musicPlayer.audible) musicPlayer.resume();
}
document.addEventListener('pointerdown',unlockBackgroundMusic,true);
document.addEventListener('touchend',unlockBackgroundMusic,{capture:true,passive:true});
document.addEventListener('keydown',unlockBackgroundMusic,true);
document.addEventListener('click',unlockBackgroundMusic,true);
window.addEventListener('pageshow',()=>{ if(musicPlayer.playing) musicPlayer.resume(); });
startTextColors(document.body);
