import {getConfessionLetter,getContactUrl} from './confession-config.mjs?v=61';

const DEFAULT_LETTER=getConfessionLetter({});
export const TRUE_LETTER_TEXT=DEFAULT_LETTER.text;
export const TRUE_LETTER_PARAGRAPHS=DEFAULT_LETTER.paragraphs;
export const TRUE_LETTER_CONTACT=getContactUrl();
export const TRUE_LETTER_SECTION_STARTS=DEFAULT_LETTER.sectionStarts;
export {getConfessionLetter,getContactUrl};
