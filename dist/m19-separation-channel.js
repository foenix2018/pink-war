import {Assembly,limb,matrix} from './geo.js';

// Fictional visual junction of PINK. It links only to existing gameplay flags.
export function separationProfile(neutralized=false,held=false){
 return held?{phase:'maintenu',signal:0xc2eedb,trim:0x79a89d}:
  neutralized?{phase:'isolé',signal:0x85e2ef,trim:0x5d97a6}:{phase:'veille',signal:0xb86070,trim:0x574552};
}
export function separationPlaque(p){
 return {title:'CANAL DE SÉPARATION',sub:'ACCÈS TECHNIQUE',x:p.x-2.774,y:p.y+2.146,z:p.z-.32,yaw:-Math.PI/2,w:2.55,h:.354,family:'restricted'};
}

function tankProfile(T){
 return new T.LatheGeometry([
  [.36,0],[.44,.09],[.45,.64],[.38,.79],[.37,1.14],[.42,1.24],[.42,1.69],[.34,1.80]
 ].map(v=>new T.Vector2(...v)),16);
}

export function createSeparationChannel(T,parent,mats,feature,{compact=false}={}){
 const group=new T.Group();group.name='PINK / jonction du canal de séparation';parent.add(group);
 const kit=new Assembly(),objects=[],{x,y,z}=feature;
 const dark=new T.MeshStandardMaterial({color:0x344152,roughness:.72,metalness:.43});
 const teal=new T.MeshStandardMaterial({color:0x5d8390,roughness:.48,metalness:.44,emissive:0x1e3540,emissiveIntensity:.42});
 const seal=new T.MeshStandardMaterial({color:0x232e37,roughness:.85,metalness:.17});
 const signal=new T.MeshBasicMaterial({color:separationProfile().signal,toneMapped:false});
 const leds=new T.MeshBasicMaterial({color:separationProfile().trim,toneMapped:false});
 const at=(u,v,w)=>[x+u,y+v,z+w];
 const add=(g,m,p=null,rot=[0,0,0])=>{kit.add(g,m,p?matrix(p,rot):null,false);g.dispose();};
 const box=(s,p,m,rot)=>add(new T.BoxGeometry(...s),m,p,rot);
 const rod=(a,b,r,m)=>add(limb(a,b,r,r,compact?6:9),m);
 const cyl=(r,h,p,m)=>add(new T.CylinderGeometry(r,r,h,compact?9:13),m,p);
 box([5.73,.258,4.76],at(0,.134,0),mats.steel);
 box([4.75,.34,4.14],at(0,.412,0),dark);
 box([4.43,.196,3.98],at(0,.583,0),seal);
 for(const side of [-1,1]){
  const u=side*2.33;
  for(const end of [-1,1]){
   const w=end*1.83;
   box([.55,.19,.56],at(u,.71,w),mats.steel);
   rod(at(u,.73,w),at(u*.92,4.68,w*.86),.128,mats.steel);
   rod(at(u*.958,1.02,w*.88),at(u*.882,3.85,w*.78),.053,teal);
   box([.346,.386,.405],at(u*.925,4.57,w*.861),dark);
  }
  rod(at(u*.92,4.68,-1.575),at(u*.92,4.68,1.575),.137,mats.steel);
 }
 for(const w of [-1.57,1.57]){
  box([4.496,.254,.30],at(0,4.702,w),mats.steel);
  box([3.68,.041,.092],at(0,4.564,w+.048),leds);
 }
 for(const [i,w] of [-1.18,0,1.18].entries()){
  for(const s of [-1,1]){
   const u=s*1.34;
   cyl(.57,.118,at(u,.746,w),mats.steel);cyl(.49,.12,at(u,.85,w),seal);
   add(tankProfile(T),i===1?teal:mats.steel,at(u,.87,w));
   for(const h of [1.50,2.50])cyl(.46,.104,at(u,h,w),seal);
   cyl(.33,.222,at(u,2.75,w),teal);
   rod(at(u,2.82,w),at(s*1.24,3.33,w),.104,mats.steel);
   rod(at(s*1.24,3.33,w),at(s*1.04,3.65,w),.11,teal);
   rod(at(s*1.04,3.65,w),at(s*.49,3.65,w),.10,mats.steel);
   for(const f of [.58,.83])cyl(.188,.112,at(s*f,3.65,w),seal);
  }
  box([1.13,.323,.445],at(0,3.65,w),dark);
  box([.732,.143,.045],at(0,3.667,w+.233),teal);
  box([.482,.071,.034],at(0,3.670,w+.261),signal);
 }
 // The front housing closes the apparatus where its existing collision
 // begins. Even from the maintenance side it cannot read as a doorway.
 box([2.50,1.29,.50],at(0,1.25,1.76),dark);
 box([2.13,.913,.077],at(0,1.39,2.038),teal);
 box([1.54,.48,.041],at(0,1.358,2.089),seal);
 for(let i=0;i<5;i++){
  const u=(i-2)*.261;
  box([.152,.129,.027],at(u,1.392,2.112),leds);
 }
 box([1.006,.050,.020],at(0,1.185,2.116),signal);
 for(const side of [-1,1]){
  rod(at(side*1.22,1.21,1.94),at(side*1.43,.68,1.82),.068,mats.steel);
  box([.085,.676,.059],at(side*.976,1.379,2.095),mats.steel);
 }
 // Closed service plinth facing the actual approach; no phantom doorway.
 box([.23,1.26,3.61],at(-2.575,1.84,-.32),dark);
 box([.122,.49,2.79],at(-2.704,2.146,-.32),mats.steel);
 for(const w of [-1.20,.56])rod(at(-2.643,1.25,w),at(-2.398,.692,w),.056,seal);
 for(const w of [-1.57,1.23])box([.114,.20,.101],at(-2.70,2.145,w),teal);
 for(const m of kit.build(group)){m.receiveShadow=true;objects.push(m);}
 let phase='veille';
 function setPhase(neutralized,held){
  const next=separationProfile(neutralized,held);phase=next.phase;
  signal.color.setHex(next.signal);leds.color.setHex(next.trim);
 }
 return {setPhase,stats:()=>({phase,channels:3,batches:objects.length,
  triangles:objects.reduce((n,m)=>n+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0)}),
  dispose(){for(const m of objects)m.geometry.dispose();for(const m of [dark,teal,seal,signal,leds])m.dispose();group.removeFromParent();}
 };
}
