// Chapitre 18, « Le prix de la liberté » : assemble les zones calculées dans Blender (m18-rendu.js),
// le ciel d'aube, la porte du cœur et la lumière qui suit les personnages de zone en zone.
import {createM18Rendu} from './m18-rendu.js';
import {CORE_ACCESS} from './m18bis-layout.js';
// Zones dans l'ordre du parcours ; `fin` = cote z où l'on passe à la suivante.
// `sol` : direction, teinte et force de la lumière principale reçue par les personnages.
export const M18_ZONES=[
 {id:'ext',fin:-34.9,sol:[-.77,.42,.59,0xffc795,2.3],ciel:true},
 {id:'janus',fin:-52.9,sol:[-.55,.95,.35,0xffe2c4,1.25],ciel:true},
 {id:'archives',fin:-78.12,sol:[-.5,1,.3,0xffe8d0,1.1],ciel:true},
 {id:'bunker',fin:-102.72,sol:[.12,1,.18,0xfff0dc,.85]},
 {id:'chambre',fin:-119.16,sol:[.15,1,.2,0xfff0e0,1]},
 {id:'separation',fin:-144.1,sol:[-.2,1,.2,0xe6eeff,1]},
 {id:'puits',fin:-169.1,sol:[.1,1,.35,0xc9dcff,1]},
 {id:'ancrages',fin:-188.45,sol:[.2,1,.25,0xf2ecff,.95]},
 {id:'coeur',fin:-Infinity,sol:[-.6,.75,.6,0xffcfae,1.7],ciel:true},
];
export const m18ZoneAt=z=>{const i=M18_ZONES.findIndex(q=>z>q.fin);return i<0?M18_ZONES.length-1:i;};
// Porte blindée : les vantaux reculent d'abord de 60 cm, puis coulissent (m), départ et arrivée amortis.
// Sans ce recul, leurs coins hauts dépassaient de la façade pendant la course. Ouverts, ils sont dans l'épaisseur du mur.
export const PORTE={milieu:9.6,course:6,recul:.6,demiPassage:2.4};
const doux=t=>{const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u);};
export const porteRecul=v=>PORTE.recul*doux(v/.24);
export const porteOuverture=v=>PORTE.course*doux((v-.14)/.86);
export async function buildM18Blender(T,scene,{compact=false,libre=false}={}){
 const root=new T.Group();root.name='Chapitre 18 / décor Blender';scene.add(root);
 const rendu=createM18Rendu(T,root,{compact});
 const sun=new T.DirectionalLight(0xffc795,2.3),direction={x:-46.2,y:25.2,z:35.4};
 sun.position.set(direction.x,direction.y,direction.z);scene.add(sun);scene.add(sun.target);
 const [ciel]=await Promise.all([new T.TextureLoader().loadAsync(new URL(`./assets/m18/ciel${compact?'-1k':''}.webp`,import.meta.url).href),...M18_ZONES.map(z=>rendu.zone(z.id)),rendu.zone('porte')]);
 ciel.mapping=T.EquirectangularReflectionMapping;ciel.colorSpace=T.SRGBColorSpace;
 scene.fog=null;scene.background=ciel;scene.backgroundIntensity=rendu.ciel;
 const zones=M18_ZONES.map(z=>rendu.zones.get(z.id)),porte=rendu.zones.get('porte');
 // La porte du cœur, seule pièce mobile : deux vantaux tranchés en leur milieu, qui coulissent dans la façade.
 // Chaque maillage est partagé en deux listes de triangles ; les sommets, eux, restent communs.
 const vantaux=[-1,1].map(sens=>{const g=new T.Group();g.name='Blender / vantail '+(sens<0?'gauche':'droit');g.userData.sens=sens;return g;});
 for(const m of [...porte.group.children]){
  const p=m.geometry.attributes.position.array,ids=m.geometry.index.array,cote=[[],[]];
  for(let i=0;i<ids.length;i+=3)cote[p[ids[i]*3]+p[ids[i+1]*3]+p[ids[i+2]*3]<PORTE.milieu*3?0:1].push(ids[i],ids[i+1],ids[i+2]);
  cote.forEach((t,k)=>{if(!t.length)return;const g=new T.BufferGeometry();for(const [n,a] of Object.entries(m.geometry.attributes))g.setAttribute(n,a);g.setIndex(t);
   const v=new T.Mesh(g,m.material);v.name=m.name;v.receiveShadow=m.receiveShadow;v.castShadow=false;v.userData.noWorldShadow=true;vantaux[k].add(v);});
  m.removeFromParent();
 }
 porte.group.add(...vantaux);
 const coreDoor=v=>{const d=porteOuverture(v),r=porteRecul(v);if(vantaux[1].position.x===d&&vantaux[1].position.z===-r)return;for(const g of vantaux){g.position.set(g.userData.sens*d,0,-r);g.visible=d<PORTE.course;g.updateMatrixWorld(true);}};
 const teinte=new T.Color();let courante=-1,images=0,dernier=0;
 function followSky(p){
  const i=m18ZoneAt(p.z),now=performance.now(),pas=courante<0?1:Math.min(1,(now-dernier)/420);dernier=now;
  // `libre` (drone) garde tout le décor. Sinon les deux premières images dessinent tout : textures et reflets sont prêts avant le jeu.
  const tout=libre||images++<2;
  if(i!==courante||images===3){
   courante=i;
   zones.forEach((z,k)=>{z.group.visible=tout||Math.abs(k-i)<=2;});porte.group.visible=tout||i>=6;
   scene.environment=zones[i].env;scene.environmentIntensity=zones[i].KE*.8;
  }
  const s=M18_ZONES[i].sol,k=60/Math.hypot(s[0],s[1],s[2]);
  direction.x+=(s[0]*k-direction.x)*pas;direction.y+=(s[1]*k-direction.y)*pas;direction.z+=(s[2]*k-direction.z)*pas;
  sun.color.lerp(teinte.setHex(s[3]),pas);sun.intensity+=(s[4]-sun.intensity)*pas;
  rendu.reste.lerp(teinte.setRGB(...(i===0||i===M18_ZONES.length-1?[.36,.40,.48]:[.56,.56,.58])),pas);
 }
 followSky({z:0});
 const total=[...rendu.zones.values()].reduce((n,z)=>n+z.triangles,0);
 return {root,sun,sunDirection:direction,coreDoor,followSky,core:CORE_ACCESS,dispose:rendu.dispose,
  stats:{blender:1,zones:M18_ZONES.length,triangles:total,bakedLights:true,get zone(){return M18_ZONES[courante]?.id;}}};
}
