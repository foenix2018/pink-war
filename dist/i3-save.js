// Sauvegarde de l'Interlude III, par personnage : vague atteinte et victoire. Séparée du moteur de l'assaut pour rester légère dans le menu.
export const NB_VAGUES=4;
const CLE=h=>'pink-wars-interlude3-v1-'+(h==='lylu'?'lylu':'ghju');
export function lireI3(h,s=globalThis.localStorage){try{const o=JSON.parse(s?.getItem(CLE(h))??'null');return {vague:o?.version===1&&Number.isInteger(o.vague)&&o.vague>=0&&o.vague<NB_VAGUES?o.vague:0,fini:!!(o?.version===1&&o.fini),vu:o?.version===1};}catch{return {vague:0,fini:false,vu:false};}}
export function noterI3(h,etat,s=globalThis.localStorage){try{const a=lireI3(h,s);s?.setItem(CLE(h),JSON.stringify({version:1,vague:etat.vague??a.vague,fini:a.fini||!!etat.fini}));}catch{}}
