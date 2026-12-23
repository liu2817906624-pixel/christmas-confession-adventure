export const ROOM_STAGES={'0,0':'packing','0,1':'sea','0,2':'piano','1,2':'marketing','2,2':'ending'};
export function completedRooms(state){
 const done=state.done||{};
 return Object.entries(ROOM_STAGES).filter(([,stage])=>Boolean(done[stage])).map(([key])=>key);
}
export function knownRooms(state){
 const known=new Set(['0,0','1,0','2,0','3,0','4,0','2,2']);
 for(const key of completedRooms(state)){
  const[col,row]=key.split(',').map(Number);
  known.add(key);
  for(const[dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){
   if(col+dx>=0&&col+dx<5&&row+dy>=0&&row+dy<5)known.add((col+dx)+','+(row+dy));
  }
 }
 return known;
}
export function roomIsKnown(state,col,row){return knownRooms(state).has(col+','+row)}
export function followCamera(pos,{width=700,height=560,zoom=1.8,previous=null,smoothing=.18}={}){
 const clamp=(v,a,b)=>a>b?(a+b)/2:Math.max(a,Math.min(b,v));
 const halfW=width/zoom/2,halfH=height/zoom/2;
 const x=clamp(pos.x*20+20,halfW,500-halfW),y=clamp(pos.y*20+16,halfH,700-halfH);
 return{zoom,x:previous?previous.x+(x-previous.x)*smoothing:x,y:previous?previous.y+(y-previous.y)*smoothing:y};
}
export function overviewCamera({width=700,height=560,padding=16}={}){
 return{zoom:Math.min((width-padding*2)/500,(height-padding*2)/700),x:250,y:350};
}
export function screenToTile(point,box,camera,width=700,height=560){
 return{
  x:Math.floor((((point.x-box.left)*width/box.width-width/2)/camera.zoom+camera.x)/20),
  y:Math.floor((((point.y-box.top)*height/box.height-height/2)/camera.zoom+camera.y)/20)
 };
}
