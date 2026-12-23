const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const RECIPIENT_SIGNATURE = {column:2,row:3,cx:464,cy:1280,points:'464,1142 604,1280 464,1418 324,1280'};
export function bingoFigureMarkup(src,{large=false,recipientName=''}={}){
  const name = recipientName || 'Della';
  return '<figure class="bingo-paper '+(large?'bingo-paper-large':'')+'"><div class="bingo-paper-image"><img src="'+esc(src)+'" alt="The Gift of the Magi 1905 Keepsake Card"><svg viewBox="0 0 1444 2048" aria-label="Column 2, Row 3: '+esc(name)+' Christmas Eve keepsake stamp"><path class="bingo-travel-path" d="M210 750V1010V1280H464H716"/><g class="recipient-signature-diamond"><polygon points="'+RECIPIENT_SIGNATURE.points+'"/><polygon points="'+RECIPIENT_SIGNATURE.points+'" class="diamond-echo"/></g></svg></div><figcaption>'+(large?'Column 2, Row 3 — '+esc(name)+"'s Christmas Eve keepsake stamp.":'Every snowy step from the $8 flat to Broadway traced this keepsake card.')+'</figcaption></figure>';
}
