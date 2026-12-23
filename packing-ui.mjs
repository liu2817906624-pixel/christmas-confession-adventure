import {PIECES,CASE_CELLS,SOLUTION,transformed,placedCells,canPlace,packingChecks,key} from './core.mjs?v=62';
import {createPackingInventory,FIXED_ITEMS,pieceArt} from './packing.mjs?v=62';

export function mountPacking(el,ctx){
 const inventory=createPackingInventory();let hover=null;
 el.innerHTML=`<div class="packing-rules"><h3>✦ 出发前，先看看行李怎么搭配</h3><ol><li><b>洗漱用品：</b>牙刷头挨着牙膏任意一格；牙膏尾部对着杯口。</li><li><b>电子用品：</b>两个插头已固定。插头尾部 → 电线一端；另一端 → 手机 / 电脑的充电口。</li><li><b>穿戴用品：</b>帽子挨大衣，大衣挨裤子，裤子分别挨着两只靴子。相邻即可。</li><li><b>水晶 Crystal：</b>一格，放在任何空位。把所有物品装进去就能出发。</li></ol><div class="port-key"><span>→ 插头 / 牙膏尾部</span><span>○ 杯口</span><span>● 充电口</span><span>▣ 固定插头</span></div></div><div class="packing-status" id="packing-selection" role="status"></div><div class="packing-layout"><div><div class="case-header"></div><div class="packing-grid" id="packing-grid" aria-label="旅行箱格子"></div><div class="packing-tools"><button class="secondary-button small-button" id="remove">收回选中物品</button><button class="secondary-button small-button" id="packing-hint">给一点提示</button><button class="text-button" id="packing-reset">重新整理</button></div></div><div class="piece-list" id="piece-list" aria-label="待装行李"></div></div><p class="cheat-proof-note">选物品 → 点击箱格放置<br>已装好的物品：点一下选中，再点击「收回选中物品」，或点新位置移动。</p><ul class="connection-list" id="connections"></ul><div class="center"><button class="primary-button" id="packing-check">扣上旅行箱，出发 →</button></div>`;
 const grid=el.querySelector('#packing-grid'),list=el.querySelector('#piece-list');
 function draw(){
  const all=inventory.all,selected=inventory.selected,occupied={};
  for(const[id,p]of Object.entries(all))for(const[x,y]of placedCells(id,p))occupied[key(x,y)]=id;
  const ghost=hover&&selected?{x:hover[0],y:hover[1],r:inventory.rotation}:null,ghostSet=new Set(ghost?placedCells(selected,ghost).map(([x,y])=>key(x,y)):[]),valid=ghost&&canPlace(selected,ghost,all);
  grid.innerHTML=Array.from({length:90},(_,i)=>{
   const x=i%10,y=Math.floor(i/10),k=key(x,y),id=occupied[k],piece=PIECES.find(p=>p.id===id);let marker='';
   if(piece){const p=all[id],shape=transformed(piece,p.r),port=Object.entries(shape.ports).find(([,v])=>v[0]+p.x===x&&v[1]+p.y===y);if(port){const[n,v]=port;marker=n==='mouth'?'○':n==='charge'?'●':v[2]>0?'→':v[2]<0?'←':v[3]>0?'↓':'↑'}}
   return `<button class="packing-cell ${!CASE_CELLS.has(k)?'void':''} ${id?'filled':''} ${id===selected?'selected-cell':''} ${FIXED_ITEMS.includes(id)?'fixed-cell':''} ${ghostSet.has(k)?valid?'ghost':'bad-ghost':''}" data-x="${x}" data-y="${y}" aria-label="第${y+1}行第${x+1}格${piece?'，'+piece.name:''}${FIXED_ITEMS.includes(id)?'，固定':''}">${marker?`<span class="cell-marker">${marker}</span>`:''}${FIXED_ITEMS.includes(id)?'<span class="cell-lock">▣</span>':''}</button>`;
  }).join('')+`<div class="packed-art-layer" aria-hidden="true">${Object.entries(all).map(([id,p])=>{const piece=PIECES.find(p=>p.id===id),t=transformed(piece,p.r),w=Math.max(...t.cells.map(c=>c[0]))+1,h=Math.max(...t.cells.map(c=>c[1]))+1;return `<img class="packed-object ${id===selected?'object-selected':''} ${id==='crystal'?'crystal-object':''}" src="${pieceArt(piece,p.r)}" alt="" style="left:calc(${p.x*10}% + ${p.x/10}px);top:calc(${p.y*100/9}% + ${p.y/9}px);width:calc(${w*10}% + ${w/10-1}px);height:calc(${h*100/9}% + ${h/9-1}px)">`}).join('')}</div>`;
  list.innerHTML=PIECES.map(p=>`<button class="piece-button ${selected===p.id?'selected':''} ${all[p.id]?'placed':''}" data-piece="${p.id}" ${FIXED_ITEMS.includes(p.id)?'disabled':''}><img class="piece-illustration" src="${pieceArt(p)}" alt=""><span>${p.name}<small>${FIXED_ITEMS.includes(p.id)?'已固定 ▣':all[p.id]?'已装好 ✓':'待装入'}</small></span></button>`).join('');
  const current=PIECES.find(p=>p.id===selected);el.querySelector('#packing-selection').textContent=current?`当前选中：${current.name} · ${all[selected]?'已装好，可以移动或收回':'等待装入'}`:'先选择一件物品';
  el.querySelector('#remove').disabled=!all[selected]||FIXED_ITEMS.includes(selected);
  el.querySelector('#connections').innerHTML=packingChecks(all).map(c=>`<li class="${c.ok?'ok':''}">${c.ok?'✓':'○'} ${c.label}</li>`).join('');
 }
 function choose(id){if(!inventory.select(id)){ctx.toast('这两个插头已经固定好啦，连接电线就行。');return}hover=null;draw()}
 function place(x,y){
  const existing=Object.entries(inventory.all).find(([id,p])=>placedCells(id,p).some(c=>c[0]===x&&c[1]===y));
  if(existing&&existing[0]!==inventory.selected){choose(existing[0]);return}
  if(!inventory.place(x,y)){ctx.sound?.('wrong');grid.classList.add('case-placement-wrong');setTimeout(()=>grid.classList.remove('case-placement-wrong'),320);ctx.toast('这里装不下，试试换个起点。');return}ctx.sound?.('place');hover=null;draw();
 }
 list.onclick=e=>{const b=e.target.closest('[data-piece]');if(b)choose(b.dataset.piece)};
 grid.onclick=e=>{const c=e.target.closest('[data-x]');if(c)place(+c.dataset.x,+c.dataset.y)};
 grid.onpointermove=e=>{const c=e.target.closest('[data-x]');if(!c||e.pointerType==='touch')return;const next=[+c.dataset.x,+c.dataset.y];if(hover?.[0]===next[0]&&hover?.[1]===next[1])return;hover=next;draw()};
 grid.onpointerleave=()=>{if(hover){hover=null;draw()}};
 el.querySelector('#remove').onclick=()=>{if(inventory.remove()){ctx.sound?.('remove');ctx.toast('已收回 '+PIECES.find(p=>p.id===inventory.selected).name)}hover=null;draw()};
 el.querySelector('#packing-reset').onclick=()=>{inventory.reset();hover=null;draw()};
 el.querySelector('#packing-hint').onclick=()=>{let id=inventory.selected;if(inventory.all[id])id=PIECES.find(p=>!inventory.all[p.id])?.id;if(!id)return;const s=SOLUTION[id];ctx.toast(`试试把${PIECES.find(p=>p.id===id).name}的左上角放在第 ${s.y+1} 行、第 ${s.x+1} 列。`)};
 el.querySelector('#packing-check').onclick=()=>{const checks=packingChecks(inventory.all);if(checks.every(c=>c.ok)){ctx.burst('✧');ctx.complete('packing','收拾好了！水晶 Crystal 也带上了。下一站，游艇码头。')}else ctx.toast(checks.find(c=>!c.ok).label+'，再检查一下吧。')};
 draw();return()=>{hover=null};
}
