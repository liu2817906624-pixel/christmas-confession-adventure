export const PROFILE_STORAGE_KEY = 'magi-christmas-profile-v2';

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

export function getDisplayRecipient(state, fallback = 'Della') {
  if (state?.stolen && !state?.done?.marketing) return '_ _ _ _';
  return getRecipient(state) || fallback;
}

export function hasCustomSender(state) {
  return Boolean(cleanName(state?.senderName || activeProfile.from || ''));
}

export function getSender(state, fallback = 'Jim') {
  return cleanName(state?.senderName || activeProfile.from || '') || fallback;
}

export function buildPostcardParagraphs(state) {
  const recipient = getRecipient(state) || 'Della';
  return [
    `Merry Christmas, ${recipient}.`,
    'After counting every penny and hurrying down snowy Broadway, our gifts sit side by side by the hearth.',
    'The platinum chain awaits a watch; the jeweled combs await long chestnut hair.',
    'Yet what we traded proves the oldest Magi truth: love outlasts every price tag. ♡'
  ];
}

function defaultConfessionText(recipient, sender) {
  return [
    `Dear ${recipient},`,
    '',
    'Merry Christmas from our little $8 flat above Broadway.',
    '',
    'You traded your cascading chestnut hair for twenty dollars to buy the platinum fob chain my watch deserved. Yet I parted with that very gold heirloom so the jeweled tortoise-shell combs you admired could finally be yours.',
    '',
    'Tonight neither gift can be worn—and still, nothing could shine brighter. Like the wise Magi of old, we wrapped our dearest treasures in quiet devotion, without asking what the market might charge.',
    '',
    'Set the chops on the hearth and keep the music box softly turning. May every winter ahead find us warm, honest, and gladly together.',
    '',
    sender
  ].join('\n');
}

export function getConfessionLetter(state) {
  const recipient = getRecipient(state) || 'Della';
  const sender = getSender(state, 'Jim');
  let text;
  if (activeProfile.msg) {
    const groups = activeProfile.msg
      .split(/\n{2,}/)
      .map((g) => g.split('\n').map((l) => l.trim()).filter(Boolean))
      .filter((g) => g.length);
    const firstLine = groups[0]?.[0] || '';
    const hasGreeting =
      firstLine.includes(recipient) ||
      /^Dear\b|^To\b/i.test(firstLine);
    if (!hasGreeting) groups.unshift([`Dear ${recipient},`]);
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
    if (host.includes('instagram.com')) return 'Reply on Instagram ↗';
    if (host.includes('t.me')) return 'Reply on Telegram ↗';
    if (host.includes('x.com') || host.includes('twitter.com')) return 'Reply on X ↗';
    if (host.includes('github.com')) return 'Visit on GitHub ↗';
  } catch {}
  return 'Send a Quiet Reply ↗';
}

function parseMonthDay(raw) {
  const text = String(raw ?? '').normalize('NFKC').trim();
  const months = { jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12 };
  const wordMatch = text.match(/^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s*(\d{1,2})$/i);
  if (wordMatch) {
    const day = Number(wordMatch[2]);
    if (day >= 1 && day <= 31) return [months[wordMatch[1].slice(0,3).toLowerCase()], day];
  }
  const compact = text.replace(/\s+/g, '');
  let m = compact.match(/^(?:\d{4}[\/.-])?(\d{1,2})[\/.-](\d{1,2})$/);
  if (m) {
    const month = Number(m[1]), day = Number(m[2]);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) return [month, day];
  }
  m = compact.match(/^(\d{2})(\d{2})$/);
  if (m) {
    const month = Number(m[1]), day = Number(m[2]);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) return [month, day];
  }
  return null;
}

export function matchesBirthday(value) {
  const inputRaw = String(value ?? '').normalize('NFKC').trim();
  if (!inputRaw) return false;
  const targetRaw = activeProfile.bday || '12/25';
  const inputMd = parseMonthDay(inputRaw);
  const targetMd = parseMonthDay(targetRaw);
  if (inputMd && targetMd) return inputMd[0] === targetMd[0] && inputMd[1] === targetMd[1];
  return inputRaw.toLowerCase() === targetRaw.normalize('NFKC').trim().toLowerCase();
}

export function getBirthdayHint() {
  return activeProfile.bday ? 'Special keepsake date' : 'Christmas Day (Dec 25)';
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
    if (compact) url.searchParams.set('c', encodePayload(payload));
    else for (const [k, v] of Object.entries(payload)) url.searchParams.set(k, v);
  }
  return url.toString();
}
