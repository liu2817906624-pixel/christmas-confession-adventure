import {getRecipient,getSender,matchesBirthday} from './confession-config.mjs?v=61';

export const ROOM_NAMES=[['旅行','猫狗','米饭','家人','语言'],['游艇','把戏','孩童','咖啡','花园'],['乐器','营销','圣诞老人','Make it shine.','摄影'],['彩蛋','早起','类型','秘密','画画'],['生日','月亮','触碰','礼物','圣诞']];
export const EGG_WARNING='碰到了游戏里最讨厌的东西：从这一侧打不开的门。但不要尝试绕到下面然后再打开，谁也不知道会发生什么......';
export function singaporeClock(date=new Date()){
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Singapore',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(date),read=name=>+parts.find(p=>p.type===name).value;
 const hour=read('hour'),minute=read('minute');return{hour,minute,text:`${String(hour).padStart(2,'0')}:${String(minute).padStart(2,'0')}`};
}
export function morningAccess(date=new Date(),bypass=false){
 const clock=singaporeClock(date),early=clock.hour>=5&&clock.hour<10;
 const message=early?`现在是${clock.text}，你确实早起了。你可以直接通过这里。`:clock.hour>=10&&clock.hour<22?'要是早点睡或许真的可以早起，早上你可以过来，可那有什么意义呢。':'不睡觉可算不上“早起”，早上你可以过来，可那有什么意义呢。';
 return{allowed:early||bypass,early,clock:clock.text,message:message+(bypass&&!early?'<br><br>不过，留下的那个愿望替我们悄悄打开了门。':'')};
}
export function wishUnlocksMorning(message,name,state){
 const normalize=s=>String(s??'').normalize('NFKC').trim().toLowerCase();
 const msg=normalize(message),who=normalize(name);
 if(msg==='我想和你在一起')return true;
 const recipient=normalize(getRecipient(state));
 const sender=normalize(getSender(state,''));
 if(recipient&&msg===`我想和${recipient}在一起`&&(!sender||who===sender))return true;
 if(sender&&msg===`我想和${sender}在一起`&&(!recipient||who===recipient))return true;
 return false;
}
export function validBirthday(value){return matchesBirthday(value)}
export function roomFromTile(x,y){return y<10?null:{col:Math.floor(x/5),row:Math.floor((y-10)/5)}}
export function branchDecision(room,from,direction,state,date=new Date()){
 if(room.col===2&&room.row===1)return{kind:'child',allowed:false,message:'保持好奇心，纯真，想象力'};
 if(room.col===3&&room.row===2)return{kind:'shine',allowed:false,message:"<span class=\"room-verse\">You don't have to be afraid<br>To put your dreams in action<br>You're never gonna fade<br>You'll be the main attraction</span>"};
 if(room.col===0&&room.row===3){const allowed=from?.col===0&&from.row===4&&direction.dy===-1&&!!state.birthdayVerified;return{kind:'egg',allowed,message:EGG_WARNING}}
 if(room.col===1&&room.row===3)return{kind:'morning',...morningAccess(date,!!state.morningBypass)};
 if(room.col===1&&room.row===4)return{kind:'moon',allowed:true};
 if(room.col===0&&room.row===4)return{kind:'birthday',allowed:!!state.birthdayVerified,needsBirthday:!state.birthdayVerified};
 if(room.col===2&&room.row===3)return{kind:'type',allowed:false,message:'掌声后伴随着散场；哪怕落寞消之不去，或可让我陪你见证。'};
 if(room.col===2&&room.row===4)return{kind:'touch',allowed:false,message:'爱是想触碰又收回的手。'};
 return null;
}

export const wishUnlocksAuthorTools=wishUnlocksMorning;
