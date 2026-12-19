// Authored encounters only, not routine elites, survival waves or holograms.
const authored=[
 ['cerbere-creuset',1,'CERBÈRE-Ω',450],
 ['portique-bs01',4,'GARDIEN DE PORTIQUE BS01',500],
 ['cerbere-ligne9',5,'CERBÈRE-Ω',650],
 ['traqueur-alpha',5,'TRAQUEUR ALPHA',500],
 ['n08',6,'N-08 · UNITÉ EXPÉRIMENTALE',525],
 ['sy05',7,'SY-05 · UNITÉ EXPÉRIMENTALE',550],
 ['janus',8,'JANUS · GARDIEN DE SUPERVISION',650],
 ['bastion-rx',10,'BASTION-RX',1000],
 ['nyx9',15,'NYX-9',1250],
 ['gardien-directoire',17,'GARDIEN DU DIRECTOIRE',800],
 ['sentinelle-helix',18,'SENTINELLE HELIX',850],
 ['gardien-noyau',19,'ORDRE — GARDIEN DU NOYAU',900],
 ['sentinelle-se04-n19',19,'SENTINELLE SE-04',650],
 ['sentinelle-se03-n19',19,'SENTINELLE SE-03',650],
 ['dernier-gardien',20,'DERNIER GARDIEN ORDRE',900],
 ['convergence-prime',20,'CONVERGENCE PRIME',2000],
];
export const BOSS_NANO_REWARDS=Object.freeze(Object.fromEntries(authored.map(([id,level,name,value])=>[
 id,Object.freeze({id,level,name,value})
])));
export function bossNanoReward(id){
 return Object.hasOwn(BOSS_NANO_REWARDS,id)?BOSS_NANO_REWARDS[id]:null;
}
export function normalizeBossNanoReceipts(value){
 if(!Array.isArray(value))return[];
 return [...new Set(value.filter(id=>typeof id==='string'&&bossNanoReward(id)))];
}
export function bossNanoForEnemy(level,enemy){
 if(enemy?.bossRewardId){const boss=bossNanoReward(enemy.bossRewardId);return boss?.level===level?boss:null;}
 // The standalone greenhouse shares Cerbère's old display name; only an
 // explicitly tagged Creuset actor can claim the new campaign payout.
 if(level===1||typeof enemy?.boss!=='string')return null;
 const name=enemy.boss.trim().toUpperCase();
 return Object.values(BOSS_NANO_REWARDS).find(b=>b.level===level&&b.name===name)??null;
}
