import {shopActor} from './shop-cast.mjs?v=62';

const place = (x, y, scale, art) => `<g transform="translate(${x} ${y}) scale(${scale})">${art}</g>`;
const move = (effect, art) => `<g class="shop-motion ${effect}">${art}</g>`;
const label = (x, y, content, size = 20, color = '#412a3b') =>
  `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="700" text-anchor="middle">${content}</text>`;

function board(x,y,width,message,detail='') {
  return `<g transform="translate(${x} ${y})">
    <path d="M${width*.2} 39v26m${width*.6}-26v26" stroke="#704d4b" stroke-width="6"/>
    <rect width="${width}" height="${detail?48:38}" rx="4" fill="#fff1c9" stroke="#a64c61" stroke-width="4"/>
    ${label(width/2,detail?21:26,message)}${detail?label(width/2,40,detail,14):''}
  </g>`;
}
const present = (x,y,color='#cc647c',scale=1) => place(x,y,scale,`
  <rect x="-18" y="-28" width="36" height="28" rx="2" fill="${color}" stroke="#4e3b4c" stroke-width="2"/>
  <path d="M0-30V0m-18-18h36M0-28c-23-6-13-17 0 0 13-17 23-6 0 0" fill="none" stroke="#ffdb83" stroke-width="3"/>`);
const tree = (x,y,scale) => place(x,y,scale,`
  <path d="M-6-24h12V0H-6Z" fill="#74564c"/>
  <path d="M0-111-29-65h12L-41-37h15L-53-14H53L26-37h15L17-65h12Z" fill="#306759" stroke="#21494a" stroke-width="3"/>
  <path d="M-25-66q24 11 48 0m-56 27q35 13 67 0m-74 16q34 15 78 0" fill="none" stroke="#efd194" stroke-width="3"/>
  <g class="street-bulb" fill="#ffb2af"><circle cx="-15" cy="-60" r="5"/><circle cx="20" cy="-37" r="5"/><circle cx="-25" cy="-20" r="5"/></g>
  <path d="M0-126l4 10 11 1-8 7 2 10-9-5-9 5 2-10-8-7 11-1Z" fill="#ffcf63"/>
`);
const snowman = (x,y,scale=1) => place(x,y,scale,`
  <path d="M-13-28l-17-15m43 15 17-15" stroke="#896756" stroke-width="4"/><g fill="#fffaf0" stroke="#7899ad" stroke-width="2"><circle cy="-17" r="17"/><circle cy="-42" r="12"/></g>
  <path d="M-13-34h26v6H3l7 9-7 3-7-12h-9Z" fill="#bf405d"/><path d="M-3-42h17l-14 5Z" fill="#ea985c"/>
  <path d="M-5-47h1m8 0h1m-6 21h2m-2 8h2" stroke="#334356" stroke-width="3" stroke-linecap="round"/>
`);
const toolbox = (x,y) => place(x,y,1,`
  <path d="M-15-33v-8h30v8M-23-31l-15-24m14 3-17 10M8-31l17-29m-1 0 9-4-5 13Z" fill="none" stroke="#dbe6e7" stroke-width="5" stroke-linejoin="round"/>
  <rect x="-38" y="-34" width="76" height="34" rx="4" fill="#ba4b59" stroke="#593846" stroke-width="3"/>
  <path d="M-38-22h76" stroke="#fa9c89" stroke-width="4"/><path d="M-21-25v9m42-9v9" stroke="#ffce78" stroke-width="7"/>
`);
const envelope = (x,y,scale=1) => place(x,y,scale,`
  <rect x="-28" y="-35" width="56" height="35" rx="3" fill="#fff0cd" stroke="#92516f" stroke-width="3"/>
  <path d="M-27-34 0-15 27-34M-26-1l18-17m34 17L8-18" fill="none" stroke="#92516f" stroke-width="2"/>
  <circle cy="-15" r="4" fill="#b94c66"/>
`);
const truck = (x,y,scale=1) => place(x,y,scale,`
  <path d="M-63-49h79v12h22L56-20V-5H-63Z" fill="#d48085" stroke="#553444" stroke-width="3"/>
  <rect x="-57" y="-44" width="66" height="27" rx="2" fill="#fbdeac"/>
  <path d="M23-31h13l12 12H23Z" fill="#c4e0e7"/><path d="M-25-43v24m-18-12h36" stroke="#a84860" stroke-width="4"/>
  <circle cx="-39" cy="-5" r="10" fill="#423c50"/><circle cx="34" cy="-5" r="10" fill="#423c50"/>
  <circle cx="-39" cy="-5" r="4" fill="#ffe4b1"/><circle cx="34" cy="-5" r="4" fill="#ffe4b1"/>
`);

const telephone = (x,y) => place(x,y,1,`
  <rect x="-32" y="-37" width="64" height="37" rx="5" fill="#74a1a0" stroke="#365356" stroke-width="3"/>
  <path d="M-30-34q-7-22 16-20h28q23-2 16 20l-14-1-5-8h-22l-5 8Z" fill="#ebba80" stroke="#7c514e" stroke-width="2"/>
  <circle cy="-19" r="10" fill="#ffe5ad"/><circle cy="-19" r="3" fill="#877179"/>
`);

const snow = Array.from({length:50},(_,i)=>`<circle class="shop-snow" cx="${(i*47+21)%720}" cy="${(i*41+27)%223}" r="${2+i%4}" fill="#fffdf3" style="--delay:-${i*.17}s"/>`).join('');
const rainbow = Array.from({length:45},(_,i)=>`<circle class="street-bulb" cx="${16+i*16}" cy="${29+Math.sin(i*.29)*18}" r="${5+i%4}" fill="${['#ff8e9d','#ffcb60','#a5f5ca','#c7b4ff'][i%4]}" style="animation-delay:-${i*.29}s"/>`).join('');
const footprints = '<path d="M22 225h676" stroke="#ebd9a6" stroke-width="2" stroke-dasharray="4 7"/>';
const sky = '<path d="M0 207q180-40 360-2t360-3v55H0Z" fill="#f6f4e6"/>';
const outfits = ['#a44667','#347478','#ad7037','#755588'];

const scenes = [
  [
    ['满街霓虹', rainbow+move('shop-bounce',shopActor(182,235,0,'cheer',1.25))+shopActor(538,235,2,'point',1.15)+
      '<path d="M555 194h39l-7 12h-28Z" fill="#302936" stroke="#ffcea2" stroke-width="2"/>'],
    ['彩边橱窗', '<rect x="230" y="120" width="260" height="56" rx="4" fill="none" stroke="#e786aa" stroke-width="7"/><rect x="239" y="128" width="242" height="40" rx="2" fill="none" stroke="#ebc77d" stroke-width="3"/>'+
      shopActor(145,237,1,'point',1.18)+present(191,235,'#5e9d8e',1.25)+present(563,235,'#c46885',1.25)+shopActor(621,237,4,'carry',1.15)],
    ['装饰全撤', '<rect x="225" y="65" width="270" height="123" fill="#fffdf4" stroke="#bdc9c6" stroke-width="4"/><path d="M328 187v-51h64v51" fill="#e1e2dc" stroke="#bac4c5" stroke-width="3"/>'+
      shopActor(153,236,3,'carry',1.2)+move('shop-waddle',place(210,233,1,`<path d="M-50-31H43L31-6h-68Z" fill="#ac7a61" stroke="#584352" stroke-width="3"/><circle cx="18" r="8" fill="#444052"/><circle cx="-26" r="8" fill="#444052"/>${tree(-3,-8,.59)}`))]
  ],
  [
    ['公园巨树',tree(158,223,1.4)+'<path d="M207 226h115l32-20" fill="none" stroke="#f7e6bc" stroke-width="16"/>'+footprints+
      shopActor(530,239,1,'point',1.1)+move('shop-bounce',shopActor(594,238,0,'cheer',.9))],
    ['商场巨树','<path d="M408 224V91h271v133Z" fill="#587e93" stroke="#ddede4" stroke-width="5"/><path d="M425 108h237v99H425Zm75 0v99m84-99v99" fill="none" stroke="#bee0e4" stroke-width="4"/>'+
      label(539,81,'商场',26,'#fff0c7')+tree(545,225,1.05)+shopActor(441,236,3,'point',1.13)+move('shop-bounce',shopActor(646,237,0,'cheer',.92))],
    ['今年没有树','<ellipse cx="351" cy="221" rx="85" ry="18" fill="#ac8164" stroke="#debb94" stroke-width="5"/><ellipse cx="351" cy="218" rx="52" ry="10" fill="#6b5555"/>'+
      move('shop-reluctant',shopActor(284,239,0,'point',.95))+shopActor(476,235,4,'carry',1.2)+place(429,225,.74,'<path d="M0-47v47" stroke="#9a6648" stroke-width="5"/><path d="M-12-46h24" stroke="#e6dbaa" stroke-width="7"/>')]
  ],
  [
    ['全城降雪',sky+snow+move('shop-skid',shopActor(492,230,3,'cheer',1.28))+move('shop-bounce',shopActor(199,235,3,'cheer',1))+
      '<path d="M435 235q43 18 99-1" fill="none" stroke="#8cb1c1" stroke-width="4" stroke-dasharray="9 6"/>'],
    ['开放玩雪区','<ellipse cx="511" cy="222" rx="153" ry="26" fill="#eef8ee" stroke="#94b7c5" stroke-width="4"/>'+snowman(520,223,1.8)+
      move('shop-bounce',shopActor(415,237,0,'cheer',.98))+board(584,136,103,'玩雪','14:00–16:00')],
    ['停办雪景',board(368,146,155,'雪场停办')+move('shop-reluctant',shopActor(219,238,0,'carry',1.05))+
      '<ellipse cx="265" cy="231" rx="55" ry="10" fill="#a5cdd1"/><path d="M232 223l12-17m36 17 9-12" stroke="#72534a" stroke-width="4"/><path d="m256 219 26 5-23 4Z" fill="#d5814c"/>']
  ],
  [
    ['实用礼物专区',board(486,119,190,'工具试用')+toolbox(537,232)+toolbox(627,226)+move('shop-bounce',shopActor(433,235,1,'cheer',1.15))+
      move('shop-tilt',place(459,173,1,'<path d="m-4 19 8-31m-13 1 25 7" stroke="#ffcf83" stroke-width="7" stroke-linecap="round"/>'))],
    ['三个兑换柜台',[['工具','#85acaa'],['手作','#cf91a0'],['日用','#d3ac75']].map(([what,color],i)=>{
      const x=198+i*160;
      return shopActor(x,205,[1,3,4][i],'carry',.91)+`<rect x="${x-62}" y="190" width="124" height="42" rx="3" fill="${color}" stroke="#593f50" stroke-width="3"/>`+
        label(x,218,what,22)+move('shop-bounce',envelope(x+37,191,.63));
    }).join('')],
    ['同款玩偶堆成山',[[477,233],[529,233],[581,233],[633,233],[506,205],[557,205],[609,205],[559,174]].map(([x,y],i)=>
      place(x,y,.8,`<g fill="${i%2?'#ee97ad':'#e581a5'}" stroke="#8d456b" stroke-width="2"><circle cx="-12" cy="-47" r="8"/><circle cx="12" cy="-47" r="8"/><ellipse cy="-15" rx="19" ry="15"/><circle cy="-36" r="17"/></g><path d="M-6-39h2m8 0h2m-8 8h4" stroke="#52344b" stroke-width="3"/>`)).join('')+move('shop-reluctant',shopActor(398,232,2,'point',1.03))]
  ],
  [
    ['仅限会员',board(258,121,204,'会员入口')+
      '<path d="M218 191v44m284-44v44" stroke="#987552" stroke-width="8"/><path d="M218 197q142 45 284 0" fill="none" stroke="#b23956" stroke-width="8"/>'+
      shopActor(365,223,3,'point',1.15)+move('shop-reluctant',shopActor(546,237,0,'cheer',1.01))],
    ['欢迎所有人','<path d="M237 233V158q123-94 246 0v75" fill="none" stroke="#41785d" stroke-width="13"/>'+
      label(360,158,'欢迎',27,'#fff3c8')+move('shop-waddle',shopActor(298,236,0,'carry',.94)+shopActor(354,236,2,'point',1.09)+shopActor(414,236,4,'carry',1.07))],
    ['推荐栏撤下',move('shop-tilt',place(527,212,1,`<rect x="-70" y="-53" width="143" height="60" fill="#e7ddca" stroke="#775360" stroke-width="5"/>${label(0,-29,'个性推荐',18)}<path d="M-62-48 66 1" stroke="#aa5668" stroke-width="7"/>`))+
      shopActor(434,231,1,'carry',1.16)+shopActor(625,233,4,'carry',1.08)]
  ],
  [
    ['大字结账与人工帮助',board(427,113,232,'人工服务','结账 →')+telephone(492,218)+shopActor(394,233,3,'point',1.09)+move('shop-bounce',shopActor(607,234,1,'cheer',1.05))],
    ['礼送了，字还是很小', shopActor(261,236,0,'carry',1.14)+shopActor(452,236,3,'point',1.12)+move('shop-bounce',present(318,226,'#ce779a',1.35))+
      '<rect x="480" y="154" width="78" height="53" rx="3" fill="#384e59" stroke="#f1d490" stroke-width="3"/><path d="M493 167h23m-23 6h8m-8 6h16m-16 6h10" stroke="#faffec" stroke-width="2"/><circle cx="528" cy="174" r="15" fill="#b7dce3" fill-opacity=".5" stroke="#e3b976" stroke-width="4"/><path d="m537 187 19 16" stroke="#b67362" stroke-width="5"/>'],
    ['请问年轻人',shopActor(240,235,3,'point',1.17)+move('shop-waddle',shopActor(477,237,4,'carry',1.09)+shopActor(550,237,3,'point',1.12))+
      '<path d="M530 152h67v7h-67m21 8h61v5h-61" fill="#fff5d4"/>'+label(288,154,'？',36,'#8a3655')]
  ],
  [
    ['限时弹窗淹没街道',[206,351,505].map((x,i)=>`<g class="shop-motion shop-popup" style="--shop-delay:-${i*.66}s">${board(x-75,65+i%2*40,150,'限时抢购','00:05')}${label(x+62,82+i%2*40,'×',18)}</g>`).join('')+
      move('shop-skid',shopActor(392,239,3,'cheer',1.25))],
    ['一次写清价格与送达时间',board(456,115,228,'配送告示','S$12 · 12月24日送达')+move('shop-waddle',truck(179,228,1.18))+shopActor(591,238,1,'point',1.01)],
    ['包裹去哪儿了',move('shop-waddle',truck(469,228,1.05))+shopActor(252,235,0,'point',1.18)+
      '<path d="M297 218q46-71 105-22" fill="none" stroke="#853e61" stroke-width="4" stroke-dasharray="7 7"/>'+
      move('shop-bounce',label(399,159,'？',57,'#ac4767'))]
  ],
  [
    ['儿童试玩区','<path d="M152 235h415" stroke="#dfb078" stroke-width="11"/>'+
      '<g class="shop-motion shop-tilt"><path d="m291 207 161-31" stroke="#ad5672" stroke-width="9"/><circle cx="293" cy="192" r="13" fill="#f5a567"/><circle cx="449" cy="161" r="13" fill="#77bfae"/></g><path d="m371 189-19 42h38Z" fill="#687899"/>'+
      move('shop-bounce',shopActor(240,233,0,'cheer',.99))+move('shop-bounce',shopActor(496,233,1,'cheer',.99))],
    ['快捷取货点',board(226,123,176,'快捷取货')+toolbox(315,225)+move('shop-waddle',truck(496,233,1.21))+shopActor(661,237,2,'carry',1.06)],
    ['长者配送与大字祝福',move('shop-waddle',truck(191,233,1.23))+envelope(516,224,1.75)+board(478,111,178,'圣诞快乐')+move('shop-bounce',shopActor(628,233,4,'cheer',1.03))],
    ['四组心愿都被听见',outfits.map((coat,i)=>{
      const x=138+i*148;
      return shopActor(x,211,i,'point',.88)+`<rect x="${x-52}" y="194" width="104" height="38" rx="3" fill="${coat}" stroke="#f1d69e" stroke-width="3"/>`+
        label(x,219,['小孩','男人','女人','老年人'][i],19,'#fff9e3')+move('shop-bounce',envelope(x+22,190,.61));
    }).join('')]
  ]
];

export function shopOutcome(turn,choice) {
  const scene=scenes[turn]?.[choice];
  if(!scene) return {caption:'',art:''};
  const [caption,art]=scene;
  return {caption,art:`<g class="shop-choice-scene">${art}</g>`};
}
