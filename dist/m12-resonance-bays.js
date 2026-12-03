// Both bay entrances face the resonator.
export const RESONANCE_BAYS=Object.freeze([
 {id:'triage',name:'TRIAGE',sub:'AEGIS · POSTE DE SOINS',x:-4.8,z:-46.8,facing:1,tint:0xffbc82},
 {id:'optique',name:'OPTIQUE',sub:'AEGIS · CALIBRATION DES ÉMETTEURS',x:14.5,z:-46.3,facing:-1,tint:0x5cdffa},
].map(Object.freeze));
export const RESONANCE_DECK=16;
export function bayPoint(b,u,y,v){return [b.x+b.facing*v,RESONANCE_DECK+y,b.z-b.facing*u];}
export const bayCollisionSpec=b=>[
 ...[-1,1].flatMap(a=>[-1,1].map(s=>({id:'ancrage',u:a*2.15,v:s*2.02,bottom:0,w:.54,d:.54,h:2.47}))),
 {id:'paroi arrière',u:0,v:-2.09,bottom:0,w:4.15,d:.22,h:2.5},
 {id:'enseigne',u:0,v:2.28,bottom:2.32,w:2.76,d:.16,h:.50},
 ...(b.id==='triage'
 ? [-1.03,1.03].map(u=>({id:'brancard',u,v:-.52,bottom:0,w:.76,d:2.27,h:.83}))
 : [{id:'banc optique',u:0,v:-1.45,bottom:0,w:3.58,d:.96,h:1.04},{id:'bobine',u:-1.29,v:.7,bottom:0,w:.82,d:.82,h:1.10}]),
 // Solid canopy clearance even at its lowest point, independent of decorative ribs.
 {id:'auvent',u:0,v:0,bottom:2.71,w:4.8,d:4.90,h:.12},
];
export function renderResonanceBays(T,{mats,geo,inst,cyl,beam,box,sign,light,compact}){
 const shell=new T.Shape();
 // Folded cross-section: each edge touches the next supporting fold.
 shell.moveTo(-2.40,2.77);shell.lineTo(-1.36,3.39);shell.lineTo(1.36,3.39);shell.lineTo(2.40,2.77);
 shell.lineTo(2.40,2.71);shell.lineTo(1.33,3.25);shell.lineTo(-1.33,3.25);shell.lineTo(-2.40,2.71);shell.closePath();
 const folded=new T.ExtrudeGeometry(shell,{depth:.91,bevelEnabled:false,steps:1});folded.translate(0,0,-.455);
 const tubular=new T.TorusGeometry(.36,.039,6,compact?12:20),rounded=new T.CapsuleGeometry(.29,1.45,3,8);
 geo.bayFold=folded;geo.bayCoil=tubular;geo.bayPad=rounded;
 mats.bayEnamel=new T.MeshStandardMaterial({color:0xafb5be,metalness:.43,roughness:.43});
 mats.bayCopper=new T.MeshStandardMaterial({color:0x91644a,metalness:.48,roughness:.54});
 mats.bayFoam=new T.MeshStandardMaterial({color:0xa9d0c8,metalness:0,roughness:.85});
 mats.bayGlass=new T.MeshStandardMaterial({color:0x5c8899,metalness:.28,roughness:.29});
 const activeLights=[];
 for(const b of RESONANCE_BAYS){
  const triage=b.id==='triage',rot=b.facing*Math.PI/2,accent=triage?'warm':'blue',structure=triage?'bayCopper':'steel';
  const at=(u,y,v)=>bayPoint(b,u,y,v);
  const localBox=(u,y,v,w,h,d,m)=>box(...at(u,y,v),w,h,d,m,rot);
  const localBeam=(a,c,w,m,g)=>beam(at(...a),at(...c),w,m,g);
  const localInst=(g,m,u,y,v,w,h,d,rx=0)=>inst(g,m,...at(u,y,v),w,h,d,rx,rot);
  for(const s of [-1,1]) for(const q of [-1,1]){
   const u=s*2.15,v=q*2.02;
   cyl(...at(u,.085,v),.27,.17,'steel');
   localBeam([u,.12,v],[u,2.82,v],.16,structure,'cyl');
   localBeam([u,2.34,v],[s*1.65,3.13,v],.095,'dark','cyl');
   for(const a of [-1,1])cyl(...at(u+a*.124,.179,v),.032,.035,'gold');
  }
  for(const v of [-1.96,-.98,0,.98,1.96])localInst('bayFold','bayEnamel',0,0,v,1,1,1);
  for(const u of [-2.32,2.32]){
   localBeam([u,2.74,-2.43],[u,2.74,2.43],.069,structure,'cyl');
   localBeam([u,2.65,-2.04],[u,2.65,2.04],.053,accent,'cyl');
  }
  // Real wall optically divided into tempered panels and bolted kickplate.
  for(const u of [-1.58,-.52,.52,1.58]){
   localBox(u,.59,-2.09,.995,1.02,.16,'dark');
   localBox(u,1.78,-2.10,.99,1.34,.16,'bayGlass');
   localBeam([u-.51,.13,-1.98],[u-.51,2.58,-1.98],.049,structure,'cyl');
   localBeam([u-.44,1.12,-1.98],[u+.44,1.12,-1.98],.041,accent,'cyl');
  }
  localBeam([-2.14,2.52,-1.98],[2.14,2.52,-1.98],.11,'dark');
  const labelPoint=at(0,2.56,2.377);
  localBox(0,2.57,2.28,2.76,.50,.16,'dark');
  sign(b.name,...labelPoint,2.65,.48,triage?'#ffe1bd':'#8deaff',{yaw:rot,sub:b.sub});
  activeLights.push(light(...at(0,2.55,.65),b.tint,triage?40:32,7));
  if(triage){
   for(const u of [-1.03,1.03]){
    localInst('bayPad','bayFoam',u,.77,-.52,1,.99,.29,Math.PI/2);
    for(const a of [-1,1])for(const q of [-1,1]){
     localBeam([u+a*.27,.17,-.52+q*.78],[u+a*.15,.67,-.52-q*.78],.043,'steel','cyl');
     localInst('bayCoil','rubber',u+a*.27,.132,-.52+q*.78,.3,.3,.57);
    }
    for(const a of [-1,1])localBeam([u+a*.32,.75,-1.5],[u+a*.32,.75,.47],.043,'bayCopper','cyl');
    localInst('bayPad','white',u,.85,-1.21,.88,.25,.30,Math.PI/2);
   }
   // Medical oxygen is represented as a non-interactive cabinet prop.
   // The whole folded shelf is attached above the existing rear wall line,
   // across the high backstop of the medical stretchers, outside the aisle.
   for(const u of [-1.53,1.53]){
    localBeam([u,1.17,-2.015],[u,1.66,-1.89],.053,'steel','cyl');
    localBeam([u,1.45,-1.88],[u,1.45,-1.70],.042,'steel','cyl');
    for(const n of [-.11,.11]){
     localBeam([u+n,1.50,-1.86],[u+n,1.78,-1.86],.074,'white','cyl');
     localBeam([u+n,1.78,-1.86],[u+n,1.84,-1.86],.031,'dark','cyl');
     localInst('bayCoil','steel',u+n,1.54,-1.86,.132,.132,.15,Math.PI/2);
    }
    localBeam([u-.24,1.44,-1.75],[u+.24,1.44,-1.75],.043,'bayCopper','cyl');
   }
   for(const u of [-1.77,1.77]){localBox(u,1.62,-1.96,.41,.19,.09,'white');localBox(u,1.62,-1.90,.12,.34,.06,'red');localBox(u,1.62,-1.865,.34,.11,.08,'red');}
  }else{
   localBox(0,.98,-1.45,3.58,.12,.96,'steel');
   for(const u of [-1.65,1.65]){
    localBeam([u,.09,-1.60],[u,.93,-1.24],.10,'dark','cyl');
    localBeam([u,.20,-1.22],[u,.93,-1.60],.067,'steel','cyl');
   }
   for(const u of [-1,0,1]){
    localInst('bayCoil','bayCopper',u,1.3,-1.62,.92,.78,.85);
    localInst('bayCoil','blue',u,1.3,-1.59,.66,.57,.45);
    localBox(u,1.15,-1.45,.29,.12,.12,'steel');
   }
   cyl(...at(-1.29,.21,.7),.41,.4,'dark');
   cyl(...at(-1.29,.62,.7),.27,.52,'bayCopper');
   for(let j=0;j<5;j++)localInst('bayCoil',j===4?'blue':'steel',-1.29,.46+j*.14,.70,.91,.91,1,Math.PI/2);
   localBeam([-1.29,.12,.7],[-1.88,.12,.7],.052,'rubber','cyl');
   localBeam([-1.88,.12,.7],[-1.88,.12,-1.93],.052,'rubber','cyl');
  }
 }
 return {count:RESONANCE_BAYS.length,setActive(active){activeLights[1].intensity=active?48:32;}};
}
