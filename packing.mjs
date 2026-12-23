import {PIECES,SOLUTION,canPlace} from './core.mjs?v=65';

export const FIXED_ITEMS = ['seal1','seal2'];
export function createPackingInventory(){
  const inventory = {
    all:{}, selected:'chain', rotation:0,
    select(id){ if(FIXED_ITEMS.includes(id)) return false; this.selected = id; this.rotation = 0; return true; },
    place(x,y){ const id=this.selected; if(!id||FIXED_ITEMS.includes(id)) return false; const p={x,y,r:0}; if(!canPlace(id,p,this.all)) return false; this.all[id]=p; return true; },
    remove(){ if(!this.selected||FIXED_ITEMS.includes(this.selected)||!this.all[this.selected]) return false; delete this.all[this.selected]; return true; },
    reset(){ this.all = Object.fromEntries(FIXED_ITEMS.map(id=>[id,{...SOLUTION[id]}])); this.selected='chain'; this.rotation=0; }
  };
  inventory.reset();
  return inventory;
}

const cache = new Map();
// Each drawing is clipped to the original occupied cells so placement math stays exact.
export function pieceArt(piece,rotation=0){
  const k = piece.id + rotation;
  if(cache.has(k)) return cache.get(k);
  const w = (Math.max(...piece.cells.map(c=>c[0]))+1)*32;
  const h = (Math.max(...piece.cells.map(c=>c[1]))+1)*32;
  const clip = piece.cells.map(([x,y])=>`<rect x="${x*32}" y="${y*32}" width="32" height="32"/>`).join('');
  const shapes = {
    chain:`<path d="M6 16h78" fill="none" stroke="#626b75" stroke-width="10" stroke-linecap="round"/><path d="M8 16h74" fill="none" stroke="#e4ebf0" stroke-width="5" stroke-dasharray="9 4" stroke-linecap="round"/><circle cx="14" cy="16" r="6" fill="none" stroke="#f7fbff" stroke-width="3"/><circle cx="34" cy="16" r="5" fill="none" stroke="#f7fbff" stroke-width="2.5"/><circle cx="54" cy="16" r="5" fill="none" stroke="#f7fbff" stroke-width="2.5"/><circle cx="78" cy="16" r="8" fill="#dfe7ee" stroke="#535d67" stroke-width="2.5"/>`,
    clasp:`<rect x="6" y="10" width="44" height="12" rx="4" fill="#c99c45" stroke="#6a4b19" stroke-width="2"/><rect x="16" y="4" width="6" height="24" rx="2" fill="#f3d485" stroke="#6a4b19" stroke-width="1.5"/><circle cx="50" cy="16" r="7" fill="none" stroke="#ffe59c" stroke-width="3.5"/>`,
    watch:`<circle cx="48" cy="34" r="24" fill="#e5b953" stroke="#7d581c" stroke-width="3"/><circle cx="48" cy="34" r="18" fill="#fff8e3" stroke="#b98a31" stroke-width="2"/><path d="M48 34V22m0 12 9 4" stroke="#3c2f25" stroke-width="2.5" stroke-linecap="round"/><circle cx="48" cy="34" r="2.5" fill="#9c2c40"/><circle cx="16" cy="16" r="10" fill="none" stroke="#e5b953" stroke-width="4"/><rect x="21" y="12" width="12" height="8" rx="2" fill="#c89a3e" stroke="#6d4b16" stroke-width="1.5"/>`,
    combbox:`<rect x="4" y="3" width="24" height="58" rx="5" fill="#6b2d3b" stroke="#3d1720" stroke-width="2.5"/><rect x="8" y="9" width="16" height="46" rx="2" fill="#f5e6c9"/><path d="M11 18q5-6 10 0v26h-2V24h-2v20h-2V24h-2v20h-2Z" fill="#703d22" stroke="#c89e4c" stroke-width="1"/><circle cx="16" cy="16" r="2.5" fill="#e8be60"/>`,
    watchbox:`<rect x="5" y="4" width="86" height="56" rx="5" fill="#593829" stroke="#331e15" stroke-width="3"/><rect x="12" y="11" width="72" height="42" rx="3" fill="#f4e6ca" stroke="#c89f54" stroke-width="2"/><circle cx="48" cy="32" r="15" fill="#e2b44c" stroke="#7d591b" stroke-width="2"/><circle cx="48" cy="32" r="10" fill="#fff7e0"/><path d="M48 32v-7m0 7 6 3" stroke="#3d2c20" stroke-width="2"/>`,
    hat:`<path d="M8 52Q22 14 48 16Q58 24 56 52Z" fill="#7a5337" stroke="#472d1c" stroke-width="3"/><ellipse cx="32" cy="52" rx="28" ry="8" fill="#5e3e28" stroke="#3c2618" stroke-width="2"/><path d="M14 42q18 6 36 0" fill="none" stroke="#9e2f42" stroke-width="4"/><circle cx="44" cy="40" r="4" fill="#e8c371"/>`,
    jacket:`<path d="m0 7 32-6 32 8 32-8 32 6v21l-29-4-4 71H33l-4-71L0 28Z" fill="#7c5238" stroke="#4a2e1d" stroke-width="3"/><path d="m37 1 27 8-17 19Zm54 0L64 9l17 19Z" fill="#f2e4c7"/><path d="M64 13v80" stroke="#4d311f" stroke-width="3"/><path d="M40 64h13v13H40Zm35 0h13v13H75Z" fill="#5e3b28" stroke="#b99364" stroke-width="2"/><circle cx="65" cy="38" r="3" fill="#e4be6d"/><circle cx="65" cy="55" r="3" fill="#e4be6d"/><circle cx="65" cy="72" r="3" fill="#e4be6d"/>`,
    skirt:`<path d="M4 2h56v92H4Z" fill="#5f2d36" stroke="#3a1920" stroke-width="3"/><path d="M15 16v74M32 16v74M49 16v74" stroke="#7d3e49" stroke-width="3"/><rect x="4" y="2" width="56" height="12" fill="#823e4a"/><rect x="26" y="4" width="12" height="8" fill="#e2be6c"/><path d="M4 86h56" stroke="#d8b58a" stroke-width="4" stroke-dasharray="4 3"/>`,
    boot1:`<path d="M3 2h24v35q12 7 32 9v14H3Z" fill="#5e3b28" stroke="#392217" stroke-width="3"/><path d="M4 8h22" stroke="#e9d8bc" stroke-width="8"/><path d="M4 57h55" stroke="#2d201c" stroke-width="7"/><path d="M12 20h11m-11 7h11m-11 7h11" stroke="#c8a272" stroke-width="2"/>`,
    boot2:`<g transform="translate(64,0) scale(-1,1)"><path d="M3 2h24v35q12 7 32 9v14H3Z" fill="#5e3b28" stroke="#392217" stroke-width="3"/><path d="M4 8h22" stroke="#e9d8bc" stroke-width="8"/><path d="M4 57h55" stroke="#2d201c" stroke-width="7"/><path d="M12 20h11m-11 7h11m-11 7h11" stroke="#c8a272" stroke-width="2"/></g>`,
    purse:`<rect x="4" y="9" width="24" height="19" rx="6" fill="#70442c" stroke="#3d2215" stroke-width="2"/><path d="M11 9a5 5 0 0 1 10 0" fill="none" stroke="#e8c166" stroke-width="3"/><circle cx="13" cy="18" r="3" fill="#e29e5f"/><circle cx="20" cy="20" r="3" fill="#f0c86d"/>`
  };
  let drawing = shapes[piece.id] || '';
  if(piece.id.startsWith('ribbon')){
    const path = piece.cells.map(([x,y],i)=>`${i?'L':'M'}${x*32+16} ${y*32+16}`).join(' ');
    const fill = piece.id==='ribbon1' ? '#a4354b' : '#3d6e58';
    drawing = `<path d="${path}" fill="none" stroke="#47272e" stroke-width="13" stroke-linejoin="round"/><path d="${path}" fill="none" stroke="${fill}" stroke-width="8" stroke-linejoin="round"/><path d="${path}" fill="none" stroke="#f3d68b" stroke-width="2" stroke-dasharray="5 3" stroke-linejoin="round"/>`+
      [piece.cells[0],piece.cells.at(-1)].map(([x,y])=>`<rect x="${x*32+9}" y="${y*32+9}" width="14" height="14" rx="3" fill="#edd084" stroke="#5d421e" stroke-width="2"/>`).join('');
  }
  if(piece.id.startsWith('seal')){
    const letter = piece.id==='seal1' ? 'D' : 'J';
    drawing = `<circle cx="15" cy="16" r="12" fill="#99283d" stroke="#591421" stroke-width="2"/><circle cx="15" cy="16" r="8" fill="none" stroke="#e5b864" stroke-width="1.5"/><text x="15" y="20" text-anchor="middle" font-family="Georgia,serif" font-size="11" font-weight="700" fill="#ffeec7">${letter}</text>`;
  }
  const tw = rotation%2?h:w, th = rotation%2?w:h;
  const turn = ['',`translate(${h},0) rotate(90)`,`translate(${w},${h}) rotate(180)`,`translate(0,${w}) rotate(270)`][rotation%4];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${tw}" height="${th}" viewBox="0 0 ${tw} ${th}"><defs><clipPath id="shape">${clip}</clipPath><pattern id="stitches" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M1 0v8M0 1h8" stroke="#fff7dd" stroke-opacity=".12" stroke-width=".5"/></pattern><filter id="relief"><feDropShadow dx="1" dy="1" stdDeviation=".55" flood-color="#4e3022" flood-opacity=".45"/></filter><linearGradient id="base" x2="1" y2="1"><stop stop-color="${piece.color}"/><stop offset="1" stop-color="#f7e9ce"/></linearGradient></defs><g transform="${turn}"><g clip-path="url(#shape)"><rect width="${w}" height="${h}" fill="url(#base)"/><rect width="${w}" height="${h}" fill="url(#stitches)"/><g filter="url(#relief)">${drawing}</g><path d="M1 1H${w-1}" stroke="#fff9dc" stroke-opacity=".55"/></g></g></svg>`;
  const url = 'data:image/svg+xml,' + encodeURIComponent(svg);
  cache.set(k,url);
  return url;
}
