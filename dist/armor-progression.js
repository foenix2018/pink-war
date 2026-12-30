// Seven manufactured outfits. `level` is an outfit stage, never a chapter or wave.
export const EXTENDED_JETPACK_SECONDS=10;
export const ARMOR_STAGES=Object.freeze([
 {level:1,id:'technique',module:'chassis',name:'Tissu technique',chapter:1,cost:0,shield:0,resistance:1,shieldResistance:1,addition:'Combinaison technique légère',description:'Tissu souple, casque fermé et protections légères. Saut simple ; les systèmes avancés se fabriquent à l’atelier.'},
 {level:2,id:'ceramique',module:'shield',name:'Céramique',chapter:2,cost:200,shield:60,resistance:.95,shieldResistance:1,addition:'Double saut et bouclier du bras gauche',description:'Coques en céramique anti-impact, double saut par impulsion pneumatique NPS-03 et demi-sphère de protection. Rose pour GHJU, bleue pour LYLU.'},
 {level:3,id:'titane',module:'jetpack',name:'Titane',chapter:5,cost:900,shield:80,resistance:.88,shieldResistance:.95,addition:'Jetpack dorsal NPS-03',description:'Renforts métalliques articulés et réacteurs NPS-03. Maintiens le deuxième appui de saut pour rester jusqu’à deux secondes en l’air. Utilise tes commandes de déplacement pour te diriger.'},
 {level:4,id:'carbonatium',module:'grapple',name:'Carbonatium',chapter:9,cost:1800,shield:100,resistance:.8,shieldResistance:.9,addition:'Grappin du bras gauche · 20 mètres',description:'Composite tressé sombre, treuil et lanceur au poignet. Le grappin rejoint une paroi jusqu’à 20 m ; sauter décroche avec une impulsion.'},
 {level:5,id:'bastion',module:'bastion',name:'Bastion',chapter:15,cost:3000,shield:180,resistance:.5,shieldResistance:.65,jetpackDuration:EXTENDED_JETPACK_SECONDS,addition:'Carbonatium + Kevlar + céramique · protection maximale',description:`Blindage multicouche, épaulières enveloppantes et renforts articulés. Dégâts à la santé réduits de 50 %, dégâts au bouclier réduits de 35 %. Le jetpack NPS-03 offre ${EXTENDED_JETPACK_SECONDS} secondes de vol de base. Toutes les capacités précédentes sont conservées.`},
 // Beyond Bastion (from chapter 17): the Shadow Unit field armour of the key art, in weathered segmented carbon.
 {level:6,id:'ultimate',module:'ultimate',name:'Ultimate Carbon',chapter:17,cost:3500,shield:240,resistance:.4,shieldResistance:.55,jetpackDuration:EXTENDED_JETPACK_SECONDS,addition:'Carbone ultime segmenté · verrouillage de cible en visant',description:`Plaques de carbone ultime segmentées et superposées, épaulières frappées de l’insigne Shadow Unit, harnais de poches et casque à visière teintée, rose pour GHJU, bleue pour LYLU. Bouclier de 240 points, dégâts à la santé réduits de 60 %, au bouclier de 45 %. Le jetpack NPS-03 offre ${EXTENDED_JETPACK_SECONDS} secondes de vol de base. Toutes les capacités précédentes sont conservées. En visant, un carré rouge confirme la cible verrouillée. Tu gardes la commande du tir.`},
 {level:7,id:'astra',module:'ultimate',name:'Astra',chapter:17,cost:0,shield:240,resistance:.4,shieldResistance:.55,jetpackDuration:EXTENDED_JETPACK_SECONDS,addition:'Coques articulées ivoire ou noir brillant · visière ambrée',description:'Septième tenue de combat. Plaques ivoire ou noir brillant sur une combinaison graphite. Le casque associe une visière panoramique ambrée et deux optiques frontales. Astra conserve les capacités et la protection d’Ultimate Carbon.'}
].map(s=>Object.freeze(s)));
export const MAX_SUIT_STAGE=ARMOR_STAGES.length;
export const suitStage=n=>Math.max(1,Math.min(MAX_SUIT_STAGE,Math.floor(Number(n)||1)));
export const suitCapabilities=n=>{const s=suitStage(n);return{doubleJump:s>=2,shield:s>=2,jetpack:s>=3,grapple:s>=4,ultimate:s>=6,arc:s>=6};};
// Missions à largage : on arrive en chute libre, les réacteurs dorsaux freinent. Une tenue sans jetpack y est interdite ;
// sans tenue 3 fabriquée, AEGIS en prête une pour la mission (le profil et la forge ne changent pas).
export const DROP_LEVELS=Object.freeze([19]);
export const JETPACK_STAGE=ARMOR_STAGES.find(s=>suitCapabilities(s.level).jetpack).level;
export const missionMinimumSuit=level=>DROP_LEVELS.includes(Number(level))?JETPACK_STAGE:1;
// Arena waves (no forge profile): the first five stages follow the wave, Ultimate Carbon from wave 17 like the campaign.
export const waveSuitStage=w=>{w=Math.max(1,Math.floor(Number(w)||1));return w>=ARMOR_STAGES[5].chapter?6:Math.min(5,w);};
