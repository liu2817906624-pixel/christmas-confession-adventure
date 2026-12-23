import {shopOutcome} from './shop-outcomes.mjs?v=65';
import {shopActor,shopPortrait} from './shop-cast.mjs?v=65';

export function createShopDisplay(){ return{colorful:false,park:false,mall:false,snow:false,tools:false,open:true,help:false,promo:false}; }
export function shopDecision(display,turn,choice){
  display.turn=turn; display.choice=choice;
  if(turn===0) display.colorful = choice===0;
  if(turn===1){ display.park = choice===0; display.mall = choice===1; }
  if(turn===2) display.snow = choice===0;
  if(turn===3) display.tools = choice===0;
  if(turn===4) display.open = choice!==0;
  if(turn===5) display.help = choice===0;
  if(turn===6) display.promo = choice===0;
  return display;
}
export function audienceFace(index,value){
  const smile = value>65 ? 'M24 38q8 10 16 0' : value<35 ? 'M24 43q8-10 16 0' : 'M25 40h14';
  const hair = ['#6b3922','#3b2d26','#5b3c41','#c6cac0'][index];
  const shirt = ['#9c3c4c','#4a5a68','#7c5238','#526b5c'][index];
  return '<svg viewBox="0 0 64 72" aria-hidden="true"><path d="M6 70q2-22 26-22t26 22" fill="'+shirt+'"/><path d="M12 37V23Q14 4 32 6t20 20v15" fill="'+hair+'"/><ellipse cx="32" cy="30" rx="18" ry="21" fill="#efc9a4"/><path d="M14 25q3-18 21-17l15 17q-13-2-19-12-2 10-17 12" fill="'+hair+'"/><path d="M24 29h2m12 0h2" stroke="#4a3639" stroke-width="3" stroke-linecap="round"/><path d="'+smile+'" fill="none" stroke="#8e5660" stroke-width="2"/>'+(index===3?'<path d="M14 28h16v9H14Zm20 0h16v9H34ZM30 31h4" fill="none" stroke="#c89f4e" stroke-width="2"/>':'')+'</svg>';
}
export function commentFace(turn){ return shopPortrait([2,0,4,1,3,1,2,4][turn],'happy'); }
function townBackdrop(){
  const buildings = [[-14,89,52],[42,107,46],[108,81,57],[543,91,62],[613,70,54],[680,103,51]].map(([x,y,w],i)=>
    `<g transform="translate(${x} ${y})"><path d="M0 85V0l${w/2}-12L${w} 0v85" fill="${['#4a5360','#5e4a47','#3f5452'][i%3]}"/>${[0,1,2,3,4,5].map(n=>`<rect x="${7+n%3*13}" y="${10+Math.floor(n/3)*21}" width="7" height="12" fill="#ffe5a4"/>`).join('')}</g>`
  ).join('');
  const arch = '<path d="M0 12q115 54 222-1m276 0q110 54 222 1" fill="none" stroke="#3f5556" stroke-width="2"/>'+
    Array.from({length:24},(_,n)=>{
      const i=n%12, x=i*20+(n>=12?500:0);
      return `<circle class="street-bulb" cx="${x}" cy="${13+26*Math.sin(i*Math.PI/11)}" r="3.2" fill="${['#ffd37a','#e5988a','#b7dfc8'][n%3]}" style="animation-delay:-${n*.3}s"/>`;
    }).join('');
  return buildings + arch;
}
const backdrop = townBackdrop();
function townTree(x,y,scale){
  return `<g transform="translate(${x} ${y}) scale(${scale})"><path d="M0-44-22-9h12L-29 9h58L10-9h12Z" fill="#32594a"/><rect x="-3" y="9" width="6" height="12" fill="#6b4f3a"/><g fill="#f7cf80"><circle cy="-30" r="2"/><circle cx="-9" cy="-10" r="2"/><circle cx="10" cy="2" r="2"/></g></g>`;
}
const openingCast = [[149,234,0,'cheer',.96],[219,228,1,'point',1],[354,235,2,'cheer',1.16],[502,231,3,'point',1],[576,235,4,'rest',.99]].map(args=>shopActor(...args)).join('');
export function shopWindow(display){
  const outcome = shopOutcome(display.turn,display.choice);
  const colors = display.colorful ? ['#c9556d','#eab54d','#6aa8a0','#7d8ec9'] : ['#9c4a58','#c8a66c','#769484','#6f828f'];
  const gifts = colors.map((color,i)=>`<g transform="translate(${250+i*57} 139)"><rect width="38" height="32" fill="${color}" stroke="#fff0d0"/><path d="M19 0v32M0 11h38" stroke="#f2d799" stroke-width="4"/></g>`).join('');
  const weather = display.snow && display.turn!==2 ? Array.from({length:26},(_,i)=>`<circle class="shop-snow" cx="${i*71%720}" cy="${i*43%230}" r="${1+i%3}" fill="#fffef0" style="--delay:${-i*.1}s"/>`).join('') : '';
  return `<div class="retro-shop-window">
  <div class="shop-browser-title" data-no-color><i></i> Broadway · Christmas Eve, 1905 <span aria-hidden="true">_ □ ×</span></div>
  <svg class="shop-city" viewBox="0 0 720 250" role="img" aria-label="${outcome.caption||'Broadway Watch Shop'}">
   <defs><linearGradient id="shop-sky" x2="0" y2="1"><stop stop-color="#3c5064"/><stop offset="1" stop-color="#a8b5be"/></linearGradient></defs>
   <rect width="720" height="250" fill="url(#shop-sky)"/>${backdrop}
   <path d="M0 172q180-34 360 0t360-4v82H0Z" fill="#dce5e8"/>
   <path d="M18 227q180-22 346-2t338-5" stroke="#b9c6cc" stroke-width="22" fill="none"/>
   <g fill="#c9b49f" stroke="#6b5c54" stroke-width="2"><path d="M225 190V64h270v126Z"/><path d="m210 66 150-49 150 49Z" fill="#6b3d46"/></g>
   <rect x="244" y="81" width="232" height="31" fill="#2c453c"/>
   <text x="360" y="102" fill="#fff1c9" font-size="15" text-anchor="middle" font-family="Georgia">BROADWAY WATCH &amp; HAIR</text>
   <rect x="327" y="126" width="66" height="64" fill="#5e3a32"/><circle cx="381" cy="159" r="3" fill="#efce91"/>
   ${gifts}<path d="M235 116h250" stroke="#e6c47b" stroke-width="3" stroke-dasharray="5 8"/>
   ${townTree(62,174,.9)}${townTree(655,176,.95)}
   ${display.turn!==1&&display.park?townTree(144,171,1.4):''}
   ${display.turn!==1&&display.mall?townTree(566,169,1.35):''}
   ${display.tools?'<text x="261" y="130" font-size="22">♨</text>':''}
   ${display.help?'<text x="430" y="181" font-size="10" fill="#423f4c">Kind word</text>':''}
   ${display.turn!==4&&!display.open?'<path d="M305 174h110" stroke="#ba6b76" stroke-width="6" stroke-dasharray="12 5"/>':''}
   ${weather}${outcome.art||openingCast}
  </svg>
  <div class="shop-live-sign" data-no-color>${outcome.caption||'✧ QUIET GIFTS ON SNOWY BROADWAY ✧'}</div>
 </div>`;
}
