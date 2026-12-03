import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
import {ORDRE_CORE_TOWERS as TOWERS} from './m19-confrontation.js';

export function createCoreShowpiece(T,stage,{low=false}={}){
 const group=new T.Group();group.name='ORDRE / galeries de calcul monumentales';stage.add(group);
 const map=new Map(),tmp=new T.Object3D(),mats=[],geos=new Set();
 const box=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,low?8:12);geos.add(box);geos.add(cyl);
 const pbr=(color,r=.58,m=.38,extra={})=>{const a=new T.MeshStandardMaterial({color,roughness:r,metalness:m,...extra});mats.push(a);return a;};
 const frame=pbr(0x505c6c,.44,.74),zinc=pbr(0x879aab,.42,.71),trim=pbr(0x212933,.71,.40),pipe=pbr(0x756960,.53,.74),insulator=pbr(0x2d3b49,.60,.44);
 const status=TOWERS.map(({tint})=>pbr(tint,.42,.36,{emissive:tint,emissiveIntensity:.72}));
 const white=pbr(0xb3c3cf,.48,.29,{emissive:0x729eba,emissiveIntensity:.36});
 function add(geo,m,p,s,rotation){
  if(!map.has(m))map.set(m,[]);
  tmp.position.set(...p);tmp.scale.set(...s);
  if(rotation)tmp.quaternion.copy(rotation);else tmp.quaternion.identity();
  tmp.updateMatrix();map.get(m).push((geo.index?geo.toNonIndexed():geo.clone()).applyMatrix4(tmp.matrix));
 }
 const slab=(m,x,y,z,w,h,d)=>add(box,m,[x,y,z],[w,h,d]);
 function bar(a,b,w,d,m,geo=box){
  const v=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a));
  const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize());
  add(geo,m,a.map((v,i)=>(v+b[i])/2),[w,v.length(),d],q);
 }
 for(const [i,p] of TOWERS.entries()){
  const x=p.x,y=p.y,z=p.z,big=i<2,bigH=big?7.12:5.43,w=big?1.11:.84,deep=big?.98:.78;
  const q=status[i],n=big?7:5;
  slab(trim,x,y+.10,z,w*2.08,.20,deep*2.12);
  for(const a of [-1,1])for(const b of [-1,1]){
   const X=x+a*w*.89,Z=z+b*deep*.85;
   slab(zinc,X,y+.232,Z,.28,.13,.31);
   add(cyl,frame,[X,y+.317,Z],[.076,.042,.076]);
   bar([X,y+.29,Z],[x+a*w*.78,y+bigH-.17,z+b*deep*.72],.13,.14,frame);
   bar([X,y+.68,Z],[x+a*w*.53,y+1.62,z+b*deep*.69],.060,.073,zinc);
  }
  for(const X of [-.84,.84]){
   bar([x+w*X,y+.35,z+deep*.90],[x+w*X,y+bigH-.66,z+deep*.86],.05,.062,white);
   bar([x+w*X,y+.45,z-deep*.68],[x+w*X,y+bigH-.61,z-deep*.68],.077,.077,pipe,cyl);
   for(let b=0;b<n;b++)add(cyl,insulator,[x+w*X,y+.65+b*.86,z-deep*.68],[.103,.084,.103]);
  }
  for(let j=0;j<n;j++){
   const h=y+.68+j*(big?.886:.887),fade=1-.007*j;
   slab(insulator,x,h,z,w*1.76*fade,.77,deep*1.56);
   slab(frame,x,h+.334,z,w*1.86,.079,deep*1.68);
   for(const g of [-1,1]){
    slab(trim,x+g*w*.47,h,z+deep*.81,w*.72,.52,.094);
    slab(zinc,x+g*w*.47,h+.195,z+deep*.88,w*.65,.066,.059);
    const X=x+g*w*.53;
    slab(q,X-g*.20,h-.151,z+deep*.881,.24,.046,.048);
    for(let k=0;k<(low?5:8);k++){
     const a=low?5:8;
     slab(frame,X+(k-(a-1)/2)*.066,h+.015,z+deep*.889,.028,.22,.034);
    }
    slab(pipe,X+g*.202,h-.11,z+deep*.882,.07,.095,.07);
   }
   for(const d of [-1,1]){
    bar([x+d*w*.79,h-.31,z-deep*.78],[x+d*w*.79,h+.30,z+deep*.80],.049,.06,pipe);
    bar([x+d*w*.81,h+.28,z-deep*.77],[x+d*w*.81,h-.28,z+deep*.81],.043,.05,zinc);
   }
  }
  slab(trim,x,y+bigH-.15,z,w*1.92,.31,deep*1.74);
  for(const b of [-1,1]){
   bar([x+b*w*.84,y+bigH-.35,z-deep*.78],[x+b*w*.84,y+bigH-.26,z+deep*.81],.12,.148,frame);
   bar([x+b*w*.48,y+bigH-.35,z-deep*.78],[x+b*w*.48,y+bigH-.26,z+deep*.81],.078,.087,q);
  }
 }
 // The overhead connection clears the central lane; nothing is drawn on
 // the floor as an activation marker.
 for(let j=0;j<4;j++){
  const y=18.13+j*.135,z=-96.91+j*.10;
  bar([100.88,y,z],[104.42,y+.49,z],.081,.068,pipe,cyl);
  bar([104.42,y+.49,z],[107.58,y+.49,z],.074,.070,j%2?white:status[1],cyl);
  bar([107.58,y+.49,z],[110.49,y,z],.075,.075,pipe,cyl);
 }
 for(const x of [102.35,105.95,109.55]){
  slab(frame,x,18.55,-96.74,.35,.08,.56);
  slab(zinc,x,18.39,-96.74,.11,.34,.12);
 }
 const objects=[];
 for(const [m,list] of map){
  const g=mergeGeometries(list);list.forEach(g=>g.dispose());if(!g)continue;
  const o=new T.Mesh(g,m);o.name='Noyau / lot consolidé';geos.add(g);objects.push(o);group.add(o);
 }
 const a=new T.PointLight(0xff6e7c,26,10,2),b=new T.PointLight(0x6abcec,35,11,2);
 a.position.set(100.9,15.2,-95.7);b.position.set(109.8,15.8,-95.9);group.add(a,b);
 let last=null;
 function update(t,{neutralized=false,relays=0,reduced=false,player}={}){
  const near=!player||Math.abs(player.x-105)<35&&Math.abs(player.z+94)<35;
  group.visible=near;
  const wave=reduced?0:Math.sin(t*1.22)*.032;
  status.forEach((m,i)=>{
   const base=neutralized?(i===1?.43:.13):Math.max(.26,.86-relays*.105);
   m.emissiveIntensity=base+wave*(i%2?.54:1);
  });
  a.intensity=neutralized?4:26;
  b.intensity=neutralized?17:35;
  last={visible:near,towers:TOWERS.length,mode:neutralized?'canal-maintenu':'contrôle',batches:objects.length};
 }
 update(0);
 return{update,stats:()=>last,dispose(){group.removeFromParent();for(const m of mats)m.dispose();for(const g of geos)g.dispose();}};
}
