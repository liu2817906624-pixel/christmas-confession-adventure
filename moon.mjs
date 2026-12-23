export const MOON_GLYPHS=Array.from({length:19},(_,y)=>Array.from({length:31},(_,x)=>{
 const disk=((x-15)/14.4)**2+((y-9)/8.5)**2<=1;
 const crater=((x-10)/2.3)**2+((y-6)/1.5)**2<1||((x-19)/2.5)**2+((y-13)/1.35)**2<1||((x-22)/1.4)**2+((y-5)/.85)**2<1;
 return disk&&!crater?'■':' ';
}).join('')).join('\n');
const blocks=text=>(String(text).match(/■/g)||[]).length;
export function moonSelectionCoverage(selection,moon){
 if(!selection||selection.isCollapsed||!selection.rangeCount)return 0;
 const expected=blocks(moon.textContent);if(!expected)return 0;let count=0;
 for(let index=0;index<selection.rangeCount;index++)try{
  const range=selection.getRangeAt(index);if(!range.intersectsNode(moon))continue;
  const full=moon.ownerDocument.createRange();
  if(typeof full.selectNodeContents==='function'&&typeof range.cloneRange==='function')try{
   full.selectNodeContents(moon);const clipped=range.cloneRange();
   if(clipped.compareBoundaryPoints(0,full)<0)clipped.setStart(full.startContainer,full.startOffset);
   if(clipped.compareBoundaryPoints(2,full)>0)clipped.setEnd(full.endContainer,full.endOffset);
   count=Math.max(count,blocks(clipped.cloneContents().textContent));continue;
  }catch{}
  const selected=typeof selection.toString==='function'?selection.toString():'';
  count=Math.max(count,blocks(selected));
  // Older selection implementations can still prove complete coverage by boundaries.
  if(!count&&moon.firstChild){const text=moon.textContent;full.setStart(moon.firstChild,text.indexOf('■'));full.setEnd(moon.firstChild,text.lastIndexOf('■')+1);if(range.compareBoundaryPoints(0,full)<=0&&range.compareBoundaryPoints(2,full)>=0)count=expected}
 }catch{}
 return Math.min(1,count/expected);
}
export function isMoonFullySelected(selection,moon){return moonSelectionCoverage(selection,moon)>=1}
export function moonDragCoverage(start,end,rect,text=MOON_GLYPHS){
 if(!start||!end||!rect||rect.width<=0||rect.height<=0||Math.hypot(end.x-start.x,end.y-start.y)<10)return 0;
 const rows=text.split('\n'),columns=Math.max(...rows.map(row=>row.length)),expected=blocks(text);if(!expected)return 0;
 const offset=point=>{const row=Math.max(0,Math.min(rows.length-1,Math.floor((point.y-rect.top)/rect.height*rows.length))),col=Math.max(0,Math.min(columns,Math.round((point.x-rect.left)/rect.width*columns)));return rows.slice(0,row).reduce((n,line)=>n+line.length+1,0)+Math.min(col,rows[row].length)};
 const a=offset(start),b=offset(end);return Math.min(1,blocks(text.slice(Math.min(a,b),Math.max(a,b)+1))/expected);
}
export function moonEndpointMarkup(text=MOON_GLYPHS){
 const first=text.indexOf('■'),last=text.lastIndexOf('■'),escape=value=>value.replace(/[&<>]/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[char]));if(first<0)return escape(text);
 return escape(text.slice(0,first))+'<span class="moon-endpoint" id="moon-corner-first" data-moon-endpoint="first">■</span>'+escape(text.slice(first+1,last))+'<span class="moon-endpoint" id="moon-corner-last" data-moon-endpoint="last">■</span>'+escape(text.slice(last+1));
}
export function moonEndpointSelection(selection,first,last){
 const selected=node=>{if(!node||node.textContent!=='■'||!selection||selection.isCollapsed||!selection.rangeCount)return false;
  if(typeof selection.containsNode==='function')try{return!!(selection.containsNode(node.firstChild||node,true)||selection.containsNode(node,true))}catch{}
  for(let i=0;i<selection.rangeCount;i++)try{const range=selection.getRangeAt(i);if(range.intersectsNode(node)&&String(selection).includes('■'))return true}catch{}return false;
 };return{first:selected(first),last:selected(last)};
}
export function moonPointerEndpoints(start,end,first,last){
 const no={first:false,last:false};if(!start||!end||!first||!last||first.width<=0||last.width<=0||Math.hypot(end.x-start.x,end.y-start.y)<10)return no;
 const tolerance=Math.max(5,Math.min(16,Math.max(first.width,last.width)*.65)),left=Math.min(start.x,end.x)-tolerance,right=Math.max(start.x,end.x)+tolerance,top=Math.min(start.y,end.y)-tolerance,bottom=Math.max(start.y,end.y)+tolerance;
 const inside=rect=>{const x=rect.left+rect.width/2,y=rect.top+rect.height/2;return x>=left&&x<=right&&y>=top&&y<=bottom};
 const spansAllRows=top<=first.top&&bottom>=last.top+last.height&&right>=Math.min(first.left,last.left)&&left<=Math.max(first.left+first.width,last.left+last.width);
 return{first:spansAllRows||inside(first),last:spansAllRows||inside(last)};
}
export function applyMoonVictory(state,now=Date.now()){
 const firstSnow=!state.nightMode;state.moonSolved=true;state.done.moon=true;state.nightMode=true;state.mazePos={x:7,y:32};if(firstSnow)state.snowQuestionUntil=now+MOON_REVEAL_MS+3500;state.lastMoonProbe={...state.lastMoonProbe,phase:'map'};return state;
}
// Each character has its own fixed cell. Painting uses measured cells, never text selection.
export const MOON_REVEAL_THRESHOLD=1;
export const MOON_REVEAL_MS=7200;
export const MOON_CELLS=MOON_GLYPHS.split('\n').flatMap((row,y)=>Array.from(row,(char,x)=>({x,y,char}))).filter(cell=>cell.char==='■');
export function moonBrushMarkup(){
 return MOON_GLYPHS.split('\n').map((row,y)=>'<span class="moon-row" aria-hidden="true">'+Array.from(row,(char,x)=>char==='■'?'<span class="moon-block" data-moon-cell="'+x+','+y+'">■</span>':'<span class="moon-space"> </span>').join('')+'</span>').join('');
}
const distanceToSegment=(point,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,length=dx*dx+dy*dy,t=length?Math.max(0,Math.min(1,((point.x-a.x)*dx+(point.y-a.y)*dy)/length)):0;return Math.hypot(point.x-a.x-t*dx,point.y-a.y-t*dy)};
export function moonBrushHits(cells,start,end){
 if(!start||!end)return[];
 return cells.filter(cell=>distanceToSegment({x:cell.left+cell.width/2,y:cell.top+cell.height/2},start,end)<=Math.max(10,Math.min(cell.width,cell.height)*1.05)).map(cell=>cell.id);
}
export function moonSpansOppositeEdges(start,end,bounds){
 if(!start||!end||!bounds||bounds.width<=0||bounds.height<=0)return false;
 const normalize=p=>({x:(p.x-bounds.left-bounds.width/2)/(bounds.width/2),y:(p.y-bounds.top-bounds.height/2)/(bounds.height/2)}),a=normalize(start),b=normalize(end),ra=Math.hypot(a.x,a.y),rb=Math.hypot(b.x,b.y);
 return ra>=.78&&rb>=.78&&Math.hypot(a.x-b.x,a.y-b.y)>=1.55&&(a.x*b.x+a.y*b.y)/(ra*rb)<=-.45&&distanceToSegment({x:0,y:0},a,b)<=.34;
}
export function mountMoon(el,ctx){
 el.innerHTML='<section class="moon-screen" aria-label="月亮房间"><div class="moon-night-haze" aria-hidden="true"></div><div class="moon-glyphs moon-brush-grid" id="moon-glyphs" tabindex="0" role="img" aria-label="按住鼠标或手指划过月亮，让方块亮起，拨开乌云；按 Esc 返回地图"></div></section>';
 const screen=el.querySelector('.moon-screen'),moon=el.querySelector('#moon-glyphs'),eventDoc=moon.ownerDocument||document,eventWindow=eventDoc.defaultView||window;
 moon.innerHTML=moonBrushMarkup();
 const nodes=Array.from(moon.querySelectorAll('[data-moon-cell]')),lit=new Set(),listeners=[];
 let alive=true,solved=false,armed=false,active=null,geometry=[],bounds=null,lastReport='',lastReportAt=-Infinity;
 function listen(target,type,handler){target.addEventListener(type,handler,{capture:true,passive:false});listeners.push(()=>target.removeEventListener(type,handler,true))}
 function blocked(){return!!eventDoc.querySelector('.window-overlay,.story-overlay')}
 function canPaint(){if(!armed&&!blocked())armed=true;return alive&&armed&&!solved&&!blocked()}
 function measure(){geometry=nodes.map((node,id)=>{const rect=node.getBoundingClientRect();return{id,left:rect.left,top:rect.top,width:rect.width,height:rect.height}});const valid=geometry.filter(cell=>cell.width>0&&cell.height>0);if(!valid.length){bounds=null;return}const left=Math.min(...valid.map(cell=>cell.left)),top=Math.min(...valid.map(cell=>cell.top)),right=Math.max(...valid.map(cell=>cell.left+cell.width)),bottom=Math.max(...valid.map(cell=>cell.top+cell.height));bounds={left,top,width:right-left,height:bottom-top}}
 function probe(phase,via='brush',detail=''){if(!ctx.reportMoonSelection)return;const coverage=nodes.length?Math.round(lit.size/nodes.length*100):0,stroke=nodes.length?Math.round((active?.hits.size||0)/nodes.length*100):0,key=[phase,via,coverage,stroke,detail].join('|'),now=performance.now();if(lastReport===key||phase==='painting'&&now-lastReportAt<180)return;lastReport=key;lastReportAt=now;try{ctx.reportMoonSelection({phase,via,coverage,stroke,native:0,cursor:coverage,detail})}catch{}}
 function release(){const drag=active;active=null;if(drag?.kind==='pointer')try{screen.releasePointerCapture(drag.id)}catch{}}
 function fail(error){if(!alive)return;solved=false;release();lit.clear();nodes.forEach(node=>node.classList.remove('moon-block-lit'));moon.classList.remove('moon-awake');probe('failed','transition',String(error?.message||'转场未完成').slice(0,120));ctx.toast?.('可以重新划过月亮，或按 Esc 返回地图。')}
 function finish(via){if(!alive||solved)return;solved=true;release();ctx.sound?.('reveal');moon.classList.add('moon-awake');probe('revealing',via);try{Promise.resolve(ctx.finishMoon()).then(result=>{if(result===false)fail()},fail)}catch(error){fail(error)}}
 function paint(from,to){const before=lit.size;for(const id of moonBrushHits(geometry,from,to)){active?.hits.add(id);if(!lit.has(id)){lit.add(id);nodes[id].classList.add('moon-block-lit')}}if(lit.size>before){
  const quarter=Math.floor(lit.size*4/nodes.length);
  const crossed=quarter>Math.floor(before*4/nodes.length);
  ctx.sound?.(crossed&&quarter<4?['brush','waxing-one','waxing-two','waxing-three'][quarter]:'brush',crossed?.45:.25);
 }probe('painting');if(nodes.length>0&&lit.size===nodes.length)finish('all-blocks')}
 function point(event){const touch=event.changedTouches?.[0]||event.touches?.[0]||event;return Number.isFinite(touch.clientX)&&Number.isFinite(touch.clientY)?{x:touch.clientX,y:touch.clientY}:null}
 function kind(event){return event.type.startsWith('touch')?'touch':event.type.startsWith('pointer')?'pointer':'mouse'}
 function matches(event){return active&&kind(event)===active.kind&&(active.kind!=='pointer'||event.pointerId===active.id)}
 function begin(event){if(active||!canPaint()||event.isPrimary===false||event.button>0)return;const p=point(event);if(!p)return;measure();if(!bounds)return;event.preventDefault();active={kind:kind(event),id:event.pointerId,start:p,last:p,hits:new Set()};if(active.kind==='pointer')try{screen.setPointerCapture(event.pointerId)}catch{}paint(p,p)}
 function move(event){if(!matches(event)||!canPaint())return;if(active.kind==='mouse'&&event.buttons===0){end(event);return}event.preventDefault();const p=point(event);if(!p)return;const previous=active.last;active.last=p;paint(previous,p)}
 function end(event){if(!matches(event))return;event.preventDefault();const p=point(event)||active.last,previous=active.last;paint(previous,p);release()}
 function cancel(event){if(matches(event))release()}
 function escape(event){if(event.key!=='Escape')return;event.preventDefault();event.stopImmediatePropagation();release();ctx.dismissModal?.();ctx.navigate('maze')}
 ['pointerdown','mousedown','touchstart'].forEach(type=>listen(screen,type,begin));
 ['pointermove','mousemove','touchmove'].forEach(type=>listen(eventDoc,type,move));
 ['pointerup','mouseup','touchend'].forEach(type=>{listen(eventDoc,type,end);listen(eventWindow,type,end)});
 ['pointercancel','touchcancel'].forEach(type=>listen(eventDoc,type,cancel));listen(eventWindow,'blur',release);listen(eventWindow,'resize',()=>{release();measure()});listen(eventDoc,'keydown',escape);
 ctx.nativeAlert('乌云遮住了月亮。',()=>{if(alive){armed=true;moon.focus({preventScroll:true});probe('ready')}});
 return()=>{alive=false;release();listeners.forEach(remove=>remove())};
}
function pauseClouds(ms,signal){return new Promise(resolve=>{if(signal?.aborted){resolve(false);return}const timer=setTimeout(()=>{signal?.removeEventListener('abort',abort);resolve(true)},ms);function abort(){clearTimeout(timer);resolve(false)}signal?.addEventListener('abort',abort,{once:true})})}
export async function playMoonReveal({signal,onReveal,revealImmediately=false}){
 if(signal?.aborted)return false;
 const veil=document.createElement('div');veil.className='story-overlay moon-cloud-transition';veil.setAttribute('aria-hidden','true');
 veil.innerHTML='<div class="moon-reveal-orb"><i></i><i></i><i></i><i></i></div><div class="moon-reveal-light"></div><div class="moon-cloud-bank cloud-west"></div><div class="moon-cloud-bank cloud-east"></div><div class="moon-cloud-bank cloud-high"></div><div class="moon-cloud-bank cloud-low"></div>';
 const screen=document.querySelector('.moon-screen');if(screen?.cloneNode){const ghost=screen.cloneNode(true);ghost.classList.add('moon-screen-fading');if(veil.insertBefore)veil.insertBefore(ghost,veil.firstChild);else if(veil.prepend)veil.prepend(ghost);else veil.appendChild(ghost)}document.body.appendChild(veil);const shell=document.querySelector('.site-shell');if(shell)shell.inert=true;
 try{if(revealImmediately){onReveal();return await pauseClouds(MOON_REVEAL_MS,signal)}if(!await pauseClouds(650,signal))return false;onReveal();if(!await pauseClouds(MOON_REVEAL_MS-650,signal))return false;return true}finally{veil.remove();if(shell)shell.inert=false}
}
