const entries=(rows,make)=>Object.fromEntries(rows.map((row,index)=>[row[0],Object.freeze(make(row,index))]));
const progression=(index,plan)=>index<4?plan:index<8?'usinage-nano':'assemblage-fin';
const cost=(index,base)=>base+15*index;
const pct=(factor,unit)=>`${factor<1?'−':'+'}${Math.abs(Math.round((factor-1)*100))} % ${unit}`;

export const MODULE_FAMILIES=Object.freeze({
 laser:{name:'Lasers',label:'Émetteur',standard:'Sans émetteur'},
 optic:{name:'Viseurs',label:'Viseur',standard:'Viseur d’origine'},
 barrel:{name:'Canons',label:'Canon',standard:'Canon d’origine'},
 magazine:{name:'Chargeurs',label:'Chargeur',standard:'Chargeur standard'},
 suit:{name:'Tenues',label:'Module de tenue',standard:'Sans module'}
});

const laser=entries([
 ['laser-ambre','Sillage ambre',0xffb76b,.96,.28],
 ['laser-cyan','Balise cyan',0x69e9ff,.94,.33],
 ['laser-rose','Fil rose',0xff69ac,.92,.29],
 ['laser-vert','Trace verte',0x87edb3,.91,.38],
 ['laser-violet','Prisme violet',0xb7a3ff,.9,.42],
 ['laser-bleu','Guide azur',0x6199ff,.88,.36],
 ['laser-corail','Guide corail',0xff807d,.86,.46],
 ['laser-or','Focale or',0xefd86e,.84,.39],
 ['laser-blanc','Spectre blanc',0xdce9ff,.82,.48],
 ['laser-glace','Ligne polaire',0x84f5ee,.8,.44]
],([,label,color,spread,beam],i)=>({label,color,spread,beam,plan:progression(i,'emetteurs'),cost:cost(i,45),detail:pct(spread,'dispersion')}));

const optic=entries([
 ['reflex','Reflex S-1',1.2,'dot',0xff675e,.024],
 ['survey','Lunette Survey ×3',3,'range',0xffcf9a,.025],
 ['optic-croix','Croix claire',1.35,'cross',0xa8efff,.027],
 ['optic-anneau','Cercle Halo',1.45,'ring',0x87edb3,.028],
 ['optic-chevron','Chevron M-2',1.6,'chevron',0xffc478,.027],
 ['optic-duplex','Duplex Vesper',2,'duplex',0xd8eaff,.028],
 ['optic-losange','Prisme Helix',2.2,'diamond',0x84f5ee,.029],
 ['optic-trident','Trident',2.4,'trident',0xff7cb3,.029],
 ['optic-crochets','Cadre AEGIS',2.7,'bracket',0xb7a3ff,.028],
 ['optic-scission','Scission longue',3.4,'split',0xffca6f,.027]
],([,label,magnification,reticle,color,radius],i)=>({
 label,magnification,reticle,color,radius,plan:progression(i,'stabilisateur'),cost:i<2?0:cost(i,55),
 detail:`Grossissement ×${String(magnification).replace('.',',')}`
}));

const barrel=entries([
 ['canon-court','Douille compacte',1.04,1.04,.031,0x88c8de],
 ['canon-stable','Manchon stabilisé',1.06,1.07,.043,0xaecfec],
 ['canon-allonge','Allonge à ailettes',1.08,1.09,.055,0x8fe0bc],
 ['canon-spirale','Collecteur Spiral',1.1,1.11,.064,0xffb783],
 ['canon-iris','Iris céramique',1.12,1.14,.074,0xa3dbee],
 ['canon-anode','Anode blindée',1.14,1.17,.085,0xff8dac],
 ['canon-flux','Compresseur de flux',1.16,1.2,.093,0x9baeff],
 ['canon-rail','Double rail',1.18,1.23,.104,0x9cfbe6],
 ['canon-lentille','Lentille Janus',1.2,1.27,.112,0xffc67c],
 ['canon-bastion','Bastion axial',1.23,1.32,.126,0xffe6aa]
],([,label,damage,interval,length,color],i)=>({
 label,damage,interval,length,color,plan:progression(i,'canons'),cost:cost(i,70),
 detail:`${pct(damage,'dégâts')} · ${pct(interval,'intervalle de tir')}`
}));

const magazine=entries([
 ['extended','Cellule de réserve',1.25,1,0x65c1bb],
 ['chargeur-rapide','Cellule rapide',1,.84,0x83c5ff],
 ['chargeur-biflux','Cellule biflux',1.12,.94,0x85e2a5],
 ['chargeur-compresse','Cellule comprimée',1.3,1.1,0xffae7d],
 ['chargeur-rotor','Rotor allégé',.92,.76,0xdcda8d],
 ['chargeur-double','Double réserve',1.4,1.16,0xc0adff],
 ['chargeur-pont','Pont conducteur',1.18,.88,0xff83ac],
 ['chargeur-couronne','Couronne tampon',1.48,1.22,0x7ae1ee],
 ['chargeur-relais','Relais AEGIS',1.22,.81,0xd4e7fc],
 ['chargeur-cascade','Cascade haute densité',1.6,1.28,0xffce81]
],([,label,capacity,reload,color],i)=>({
 label,capacity,reload,color,plan:progression(i,'matrice'),cost:i===0?0:cost(i,55),
 detail:[capacity!==1&&pct(capacity,'capacité'),reload!==1&&pct(reload,'temps de recharge')].filter(Boolean).join(' · ')
}));

export const SUIT_MODULES=Object.freeze(entries([
 ['tenue-semant','Semelles amorties',1,'movement',1.04,'vitesse',0x8ddff2],
 ['tenue-trame','Trame d’absorption',1,'armor',.94,'dégâts à la santé',0xe8c095],
 ['tenue-relai','Relais de bouclier',2,'shieldRate',1.16,'vitesse de recharge',0x94e4ff],
 ['tenue-cellule','Cellule de protection',2,'shieldBonus',12,'points de bouclier',0xff8cbd],
 ['tenue-flexion','Servos souples',2,'movement',1.07,'vitesse',0x9be2a9],
 ['tenue-maillage','Maillage multicouche',3,'armor',.9,'dégâts à la santé',0xb8a5fc],
 ['tenue-condensat','Condensateur dense',3,'shieldBonus',20,'points de bouclier',0x8cbcff],
 ['tenue-recycleur','Recycleur à boucle',4,'shieldRate',1.27,'vitesse de recharge',0x73ecde],
 ['tenue-exoservo','Exoservos légers',4,'movement',1.11,'vitesse',0xe9f28f],
 ['tenue-rempart','Maille rempart',5,'armor',.85,'dégâts à la santé',0xffad82]
],([,label,minStage,stat,value,unit,color],i)=>({
 label,minStage,stat,value,color,plan:progression(i,'modules-tenue'),cost:cost(i,85),
 detail:stat==='shieldBonus'?`+${value} ${unit}`:pct(value,unit)
})));

// Existing saves keep their original, plan-gated variants. The five workshop
// families retain their ten new or inherited designs alongside these two options.
const legacyPrism=Object.freeze({
 label:'Prisme AEGIS',detail:'Équilibre champ / détail · ×1,8',plan:'recycleur',blueprint:'recycleur',
 cost:0,magnification:1.8,radius:.027,eyeRelief:.28,color:0x9fe0ff,reticle:'diamond',thumbnail:'prism.svg'
});
const legacyPulse=Object.freeze({
 label:'Cellule Impulsion',detail:'Capacité −20 % · recharge −26 %',plan:'capaciteur',blueprint:'capaciteur',
 cost:0,capacity:.8,reload:.74,capacityScale:.8,reloadScale:.74,color:0x68d8f6,thumbnail:'pulse.svg'
});
for(const [id,p] of Object.entries(optic))optic[id]=Object.freeze({...p,eyeRelief:p.magnification>=2?.30:.26,
 ...(id==='reflex'||id==='survey'?{blueprint:'stabilisateur',thumbnail:id+'.webp'}:{})});
for(const [id,p] of Object.entries(magazine))magazine[id]=Object.freeze({...p,capacityScale:p.capacity,reloadScale:p.reload,
 ...(id==='extended'?{blueprint:'matrice',thumbnail:'extended.webp',reload:1.12,reloadScale:1.12,detail:'Capacité +25 % · recharge +12 %'}:{})});
optic.prism=legacyPrism;magazine.pulse=legacyPulse;

const withStandard=(kind,parts)=>Object.freeze({standard:Object.freeze({label:MODULE_FAMILIES[kind].standard}),...parts});
export const WEAPON_PARTS=Object.freeze({laser:withStandard('laser',laser),optic:withStandard('optic',optic),barrel:withStandard('barrel',barrel),magazine:withStandard('magazine',magazine)});
const opticWeapons=new Set([0,1,2,3,4,8,10]);
const magazineWeapons=new Set([1,2,3,4,8,9,10]);

export function weaponSupportsPart(index,kind){
 if(!Number.isInteger(index)||index<0||index>10||index===5)return false;
 return kind==='optic'?opticWeapons.has(index):kind==='magazine'?magazineWeapons.has(index):kind==='laser'||kind==='barrel';
}
export function normalizeWeaponParts(index,parts,discovered=[],fabricatedModules=[]){
 const result={};
 for(const [kind,catalog] of Object.entries(WEAPON_PARTS)){
  const id=parts?.[kind],part=Object.hasOwn(catalog,id)?catalog[id]:null;
  if(weaponSupportsPart(index,kind)&&part?.plan&&discovered.includes(part.plan)&&(!part.cost||fabricatedModules.includes(id)))result[kind]=id;
 }
 return result;
}
