import {flagstoneProfiles} from './m07-exit-flagstone-meshes.js?v=1';
import {bankSurfaceSampler} from './m07-cascade-bank.js';
import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

// From the court's opening to the open span between the fifth and sixth masonry piers.
// Coordinates follow the passage already usable in the campaign; no pier or wall moves.
const nodes=[
 [30.98,71.20,2.88],[32.10,71.70,2.73],[34,73.02,2.40],[36,75.40,2.15],
 [38,78.05,1.93],[40,81.97,1.76],[42,86.20,1.64],[44,89.90,1.63],
 [46,91.10,1.62],[48,91.50,1.53],[50,92.13,1.61],[51.23,92.52,1.50],[52,92.95,1.55],[54.1,94.08,1.36]
];
const lerp=(a,b,t)=>a+(b-a)*t;
const ease=(a,b,v)=>{const u=Math.max(0,Math.min(1,(v-a)/(b-a)));return u*u*(3-2*u);};
const deriv=i=>{const a=nodes[Math.max(0,i-1)],b=nodes[Math.min(nodes.length-1,i+1)];return (b[1]-a[1])/(b[0]-a[0]);};
export const M07_EXIT_STATIONS=Object.freeze(nodes.map(p=>Object.freeze([...p])));
export function m07ExitLane(z){
 if(z<nodes[0][0]||z>nodes.at(-1)[0])return null;
 const i=nodes.findIndex(p=>p[0]>=z),b=nodes[Math.max(1,i)],a=nodes[Math.max(0,i-1)];
 const d=b[0]-a[0],t=(z-a[0])/d,s=t*t,u=s*t,j=Math.max(0,i-1);
 const x=(2*u-3*s+1)*a[1]+(u-2*s+t)*d*deriv(j)+(-2*u+3*s)*b[1]+(u-s)*d*deriv(j+1);
 return {x,z,half:lerp(a[2],b[2],t)};
}
export function m07ExitLaneContains(x,z){
 const p=m07ExitLane(z);return !!p&&Math.abs(x-p.x)<p.half-.14;
}
export function m07ExitLaneLift(z,k=0){
 const natural=ease(36,41,z), edge=ease(.70,1,Math.abs(k)), end=ease(52.4,54.1,z);
 return lerp(.046,.036,natural)-natural*edge*.048-end*.054;
}
export function makeM07ExitLane(T,height,{low=false}={}){
 const positions=[],color=[],uv=[],index=[],groups=[],lines=low?77:106,widths=low?11:15,start=nodes[0][0],end=nodes.at(-1)[0];
 const dry=new T.Color(0xb6ab95),verge=new T.Color(0x6a6d4d),asphalt=new T.Color(0xd0d5d3),c=new T.Color();
 for(let i=0;i<lines;i++){
  const z=lerp(start,end,i/(lines-1)),p=m07ExitLane(z),rust=ease(33.8,39,z);
  for(let j=0;j<widths;j++){
   const k=j/(widths-1)*2-1;
   const edgeIrregularity=ease(.45,1,Math.abs(k));
   const uneven=(Math.sin(z*1.54+k*2)*.13+Math.sin(z*3.21+k)*.055)*rust*edgeIrregularity;
   const x=p.x+(p.half+uneven)*k;
   const y=height(x,z)+m07ExitLaneLift(z,k);
   positions.push(x,y,z);uv.push(x*.56,1-z*.56);
   const edge=Math.max(ease(.56,1,Math.abs(k)),ease(52.1,54.1,z)*.98),track=Math.exp(-((Math.abs(k)-.46)**2)*70)*rust;
   const damp=(.5+.5*Math.sin(z*1.6+x*.48))*ease(.58,1,Math.abs(k))*rust;
   const shade=.96+Math.sin(x*.89-z*.66)*.076+Math.sin(x*5.79-z*2.83)*.041;
   c.copy(asphalt).lerp(dry,rust).lerp(verge,edge*.67*rust).multiplyScalar(shade*(1-track*.17-damp*.11));
   color.push(c.r,c.g,c.b,(1-rust*ease(.47,1,Math.abs(k)))*(1-ease(51.9,54.1,z)));
   if(i&&j){const q=i*widths+j;index.push(q-widths-1,q-1,q-widths,q-widths,q-1,q);}
  }
  if(i)groups.push({start:index.length-(widths-1)*6,count:(widths-1)*6,mat:z<=35.30?0:1});
 }
 const g=new T.BufferGeometry();
 for(const [name,data,size] of [['position',positions,3],['color',color,4],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
 g.setIndex(index);g.computeVertexNormals();
 const concreteCount=groups.filter(g=>g.mat===0).reduce((a,b)=>a+b.count,0);
 g.addGroup(0,concreteCount,0);g.addGroup(concreteCount,index.length-concreteCount,1);
 return g;
}

// The old stone ford is only a remnant: staggered, eroded flags emerge
// through the path, with no lip or step and gaps widening toward the meadow.
export function exitFlagPlan(){
 const tiles=[];
 for(let i=0;i<6;i++)for(let j=0;j<4;j++){
  if((i===0&&(j===0||j===3))||(i===5&&j!==1)||(i===4&&j===2))continue;
  const z=48.25+i*.49+.09*Math.sin(j*3.1+i*3.5),q=m07ExitLane(z);
  const x=q.x+(j-1.5)*.49+(i%2?.13:-.09)+.055*Math.cos(i*3+j);
  tiles.push({x,z,w:.33+.10*(.5+.5*Math.sin(i*17+j*4)),d:.32+.105*(.5+.5*Math.cos(i*3+j*15)),seed:i*7+j});
 }
 return tiles;
}
export function makeExitFlags(T,surface){
 const p=[],co=[],uv=[],index=[],colors=[new T.Color(0xa6a090),new T.Color(0xb2aba0),new T.Color(0x9a9280),new T.Color(0xac9f87)];
 for(const tile of exitFlagPlan()){
  const {x,z,w,d,seed}=tile,c=colors[seed%colors.length],a=seed*.75;
  const [v,f]=flagstoneProfiles[seed%flagstoneProfiles.length],base=p.length/3,turn=.29*Math.sin(seed*1.35);
  for(const [u,y,q] of v){
   const X=x+(u*Math.cos(turn)-q*Math.sin(turn))*w,Z=z+(q*Math.cos(turn)+u*Math.sin(turn))*d;
   p.push(X,surface(X,Z)+.040+y*.066,Z);uv.push(X*1.66+a,Z*1.66-a);
   const tone=.9+y*.22;co.push(c.r*tone,c.g*tone,c.b*tone);
  }
  for(const face of f)for(const i of face)index.push(base+i);
 }
 const geo=new T.BufferGeometry();
 for(const [key,data,n] of [['position',p,3],['uv',uv,2],['color',co,3]])geo.setAttribute(key,new T.Float32BufferAttribute(data,n));
 geo.setIndex(index);geo.computeVertexNormals();return geo;
}
export function buildM07ExitConnection(T,scene,height,{low=false,micro,terrain,loader=new T.TextureLoader()}={}){
 const surface=terrain?bankSurfaceSampler(terrain):height;
 const root=new T.Group();root.name='Sortie VEILLE · liaison vers l’aqueduc';scene.add(root);
 const make=(name,color,roughness,metalness=0,vertexColors=false)=>new T.MeshStandardMaterial({name,color,roughness,metalness,vertexColors});
 const concrete=make('Raccord de béton coulé',0xffffff,.90,0,true),gravel=make('Gravier compacté',0xffffff,.98,0,true);
 for(const m of [concrete,gravel])if(micro){m.normalMap=micro;m.normalScale.set(.18,.18);}
 // The compacted-earth overlay fades into the actual forest ground. Its
 // alpha is a vertex attribute, shared by WebGL and WebGPU, not a decal.
 gravel.transparent=true;gravel.depthWrite=false;
 const paths=['./assets/m07-cour/cour-gris.webp','./assets/cc0/gravel_embedded_concrete_diff_512.jpg'];
 const ready=Promise.all([concrete,gravel].map((m,i)=>new Promise(resolve=>{
  loader.load(new URL(paths[i],import.meta.url).href,t=>{
   t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=low?2:4;m.map=t;m.needsUpdate=true;resolve(true);
  },undefined,()=>{m.color.setHex(i?0x686b5c:0x757e80);resolve(false);});
 })));
 const flags=make('Calcaire patiné des anciennes dalles',0xffffff,.91,0,true);
 const flagsMesh=new T.Mesh(makeExitFlags(T,surface),flags);
 flagsMesh.receiveShadow=true;flagsMesh.name='Seuil ancien · vestiges de dallage';root.add(flagsMesh);
 ready.then(()=>{flags.map=concrete.map;flags.needsUpdate=true;});
 const ground=new T.Mesh(makeM07ExitLane(T,surface,{low}),[concrete,gravel]);ground.receiveShadow=true;ground.name='Seuil béton et chemin stabilisé';root.add(ground);
 const seams=make('Joints et fond de rigole',0x393e3d,.97),steel=make('Caillebotis galvanisé',0x818b88,.64,.65);
 const dark=[],metal=[];
 const piece=(dest,x,z,w,d,offset)=>{
  const g=new T.PlaneGeometry(w,d,Math.ceil(w/.55),1).rotateX(-Math.PI/2),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const X=x+p.getX(i),Z=z+p.getZ(i);p.setXYZ(i,X,surface(X,Z)+offset-.020,Z);
  }
  g.computeVertexNormals();dest.push(g);
 };
 for(const [z,d] of [[31.32,.032],[32.69,.048],[34.15,.027],[35.18,.023]]){
  const c=m07ExitLane(z);piece(dark,c.x,z,c.half*2-.058,d*.67,.068);
 }
 // Just outside the gate, an inset grate carries runoff across the slope, not a raised barrier.
 const z=33.03,p=m07ExitLane(z);
 piece(dark,p.x,z,p.half*1.91,.179,.069);
 for(const q of [-1,1])piece(metal,p.x,z+q*.079,p.half*1.91,.023,.073);
 for(const q of [-.96,-.33,.33,.96])piece(metal,p.x+q*p.half,z,.038,.171,.075);
 for(const q of [-1,1])piece(metal,p.x,z+q*.036,p.half*1.88,.011,.073);
 for(let i=0;i<(low?35:53);i++){
  const k=(i+.5)/(low?35:53)*2-1;
  piece(metal,p.x+k*p.half*.943,z,low?.062:.047,.144,.073);
 }
 for(const [m,parts] of [[seams,dark],[steel,metal]]){
  const g=mergeGeometries(parts);for(const q of parts)q.dispose();
  const o=new T.Mesh(g,m);o.receiveShadow=true;root.add(o);
 }
 return {root,ready,gravelMap:ready.then(()=>gravel.map),stats:{length:Math.round(nodes.slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-nodes[i][0],p[1]-nodes[i][1]),0)),batches:5,triangles:root.children.reduce((s,o)=>s+(o.geometry.index?.count??o.geometry.attributes.position.count)/3,0)}};
}
