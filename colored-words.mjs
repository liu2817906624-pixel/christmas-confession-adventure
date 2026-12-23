// Shared word colors: text stays verbatim; only inline marks are added.
export const WORD_GROUPS = {
  rose:['Della','Jim','love','devotion','warmth','treasure','heart','dear','wisest','gift','gifts','sacrifice','gentle','kindness','tender','Merry Christmas','thank you'],
  violet:['BINGO','Magi','O. Henry','New York','1905','keepsake','mirror','pier-glass','secret','memory','memories','cascade','hair','curls','story','clue','clues'],
  teal:['Broadway','snow','snowfall','winter','snowflakes','hearth','evening','night','parlor','stove','chops','flat','Dillingham','avenue','street','gaslight','lamp'],
  amber:['gold','watch','heirloom','platinum','chain','fob','$1.87','$20','$21','pennies','coins','purse','tortoise','combs','comb','wax','seal','Jingle Bells','HANDMADE WITH LOVE','FOREVER IN MY HEART','Christmas Eve'],
  green:['wisdom','dignity','balance','complete','ready','finish','continue','retry','begin','open','honest','courage','calm','hope','together','promise'],
  blue:['music','melody','carol','caroler','music box','ribbon','ribbons','case','hat','jacket','skirt','boot','boots','letter','envelope','link','guestbook','wish','wishes','Sofronie','Watchmaker']
};
const GENERIC_SKIP_NAMES = new Set(['you','friend','sender','guest']);
const escapeRegex = value => Array.from(value).map(char => '\\^$.*+?()[]{}|'.includes(char) ? '\\' + char : char).join('');
let dynamicRecipient = '', dynamicSender = '';
let tones = new Map();
let pattern = /$^/;
function rebuildMatcher(){
  const entries = Object.entries(WORD_GROUPS).flatMap(([tone,words]) => words.map(word => [word.toLocaleLowerCase('en'),tone]));
  if(dynamicRecipient && !GENERIC_SKIP_NAMES.has(dynamicRecipient.toLocaleLowerCase('en'))) entries.push([dynamicRecipient.toLocaleLowerCase('en'),'rose']);
  if(dynamicSender && !GENERIC_SKIP_NAMES.has(dynamicSender.toLocaleLowerCase('en'))) entries.push([dynamicSender.toLocaleLowerCase('en'),'blue']);
  tones = new Map(entries);
  pattern = new RegExp([...tones.keys()].sort((a,b)=>b.length-a.length).map(escapeRegex).join('|'),'giu');
  matchCache.clear();
}
const letter = /[\p{L}\p{N}_]/u, latin = /[a-z0-9]/i, matchCache = new Map();
rebuildMatcher();
export function setDynamicHighlightNames({recipient='',sender=''}={}){
  const nextR = String(recipient??'').trim(), nextS = String(sender??'').trim();
  if(nextR===dynamicRecipient && nextS===dynamicSender) return;
  dynamicRecipient = nextR; dynamicSender = nextS; rebuildMatcher();
  if(globalThis.document?.body) colorizeText(globalThis.document.body);
}
export function emphasisParts(value){
  const text = String(value), cached = matchCache.get(text);
  if(cached) return cached;
  const parts = []; let last = 0; pattern.lastIndex = 0;
  for(const match of text.matchAll(pattern)){
    const token = match[0], start = match.index, end = start + token.length;
    if(latin.test(token[0]) && start>0 && letter.test(text[start-1]) && latin.test(text[start-1])) continue;
    if(latin.test(token.at(-1)) && end<text.length && letter.test(text[end]) && latin.test(text[end])) continue;
    if(start>last) parts.push({text:text.slice(last,start),tone:null});
    parts.push({text:token,tone:tones.get(token.toLocaleLowerCase('en'))}); last = end;
  }
  if(last<text.length || !parts.length) parts.push({text:text.slice(last),tone:null});
  if(matchCache.size>=350) matchCache.delete(matchCache.keys().next().value);
  matchCache.set(text,parts); return parts;
}
export const COLOR_SKIP = 'script,style,noscript,textarea,input,select,option,svg,canvas,code,pre,[contenteditable],[aria-hidden="true"],[data-no-color],.ink-accent,.red-text,.green-text,.blue-text,.heart-ending-title,.recovered-name,.moon-screen,.moon-cloud-transition,.food-screen,.piano-key,.note-dot,.memory-letter,.mood-effect,.mood-delta,.mood-change,#closing-progress,#distance,#hull';
function excluded(node){ return !!node?.closest?.(COLOR_SKIP); }
export function colorizeText(root,{processed=new WeakMap()}={}){
  const doc = root?.ownerDocument || root;
  if(!root || !doc?.createTreeWalker || excluded(root.nodeType===3 ? root.parentElement : root)) return 0;
  const nodes = [], walker = doc.createTreeWalker(root,4,{acceptNode:node=>node.data?.trim() && !excluded(node.parentElement) ? 1 : 2});
  let node; while((node=walker.nextNode())) nodes.push(node);
  let changed = 0;
  for(const textNode of nodes){
    const text = textNode.data;
    if(processed.get(textNode)===text) continue;
    processed.set(textNode,text);
    const parts = emphasisParts(text);
    if(!parts.some(part=>part.tone)) continue;
    const fragment = doc.createDocumentFragment();
    for(const part of parts){
      const leaf = doc.createTextNode(part.text);
      processed.set(leaf,part.text);
      if(part.tone){
        const mark = doc.createElement('mark');
        mark.className = 'ink-accent ink-' + part.tone;
        mark.appendChild(leaf); fragment.appendChild(mark);
      } else fragment.appendChild(leaf);
    }
    textNode.replaceWith(fragment); changed++;
  }
  return changed;
}
export function startTextColors(root=globalThis.document?.body){
  if(!root) return ()=>{};
  const doc = root.ownerDocument || root, view = doc.defaultView || globalThis, processed = new WeakMap(), pending = new Set();
  let active = true, frame = null, scheduled = false, observer;
  const raf = view.requestAnimationFrame?.bind(view), cancel = view.cancelAnimationFrame?.bind(view);
  const flush = () => {
    scheduled = false; frame = null; if(!active) return;
    const batch = [...pending]; pending.clear();
    for(const node of batch){
      if(node.isConnected===false) continue;
      if(batch.some(other=>other!==node && other.contains?.(node))) continue;
      colorizeText(node,{processed});
    }
    observer?.takeRecords?.();
  };
  const enqueue = node => {
    if(!active || !node) return;
    const element = node.nodeType===3 ? node.parentElement : node;
    if(!element || excluded(element)) return;
    pending.add(element);
    if(!scheduled){ scheduled = true; if(raf) frame = raf(flush); else queueMicrotask(flush); }
  };
  colorizeText(root,{processed});
  const Observer = view.MutationObserver || globalThis.MutationObserver;
  if(Observer){
    observer = new Observer(records => {
      for(const record of records){
        if(record.type==='characterData') enqueue(record.target);
        else for(const added of record.addedNodes||[]) enqueue(added);
      }
    });
    observer.observe(root,{childList:true,characterData:true,subtree:true});
  }
  return () => { active = false; observer?.disconnect(); if(frame!==null) cancel?.(frame); pending.clear(); };
}
export const TEXT_PALETTES = {
  paper:{rose:'#a1264b',violet:'#70458c',teal:'#23656a',amber:'#805314',green:'#355e34',blue:'#315d8c'},
  snow:{rose:'#f2b8c9',violet:'#d6b9ec',teal:'#a8ded7',amber:'#f0d39c',green:'#bfdba6',blue:'#b0d6f3'},
  blood:{rose:'#f0a8bd',violet:'#ceb1e9',teal:'#acd3c6',amber:'#ebc094',green:'#d0d4a5',blue:'#b6c8e9'}
};
const widthOf = (c,text) => {
  const width = c.measureText?.(text)?.width;
  if(Number.isFinite(width)) return width;
  const size = parseFloat(c.font) || 12;
  return Array.from(text).reduce((w,char)=>w+size*(/^[\x00-\x7f]$/.test(char)?.55:1),0);
};
export function drawColoredText(c,value,x,y,{theme='paper',whole=false,accent=true,maxWidth}={}){
  const text = String(value), parts = emphasisParts(text), palette = TEXT_PALETTES[theme] || TEXT_PALETTES.paper, base = c.fillStyle, align = c.textAlign;
  const paint = (word,xx,limit) => { if(limit===undefined) c.fillText(word,xx,y); else c.fillText(word,xx,y,limit); };
  if(!accent || !parts.some(part=>part.tone)){ paint(text,x,maxWidth); return; }
  try{
    if(whole){
      const key = parts.filter(part=>part.tone).sort((a,b)=>b.text.length-a.text.length)[0].tone;
      c.fillStyle = palette[key]; paint(text,x,maxWidth); return;
    }
    const widths = parts.map(part=>widthOf(c,part.text)), total = widths.reduce((a,b)=>a+b,0);
    const ratio = Number.isFinite(maxWidth) && maxWidth>0 && total>maxWidth ? maxWidth/total : 1;
    let pen = x - (align==='center' ? total*ratio/2 : align==='right'||align==='end' ? total*ratio : 0);
    c.textAlign = 'left';
    for(const [at,part] of parts.entries()){
      c.fillStyle = part.tone ? palette[part.tone] : base;
      paint(part.text,pen,ratio<1 ? widths[at]*ratio : undefined);
      pen += widths[at]*ratio;
    }
  } finally { c.fillStyle = base; c.textAlign = align; }
}
