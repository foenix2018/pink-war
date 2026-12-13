import {limb,merge} from './geo.js';
import {archiveGround} from './m01bis-world.js?v=relais-a3-1';

export const ARCHIVE_DRAIN_X=119.82;
export const ARCHIVE_APPROACH_RUN=Object.freeze([-85.89,-81.88,-77.92,-73.91,-69.98,-66.38]);
export const ARCHIVE_PORCH_LIGHTS=Object.freeze([116.1,121.06]);

const tints={
 iron:0x57534d, zinc:0x838579, dark:0x2d3130, bronze:0x84725a,
 oxide:0x66544a, stone:0x696b65, filler:0x555853, damp:0x4d5650, glass:0xe6c489
};

export function attachArchiveApproach(T,parent,{low=false}={}){
 const root=new T.Group();root.name='Archives 09 / descente et porche';parent.add(root);
 const mats=[
  new T.MeshStandardMaterial({roughness:.90,vertexColors:true}),
  new T.MeshStandardMaterial({roughness:.57,metalness:.40,vertexColors:true}),
  new T.MeshStandardMaterial({roughness:.45,emissive:0xffbb78,emissiveIntensity:.31,vertexColors:true})
 ];
 let seed=3391,batch;
 const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function add(g,k,c){
  if(g.index){const a=g.toNonIndexed();g.dispose();g=a;}
  const cp=new T.Color(tints[c]).multiplyScalar(.91+rng()*.16),a=g.attributes.position,d=new Float32Array(a.count*3);
  for(let i=0;i<a.count;i++){const m=.94+.059*Math.sin(i*.62)**2;d.set([cp.r*m,cp.g*m,cp.b*m],i*3);}
  batch[k].push([g,d]);
 }
 function box(c,x,y,z,w,h,d,k=0){
  add(new T.BoxGeometry(w,h,d).translate(x,y,z),k,c);
 }
 const bar=(c,a,b,r=.018,k=1)=>add(limb(a,b,r,r,low?6:9),k,c);
 const path=(c,p,r=.018,k=1)=>p.slice(1).forEach((q,i)=>bar(c,p[i],q,r,k));
 function panel(c,pts,k=0){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([0,2,1,0,3,2].flatMap(i=>pts[i]),3));g.computeVertexNormals();
  add(g,k,c);
 }
 function drainage(){
  const X=ARCHIVE_DRAIN_X;
  for(let i=0;i<ARCHIVE_APPROACH_RUN.length-1;i++){
   const a=ARCHIVE_APPROACH_RUN[i],b=ARCHIVE_APPROACH_RUN[i+1],A=archiveGround(a),B=archiveGround(b);
   // Channel is recessed beside the wheel curb, not across the path.
   panel('dark',[[X-.052,A+.010,a],[X+.052,A+.010,a],[X+.052,B+.010,b],[X-.052,B+.010,b]]);
   for(const dx of [-.058,.058])bar('iron',[X+dx,A+.024,a],[X+dx,B+.024,b],.017,1);
   const interval=low?.32:.227;
   for(let z=a+.07;z<b-.07;z+=interval){
    const y=archiveGround(z)+.035;
    bar('zinc',[X-.05,y,z],[X+.051,y-.006,z+.025],.013);
   }
   for(const dz of [.12,(b-a)*.53])for(const dx of [-.059,.059]){
    const z=a+dz,y=archiveGround(z);
    bar('bronze',[X+dx,y+.031,z],[X+dx,y+.048,z],.014);
   }
  }
  for(const z of [-82.0,-77.9,-73.86,-69.83]){
   const y=archiveGround(z);
   // Broken joints stop before the opposite rail and stay flush with the slope.
   for(const [a,b] of [[117.29,118.06],[118.12,119.44]]){
    const p=z+.064*(a-117.29);
    panel('filler',[[a,y+.018,p-.018],[b,archiveGround(p+.04)+.015,p+.039],[b,archiveGround(p+.055)+.016,p+.062],[a,y+.016,p]]);
   }
  }
 }
 function porchLight(){
  // Mounting plate crosses the wall face together with its blind anchors.
  box('iron',0,0,.011,.233,.288,.101,1);
  for(const x of [-.075,.075])bar('bronze',[x,.092,.03],[x,.092,-.041],.015);
  box('dark',0,0,-.094,.287,.213,.197,1);
  box('bronze',0,.091,-.150,.318,.040,.205,1);
  box('glass',0,-.024,-.201,.225,.101,.024,2);
  for(const x of [-.096,0,.096])bar('iron',[x,-.076,-.217],[x,.040,-.217],.011);
  path('dark',[[.052,-.097,.03],[.083,-.266,.018],[.083,-.61,.011],[.166,-.78,.023]],.016,0);
 }
 function sill(){
  const X=119.62,Z=-66.25;
  const along=(x,z,h)=>[x,archiveGround(z)+h,z];
  panel('dark',[along(X-.22,Z-.088,.008),along(X+.22,Z-.088,.008),along(X+.22,Z+.094,.008),along(X-.22,Z+.094,.008)]);
  for(const d of [-.075,-.02,.04,.084])bar('iron',along(X-.20,Z+d,.014),along(X+.20,Z+d,.014),.010);
  for(const d of [-.20,.20])bar('zinc',along(X+d,Z-.078,.015),along(X+d,Z+.091,.015),.011);
 }
 function mount(name,x,y,z,make){
  batch=[[],[],[]];make();
  const g=new T.Group();g.name=name;g.position.set(x,y,z);root.add(g);
  batch.forEach((list,k)=>{
   if(!list.length)return;
   const geom=merge(list.map(([q])=>q)),rgb=new Float32Array(geom.attributes.position.count*3);let i=0;
   for(const [q,d] of list){rgb.set(d,i);i+=d.length;q.dispose();}
   geom.setAttribute('color',new T.BufferAttribute(rgb,3));
   const part=new T.Mesh(geom,mats[k]);part.castShadow=name==='Applique du porche'&&k===1;part.receiveShadow=true;g.add(part);
  });
 }
 mount('Rigole continue et joints de la descente',0,0,0,drainage);
 mount('Seuil et avaloir du porche',0,0,0,sill);
 for(const x of ARCHIVE_PORCH_LIGHTS)mount('Applique du porche',x,2.38,-65.846,porchLight);
 const lamp=new T.PointLight(0xffcd97,16,6.1,2);
 lamp.position.set(118.56,2.33,-66.28);root.add(lamp);
 return root;
}
