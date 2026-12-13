import {limb,merge} from './geo.js';

// Same portal and deck as the greenhouse GLB. The runtime moves the cabin
// group along with its original deck, but never moves the landing equipment.
export const GREENHOUSE_CARGO={x:116.48,gate:-18.25,rear:-15.27};
const tint={
 anthracite:0x343b3c,steel:0x626e64,zinc:0xadb4a7,rust:0x77594a,
 cream:0xc2b99f,rubber:0x363936,ivory:0xd9e4ca,ochre:0x9a7849
};
const signals={
 closed:[0xbd5449,0xc43227],moving:[0xd9a653,0xc47a21],
 open:[0x91cda3,0x6ab67c],lowered:[0x576568,0x284043]
};
export function cargoSignal(gate,ride){
 return ride>=1?'lowered':ride>0||gate>.025&&gate<.97?'moving':gate>=.97?'open':'closed';
}
export function attachGreenhouseLiftDetails(T,building,{low=false}={}){
 const x=GREENHOUSE_CARGO.x,z=GREENHOUSE_CARGO.gate,b=GREENHOUSE_CARGO.rear;
 const landing=new T.Group();landing.name='Monte-charge / cadre et quai';
 const cabin=new T.Group();cabin.name='Monte-charge / accessoires de cabine';
 building.add(landing,cabin);
 const signalMaterial=new T.MeshStandardMaterial({roughness:.48,emissiveIntensity:.62});
 const mats=[
  new T.MeshStandardMaterial({vertexColors:true,roughness:.82}),
  new T.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.37}),
  new T.MeshStandardMaterial({vertexColors:true,roughness:.48,emissive:0xc9d2b7,emissiveIntensity:.31}),
  signalMaterial
 ];
 let list;
 function add(geo,c,k){
  if(geo.index){const converted=geo.toNonIndexed();geo.dispose();geo=converted;}
  const cp=new T.Color(tint[c]),p=geo.attributes.position,rgb=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){
   const tone=.9+.085*Math.sin(p.getX(i)*3.19+p.getZ(i)*1.21+p.getY(i)*3.3)**2;
   rgb.set([cp.r*tone,cp.g*tone,cp.b*tone],3*i);
  }
  list[k].push([geo,rgb]);
 }
 function box(c,a,y,q,w,h,d,k=0){add(new T.BoxGeometry(w,h,d).translate(a,y,q),c,k);}
 const bar=(c,a,b,r=.028,k=1)=>add(limb(a,b,r,r,low?5:7),c,k);
 const pipe=(c,pts,r=.028,k=1)=>pts.slice(1).forEach((q,i)=>bar(c,pts[i],q,r,k));
 function mount(group,maker){
  list=[[],[],[],[]];maker();
  list.forEach((batch,k)=>{
   if(!batch.length)return;
   const geom=merge(batch.map(([q])=>q)),rgb=new Float32Array(geom.attributes.position.count*3);let off=0;
   for(const [q,d] of batch){rgb.set(d,off);off+=d.length;q.dispose();}
   if(k!==3)geom.setAttribute('color',new T.BufferAttribute(rgb,3));
   const part=new T.Mesh(geom,mats[k]);part.name=k===3?'Balises du monte-charge':k===2?'Diffuseurs encastrés':k===1?'Acier du monte-charge':'Protections et rupteurs';
   part.castShadow=false;part.receiveShadow=k<2;group.add(part);
  });
 }
 mount(landing,()=>{
  for(const s of [-1,1]){
   const u=x+s*2.35;
   // Flat column strips screw into the existing concrete supports, not into the opening.
   box('anthracite',u,1.87,z-.568,.341,3.54,.145,1);
   box('steel',u,1.875,z-.656,.273,3.45,.077,1);
   box('zinc',u,.255,z-.713,.406,.38,.17,1);
   for(const y of [.51,1.31,2.13,3.19]){
    box('anthracite',u,y,z-.702,.297,.046,.048,1);
    bar('zinc',[u+s*.093,y,z-.738],[u+s*.093,y,z-.759],.019);
   }
   const v=u+s*.194;
   box('anthracite',v,2.60,z-.803,.266,.468,.165,1);
   box('zinc',v,2.76,z-.898,.291,.083,.086,1);
   box('ivory',v,2.625,z-.906,.137,.173,.028,3);
   pipe('rubber',[[v,2.37,z-.784],[v,2.12,z-.642],[u+s*.049,1.94,z-.64]],.023,0);
  }
  // Folded head plate and low-profile sill are independent of the moving doors.
  box('anthracite',x,3.799,z-.408,4.745,.179,.339,1);
  box('zinc',x,3.893,z-.556,4.83,.063,.193,1);
  for(const u of [x-1.42,x-.48,x+.48,x+1.42]){
   box('rubber',u,3.751,z-.554,.805,.081,.173,1);
   box('ivory',u,3.706,z-.554,.671,.023,.091,2);
  }
  for(const q of [-.181,-.247]){
   box('steel',x,.027,z+q,4.27,.021,.034,1);
  }
  for(const u of [x-1.96,x+1.96]){
   box('ochre',u,.036,z-.468,.167,.022,.65);
  }
 });
 mount(cabin,()=>{
  for(const s of [-1,1]){
   const u=x+s*1.989;
   // Floor edges sit inside the original painted perimeter of the deck.
   box('rubber',u,.065,-16.682,.209,.064,2.788);
   box('zinc',u,.102,-16.68,.172,.028,2.725,1);
   box('steel',u,1.118,-16.686,.144,.082,2.678,1);
   box('steel',u,.27,-16.689,.071,.089,2.713,1);
   for(const q of [-17.79,-16.87,-15.60]){
    box('anthracite',u,.559,q,.094,1.07,.106,1);
    box('zinc',u,.124,q,.216,.043,.195,1);
    for(const a of [-.067,.067])bar('zinc',[u+a,.136,q],[u+a,.158,q],.018);
   }
   // The lower panels are slightly inset behind the side handrails.
   box(s>0?'steel':'anthracite',u+s*.037,.616,-16.110,.039,.517,1.462,1);
   for(const q of [-16.654,-15.676])box('zinc',u-s*.004,.622,q,.079,.477,.047,1);
  }
  // Shallow back assembly behind the original command, fixed to the cabin frame.
  box('steel',x,1.108,b+.021,3.92,.082,.103,1);
  box('rubber',x,.491,b-.020,3.814,.219,.091);
  for(const u of [x-1.955,x+1.955]){
   box('steel',u,1.241,b+.043,.105,2.418,.116,1);
   bar('zinc',[u,2.412,b+.054],[u,2.435,b-.412],.039);
  }
  box('anthracite',x,2.415,b-.152,3.976,.179,.474,1);
  for(const u of [x-.987,x+.987]){
   box('ivory',u,2.315,b-.246,1.694,.036,.185,2);
  }
  // Exposed moving shoe at each side; these descend with the cabin.
  for(const u of [x-2.125,x+2.125]){
   box('rust',u,.271,-16.742,.135,.281,.384,1);
   box('steel',u,.431,-16.742,.157,.128,.321,1);
  }
 });
 let last;
 function setMotion(gate,ride){
  const next=cargoSignal(gate,ride);if(last===next)return;
  last=next;const [main,emissive]=signals[next];signalMaterial.color.setHex(main);signalMaterial.emissive.setHex(emissive);
  landing.userData.signal=next;
 }
 setMotion(0,0);
 return {landing,cabin,setMotion};
}
