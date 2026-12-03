export const HELIX_ANCHORS=Object.freeze([
 {id:'A',x:49.3,y:12,z:28.55}, {id:'B',x:61.5,y:12,z:28.55},
].map(Object.freeze));
export function anchorBankColliders(){
 return HELIX_ANCHORS.map(p=>({kind:'ancrage HELIX',x:p.x,z:p.z,y:p.y,hx:1.28,hz:2.26,height:5.8,navPad:.07}));
}
export function renderAnchorBank(T,{geo,mats,box,cyl,inst,beam,sign,light,compact}){
 mats.anchorMachined=new T.MeshStandardMaterial({color:0x9ca6a6,metalness:.68,roughness:.43});
 mats.anchorYellow=new T.MeshStandardMaterial({color:0xb08541,metalness:.38,roughness:.63});
 mats.anchorCarbon=new T.MeshStandardMaterial({color:0x3e4c54,metalness:.52,roughness:.52});
 const signal=new T.MeshStandardMaterial({color:0xffae6d,emissive:0xff9f58,emissiveIntensity:1.0,roughness:.28});
 mats.anchorSignal=signal;
 const side=new T.Shape();
 const hull=[[-1.28,.2],[-1.2,.62],[-.91,2.24],[-.82,4.90],[-.47,5.63],[.47,5.63],[.82,4.9],[.91,2.24],[1.2,.62],[1.28,.2]];
 hull.forEach(([x,y],i)=>i?side.lineTo(x,y):side.moveTo(x,y));side.closePath();
 const hole=new T.Path();const window=[[-.45,.65],[.45,.65],[.49,4.22],[.36,5.04],[-.36,5.04],[-.49,4.22]];
 window.forEach(([x,y],i)=>i?hole.lineTo(x,y):hole.moveTo(x,y));hole.closePath();side.holes.push(hole);
 geo.anchorFrame=new T.ExtrudeGeometry(side,{depth:.20,bevelEnabled:true,bevelThickness:.045,bevelSize:.034,bevelSegments:1});geo.anchorFrame.translate(0,0,-.10);
 geo.anchorBand=new T.TorusGeometry(.35,.063,7,compact?14:22);
 const lightBank=[];
 for(const a of HELIX_ANCHORS){
  const {x,y,z}=a;
  for(const q of [-1,1]){
   inst('anchorFrame','anchorCarbon',x,y,z+q*1.83,1,1,1);
   box(x,y+.135,z+q*1.82,2.36,.27,.68,'anchorMachined');
   for(const s of [-1,1])for(const offset of [-.22,.22])cyl(x+s*.87,y+.291,z+q*1.82+offset,.089,.055,'steel');
   for(const s of [-1,1]){
    beam([x+s*.91,y+.56,z+q*1.72],[x+s*.83,y+4.51,z+q*.17],.126,'anchorYellow');
   }
   box(x,y+5.33,z+q*.95,1.10,.44,1.96,'anchorMachined');
  }
  for(const q of [-1,1])for(const h of [.72,4.97])beam([x+q*.80,y+h,z-1.77],[x+q*.80,y+h,z+1.77],.13,'anchorCarbon');
  // Helix stabilizer, with a telescoped body visually tied into the structure.
  beam([x,y+.32,z+.96],[x,y+3.45,z+.16],.37,'anchorCarbon','cyl');
  beam([x,y+3.00,z+.27],[x,y+5.32,z-.30],.224,'anchorMachined','cyl');
  for(const h of [1.01,2.9,3.22,4.31]){
   const zz=z+.96-(h-.32)*.253;
   inst('anchorBand',h<3?'anchorYellow':'anchorMachined',x,y+h,zz,1,1,.95,Math.PI/2+.24);
  }
  beam([x-.60,y+1.02,z+.76],[x+.61,y+1.02,z+.76],.104,'copper','cyl');
  beam([x+.59,y+1.02,z+.76],[x+.63,y+3.68,z-.70],.13,'copper','cyl');
  beam([x+.63,y+3.68,z-.70],[x+.62,y+5.1,z-.53],.092,'copper','cyl');
  box(x,y+3.56,z+2.006,.78,.09,.075,'anchorSignal');
  box(x,y+3.56,z+1.91,.95,.20,.14,'anchorCarbon');
  box(x,y+4.42,z+1.80,1.96,.57,.22,'anchorCarbon');
  for(const q of [-1,1])beam([x+q*.80,y+4.46,z+1.40],[x+q*.79,y+4.42,z+1.80],.11,'anchorMachined');
  sign('ANCRAGE '+a.id,x,y+4.42,z+1.948,1.76,.41,'#ffe5ae',{faction:'ordre',sub:'HELIX / COMPENSATION',family:'industrial',mounted:true});
  lightBank.push(light(x,y+3.65,z+2.55,0xffac69,62,12));
 }
 // Upper cable tray connects both assemblies above the circulation, preserving visible clearance.
 for(const dz of [-.36,.36]){
  beam([HELIX_ANCHORS[0].x,18.75,28.55+dz],[HELIX_ANCHORS[1].x,18.75,28.55+dz],.134,'anchorCarbon');
  for(let i=0;i<11;i++){const x=HELIX_ANCHORS[0].x+i*1.22;
   beam([x,18.665,28.20],[x,18.665,28.901],.079,'steel');
  }
 }
 for(const p of HELIX_ANCHORS){
  beam([p.x,17.58,28.55],[p.x,18.77,28.55],.096,'copper','cyl');
  beam([p.x,18.82,28.55],[p.x,20.05,28.55],.077,'anchorMachined','cyl');
 }
 let calibrated=false;
 function setCalibrated(value){
  if(calibrated===value)return;calibrated=value;
  const color=value?0x6ee9ae:0xff9f58;
  signal.color.setHex(color);signal.emissive.setHex(color);
  for(const l of lightBank){l.color=value?0x52d2a4:0xffac69;l.intensity=value?53:62;}
 }
 return {setCalibrated,stats:()=>({banks:HELIX_ANCHORS.length,calibrated})};
}
