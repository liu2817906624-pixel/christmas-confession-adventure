import {PIECES,CASE_CELLS,SOLUTION,transformed,placedCells,canPlace,packingChecks,key} from './core.mjs?v=66';
import {createPackingInventory,FIXED_ITEMS,pieceArt} from './packing.mjs?v=66';

export function mountPacking(el,ctx){
  const inventory = createPackingInventory(); let hover = null;
  el.innerHTML = `<div class="packing-rules"><h3>✦ Pack the Dressing &amp; Gift Case</h3><ol><li><b>Heirloom:</b> Platinum Chain touches Watch Clasp; clasp arrow faces Gold Watch.</li><li><b>Gift Boxes:</b> Two wax seals stay pinned. Ribbon links seal → Comb Case / Watch Box.</li><li><b>Attire:</b> Brown Hat → Jacket → Skirt → Left &amp; Right Boots.</li><li><b>$1.87 Purse:</b> Fits any spare slot.</li></ol><div class="port-key"><span>→ Seal / Clasp</span><span>○ Watch</span><span>● Box</span><span>▣ Pinned</span></div></div><div class="packing-status" id="packing-selection" role="status"></div><div class="packing-layout"><div><div class="case-header"></div><div class="packing-grid" id="packing-grid" aria-label="Della's gift case"></div><div class="packing-tools"><button class="secondary-button small-button" id="remove">Remove item</button><button class="secondary-button small-button" id="packing-hint">Hint</button><button class="text-button" id="packing-reset">Reset</button></div></div><div class="piece-list" id="piece-list" aria-label="Keepsakes to pack"></div></div><p class="cheat-proof-note">Select an item, then click a slot to place or move it.</p><ul class="connection-list" id="connections"></ul><div class="center"><button class="primary-button" id="packing-check">Fasten Case &amp; Step Out →</button></div>`;
  const grid = el.querySelector('#packing-grid'), list = el.querySelector('#piece-list');
  function draw(){
    const all = inventory.all, selected = inventory.selected, occupied = {};
    for(const [id,p] of Object.entries(all)) for(const [x,y] of placedCells(id,p)) occupied[key(x,y)] = id;
    const ghost = hover && selected ? {x:hover[0],y:hover[1],r:inventory.rotation} : null;
    const ghostSet = new Set(ghost ? placedCells(selected,ghost).map(([x,y])=>key(x,y)) : []);
    const valid = ghost && canPlace(selected,ghost,all);
    grid.innerHTML = Array.from({length:90},(_,i)=>{
      const x = i%10, y = Math.floor(i/10), k = key(x,y), id = occupied[k], piece = PIECES.find(p=>p.id===id);
      let marker = '';
      if(piece){
        const p = all[id], shape = transformed(piece,p.r);
        const port = Object.entries(shape.ports).find(([,v])=>v[0]+p.x===x && v[1]+p.y===y);
        if(port){ const [n,v] = port; marker = n==='mouth'?'○':n==='charge'?'●':v[2]>0?'→':v[2]<0?'←':v[3]>0?'↓':'↑'; }
      }
      return `<button class="packing-cell ${!CASE_CELLS.has(k)?'void':''} ${id?'filled':''} ${id===selected?'selected-cell':''} ${FIXED_ITEMS.includes(id)?'fixed-cell':''} ${ghostSet.has(k)?valid?'ghost':'bad-ghost':''}" data-x="${x}" data-y="${y}" aria-label="Row ${y+1}, Col ${x+1}${piece?', '+piece.name:''}${FIXED_ITEMS.includes(id)?', fixed':''}">${marker?`<span class="cell-marker">${marker}</span>`:''}${FIXED_ITEMS.includes(id)?'<span class="cell-lock">▣</span>':''}</button>`;
    }).join('') + `<div class="packed-art-layer" aria-hidden="true">${Object.entries(all).map(([id,p])=>{
      const piece = PIECES.find(p=>p.id===id), t = transformed(piece,p.r);
      const w = Math.max(...t.cells.map(c=>c[0]))+1, h = Math.max(...t.cells.map(c=>c[1]))+1;
      return `<img class="packed-object ${id===selected?'object-selected':''} ${id==='purse'?'crystal-object':''}" src="${pieceArt(piece,p.r)}" alt="" style="left:calc(${p.x*10}% + ${p.x/10}px);top:calc(${p.y*100/9}% + ${p.y/9}px);width:calc(${w*10}% + ${w/10-1}px);height:calc(${h*100/9}% + ${h/9-1}px)">`;
    }).join('')}</div>`;
    list.innerHTML = PIECES.map(p=>`<button class="piece-button ${selected===p.id?'selected':''} ${all[p.id]?'placed':''}" data-piece="${p.id}" ${FIXED_ITEMS.includes(p.id)?'disabled':''}><img class="piece-illustration" src="${pieceArt(p)}" alt=""><span>${p.name}<small>${FIXED_ITEMS.includes(p.id)?'Pinned ▣':all[p.id]?'Packed ✓':'Ready'}</small></span></button>`).join('');
    const current = PIECES.find(p=>p.id===selected);
    el.querySelector('#packing-selection').textContent = current ? `Selected: ${current.name} · ${all[selected]?'Packed':'Not placed'}` : 'Choose a keepsake';
    el.querySelector('#remove').disabled = !all[selected] || FIXED_ITEMS.includes(selected);
    el.querySelector('#connections').innerHTML = packingChecks(all).map(c=>`<li class="${c.ok?'ok':''}">${c.ok?'✓':'○'} ${c.label}</li>`).join('');
  }
  function choose(id){ if(!inventory.select(id)){ctx.toast('Both wax seals stay pinned—link silk ribbons to them.');return} hover=null; draw(); }
  function place(x,y){
    const existing = Object.entries(inventory.all).find(([id,p])=>placedCells(id,p).some(c=>c[0]===x&&c[1]===y));
    if(existing && existing[0]!==inventory.selected){ choose(existing[0]); return; }
    if(!inventory.place(x,y)){
      ctx.sound?.('wrong'); grid.classList.add('case-placement-wrong'); setTimeout(()=>grid.classList.remove('case-placement-wrong'),320);
      ctx.toast('That keepsake will not fit there.'); return;
    }
    ctx.sound?.('place'); hover=null; draw();
  }
  list.onclick = e => { const b=e.target.closest('[data-piece]'); if(b) choose(b.dataset.piece); };
  grid.onclick = e => { const c=e.target.closest('[data-x]'); if(c) place(+c.dataset.x,+c.dataset.y); };
  grid.onpointermove = e => { const c=e.target.closest('[data-x]'); if(!c||e.pointerType==='touch') return; const next=[+c.dataset.x,+c.dataset.y]; if(hover?.[0]===next[0]&&hover?.[1]===next[1]) return; hover=next; draw(); };
  grid.onpointerleave = () => { if(hover){hover=null;draw()} };
  el.querySelector('#remove').onclick = () => { if(inventory.remove()){ctx.sound?.('remove');ctx.toast('Removed '+PIECES.find(p=>p.id===inventory.selected).name)} hover=null; draw(); };
  el.querySelector('#packing-reset').onclick = () => { inventory.reset(); hover=null; draw(); };
  el.querySelector('#packing-hint').onclick = () => {
    let id = inventory.selected;
    if(inventory.all[id]) id = PIECES.find(p=>!inventory.all[p.id])?.id;
    if(!id) return;
    const s = SOLUTION[id];
    ctx.toast(`Try ${PIECES.find(p=>p.id===id).name} at row ${s.y+1}, col ${s.x+1}.`);
  };
  el.querySelector('#packing-check').onclick = () => {
    const checks = packingChecks(inventory.all);
    if(checks.every(c=>c.ok)){ ctx.burst('✧'); ctx.complete('packing','Every keepsake is tucked safe. Next: snowy Broadway!'); }
    else ctx.toast(checks.find(c=>!c.ok).label);
  };
  draw();
  return () => { hover = null; };
}
