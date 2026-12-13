import {limb,merge} from './geo.js';
import {COLLAPSE_EDGES,COLLAPSE_GUIDES} from './m01bis-collapse-plan.js';

const tints={
 aggregate:0x4a423f, face:0x5b5048, underside:0x3c3537, pale:0x806f60,
 clinker:0x514139, rust:0x61463a, iron:0x46454a, galvanized:0x828580,
 black:0x302f2f, amber:0xe9a971
};

function concreteGrain(T,low){
 if(typeof document==='undefined')return null;
 const n=low?64:128,canvas=document.createElement('canvas');canvas.width=canvas.height=n;
 const ctx=canvas.getContext('2d');if(!ctx)return null;
 const data=ctx.createImageData(n,n);
 let seed=812;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=(y*n+x)*4,k=rand(),wave=Math.sin(6.28318530718*(x*3+y*2)/n)*Math.cos(6.28318530718*(y*3-x)/n);
  const v=216+wave*11+23*k-(k<.12?96*rand():0);
  data.data.set([v,v-3,v-6,255],i);
 }
 ctx.putImageData(data,0,0);
 const map=new T.CanvasTexture(canvas);map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=low?2:4;return map;
}
export function attachCollapsedIsland(T,parent,{low=false}={}){
 const root=new T.Group();root.name='Cour06 / îlot effondré et accès au viaduc';parent.add(root);
 const materials=[
  new T.MeshStandardMaterial({roughness:.92,vertexColors:true,flatShading:true,map:concreteGrain(T,low)}),
  new T.MeshStandardMaterial({roughness:.57,metalness:.40,vertexColors:true}),
  new T.MeshStandardMaterial({roughness:.38,vertexColors:true,emissive:0xffb875,emissiveIntensity:.39})
 ];
 let seed=8337,batch;
 const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function add(g,key,kind=0){
  if(g.index){const non=g.toNonIndexed();g.dispose();g=non;}
  const count=g.attributes.position.count, rgb=new Float32Array(count*3), c=new T.Color(tints[key]);
  for(let i=0;i<count;i+=3){
   const tone=key==='amber'?1:.90+rng()*.19;
   for(let j=0;j<3;j++)rgb.set([c.r*tone,c.g*tone,c.b*tone],3*(i+j));
  }
  batch[kind].push([g,rgb]);
 }
 function mesh(v,indices){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(indices.flatMap(i=>v[i]),3));
  g.computeVertexNormals();
  const pos=g.attributes.position,norm=g.attributes.normal,uv=new Float32Array(pos.count*2);
  for(let i=0;i<pos.count;i++){
   const a=Math.abs(norm.getX(i)),b=Math.abs(norm.getY(i)),c=Math.abs(norm.getZ(i));
   const u=a>b&&a>c?pos.getZ(i):pos.getX(i),v=b>=a&&b>=c?pos.getZ(i):pos.getY(i);
   uv.set([u*.74,v*.74],i*2);
  }
  g.setAttribute('uv',new T.BufferAttribute(uv,2));return g;
 }
 function box(c,x,y,z,w,h,d,k=0,a=0){
  const g=new T.BoxGeometry(w,h,d);if(a)g.rotateY(a);add(g.translate(x,y,z),c,k);
 }
 const bar=(c,a,b,r=.020,k=1)=>add(limb(a,b,r,r,low?6:9),c,k);
 const wire=(c,path,r)=>path.slice(1).forEach((q,i)=>bar(c,path[i],q,r));
 function shard(x,y,z,w,h,d,key='aggregate',tilt=.20){
  // Non-convex fracture lip and staggered edges, not scaled copies of one rock.
  const sides=6+Math.floor(rng()*3),phase=rng()*6.28,pts=[];
  for(const [j,l] of [[0,.77],[1,1],[2,.66]]){
   for(let i=0;i<sides;i++){
    const a=phase+i*6.28318530718/sides, r=l*(.81+.25*rng());
    const ix=Math.cos(a)*r,iz=Math.sin(a)*r;
    pts.push([x+(ix+(j-1)*tilt)*w*.50,y+j*h*.45+(j?rng()*h*.10:0),z+iz*d*.5]);
   }
  }
  const idx=[],cap=[];
  for(let j=0;j<2;j++)for(let i=0;i<sides;i++){
   const k=i+j*sides,n=(i+1)%sides+j*sides;
   idx.push(k,k+sides,n,n,k+sides,n+sides);
  }
  for(let i=1;i<sides-1;i++)cap.push(2*sides,2*sides+i+1,2*sides+i);
  add(mesh(pts,idx),key);add(mesh(pts,cap),key==='clinker'?'clinker':'face');
 }
 function slab(f,kind){
  const W=f.hx*.77,D=f.hz*.71,h=kind==='nez'?.72:kind==='parement'?.63:.45,
        thick=kind==='nez'?.39:.27;
  const outline=[[-W,-D],[-W,D*.64],[-.44*W,D],[.03*W,D*.79],[.30*W,D*.97],[W,D*.58],[W,-.73*D],[.31*W,-D]];
  const top=([x,z])=>.35+h*(.62-.37*x/W-.46*z/D);
  const pts=outline.map((p,i)=>[p[0],top(p)+(.056*(i%3)),p[1]]);
  pts.push(...pts.map(([x,y,z],i)=>[x*.974,y-thick*(.86+.15*(i%3)),z*.955]));
  const n=outline.length;const roof=[],edge=[],soffit=[];
  for(let i=1;i<n-1;i++){roof.push(0,i,i+1);soffit.push(n,n+i+1,n+i);}
  for(let i=0;i<n;i++){const j=(i+1)%n;edge.push(i,i+n,j,j,i+n,j+n);}
  add(mesh(pts,roof),'face');add(mesh(pts,edge),'aggregate');add(mesh(pts,soffit),'underside');
  // Pieces under the slab visually connect it with the ground, including its high edge.
  for(let i=0;i<5;i++){
   const x=(i-2)*W*.36,z=-D*.29+(i%2)*D*.51;
   const high=Math.max(.24,top([x,z])-thick+.12);
   shard(x,.014,z,W*(.68+.12*rng()),high,D*.9,i%4?'aggregate':'clinker');
  }
  for(let i=0;i<(low?4:6);i++){
   const x=(-.81+i*.29)*W,z=D*(.51+.16*(i%2)),y=top([x,z])-.13;
   wire('rust',[[x,y,z*.66],[x+.009,y-.028,z+.12],[x+.08,y-.123,z+.23],[x+.133,y-.28,z+.284]],.014);
  }
  for(let i=0;i<(low?16:31);i++){
   const x=(rng()-.5)*W*2,z=(rng()-.5)*D*1.72;
   if(z>D*.80||x>W*.77)continue;
   const y=top([x,z])+.04, r=.014+rng()*.055;
   add(mesh([[x-r,y,z],[x+.57*r,y+.024,z-r*.44],[x+.64*r,y+r*.3,z+r*.56]],[0,2,1]),i%4?'aggregate':'pale');
  }
 }
 function guide(){
  // Projector fixed to the concrete jamb; bundled cable returns into the wall.
  box('iron',.016,0,0,.056,.34,.23,1);
  wire('galvanized',[[0,-.12,-.079],[-.155,-.15,-.079],[-.22,-.10,.077],[0,-.12,.079]],.017);
  box('black',-.165,.001,0,.176,.198,.305,1);
  box('iron',-.19,.100,0,.206,.033,.356,1);
  box('amber',-.256,-.006,0,.020,.109,.235,2);
  for(const u of [-.095,0,.095])bar('iron',[-.275,-.071,u],[-.275,.065,u],.011);
  wire('black',[[.01,.158,.010],[.015,.264,.05],[.015,.43,.079],[.028,.60,.079]],.018);
  for(const z of [-.078,.078])bar('galvanized',[.002,-.12,z],[-.026,-.12,z],.017);
 }
 function mount(name,x,y,z,create){
  batch=[[],[],[]];create();const g=new T.Group();g.name=name;g.position.set(x,y,z);root.add(g);
  batch.forEach((list,k)=>{
   if(!list.length)return;
   const geom=merge(list.map(([m])=>m)),rgb=new Float32Array(geom.attributes.position.count*3);let i=0;
   for(const [m,c] of list){rgb.set(c,i);i+=c.length;m.dispose();}
   geom.setAttribute('color',new T.BufferAttribute(rgb,3));
   const part=new T.Mesh(geom,materials[k]);part.castShadow=name!=='Traînée de gravats';part.receiveShadow=true;g.add(part);
  });
  return g;
 }
 for(const spec of COLLAPSE_EDGES)mount(spec.id,spec.x,0,spec.z,()=>slab(spec,spec.id));
 mount('Traînée de gravats',0,0,0,()=>{
  for(let i=0;i<(low?43:91);i++){
   const x=18.40+rng()*20.45,z=-90.20-rng()*3.92;
   const size=.07+rng()*.31;
   shard(x,.015,z,size,.041+rng()*.13,size*(.58+rng()*.65),i%5?'aggregate':'clinker',rng()-.50);
  }
 });
 for(const [x,z] of COLLAPSE_GUIDES)mount('Projecteur du sas',x,2.77,z,guide);
 const lamp=new T.PointLight(0xffbf89,32,8,2);
 lamp.position.set(51.95,2.58,-87.29);root.add(lamp);
 return root;
}
