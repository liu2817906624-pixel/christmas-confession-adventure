export const SOUNDTRACK = {
  greeting: ['Jingle Bells Music Box', null, 'greeting'],
  theft: ['Sleigh Chase', null, 'greeting'],
  memories: ['Polaroid Waltz', null, 'greeting'],
  maze: ['BINGO Courtyard', null, 'greeting'],
  packing: ['Suitcase Melody', null, 'greeting'],
  sea: ['Starlight Voyage', null, 'greeting'],
  marketing: ['Christmas Shop Tune', null, 'greeting'],
  pianoFinale: ['Christmas Wish Finale', null, 'walk', 0],
  walk: ['A Walk With You', null, 'walk']
};

export function trackForScene(stage, _theme, state) {
  if (stage === 'ending') return 'walk';
  if (stage === 'home' && state.stolen && !state.done?.memories) return 'theft';
  if (['memories', 'packing', 'sea', 'marketing', 'maze'].includes(stage)) return stage;
  return 'greeting';
}
