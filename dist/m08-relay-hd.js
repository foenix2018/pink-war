import {RELAY_CABINETS} from './m08-relay-approach.js?v=3';

export const RELAY_HD_DECK=Object.freeze({x1:80,x2:97,z1:-97,z2:-74,floor:6.008,y:6.029});
export const RELAY_HD_LIGHTS=Object.freeze([
 {x:90.62,y:6.527,z:-86.451,aim:[89.45,6.14,-82.08],color:0xb0e6f4,range:8.1,intensity:45,angle:.66},
 {x:94.521,y:7.249,z:-82.11,aim:[91.62,6.19,-81.44],color:0xffd5aa,range:8.9,intensity:66,angle:.63}
].map(Object.freeze));

export function planRelayHDCables(){
 const links=[];
 for(const a of [-1,1]){
  const z=-86.72+a*.105;
  links.push({kind:'dish',radius:.047,points:[[89.97,6.31,z],[90.18,6.19,z],[90.29,6.083,z],[90.48,6.043,z],[90.62,6.02,z]]});
 }
 for(const [i,c] of RELAY_CABINETS.entries())for(const s of [-1,1]){
  const x=c.x-.45+s*.071,z=c.z+.398+(i?.04:0);
  links.push({kind:'cabinet',radius:i?.040:.050,points:[[x,6.32,z],[x-.06,6.23,z],[x-.161,6.134,z],[x-.219,6.061,z],[x-.228,6.023,z]]});
 }
 return links;
}

export function relayDucts(){
 // These are recessed covers on the roof, not raised electrical obstacles.
 return [
  {x1:90.43,x2:94.74,z1:-86.88,z2:-86.53},
  {x1:94.42,x2:94.74,z1:-86.53,z2:-81.24},
  {x1:94.05,x2:94.42,z1:-81.78,z2:-81.43}
 ];
}

export function renderRelayHD({T,M,add,piece,quad,floorRect,low}){
 const cableRuns=planRelayHDCables(),capacity={p:[],n:[],i:[]};
 const decks=relayDucts();
 for(const a of decks){
  floorRect(M.joinSeal,a.x1,a.x2,a.z1,a.z2,6.012);
  const xAxis=a.x2-a.x1>a.z2-a.z1;
  const from=xAxis?a.x1:a.z1,to=xAxis?a.x2:a.z2;
  for(let i=0,u=from;u<to-.014;i++){
   let v=Math.min(to,u+[.52,.68,.73,.60][i%4]);if(to-v<.16)v=to;
   if(xAxis)floorRect(M.relayHDAlloy,u+.009,v-.009,a.z1+.023,a.z2-.023,6.019);
   else floorRect(M.relayHDAlloy,a.x1+.022,a.x2-.022,u+.009,v-.009,6.019);
   if(xAxis)for(const z of [a.z1+.069,a.z2-.069])floorRect(M.aegisGunmetal,u+.046,u+.071,z-.024,z+.024,6.020);
   else for(const x of [a.x1+.067,a.x2-.067])floorRect(M.aegisGunmetal,x-.023,x+.023,u+.045,u+.069,6.020);
   u=v;
  }
 }
 for(const q of cableRuns){
  const c=new T.CatmullRomCurve3(q.points.map(p=>new T.Vector3(...p)));
  const g=new T.TubeGeometry(c,low?7:13,q.radius,low?6:8,false),k=capacity.p.length/3;
  for(const x of g.attributes.position.array)capacity.p.push(x);
  for(const x of g.attributes.normal.array)capacity.n.push(x);
  for(const i of g.index.array)capacity.i.push(i+k);
  g.dispose();
  const [x,y,z]=q.points[0];
  piece(M.relayHDAlloy,x,y-.066,z,.132,.132,.129);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(capacity.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(capacity.n,3));g.setIndex(capacity.i);g.computeBoundingSphere();
 const looms=new T.Mesh(g,M.relayHDSeal);looms.name='AEGIS / câbles et presse-étoupes de service';looms.receiveShadow=true;looms.userData.noWorldShadow=true;add(looms);
 // Short reinforced collar opposite the existing base's identification plate.
 piece(M.relayHDHousing,90.611,6.036,-86.72,.595,.37,.45);
 piece(M.relayHDAlloy,90.611,6.407,-86.72,.627,.064,.49);
 piece(M.relayHDSeal,90.611,6.212,-86.474,.497,.13,.052);
 for(const x of [90.43,90.56,90.69,90.82])
  piece(M.relayHDAlloy,x,6.235,-86.442,.035,.098,.021);
 // Rain hoods and recessed door latches on the two existing enclosures.
 for(const [i,c] of RELAY_CABINETS.entries()){
  const x=c.x-.55,z=c.z;
  piece(M.relayHDHousing,x,6.93,z+.26,.054,.43,.328);
  piece(M.relayHDAlloy,x-.031,7.044,z+.265,.051,.157,.075);
  piece(M.relayHDSeal,x-.035,7.073,z+.253,.067,.024,.051);
  for(const s of [-1,1]){
   piece(M.relayHDAlloy,c.x+s*.425,6.038,z,.093,.091,c.d-.13);
   piece(M.relayHDHousing,x,7.055,z+s*(c.d*.5-.145),.081,.21,.091);
  }
  if(i===1){
   piece(M.relayHDHousing,94.627,7.218,z,.199,.19,.484);
   piece(M.relayHDAlloy,94.598,7.386,z,.241,.046,.53);
   piece(M.relayHDWarm,94.530,7.231,z,.018,.036,.344);
  }
 }
 piece(M.relayHDCool,90.62,6.509,-86.461,.364,.035,.019);
 return {ducts:decks.length,cables:cableRuns.length,cableBatches:1,lamps:RELAY_HD_LIGHTS.length,triangles:g.index.count/3};
}
