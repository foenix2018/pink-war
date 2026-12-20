// Display designation only. The saved enemy form remains "spectre"; SP-09 is a different unit.
export const OT01_CODE='OT-01';
export const OT01_TITLE='Ombre traqueuse 01';
export const OT01_DISPLAY=OT01_CODE+' · '+OT01_TITLE;
const legacy=/^(?:spectre\s+)?k[\s\u2010-\u2015-]*0?9(?:\s*\/\s*ombre traqueuse(?:\s+01)?)?$/i;
const current=/^ot[\s\u2010-\u2015-]*01(?:\s*[·/]\s*ombre traqueuse 01)?$/i;
export const isOT01Designation=(value)=>typeof value==='string'&&(legacy.test(value.trim())||current.test(value.trim()));
export const canonicalOT01Name=(value)=>isOT01Designation(value)?OT01_CODE:value;
