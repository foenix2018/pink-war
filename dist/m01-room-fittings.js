import {compactFixedVertices} from './fixed-vertex-packing.js';
import {Assembly,bevelBox,limb,matrix,profile} from './geo.js';

// Every fitting is anchored to existing furniture; the guide remains the
// authored collision box and no scene object becomes an interaction.
export const M01_FITTINGS=Object.freeze({
 technique:{kind:'day-tank',x:-95.8,z:45.6},
 cta:{kind:'map-table',x:-90,z:55.6},
 vestiaires:{kind:'bench',x:-91,z:68.6},
 remise:{kind:'workbench',x:-86,z:95.3},
 hall:{kind:'reception',x:6,z:-74.4},
 bureau:{kind:'desk',x:-27.2,z:-70},
});
export function roomFittingAt(o){
 return Object.entries(M01_FITTINGS).find(([,v])=>v.kind===o.kind&&v.x===o.x&&v.z===o.z)?.[0]??null;
}
export function attachM01RoomFitting(T,root,o,M,name,{low=false}={}){
 const a=new Assembly(),g=new T.Group();g.name='N01 / objets de pièce / '+name;root.add(g);
 const top=o.height, at=(p)=>[p[0]+o.x,p[1]+top,p[2]+o.z];
 const geo=(geo,m,pos=[0,0,0],rot=[0,0,0])=>{a.add(geo,m,matrix(at(pos),rot),false);geo.dispose();};
 const b=(m,p,w,h,d,r=.015,rot=[0,0,0])=>geo(bevelBox(w,h,d,Math.min(r,h*.32,d*.24),1),m,p,rot);
 const rod=(m,s,e,r,q=r,n=8)=>{const j=limb(at(s),at(e),r,q,n);a.add(j,m,null,false);j.dispose();};
 const loop=(m,p,r,t,rot=[0,0,0],arc)=>geo(new T.TorusGeometry(r,t,5,low?12:18,arc),m,p,rot);
 const cable=(m,keypoints,r=.012)=>{
  const path=new T.CatmullRomCurve3(keypoints.map(p=>new T.Vector3(...at(p))));
  const q=new T.TubeGeometry(path,low?10:17,r,5,false);a.add(q,m,null,false);q.dispose();
 };
 const book=(x,z,W,D,h)=>{
  b(M.woodDark,[x,.025,z],W,.05,D,.012);
  b(M.paper,[x,.056,z],W-.034,.023,D-.033,.007);
  for(let i=0;i<5;i++)b(i?M.dark:M.red,[x,.069,z-D*.3+i*D*.14],W*.64-i*.012,.002,.003,.001);
  rod(M.steel,[x+W*.46,.018,z-D*.43],[x+W*.49,.03,z+D*.30],.009,.008,6);
 };
 const mug=(x,z)=>{
  rod(M.white,[x,.016,z],[x,.098,z],.047,.047,12);
  rod(M.dark,[x,.101,z],[x,.104,z],.035,.035,12);
  loop(M.white,[x+.049,.057,z],.030,.007);
 };
 switch(name){
  case 'technique': {
   // Inspection gauge fixed to the existing tank's upper collar, with its
   // tiny return line and a recessed dial instead of a flat color marker.
   const x=-.13,z=.38;
   b(M.steel,[x,-.021,z],.35,.052,.25,.014);
   rod(M.steel,[x,-.235,z],[x,.152,z],.031,.020);
   rod(M.steel,[x,.152,z],[x,.152,z+.049],.080,.078,14);
   rod(M.dark,[x,.152,z+.049],[x,.152,z+.052],.071,.071,14);
   loop(M.white,[x,.152,z+.057],.068,.006);
   rod(M.yellow,[x,.144,z+.057],[x+.043,.172,z+.058],.004,.003,6);
   cable(M.dark,[[x+.12,.005,z],[x+.22,-.025,z-.04],[x+.34,-.16,z-.077],[x+.39,-.30,z-.17]],.013);
   break;
  }
  case 'cta': {
   // The map stays intact beneath a weighted ruler and shoulder mic, both
   // offset towards the operator edge instead of covering the route chart.
   b(M.woodDark,[-.62,.023,.34],.77,.026,.069,.009,[0,-.18,0]);
   b(M.steel,[-.62,.039,.34],.71,.008,.043,.004,[0,-.18,0]);
   for(let i=0;i<10;i++)b(M.dark,[-.925+i*.063,.044,.28+i*.010],.003,.002,.014,.001,[0,-.18,0]);
   b(M.dark,[.46,.058,.42],.24,.104,.18,.022,[0,.15,0]);
   for(let i=0;i<5;i++)b(M.steel,[.46,.113,.368+i*.025],.144,.004,.007,.002,[0,.15,0]);
   cable(M.dark,[[.552,.041,.448],[.66,.018,.5],[.76,.015,.42],[.79,.019,.34],[.84,.016,.37]],.009);
   break;
  }
  case 'vestiaires': {
   // Folded work cloth and two worn rubber sandals, distinct from any
   // wearable gameplay equipment. All remain within the existing seat.
   for(const [x,z,r] of [[-.62,-.09,.076],[-.29,-.06,.062]])rod(M.fabric,[x-.16,.052,z],[x+.16,.052,z],r,r*.86,12);
   for(const x of [1.50,1.91]){
    b(M.dark,[x,.021,.039],.190,.041,.377,.020,[0,.13,0]);
    b(M.woodDark,[x,.048,.075],.142,.022,.184,.009,[0,.13,0]);
    const ar=[];for(let i=0;i<9;i++){const t=i/8*Math.PI;ar.push([x+.081*Math.cos(t),.042+.076*Math.sin(t),-.015]);}
    cable(M.plate,ar,.016);
   }
   mug(-1.68,.083);
   break;
  }
  case 'remise': {
   // Quarter-turn wash-down couplings displayed on grooved storage tray;
   // not connected to actual vehicle mechanics or item pickups.
   b(M.dark,[-.81,.024,-.05],1.24,.048,.54,.017);
   for(const z of [-.30,.20])b(M.steel,[-.81,.053,z],1.20,.034,.024,.004);
   for(const [x,z,h] of [[-1.21,-.073,.115],[-.83,-.025,.148],[-.40,-.046,.117]]){
    rod(M.steel,[x,.048,z],[x,h,z],.084,.071,12);
    loop(M.white,[x,h+.019,z],.058,.014,[-Math.PI/2,0,0]);
    for(const s of [-1,1])b(M.paintedMetal,[x+s*.083,.089,z],.04,.045,.086,.009);
   }
   const shape=[[-.10,0],[.12,0],[.12,.06],[.01,.12],[-.08,.09]];
   geo(profile(shape,.29,.012),M.woodDark,[.83,.012,-.06]);
   b(M.plate,[.83,.078,.073],.23,.044,.021,.004,[-.26,0,0]);
   break;
  }
  case 'hall':
   book(-1.10,.137,.49,.33,.06);mug(-1.64,.098);
   rod(M.wood,[1.17,.029,.21],[1.45,.036,.16],.023,.022,8);
   break;
  case 'bureau': {
   // Conservator's improvised home: enamel cup, portable lantern and a
   // separate plant-identification sheet besides the existing sleep mat.
   mug(1.02,-.26);
   const x=.84,z=.26;
   rod(M.dark,[x,.018,z],[x,.063,z],.085,.085,12);
   rod(M.glass,[x,.063,z],[x,.211,z],.056,.055,12);
   for(const s of [-1,1])rod(M.steel,[x+s*.065,.054,z],[x+s*.064,.227,z],.009,.009);
   rod(M.woodDark,[x,.218,z],[x,.254,z],.085,.060,12);
   loop(M.steel,[x,.278,z],.048,.008,[0,0,0],Math.PI);
   book(-.88,-.14,.37,.277,.04);break;
  }
 }
 const meshes=a.build(g);for(const mesh of meshes)compactFixedVertices(T,mesh.geometry);return meshes.length;
}
