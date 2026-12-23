const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function christmasEnvelope({hasEndings,opened,recipientName=''}){
  const engName = recipientName || 'Della';
  const stateClass = hasEndings ? (opened?'letter-unsealed':'letter-sealed-ready') : '';
  return `<div class="gift-scene christmas-mail ${hasEndings?(opened?'gift-scene-unsealed':'gift-scene-unlock-ready'):''}">
   <div class="mail-collage" aria-hidden="true">
    <span class="mail-backing paper-forest"></span>
    <span class="mail-backing paper-vellum"></span>
    <img class="mail-foliage" src="assets/wreath.gif" alt="" loading="lazy">
    <img class="mail-bauble" src="assets/red-silver.gif" alt="" loading="lazy">
   </div>
   <button type="button" class="envelope ${stateClass}" id="open-envelope" aria-label="Open Christmas Eve letter for ${esc(engName)}">
    <span class="mail-shell" aria-hidden="true"></span>
    <span class="mail-flap" aria-hidden="true"></span>
    ${hasEndings?`<span class="envelope-letter">
     <i>Dear ${esc(engName)},</i>
     <b>Your Christmas Eve letter is here.</b>
     <span class="letter-keepsake-stamps" aria-hidden="true">
      <img data-keepsake="normal" src="assets/art16/crystal.svg" alt="">
     </span>
    </span>`:''}
    <span class="mail-pocket" aria-hidden="true"></span>
    <span class="mail-pocket-seam" aria-hidden="true"></span>
    <span class="mail-seal" aria-hidden="true"></span>
    <span class="mail-stamp" aria-hidden="true"></span>
    <span class="mail-postmark" aria-hidden="true"><span>DEC<br>24</span></span>
    <span class="envelope-address">To <strong>${esc(engName)}</strong>, with love</span>
   </button>
  </div>`;
}
