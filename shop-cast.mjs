// Each role shares the same coordinate system so the faces, gestures and props align.
const cast = [
  {
    coat:'#12a696', mittens:'#f5c69e', pants:'#24544d', width:16,
    face:'M-14-58Q-8-67 4-65Q19-63 20-49Q23-36 12-31Q-1-26-14-34Q-25-40-20-52Z',
    hat:'<path d="m-20-51 3-11-8-7 14 4 4-6 4 2 17-5-5 8 8-1-1 7 8 6-10-1-5-5-4 6-5-5-5 5-3-4-4 6Z" fill="#fce24e"/>'
  },
  {
    coat:'#ad624c', mittens:'#d5374a', pants:'#365a91', width:18,
    face:'M-22-51Q-20-64-7-65Q12-68 21-56Q29-44 17-35Q7-26-8-31Q-23-33-22-51Z',
    hat:'<path d="M-23-51q0-16 14-19 16-5 27 7 6 5 6 14Z" fill="#31578e"/><path d="M-24-53q22-5 49 2l-2 7q-24-8-47-2Z" fill="#d73348"/><path d="m-3-68 2-4-1-4 4 1 3-4 2 4 5 1-2 4 1 3-4 1-2 3-3-3Z" fill="#db344d"/>',
    collar:'<path d="M-16-30q16 8 32 0" fill="none" stroke="#d9364a" stroke-width="4"/>'
  },
  {
    coat:'#d63c48', mittens:'#f5cf41', pants:'#663e35', width:25,
    face:'M-28-52Q-25-66-6-70Q16-73 26-56Q38-38 14-28Q-5-22-20-33Q-32-41-28-52Z',
    hat:'<path d="M-29-53q3-16 18-20 19-6 33 6 6 5 8 16-26-14-59 1Z" fill="#0f9aa9"/><path d="M-29-53q30-12 59 1l1 3q-29-11-60-1Z" fill="#f6d642"/><path d="M-9-73q1-4 6-3 2-4 6-1 6-2 8 3 4 4-4 4-6 1-7-2-4 3-9-1Z" fill="#f6d642"/>'
  },
  {
    coat:'#df733b', mittens:'#218548', pants:'#295642', width:18,
    face:'M-21-57Q0-70 20-57L23-45Q23-32 9-29Q-8-25-18-34Q-27-42-21-57Z',
    hat:'<path d="M-24-58q-2-8 5-12l39 2q7 2 5 10l-3 12-44-1Z" fill="#309950"/><path d="M-20-59q19-5 40 1l2 11q-17-8-44-4Z" fill="#1f7548"/><path d="M-24-57q-4 8-4 22 1 5 7 4l6-21Zm44 3 6 4 2 14q-2 7-8 3l-5-20Z" fill="#2c9c58"/>',
    trim:'<path d="M-13-22h8v7h-8Zm18 0h8v7H5Z" fill="none" stroke="#91472e" stroke-width="1.4"/>',
    collar:'<path d="M-15-30q14 8 31 0" fill="none" stroke="#27874d" stroke-width="3"/>'
  },
  {
    coat:'#e67a3b', mittens:'#a54a32', pants:'#a94f35', width:17,
    face:'M-13-53Q-3-62 5-58Q21-50 10-38Q2-30-7-37Q-21-43-13-53Z',
    hood:'<path d="M-24-48Q-27-65-14-71Q5-81 19-65Q33-52 21-35Q13-26-3-27Q-23-30-24-48Z" fill="#e9803f"/><path d="M-16-52Q0-68 13-57Q22-49 13-37Q1-27-10-38Q-21-46-16-52Z" fill="#813c2a"/>',
    collar:'<path d="M-3-30q-6 2-5 6m8-7q7 0 6 7" fill="none" stroke="#914329" stroke-width="1.5"/>'
  }
];
const arms = {
  cheer: [-27,-43,27,-45],
  carry: [-18,-16,18,-16],
  point: [-22,-15,31,-26],
  rest: [-22,-15,22,-15]
};
const indexOf = (id) => cast[id] ? id : 0;

function head(id,mood){
  const design=cast[id];
  const eyes=id===4?5.1:7.1, spacing=id===4?4.7:6.3;
  const tilt=mood==='worried'?-1:1;
  const mouth=mood==='worried'?'M-4-34Q0-39 5-34'
    :mood==='happy'?'M-7-36Q0-33 8-37Q5-29 0-30Q-5-31-7-36Z':'M-4-35q3 2 8-1';
  return `${design.hood||''}<path d="${design.face}" fill="#f4caa2"/>
    <g fill="#fffdf6"><ellipse cx="${-spacing}" cy="-47" rx="${eyes}" ry="8.1" transform="rotate(9 ${-spacing} -47)"/><ellipse cx="${spacing}" cy="-47" rx="${eyes}" ry="8.1" transform="rotate(-9 ${spacing} -47)"/></g>
    <g fill="#342a30"><circle cx="-4" cy="-44" r="1.17"/><circle cx="4" cy="-44" r="1.17"/></g>
    ${id!==4?`<path d="M-12 ${-57-tilt}l7 ${2*tilt}m10 0 7 ${-2*tilt}" fill="none" stroke="#554030" stroke-width="1.3" stroke-linecap="round"/>
    <path d="${mouth}" fill="${mood==='happy'?'#452d32':'none'}" stroke="#452d32" stroke-width="1.2" stroke-linecap="round"/>
    ${mood==='happy'?'<path d="M-4-35q4 1 8-1l-2 3h-4Z" fill="#fff6dd"/>':''}`:''}
    ${design.hat||''}`;
}

function fullBody(id,gesture,mood){
  const {coat,mittens,pants,width,trim,collar}=cast[id];
  const [lx,ly,rx,ry]=arms[gesture]||arms.rest;
  return `<ellipse cy="0" rx="${width+2}" ry="3.2" fill="#233742" opacity=".23"/>
    <path d="M-${width*.7}-14h${width*1.4}v10h-${width*1.4}Z" fill="${pants}"/>
    <ellipse cx="${-width*.48}" cy="-3" rx="8" ry="3.2" fill="#352c37"/><ellipse cx="${width*.48}" cy="-3" rx="8" ry="3.2" fill="#352c37"/>
    <path d="M-${width*.7}-27L${lx} ${ly}M${width*.7}-27L${rx} ${ry}" stroke="${coat}" fill="none" stroke-width="11" stroke-linecap="round"/>
    <path d="M-${width*.68}-34Q0-39 ${width*.68}-34Q${width+2}-22 ${width}-11Q0-4 -${width}-11Q-${width+2}-22 -${width*.68}-34Z" fill="${coat}"/>
    <path d="M0-30v19" stroke="#39282e" stroke-opacity=".52" stroke-width="1.25"/>
    ${trim||'<g fill="#5e3f42"><circle cx="2" cy="-22" r="1.2"/><circle cx="2" cy="-16" r="1.2"/></g>'}
    <g fill="${mittens}"><ellipse cx="${lx}" cy="${ly}" rx="6.1" ry="5.6"/><ellipse cx="${rx}" cy="${ry}" rx="6.1" ry="5.6"/></g>
    ${head(id,mood)}${collar||''}`;
}

export function shopActor(x,y,id,gesture='',scale=1){
  id=indexOf(id);
  const mood=gesture==='cheer'?'happy':gesture==='carry'?'worried':'neutral';
  return `<g data-shop-character="${id}" transform="translate(${x} ${y}) scale(${scale})">${fullBody(id,gesture,mood)}</g>`;
}

export function shopPortrait(id,mood='neutral'){
  return `<svg viewBox="-36 -82 72 66" aria-hidden="true">${fullBody(indexOf(id),'rest',mood)}</svg>`;
}

const sprites=new Map();
export function shopCanvasCharacter(ctx,id,x,y,scale=1,mood='neutral'){
  if(typeof Image!=='function')return false;
  const key=`${id}:${mood}`;
  if(!sprites.has(key)){
    const sprite=new Image();
    sprite.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="72" height="84" viewBox="-36 -81 72 84">${fullBody(indexOf(id),'rest',mood)}</svg>`);
    sprites.set(key,sprite);
  }
  const sprite=sprites.get(key);
  if(!sprite.complete||!sprite.naturalWidth)return false;
  ctx.drawImage(sprite,x-36*scale,y-81*scale,72*scale,84*scale);
  return true;
}
