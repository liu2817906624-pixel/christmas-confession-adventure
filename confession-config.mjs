export const PROFILE_STORAGE_KEY = 'christmas-confession-profile-v1';

const EMPTY_PROFILE = Object.freeze({ to: '', from: '', msg: '', contact: '', bday: '' });
let activeProfile = { ...EMPTY_PROFILE };

export function cleanText(value, maxLen = 200, { multiline = false } = {}) {
  let str = String(value ?? '').replace(/\r\n?/g, '\n');
  str = multiline
    ? str.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    : str.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ');
  return str.trim().slice(0, maxLen);
}

export const cleanName = (value) => cleanText(value, 24);
export const cleanMessage = (value) => cleanText(value, 1800, { multiline: true });
export const cleanBirthday = (value) => cleanText(value, 20);

export function cleanContactUrl(value) {
  const raw = cleanText(value, 240);
  if (!raw) return '';
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {}
  return '';
}

function sanitizeProfile(input = {}) {
  return {
    to: cleanName(input.to),
    from: cleanName(input.from),
    msg: cleanMessage(input.msg),
    contact: cleanContactUrl(input.contact),
    bday: cleanBirthday(input.bday)
  };
}

function profileHash(profile) {
  return JSON.stringify(profile);
}

export function encodePayload(obj) {
  const json = JSON.stringify(obj);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function decodePayload(token) {
  if (typeof token !== 'string' || !token.trim()) return {};
  try {
    let base64 = token.trim().replace(/-/g, '+').replace(/_/g, '/');
    const pad = base64.length % 4;
    if (pad) base64 += '='.repeat(4 - pad);
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function parseConfessionFromUrl(href = globalThis.location?.href || 'http://127.0.0.1/') {
  let params;
  try {
    params = new URL(href).searchParams;
  } catch {
    return { hasParams: false, profile: { ...EMPTY_PROFILE }, sourceHash: profileHash(EMPTY_PROFILE) };
  }
  const hasCompact = params.has('c');
  const keys = ['to', 'from', 'msg', 'contact', 'bday'];
  const hasExplicit = keys.some((k) => params.has(k));
  const hasParams = hasCompact || hasExplicit;
  const decoded = hasCompact ? decodePayload(params.get('c')) : {};
  const merged = {
    to: params.has('to') ? params.get('to') : decoded.to,
    from: params.has('from') ? params.get('from') : decoded.from,
    msg: params.has('msg') ? params.get('msg') : decoded.msg,
    contact: params.has('contact') ? params.get('contact') : decoded.contact,
    bday: params.has('bday') ? params.get('bday') : decoded.bday
  };
  const profile = sanitizeProfile(merged);
  return { hasParams, profile, sourceHash: profileHash(profile) };
}

function readStoredProfile() {
  try {
    const raw = globalThis.localStorage?.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const profile = sanitizeProfile(parsed);
    return { ...profile, sourceHash: parsed.sourceHash || profileHash(profile) };
  } catch {
    return null;
  }
}

function writeStoredProfile(profile, sourceHash = profileHash(profile)) {
  try {
    globalThis.localStorage?.setItem(PROFILE_STORAGE_KEY, JSON.stringify({ ...profile, sourceHash }));
  } catch {}
}

export function initConfessionProfile(href = globalThis.location?.href || 'http://127.0.0.1/') {
  const stored = readStoredProfile();
  const incoming = parseConfessionFromUrl(href);
  if (incoming.hasParams) {
    activeProfile = { ...incoming.profile };
    writeStoredProfile(activeProfile, incoming.sourceHash);
    return {
      profile: { ...activeProfile },
      fromUrl: true,
      changed: stored?.sourceHash !== incoming.sourceHash
    };
  }
  activeProfile = stored ? sanitizeProfile(stored) : { ...EMPTY_PROFILE };
  return { profile: { ...activeProfile }, fromUrl: false, changed: false };
}

export function getProfile() {
  return { ...activeProfile };
}

export function saveProfile(draft = {}) {
  activeProfile = sanitizeProfile(draft);
  const sourceHash = profileHash(activeProfile);
  writeStoredProfile(activeProfile, sourceHash);
  return { ...activeProfile };
}

export function setRecipientName(name) {
  const cleaned = cleanName(name);
  if (!cleaned) return '';
  if (!activeProfile.to) {
    activeProfile = { ...activeProfile, to: cleaned };
    writeStoredProfile(activeProfile);
  }
  return cleaned;
}

export function getRecipient(state) {
  return cleanName(state?.recipientName || activeProfile.to || '');
}

export function getDisplayRecipient(state, fallback = '特别的你') {
  if (state?.stolen && !state?.done?.marketing) return '_ _ _ _';
  return getRecipient(state) || fallback;
}

export function hasCustomSender(state) {
  return Boolean(cleanName(state?.senderName || activeProfile.from || ''));
}

export function getSender(state, fallback = '送礼物的那个人') {
  return cleanName(state?.senderName || activeProfile.from || '') || fallback;
}

export function buildPostcardParagraphs(state) {
  const recipient = getRecipient(state) || '亲爱的你';
  return [
    `${recipient}，圣诞快乐！`,
    '本来只是想把一句祝福送给你，没想到绕了这么远的路。',
    '不过，能和你一起收拾行李、追赶圣诞老人、弹完一首歌，再把这场小小的混乱变好，好像也很值得。',
    '那张相识时的 BINGO，让我有了认识你的机会。',
    '愿你的新一年，有想去的地方，有喜欢的旋律，有被认真回应的心愿。也愿未来的故事里，我们还可以一起闯关。',
    '希望以后还有机会一起玩 BINGO，说不定哪天就把这张卡全连起来了。',
    '这一次，名字写对了，祝福也终于送到你手里。♡'
  ];
}

function defaultConfessionText(recipient, sender) {
  return [
    `亲爱的 ${recipient}：`,
    '',
    '感谢你能游玩到这里！',
    '',
    '其实，我一直想把这份心意用一种不太一样的方式交给你。每次遇见你，空气都会悄悄变得安静一点，仿佛千禧年的像素星光一齐落在了屏幕中央。',
    '',
    'There are billions of people on the planet.',
    '我们每天都会遇见很多人，也会与许多人擦肩而过。很难解释为什么偏偏是某个人，会让自己忍不住多看一眼，会让一个普通的瞬间变得不可复制。对我来说，那个人就是你。',
    '',
    '这个小小的网站没有做得很「现代」，因为有些认真的喜欢，适合用笨拙又诚恳的方式一点点藏进菜单、音乐、BINGO 迷宫和三个不同的结局里。',
    '',
    '我希望你能够一直去做自己热爱的事情，去唱歌，去探索想去的地方，去成为自己想成为的人。即使未来的道路和想象中不完全一样，也没有关系。',
    '如果某天觉得累了，你不必时时刻刻都表现得坚强。可以有自己的空间，可以什么都不做，只是安静地休息一下。我愿意陪你一起面对那些并不容易的小问题——两个人分担的世界，总会显得温柔一点。',
    '',
    '我不想给你太多压力——只是希望在明年的今天，以及往后每一个下雪或不下雪的圣诞夜，还能为你点亮一盏小小的像素灯，把祝福亲手送到你面前。',
    '',
    '圣诞快乐，愿你永远被温柔以待。',
    '',
    sender
  ].join('\n');
}

export function getConfessionLetter(state) {
  const recipient = getRecipient(state) || '特别的你';
  const sender = getSender(state, '想陪你过圣诞的人');
  let text;
  if (activeProfile.msg) {
    const groups = activeProfile.msg
      .split(/\n{2,}/)
      .map((g) => g.split('\n').map((l) => l.trim()).filter(Boolean))
      .filter((g) => g.length);
    const firstLine = groups[0]?.[0] || '';
    const hasGreeting =
      firstLine.includes(recipient) ||
      /^亲爱的|^Dear\b|^To\b/i.test(firstLine);
    if (!hasGreeting) groups.unshift([`亲爱的 ${recipient}：`]);
    const lastLine = groups.at(-1)?.at(-1) || '';
    if (lastLine !== sender) groups.push([sender]);
    text = groups.map((g) => g.join('\n')).join('\n\n');
  } else {
    text = defaultConfessionText(recipient, sender);
  }
  const paragraphs = text.split('\n').filter(Boolean);
  const sectionStarts = text
    .split(/\n{2,}/)
    .reduce((starts, group) => {
      starts.push((starts.at(-1) ?? 0) + group.split('\n').filter(Boolean).length);
      return starts;
    }, [0])
    .slice(1, -1);
  return { text, paragraphs, sectionStarts };
}

export function getContactUrl() {
  return cleanContactUrl(activeProfile.contact);
}

export function getContactLabel(url = getContactUrl()) {
  if (!url) return '';
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (host.includes('instagram.com')) return 'Instagram · 私信回应 ↗';
    if (host.includes('t.me')) return 'Telegram · 私信回应 ↗';
    if (host.includes('x.com') || host.includes('twitter.com')) return 'X · 私信回应 ↗';
    if (host.includes('github.com')) return 'GitHub · 去看看 ↗';
  } catch {}
  return '悄悄回应这份心意 ↗';
}

function parseMonthDay(raw) {
  const text = String(raw ?? '').normalize('NFKC').replace(/\s+/g, '');
  let m = text.match(/^(?:\d{4}[\/.-])?(\d{1,2})(?:月|[\/.-])(\d{1,2})(?:日|号)?$/);
  if (m) {
    const month = Number(m[1]);
    const day = Number(m[2]);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) return [month, day];
  }
  m = text.match(/^(\d{2})(\d{2})$/);
  if (m) {
    const month = Number(m[1]);
    const day = Number(m[2]);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) return [month, day];
  }
  m = text.match(/^(\d{1})(\d{2})$/);
  if (m) {
    const month = Number(m[1]);
    const day = Number(m[2]);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) return [month, day];
  }
  return null;
}

export function matchesBirthday(value) {
  const inputRaw = String(value ?? '').normalize('NFKC').trim();
  if (!inputRaw) return false;
  const targetRaw = activeProfile.bday || '12月25日';
  const inputMd = parseMonthDay(inputRaw);
  const targetMd = parseMonthDay(targetRaw);
  if (inputMd && targetMd) {
    return inputMd[0] === targetMd[0] && inputMd[1] === targetMd[1];
  }
  return inputRaw.toLowerCase() === targetRaw.normalize('NFKC').trim().toLowerCase();
}

export function getBirthdayHint() {
  return activeProfile.bday ? '专属暗号日期' : '圣诞节是几月几日？（12月25日）';
}

export function buildShareUrl(
  draft = {},
  { baseHref = globalThis.location?.href || 'http://127.0.0.1:8765/', compact = true } = {}
) {
  const clean = sanitizeProfile(draft);
  const url = new URL(baseHref);
  for (const key of ['c', 'to', 'from', 'msg', 'contact', 'bday', 'recover']) {
    url.searchParams.delete(key);
  }
  url.hash = '';
  const payload = {};
  for (const key of ['to', 'from', 'msg', 'contact', 'bday']) {
    if (clean[key]) payload[key] = clean[key];
  }
  if (Object.keys(payload).length) {
    if (compact) {
      url.searchParams.set('c', encodePayload(payload));
    } else {
      for (const [k, v] of Object.entries(payload)) url.searchParams.set(k, v);
    }
  }
  return url.toString();
}
