// Fixed dimensions within the 0.84 × 0.76 m station collider. The kit has no gameplay state of its own.
const banks=[
 [['BORDEREAUX','registre'],['VOIES POSTALES','plan'],['SAS DU QUAI','sas']],
 [['TRI DES ENVOIS','registre'],['AIGUILLAGE','plan'],['SAS DU TRI','sas']],
 [['CONVOYEUR','plan'],['CIRCUIT RETOURS','plan'],['TRAPPE TECHNIQUE','sas']],
 [['REGISTRES','registre'],['POSTE DE GARDE','plan'],['CABINE MARA','sas']],
 [['RELÈVE','registre'],['CANAL AEGIS','plan'],['SORTIE DU DÉPÔT','sas']]
];
const signed=(title,style,tag,accent)=>Object.freeze({title,style,tag,accent});
const sectors=banks.map(row=>Object.freeze(Object.fromEntries(row.map(([title,style],i)=>[
 'ABX'[i],signed(title,style,['01','02','03'][i],['#ffbb7e','#9bd4ed','#a3e6c6'][i])
]))));
const auxiliary=Object.freeze({
 P:signed('DOSSIER','preuve','DOC','#ebdbb7'),
 L:signed('ÉCLAIRAGE','courant','ELEC','#73e0eb')
});
export function i2StationSpec(sector,key){
 return Object.hasOwn(auxiliary,key)?auxiliary[key]:sectors[sector]?.[key];
}
export function i2StationState({k,used},next,off){
 return used?'done':k===next?'active':k==='P'||k==='L'?'optional':off?'sleep':'idle';
}
