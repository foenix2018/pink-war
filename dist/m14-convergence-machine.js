import {Assembly,limb,matrix} from './geo.js';

export const CONVERGENCE_MACHINE_ORIGIN=Object.freeze({x:105,y:68,z:-134,centreY:4.8});
const palette=Object.freeze({
 idle:Object.freeze({core:0xe75d98,rail:0xb24379,level:0x6ba0aa,speed:.19}),
 linked:Object.freeze({core:0xff78b4,rail:0xe75f9e,level:0x92d6dd,speed:.28}),
 perturbed:Object.freeze({core:0x97557c,rail:0x643a62,level:0xb38a70,speed:.075})
});
export function convergenceMachineState(linked=false,perturbed=false){
 return perturbed?'perturbed':linked?'linked':'idle';
}

// Four-vertex section swept around the open bands. Geometry has real depth,
// facets, end caps and room for the visible bearings between the arcs.
export function convergenceArcGeometry(T,r,width,depth,from,to,segments){
 const out=[],uv=[],faces=[],a0=r-width*.5,a1=r+width*.5;
 for(let i=0;i<=segments;i++){
  const t=i/segments,a=from+(to-from)*t,c=Math.cos(a),s=Math.sin(a);
  for(const [radius,z] of [[a0,-depth/2],[a1,-depth/2],[a1,depth/2],[a0,depth/2]]){
   out.push(radius*c,radius*s,z);uv.push(t,radius===a0?0:1);
  }
  if(i)for(let k=0;k<4;k++){
   const j=(i-1)*4+k,h=(i-1)*4+(k+1)%4;
   faces.push(j,j+4,h+4,j,h+4,h);
  }
 }
 const n=segments*4;
 faces.push(0,1,2,0,2,3,n,n+2,n+1,n,n+3,n+2);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(out,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(faces);const facets=g.toNonIndexed();g.dispose();facets.computeVertexNormals();
 return facets;
}

export function createConvergenceMachine(T,parent,mats,{compact=false,reduced=false}={}){
 const {x,y,z,centreY}=CONVERGENCE_MACHINE_ORIGIN,root=new T.Group();
 root.name='CONVERGENCE / chambre de couplage optique';root.position.set(x,y+centreY,z);parent.add(root);
 const n=compact?16:24,owned=[];
 const bronze=new T.MeshStandardMaterial({color:0xac8996,metalness:.46,roughness:.51,emissive:0x332333,emissiveIntensity:.81});
 const rib=new T.MeshStandardMaterial({color:0x6d8b94,metalness:.35,roughness:.46,emissive:0x243b4c,emissiveIntensity:.54});
 const coreGlow=new T.MeshBasicMaterial({color:palette.idle.core,toneMapped:false});
 const railGlow=new T.MeshBasicMaterial({color:palette.idle.rail,toneMapped:false});
 const socketGlow=new T.MeshBasicMaterial({color:palette.idle.level,toneMapped:false});
 const fixed=new Assembly(),outer=new Assembly(),inside=new Assembly();
 const rail=new T.Group(),spindle=new T.Group();
 rail.name='CONVERGENCE / biseaux et anneau de calibration';spindle.name='CONVERGENCE / rotor de lecture PINK';root.add(rail,spindle);
 rail.rotation.set(.16,-.26,.08);
 function add(batch,g,m,p=null,rot=[0,0,0]){batch.add(g,m,p?matrix(p,rot):null,false);g.dispose();}
 const box=(batch,m,s,p,rot)=>add(batch,new T.BoxGeometry(...s),m,p,rot);
 const cylinder=(batch,m,r0,r1,h,p,rot)=>add(batch,new T.CylinderGeometry(r0,r1,h,n),m,p,rot);
 const bar=(batch,m,a,b,r0,r1=r0)=>add(batch,limb(a,b,r0,r1,compact?6:9),m);
 const brass=bronze;
 for(const side of [-1,1]){
  const u=side*3.22;
  box(fixed,mats.dark,[1.34,.33,2.50],[u,-3.84,.12]);
  box(fixed,mats.steel,[.92,.17,2.17],[u,-3.60,.12]);
  for(const band of [-1,1]){
   bar(fixed,rib,[u,-3.48,band*.91],[side*3.31,-.39,band*.45],.20,.12);
   bar(fixed,bronze,[side*2.85,-3.47,band*.77],[side*3.20,-.94,band*.54],.035);
   box(fixed,mats.dark,[.33,.24,.31],[u,-3.44,band*.88]);
  }
  cylinder(fixed,mats.steel,.53,.66,.48,[u,-.43,.17],[0,0,Math.PI/2]);
  cylinder(fixed,bronze,.33,.36,.19,[side*3.43,-.43,.17],[0,0,Math.PI/2]);
  box(fixed,socketGlow,[.10,.29,.12],[side*3.19,-1.26,.54]);
 }
 for(let i=0;i<4;i++){
  const a=i*Math.PI/2+.102,b=(i+1)*Math.PI/2-.102;
  add(outer,convergenceArcGeometry(T,3.04,.23,.26,a,b,n),mats.steel);
  add(outer,convergenceArcGeometry(T,2.899,.070,.057,a+.055,b-.055,n),railGlow,[0,0,.146]);
  add(outer,convergenceArcGeometry(T,3.196,.105,.17,a+.007,b-.007,n),rib,[0,0,-.074]);
  for(const angle of [a+.044,(a+b)*.5,b-.044]){
   const c=Math.cos(angle),s=Math.sin(angle);
   box(outer,bronze,[.102,.15,.045],[c*3.043,s*3.043,.161],[0,0,angle]);
  }
 }
 const profiles=[[.38,-1.90],[.62,-1.78],[.83,-1.40],[1.14,-.94],[1.32,-.57],[1.36,-.23],
  [1.32,.40],[1.20,.77],[.98,1.10],[.72,1.40],[.57,1.67],[.42,1.90]];
 const cell=new T.LatheGeometry(profiles.map(v=>new T.Vector2(...v)),compact?10:14);
 add(inside,cell,brass);
 for(const side of [-1,1]){
  cylinder(inside,mats.dark,.60,.66,.14,[0,side*1.61,0]);
  cylinder(inside,mats.steel,.42,.55,.31,[0,side*1.80,0]);
  for(let i=0;i<5;i++){
   const a=i*Math.PI*2/5+.1,c=Math.cos(a),s=Math.sin(a);
   bar(inside,rib,[1.25*c,side*.08,1.25*s],[.75*c,side*1.40,.75*s],.10,.084);
   box(inside,coreGlow,[.174,.482,.039],[1.334*c,side*.43,1.334*s],[0,Math.PI/2-a,0]);
  }
 }
 // Inspection slots show the energized seal behind the dark rotor shell.
 for(const side of [-1,1])for(let i=0;i<5;i++){
  const a=i*Math.PI*2/5+.14,b=a+.66;
  add(inside,convergenceArcGeometry(T,1.363,.045,.086,a,b,compact?3:5),coreGlow,[0,side*.19,0],[Math.PI/2,0,0]);
 }
 for(const i of [0,1]){
  const tilt=i?Math.PI*.52:Math.PI*.15,turn=i?-.45:1.04;
  for(let j=0;j<3;j++){
   const a=j*Math.PI*2/3+.15,b=(j+1)*Math.PI*2/3-.13;
   add(inside,convergenceArcGeometry(T,i?2.16:2.39,.14,.12,a,b,compact?10:18),i?bronze:rib,[0,0,0],[tilt,turn,0]);
   add(inside,convergenceArcGeometry(T,i?2.13:2.36,.043,.039,a+.20,b-.20,compact?10:18),coreGlow,[0,0,0],[tilt,turn,0]);
  }
 }
 for(const [batch,parent] of [[fixed,root],[outer,rail],[inside,spindle]]){
  for(const m of batch.build(parent)){m.receiveShadow=true;owned.push(m);}
 }
 let state='idle',angle=0;
 const setState=(linked,perturbed)=>{
  state=convergenceMachineState(linked,perturbed);
  const c=palette[state];
  coreGlow.color.setHex(c.core);railGlow.color.setHex(c.rail);socketGlow.color.setHex(c.level);
 };
 function update(dt,still=reduced){
  if(still)return;
  angle=(angle+Math.max(0,Math.min(dt,.10))*palette[state].speed)%(Math.PI*2);
  spindle.rotation.y=angle+.41;rail.rotation.z=.08-Math.sin(angle)*.10;
 }
 update(0,false);
 return {update,setState,stats:()=>({state,angle,batches:owned.length,
  triangles:owned.reduce((sum,m)=>sum+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0)}),
  dispose(){for(const mesh of owned)mesh.geometry.dispose();for(const m of [bronze,rib,coreGlow,railGlow,socketGlow])m.dispose();root.removeFromParent();}
 };
}
