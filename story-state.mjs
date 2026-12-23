export const STORAGE_KEY='christmas-confession-v1';
export const GAME_STAGES=['packing','sea','piano','marketing','ending'];
export function createInitialState(){
 return{
  stage:'home',
  recipientName:'',
  recipientConfirmed:false,
  senderName:'',
  stolen:false,
  sleighCrashed:false,
  marketingPlayed:false,
  memoryFaces:null,
  done:{},
  mazePos:{x:12,y:8},
  guestbook:[]
 };
}
export function resetAdventureState(state,storage,overrides={}){
 const guestbook=Array.isArray(state.guestbook)?structuredClone(state.guestbook):[];
 for(const name of Object.keys(state))delete state[name];
 Object.assign(state,createInitialState(),{guestbook},overrides);
 try{storage?.setItem(STORAGE_KEY,JSON.stringify(state))}catch{}
 return state;
}
export function navigationItems(state){
 return state.stolen
  ?[['home','圣诞首页','✉'],['memories','相识的回忆','▧'],['maze','我们的冒险','✣'],['ending','最后的祝福','♡']]
  :[['home','圣诞首页','✉'],['memories','回忆相册','▧']];
}
export function isInitialMaze(done){return !GAME_STAGES.some(stage=>done[stage])}
export function roomPalette({initial,complete,highlight,locked}){
 if(initial)return{floor:'#d8cfad',wall:'#a38f69',door:'#9e8171',label:'#897859'};
 return{floor:complete?'#b6c6a0':highlight?'#e3c99b':'#d8cfad',wall:locked?'#a8907b':complete?'#738b65':'#a38f69',door:locked?'#9e8171':'#e3d9ac',label:highlight?'#a64349':complete?'#557349':'#897859'};
}
export function moodChanges(before,after){return after.map((value,index)=>({index,delta:value-before[index]})).filter(change=>Math.abs(change.delta)>10)}
export function migrateStoredAdventure(stored){
 if(!stored||typeof stored!=='object')return stored;
 return{
  stage:stored.stage||'home',
  recipientName:stored.recipientName||'',
  recipientConfirmed:!!stored.recipientConfirmed,
  senderName:stored.senderName||'',
  stolen:!!stored.stolen,
  sleighCrashed:!!stored.sleighCrashed,
  marketingPlayed:!!(stored.marketingPlayed||stored.done?.marketing),
  memoryFaces:Array.isArray(stored.memoryFaces)?stored.memoryFaces:null,
  done:stored.done&&typeof stored.done==='object'?{...stored.done}:{},
  mazePos:stored.mazePos&&typeof stored.mazePos==='object'?stored.mazePos:{x:12,y:8},
  guestbook:Array.isArray(stored.guestbook)?stored.guestbook:[]
 };
}
export function hasPlayedMarketing(state){return!!(state.marketingPlayed||state.done?.marketing)}
export function promptMarketingReplay(ctx){ctx.modal('营销房间','重新玩一遍圣诞礼品店？',[{label:'重新玩一遍',action:()=>ctx.navigate('marketing')},{label:'不玩了',action:()=>{}}])}
