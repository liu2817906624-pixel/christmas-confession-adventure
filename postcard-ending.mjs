import {CONTENT} from './core.mjs?v=64';
import {getRecipient,getSender,getConfessionLetter,getContactUrl,getContactLabel} from './confession-config.mjs?v=64';

const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function mountPostcard(root,ctx,_paragraphs,reset,{openLetter=false}={}){
  const recipient = getRecipient(ctx.state) || 'Della';
  const sender = getSender(ctx.state,'Jim');
  const {paragraphs} = getConfessionLetter(ctx.state);
  const contactUrl = getContactUrl();
  const scene = document.createElement('section');
  scene.className = 'postcard-ending';
  scene.setAttribute('aria-label','The Wisest Gifts — Christmas Eve Letter');
  scene.innerHTML = '<div class="postcard-land" aria-hidden="true"></div>'
    +'<div class="postcard-lights" aria-hidden="true">'+Array.from({length:16},(_,i)=>'<i style="left:'+((i*37)%100)+'%;--t:'+((i%6)+6)+'s;top:'+((i*29)%47+7)+'%;--d:-'+(i*1.3)+'s">✧</i>').join('')+'</div>'
    +'<div class="postcard-desk">'
    +'<div class="postcard-print"><img src="'+CONTENT.originalBingo+'" alt="1905 Gift of the Magi keepsake BINGO card"></div>'
    +'<button class="touchable postcard-crystal" data-keepsake="seal" data-motion="spin" data-asset="crystal" aria-label="Spin heirloom watch" title="Spin heirloom watch"><img src="assets/art16/crystal.svg" alt="Gold pocket watch"></button>'
    +'<div class="postcard-caption"><small>'+esc(sender)+'　✧　'+esc(recipient)+'</small><h1>The Wisest <span>Gifts</span></h1><p>A platinum chain, tortoise-shell combs, and love beyond price.</p><button data-letter>Unseal the Christmas Letter ♡</button></div>'
    +'</div>'
    +'<nav><button id="ending-home">Back Home ♡</button><button id="ending-adventure">Revisit Broadway</button><button id="ending-reset">Reset Story</button></nav>'
    +'<div class="postcard-letter" hidden><article><h2>Merry Christmas, '+esc(recipient)+'.</h2><div></div>'
    +(contactUrl?'<p><a href="'+esc(contactUrl)+'" target="_blank" rel="noopener noreferrer">'+esc(getContactLabel(contactUrl))+'</a></p>':'')
    +'<button>Fold &amp; Keep</button></article></div>';
  root.replaceChildren(scene);
  const letter = scene.querySelector('.postcard-letter');
  const body = letter.querySelector('article div');
  for(const line of paragraphs){
    const p = document.createElement('p');
    p.textContent = line;
    body.append(p);
  }
  const show = () => { letter.hidden = false; letter.querySelector('button').focus(); };
  const hide = () => { letter.hidden = true; scene.querySelector('[data-letter]').focus(); };
  scene.querySelector('[data-letter]').onclick = show;
  letter.querySelector('button').onclick = hide;
  scene.querySelector('#ending-home').onclick = () => ctx.navigate('home');
  scene.querySelector('#ending-adventure').onclick = () => ctx.navigate('maze');
  scene.querySelector('#ending-reset').onclick = reset;
  if(openLetter) show();
}
