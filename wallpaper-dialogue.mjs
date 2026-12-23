export const SNOW_DIALOGUES=[
 {id:0,lines:[[1,'我真的会占卜哦！'],[2,'🙂']]},
 {id:1,lines:[[1,'地球快完蛋了，新加坡都开始下雪了'],[2,'那我们也是最晚完蛋的']]},
 {id:2,lines:[[1,'地板好滑'],[2,'是啊，一直打滑']]},
 {id:3,lines:[[1,'你想拍什么我拿AI做'],[2,'我要自己演😤']]},
 {id:4,lines:[[2,'你干嘛张着嘴还吐舌头'],[1,'😛']]},
 {id:'5',lines:[[2,'你平时喜欢怎么放松'],[1,'散散步，或者给你做小网页']]},
 {id:6,lines:[[2,'我们走了多久了'],[1,'根据月亮移动的位置来说——没多久']]},
 {id:7,lines:[[2,'😮🎵♪♪🎵'],[1,'🥰']]},
 {id:8,lines:[[2,'明年的圣诞节还要一起过吗'],[1,'🫡说好了，不见不散']]}
];
export function createShuffleBag(items,random=Math.random){
 let bag=[],last;
 return{next(){if(!bag.length){bag=[...items];for(let i=bag.length-1;i>0;i--){const j=Math.min(i,Math.floor(random()*(i+1)));[bag[i],bag[j]]=[bag[j],bag[i]]}if(bag.length>1&&bag[0]===last)[bag[0],bag[1]]=[bag[1],bag[0]]}last=bag.shift();return last}};
}
export function createDialogueCycle(random=Math.random){
 const bag=createShuffleBag(SNOW_DIALOGUES,random);let active=null,nextAt=3500;
 return{sample(now){if(active&&now>=active.endsAt){active=null;nextAt=now+5800+random()*2200}if(!active&&now>=nextAt)active={pair:bag.next(),start:now,endsAt:now+10000};if(!active)return null;const elapsed=now-active.start;return{id:active.pair.id,lines:active.pair.lines.slice(0,elapsed>=2600?2:1),fade:Math.min(1,elapsed/400,(10000-elapsed)/600)}}};
}
