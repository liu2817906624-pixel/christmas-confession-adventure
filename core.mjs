export const CONTENT = {
  photos: Array(9).fill(null),
  mapImage: null,
  originalBingo: 'assets/bingo-card.svg',
  // Add supplied, licensed audio files here to replace the built-in Web Audio guide tones.
  phraseAudio: [null,null,null,null],
  sender: '',
  letter: ['圣诞快乐！','本来只是想把一句祝福送给你，没想到绕了这么远的路。','不过，能和你一起收拾行李、追赶圣诞老人、弹完一首歌，再把这场小小的混乱变好，好像也很值得。','那张相识时的 BINGO，让我有了认识你的机会。','愿你的新一年，有想去的地方，有喜欢的旋律，有被认真回应的心愿。也愿未来的故事里，我们还可以一起闯关。','希望以后还有机会一起玩 BINGO，说不定哪天就把这张卡全连起来了。','这一次，名字写对了，祝福也终于送到你手里。♡']
};
export const CHAPTERS=[['home','圣诞来信','✉'],['memories','相识的碎片','▧'],['maze','BINGO 迷宫','✣'],['packing','旅行的行李','▣'],['sea','追赶圣诞老人','⚓'],['piano','心愿的旋律','♫'],['marketing','圣诞礼品店','♧'],['ending','给你的祝福','♡']];
const item=(id,name,color,cells,pos,ports={})=>({id,name,color,cells,pos,ports});
export const PIECES=[
 item('brush','牙刷','#92ad9c',[[0,0],[1,0],[2,0]],[0,0],{head:[2,0,1,0]}),
 item('paste','牙膏','#c0807e',[[0,0],[1,0]],[3,0],{tail:[1,0,1,0]}),
 item('cup','杯子','#cba769',[[0,0],[1,0],[0,1],[1,1],[2,1]],[5,0],{mouth:[0,0,-1,0]}),
 item('wire1','电线 A','#8797a8',[[0,0],[1,0],[1,1],[1,2],[2,2]],[1,2]),
 item('wire2','电线 B','#9c8bad',[[0,0],[0,1],[1,1],[2,1],[2,2]],[4,1]),
 item('plug1','插头 A','#a89987',[[0,0]],[0,2],{tail:[0,0,1,0]}),
 item('plug2','插头 B','#aa907e',[[0,0]],[3,1],{tail:[0,0,1,0]}),
 item('phone','手机','#768d82',[[0,0],[0,1]],[4,4],{charge:[0,0,-1,0]}),
 item('laptop','电脑','#8493a1',[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]],[7,3],{charge:[0,0,-1,0]}),
 item('hat','帽子','#c19c79',[[0,1],[1,0],[1,1]],[0,4]),
 item('coat','大衣','#b86e77',[[0,0],[1,0],[2,0],[3,0],[1,1],[2,1],[1,2],[2,2]],[0,6]),
 item('pants','裤子','#b75866',[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]],[4,6]),
 item('boot1','L 靴子','#957860',[[0,0],[0,1],[1,1]],[6,7]),
 item('boot2','J 靴子','#9f8269',[[1,0],[1,1],[0,1]],[6,5]),
 item('crystal','水晶 Crystal','#a1c6c8',[[0,0]],[0,1])
];
export const key=(x,y)=>`${x},${y}`;
export const SOLUTION=Object.fromEntries(PIECES.map(p=>[p.id,{x:p.pos[0],y:p.pos[1],r:0}]));
export const CASE_CELLS=new Set(PIECES.flatMap(p=>p.cells.map(([x,y])=>key(x+p.pos[0],y+p.pos[1]))));
export function transformed(piece,r=0){
 const turn=(x,y)=>{for(let n=0;n<r%4;n++)[x,y]=[-y,x];return[x,y]};
 const cells=piece.cells.map(([x,y])=>turn(x,y));const minX=Math.min(...cells.map(c=>c[0])),minY=Math.min(...cells.map(c=>c[1]));
 const ports=Object.fromEntries(Object.entries(piece.ports).map(([k,[x,y,dx,dy]])=>{const p=turn(x,y),v=turn(dx,dy);return[k,[p[0]-minX,p[1]-minY,...v]]}));
 return{cells:cells.map(([x,y])=>[x-minX,y-minY]),ports};
}
export function placedCells(id,placement){if(!placement)return[];const p=PIECES.find(p=>p.id===id);return transformed(p,placement.r).cells.map(([x,y])=>[x+placement.x,y+placement.y])}
export function canPlace(id,placement,all){const occupied=new Set(Object.entries(all).filter(([k])=>k!==id).flatMap(([k,v])=>placedCells(k,v).map(([x,y])=>key(x,y))));return placedCells(id,placement).every(([x,y])=>CASE_CELLS.has(key(x,y))&&!occupied.has(key(x,y)))}
function port(id,name,all){if(!all[id])return null;const a=all[id],p=transformed(PIECES.find(p=>p.id===id),a.r).ports[name];return[p[0]+a.x,p[1]+a.y,p[2],p[3]]}
const same=(a,b)=>a&&b&&a[0]===b[0]&&a[1]===b[1];
const adjacent=(a,b)=>a&&b&&Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])===1;
function touches(a,b,all){return placedCells(a,all[a]).some(c=>placedCells(b,all[b]).some(d=>adjacent(c,d)))}
function endpoints(id,all){const cells=placedCells(id,all[id]);return cells.filter(c=>cells.filter(d=>adjacent(c,d)).length===1)}
export function packingChecks(all){
 const head=port('brush','head',all),tail=port('paste','tail',all),mouth=port('cup','mouth',all);
 const wash=!!head&&!!tail&&!!mouth&&placedCells('paste',all.paste).some(p=>same(p,[head[0]+head[2],head[1]+head[3]]))&&same([tail[0]+tail[2],tail[1]+tail[3]],mouth)&&same([mouth[0]+mouth[2],mouth[1]+mouth[3]],tail);
 const circuit=(device)=>{const d=port(device,'charge',all);if(!d)return[];return['wire1','wire2'].flatMap(w=>{const ends=endpoints(w,all);if(ends.length!==2)return[];return['plug1','plug2'].flatMap(p=>{const pp=port(p,'tail',all);if(!pp)return[];return ends.some((a,i)=>same([pp[0]+pp[2],pp[1]+pp[3]],a)&&same([d[0]+d[2],d[1]+d[3]],ends[1-i]))?[{wire:w,plug:p}]:[]})})};
 const a=circuit('phone'),b=circuit('laptop');const both=a.some(x=>b.some(y=>x.wire!==y.wire&&x.plug!==y.plug));
 const clothing=touches('hat','coat',all)&&touches('coat','pants',all)&&touches('pants','boot1',all)&&touches('pants','boot2',all);
 return[{label:'牙刷头 → 牙膏 → 杯口',ok:wash},{label:'手机与电脑各连好一条供电线',ok:both},{label:'帽子 → 大衣 → 裤子 → 两只靴子',ok:clothing},{label:`行李全部放好（${Object.keys(all).length}/15）`,ok:Object.keys(all).length===15}];
}
export const PHRASES=[
 {en:'I just want you for my own',zh:'我只想要你独属于我',notes:[67,69,66,67,64,66,64,63]},
 {en:'More than you could ever know',zh:'远超乎你的想象',notes:[71,69,67,66,64,66,64,63]},
 {en:'Make my wish come true',zh:'令我的愿望实现',notes:[62,64,67,74,72]},
 {en:'All I want for Christmas is you',zh:'我的圣诞只要你陪',notes:[71,69,67,64,63,69,71,69,67]}
];
// These are original, simplified guide tones; replace with supplied recordings for song playback.
export const MARKETING=[
 {user:'圣诞小店 · 装修区',icon:'✦',text:'「圣诞节就应该花花绿绿、越热闹越好！」',choices:[['让整个网页都闪起来',[-13,17,-20,16],'男人和老人喜欢这次热闹的装饰；小孩和女人被满屏动画分散了注意。'],['用彩色边框，保留清楚的商品区',[4,-3,4,-3],'装饰有节日气氛，商品也容易找到。'],['改成全白页面，撤掉圣诞装饰',[-10,-7,5,-8],'页面变清爽了，也少了一些圣诞期待。']]},
 {user:'放学路上的小朋友',icon:'☃',text:'「公园里能不能有一棵超大的圣诞树？」',choices:[['在公园种一棵，留出无障碍通道',[14,-4,-3,12],'小孩和老人都在公园收到了圣诞气氛。'],['把圣诞树放在商场',[12,1,13,-7],'商场里的小孩和女人更开心了。'],['今年不安排公共圣诞树',[-12,4,3,-10],'没有布置圣诞树，也错过了公共空间里的期待。']]},
 {user:'想看雪的同学',icon:'❄',text:'「可以让整座城市都下雪吗？每天都下！」',choices:[['全城连续降雪',[17,-4,4,-20],'小孩欢呼；老人担心路滑，不敢出门。'],['做一个定时开放的玩雪区',[4,-2,2,0],'想玩雪的人有了去处，其他道路保持安全。'],['关闭所有雪景活动',[-15,5,-5,9],'老人更安心了，小孩很失落。']]},
 {user:'购物车里的大朋友',icon:'▣',text:'「我想要实用一点的礼物，可以给我一套工具吗？」',choices:[['送出工具，并开放实用礼物专区',[-4,16,-10,2],'男人找到实用礼物，其他人觉得自己的需求被忽略了一点。'],['提供工具、手作和日用品兑换券',[-3,4,2,-2],'送对礼物，也给其他人保留选择。'],['送同款粉色装饰玩偶',[8,-15,8,-6],'有人喜欢玩偶，但提出需求的人没被听见。']]},
 {user:'一条被顶到首页的评论',icon:'♡',text:'「只给我们这一群人送礼就够了，其他人不要来！」',choices:[['照着热评做，开设专属入口',[-16,-13,22,-12],'女人短暂兴奋，其他访客被排除在外。'],['保留个人推荐，欢迎所有人',[2,2,-3,2],'推荐可以个性化，善意不需要排他。'],['取消所有个人推荐',[0,-5,-16,6],'少了偏袒，也让一些合理需求失去了回应。']]},
 {user:'第一次在网上下单的奶奶',icon:'✉',text:'「字太小啦，付款也找不到。可以帮帮我吗？」',choices:[['增大字号，简化结账，提供人工帮助',[1,-2,1,4],'大家都更容易完成购物了。'],['送她一份礼物，但页面保持原样',[0,-3,-10,5],'礼物送到了，下一次购物还是很困难。'],['让她去问年轻人',[-4,3,-4,-18],'被拒绝的人关掉了网页。']]},
 {user:'圣诞老人 · 直播间',icon:'♧',text:'「礼物越多越好吗？那就一直弹窗，催大家下单！」',choices:[['每五秒弹一次限时抢购',[10,6,-20,-15],'有人被促销吸引，也有人厌烦地关闭网页。'],['只提醒一次，清楚说明价格与送达时间',[-2,1,-2,1],'信息清楚，大家可以按自己的节奏决定。'],['不提供任何配送说明',[-6,-7,-5,-6],'访客不知道礼物能否赶上圣诞节。']]},
 {user:'圣诞愿望收件箱',icon:'☆',text:'「最后一批礼物要到了。你会怎样回应大家的心愿？」',choices:[['增加儿童试玩区',[12,-6,-5,-7],'给小孩更多惊喜，也占用了一部分公共空间。'],['增加实用礼物与快捷取货',[-7,12,4,-5],'大朋友更方便，孩子和老人少了一点照顾。'],['增加长者配送与大字祝福卡',[-6,-5,-4,13],'老人的需求得到了特别回应。'],['保留礼物选择，四组各开一个反馈窗口',[2,2,2,2],'每个人都被认真听见，圣诞节也慢慢回到平衡。']]}
];
export const GROUPS=['小孩','男人','女人','老年人'];
const FAILURE_STORIES=[
 ['被遗忘的童年','玩具区撤掉了试玩桌，货架上摆满「儿童成长效率套装」。驯鹿给一个孩子递来计算器，他按了半天，找不到能让木马再转一圈的键。'],
 ['永远不打烊的游乐场','旋转木马全天营业。孩子刚说「我想回家」，出口的屏幕就弹出「续玩可领双倍积分」。圣诞老人把这叫作留存率。'],
 ['关掉的购物车','平台把退货入口藏了七层，结账却只要一秒。购物车里的轮子还在转，顾客已经推着真的购物车去了街角小店。'],
 ['只有实用礼物的圣诞节','驯鹿拆开袜子，得到一份牙刷三年续订计划。礼品部开香槟庆祝零浪费，当晚只有包装纸进了回收站。'],
 ['没有被听见的愿望','当时许下的承诺又转头当没说过，情绪就这么被忽视。包容难道只能换来不断退让？'],
 ['被热评绑架的小店','一条「圣诞树就该是粉色」的热评拿了三万赞，仓库连夜把树全喷粉。第二天的热评说绿树才有节日感。仓库还没下班。'],
 ['留在门外的长辈','今年只认扫码取礼。爷爷拿着亲手抄下的取件号，按了三遍门铃。门内的屏幕播报「服务无障碍率 100%」。'],
 ['不敢改变的圣诞镇','委员会规定每年用同一棵树、同一批彩灯、同一张合照。排照片时有人问起没来的邻居，委员说给他留的位置和去年一样，P上去就好了。']
];
export const BAD_ENDINGS=FAILURE_STORIES.map(([title,copy],id)=>({
 id,title,copy,group:Math.floor(id/2),direction:id%2?'high':'low'
}));
export function evaluateEnding(values){for(let i=0;i<4;i++){if(values[i]<=15)return BAD_ENDINGS[i*2];if(values[i]>=85)return BAD_ENDINGS[i*2+1]}return null}
export function applyDecision(values,delta){return values.map((v,i)=>Math.max(0,Math.min(100,v+delta[i])))}
