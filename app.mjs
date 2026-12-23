import {syncFinaleHome} from './finale-home.mjs?v=61';
import {mountBoss} from './boss.mjs?v=61';
import {mountPostcard} from './postcard-ending.mjs?v=61';
import {christmasEnvelope} from './christmas-envelope.mjs?v=61';
import {startTextColors,setDynamicHighlightNames} from './colored-words.mjs?v=61';
import {bingoFigureMarkup} from './bingo-viewer.mjs?v=61';
import {heroChrome,stageChrome,homeChristmasArt,createFestivalExperience} from './festival.mjs?v=61';
import {playEffect} from './festival-audio.mjs?v=61';
import {CONTENT,CHAPTERS,PHRASES} from './core.mjs?v=61';
import {mountPacking,mountMaze,mountSea,mountPiano,mountMarketing,playTone} from './games.mjs?v=61';
import {STORAGE_KEY,createInitialState,resetAdventureState,navigationItems,migrateStoredAdventure} from './story-state.mjs?v=61';
import {playNameTheft,playMazeCrash,syncLostSleigh,clearStoryEffects} from './story-effects.mjs?v=61';
import {wishUnlocksMorning,wishUnlocksAuthorTools} from './hidden-rules.mjs?v=61';
import {createMusicPlayer} from './music.mjs?v=61';
import {trackForScene} from './soundtrack.mjs?v=61';
import {mountWallpaper} from './scenery.mjs?v=61';
import {mountMoon,playMoonReveal,applyMoonVictory} from './moon.mjs?v=61';
import {mountHorror} from './horror.mjs?v=61';
import {homeEndingSlotsMarkup,allStoryEndings,recordEndingVisit,pageTheme,ENDING_BUTTONS,homeGiftRoute,homeEnvelopeRoute,shouldPlayEnvelopeUnlock} from './ending-progress.mjs?v=61';
import {setBloodMoonArt} from './blood-moon.mjs?v=61';
import {mountTrueEnding} from './closing-credits.mjs?v=61';
import {applyRecoveryRequest} from './recovery.mjs?v=61';
import {mountEnvelopeUnlock} from './envelope-unlock.mjs?v=61';
import {initConfessionProfile,getProfile,saveProfile,setRecipientName,getRecipient,getDisplayRecipient,getSender,buildPostcardParagraphs,buildShareUrl,cleanContactUrl} from './confession-config.mjs?v=61';

const app=document.querySelector('#app'),sidebar=document.querySelector('#sidebar'),modalRoot=document.querySelector('#modal-root');
const bootProfile=initConfessionProfile(window.location.href);
const defaults=createInitialState();
let stored;try{stored=JSON.parse(localStorage.getItem(STORAGE_KEY))}catch{}
stored=migrateStoredAdventure(stored);
const state={...structuredClone(defaults),...stored,done:{...defaults.done,...stored?.done}};
if(bootProfile.fromUrl&&bootProfile.changed){
 resetAdventureState(state,localStorage,{recipientName:bootProfile.profile.to,senderName:bootProfile.profile.from,recipientConfirmed:false});
}else{
 if(!state.recipientName&&bootProfile.profile.to)state.recipientName=bootProfile.profile.to;
 if(!state.senderName&&bootProfile.profile.from)state.senderName=bootProfile.profile.from;
}
if(![...CHAPTERS.map(c=>c[0]),'moon','wallpaper','horror','true-ending','boss'].includes(state.stage))state.stage='home';
delete state.mazeCrashViewing;
const musicPlayer=createMusicPlayer(()=>{musicOn=musicPlayer.playing;updateMusic()});
let festival=null;
let cleanup=()=>{},toastTimer,musicOn=false,firstRender=true,previousFocus=null;
let openingBusy=false,mazeCrashBusy=false,moonRevealBusy=false,sceneController=null;
if(stored&&!Object.hasOwn(stored,'sleighCrashed')&&(['maze','packing','sea','piano','marketing','ending'].includes(stored.stage)||(stored.done?.packing||stored.done?.sea||stored.done?.piano||stored.done?.marketing||stored.done?.ending)))state.sleighCrashed=true;
const escapeHtml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const save=()=>{try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state))}catch{}};
function syncRecipientGlobals(){
 const r=getRecipient(state),s=getSender(state,'');
 document.title=r?`给 ${r} 的圣诞小天地 ♡`:'给你的圣诞小天地 ♡';
 const footerRec=document.querySelector('[data-footer-recipient]');
 if(footerRec)footerRec.textContent=r||'you';
 setDynamicHighlightNames({recipient:r,sender:s});
}
const recoveryRequest=applyRecoveryRequest(state,window.location.href);if(recoveryRequest){save();try{window.history.replaceState(window.history.state,'',recoveryRequest.cleanURL)}catch{}}
function toast(message){const t=document.querySelector('#toast');t.textContent=message;t.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('visible'),3800)}
function burst(symbol='✧'){playEffect('reveal',.8);if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;for(let i=0;i<19;i++){const s=document.createElement('span');s.className='sparkle';s.textContent=symbol;s.style.cssText=`left:${30+Math.random()*40}vw;top:${35+Math.random()*20}vh;--dx:${(Math.random()-.5)*350}px;--dy:${(Math.random()-.6)*300}px;font-size:${10+Math.random()*17}px`;document.body.append(s);setTimeout(()=>s.remove(),1100)}}
function closeModal(){if(modalRoot.innerHTML)playEffect('close',.4);modalRoot.innerHTML='';previousFocus?.focus?.()}
function modal(title,body,actions=[{label:'好呀',action:()=>{}}],extra=''){
 playEffect('open',.6);previousFocus=document.activeElement;
 modalRoot.innerHTML=`<div class="window-overlay"><section class="retro-window" role="dialog" aria-modal="true" aria-labelledby="dialog-title"><div class="window-title"><span id="dialog-title">✦ ${escapeHtml(title)}</span><button class="window-close" aria-label="关闭弹窗">×</button></div><div class="window-body">${extra}${body?`<p>${body}</p>`:''}${actions.length?`<div class="window-actions">${actions.map((a,i)=>`<button class="${i===0?'primary-button':'secondary-button'} small-button" data-action="${i}">${escapeHtml(a.label)}</button>`).join('')}</div>`:''}</div></section></div>`;
 modalRoot.querySelector('.window-close').onclick=closeModal;modalRoot.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{const a=actions[+b.dataset.action];closeModal();a.action?.()});modalRoot.querySelector('input,button[data-action]')?.focus();
}
document.addEventListener('keydown',e=>{const dialog=modalRoot.querySelector('[role=dialog]');if(!dialog)return;if(e.key==='Escape'){if(dialog.dataset.alert)dialog.querySelector('[data-action]').click();else closeModal();return}if(e.key==='Tab'){const focus=[...dialog.querySelectorAll('button,input,a')].filter(el=>!el.disabled);const first=focus[0],last=focus.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});
function nativeAlert(s,after=()=>{}){modal('此网页显示 · Christmas.exe',escapeHtml(s).replaceAll('\n','<br>'),[{label:'确定',action:after}],'<div class="window-icon">!</div>');modalRoot.querySelector('.retro-window').dataset.alert='true';modalRoot.querySelector('.window-close').onclick=()=>{closeModal();after()}}
function nextGame(stage){const next={packing:'sea',sea:'piano',piano:'marketing',marketing:'maze'}[stage];if(next)navigate(next)}
function updateCompletionControls(){
 const stages=['packing','sea','piano','marketing'];let bar=app.querySelector('#completed-controls');if(!stages.includes(state.stage)||!state.done[state.stage]){bar?.remove();return}
 if(!bar){bar=document.createElement('div');bar.id='completed-controls';bar.className='completed-controls';app.querySelector('#game-root')?.before(bar)}
 bar.innerHTML=`<span>✓ 这一关已经通关，随时可以继续。</span><div><button class="secondary-button small-button" data-replay>再玩一次</button><button class="primary-button small-button" data-next>${state.stage==='marketing'?'前往圣诞老人房间 →':'直接下一关 →'}</button><button class="text-button" data-map>回到迷宫</button></div>`;
 bar.querySelector('[data-replay]').onclick=()=>navigate(state.stage);bar.querySelector('[data-next]').onclick=()=>nextGame(state.stage);bar.querySelector('[data-map]').onclick=()=>navigate('maze');
}
function showCompensation(){
 const recipient=escapeHtml(getRecipient(state)||'你'),sender=escapeHtml(getSender(state,'送礼物的那个人'));
 modal('圣诞老人的补偿',`<b>圣诞老人：</b>「${recipient}，名字还给你啦！还有，这张就是迷宫原本的样子——你和${sender}相识时的 BINGO。<br><br>为了补偿你，我把一颗<b>水晶 Crystal</b>和你的名字 <b>${recipient}</b> 用魔法放在了一起。愿你像水晶一样耀眼，在之后的日子里，被越来越多的人喜欢。」`,[{label:'一起去中央的圣诞老人房间 →',action:()=>navigate('maze')},{label:'取消，暂时留在这里',action:()=>{}}],`<button class="bingo-card-link" id="show-bingo-card" type="button">${bingoFigureMarkup(CONTENT.originalBingo,{recipientName:getRecipient(state)})}<span>✧ 点击展开这张回忆 ✧</span></button>`);
 modalRoot.querySelector('.retro-window').classList.add('reward-window');
 modalRoot.querySelector('#show-bingo-card').onclick=()=>{playEffect('paper');modal('那张相识时的 BINGO','水晶光圈圈住的，是你当时留下的印记。',[{label:'收起原图',action:showCompensation}],bingoFigureMarkup(CONTENT.originalBingo,{large:true,recipientName:getRecipient(state)}));modalRoot.querySelector('.retro-window').classList.add('bingo-lightbox')};
}
function complete(stage,message){
 playEffect('success');
 state.done[stage]=true;const locations={packing:{x:2,y:12},sea:{x:2,y:17},piano:{x:2,y:22},marketing:{x:7,y:22}};if(locations[stage])state.mazePos=locations[stage];save();updateCompletionControls();renderSidebar();
 if(stage==='marketing'){const title=app.querySelector('.hero h1');if(title)title.textContent=`圣诞快乐，${getRecipient(state)||'特别的你'}!`;showCompensation();return}
 modal('这一站，完成啦 ♡',message,[{label:'回到 BINGO 迷宫 →',action:()=>navigate('maze')},{label:'再玩一次',action:()=>navigate(stage)},{label:'取消，暂时留在这里',action:()=>{}}],'<div class="window-icon">☆</div>');
}

const ctx={onEnvelopeOpened(){if(state.bossCleared){state.finaleHomeUnlocked=true;save();syncTheme('home');syncFinaleHome(true,true)}},leaveBoss(){navigate('home')},state,save,toast,modal,navigate,complete,burst,sound:playEffect,nativeAlert,nextGame,showCompensation,dismissModal:closeModal,finishMoon,finishHorror,isMoonTransitionPlaying:()=>moonRevealBusy,reportMoonSelection:probe=>{state.lastMoonProbe=probe;save()},setMusic:setMusicMode,toggleMusic:musicToggle,isMusicAudible:()=>musicPlayer.audible};
function musicToggle(){musicPlayer.toggle();musicOn=musicPlayer.playing;updateMusic()}
function setMusicMode(track,autoplay=true){musicPlayer.set(track,autoplay);musicOn=musicPlayer.playing;updateMusic()}
function updateMusic(){const progress=document.querySelector("#music-progress");const stamp=document.querySelector("#music-elapsed");const seconds=Math.floor(musicPlayer.elapsed);if(progress){progress.max=Number.isFinite(musicPlayer.duration)&&musicPlayer.duration>0?musicPlayer.duration:Math.max(1,seconds);progress.value=seconds}if(stamp)stamp.textContent=Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0");const d=document.querySelector('#music-status'),b=document.querySelector('#music-play'),title=document.querySelector('#music-title'),caption=document.querySelector('#music-caption');if(d)d.textContent=musicPlayer.autoplayBlocked?'待播放':musicOn?'PLAYING':'PAUSED';if(b){b.textContent=musicOn?'Ⅱ':'▶';b.setAttribute('aria-label',musicOn&&!musicPlayer.autoplayBlocked?'暂停圣诞音乐':'播放圣诞音乐')}if(title)title.textContent=musicPlayer.displayTrack.title;if(caption)caption.textContent=musicPlayer.displayTrack.caption}
function leaveWish(name,message){
 name=name.trim();message=message.trim();if(!name||!message)return;
 state.guestbook.push({name,message,date:new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',year:'numeric',timeZone:'Asia/Singapore'}).format(new Date())});
 const unlocked=wishUnlocksMorning(message,name,state),authorUnlocked=wishUnlocksAuthorTools(message,name,state);if(unlocked)state.morningBypass=true;if(authorUnlocked)state.authorToolsUnlocked=true;save();renderSidebar();toast(authorUnlocked?'站长的小抽屉已解锁，愿望收好了 ♡':unlocked&&state.stolen?'这个愿望，悄悄打开了早起房间的门。':'愿望收好啦，保存在这台设备上 ♡');
}
async function finishMoon(){
 if(moonRevealBusy)return true;moonRevealBusy=true;sceneController?.abort();openingBusy=false;mazeCrashBusy=false;const controller=new AbortController();sceneController=controller;let committed=false;
 const commitMap=()=>{if(controller.signal.aborted||committed)return;applyMoonVictory(state);try{window.getSelection()?.removeAllRanges()}catch{}save();try{setMusicMode('night',true)}catch{}navigate('maze');committed=true};
 try{const finished=await playMoonReveal({signal:controller.signal,onReveal:commitMap,revealImmediately:true});return committed||finished}catch(error){if(!controller.signal.aborted){state.lastMoonProbe={...state.lastMoonProbe,detail:String(error?.message||error).slice(0,160)};commitMap();return true}return false}finally{moonRevealBusy=false;if(sceneController===controller){sceneController=null;if(state.stage==='maze'&&state.stolen&&!state.sleighCrashed)firstMazeCrash()}}
}
function finishHorror(){state.horrorUnlocked=true;save();setMusicMode('horror',true);navigate('horror')}
function syncTheme(stage){
 const theme=pageTheme(state,stage);syncFinaleHome(stage==='home'&&!!state.finaleHomeUnlocked);document.body.classList.toggle('night-mode',theme==='snow');document.body.classList.toggle('blood-moon-mode',theme==='blood');document.body.classList.toggle('moon-puzzle-mode',stage==='moon');document.body.classList.toggle('wallpaper-mode',stage==='wallpaper');document.body.classList.toggle('horror-mode',stage==='horror');document.body.classList.toggle('closing-mode',stage==='true-ending');setBloodMoonArt(stage==='home'&&theme==='blood');
 const track=trackForScene(stage,theme,state);if(musicPlayer.track!==track)setMusicMode(track,musicOn||['wallpaper','horror','true-ending'].includes(stage));
}

function renderSidebar(){
 const active=state.stage;const links=navigationItems(state);const displayName=escapeHtml(getDisplayRecipient(state,'特别的你'));const defaultGuestName=escapeHtml(getRecipient(state));document.querySelector('#preview-tools').hidden=!state.authorToolsUnlocked;
 sidebar.innerHTML=`<section class="side-box"><h2 class="box-title">关于这个小天地</h2><div class="side-content"><img class="profile-sticker" src="assets/goodies.gif" alt="一篮闪闪发光的圣诞礼物"><p class="profile-name">Dear, <span data-recipient-name>${displayName}</span><span style="color:#bc7d75;font-size:15px"> ♡</span></p><p class="profile-description">这里没有别的访客，<br>只有一份想送给你的圣诞心意。</p><div class="online">A LITTLE CHRISTMAS MAGIC</div><button type="button" class="side-share-btn" id="side-customizer">♡ 制作我的表白链接</button></div></section><section class="side-box"><h2 class="box-title">我的圣诞导航</h2><div class="side-content side-links">${links.map(([id,t,i])=>`<button data-nav="${id}" class="${active===id||id==='maze'&&['packing','sea','piano','marketing'].includes(active)?'active':''}"><span>${i}</span>${t}</button>`).join('')}</div></section><section class="side-box music-panel"><h2 class="box-title">♫ 背景音乐</h2><div class="side-content"><div class="music-display">♪ <span id="music-title">Jingle Bells</span><br>──────────── ♫ ─<br><span id="music-caption">PIANO MUSIC BOX · LOOP</span></div><div class="music-position"><progress id="music-progress" aria-label="当前歌曲播放进度" max="1" value="0"></progress><span id="music-elapsed">0:00</span></div><div class="music-controls"><button id="music-prev" aria-label="从头播放">↶</button><button id="music-play" aria-label="播放圣诞音乐">▶</button><button id="music-stop" aria-label="停止圣诞音乐">■</button><span class="music-state" id="music-status">PAUSED</span></div><p class="subtle-note" style="font-size:9px;margin-top:8px">点一下，让八音盒响起来。</p></div></section><section class="side-box"><h2 class="box-title">小小留言板</h2><div class="side-content"><form id="guest-form"><textarea class="guest-input" aria-label="留言内容" maxlength="280" placeholder="把你的圣诞愿望留在这里…" required></textarea><input class="guest-name" aria-label="留言名字" maxlength="24" placeholder="你的名字" value="${defaultGuestName}" required><button class="primary-button small-button" style="width:100%">留下一个愿望 ♡</button></form><div id="guest-entries">${state.guestbook.filter(g=>!wishUnlocksAuthorTools(g.message,g.name,state)).slice(-2).reverse().map(g=>`<div class="guest-entry"><strong>${escapeHtml(g.name)}</strong><div class="guest-date">${escapeHtml(g.date)}</div>${escapeHtml(g.message)}</div>`).join('')}<div class="guest-entry"><strong>这个小天地的主人</strong><div class="guest-date">2026 · CHRISTMAS</div>愿看到这里的你，今天也有一点点开心。</div></div><p class="subtle-note" style="font-size:9px">愿望保存在这台设备上 ♡</p></div></section><div class="center visitor-keepsake"><span class="tiny-label">YOU ARE VISITOR NO.</span><div class="visitor-counter"><span>0</span><span>0</span><span>0</span><span>0</span><span>1</span></div><div class="side-badge">✧ HANDMADE WITH LOVE ✧</div><div class="side-badge">800 × 600 · FOREVER IN MY HEART</div></div>`;
 sidebar.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>navTo(b.dataset.nav));
 sidebar.querySelector('#side-customizer').onclick=openShareModal;
 sidebar.querySelector('#music-play').onclick=musicToggle;sidebar.querySelector('#music-stop').onclick=()=>{musicOn=false;musicPlayer.pause();updateMusic()};sidebar.querySelector('#music-prev').onclick=()=>{musicPlayer.restart();musicOn=true;updateMusic()};updateMusic();
 sidebar.querySelector('#guest-form').onsubmit=e=>{e.preventDefault();leaveWish(sidebar.querySelector('.guest-name').value,sidebar.querySelector('.guest-input').value)};
}
function navTo(id){if(id==='home'){navigate(id);return}if(id==='memories'){state.stolen?navigate(id):identity();return}if(id==='maze'){state.done.memories?navigate(id):toast('先打开来信，找回相识的线索吧。');return}if(id==='ending'){state.done.ending?navigate(id):state.done.marketing?(toast('第三列第三行：中央的圣诞老人房间，就是终点。'),navigate('maze')):toast('这封祝福，正在冒险的终点等你。')}}
function header(){const displayName=escapeHtml(getDisplayRecipient(state,'特别的你'));return `<section class="hero">${heroChrome(state)}<img class="welcome-gif" src="assets/greeting.gif" alt="Merry Christmas 闪粉祝福"><div class="hero-kicker">A CHRISTMAS PAGE, JUST FOR YOU</div><h1>圣诞快乐，<span data-recipient-name>${displayName}</span>!</h1><p class="hero-subtitle">～ 欢迎来到，为你准备的圣诞小天地 ～</p><div class="hero-date">最后更新：2026 年 12 月 25 日 <span class="blink">✦</span> 心意加载完成</div>${state.stolen?'<img class="hero-sleigh" src="assets/santa-sleigh.gif" alt="">':''}<img class="hero-corner left" src="assets/snowman.gif" alt=""><img class="hero-corner right" src="assets/snowflake-tree.gif" alt=""></section><nav class="nav" aria-label="页面导航"><button data-nav="home">首页</button><button data-nav="memories">回忆相册</button>${state.stolen?'<button data-nav="maze">圣诞奇遇</button>':''}<button id="nav-guestbook">留言板</button><button id="nav-customizer" class="nav-share-btn" type="button">♡ 制作我的表白链接</button></nav>`}
function art(n,extra=''){const url=CONTENT.photos[n];return `<div class="memory-art art-${n%3+1}">${url?`<img class="photo-img" src="${escapeHtml(url)}" alt="我们的校园回忆 ${n+1}">`:`<span class="doodle">${['⌂','✿','☁','✎','☆','♧','☀','♫','♡'][n]}</span>`}${extra}</div>`}
function renderHome(){const recRaw=getRecipient(state),recDisplay=escapeHtml(getDisplayRecipient(state,'特别的你')),postTag=escapeHtml(recRaw?`FOR ${recRaw.toUpperCase()}`:'FOR YOU');const battlePending=allStoryEndings(state)&&!state.bossCleared;const envelopeReady=!battlePending&&allStoryEndings(state)&&!shouldPlayEnvelopeUnlock(state);app.innerHTML=header()+`<article class="panel"><h2 class="panel-heading">♫ 有一份圣诞礼物，想交给你 <span class="post-date">DEC. 25 / ${postTag}</span></h2><div class="post-intro">亲爱的 <span class="red-text" data-recipient-name>${recDisplay}</span>，<br>今年的圣诞节，我想送你一点<span class="green-text">不太一样的东西</span>。<br>所以做了这个小小的网站，放上<span class="red-text">闪闪的星星</span>、温暖的八音盒，<br>还有一些，<span class="blue-text">属于我们的像素小回忆</span>。</div>${state.stolen&&!state.done.marketing&&!allStoryEndings(state)?'':christmasEnvelope({hasEndings:allStoryEndings(state),opened:envelopeReady,recipientName:recRaw})}<div class="gift-caption">${allStoryEndings(state)?(battlePending?'三枚印记已经到齐。信还在圣诞老人的邮袋里，他的雪橇就停在地图上。':envelopeReady?'✦ 信封打开了，还有一封信在等你。点击读一读。✦':'✦ 三段旅程，都把心意送回了这里。✦'):'✧ 这封信走了很远的路，终于来到你的面前 ✧'}</div><div class="center"><button class="primary-button ${battlePending?'reclaim-envelope':''}" id="start-gift">${battlePending?'抢回信封':state.stolen?'回到圣诞奇遇':'打开你的圣诞礼物'}　→</button></div><p class="subtle-note">建议戴上耳机，慢慢来。这个小天地只为你亮着。</p><div class="divider">✦ ♡ ✦</div><section class="home-memory-album" aria-label="小小的回忆相册"><p class="tiny-label center">LITTLE MOMENTS, BIG MEMORIES</p><div class="memory-strip">${[0,1,2].map((n)=>`<div class="polaroid">${art(n)}<p>${['故事开始的地方','一些平凡的小美好','还有，未完待续的我们'][n]}</p></div>`).join('')}</div></section></article><article class="panel"><h2 class="panel-heading">☆ 站长的悄悄话</h2>${homeChristmasArt(state)}</article>`;app.querySelector('#start-gift').onclick=()=>{const target=battlePending?'boss':homeGiftRoute(state);target==='identity'?identity():navigate(target)};const envelopeButton=app.querySelector('#open-envelope');if(envelopeButton)envelopeButton.onclick=()=>{const target=battlePending?'boss':homeEnvelopeRoute(state);if(target==='envelope-unlock')return;target==='identity'?identity():navigate(target)};const endingSlots=homeEndingSlotsMarkup(state);if(endingSlots){const controls=document.createElement('div');controls.className='home-ending-controls';controls.innerHTML='<div class="ending-shortcuts">'+endingSlots+'</div><button class="text-button" id="home-reset">重置网站</button>';app.querySelector('.nav').after(controls);controls.querySelectorAll('[data-ending-stage]').forEach(button=>button.onclick=()=>navigate(button.dataset.endingStage));controls.querySelector('#home-reset').onclick=resetWebsite}cleanup=state.bossCleared?mountEnvelopeUnlock(app.querySelector('.gift-scene'),ctx):()=>{}}
function identity(){
 if(openingBusy)return;
 const prefill=escapeHtml(getRecipient(state));
 modal(
  '圣诞来信 · 收件人确认',
  '',
  [],
  `<div class="window-icon">✉</div><p class="modal-lead">${prefill?`这封圣诞祝福好像写给 <b>${prefill}</b>。<br>请确认或输入你的名字：`:'在拆开这封圣诞来信之前，请先写下你的名字：'}</p><form id="identity-form" class="identity-form"><input id="identity-name-input" class="confession-input" maxlength="24" value="${prefill}" placeholder="写下你的名字…" aria-label="你的名字" autocomplete="off"><p class="confession-error" id="identity-name-error" role="alert"></p><p class="identity-hint">回车或点击下方按钮即可打开祝福 ♡</p><div class="window-actions"><button type="submit" class="primary-button small-button">是我，打开祝福 ♡</button><button type="button" class="secondary-button small-button" id="identity-cancel">等一下</button></div></form>`
 );
 const form=modalRoot.querySelector('#identity-form');
 const input=modalRoot.querySelector('#identity-name-input');
 const err=modalRoot.querySelector('#identity-name-error');
 modalRoot.querySelector('#identity-cancel').onclick=closeModal;
 form.onsubmit=e=>{
  e.preventDefault();
  const chosen=input.value.trim().slice(0,24);
  if(!chosen){err.textContent='先告诉我你的名字吧 ♡';input.focus();return}
  state.recipientName=chosen;
  state.recipientConfirmed=true;
  setRecipientName(chosen);
  save();
  syncRecipientGlobals();
  document.querySelectorAll('[data-recipient-name]').forEach(el=>{el.textContent=chosen});
  const postDate=app.querySelector('.post-date');
  if(postDate)postDate.textContent=`DEC. 25 / FOR ${chosen.toUpperCase()}`;
  const guestNameEl=sidebar.querySelector('.guest-name');
  if(guestNameEl)guestNameEl.value=chosen;
  closeModal();
  beginNameTheft();
 };
 input.focus();
 input.select?.();
}
function openShareModal(){
 const current=getProfile();
 const initialDraft={
  to:getRecipient(state)||current.to||'',
  from:getSender(state,'')||current.from||'',
  msg:current.msg||'',
  contact:current.contact||'',
  bday:current.bday||''
 };
 modal(
  '制作我的表白链接',
  '',
  [],
  `<p class="modal-lead">填写下面的信息，无需后端或登录，就能生成一条打开即玩的专属表白链接 ♡</p><form id="confession-builder-form" class="confession-form">
   <div class="confession-row">
    <label class="confession-field"><span>TA 的名字</span><input id="cb-to" class="confession-input" maxlength="24" value="${escapeHtml(initialDraft.to)}" placeholder="例如：林溪" autocomplete="off"></label>
    <label class="confession-field"><span>你的署名</span><input id="cb-from" class="confession-input" maxlength="24" value="${escapeHtml(initialDraft.from)}" placeholder="例如：阿星" autocomplete="off"></label>
   </div>
   <label class="confession-field"><span>专属表白语 <small>（用于真结局信笺，留空使用通用浪漫信）</small></span><textarea id="cb-msg" class="confession-textarea" maxlength="1800" placeholder="写下想对 TA 说的话，空一行可自动分段…">${escapeHtml(initialDraft.msg)}</textarea></label>
   <div class="confession-row">
    <label class="confession-field"><span>联系方式链接 <small>（选填，仅限 http/https）</small></span><input id="cb-contact" class="confession-input" maxlength="240" value="${escapeHtml(initialDraft.contact)}" placeholder="https://..." autocomplete="off"></label>
    <label class="confession-field"><span>隐藏房间暗号日期 <small>（默认 12月25日）</small></span><input id="cb-bday" class="confession-input" maxlength="20" value="${escapeHtml(initialDraft.bday)}" placeholder="12月25日" autocomplete="off"></label>
   </div>
   <label class="confession-toggle" data-no-color><input id="cb-compact" type="checkbox" checked><span>使用短链编码（?c= Base64URL，隐藏明文表白语）</span></label>
   <div class="confession-url-preview"><label for="cb-url">生成的专属链接</label><input id="cb-url" readonly aria-label="生成的专属链接"></div>
   <p class="confession-error" id="cb-error" role="alert"></p>
   <div class="confession-builder-actions">
    <button type="button" class="primary-button small-button" id="cb-copy">复制表白链接</button>
    <button type="submit" class="secondary-button small-button" id="cb-preview">本页立即预览</button>
    <button type="button" class="text-button" id="cb-close">关闭</button>
   </div>
  </form>`
 );
 modalRoot.querySelector('.retro-window')?.classList.add('confession-builder-window');
 const form=modalRoot.querySelector('#confession-builder-form');
 const fTo=modalRoot.querySelector('#cb-to'),fFrom=modalRoot.querySelector('#cb-from'),fMsg=modalRoot.querySelector('#cb-msg'),fContact=modalRoot.querySelector('#cb-contact'),fBday=modalRoot.querySelector('#cb-bday'),fCompact=modalRoot.querySelector('#cb-compact'),fUrl=modalRoot.querySelector('#cb-url'),fErr=modalRoot.querySelector('#cb-error');
 const readDraft=()=>({to:fTo.value,from:fFrom.value,msg:fMsg.value,contact:fContact.value,bday:fBday.value});
 const updatePreview=()=>{
  const rawContact=fContact.value.trim();
  if(rawContact&&!cleanContactUrl(rawContact)){fErr.textContent='联系方式仅支持 http:// 或 https:// 开头的网址（已忽略无效链接）'}else fErr.textContent='';
  fUrl.value=buildShareUrl(readDraft(),{baseHref:window.location.href,compact:fCompact.checked});
 };
 [fTo,fFrom,fMsg,fContact,fBday,fCompact].forEach(el=>el.addEventListener(el.type==='checkbox'?'change':'input',updatePreview));
 updatePreview();
 modalRoot.querySelector('#cb-copy').onclick=async()=>{
  updatePreview();
  try{await navigator.clipboard.writeText(fUrl.value);toast('专属表白链接已复制，快发给 TA 吧 ♡')}
  catch{fUrl.select();document.execCommand?.('copy');toast('已选中链接，按 Cmd/Ctrl + C 复制 ♡')}
 };
 modalRoot.querySelector('#cb-close').onclick=closeModal;
 form.onsubmit=e=>{
  e.preventDefault();
  const draft=readDraft();
  const saved=saveProfile(draft);
  const shareUrl=buildShareUrl(saved,{baseHref:window.location.href,compact:fCompact.checked});
  try{window.history.replaceState(window.history.state,'',shareUrl)}catch{}
  resetAdventureState(state,localStorage,{recipientName:saved.to,senderName:saved.from,recipientConfirmed:false});
  syncRecipientGlobals();
  closeModal();
  navigate('home');
  toast('已切换到你的专属预览 ♡');
 };
}
async function beginNameTheft(){
 if(openingBusy||state.stolen)return;openingBusy=true;const controller=new AbortController();sceneController=controller;const stolenName=getRecipient(state)||'你';
 try{const finished=await playNameTheft({signal:controller.signal,recipientName:stolenName,onPickup:()=>{setMusicMode('theft',true);state.stolen=true;save();const mail=app.querySelector('.christmas-mail');if(mail)mail.style.visibility='hidden';document.querySelectorAll('[data-recipient-name]').forEach(name=>{name.textContent='_ _ _ _';name.classList.add('name-was-stolen')})}});if(!finished||controller.signal.aborted)return;renderSidebar();syncLostSleigh(state);nativeAlert(`刚刚那个乱飞的红衣老头……\n好像把信和 ${stolenName} 的名字一起带到左上角了！\n\n名字不见了，但可以通过最近的记忆里找回来`,()=>navigate('memories'))}finally{if(sceneController===controller){sceneController=null;openingBusy=false}}
}
async function firstMazeCrash(){
 if(mazeCrashBusy||sceneController||state.sleighCrashed||!state.stolen)return;mazeCrashBusy=true;state.mazeCrashViewing=true;const controller=new AbortController();sceneController=controller;
 try{await playMazeCrash(app.querySelector('#map'),{signal:controller.signal,onImpact:()=>{state.sleighCrashed=true;save();syncLostSleigh(state)}})}finally{if(sceneController===controller){sceneController=null;mazeCrashBusy=false;delete state.mazeCrashViewing;save()}}
}
function resetWebsite(){
 sceneController?.abort();sceneController=null;openingBusy=false;mazeCrashBusy=false;cleanup();cleanup=()=>{};musicPlayer.set('greeting',false);musicOn=false;clearTimeout(toastTimer);document.querySelector('#toast').textContent='';document.querySelector('#toast').classList.remove('visible');document.querySelectorAll('.sparkle').forEach(el=>el.remove());clearStoryEffects();document.querySelector('.site-shell').inert=false;closeModal();let storage;try{storage=localStorage}catch{}resetAdventureState(state,storage);navigate('home');
}
function gameFrame(kicker,title,copy){app.innerHTML=header()+`<section class="game-panel"><div class="chapter-top"><div class="chapter-kicker">${kicker}</div><h2 class="chapter-title">${title}</h2><p class="chapter-copy no-margin">${copy}</p></div>${stageChrome(state.stage)}<div id="game-root"></div></section>`;return app.querySelector('#game-root')}
function renderMemories(){
 const root=gameFrame('CHAPTER 01 / THE MISSING NAME','名字不见了，回忆还在。','一个红色身影刚从网页里横冲直撞地跑过去。<br>如果名字被带走了，我们能不能从相识的那一天，重新找到你？');
 const clues=['B','✧','I','♡','N','♫','G','☆','O'];
 const faces=new Set(state.memoryFaces??(state.done.memories?[...clues.keys()]:[]));
 let revealTimers=[];
 root.innerHTML=`<div class="dialogue"><span class="avatar">✉</span><p><strong>${escapeHtml(getSender(state,'寄信人'))}</strong>点一张照片，它和上下左右相邻的照片都会翻面。让九张照片同时朝上吧。</p></div>
 <div class="memory-grid">${clues.map((_,i)=>`<button class="memory-card" data-photo="${i}" aria-label="校园回忆 ${i+1}"></button>`).join('')}</div>
 <div class="clue-row" aria-live="polite">${[... 'BINGO'].map(()=>'<span>?</span>').join('')}</div>
 <div class="center"><button class="primary-button small-button" id="unlock-bingo" disabled>back to the past</button> <button class="secondary-button small-button" id="reset-memory-photos" type="button">重置照片</button></div>`;
 const cards=[...root.querySelectorAll('[data-photo]')];
 const letters=[...root.querySelectorAll('.clue-row span')];
 const next=root.querySelector('#unlock-bingo');
 function renderCard(i){
  const open=faces.has(i),card=cards[i];
  card.classList.toggle('revealed',open);
  card.setAttribute('aria-pressed',String(open));
  card.innerHTML=open?art(i,`<span class="memory-letter">${clues[i]}</span>`):'<span class="memory-cover" aria-hidden="true">❄</span>';
 }
 function reveal(){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  [...'BINGO'].forEach((letter,i)=>{
   revealTimers.push(setTimeout(()=>{
    letters[i].textContent=letter;
    letters[i].classList.add('clue-revealed');
    if(i===4)next.disabled=false;
   },reduced?0:200+i*230));
  });
 }
 cards.forEach((card,i)=>{
  renderCard(i);
  card.onclick=()=>{
   if(faces.size===9)return;
   cards.forEach((_,j)=>{
    if(Math.abs(i%3-j%3)+Math.abs(Math.floor(i/3)-Math.floor(j/3))>1)return;
    if(faces.has(j))faces.delete(j);else faces.add(j);
    renderCard(j);
   });
   state.memoryFaces=[...faces];save();playEffect('reveal',.5);
   if(faces.size===9)reveal();
  };
 });
 if(faces.size===9)reveal();
 root.querySelector('#reset-memory-photos').onclick=()=>{
  revealTimers.forEach(clearTimeout);revealTimers=[];
  faces.clear();state.memoryFaces=[];save();
  cards.forEach((_,i)=>renderCard(i));
  letters.forEach(letter=>{letter.textContent='?';letter.classList.remove('clue-revealed')});
  next.disabled=true;
 };
 next.onclick=()=>{
  if(next.disabled)return;
  state.done.memories=true;save();burst();document.body.classList.add('bingo-memory-fold');
  setTimeout(()=>document.body.classList.remove('bingo-memory-fold'),1000);
  modal('B · I · N · G · O','没错，就是 BINGO。<br>让我们从那个相识的游戏开始，一起把你的名字找回来。',[{label:'进入我们的 BINGO 世界 →',action:()=>navigate('maze')}]);
 };
 cleanup=()=>revealTimers.forEach(clearTimeout);
}
function renderEnding(){
 setMusicMode('greeting',true);
 mountPostcard(app,ctx,buildPostcardParagraphs(state),resetWebsite);
}
function navigate(stage,scroll=true){
 if(allStoryEndings(state)&&!state.bossCleared&&(stage==='true-ending'||(stage==='maze'&&ENDING_BUTTONS.some(e=>e.stage===state.stage))))stage='home';
 if(stage==='boss'&&(!allStoryEndings(state)||state.bossCleared))stage='home';
 if(stage==='true-ending'&&!allStoryEndings(state)){toast('还有一些故事，等我们一起走到。');return}festival?.change(stage);cleanup();cleanup=()=>{};closeModal();recordEndingVisit(state,stage);if(stage==='true-ending'){state.trueEndingUnlocked=true;state.trueEndingOffered=true}state.stage=stage;syncTheme(stage);save();renderSidebar();if(stage==='boss'){renderHome();cleanup();cleanup=mountBoss(ctx)}if(stage==='home')renderHome();if(stage==='memories')renderMemories();if(stage==='maze')cleanup=mountMaze(gameFrame('CHAPTER 02 / BINGO WORLD','两个人，一起走的迷宫。','那个开学的游戏，变成了一张有点熟悉的地图。圣诞老人的脚印，就在前面。'),ctx);if(stage==='packing')cleanup=mountPacking(gameFrame('ROOM 01 / PACK A LITTLE ADVENTURE','旅行房间 · 出发前的行李','带上需要的东西，也带上一点耐心。有限的空间里，每一样东西都有它的位置。'),ctx);if(stage==='sea')cleanup=mountSea(gameFrame('ROOM 02 / CATCH THAT SANTA','游艇房间 · 红色身影，在海的那边','会开游艇就够了。我们负责掌舵，你负责看清前面的路——他的口袋里还会掉出小惊喜。'),ctx);if(stage==='piano')cleanup=mountPiano(gameFrame('ROOM 03 / A WISH IN FOUR LINES','乐器房间 · 有一句话，想弹给你听','听、看、记住，再按顺序弹出四句心愿。没有倒计时，也不需要一次就弹对。'),ctx);if(stage==='marketing')cleanup=mountMarketing(gameFrame('ROOM 04 / CHRISTMAS, WITH A LITTLE STRATEGY','营销房间 · 救救圣诞老人的网店','终于找到他了！原来，他只是想在网上送礼物，却完全不懂互联网营销。'),ctx);if(stage==='ending')renderEnding();if(stage==='moon')cleanup=mountMoon(app,ctx);if(stage==='wallpaper')cleanup=mountWallpaper(app,ctx);if(stage==='horror')cleanup=mountHorror(app,ctx);if(stage==='true-ending')cleanup=mountTrueEnding(app,ctx);updateCompletionControls();syncLostSleigh(state);app.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>navTo(b.dataset.nav));const customBtn=app.querySelector('#nav-customizer');if(customBtn)customBtn.onclick=openShareModal;const g=app.querySelector('#nav-guestbook');if(g)g.onclick=()=>{const f=sidebar.querySelector('#guest-form');if(getComputedStyle(f.closest('.side-box')).display==='none')showGuestbook();else{f.scrollIntoView({behavior:'smooth',block:'center'});f.querySelector('textarea').focus()}};if(stage==='piano'&&musicOn){musicOn=false;musicPlayer.pause();updateMusic()}const initialRender=firstRender;firstRender=false;requestAnimationFrame(()=>{if(state.stage!==stage)return;if(scroll&&!initialRender){if(stage==='home')window.scrollTo({top:0,behavior:'instant'});else if(!app.querySelector('.secret-map-view'))app.querySelector('.game-panel')?.scrollIntoView({block:'start',behavior:'instant'})}if(stage==='maze'&&state.stolen&&!state.sleighCrashed)firstMazeCrash();else if(stage==='maze')app.querySelector('.map-wrap:not(.secret-map-view)')?.scrollIntoView({block:'center',behavior:'instant'})})}
function showGuestbook(){
 let guestValue='',guestName=getRecipient(state);modal('把愿望留在这里','小小愿望，也值得认真收藏。',[{label:'留下一个愿望 ♡',action:()=>leaveWish(guestName,guestValue)}],`<textarea id="mobile-guest" class="guest-input" maxlength="280" aria-label="圣诞愿望" placeholder="今年圣诞，你有什么小小的愿望？"></textarea><input id="mobile-guest-name" class="guest-name" aria-label="留言署名" value="${escapeHtml(guestName)}" placeholder="你的名字" maxlength="24">`);
 modalRoot.querySelector('#mobile-guest').oninput=e=>guestValue=e.target.value;modalRoot.querySelector('#mobile-guest-name').oninput=e=>guestName=e.target.value;modalRoot.querySelector('#mobile-guest').focus();
}
function startBossPreview(inferno=false){
 if(!state.authorToolsUnlocked)return;
 closeModal();
 cleanup();
 festival?.change('boss');
 cleanup=mountBoss({
  ...ctx,
  state:{bossPhase:1,battleMapScale:state.battleMapScale},
  save(){},
  navigate:ctx.leaveBoss
 },{preview:true,inferno});
}
document.querySelector('#preview-tools').onclick=()=>{
 if(!state.authorToolsUnlocked)return;
 modal('站长的小抽屉','这里可以单独试游每一关。冒险进度会自动保存在这台设备上。',[],`<div class="tools-grid">${CHAPTERS.filter(([id])=>id!=='ending').map(([id,t])=>`<button class="secondary-button small-button" data-preview="${id}">${t}</button>`).join('')}<button class="secondary-button small-button" data-preview="moon">月亮房间</button><button class="secondary-button small-button" id="preview-boss">直接开始 BOSS 战</button><button class="secondary-button small-button inferno-button" id="preview-inferno">炼狱挑战</button></div><h3 class="drawer-ending-title">三个结局</h3><div class="tools-grid">${ENDING_BUTTONS.map(item=>`<button class="secondary-button small-button" data-preview="${item.stage}">${item.id==='horror'?'坏结局 · Christmas Horror':item.id==='snow'?'雪夜结局':item.label}</button>`).join('')}</div><p class="tools-note">月亮最近状态：${escapeHtml(state.lastMoonProbe?state.lastMoonProbe.phase+' · 已涂亮 '+(state.lastMoonProbe.coverage??state.lastMoonProbe.cursor??0)+'% · '+(state.lastMoonProbe.via||'brush')+(state.lastMoonProbe.detail?' · '+state.lastMoonProbe.detail:''):'尚未进入')}</p><p class="tools-note">当前已启用通用像素风 BINGO 卡片与内置 Web Audio 合成八音盒，无版权音频与隐私图片依赖。</p><button class="text-button" id="reset-adventure" style="font-size:11px">清空本机进度，重新开始</button>`);
 modalRoot.querySelector('#preview-boss').onclick=()=>startBossPreview();
 modalRoot.querySelector('#preview-inferno').onclick=()=>startBossPreview(true);
 modalRoot.querySelectorAll('[data-preview]').forEach(b=>b.onclick=()=>navigate(b.dataset.preview));modalRoot.querySelector('#reset-adventure').onclick=()=>{closeModal();modal('重新开始这场冒险？','会清空本机的闯关记录与结局收集；留言内容和原有日期会完整保留。',[{label:'重新开始',action:()=>{resetWebsite()}},{label:'保留记录',action:()=>{}}])}
};
festival=createFestivalExperience({state,app,sidebar,modalRoot});
const snow=document.querySelector('.snowfall');for(let i=0;i<72;i++){const f=document.createElement('span');f.className='flake';f.innerHTML='<span class="snow-day-glyph">'+(i%3?'·':'✧')+'</span><span class="snow-night-glyph">'+(i%5?'❄':'❅')+'</span>';f.style.cssText=`left:${Math.random()*100}%;--night-speed:${4+Math.random()*5}s;--night-size:${34+Math.random()*44}px;animation-duration:${12+Math.random()*17}s;animation-delay:-${Math.random()*30}s;font-size:${6+Math.random()*7}px`;snow.appendChild(f)}
const lights=document.createElement('div');lights.className='winter-lights';lights.setAttribute('aria-hidden','true');lights.innerHTML=Array.from({length:28},(_,i)=>`<i style="--bulb-color:${['#e7b683','#c98191','#b5d4b3','#9fc4dc'][i%4]};--bulb-delay:${i*.17}s"></i>`).join('');document.body.appendChild(lights);
document.querySelector('#footer-customizer')?.addEventListener('click',openShareModal);
syncRecipientGlobals();
navigate(state.stage,false);
if(state.stage!=='piano'&&!musicPlayer.playing)setMusicMode(trackForScene(state.stage,pageTheme(state,state.stage),state),true);
function unlockBackgroundMusic(event){
 if(!musicPlayer.playing||state.stage==='piano')return;
 if(event?.target?.closest?.('.music-controls,[data-note]'))return;
 if(!musicPlayer.audible)musicPlayer.resume();
}
document.addEventListener('pointerdown',unlockBackgroundMusic,true);
document.addEventListener('touchend',unlockBackgroundMusic,{capture:true,passive:true});
document.addEventListener('keydown',unlockBackgroundMusic,true);
document.addEventListener('click',unlockBackgroundMusic,true);
window.addEventListener('pageshow',()=>{if(musicPlayer.playing)musicPlayer.resume()});


startTextColors(document.body);
