const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const RECIPIENT_SIGNATURE={column:2,row:3,cx:464,cy:1280,points:'464,1142 604,1280 464,1418 324,1280'};
export function bingoFigureMarkup(src,{large=false,recipientName=''}={}){
 const name=recipientName||'你';
 return '<figure class="bingo-paper '+(large?'bingo-paper-large':'')+'"><div class="bingo-paper-image"><img src="'+esc(src)+'" alt="像素复古圣诞 BINGO 卡片"><svg viewBox="0 0 1444 2048" aria-label="第二列第三行：'+esc(name)+'的标记"><path class="bingo-travel-path" d="M210 750V1010V1280H464H716"/><g class="recipient-signature-diamond"><polygon points="'+RECIPIENT_SIGNATURE.points+'"/><polygon points="'+RECIPIENT_SIGNATURE.points+'" class="diamond-echo"/></g></svg></div><figcaption>'+(large?'第二列，第三行。这里，是 '+esc(name)+' 留下的水晶印记。':'我们走过的迷宫，原来就是这张 BINGO 卡片。')+'</figcaption></figure>';
}
