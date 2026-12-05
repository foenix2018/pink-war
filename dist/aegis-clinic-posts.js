export const CLINIC_BEDS=Object.freeze([14.2,18.5,22.8].map(x=>Object.freeze({x,z:-8.8,w:1.15,d:2.4,h:.842})));
export const CLINIC_POSTS=Object.freeze(CLINIC_BEDS.map((bed,i)=>{
 const n=String(i+1).padStart(2,'0'),z=bed.z+bed.d/2;
 return Object.freeze({id:'clinic-post-'+n,n,bed,room:'aegis-medical',name:'Poste de soins '+n,action:'Ouvrir le poste de soins '+n,
  x:bed.x,z:z+1.02,y:0,elevation:0,radius:.91,face:Object.freeze({x:bed.x,z:z-.082}),
  mount:Object.freeze({x:bed.x,y:.917,z:z-.156})});
}));
export const clinicPostById=id=>CLINIC_POSTS.find(p=>p.id===id);
export function clinicKeyPosition(post,action){
 return {x:post.mount.x+(action==='lamp'?-.16:.16),y:post.mount.y-.086,z:post.mount.z+.108,absoluteAudioY:true};
}
export function createClinicControls(onChange=()=>{}){
 const states=new Map(CLINIC_POSTS.map(p=>[p.id,{lamp:true,reading:null}]));
 const view=id=>{
  const s=states.get(id);return s?{id,lamp:s.lamp,reading:s.reading?{...s.reading}:null}:null;
 };
 const emit=id=>{const s=view(id);onChange(s);return s;};
 return {status:view,snapshot:()=>[...states.keys()].map(view),
  toggle(id){const s=states.get(id);if(!s)return null;s.lamp=!s.lamp;return emit(id);},
  read(id,player,hero){
   const s=states.get(id);
   if(!s||!Number.isFinite(player?.hp)||!Number.isFinite(player?.shield))return null;
   s.reading={hero:hero==='lylu'?'LYLU':'GHJU',health:Math.max(0,Math.min(100,Math.ceil(player.hp))),shield:Math.max(0,Math.ceil(player.shield))};
   return emit(id);
  }};
}
export function clinicPostMenu(post,controls,actions){
 const s=controls.status(post.id),r=s.reading;
 return {title:post.name,kicker:'AEGIS · CLINIQUE',
  body:[r?r.hero+' · Santé '+r.health+' / 100 · Bouclier '+r.shield+'.':'Aucun relevé effectué sur ce poste.',
   'Lecture de l’état du personnage, sans soin automatique.'],
  buttons:[
   {id:'clinic-lamp',label:s.lamp?'Éteindre la liseuse':'Allumer la liseuse',sub:'Éclairage de ce lit uniquement',active:s.lamp,onSelect:actions.lamp},
   {id:'clinic-read',label:'Relever mon état',sub:'Santé et bouclier',onSelect:actions.read},
   {id:'clinic-watch',label:'Regarder le poste',onSelect:actions.observe}
  ]};
}
