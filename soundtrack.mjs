export const SOUNDTRACK = {
  greeting: ['O Christmas Tree (1824)', 'assets/audio/o-tannenbaum.mp3', 'greeting', 0, 'U.S. ARMY BAND · PUBLIC DOMAIN'],
  theft: ['Here We Come A-Wassailing', 'assets/audio/wassailing.mp3', 'greeting', 0, 'U.S. ARMY BAND · PUBLIC DOMAIN'],
  memories: ['O Christmas Tree (1824)', 'assets/audio/o-tannenbaum.mp3', 'greeting', 0, 'U.S. ARMY BAND · PUBLIC DOMAIN'],
  maze: ['Good King Wenceslaus (1853)', 'assets/audio/wenceslaus.mp3', 'greeting', 0, 'U.S. ARMY BAND · PUBLIC DOMAIN'],
  packing: ['Good King Wenceslaus (1853)', 'assets/audio/wenceslaus.mp3', 'greeting', 0, 'U.S. ARMY BAND · PUBLIC DOMAIN'],
  sea: ['Here We Come A-Wassailing', 'assets/audio/wassailing.mp3', 'greeting', 0, 'U.S. ARMY BAND · PUBLIC DOMAIN'],
  marketing: ['O Holy Night (1847)', 'assets/audio/o-holy-night.mp3', 'greeting', 0, 'USAF CONCERT BAND · PUBLIC DOMAIN'],
  pianoFinale: ['Joy to the World (1839)', 'assets/audio/joy-to-the-world.mp3', 'walk', 0, 'U.S. ARMY BAND · PUBLIC DOMAIN'],
  walk: ['Silent Night (1818)', 'assets/audio/silent-night.mp3', 'walk', 0, 'U.S. ARMY BAND · PUBLIC DOMAIN']
};

export function trackForScene(stage, _theme, state) {
  if (stage === 'ending') return 'walk';
  if (stage === 'home' && state.stolen && !state.done?.memories) return 'theft';
  if (['memories', 'packing', 'sea', 'marketing', 'maze'].includes(stage)) return stage;
  return 'greeting';
}
