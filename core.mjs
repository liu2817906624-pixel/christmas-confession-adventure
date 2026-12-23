export const CONTENT = {
  photos: Array(9).fill(null),
  mapImage: null,
  originalBingo: 'assets/bingo-card.svg',
  // Add licensed audio clips here to override the built-in Web Audio guide tones.
  phraseAudio: [null,null,null,null],
  sender: 'Jim',
  letter: [
    'Merry Christmas, Della.',
    'You sold your shining cascade of hair for twenty dollars to buy the platinum fob chain my watch deserved.',
    'Yet I pawned that very gold heirloom so the jeweled tortoise-shell combs you admired on Broadway could finally rest in your curls.',
    'For tonight, our gifts are too rare to use—and yet they prove we traded our dearest treasures solely for each other.',
    'The old flat holds only two chops upon the stove, and the snow falls softly past the pier-glass mirror.',
    'Let us put away our presents and keep the warmth they carry.',
    'Of all who give gifts on Christmas Eve, we may be the wisest. ♡'
  ]
};
export const CHAPTERS = [
  ['home','The $1.87 Eve','✉'],
  ['memories','Dillingham Treasures','▧'],
  ['maze','Snowy Broadway','✣'],
  ['packing','Gift Case','▣'],
  ['sea','Broadway Rush','★'],
  ['piano','Music Box','♫'],
  ['marketing',"Magi's Dilemma",'♧'],
  ['ending','The Wisest Gifts','♡']
];
const item = (id,name,color,cells,pos,ports={}) => ({id,name,color,cells,pos,ports});
export const PIECES = [
  item('chain','Platinum Chain','#b4bcc4',[[0,0],[1,0],[2,0]],[0,0],{head:[2,0,1,0]}),
  item('clasp','Watch Clasp','#d4a85d',[[0,0],[1,0]],[3,0],{tail:[1,0,1,0]}),
  item('watch','Gold Watch','#c9a359',[[0,0],[1,0],[0,1],[1,1],[2,1]],[5,0],{mouth:[0,0,-1,0]}),
  item('ribbon1','Silk Ribbon A','#a4475a',[[0,0],[1,0],[1,1],[1,2],[2,2]],[1,2]),
  item('ribbon2','Silk Ribbon B','#527866',[[0,0],[0,1],[1,1],[2,1],[2,2]],[4,1]),
  item('seal1','Wax Seal A','#953949',[[0,0]],[0,2],{tail:[0,0,1,0]}),
  item('seal2','Wax Seal B','#883242',[[0,0]],[3,1],{tail:[0,0,1,0]}),
  item('combbox','Comb Case','#7e4c59',[[0,0],[0,1]],[4,4],{charge:[0,0,-1,0]}),
  item('watchbox','Watch Box','#6b4c3d',[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]],[7,3],{charge:[0,0,-1,0]}),
  item('hat','Brown Hat','#8a6346',[[0,1],[1,0],[1,1]],[0,4]),
  item('jacket','Brown Jacket','#7a5239',[[0,0],[1,0],[2,0],[3,0],[1,1],[2,1],[1,2],[2,2]],[0,6]),
  item('skirt','Wool Skirt','#6a3a44',[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]],[4,6]),
  item('boot1','Left Boot','#594034',[[0,0],[0,1],[1,1]],[6,7]),
  item('boot2','Right Boot','#664a3c',[[1,0],[1,1],[0,1]],[6,5]),
  item('purse','$1.87 Purse','#b08b57',[[0,0]],[0,1])
];
export const key = (x,y) => `${x},${y}`;
export const SOLUTION = Object.fromEntries(PIECES.map(p => [p.id,{x:p.pos[0],y:p.pos[1],r:0}]));
export const CASE_CELLS = new Set(PIECES.flatMap(p => p.cells.map(([x,y]) => key(x+p.pos[0],y+p.pos[1]))));
export function transformed(piece,r=0){
  const turn=(x,y)=>{for(let n=0;n<r%4;n++)[x,y]=[-y,x];return[x,y]};
  const cells=piece.cells.map(([x,y])=>turn(x,y));
  const minX=Math.min(...cells.map(c=>c[0])),minY=Math.min(...cells.map(c=>c[1]));
  const ports=Object.fromEntries(Object.entries(piece.ports).map(([k,[x,y,dx,dy]])=>{const p=turn(x,y),v=turn(dx,dy);return[k,[p[0]-minX,p[1]-minY,...v]]}));
  return{cells:cells.map(([x,y])=>[x-minX,y-minY]),ports};
}
export function placedCells(id,placement){
  if(!placement)return[];
  const p=PIECES.find(p=>p.id===id);
  return transformed(p,placement.r).cells.map(([x,y])=>[x+placement.x,y+placement.y]);
}
export function canPlace(id,placement,all){
  const occupied=new Set(Object.entries(all).filter(([k])=>k!==id).flatMap(([k,v])=>placedCells(k,v).map(([x,y])=>key(x,y))));
  return placedCells(id,placement).every(([x,y])=>CASE_CELLS.has(key(x,y))&&!occupied.has(key(x,y)));
}
function port(id,name,all){
  if(!all[id])return null;
  const a=all[id],p=transformed(PIECES.find(p=>p.id===id),a.r).ports[name];
  return[p[0]+a.x,p[1]+a.y,p[2],p[3]];
}
const same=(a,b)=>a&&b&&a[0]===b[0]&&a[1]===b[1];
const adjacent=(a,b)=>a&&b&&Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])===1;
function touches(a,b,all){return placedCells(a,all[a]).some(c=>placedCells(b,all[b]).some(d=>adjacent(c,d)))}
function endpoints(id,all){const cells=placedCells(id,all[id]);return cells.filter(c=>cells.filter(d=>adjacent(c,d)).length===1)}
export function packingChecks(all){
  const head=port('chain','head',all),tail=port('clasp','tail',all),mouth=port('watch','mouth',all);
  const heirloom=!!head&&!!tail&&!!mouth&&placedCells('clasp',all.clasp).some(p=>same(p,[head[0]+head[2],head[1]+head[3]]))&&same([tail[0]+tail[2],tail[1]+tail[3]],mouth)&&same([mouth[0]+mouth[2],mouth[1]+mouth[3]],tail);
  const tied=(box)=>{const d=port(box,'charge',all);if(!d)return[];return['ribbon1','ribbon2'].flatMap(w=>{const ends=endpoints(w,all);if(ends.length!==2)return[];return['seal1','seal2'].flatMap(p=>{const pp=port(p,'tail',all);if(!pp)return[];return ends.some((a,i)=>same([pp[0]+pp[2],pp[1]+pp[3]],a)&&same([d[0]+d[2],d[1]+d[3]],ends[1-i]))?[{wire:w,plug:p}]:[]})})};
  const a=tied('combbox'),b=tied('watchbox');
  const both=a.some(x=>b.some(y=>x.wire!==y.wire&&x.plug!==y.plug));
  const outfit=touches('hat','jacket',all)&&touches('jacket','skirt',all)&&touches('skirt','boot1',all)&&touches('skirt','boot2',all);
  return[
    {label:'Platinum Chain → Clasp → Gold Watch',ok:heirloom},
    {label:'Tie Comb Case & Watch Box to seals',ok:both},
    {label:'Hat → Jacket → Skirt → Both Boots',ok:outfit},
    {label:`All keepsakes packed (${Object.keys(all).length}/15)`,ok:Object.keys(all).length===15}
  ];
}
export const PHRASES = [
  {en:'Jingle bells, jingle bells',sub:'Coins counted gently by the mirror light.',notes:[71,71,71,71,71,71]},
  {en:'Jingle all the way',sub:'Snowflakes drift down Broadway Avenue.',notes:[71,74,67,69,71]},
  {en:'Oh what fun it is to ride',sub:'A platinum chain tucked warm inside.',notes:[72,72,72,72,71,71]},
  {en:'In a one-horse open sleigh',sub:'Home to the hearth where Jim awaits.',notes:[71,69,69,71,69,74]}
];
// Public-domain melody Jingle Bells (Pierpont, 1857)
export const MARKETING = [
  {user:'Madame Sofronie',icon:'✂',text:'"Buy the brown curls for twenty dollars? Shall I rush the cut?"',choices:[
    ['Cut fast for extra coin',[-12,16,-18,14],'Quick profit pleased pride, yet left the moment cold.'],
    ['Take a quiet breath and honor the sacrifice',[4,-2,4,-2],'Both dignity and devotion stayed gentle.'],
    ['Turn back empty-handed',[-10,-6,4,-8],'The hair stayed safe, yet the watch went bare.']
  ]},
  {user:'Broadway Watchmaker',icon:'◷',text:'"This $21 platinum fob suits a kingly watch. How shall I wrap it?"',choices:[
    ['Plain parchment with honest care',[12,-3,-2,11],'Warmth and devotion shone without boasting.'],
    ['Gilded box with steep ribbon fee',[10,2,11,-6],'Pretty wrapping, though heavy on pennies.'],
    ['No wrapping—slip it loose',[-11,4,2,-9],'Safe coin, yet a tender moment felt rushed.']
  ]},
  {user:'The Pier-Glass Mirror',icon:'▯',text:'"My curls are short now. Will Jim still think me dear?"',choices:[
    ['Hide in the dark parlor',[16,-4,4,-18],'Fear grew loud while warm trust waited.'],
    ['Meet him honestly by lamplight',[4,-2,2,1],'Honesty kept the hearth steady and kind.'],
    ['Lock the mirror behind a curtain',[-14,4,-4,8],'Calm at first, yet quiet sorrow lingered.']
  ]},
  {user:'Evening Hearth',icon:'♨',text:'"Chops are sizzling. Do we light one candle or every stub?"',choices:[
    ['Burn every stub at once',[-4,15,-9,2],'Bright for a minute, dim before midnight.'],
    ['Save one warm lamp for supper',[-2,4,2,-1],'Enough golden light for two quiet hearts.'],
    ['Sit in the cold dusk',[8,-14,7,-5],'Thrifty, yes, though chilly and bare.']
  ]},
  {user:'Broadway Window',icon:'♡',text:'"Only grand fortunes belong beneath these lights!"',choices:[
    ['Believe love must cost a fortune',[-15,-12,20,-11],'Glitter dazzled, yet humble love felt shut out.'],
    ['Honor quiet gifts of every size',[2,2,-2,2],'Kindness needed no velvet price tag.'],
    ['Close every shop curtain early',[0,-5,-15,6],'Quiet streets lost their festive spark.']
  ]},
  {user:'Neighbour Mrs. Higgins',icon:'✉',text:'"I dropped my shawl on the icy stair. Lend a hand?"',choices:[
    ['Guide her gently to her door',[1,-2,2,4],'Shared warmth brightened the whole landing.'],
    ['Nod politely and hurry past',[0,-3,-9,5],'Time saved, neighbourly cheer missed.'],
    ['Shut the latch against the draft',[-4,3,-4,-16],'Warmth locked inside grew lonely fast.']
  ]},
  {user:'Street-Corner Caroler',icon:'♫',text:'"Shall we sing softer beside the resting flats?"',choices:[
    ['Ring bells loud for coins',[10,6,-18,-14],'Loud notes woke tired sleepers upstairs.'],
    ['Sing one gentle verse in tune',[-1,1,-1,2],'Sweet music drifted gently through the snow.'],
    ['Pack up the songbook early',[-6,-6,-5,-6],'Broadway fell silent before Eve arrived.']
  ]},
  {user:'Dillingham Threshold',icon:'☆',text:'"Jim turns the latchkey. How will you greet him?"',choices:[
    ['Hold out the watch chain first',[11,-5,-5,-6],'Eager joy, a heartbeat before understanding.'],
    ['Hide the short curls nervously',[-6,11,4,-5],'Awkward quiet clouded the doorway.'],
    ['Speak softly about the sacrifice',[-5,-4,-4,12],'Tender words met the cold night air.'],
    ['Smile, listen, and open both gifts together',[2,2,2,2],'Every feeling stayed in gentle balance.']
  ]}
];
export const GROUPS = ['Devotion','Dignity','Warmth','Wisdom'];
const FAILURE_STORIES = [
  ['A Hollow Exchange','Counting only price tags drained the hush from the room, leaving two quiet gifts without heart.'],
  ['Too Proud to Wait','Rushing ahead turned gentle care into anxious display before either could speak.'],
  ['Unbowed Pride','Guarding appearances tightly left the flat feeling crisp yet terribly lonely.'],
  ['Foolish Extravagance','Spending pride over warmth emptied the table faster than the winter wind.'],
  ['A Cold Parlor','Thrift without tenderness chilled the stove before the Christmas chops could finish.'],
  ['Too Much Glitter','Blinding lights crowded out the quiet corner where true comfort lives.'],
  ['Hasty Judgment','Closing the heart early shut out the very grace waiting on the stair.'],
  ['Stubborn Hesitation','Overthinking every coin stole the simple bravery that turns a gift wise.']
];
export const BAD_ENDINGS = FAILURE_STORIES.map(([title,copy],id) => ({
  id,title,copy,group:Math.floor(id/2),direction:id%2?'high':'low'
}));
export function evaluateEnding(values){
  for(let i=0;i<4;i++){
    if(values[i]<=15)return BAD_ENDINGS[i*2];
    if(values[i]>=85)return BAD_ENDINGS[i*2+1];
  }
  return null;
}
export function applyDecision(values,delta){
  return values.map((v,i)=>Math.max(0,Math.min(100,v+delta[i])));
}
