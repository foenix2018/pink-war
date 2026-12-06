import { Assembly, bevelBox, limb, matrix, profile } from './geo.js';
import { metricUvs } from './m19bis-front-materials.js';
import { createOrdreProjection } from './m19-projection.js?v=m19-visage-face';
import { ORDRE_ROOM as P, ORDRE_FLOORS, ORDRE_RIBS } from './m19bis-ordre-plan.js';

export function buildOrdreRoom(T,root,M,surfaces,{low=false}={}) {
 const {y,z,projection}=P;
 const room=new T.Group(),roof=new T.Group(),gate=new T.Group();
 room.name='19 bis / salle de projection d’ORDRE';room.add(roof,gate);root.add(room);room.visible=false;
 const light=(color)=>new T.MeshBasicMaterial({color,toneMapped:false});
 const mk=(c,r,m)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
 const mats={stone:surfaces.thresholdConcrete,deck:surfaces.thresholdDeck,steel:surfaces.plate,coal:surfaces.burnt,
    iron:M.iron,dark:mk(0x151925,.61,.38),titanium:mk(0x737680,.53,.60),bronze:mk(0x805b49,.64,.50),
    wire:mk(0x242735,.81,.21),glass:mk(0x20364d,.24,.25),ice:light(0x9bd5ff),white:light(0xfce6df),
    rose:light(0xff6280),ember:light(0xec9860)};
 const scale={stone:5.76,deck:4.20,steel:3.40,coal:3.34};
 const base=new Assembly(),top=new Assembly(),door=new Assembly();let a=base;
 function add(g,k,m=null){
  if(scale[k]){const uv=metricUvs(g,m,scale[k]);a.add(uv,mats[k],null,false);uv.dispose();}
  else a.add(g,mats[k],m,false);
  g.dispose();
 }
 const box=(k,x,h,zz,w,th,d,r=.075,rot=[0,0,0])=>add(bevelBox(w,th,d,Math.min(r,Math.min(w,th,d)/3),1),k,matrix([x,h,zz],rot));
 const bar=(k,p,q,r,r0=r,count=low?7:10)=>add(limb(p,q,r,r0,count),k);
 const face=(k,x,points,d)=>add(profile(points,d,.075),k,matrix([x,y,z]));
 const cat=(k,x,coords,d)=>{for(let i=0;i<coords.length-1;i++){
   const [u,h]=coords[i],[v,j]=coords[i+1];bar(k,[x,y+h,z+u],[x,y+j,z+v],d,d,low?6:9);
 }};
 for(const f of ORDRE_FLOORS)box('coal',f.x,y-.293,z,f.hx*2,.586,f.hz*2,.124);
 for(let i=0;i<10;i++)for(let j=0;j<7;j++){
  const w=3.98,d=4.08,xx=359.91+(i+.5)*w,zz=z+(j-3)*d;
  box(j===0||j===6?'stone':j===3?'coal':'deck',xx,y-.013,zz,w-.043,.048,d-.045,.010);
  if(j===2||j===4){
   const q=zz+(j===2?-.69:.69);
   box('titanium',xx,y+.019,q,w-.042,.025,.089,.009);
   if(i%2===0)box('ice',xx,y+.041,q,.65,.017,.041,.004);
  }
 }
 for(const s of [-1,1]){
  const side=z+s*14.37;
  box('stone',356.55,y+3.68,z+s*4.22,7.08,7.36,.71,.18);
  box('stone',359.86,y+10.84,z+s*9.39,1.25,21.76,10.57,.14);
  for(let i=0;i<6;i++){
   const x=363.21+i*6.61;
   box('stone',x,y+11.03,side,6.6,22.07,1.22,.19);
   box('dark',x,y+5.73,side-s*.71,4.76,9.95,.43,.18);
   box('steel',x,y+1.00,side-s*1.50,5.24,2.0,1.65,.18);
   box('iron',x,y+8.97,side-s*1.48,5.76,1.18,1.48,.21);
   for(let j=0;j<5;j++){
    const u=x+(j-2)*.74;
    box('titanium',u,y+5.2,side-s*1.09,.64,4.72,.43,.16);
    box((j+i)%3?'coal':'glass',u,y+5.42,side-s*1.35,.49,3.8,.12,.064);
    if(i%2===0)box('ice',u,y+6.84,side-s*1.42,.26,.081,.039,.018);
   }
   bar('steel',[x-3.20,y+9.76,side-s*1.91],[x+3.3,y+9.76,side-s*1.91],.24,.24,10);
   bar('bronze',[x-3.23,y+9.25,side-s*1.91],[x+3.34,y+9.25,side-s*1.91],.046);
   for(const j of [-1,1])box('iron',x+j*2.39,y+9.52,side-s*1.86,.24,1.0,1.11,.085);
  }
  for(const [i,x] of ORDRE_RIBS.entries()){
   const u=s*12.69;
   box('coal',x,y+.79,z+u,1.62,1.57,2.14,.20);
   face('steel',x,[[s*11.75,1.05],[s*13.66,1.05],[s*13.62,5.92],[s*12.08,10.24],[s*9.28,15.0],[s*8.46,14.46],[s*11.08,8.94],[s*11.74,5.83]],1.45);
   cat('titanium',x-.77,[[s*12.34,1.33],[s*12.34,5.85],[s*11.57,8.75],[s*9.15,13.3]],.107);
   box(i%2?'ice':'ember',x-.89,y+5.56,z+s*12.13,.061,1.31,.172,.022);
   for(const n of [-1,1])bar('iron',[x+n*.37,y+.31,z+u-s*.49],[x+n*.37,y+.96,z+u-s*.49],.093,.091);
  }
 }
 box('stone',399.48,y+11.04,z,1.22,22.11,29.07,.15);
 // Matte acoustic backing behind the original face: no visible background
 // behind its optical texture, and no new surface drawn on the face.
 for(let i=0;i<11;i++){
   const zz=z+(i-5)*.81;
   box(i%2===0?'dark':'coal',398.76,y+8.43,zz,.29,15.45,.82,.057);
 }
 box('steel',396.66,y+.52,z,4.75,1.04,8.29,.25);
 face('coal',396.95,[[-4.0,1.06],[-3.4,1.51],[-2.8,1.88],[2.8,1.88],[3.4,1.51],[4.0,1.06]],3.75);
 for(const s of [-1,1]){
   const zz=z+s*4.26;
   face('steel',397.63,[[s*4.16,1.06],[s*5.45,1.49],[s*5.32,7.98],[s*3.94,12.46],[s*3.38,12.15],[s*3.95,7.11]],1.39);
   cat('titanium',396.84,[[s*4.51,1.31],[s*4.51,7.77],[s*3.60,11.38],[s*3.32,12.34]],.173);
   cat('rose',396.64,[[s*4.45,2.42],[s*4.45,7.77],[s*3.60,10.94]],.057);
   box('dark',397.06,y+10.58,zz,.69,1.22,.79,.19);
   box('rose',396.69,y+10.58,zz,.055,.17,.48,.034);
   const p=[[398,y+13.54,z+s*3.42],[395.54,y+15.48,z+s*5.12],[390.23,y+18.74,z+s*8.76],[383.51,y+19.3,z+s*10.56]];
   for(let i=1;i<p.length;i++){
    for(let n=0;n<3;n++)bar(n===1?'bronze':'wire',p[i-1].map((v,k)=>v+(k===2?(n-1)*.23:0)),p[i].map((v,k)=>v+(k===2?(n-1)*.23:0)),.065);
   }
 }
 // The crown holds the lens, rather than a decoration floating behind it.
 face('coal',397.5,[[-4.52,12.55],[-3.32,13.84],[-1.85,14.34],[1.85,14.34],[3.32,13.84],[4.52,12.55],[3.65,11.92],[2.44,12.77],[-2.44,12.77],[-3.65,11.92]],2.16);
 box('titanium',397.45,y+13.14,z,2.36,.62,3.74,.22);
 box('rose',396.20,y+13.16,z,.061,.123,1.50,.022);
 for(const site of [{...P.relay,key:'ice'},{...P.journal,key:'ember'}]){
   box('coal',site.x,y+.20,site.z,1.03,.42,.90,.136);
   bar('titanium',[site.x+.24,y+.23,site.z],[site.x-.08,y+1.06,site.z],.19,.15);
   box('steel',site.x-.13,y+1.13,site.z,.91,.35,.77,.13,[0,0,-.25]);
   box('dark',site.x-.32,y+1.304,site.z,.56,.052,.57,.047,[0,0,-.25]);
   for(let i=0;i<4;i++)box(site.key,site.x-.50,y+1.31,site.z+(i-1.5)*.105,.18,.025,.071,.011,[0,0,-.25]);
   bar('iron',[site.x+.28,y+.15,site.z],[site.x+.98,y+.10,site.z+.57],.063);
 }
 a=top;
 box('coal',356.48,y+7.29,z,7.47,.56,8.90,.17);
 box('stone',379.83,y+21.96,z,40.11,.92,29.06,.21);
 for(const x of ORDRE_RIBS){
   face('steel',x,[[-9.47,15.20],[-6.77,18.79],[-4.41,19.84],[4.41,19.84],[6.77,18.79],[9.47,15.20],[8.46,14.46],[6.07,17.65],[3.94,18.63],[-3.94,18.63],[-6.07,17.65],[-8.46,14.46]],1.45);
   for(const s of [-1,1]){
    box('coal',x,y+17.92,z+s*5.17,1.66,.52,1.78,.17);
    box('white',x,y+17.64,z+s*5.17,1.15,.06,1.15,.022);
   }
 }
 a=door;
 box('steel',354.43,3.59,z,.36,7.20,8.56,.14);
 box('coal',354.18,3.22,z,.23,5.5,6.9,.13);
 for(let i=0;i<9;i++)box('iron',354.03,.59+i*.68,z,.18,.13,6.72,.031);
 box('ember',353.90,4.15,z,.052,.107,1.89,.016);
 for(const [batch,parent] of [[base,room],[top,roof],[door,gate]]){
  batch.build(parent);for(const q of batch.items)q.geometry.dispose();batch.items.length=0;
 }
 const sight=new T.PointLight(0xff6573,265,14.5,2);
 sight.position.set(395.82,y+7.2,z);room.add(sight);
 const ambient=new T.PointLight(0x9abff2,630,24,2);
 ambient.position.set(373.7,y+11.46,z-1.9);room.add(ambient);
 let portrait=null;
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 const activate=()=>{
  if(portrait)return;
  portrait=createOrdreProjection(T,{low,opticalUrl:new URL('./textures/m19-ordre-optical.webp',import.meta.url).href});
  portrait.root.position.set(projection.x,projection.y,projection.z);
  portrait.root.scale.set(...projection.scale);portrait.root.rotation.y=projection.yaw;room.add(portrait.root);
 };
 return {update(t,state,{near,cutaway=false}={}){
  room.visible=near;if(!near)return;
  activate();roof.visible=!cutaway;gate.position.y=y+state.gateLift;
  portrait.update(t,state.cue,{near,reduced:!!reduced?.matches});
  sight.intensity=state.cue?.speaking?326:265;
 },stats:()=>({canonicalFace:true,projection:portrait?.stats()??null,batches:base.meshes.length+top.meshes.length+door.meshes.length})};
}
