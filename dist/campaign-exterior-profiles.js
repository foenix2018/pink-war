// Atmosphere and geology are selected by authored chapter, not by device quality.
// The rock treatment only affects visible materials and vertex colors; no positions or colliders change.
const p=(name,geology,sky,cloud,fog,dome,photo,rock,band,strength=.34,rough=.95)=>Object.freeze({
 name,geology,sky:Object.freeze(sky),cloud,fog,dome,photo,rock,band,strength,rough
});
export const CAMPAIGN_EXTERIORS=Object.freeze({
 0:p('Vesper avant la Chute','ardoise urbaine',[0x7292ae,0xadbac8,0xbab9bb,0x596675],0xa7bbc9,0x8496a7,0xf2eee3,.97,0x65727d,[.015,.043,.66]),
 1:p('Aube des ruines','basalte urbain et poussière',[0x69869b,0xb49b8b,0xc0a482,0x5c635f],0xdac6a8,0x80776e,0xffe6ce,.99,0x64635d,[.030,.053,.94]),
 2:p('Bas-niveaux','granulat anthracite',[0x132331,0x304650,0x60757b,0x293d44],0x769ca9,0x394b59,0xd7e9ef,.76,0x4f6168,[.025,.036,1.05]),
 3:p('Ravine du convoi','roche ferrugineuse et gravats',[0x141526,0x33303c,0x896046,0x3c2f35],0x926b71,0x503b41,0xf4ddcc,.89,0x745e54,[.082,.031,.89]),
 4:p('Station JANUS','schiste industriel',[0x121728,0x243447,0x526b7a,0x263645],0x7286a1,0x3c4e65,0xdde8f7,.84,0x525d67,[.027,.073,.92]),
 5:p('Sortie de la Ligne 9','calcaire détrempé',[0x142638,0x344c61,0x71899a,0x303f4b],0xa1b7c8,0x52687d,0xc5dfe8,.82,0x526b75,[.022,.052,.78],.33,.79),
 6:p('Le cœur d’acier','scories et oxyde de fer',[0x443647,0x815e54,0xc79a67,0x6a483d],0xcf9c7d,0x79594e,0xffd5af,.88,0x6d5147,[.068,.022,.91]),
 7:p('La forêt des Sources','granite humide et mousse',[0x253343,0x526556,0xc19675,0x475847],0xc6aa8e,0x59695d,0xe5eddb,.93,0x606a58,[.048,.033,.78],.30,.87),
 8:p('Complexe JANUS','ardoise urbaine au crépuscule',[0x131027,0x382a46,0x705166,0x2e263c],0x906f9b,0x40344f,0xe4cbea,.81,0x585666,[.024,.055,.87]),
 9:p('Jardins suspendus','calcaire et végétation de terrasse',[0x42566c,0x687d8c,0xb0a18b,0x5d686d],0xc5b6b0,0x779181,0xe5ece1,.92,0x859071,[.033,.060,.86]),
 10:p('Couronne HELIX','grès clair et falaises lointaines',[0x3d4768,0x66638e,0xb08489,0x5a4d68],0xbd9fb2,0x7d7695,0xe5def4,.88,0x777e8d,[.021,.062,.76]),
 11:p('La Traversée','granite sombre et faille humide',[0x34304c,0x554966,0x876c83,0x423e54],0xa68fa7,0x625e79,0xd9d3e8,.89,0x586172,[.079,-.034,1.58],.46,.86),
 12:p('La nuit d’ORDRE','basalte gelé',[0x131f3b,0x293855,0x65758e,0x273148],0x8798ba,0x3e4f71,0xbfcfea,.82,0x445470,[.028,.051,1.31],.46,.90),
 13:p('Les vies sous contrôle','pierre grise et poussière urbaine',[0x2b3146,0x53566b,0x918695,0x464553],0xa396aa,0x646575,0xd8d2e8,.88,0x6c6773,[.045,.019,.88],.37,.96),
 14:p('Massif de la convergence','schiste bleu, arêtes sèches',[0x1b2c4c,0x414f6a,0x857991,0x414a60],0xa39ab2,0x4a556d,0xd5d9ef,.91,0x4a5b74,[.066,-.037,1.47],.53,.91),
 15:p('Massif PINK','schiste alpin noir et neige dans les creux',[0x232339,0x4c3a59,0x8e6277,0x444155],0xb789a3,0x5d5569,0xc1b1cf,.92,0x3d4d62,[.113,-.066,1.90],.59,.88),
 16:p('Laboratoire oublié','schiste verdâtre et moraine',[0x233d4a,0x425c65,0x818e86,0x435760],0x9caea8,0x546d6b,0xd0e5e3,.90,0x546967,[.031,.106,1.33],.48,.93),
 17:p('Le soulèvement','pierre de Paris mouillée sous ciel couvert',[0x4a5058,0x777c85,0xa9a8a4,0x5b5e63],0xb9b8b3,0x8a8c90,0xf6f3ee,.96,0x77726b,[.091,.033,1.11],.50,.97),
 18:p('Approches du cœur','gneiss froid à filons clairs',[0x1b2d42,0x365660,0x79989c,0x394f59],0x97aeb6,0x4a6975,0xc3e6ee,.87,0x506473,[.071,-.081,1.78],.54,.91),
 19:p('Complexe ORDRE','basalte violet sous lune rouge',[0x1e162e,0x45304d,0x83536c,0x362b47],0xa97894,0x42374e,0xdfb1c8,.83,0x503f55,[.078,.086,1.28],.47,.96),
 20:p('Dernière veille','schiste et cendres avant l’aube',[0x222a45,0x514f68,0x988293,0x45495f],0xbea6b0,0x585a73,0xd9cff0,.93,0x645e73,[.047,-.093,1.20],.45,.95),
});

export const RECONSTRUCTION_EXTERIOR=p('Premier matin','poussière claire sur Vesper',[0x6a728b,0xbe9aa0,0xe6b8a0,0x8f797c],0xe8c5ac,0xb79ca6,0xffe6d9,.98,0x918075,[.026,.041,.88],.31,.96);
export function applyExteriorAtmosphere(T,scene,chapter,{sky=null,photo=false,baseIntensity=1,fog=true}={}){
 const q=chapter==='epilogue'?RECONSTRUCTION_EXTERIOR:CAMPAIGN_EXTERIORS[chapter];
 if(fog&&scene.fog?.color&&!photo)scene.fog.color.lerp(new T.Color(q.fog),.47);
 if(scene.background?.isColor&&!photo)scene.background.lerp(new T.Color(q.sky[0]),.41);
 if(sky?.material?.color)sky.material.color.setHex(q.dome);
 else if(photo)scene.backgroundIntensity=baseIntensity*q.photo;
 return q;
}

export function gradeExteriorRock(T,chapter,...materials){
 const q=CAMPAIGN_EXTERIORS[chapter],color=new T.Color(q.rock);
 for(const m of new Set(materials.filter(Boolean))){
  if(!m.color)continue;
  m.color.lerp(color,q.strength);
  if('roughness' in m)m.roughness=(m.roughness??1)*.34+q.rough*.66;
 }
}

// World-anchored bedding bands only on exterior shoulders, not on walkable paths.
// Colors are linear because they are Three.js vertex colors. Heights and UVs remain unchanged.
export function createBeddingGrade(T,chapter){
 const q=CAMPAIGN_EXTERIORS[chapter],tone=new T.Color(q.rock),scratch=new T.Color();
 const [a,b,lift]=q.band;
 return (color,x,y,z,open)=>{
  scratch.copy(color);
  if(!open)return scratch;
  const phase=x*a+z*b+y*lift+Math.sin(x*.024-z*.017)*.9+Math.sin(z*.043)*.44;
  const layering=.50+.32*Math.sin(phase)+.12*Math.sin(phase*2.7+.3);
  const ledge=.5+.5*Math.sin(x*.031+Math.cos(z*.035)*2.1);
  // Retain at least half the authored tone (snow, scree, wet tarmac remain recognisable).
  return scratch.lerp(tone,q.strength*(.38+layering*.37)).multiplyScalar(.77+layering*.39+ledge*.12);
 };
}
