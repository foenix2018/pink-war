export const ENGINEERING_CELLS=Object.freeze([
 {n:'01',z:5.1,approachZ:5.1,name:'Boucle de refroidissement',load:'Circulation du fluide nano',test:'Capteurs alignés · circulation nominale.'},
 {n:'02',z:8,approachZ:7.15,name:'Alimentation des établis',load:'Distribution vers les établis',test:'Relais disponibles · distribution nominale.'}
].map(({n,z,approachZ,name,load,test})=>Object.freeze({
 id:'engineering-cell-'+n,n,name,load,test,room:'aegis-engineering',action:'Ouvrir les commandes · '+name,
 cell:Object.freeze({x:25.4,z,w:1.4,d:1.4,h:2.45}),mount:Object.freeze({x:24.83,y:1.56,z}),
 face:Object.freeze({x:24.65,z}),x:23.56,z:approachZ,y:0,elevation:0,radius:.83
})));

export const engineeringCellById=id=>ENGINEERING_CELLS.find(p=>p.id===id);
export const engineeringKeyPosition=(p,action)=>({
 x:p.mount.x-.16,y:p.mount.y-.088,z:p.mount.z+(action==='power'?-.19:.19),absoluteAudioY:true
});

export function createEngineeringControls(onChange=()=>{}){
 const states=new Map(ENGINEERING_CELLS.map(p=>[p.id,{active:true,tested:false}]));
 const status=id=>states.has(id)?{id,...states.get(id)}:null;
 const emit=id=>{const s=status(id);onChange(s);return s;};
 return {
  status,snapshot:()=>[...states.keys()].map(status),
  toggle(id){const s=states.get(id);if(!s)return null;s.active=!s.active;s.tested=false;return emit(id);},
  test(id){const s=states.get(id);if(!s?.active)return null;s.tested=true;return emit(id);}
 };
}
export function engineeringCellMenu(p,controls,actions){
 const s=controls.status(p.id);
 return {title:p.name,kicker:'AEGIS · INGÉNIERIE · CELLULE '+p.n,
  body:[p.load+'. '+(s.active?(s.tested?p.test:'Circuit local en service.'):'Circuit local en veille.'),
   'Commandes de la cellule uniquement. L’entretien des tenues reste à l’atelier.'],
  buttons:[
   {id:'engineering-power',label:s.active?'Mettre en veille':'Remettre en service',active:s.active,onSelect:actions.power},
   ...(s.active?[{id:'engineering-test',label:'Vérifier le circuit local',onSelect:actions.test}]:[]),
   {id:'engineering-watch',label:'Regarder la cellule',onSelect:actions.observe}
  ]};
}
