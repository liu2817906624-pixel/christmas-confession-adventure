import {shopActor} from './shop-cast.mjs?v=65';

const place = (x,y,scale,art) => `<g transform="translate(${x} ${y}) scale(${scale})">${art}</g>`;
const move = (effect,art) => `<g class="shop-motion ${effect}">${art}</g>`;
const label = (x,y,content,size=18,color='#412a3b') =>
  `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="700" text-anchor="middle">${content}</text>`;

function board(x,y,width,message,detail=''){
  return `<g transform="translate(${x} ${y})"><path d="M${width*.2} 39v26m${width*.6}-26v26" stroke="#704d4b" stroke-width="6"/><rect width="${width}" height="${detail?48:38}" rx="4" fill="#fff1c9" stroke="#a64c61" stroke-width="4"/>${label(width/2,detail?21:26,message,15)}${detail?label(width/2,40,detail,12):''}</g>`;
}
const present = (x,y,color='#cc647c',scale=1) => place(x,y,scale,`<rect x="-18" y="-28" width="36" height="28" rx="2" fill="${color}" stroke="#4e3b4c" stroke-width="2"/><path d="M0-30V0m-18-18h36M0-28c-23-6-13-17 0 0 13-17 23-6 0 0" fill="none" stroke="#ffdb83" stroke-width="3"/>`);
const tree = (x,y,scale) => place(x,y,scale,`<path d="M-6-24h12V0H-6Z" fill="#74564c"/><path d="M0-111-29-65h12L-41-37h15L-53-14H53L26-37h15L17-65h12Z" fill="#306759" stroke="#21494a" stroke-width="3"/><path d="M-25-66q24 11 48 0m-56 27q35 13 67 0m-74 16q34 15 78 0" fill="none" stroke="#efd194" stroke-width="3"/><path d="M0-126l4 10 11 1-8 7 2 10-9-5-9 5 2-10-8-7 11-1Z" fill="#ffcf63"/>`);
const watchIcon = (x,y,scale=1) => place(x,y,scale,`<circle cy="-24" r="18" fill="#ebc263" stroke="#7d581c" stroke-width="3"/><circle cy="-24" r="12" fill="#fff9e3"/><path d="M0-24v-7m0 7 6 3" stroke="#3c2f25" stroke-width="2"/>`);
const envelope = (x,y,scale=1) => place(x,y,scale,`<rect x="-28" y="-35" width="56" height="35" rx="3" fill="#fff0cd" stroke="#92516f" stroke-width="3"/><path d="M-27-34 0-15 27-34M-26-1l18-17m34 17L8-18" fill="none" stroke="#92516f" stroke-width="2"/><circle cy="-15" r="4" fill="#b94c66"/>`);
const carriage = (x,y,scale=1) => place(x,y,scale,`<path d="M-46-48q26-10 52 0l4 36h-60Z" fill="#6e2233" stroke="#3c131d" stroke-width="2.5"/><path d="M-50-48h60" stroke="#c9a359" stroke-width="2.5"/><rect x="-34" y="-40" width="28" height="19" rx="3" fill="#fbe2ad" stroke="#3c131d" stroke-width="2"/><path d="M10-32h22v20H10Z" fill="#50222c" stroke="#2c1016" stroke-width="2"/><path d="M22-32v-14h10l6 10" fill="none" stroke="#3c131d" stroke-width="2.5"/><circle cx="-48" cy="-34" r="3" fill="#fff2c2"/><circle cx="-30" cy="-9" r="11" fill="#3a2824" stroke="#c9a359" stroke-width="2"/><circle cx="-30" cy="-9" r="3" fill="#e6c479"/><path d="M-30-20v22m-11-11h22" stroke="#5b3e36" stroke-width="1.5"/><circle cx="24" cy="-9" r="9" fill="#3a2824" stroke="#c9a359" stroke-width="2"/><circle cx="24" cy="-9" r="2.5" fill="#e6c479"/><path d="M24-18v18m-9-9h18" stroke="#5b3e36" stroke-width="1.5"/>`);
const lamp = (x,y) => place(x,y,1,`<rect x="-5" y="-56" width="10" height="56" fill="#3a2f2b"/><circle cy="-60" r="14" fill="#ffe49e55"/><circle cy="-60" r="7" fill="#fff4c4" stroke="#996d1e" stroke-width="2"/>`);

const snow = Array.from({length:46},(_,i)=>`<circle class="shop-snow" cx="${(i*47+21)%720}" cy="${(i*41+27)%223}" r="${2+i%4}" fill="#fffdf3" style="--delay:-${i*.17}s"/>`).join('');
const outfits = ['#a44667','#347478','#ad7037','#755588'];

const scenes = [
  [
    ['Twenty dollars, swiftly paid', move('shop-bounce',shopActor(182,235,0,'cheer',1.2))+board(430,115,210,'HAIR GOODS','$20 CASH')+shopActor(538,235,2,'point',1.1)],
    ['Gentle pause & scissors', shopActor(145,237,1,'point',1.15)+present(210,235,'#7c5238',1.1)+present(550,235,'#a22d40',1.1)+shopActor(621,237,4,'carry',1.12)],
    ['Back onto the snowy street', shopActor(165,236,3,'carry',1.18)+move('shop-reluctant',shopActor(485,236,0,'rest',1.1))]
  ],
  [
    ['Wrapped in plain parchment', tree(158,223,1.25)+watchIcon(360,222,1.15)+shopActor(530,239,1,'point',1.08)+move('shop-bounce',shopActor(594,238,0,'cheer',.9))],
    ['Gilded ribbon display', board(430,110,220,'PLATINUM FOB','$21.00')+watchIcon(485,228,1.1)+shopActor(390,236,3,'point',1.1)],
    ['Plain watch pocket', move('shop-reluctant',shopActor(284,239,0,'point',.95))+watchIcon(440,228,.95)+shopActor(500,235,4,'carry',1.15)]
  ],
  [
    ['Shadows in the parlor', snow+lamp(170,228)+move('shop-reluctant',shopActor(492,232,3,'carry',1.15))],
    ['Honest lamplight', lamp(240,228)+lamp(480,228)+move('shop-bounce',shopActor(360,236,0,'cheer',1.05))+board(530,130,140,'WARM LIGHT')],
    ['Curtained pier-glass', board(368,140,180,'SHUTTERED')+move('shop-reluctant',shopActor(219,238,0,'carry',1.05))]
  ],
  [
    ['Every candle lit at once', lamp(200,228)+lamp(360,228)+lamp(520,228)+move('shop-bounce',shopActor(430,235,1,'cheer',1.1))],
    ['One steady lamp & supper', lamp(360,228)+[['CHOPS','#9c4a58'],['LAMP','#c8a66c'],['TEA','#5c7a6b']].map(([what,color],i)=>{
      const x = 198+i*160;
      return shopActor(x,205,[1,3,4][i],'carry',.9)+`<rect x="${x-58}" y="190" width="116" height="42" rx="3" fill="${color}" stroke="#4e3022" stroke-width="3"/>`+label(x,217,what,16,'#fff8e6');
    }).join('')],
    ['Cold supper dusk', move('shop-reluctant',shopActor(398,232,2,'point',1.05))+snow]
  ],
  [
    ['Velvet rope window', board(258,121,210,'PRICE TAGS ONLY')+shopActor(365,223,3,'point',1.12)+move('shop-reluctant',shopActor(546,237,0,'rest',1))],
    ['Open to humble gifts', '<path d="M237 233V158q123-94 246 0v75" fill="none" stroke="#41785d" stroke-width="13"/>'+label(360,158,'WELCOME',22,'#fff3c8')+move('shop-waddle',shopActor(298,236,0,'carry',.94)+shopActor(354,236,2,'point',1.06)+shopActor(414,236,4,'carry',1.05))],
    ['Curtains drawn early', move('shop-tilt',board(420,126,200,'CLOSED EARLY'))+shopActor(260,231,1,'carry',1.12)]
  ],
  [
    ['Dillingham card polished', board(427,113,220,'J. DILLINGHAM','$8 FLAT')+lamp(492,226)+shopActor(394,233,3,'point',1.08)+move('shop-bounce',shopActor(607,234,1,'cheer',1.05))],
    ['Silent vestibule box', shopActor(261,236,0,'carry',1.1)+shopActor(452,236,3,'point',1.08)+move('shop-waddle',carriage(160,230,.8))],
    ['Drafty latched door', shopActor(240,235,3,'point',1.12)+move('shop-reluctant',shopActor(490,237,4,'carry',1.05))+label(360,154,'?',34,'#fff0c4')]
  ],
  [
    ['Loud brass bells', [206,355,505].map((x,i)=>`<g class="shop-motion shop-popup" style="--shop-delay:-${i*.66}s">${board(x-72,68+i%2*36,144,'DING DONG!','♪ ♫')}</g>`).join('')+move('shop-skid',shopActor(392,239,3,'cheer',1.2))],
    ['Gentle carol in tune', board(456,115,216,'JINGLE BELLS','1857 CAROL')+move('shop-waddle',carriage(179,228,1.05))+shopActor(591,238,1,'point',1.01)],
    ['Quiet snowbound avenue', snow+move('shop-reluctant',shopActor(252,235,0,'point',1.12))+label(430,159,'♪',44,'#fff0c4')]
  ],
  [
    ['Watch chain revealed', watchIcon(360,224,1.25)+move('shop-bounce',shopActor(240,233,0,'cheer',1))+shopActor(485,233,1,'point',1)],
    ['Short curls in lamplight', lamp(250,228)+move('shop-reluctant',shopActor(380,233,2,'carry',1.08))],
    ['Quiet confession', envelope(516,224,1.5)+board(250,115,220,'WITH LOVE')+move('shop-bounce',shopActor(420,233,4,'cheer',1.03))],
    ['Both gifts opened together', outfits.map((coat,i)=>{
      const x = 138+i*148;
      return shopActor(x,211,i,'point',.88)+`<rect x="${x-54}" y="194" width="108" height="38" rx="3" fill="${coat}" stroke="#f1d69e" stroke-width="3"/>`+label(x,218,['Devotion','Dignity','Warmth','Wisdom'][i],16,'#fff9e3')+move('shop-bounce',envelope(x+24,190,.55));
    }).join('')]
  ]
];

export function shopOutcome(turn,choice){
  const scene = scenes[turn]?.[choice];
  if(!scene) return {caption:'',art:''};
  const [caption,art] = scene;
  return {caption,art:`<g class="shop-choice-scene">${art}</g>`};
}
