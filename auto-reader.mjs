export function createAutoReader({speed=14,idleMs=4500}={}){
 let enabled=true,previous=null,cursor=null,lastOutput=null,idleUntil=0;
 return{
  get enabled(){return enabled},
  interact(now){idleUntil=now+idleMs;cursor=null;previous=now},
  setEnabled(value,now){enabled=value;previous=now;cursor=null;if(value)idleUntil=now},
  sample(now,current,max){const dt=previous===null?0:Math.min(.1,Math.max(0,(now-previous)/1000));previous=now;
   if(!enabled){cursor=null;return{top:current,mode:'paused'}}
   if(now<idleUntil){cursor=null;return{top:current,mode:'waiting'}}
   if(current>=max-1&&max>0)return{top:max,mode:'finished'};
   if(cursor===null||lastOutput===null||Math.abs(current-lastOutput)>2)cursor=current;
   cursor=Math.min(max,Math.max(0,cursor+dt*speed));lastOutput=cursor;return{top:cursor,mode:'auto'};
  }
 };
}
