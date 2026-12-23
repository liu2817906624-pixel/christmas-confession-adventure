// Original 1905 Edwardian New York character cast for Broadway Watch & Hair scenes.
// 0: Della | 1: Jim | 2: Madame Sofronie | 3: Broadway Watchmaker | 4: Street-Corner Caroler
const cast = [
  {
    name: 'Della',
    coat: '#7c5238',
    trim: '#623c28',
    accent: '#9a2d40',
    skirt: '#5f2d36',
    hands: '#ecc3a2',
    width: 15,
    hairBack: '<path d="M-15-52q-2 16-4 30h38q-2-14-4-30Z" fill="#6b3922"/><path d="M-16-42q2 10 4 19m24-19q-2 10-4 19" stroke="#854a2e" stroke-width="2" fill="none"/>',
    hairFront: '<path d="M-14-50q2-12 14-12t14 12q-6-4-14-4t-14 4Z" fill="#6b3922"/><path d="M-14-51q3 4 4 10m20-10q-3 4-4 10" stroke="#532a17" stroke-width="2" fill="none"/>',
    hat: '<path d="M-18-56q1-10 18-10t18 10Z" fill="#6e4b34" stroke="#472d1c" stroke-width="1.6"/><ellipse cy="-55" rx="20" ry="4" fill="#5e3e28"/><path d="M-16-56q16 4 32 0" fill="none" stroke="#9a2d40" stroke-width="3"/><circle cx="12" cy="-57" r="3" fill="#e5c16a"/>',
    collar: '<path d="M-10-34l10 8 10-8" fill="#f3e5c9" stroke="#cbb899" stroke-width="1"/><path d="M-4-27l4 4 4-4" fill="none" stroke="#9a2d40" stroke-width="2"/>',
    buttons: '<circle cx="0" cy="-21" r="1.4" fill="#e5c16a"/><circle cx="0" cy="-15" r="1.4" fill="#e5c16a"/>'
  },
  {
    name: 'Jim',
    coat: '#463832',
    trim: '#2f2420',
    accent: '#9a2b3f',
    skirt: '#2e292b',
    hands: '#ecc3a2',
    width: 16,
    hairBack: '',
    hairFront: '<path d="M-13-52q1-8 13-8t13 8h-26Z" fill="#3a2c24"/>',
    hat: '<rect x="-14" y="-68" width="28" height="10" rx="5" fill="#2d2420"/><rect x="-19" y="-59" width="38" height="4" rx="2" fill="#221b18"/><path d="M-13-60h26" stroke="#6b4436" stroke-width="1.6"/>',
    collar: '<path d="M-9-34l9 10 9-10Z" fill="#f5ead2"/><path d="M-2-32l2 12 2-12Z" fill="#9a2b3f"/><path d="M-10-34l5 12m15-12l-5 12" stroke="#2f2420" stroke-width="1.8"/>',
    buttons: '<circle cx="0" cy="-18" r="1.3" fill="#c9a359"/><circle cx="0" cy="-12" r="1.3" fill="#c9a359"/>'
  },
  {
    name: 'Madame Sofronie',
    coat: '#6e3548',
    trim: '#4f2232',
    accent: '#e6c57a',
    skirt: '#4a2230',
    hands: '#ecc3a2',
    width: 17,
    hairBack: '<circle cx="0" cy="-65" r="7" fill="#3a2d2d" stroke="#231919" stroke-width="1"/>',
    hairFront: '<path d="M-15-48q0-14 15-15t15 15q-8-7-15-7t-15 7Z" fill="#3a2d2d"/><path d="M-4-61q4-2 8 0" stroke="#e6c57a" stroke-width="1.8" fill="none"/>',
    hat: '',
    collar: '<path d="M-13-34q13 9 26 0l-3-4q-10 6-20 0Z" fill="#f4e7ce" stroke="#d5c1a0" stroke-width="1"/><circle cx="0" cy="-29" r="2.2" fill="#e6c57a"/>',
    buttons: '<path d="M0-27v18" stroke="#4f2232" stroke-width="1.5"/>'
  },
  {
    name: 'Broadway Watchmaker',
    coat: '#4c5c52',
    trim: '#303b34',
    accent: '#c9a359',
    skirt: '#3c3a37',
    hands: '#e8bc9a',
    width: 17,
    hairBack: '',
    hairFront: '<rect x="-15" y="-53" width="4" height="10" fill="#dcd6cc"/><rect x="11" y="-53" width="4" height="10" fill="#dcd6cc"/>',
    hat: '<path d="M-14-60q0-12 14-12t14 12Z" fill="#352c28"/><ellipse cy="-59" rx="20" ry="3.5" fill="#261f1c"/>',
    collar: '<path d="M-10-34h20l2 18h-24Z" fill="#7c4738"/><path d="M-6-34l6 9 6-9Z" fill="#f6ebd0"/><path d="M-1-32l1 9 1-9Z" fill="#9a2b3f"/><path d="M-9-20q9 6 18 0" fill="none" stroke="#efc96e" stroke-width="1.8"/>',
    buttons: '<circle cx="0" cy="-19" r="1.3" fill="#efc96e"/><circle cx="0" cy="-13" r="1.3" fill="#efc96e"/>',
    glasses: true,
    mustache: true
  },
  {
    name: 'Caroler',
    coat: '#35584a',
    trim: '#243d33',
    accent: '#9e3345',
    skirt: '#3b3332',
    hands: '#8d3646',
    width: 16,
    hairBack: '<path d="M-14-48q-2 10 0 18h28q2-8 0-18Z" fill="#5e4030"/>',
    hairFront: '<path d="M-13-52q1-9 13-9t13 9h-26Z" fill="#5e4030"/>',
    hat: '<path d="M-15-56q2-13 15-13t15 13Z" fill="#63323e"/><rect x="-17" y="-58" width="34" height="5" rx="2.5" fill="#efe3ca"/>',
    collar: '<path d="M-14-35q14 6 28 0l2 7q-16 6-32 0Z" fill="#9e3345"/><rect x="6" y="-30" width="6" height="14" rx="2" fill="#882838"/>',
    buttons: '<circle cx="-2" cy="-19" r="1.3" fill="#e5c882"/><circle cx="-2" cy="-13" r="1.3" fill="#e5c882"/>'
  }
];

const arms = {
  cheer: [-25, -40, 25, -42],
  carry: [-16, -15, 16, -15],
  point: [-19, -15, 28, -24],
  rest: [-19, -15, 19, -15]
};

const indexOf = (id) => cast[id] ? id : 0;

function head(id, mood) {
  const d = cast[id];
  const mouth = mood === 'worried'
    ? 'M-4-38q4-3 8 0'
    : mood === 'happy'
      ? 'M-5-40q5 5 10 0'
      : 'M-4-39h8';
  const brow = mood === 'worried'
    ? '<path d="M-9-51l5-1m10 0 5 1" stroke="#4a3428" stroke-width="1.3" stroke-linecap="round"/>'
    : '<path d="M-9-51h5m8 0h5" stroke="#4a3428" stroke-width="1.3" stroke-linecap="round"/>';
  return `${d.hairBack}
    <ellipse cx="0" cy="-47" rx="13.5" ry="14" fill="#f0c7a4" stroke="#8d6246" stroke-width="0.9"/>
    <ellipse cx="-7" cy="-42" rx="2.6" ry="1.4" fill="#df9b92" opacity="0.45"/>
    <ellipse cx="7" cy="-42" rx="2.6" ry="1.4" fill="#df9b92" opacity="0.45"/>
    ${d.hairFront}
    ${brow}
    <circle cx="-5.5" cy="-46" r="1.6" fill="#2e2320"/>
    <circle cx="5.5" cy="-46" r="1.6" fill="#2e2320"/>
    ${d.glasses ? '<circle cx="-5.5" cy="-46" r="4.3" fill="#e6f2f544" stroke="#c89f4e" stroke-width="1.3"/><circle cx="5.5" cy="-46" r="4.3" fill="#e6f2f544" stroke="#c89f4e" stroke-width="1.3"/><line x1="-1.2" y1="-46" x2="1.2" y2="-46" stroke="#c89f4e" stroke-width="1.3"/>' : ''}
    ${d.mustache ? '<path d="M-8-40q4-3 8-1 4-2 8 1-3 3-8 1-5 2-8-1Z" fill="#e6dfd5" stroke="#9e958a" stroke-width="0.7"/>' : `<path d="${mouth}" fill="none" stroke="#6a3a37" stroke-width="1.4" stroke-linecap="round"/>`}
    ${d.hat}`;
}

function fullBody(id, gesture, mood) {
  const d = cast[id];
  const [lx, ly, rx, ry] = arms[gesture] || arms.rest;
  return `<ellipse cy="0" rx="${d.width + 2}" ry="3.2" fill="#233742" opacity=".24"/>
    <path d="M-${d.width * .62}-12h${d.width * 1.24}v9h-${d.width * 1.24}Z" fill="${d.skirt}"/>
    <ellipse cx="-${d.width * .42}" cy="-2.5" rx="6.2" ry="2.8" fill="#2e2320"/>
    <ellipse cx="${d.width * .42}" cy="-2.5" rx="6.2" ry="2.8" fill="#2e2320"/>
    <path d="M-${d.width * .68}-28L${lx} ${ly}M${d.width * .68}-28L${rx} ${ry}" stroke="${d.coat}" fill="none" stroke-width="9" stroke-linecap="round"/>
    <path d="M-${d.width * .68}-34q${d.width * .68}-5 ${d.width * 1.36} 0l${d.width * .32} 25h-${d.width * 2}Z" fill="${d.coat}" stroke="${d.trim}" stroke-width="1.3" stroke-linejoin="round"/>
    ${d.collar}${d.buttons}
    <circle cx="${lx}" cy="${ly}" r="4.4" fill="${d.hands}" stroke="#8d6246" stroke-width="0.7"/>
    <circle cx="${rx}" cy="${ry}" r="4.4" fill="${d.hands}" stroke="#8d6246" stroke-width="0.7"/>
    ${head(id, mood)}`;
}

export function shopActor(x, y, id, gesture = '', scale = 1) {
  id = indexOf(id);
  const mood = gesture === 'cheer' ? 'happy' : gesture === 'carry' ? 'worried' : 'neutral';
  return `<g data-shop-character="${id}" transform="translate(${x} ${y}) scale(${scale})">${fullBody(id, gesture, mood)}</g>`;
}

export function shopPortrait(id, mood = 'neutral') {
  return `<svg viewBox="-36 -82 72 66" aria-hidden="true">${fullBody(indexOf(id), 'rest', mood)}</svg>`;
}

const sprites = new Map();
export function shopCanvasCharacter(ctx, id, x, y, scale = 1, mood = 'neutral') {
  if (typeof Image !== 'function') return false;
  const key = `${id}:${mood}`;
  if (!sprites.has(key)) {
    const sprite = new Image();
    sprite.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="72" height="84" viewBox="-36 -81 72 84">${fullBody(indexOf(id), 'rest', mood)}</svg>`);
    sprites.set(key, sprite);
  }
  const sprite = sprites.get(key);
  if (!sprite.complete || !sprite.naturalWidth) return false;
  ctx.drawImage(sprite, x - 36 * scale, y - 81 * scale, 72 * scale, 84 * scale);
  return true;
}
