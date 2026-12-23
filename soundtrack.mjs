export const SOUNDTRACK = {
  greeting: ['Jingle Bells Music Box', null, 'greeting'],
  theft: ['Midnight Sleigh Chase', null, 'greeting'],
  memories: ['Polaroid Waltz', null, 'greeting'],
  maze: ['BINGO Courtyard', null, 'greeting'],
  night: ['Snowfall Nocturne', null, 'night'],
  walk: ['A Walk With You', null, 'walk'],
  horror: ['Dark Christmas Box', null, 'horror'],
  packing: ['Suitcase Melody', null, 'greeting'],
  sea: ['Starlight Voyage', null, 'greeting'],
  marketing: ['Christmas Shop Tune', null, 'greeting'],
  pianoFinale: ['Christmas Wish Finale', null, 'walk', 0],
  forgottenChild: ['Silent Toy Box', null, 'horror'],
  elder: ['Quiet Doorbell', null, 'horror'],
  closedCart: ['Empty Window', null, 'horror'],
  unheard: ['Unanswered Wish', null, 'horror'],
  playground: ['Midnight Carousel', null, 'horror'],
  practicalGifts: ['Clockwork Gift', null, 'horror'],
  comments: ['Echoing Street', null, 'horror'],
  frozenTown: ['Frozen Snow Town', null, 'horror'],
  bossTwo: ['Runaway Sleigh', null, 'greeting', 0],
  mistletoe: ['Starlit Mistletoe', null, 'walk'],
  bossThree: ['Crimson Moon Bells', null, 'horror']
};

export const SHOP_ENDING_TRACKS = [
  'forgottenChild', 'playground', 'closedCart', 'practicalGifts',
  'unheard', 'comments', 'elder', 'frozenTown'
];

export function trackForScene(stage, theme, state) {
  if (state.bossCleared && (stage === 'home' || stage === 'true-ending')) return 'mistletoe';
  if (stage === 'home') {
    if (theme === 'blood') return 'horror';
    if (theme === 'snow') return 'walk';
    if (state.stolen && !state.done.memories) return 'theft';
    return 'greeting';
  }
  if (stage === 'wallpaper' || stage === 'true-ending') return 'walk';
  if (stage === 'horror') return 'horror';
  if (stage === 'maze' || stage === 'moon') return state.nightMode ? 'night' : 'maze';
  if (['memories', 'packing', 'sea', 'marketing'].includes(stage)) return stage;
  return 'greeting';
}
