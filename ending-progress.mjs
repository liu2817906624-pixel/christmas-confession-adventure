export function pageTheme(){return'classic'}
export function homeGiftRoute(state){
 return state.stolen?(state.done.memories||state.done.ending?'maze':'memories'):'identity';
}
export function homeEnvelopeRoute(state){
 return state.stolen?(state.done.ending?'ending':state.done.memories?'maze':'memories'):'identity';
}
