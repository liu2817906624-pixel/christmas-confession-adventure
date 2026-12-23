const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function christmasEnvelope({hasEndings,opened,recipientName=''}){
 const labelName=recipientName||'你';
 const engName=recipientName||'You';
 const stateClass=hasEndings?(opened?'letter-unsealed':'letter-sealed-ready'):'';
 return `<div class="gift-scene christmas-mail ${hasEndings?(opened?'gift-scene-unsealed':'gift-scene-unlock-ready'):''}">
   <div class="mail-collage" aria-hidden="true">
    <span class="mail-backing paper-forest"></span>
    <span class="mail-backing paper-vellum"></span>
    <img class="mail-foliage" src="assets/wreath.gif" alt="" loading="lazy">
    <img class="mail-bauble" src="assets/red-silver.gif" alt="" loading="lazy">
   </div>
   <button type="button" class="envelope ${stateClass}" id="open-envelope" aria-label="打开给 ${esc(labelName)} 的${hasEndings?'最后一封信':'圣诞来信'}">
    <span class="mail-shell" aria-hidden="true"></span>
    <span class="mail-flap" aria-hidden="true"></span>
    ${hasEndings?`<span class="envelope-letter">
     <i>Dear ${esc(engName)},</i>
     <b>还有一些话，想对你说。</b>
     <span class="letter-keepsake-stamps" aria-hidden="true">
      <img data-keepsake="normal" src="assets/art16/crystal.svg" alt="">
      <img data-keepsake="horror" src="assets/art16/blood-moon.svg" alt="">
      <img data-keepsake="snow" src="assets/art16/snowflake.svg" alt="">
     </span>
    </span>`:''}
    <span class="mail-pocket" aria-hidden="true"></span>
    <span class="mail-pocket-seam" aria-hidden="true"></span>
    <span class="mail-seal" aria-hidden="true"></span>
    <span class="mail-stamp" aria-hidden="true"></span>
    <span class="mail-postmark" aria-hidden="true"><span>DEC<br>25</span></span>
    <span class="envelope-address">To <strong>${esc(engName)}</strong>, with love</span>
   </button>
  </div>`;
}
