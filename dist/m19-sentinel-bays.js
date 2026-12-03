const Y=12;
export const SENTINEL_BAYS=Object.freeze([
 {id:'A',x:98.95,z:95.7,face:1},{id:'B',x:112.65,z:95.7,face:-1},
].map(Object.freeze));
export function sentinelBayColliders(){
 return SENTINEL_BAYS.map(c=>({kind:'banc de sentinelles',x:c.x-c.face*.13,z:c.z,y:Y,hx:1.04,hz:4.63,height:4.56,navPad:.10}));
}
export function renderSentinelBays(T,{geo,mats,box,cyl,inst,beam,sign,light,compact}){
 mats.sentinelSteel=new T.MeshStandardMaterial({color:0x899aa7,metalness:.59,roughness:.43});
 mats.sentinelCarbon=new T.MeshStandardMaterial({color:0x3f4a55,metalness:.57,roughness:.53});
 mats.sentinelTan=new T.MeshStandardMaterial({color:0xab8357,metalness:.48,roughness:.63});
 mats.sentinelLamp=new T.MeshStandardMaterial({color:0xc074ff,emissive:0xc074ff,emissiveIntensity:.96,roughness:.32});
 const solid=(points,depth)=>{
  const s=new T.Shape();
  points.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelThickness:.045,bevelSize:.038,bevelSegments:1});g.translate(0,0,-depth/2);return g;
 };
 geo.sentinelChest=solid([[-.72,.49],[-.86,.10],[-.62,-.13],[-.34,-.67],[.34,-.67],[.62,-.13],[.86,.10],[.72,.49],[.47,.60],[-.47,.60]],.50);
 geo.sentinelMask=solid([[-.27,.26],[-.38,.04],[-.26,-.23],[-.09,-.29],[.16,-.26],[.32,-.13],[.39,.06],[.24,.26]],.36);
 geo.sentinelShield=solid([[-.23,.26],[-.32,.08],[-.28,-.38],[.20,-.44],[.29,-.15],[.29,.21],[.13,.34]],.27);
 geo.sentinelSocket=new T.TorusGeometry(.24,.056,6,compact?12:18);
 const sources=[];
 for(const a of SENTINEL_BAYS){
  const turn=a.face*Math.PI/2, z=a.z, x=a.x;
  const P=(u,y,v)=>[x+a.face*v,Y+y,z-a.face*u];
  const B=(u,y,v,w,h,d,m)=>box(...P(u,y,v),w,h,d,m,turn);
  const I=(g,m,u,y,v,w,h,d)=>inst(g,m,...P(u,y,v),w,h,d,0,turn,0);
  const L=(a,b,w,m,g)=>beam(P(...a),P(...b),w,m,g);
  const metal=a.face===1?'sentinelSteel':'sentinelTan';
  for(const u of [-4.47,4.47]){
   B(u,.13,-.52,.40,.26,1.14,'sentinelCarbon');
   B(u,2.1,-.70,.23,4.10,.28,'sentinelCarbon');
   L([u,.30,-.85],[u,1.14,-.24],.13,metal);
   L([u,3.98,-.53],[u,3.20,.38],.115,'sentinelSteel');
  }
  for(const y of [.23,4.22])B(0,y,-.55,9.12,.24,.34,'sentinelCarbon');
  for(const u of [-3.02,0,3.02]){
   B(u,.20,.03,2.11,.40,1.93,'sentinelCarbon');
   for(const offset of [-.78,.78]){
    L([u+offset,.39,-.83],[u+offset,4.13,-.83],.13,'sentinelCarbon');
    L([u+offset,1.1,-.74],[u+offset,3.62,-.68],.045,'sentinelLamp','cyl');
   }
   for(const v of [-.33,.33])B(u,.43,v,1.59,.066,.094,metal);
   const compactUnit=Math.abs(u)>1?1:.875,hh=1+u*.021;
   L([u,4.12,-.51],[u,3.43,-.44],.15,'sentinelSteel','cyl');
   B(u,3.61,-.32,.46,.39,.61,'sentinelCarbon');
   I('cyl','sentinelCarbon',u,2.34*hh,-.20,.41,.69,.36);
   I('sentinelChest',metal,u,2.55*hh,-.19,compactUnit,1,1);
   I('sentinelSocket','sentinelCarbon',u,2.52*hh,.114,.88,.88,.88);
   B(u,2.52*hh,.196,.24,.08,.048,'sentinelLamp');
   I('sentinelMask','sentinelCarbon',u,3.36*hh,-.13,1.0,1.09,1);
   L([u-.235,3.38*hh,.075],[u+.235,3.38*hh,.075],.041,'sentinelLamp','cyl');
   for(const q of [-1,1]){
    I('sentinelShield',metal,u+q*.77,2.72*hh,-.16,.83,.76,1);
    L([u+q*.72,2.73*hh,-.18],[u+q*.87,1.87*hh,-.14],.10,'sentinelCarbon','cyl');
    I('sentinelShield','sentinelCarbon',u+q*.87,1.76*hh,-.12,.60,.59,.65);
    L([u+q*.26,1.94*hh,-.16],[u+q*.31,.75*hh,-.21],.179,'sentinelSteel','cyl');
    I('sentinelShield',metal,u+q*.31,1.12*hh,-.01,.57,1.05,.75);
    B(u+q*.31,.63,.03,.35,.19,.61,'sentinelCarbon');
   }
  }
  B(0,4.48,.11,4.36,.71,.24,'sentinelCarbon');
  for(const u of [-1.76,1.76])L([u,4.22,-.55],[u,4.45,.11],.135,'sentinelSteel');
  sign('SENTINELLES · '+a.id,...P(0,4.48,.268),4.09,.51,'#d7c8fa',{yaw:turn,faction:'ordre',sub:'BAIES DE MAINTENANCE / HORS SERVICE',family:'restricted',mounted:true});
  B(0,4.07,.51,7.88,.18,.23,'sentinelCarbon');
  L([-3.8,3.94,.56],[3.8,3.94,.56],.067,'sentinelLamp','cyl');
  sources.push(light(...P(0,3.60,1.5),0xa48bff,81,13));
 }
 let locked=false;
 function setLocked(v){
  if(v===locked)return;locked=v;
  mats.sentinelLamp.emissive.setHex(locked?0x71899a:0xc074ff);mats.sentinelLamp.emissiveIntensity=locked?.35:.96;
  mats.sentinelLamp.color.setHex(locked?0x536571:0xc074ff);
  for(const l of sources){l.color=locked?0x6ab4dd:0xa48bff;l.intensity=locked?40:81;}
 }
 return {setLocked,stats:()=>({bays:SENTINEL_BAYS.length,shells:6,locked})};
}
