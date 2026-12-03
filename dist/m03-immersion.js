import {Assembly,matrix} from './geo.js';

// Metres, facing the approach. Wall panels have a bounded backing that meets
// the authored wall surface, rather than a pole or an obstacle added to the route.
export const M03_GUIDE_PLATES=Object.freeze([
 {id:'annexe',title:'ANNEXE MÉDICALE',sub:'ACCÈS NORD · LONGER LA FAÇADE',arrow:'→',picto:'medic',x:-11.40,y:1.75,z:51.2,yaw:Math.PI/2,w:1.51,h:.43,face:-11.45,axis:'x',color:'#f9aabc'},
 {id:'nord',title:'ACCÈS NORD',sub:'ANNEXE · ARCHIVES ET SOINS',arrow:'',picto:'medic',x:-21.14,y:1.68,z:10.875,yaw:Math.PI,w:1.42,h:.39,face:10.925,axis:'z',color:'#f9aabc'},
 {id:'atelier',title:'ATELIER TECHNIQUE',sub:'PIÈCES ET VÉRINS',arrow:'',picto:'bolt',x:17.85,y:1.73,z:31.95,yaw:-Math.PI/2,w:1.38,h:.39,face:17.9,axis:'x',color:'#ffc082'},
 {id:'a3',title:'RELAIS A3',sub:'ESCALIER DE SERVICE',arrow:'↑',picto:'lift',x:-7.33,y:1.08,z:-7.01,yaw:0,w:1.17,h:.34,color:'#ade4e9'},
 {id:'gare',title:'GARE DE FRET',sub:'QUAI B · TRAIN SANITAIRE',arrow:'←',picto:'train',x:96.445,y:1.82,z:-72.1,yaw:-Math.PI/2,w:1.67,h:.44,face:96.5,axis:'x',color:'#f8c695'},
 {id:'bretelle',title:'BRETELLE FERMÉE',sub:'ROUTE HAUTE · AUCUN ACCÈS',arrow:'',picto:'warn',x:96.445,y:1.82,z:-48,yaw:-Math.PI/2,w:1.51,h:.41,face:96.5,axis:'x',color:'#fc9a9a'}
].map(Object.freeze));

export function createM03InteriorFinishes(T,parent,M){
 const a=new Assembly();let pieces=0;
 const box=(m,x,y,z,w,h,d)=>{const g=new T.BoxGeometry(w,h,d);a.add(g,m,matrix([x,y,z]));g.dispose();pieces++;};
 const rod=(m,P,Q,r)=>{a.limb(m,P,Q,r,r,8);pieces++;};
 // Medical ceiling: ventilation trunk, access doors and collars. Keep the
 // light fitting lines at x=-39 and x=-29 unobstructed.
 for(const x of [-35.3,-25.5]){
  box(M.paint,x,7.77,32.1,.69,.32,38.2);
  for(const z of [14.4,19.5,24.6,29.7,34.8,39.9,45.0,50.0]){
   box(M.galva,x,7.77,z,.76,.38,.085);
   for(const q of [-1,1])rod(M.galva,[x+q*.36,7.68,z],[x+q*.36,8.17,z],.018);
  }
  for(const z of [17.6,26.8,36,45.1]){
   box(M.galva,x,7.598,z,.63,.03,.69);
   box(M.dark,x,7.575,z,.49,.032,.57);
   for(let j=0;j<6;j++)box(M.paint,x,7.553,z-.234+j*.092,.48,.024,.027);
  }
 }
 for(const z of [16.5,23,36.8,44,50]){
  box(M.paint,-29,8.03,z,33.3,.16,.34);
  box(M.galva,-29,7.943,z,33.3,.032,.093);
 }
 // Workshop: open beams and paired air/water conduits, with droppers.
 for(const z of [20.1,25.9,31.7,37.5]){
  box(M.dark,30.18,6.845,z,23.2,.30,.15);
  for(const yy of [6.69,6.993])box(M.galva,30.18,yy,z,23.2,.066,.34);
  for(const x of [22.1,29.3,36.5]){box(M.paint,x,6.64,z,.72,.041,.32);box(M.neonAmber,x,6.61,z,.58,.020,.135);}
 }
 for(const [x,m] of [[24.5,M.galva],[25.05,M.rust],[35.8,M.galva]]){
  rod(m,[x,6.47,16.3],[x,6.47,41.45],.063);
  for(const z of [18.5,24,29.5,35,40.5]){
   rod(M.dark,[x,6.47,z-.053],[x,6.47,z+.053],.087);
   rod(M.galva,[x,6.58,z],[x,7.025,z],.016);
  }
 }
 // Washable protection in the annexe, distinct from the darker workshop
 // machinery. Only continuous inner faces are used; leave the doors intact.
 for(let i=0;i<15;i++){
  const z=13.22+i*2.62;box(M.paint,-44.322,.65,z,.052,1.10,2.56);
  box(M.dark,-44.308,.115,z,.08,.105,2.56);
 }
 box(M.galva,-44.30,1.23,31.6,.096,.07,39.55);
 for(let i=0;i<9;i++){
  const z=17.42+i*2.62;box(M.dark,41.622,.56,z,.052,.90,2.53);
  box(M.galva,41.603,1.05,z,.093,.074,2.53);
 }
 return {root:a.build(parent,{name:'M03 / plafonds et protections des locaux'}),pieces};
}
