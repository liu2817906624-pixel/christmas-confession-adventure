export const SOUNDTRACK = {
  greeting: ['Jingle Bells Music Box', null, 'greeting'],
  theft: ['Broadway Post Sleigh', null, 'greeting'],
  memories: ['Flat Keepsake Waltz', null, 'greeting'],
  maze: ['Snowy Broadway Square', null, 'greeting'],
  packing: ['Gift Case Melody', null, 'greeting'],
  sea: ['Gaslight Dash', null, 'greeting'],
  marketing: ['Watchmaker Tune', null, 'greeting'],
  pianoFinale: ['Christmas Eve Finale', null, 'walk', 0],
  walk: ['By the Hearth', null, 'walk']
};

export function trackForScene(stage, _theme, state) {
  if (stage === 'ending') return 'walk';
  if (stage === 'home' && state.stolen && !state.done?.memories) return 'theft';
  if (['memories', 'packing', 'sea', 'marketing', 'maze'].includes(stage)) return stage;
  return 'greeting';
}
