import {packRoomMeshes} from './m09-room-craft.js';
import {MEDICAL_CASES} from './m07-medical-bay-spec.js';

// Existing roof, rock, court freight and furniture anchors only. The forest,
// its water and the playable footpaths are not filled with arbitrary props.
export function attachCascadeRoomObjects(T,root,{floor,court,relay,furniture,ground}){
 const group=new T.Group();group.name='M07 · mobilier de l’équipe VEILLE';root.add(group);
 const M=Object.fromEntries(Object.entries({chrome:0x9ca3a1,enamel:0xaebcaf,teal:0x4a7473,paint:0xc9bd9a,coal:0x303a3e,tan:0x9c7956,rubber:0x3e4543,optic:0x72a3a2,orange:0xa64935}).map(([k,color])=>[k,new T.MeshStandardMaterial({color,roughness:.72,metalness:k==='chrome'?.71:.10})]));
 const handled={};
 function parts(id,x,y,z,yaw=0) {
  const local=new T.Group();local.position.set(x,y,z);local.rotation.y=yaw;group.add(local);handled[id]=local;
  const put=(mat,geo,u,v,w,rx=0,rz=0)=>{const m=new T.Mesh(geo,M[mat]);m.position.set(u,v,w);m.rotation.set(rx,0,rz);local.add(m);};
  const b=(m,u,v,w,a,c,d,rx=0,rz=0)=>put(m,new T.BoxGeometry(a,c,d),u,v,w,rx,rz);
  const c=(m,u,v,w,r,ht,r2=r,rx=0,rz=0)=>put(m,new T.CylinderGeometry(r2,r,ht,8),u,v,w,rx,rz);
  const pipe=(m,a,b,r)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),o=new T.Mesh(new T.CylinderGeometry(r,r,v.length(),6),M[m]);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());local.add(o);};
  return {b,c,pipe};
 }
 for(const f of furniture){
  const {b,c,pipe}=parts('triage',f.x,f.y,f.z,Math.PI/2);
  // Worn adjustable stretcher and its quick-release leg catches.
  for(const s of [-1,1]){
   const x=s*.48;
   for(const z of [-.26,.26]){c('rubber',x,.10,z,.092,.057,.092,0,Math.PI/2);pipe('chrome',[x,.16,z],[x*.86,.64,z*.63],.036);}
   b('coal',x,.35,0,.082,.07,.63);
  }
  b('chrome',0,.66,0,1.79,.084,.701);
  b('teal',-.19,.754,0,1.21,.13,.61);
  b('teal',.588,.844,0,.46,.13,.61,0,.38);
  b('enamel',.63,.93,-.023,.28,.085,.38,0,.38);
  for(const w of [-.351,.351]){
   pipe('chrome',[-.69,.75,w],[-.64,1.025,w],.026);
   pipe('chrome',[-.64,1.025,w],[.16,1.025,w],.026);
   pipe('chrome',[.16,1.025,w],[.17,.77,w],.026);
  }
  b('paint',-.72,.801,.073,.21,.045,.30);
  b('coal',-.746,.832,.070,.07,.018,.112);
  b('optic',-.77,.839,.07,.034,.008,.075);
 }
 {
  const f=MEDICAL_CASES[1],{b,c,pipe}=parts('archive',f.x,floor,f.z);
  // The recorder and two archive reels occupy the drawer-top beside the scanner.
  b('coal',.05,1.28,-.45,.62,.16,.51);
  b('teal',.05,1.365,-.46,.60,.024,.493);
  for(const dx of [-.143,.243]){
   c('chrome',dx,1.398,-.48,.085,.03);
   c('rubber',dx,1.419,-.48,.062,.025);
   c('enamel',dx,1.434,-.48,.021,.013);
  }
  b('optic',.02,1.37,-.289,.32,.034,.05);
  pipe('rubber',[.25,1.32,-.69],[.37,1.29,-.77],.017);
 }
 {
  const {b,c,pipe}=parts('relais',relay.x,relay.y-.8,relay.z);
  b('coal',0,.080,0,.87,.10,.53); b('teal',0,.695,-.266,.72,1.17,.042);
  for(const x of [-.327,.327]){
   c('chrome',x,.145,.182,.039,.05);
   c('chrome',x,.145,-.182,.039,.05);
   pipe('tan',[x,.179,-.23],[x*.92,.29,-.27],.034);
   pipe('tan',[x*.92,.29,-.27],[x*.92,1.08,-.27],.034);
  }
  for(const y of [.64,.77,.90,1.03])b('chrome',0,y,-.294,.245,.031,.023);
  b('orange',.28,.94,-.295,.095,.15,.025);
  // Side-readable service plate and cable outlet, visible on cave approach.
  b('chrome',-.455,.85,-.016,.031,.40,.34);
  b('coal',-.474,.85,-.016,.019,.32,.28);
  for(const yy of [.742,.804,.866,.928])b('teal',-.488,yy,-.024,.012,.033,.23);
  b('orange',-.486,1.10,-.021,.021,.075,.09);
  pipe('tan',[-.441,.67,-.115],[-.454,.36,-.144],.036);
  pipe('tan',[-.454,.36,-.144],[-.386,.174,-.218],.036);
 }
 for(const [x,z,id,yaw] of [[38,22,'chargement',.16],[70,4,'secours',-.21]]){
  const {b,c,pipe}=parts(id,x,court-.1,z,yaw);
  // Sealed transport cases tell what was being loaded out, without adding cover.
  b('enamel',0,1.069,0,.91,.06,.73);
  for(const w of [-.28,.28]){
   b('coal',0,1.11,w,.88,.045,.062);
   for(const u of [-.39,.39])c('chrome',u,1.11,w,.031,.038);
  }
  b('teal',0,1.109,0,.23,.012,.33);
  b('orange',0,1.118,0,.074,.006,.235);
  b('orange',0,1.119,0,.175,.006,.073);
 }
 // Across the exterior, attach evidence of maintenance to existing structures:
 // no loose interpolation props in the water, cave throat or forest paths.
 for(const [id,x,z,yaw] of [
  ['lisière',-88,82.22,0],['sous-bois',-38.72,41.1,-.67],['gué',-37.96,12.05,.10],
  ['moulin',9.39,-32.55,0],['cascade',23.28,-67.94,-.31],
  ['centre',45.12,-19.73,0],['aqueduc',65.98,37.10,0]
 ]){
  const y=ground(x,z)-(id==='centre'?.46:0),{b,c,pipe}=parts(id,x,y,z,yaw);
  if(id==='lisière'){
   b('coal',0,1.17,0,.26,.42,.12);
   b('teal',0,1.19,.071,.18,.27,.030);
   c('chrome',0,1.27,.103,.039,.037,.039,Math.PI/2);
   b('paint',0,1.135,.098,.12,.036,.018);
   pipe('rubber',[0,.965,.017],[0,.54,-.061],.029);
  }else if(id==='sous-bois'){
   b('coal',0,.76,0,.17,.13,.66,0,.15);
   for(const w of [-.21,0,.21]){
    c('tan',0,.88,w,.093,.173);c('enamel',0,.984,w,.068,.035);
    c('chrome',0,1.026,w,.034,.064);
   }
  }else if(id==='gué'){
   // An oil-drum repair clamp, at the existing river-path depot, not the ford itself.
   b('coal',0,.49,.28,.59,.22,.11);
   for(const u of [-.19,.19])b('chrome',u,.49,.353,.054,.21,.023);
   b('orange',0,.511,.346,.18,.066,.027);
   pipe('tan',[0,.55,.35],[.25,.78,.26],.028);
  }else if(id==='moulin'){
   b('tan',0,.89,0,.62,.56,.15);
   for(const u of [-.253,.253])b('coal',u,.89,.086,.055,.59,.04);
   c('chrome',0,.99,.132,.11,.092,.146,Math.PI/2);
   c('rubber',0,.99,.198,.067,.043,.067,Math.PI/2);
   pipe('coal',[0,1.00,.21],[.32,.68,.197],.035);
   b('enamel',-.02,.71,.096,.21,.052,.025);
  }else if(id==='cascade'){
   b('coal',0,.65,0,.31,.16,.34);
   c('chrome',0,.81,.09,.087,.20,.073,Math.PI/2);
   c('orange',0,.80,.211,.061,.041,.061,Math.PI/2);
   pipe('rubber',[0,.57,0],[.09,.295,-.08],.027);
   b('coal',.075,.276,-.06,.064,.544,.068);
   b('chrome',.075,.041,-.06,.24,.078,.30);
  }else if(id==='centre'){
   b('chrome',0,1.06,0,.54,.67,.092);
   b('teal',0,1.06,.058,.43,.55,.030);
   for(const u of [-.13,.13])c('coal',u,1.17,.102,.056,.055,.056,Math.PI/2);
   for(const u of [-.13,.13])pipe('tan',[u,.963,-.02],[u,.64,-.025],.035);
   b('enamel',0,1.325,.078,.21,.039,.017);
  }else{
   b('tan',0,.76,0,.42,.22,.11);
   b('chrome',0,.8,.069,.29,.135,.04);
   for(const u of [-.158,.158])c('coal',u,.76,.105,.038,.027,.039,Math.PI/2);
   b('coal',0,.77,.1,.132,.026,.025);
  }
 }
 const packed=packRoomMeshes(T,group,handled,{span:21});
 Object.values(M).forEach(m=>m.dispose());
 return {rooms:packed.sites,input:packed.input,output:packed.drawCalls,dispose:packed.dispose};
}
