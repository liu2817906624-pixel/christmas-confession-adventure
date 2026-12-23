// Shared word colors: text stays verbatim; only inline marks are added.
export const WORD_GROUPS={
 rose:['我喜欢你','喜欢你','亲爱的','亲口','心意','心动','心脏','真诚','认真对待你','一束花','牵着彼此的手','牵起了手','牵手','陪在你身边','陪你','陪伴','支持你','喜欢','魅力','美好的感觉','美好','爱情','相遇','谢谢你','谢谢','手写信','表白','心结局','最好的奖励','奖励','勇气','珍惜','幸福','心愿','愿望','礼物都是你的了','爱被明码标价','爱','笑','开心','失败','缺少条件','世界上只剩下你','那个人是你','那个人就是你','走近你的生活','认识你','多了解你一点','开始一段关系','认真地和你开始一段关系','真诚的人','善良','坦白','谢谢你，让我第一次'],
 violet:['BINGO','Minecraft','End Poem','终末之诗','相识','回忆','名字','魔法','冒险','奇遇','线索','故事','想象力','梦想和未来','灵魂的共鸣','第一次','机会','秘密','独一无二','梦想中的','许愿','找回','不一样的东西','未完成','未完待续','回到那一天','彩蛋','把戏','类型','未探索','想象','afraid','你念出我的名字','不确定性','格格不入','迷失','不知所措','自己的选择'],
 teal:['回到我们的雪镇','雪镇','雪夜','月亮','月光','乌云','雪花','大雪','下雪','清晨','夜晚','早上','夜里','日常','新加坡','地球','游艇','旋涡','泡泡','水流','海上','海边','看海','雪橇','驯鹿','慢慢走','一起走','一起经历','一起体验','一起探索','生活','世界','公园','公交','菜市场','早起','体验','有自己的空间','春夏秋冬','同行者','慢慢走向未来'],
 amber:['圣诞老人','圣诞礼物','圣诞快乐','圣诞节','圣诞','Merry Christmas','Christmas Horror','Christmas','Crystal','CRYSTAL RUSH','水晶','闪闪发光','闪闪的星星','星星','星光','耀眼','灯光','阳光','礼物','礼品店','梦想','heart of gold','my own','my wish','come true','dreams','main attraction','Make it shine.','shine','Jingle Bells','HANDMADE WITH LOVE','FOREVER IN MY HEART','生日','米饭','咖啡','明年的今天','每年的今天'],
 green:['保持好奇心','好奇心','纯真','孩童','勇敢尝试','勇敢','热爱','努力','认真','学习','成长','探索','未来','自由','尊重','坦诚沟通','休息','放心','选择','试一试','希望','更高舞台','全部连起来','全部放好','完成','通关','成功','继续','下一关','再玩一次','重新开始','原谅','坚强','真诚打动','能力','兄弟姐妹','弟弟','家人','小孩','老人','猫狗','花园','已完成','往上走走看','never gonna fade','in action','坚定','守护','信念','责任','承担','完整','理想','认真思考','认真生活','不必永远成为那个最懂事的人'],
 blue:['钢琴','乐器','琴键','演奏','旋律','音乐','大提琴','唱歌','表演','舞台','剧本','作品','媒体','营销','评论','好感度','小店','旅行','行李','牙刷','牙膏','杯口','杯子','电线','插头','手机','电脑','帽子','大衣','裤子','靴子','背包','整理','护盾','加速','西班牙语','西语','语言','学校','校园','开学','同学','学业','相册','留言板','愿望留在这里','小天地','听见','听懂','相框','餐厅','餐馆','照片','手账','关于','首页','播放','暂停','歌词','选中','收回','连接','固定','触碰','爱好','画画','摄影','even know','归属感','想法','交流','一起商量','排练','照顾','困难']
};
const GENERIC_SKIP_NAMES=new Set(['你','特别的你','我','寄信人','送礼物的那个人','为你准备礼物的人','亲爱的你','想陪你过圣诞的人','圣诞心意','you']);
const escapeRegex=value=>Array.from(value).map(char=>'\\^$.*+?()[]{}|'.includes(char)?'\\'+char:char).join('');
let dynamicRecipient='',dynamicSender='';
let tones=new Map();
let pattern=/$^/;
function rebuildMatcher(){
 const entries=Object.entries(WORD_GROUPS).flatMap(([tone,words])=>words.map(word=>[word.toLocaleLowerCase('en'),tone]));
 if(dynamicRecipient&&!GENERIC_SKIP_NAMES.has(dynamicRecipient.toLocaleLowerCase('en')))entries.push([dynamicRecipient.toLocaleLowerCase('en'),'rose']);
 if(dynamicSender&&!GENERIC_SKIP_NAMES.has(dynamicSender.toLocaleLowerCase('en')))entries.push([dynamicSender.toLocaleLowerCase('en'),'blue']);
 tones=new Map(entries);
 pattern=new RegExp([...tones.keys()].sort((a,b)=>b.length-a.length).map(escapeRegex).join('|'),'giu');
 matchCache.clear();
}
const letter=/[\p{L}\p{N}_]/u,latin=/[a-z0-9]/i,matchCache=new Map();
rebuildMatcher();
export function setDynamicHighlightNames({recipient='',sender=''}={}){
 const nextR=String(recipient??'').trim(),nextS=String(sender??'').trim();
 if(nextR===dynamicRecipient&&nextS===dynamicSender)return;
 dynamicRecipient=nextR;dynamicSender=nextS;rebuildMatcher();
 if(globalThis.document?.body)colorizeText(globalThis.document.body);
}
export function emphasisParts(value){
 const text=String(value),cached=matchCache.get(text);if(cached)return cached;
 const parts=[];let last=0;pattern.lastIndex=0;
 for(const match of text.matchAll(pattern)){
  const token=match[0],start=match.index,end=start+token.length;
  if(latin.test(token[0])&&start>0&&letter.test(text[start-1])&&latin.test(text[start-1]))continue;
  if(latin.test(token.at(-1))&&end<text.length&&letter.test(text[end])&&latin.test(text[end]))continue;
  if(start>last)parts.push({text:text.slice(last,start),tone:null});
  parts.push({text:token,tone:tones.get(token.toLocaleLowerCase('en'))});last=end;
 }
 if(last<text.length||!parts.length)parts.push({text:text.slice(last),tone:null});
 if(matchCache.size>=350)matchCache.delete(matchCache.keys().next().value);matchCache.set(text,parts);return parts;
}
export const COLOR_SKIP='script,style,noscript,textarea,input,select,option,svg,canvas,code,pre,[contenteditable],[aria-hidden="true"],[data-no-color],.ink-accent,.red-text,.green-text,.blue-text,.heart-ending-title,.recovered-name,.moon-screen,.moon-cloud-transition,.food-screen,.piano-key,.note-dot,.memory-letter,.mood-effect,.mood-delta,.mood-change,#closing-progress,#distance,#hull';
function excluded(node){return!!node?.closest?.(COLOR_SKIP)}
export function colorizeText(root,{processed=new WeakMap()}={}){
 const doc=root?.ownerDocument||root;if(!root||!doc?.createTreeWalker||excluded(root.nodeType===3?root.parentElement:root))return 0;
 const nodes=[],walker=doc.createTreeWalker(root,4,{acceptNode:node=>node.data?.trim()&&!excluded(node.parentElement)?1:2});let node;
 while((node=walker.nextNode()))nodes.push(node);
 let changed=0;
 for(const textNode of nodes){
  const text=textNode.data;if(processed.get(textNode)===text)continue;processed.set(textNode,text);
  const parts=emphasisParts(text);if(!parts.some(part=>part.tone))continue;
  const fragment=doc.createDocumentFragment();
  for(const part of parts){
   const leaf=doc.createTextNode(part.text);processed.set(leaf,part.text);
   if(part.tone){const mark=doc.createElement('mark');mark.className='ink-accent ink-'+part.tone;mark.appendChild(leaf);fragment.appendChild(mark)}else fragment.appendChild(leaf);
  }
  textNode.replaceWith(fragment);changed++;
 }
 return changed;
}
export function startTextColors(root=globalThis.document?.body){
 if(!root)return()=>{};
 const doc=root.ownerDocument||root,view=doc.defaultView||globalThis,processed=new WeakMap(),pending=new Set();let active=true,frame=null,scheduled=false,observer;
 const raf=view.requestAnimationFrame?.bind(view),cancel=view.cancelAnimationFrame?.bind(view);
 const flush=()=>{scheduled=false;frame=null;if(!active)return;const batch=[...pending];pending.clear();for(const node of batch){if(node.isConnected===false)continue;if(batch.some(other=>other!==node&&other.contains?.(node)))continue;colorizeText(node,{processed})}observer?.takeRecords?.()};
 const enqueue=node=>{if(!active||!node)return;const element=node.nodeType===3?node.parentElement:node;if(!element||excluded(element))return;pending.add(element);if(!scheduled){scheduled=true;if(raf)frame=raf(flush);else queueMicrotask(flush)}};
 colorizeText(root,{processed});const Observer=view.MutationObserver||globalThis.MutationObserver;
 if(Observer){observer=new Observer(records=>{for(const record of records){if(record.type==='characterData')enqueue(record.target);else for(const added of record.addedNodes||[])enqueue(added)}});observer.observe(root,{childList:true,characterData:true,subtree:true})}
 return()=>{active=false;observer?.disconnect();if(frame!==null)cancel?.(frame);pending.clear()};
}
export const TEXT_PALETTES={
 paper:{rose:'#a1264b',violet:'#70458c',teal:'#23656a',amber:'#805314',green:'#355e34',blue:'#315d8c'},
 snow:{rose:'#f2b8c9',violet:'#d6b9ec',teal:'#a8ded7',amber:'#f0d39c',green:'#bfdba6',blue:'#b0d6f3'},
 blood:{rose:'#f0a8bd',violet:'#ceb1e9',teal:'#acd3c6',amber:'#ebc094',green:'#d0d4a5',blue:'#b6c8e9'}
};
const widthOf=(c,text)=>{const width=c.measureText?.(text)?.width;if(Number.isFinite(width))return width;const size=parseFloat(c.font)||12;return Array.from(text).reduce((w,char)=>w+size*(/^[\x00-\x7f]$/.test(char)? .55:1),0)};
export function drawColoredText(c,value,x,y,{theme='paper',whole=false,accent=true,maxWidth}={}){
 const text=String(value),parts=emphasisParts(text),palette=TEXT_PALETTES[theme]||TEXT_PALETTES.paper,base=c.fillStyle,align=c.textAlign;
 const paint=(word,xx,limit)=>{if(limit===undefined)c.fillText(word,xx,y);else c.fillText(word,xx,y,limit)};
 if(!accent||!parts.some(part=>part.tone)){paint(text,x,maxWidth);return}
 try{
  if(whole){const key=parts.filter(part=>part.tone).sort((a,b)=>b.text.length-a.text.length)[0].tone;c.fillStyle=palette[key];paint(text,x,maxWidth);return}
  const widths=parts.map(part=>widthOf(c,part.text)),total=widths.reduce((a,b)=>a+b,0),ratio=Number.isFinite(maxWidth)&&maxWidth>0&&total>maxWidth?maxWidth/total:1;
  let pen=x-(align==='center'?total*ratio/2:align==='right'||align==='end'?total*ratio:0);c.textAlign='left';
  for(const[at,part]of parts.entries()){c.fillStyle=part.tone?palette[part.tone]:base;paint(part.text,pen,ratio<1?widths[at]*ratio:undefined);pen+=widths[at]*ratio}
 }finally{c.fillStyle=base;c.textAlign=align}
}
