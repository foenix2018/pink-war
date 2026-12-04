import {civilBuildingColliders,drawCivilBuilding} from './rigid-civil-buildings.js';

// Four actual destinations rooted into the M15 height field. +v faces the walking trail.
export const TRAIL_STOPS=Object.freeze([
 {id:'ridge',x:-169.9,z:37.85,turn:-1,width:3.74,depth:2.55,roof:2.82,rise:.69,tint:0xffae6c,accent:'warm',name:'POSTE DE CRÊTE',sub:'ANCIEN RÉSEAU / RELÈVE DE MONTAGNE',finish:'trailTimber'},
 {id:'maintenance',x:-171.05,z:-50,turn:-1,width:3.26,depth:2.17,roof:2.94,rise:.26,tint:0x70dbf2,accent:'blue',name:'MAINTENANCE B2',sub:'RÉSEAU DE SERVICE / ARMOIRE 02',finish:'steel'},
 {id:'ravine',x:-5.94,z:-39.25,turn:2,width:4.08,depth:2.47,roof:2.67,rise:.43,tint:0x8de2ee,accent:'blue',name:'REFROIDISSEMENT',sub:'SENTIER DU RAVIN / PURGE DE CONDUITE',finish:'trailAlloy'},
 {id:'supply',x:181.05,z:4.31,turn:-1,width:4.36,depth:2.86,roof:2.95,rise:.26,tint:0xffc794,accent:'warm',name:'RELÈVE AEGIS',sub:'PISTE DE RAVITAILLEMENT / POINT DE DÉPÔT',finish:'trailAlloy'}
].map(Object.freeze));
export const stopPoint=(s,u,v)=>s.turn===2?[s.x-u,s.z-v]:[s.x-v,s.z+u];
const profile=(s,u)=>s.id==='maintenance'?Math.max(0,1-Math.max(0,Math.abs(u)-.46)*1.8):Math.max(0,1-Math.abs(u));
export function stopFootprint(s){
 const w=s.width/2,d=s.depth/2;
 return [
  ...[-1,1].flatMap(a=>[-1,1].map(q=>({u:a*(w-.12),v:q*(d-.11),w:.31,d:.31,h:2.45,id:'ancrage'}))),
  {u:0,v:-d+.095,w:s.width-.18,d:.21,h:1.55,id:'pare-vent'},
  {u:s.id==='ravine'?.12:0,v:-d+.46,w:s.id==='maintenance'?2.86:2.3,d:.70,h:.94,id:'mobilier'},
 ];
}
const supply=TRAIL_STOPS.find(s=>s.id==='supply');
export const M15_SUPPLY_BUILDING=Object.freeze({
 ...supply,y:11.966,w:supply.width,d:supply.depth,heading:3,profile:'logistics',
 foundationDepth:1.55,ceiling:2.96,clearWidth:1.80,title:supply.name,
});
export function trailSupplySurface(x,z){
 const p=M15_SUPPLY_BUILDING;
 return Math.abs(x-p.x)<p.d/2&&Math.abs(z-p.z)<p.w/2
  ?{id:'aegis-supply-floor',height:p.y+.016,surface:'concrete'}:null;
}
export function trailStopCollisions(ground){
 return [...civilBuildingColliders([M15_SUPPLY_BUILDING]),...TRAIL_STOPS.filter(s=>s!==supply).flatMap(s=>stopFootprint(s).map(o=>{
  const [x,z]=stopPoint(s,o.u,o.v),y=ground(x,z)-.06;
  return {id:s.id+'-'+o.id,kind:'abri sentier',x,z,y,hx:(s.turn===2?o.w:o.d)/2,hz:(s.turn===2?o.d:o.w)/2,height:o.h,navPad:.04};
 }))];
}
export function renderTrailStops(T,{ground,mats,geo,inst,box,beam,sign,cyl,light,compact}){
 mats.trailTimber=new T.MeshStandardMaterial({color:0x84634b,roughness:.88});
 mats.trailAlloy=new T.MeshStandardMaterial({color:0x728089,metalness:.50,roughness:.45});

 geo.trailValve=new T.TorusGeometry(.36,.055,7,compact?14:20);
 for(const s of TRAIL_STOPS){
  if(s===supply){
   const palette={floor:'concrete',wall:'concrete',plinth:'dark',frame:'steel',metal:'trailAlloy',
    roof:'steel',glass:'glass',dark:'dark',edge:'copper',lamp:'warm'};
   drawCivilBuilding(M15_SUPPLY_BUILDING,{
    box:(b,m)=>box(b.x,b.y,b.z,b.w,b.h,b.d,palette[m]),
    sign:(title,sub,[x,y,z],yaw)=>sign(title,x,y,z,1.88,.26,'#d7e9ef',{yaw,sub,faction:'aegis'}),
   });
   light(s.x-.35,M15_SUPPLY_BUILDING.y+2.55,s.z,s.tint,64,7.8);
   continue;
  }
  const w=s.width/2,d=s.depth/2,base=ground(s.x,s.z),yaw=s.turn*Math.PI/2;
  const P=(u,y,v)=>{const [x,z]=stopPoint(s,u,v);return[x,base+y,z];};
  const H=(u,v)=>ground(...stopPoint(s,u,v))-base;
  const B=(u,y,v,a,b,c,m)=>box(...P(u,y,v),a,b,c,m,yaw);
  const I=(g,m,u,y,v,a,b,c,rot=0)=>inst(g,m,...P(u,y,v),a,b,c,rot,yaw);
  const L=(a,b,width,m,g)=>beam(P(...a),P(...b),width,m,g);
  const roofY=u=>s.roof+s.rise*profile(s,u/w);
  // Four anchors individually follow the actual terrain. No ground or platform is inserted.
  for(const a of [-1,1])for(const q of [-1,1]){
   const u=a*(w-.12),v=q*(d-.11),h=H(u,v);
   cyl(...P(u,h+.072,v),.155,.14,'steel');
   L([u,h+.13,v],[u,roofY(u)-.04,v],s.id==='ridge'?.18:.133,s.id==='ridge'?'trailTimber':'steel');
   L([u,roofY(u)-.50,v],[u-a*.47,roofY(u-.47*a)-.02,v],.089,s.id==='ridge'?'trailTimber':'trailAlloy');
  }
  // Individually profiled roof: timber slats, folded corrugation or a metal eyebrow.
  const cuts=s.id==='maintenance'?[-1,-.66,-.49,-.43,.43,.49,.66,1]:[-1,-.67,-.33,0,.33,.67,1];
  const positions=[],indices=[],uv=[];
  for(const k of cuts)for(const edge of [-1,1]){
   positions.push(k*w,roofY(k*w),edge*(d+.19));
   uv.push((k+1)/2,(edge+1)/2);
  }
  for(let i=0;i<cuts.length-1;i++){const j=i*2;indices.push(j,j+1,j+2,j+2,j+1,j+3);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
  // Thin opaque roofing has a visible underside from the track.
  const roofMaterial=mats[s.finish].clone();roofMaterial.side=T.DoubleSide;mats['trailRoof-'+s.id]=roofMaterial;
  geo['trailRoof-'+s.id]=g;I('trailRoof-'+s.id,'trailRoof-'+s.id,0,0,0,1,1,1);
  for(const v of [-d-.17,d+.17])for(let i=0;i<cuts.length-1;i++){
   const a=cuts[i]*w,b=cuts[i+1]*w;
   L([a,roofY(a)-.018,v],[b,roofY(b)-.018,v],.08,'steel');
  }
  for(const u of [-.97,0,.97]){
   const x=u*w;L([x,roofY(x)+.035,-d-.17],[x,roofY(x)+.035,d+.17],.047,s.id==='ridge'?'trailTimber':'trailAlloy');
  }
  const back=-d+.10;
  for(let i=0;i<6;i++){
   const u=(i-2.5)*s.width/6, h=H(u,back);
   if(s.id==='ridge')for(let j=0;j<3;j++)I('rock',j%2?'rockDark':'rock',u+(j%2?.13:0),h+.21+j*.37,back,s.width*.103,.34,.19,.15);
   else{
    B(u,h+.69,back,s.width/6-.065,1.51,.18,'trailAlloy');
    L([u,h+.24,back+.12],[u,h+1.50,back+.12],.049,s.id==='maintenance'?'dark':'steel');
   }
  }
  const seat=H(0,-d+.47);
  B(0,seat+.89,-d+.49,Math.min(s.width*.76,2.88),.12,.66,s.id==='ridge'?'trailTimber':'steel');
  for(const q of [-1,1])L([q*.85,seat+.03,-d+.46],[q*.90,seat+.82,-d+.59],.12,s.id==='ridge'?'trailTimber':'steel');
  if(s.id==='ridge'){
   // Radio with dial, protective frame and a clearly visible elevated whip.
   B(-.53,seat+1.09,-d+.47,.61,.29,.34,'dark');B(-.52,seat+1.13,-d+.275,.36,.065,.028,'blue');
   I('cyl','steel',-.32,seat+1.08,-d+.23,.045,.045,.045,Math.PI/2);
   L([.82,seat+.96,-d+.58],[.79,seat+3.46,-d+.51],.054,'trailAlloy','cyl');
   L([.52,seat+2.80,-d+.51],[1.16,seat+2.80,-d+.51],.043,'trailAlloy','cyl');
  }else if(s.id==='maintenance'){
   for(const u of [-.73,0,.73]){
    B(u,seat+1.10,-d+.50,.49,.32,.45,'dark');
    for(let i=0;i<4;i++)B(u,seat+.99+i*.065,-d+.246,.38,.023,.04,'steel');
    B(u+.17,seat+1.18,-d+.221,.067,.041,.035,'warm');
   }
  }else if(s.id==='ravine'){
   L([-.97,seat+.9,-d+.67],[.96,seat+.9,-d+.67],.133,'copper','cyl');
   for(const u of [-.56,.60]){
    I('trailValve','copper',u,seat+1.24,-d+.43,.84,.83,.80);
    L([u,seat+1.25,-d+.47],[u,seat+.88,-d+.62],.065,'steel','cyl');
    L([u-.26,seat+1.24,-d+.47],[u+.27,seat+1.24,-d+.47],.043,'steel','cyl');
   }
  }
  const wording=P(0,s.roof-.21,d+.23),lamp=P(0,s.roof-.31,d-.18);
  B(0,s.roof-.21,d+.115,2.75,.48,.19,'dark');
  sign(s.name,...wording,2.63,.43,'#c7e9ef',{yaw,sub:s.sub,faction:'ordre'});
  L([-.76,s.roof-.35,d-.12],[.76,s.roof-.35,d-.12],.084,s.accent,'cyl');
  light(...lamp,s.tint,64,7.8);
 }
 return TRAIL_STOPS.length;
}
