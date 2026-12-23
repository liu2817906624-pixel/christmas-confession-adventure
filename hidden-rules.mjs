export const ROOM_NAMES = [
  ['Gift Case','Brown Hat','Pier-Glass','Brown Coat','Coal Stove'],
  ['Broadway','Comb Box','Snowdrift','Brass Lamp','Watch Box'],
  ['Music Box','Dilemma','Hearth','Fob Chain','Silk Ribbon'],
  ["Della's Hair",'Gold Watch','Wax Seal','Combs','Ave. Lights'],
  ['Xmas Eve','Caroler','Wool Skirt','Chops','Wise Magi']
];
export function roomFromTile(x,y){ return y<10 ? null : {col:Math.floor(x/5),row:Math.floor((y-10)/5)}; }
