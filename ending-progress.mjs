export const ENDING_BUTTONS=[
 {id:'normal',stage:'ending',label:'未完成的BINGO',theme:'classic'},
 {id:'horror',stage:'horror',label:'Christmas Horror',theme:'blood'},
 {id:'snow',stage:'wallpaper',label:'回到我们的雪镇',theme:'snow'}
];
export function endingAchievements(state){return{normal:!!(state.seenEndings?.normal||state.done?.ending),snow:!!(state.seenEndings?.snow||state.wallpaperUnlocked),horror:!!(state.seenEndings?.horror||state.horrorUnlocked)}}
export function allStoryEndings(state){return Object.values(endingAchievements(state)).every(Boolean)}
export function recordEndingVisit(state,stage){
 const ending=ENDING_BUTTONS.find(item=>item.stage===stage);if(!ending)return false;
 state.seenEndings={...endingAchievements(state),[ending.id]:true};state.homeTheme=ending.theme;
 if(ending.id==='normal')state.done.ending=true;if(ending.id==='snow')state.wallpaperUnlocked=true;if(ending.id==='horror')state.horrorUnlocked=true;
 const newlyUnlocked=allStoryEndings(state)&&!state.trueEndingUnlocked;if(allStoryEndings(state))state.trueEndingUnlocked=true;return newlyUnlocked;
}
export function availableEndingButtons(state){const achieved=endingAchievements(state);return ENDING_BUTTONS.filter(item=>achieved[item.id])}
export function homeEndingSlots(state){const achieved=endingAchievements(state);if(!Object.values(achieved).some(Boolean))return[];return ENDING_BUTTONS.map(item=>({...item,unlocked:achieved[item.id]}))}
export function homeEndingSlotsMarkup(state){return homeEndingSlots(state).map(item=>item.unlocked?'<button class="secondary-button ending-slot ending-theme-'+item.theme+'" data-ending-stage="'+item.stage+'"><span class="ending-theme-art" aria-hidden="true">'+(item.theme==='classic'?'<img src="assets/wreath.gif" alt="">':item.theme==='blood'?'<i class="ending-button-moon"></i>':'❄')+'</span><span class="ending-theme-title">'+item.label+'</span></button>':'<span class="ending-slot ending-slot-locked" role="img" aria-label="尚未解锁的结局"></span>').join('')}
export function pageTheme(state,stage){if(stage==='home')return ['classic','snow','blood'].includes(state.homeTheme)?state.homeTheme:'classic';if(stage==='horror')return'blood';if(stage==='wallpaper'||stage==='true-ending')return'snow';return state.nightMode?'snow':'classic'}

export function homeGiftRoute(state){return state.stolen?(state.done.memories||state.done.ending?'maze':'memories'):'identity'}
export function homeEnvelopeRoute(state){if(allStoryEndings(state))return shouldPlayEnvelopeUnlock(state)?'envelope-unlock':'true-ending';return state.stolen?(state.done.ending?'ending':state.done.marketing?'maze':'memories'):'identity'}

export function shouldPlayEnvelopeUnlock(state){return allStoryEndings(state)&&(!state.envelopeOpened||!state.envelopeCeremonySeen||state.envelopeCeremonyArt!==16)}
export function markEnvelopeOpened(state){if(!allStoryEndings(state))return false;state.envelopeOpened=true;state.envelopeCeremonySeen=true;state.envelopeCeremonyArt=16;state.trueEndingUnlocked=true;return true}
