import {resetAdventureState} from './story-state.mjs?v=65';
export function applyRecoveryRequest(state,href){
  const url=new URL(href),mode=url.searchParams.get('recover');
  if(!['map','home','reset'].includes(mode))return null;
  if(mode==='reset')resetAdventureState(state);else state.stage=mode==='map'?'maze':'home';
  url.searchParams.delete('recover');
  return{mode,cleanURL:url.pathname+url.search+url.hash};
}
