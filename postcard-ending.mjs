import {CONTENT} from './core.mjs?v=61';
import {getRecipient,getSender} from './confession-config.mjs?v=61';

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function mountPostcard(root,ctx,paragraphs,reset){
 const recipient=getRecipient(ctx.state)||'特别的你';
 const sender=getSender(ctx.state,'圣诞心意');
 const scene=document.createElement('section');scene.className='postcard-ending';scene.setAttribute('aria-label','未完成的BINGO · 圣诞壁纸');
 scene.innerHTML='<div class="postcard-land" aria-hidden="true"></div><div class="postcard-lights" aria-hidden="true">'+Array.from({length:16},(_,i)=>'<i style="left:'+((i*37)%100)+'%;--t:'+((i%6)+6)+'s;top:'+((i*29)%47+7)+'%;--d:-'+(i*1.3)+'s">✧</i>').join('')+'</div><div class="postcard-desk"><div class="postcard-print"><img src="'+CONTENT.originalBingo+'" alt="那张留下了 '+esc(recipient)+' 印记的圣诞 BINGO 卡片"></div><button class="touchable postcard-crystal" data-keepsake="seal" data-motion="spin" data-asset="crystal" aria-label="转动水晶" title="转动水晶"><img src="assets/art16/crystal.svg" alt="水晶"></button><div class="postcard-caption"><small>'+esc(sender)+'　✧　'+esc(recipient)+'</small><h1>未完成的<span>BINGO</span></h1><p>我想多逛逛这座城市，因为这里有你</p><button data-letter>读圣诞祝福</button></div></div><nav><button id="ending-home">回到主页 ♡</button><button id="ending-adventure">回到圣诞奇遇</button><button id="ending-reset">重置网站</button></nav><div class="postcard-letter" hidden><article><h2>圣诞快乐，'+esc(recipient)+'。</h2><div></div><p>圣诞老人说，似乎有另外两种结尾。</p><button>收好祝福</button></article></div>';
 root.replaceChildren(scene);const letter=scene.querySelector('.postcard-letter');
 for(const line of paragraphs){const p=document.createElement('p');p.textContent=line;letter.querySelector('article div').append(p)}
 scene.querySelector('[data-letter]').onclick=()=>{letter.hidden=false;letter.querySelector('button').focus()};letter.querySelector('button').onclick=()=>{letter.hidden=true;scene.querySelector('[data-letter]').focus()};
 scene.querySelector('#ending-home').onclick=()=>ctx.navigate('home');scene.querySelector('#ending-adventure').onclick=()=>ctx.navigate('maze');scene.querySelector('#ending-reset').onclick=reset;
}
