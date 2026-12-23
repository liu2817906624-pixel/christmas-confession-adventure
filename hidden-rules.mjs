export const ROOM_NAMES=[
 ['旅行','猫狗','米饭','家人','语言'],
 ['游艇','把戏','孩童','咖啡','花园'],
 ['乐器','营销','圣诞老人','Make it shine.','摄影'],
 ['星光','清晨','类型','秘密','画画'],
 ['纪念','月亮','触碰','礼物','圣诞']
];
export function roomFromTile(x,y){return y<10?null:{col:Math.floor(x/5),row:Math.floor((y-10)/5)}}
