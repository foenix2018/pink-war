import {Assembly,bevelBox,limb,matrix} from './geo.js';

const finite=(x)=>Number.isFinite(x);
const ROOF_UNITS=Object.freeze([
 {x:-4.49,z:-1.43,w:1.41,d:1.56,kind:'extracteur'},
 {x:4.47,z:-1.40,w:1.63,d:1.50,kind:'condenseur'},
]);
export const rooftopMachineLayout=()=>ROOF_UNITS;

function beltMesh(T,rings){
 const a=[],uv=[];
 for(let j=1;j<rings.length;j++){
  const A=rings[j-1],B=rings[j],n=A.length;
  for(let i=0;i<n;i++){
   const k=(i+1)%n;
   for(const p of [A[i],A[k],B[k],A[i],B[k],B[i]]){a.push(...p);uv.push(p[0],p[2]+p[1]);}
  }
 }
 const top=rings.at(-1),v=top[0];
 for(let i=1;i<top.length-1;i++)for(const p of [v,top[i],top[i+1]]){a.push(...p);uv.push(p[0],p[2]);}
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(a,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.computeVertexNormals();return g;
}
function oct(w,d,h,z=0){
 const c=.075,hw=w/2,hd=d/2;
 return [[-hw+c,-hd],[-hw,-hd+c],[-hw,hd-c],[-hw+c,hd],[hw-c,hd],[hw,hd-c],[hw,-hd+c],[hw-c,-hd]].map(([x,b])=>[x,h,b+z]);
}

// Cut sheet housings, fan cavities and individual cage bars, all attached to
// the original roof slab and kept out of the central staging area.
export function mountRoofMachines(T,root,{compact=false,mats}){
 const g=new T.Group();g.name='Vesper / machinerie de toiture';root.add(g);
 const A=new Assembly();const {coat,steel,shade,worn,aluminum,black,copper}=mats;
 let offset=[0,0,0],n=0;
 const W=(x,y,z)=>[x+offset[0],y,z+offset[2]];
 const add=(geo,m,p=null,rot=[0,0,0])=>{A.add(geo,m,matrix(p||offset,rot),false);geo.dispose();n++;};
 const B=(m,x,y,z,w,h,d,r=.023,turn=0)=>add(r?bevelBox(w,h,d,Math.min(r,w*.24,h*.24,d*.24),1):new T.BoxGeometry(w,h,d),m,W(x,y,z),[0,turn,0]);
 const rod=(m,a,b,r)=>{const s=limb(W(...a),W(...b),r,r,compact?6:8);A.add(s,m,null,false);s.dispose();n++;};
 const ring=(m,x,y,z,r,w,top=false)=>add(new T.TorusGeometry(r,w,compact?6:8,compact?24:34),m,W(x,y,z),[top?-Math.PI/2:0,0,0]);
 function fan({x,y,z,r,top}){
  const pt=(u,v,d)=>top?[x+u,y+d,z-v]:[x+u,y+v,z+d];
  const disc=(m,d,s,th)=>{const p=pt(0,0,d);add(new T.CylinderGeometry(s,s,th,compact?24:32),m,W(...p),[top?0:Math.PI*.5,0,0]);};
  disc(black,-.029,r*.99,.035);disc(shade,.017,r*.193,.072);
  for(let j=0;j<7;j++){
   const a=j*Math.PI*2/7,c=Math.cos(a),s=Math.sin(a);
   const coords=[[.16,-.052],[.62,-.166],[.91,-.085],[.89,.104],[.51,.173],[.18,.091]];
   const geom=new T.BufferGeometry(),p=[];
   const trans=([u,v])=>pt((u*c-v*s)*r,(u*s+v*c)*r,.015);
   for(let i=1;i<coords.length-1;i++)for(const q of [coords[0],coords[i],coords[i+1]])p.push(...W(...trans(q)));
   geom.setAttribute('position',new T.Float32BufferAttribute(p,3));geom.computeVertexNormals();
   A.add(geom,steel,null,false);geom.dispose();
  }
  for(const f of [.59,.81,1]){const p=pt(0,0,.065);ring(f===1?aluminum:steel,...p,r*f,f===1?.018:.007,top);}
  for(const q of [0,Math.PI/3,Math.PI*2/3])rod(aluminum,pt(r*Math.cos(q),r*Math.sin(q),.065),pt(-r*Math.cos(q),-r*Math.sin(q),.065),.0075);
 }
 for(const v of ROOF_UNITS){
  offset=[v.x,0,v.z];const {w,d,kind}=v;
  for(const x of [-w*.38,w*.38])for(const z of [-d*.37,d*.37]){
   B(worn,x,.085,z,.25,.079,.26);B(black,x,.145,z,.15,.058,.17);
   rod(aluminum,[x+.084,.095,z],[x+.084,.153,z],.019);
  }
  B(shade,0,.188,0,w,.073,d,.030);
  if(kind==='extracteur'){
   B(coat,0,.460,-.09,w*.91,.49,d*.81,.095);
   B(shade,0,.486,.555,w*.78,.46,.115,.049);
   fan({x:0,y:.495,z:.625,r:.232,top:false});
   const rings=[oct(w*.99,d*.86,.694,-.030),oct(w*1.03,d*.88,.728,-.042),oct(w*.87,d*.72,.912,-.064),oct(w*.79,d*.64,.951,-.065)];
   add(beltMesh(T,rings),worn);
   for(const x of [-.50,.50]){
    B(aluminum,x,.729,.532,.055,.095,.037);
    B(black,x,.537,.595,.062,.16,.040);rod(steel,[x,.47,.635],[x,.60,.635],.0145);
   }
   B(steel,0,.902,-.40,.76,.038,.12);
   rod(copper,[.5,.20,-.26],[.55,.105,.04],.036);
  }else{
   B(coat,0,.495,0,w*.925,.537,d*.91,.060);
   for(const x of [-w*.47,w*.47]){
    B(black,x,.47,0,.017,.34,d*.67,0);
    for(let i=0;i<(compact?9:13);i++){
     const z=-d*.300+i*d*.60/(compact?8:12);
     B(steel,x+Math.sign(x)*.013,.475,z,.027,.328,.0175,0);
    }
   }
   const lid=[oct(w*.94,d*.95,.737),oct(w,.98*d,.771),oct(w*.96,d*.92,.817)];
   add(beltMesh(T,lid),steel);
   for(const x of [-w*.236,w*.236])fan({x,y:.837,z:-.082,r:.275,top:true});
   const visible=.698;
   B(worn,-.42,.51,visible,.38,.28,.033);
   B(black,-.511,.54,visible+.026,.095,.08,.019);
   B(aluminum,-.395,.603,visible+.032,.125,.027,.008);
   // Two insulated service lines lead to the waterproof roof penetration.
   for(const [j,y] of [.44,.56].entries()){
    const x=.53+j*.065,zz=visible+.06+j*.022;
    rod(copper,[.39,y,visible],[x,y-.068,zz],.018);
    rod(black,[x,y-.068,zz],[x,.13,zz],.025);
    rod(aluminum,[x,y-.116,zz],[x,y-.080,zz],.034);
    B(coat,x,.106,zz,.107,.116,.094);
   }
   for(const x of [-.57,.26])for(const y of [.326,.649])
    rod(aluminum,[x,y,visible-.042],[x,y,visible+.004],.0145);
   for(const cx of [-w*.236,w*.236])for(const s of [-1,1])
    B(shade,cx+s*.186,.852,.071,.061,.071,.061);
  }
 }
 A.build(g);for(const q of A.items)q.geometry.dispose();A.items.length=0;
 return {units:ROOF_UNITS.length,pieces:n,batches:A.meshes.length,dispose(){g.removeFromParent();for(const mesh of A.meshes)mesh.geometry.dispose();}};
}

export function filmFacadeServiceBays({row,col,i},at,top,stories,pose,emit){
 if(row>2||!((row===1&&(col===6||col===8))||(row===2&&(col===5||col===9))))return 0;
 const front=row===1,side=front?'front':col<7?'right':'left',u=front?(col===6?.444:-.447):.34;
 let count=0;
 for(let k=0;k<Math.min(stories,6);k++){
  const y=top-1.6-k*3.35,span=front?.093:.105;
  const place=(m,u,y,w,h,depth)=>{emit(m,pose(at,{kind:'service',side,u,y,w,h,depth}));count++;};
  place('trim',u,y,span,2.95,.49);
  place('glass',u,y+.245,span*.82,1.88,.59);
  for(const f of [-1,1])place('joint',u+f*span*.45,y,.013,3.045,.64);
  place('trim',u,y-1.18,span*1.21,.20,.71);
  for(const f of [-.22,.22])place('joint',u+f*span,y-.89,.009,.403,.68);
  for(const h of [-.71,1.25])place('metal',u,y+h,span*.79,.083,.69);
  if(k%2===0)place('light',u,y+.48,span*.46,.055,.68);
 }
 return count;
}

function stylizedLink(T,kind,mat){
 const g=new T.Group(),pieces=[];
 const mesh=(geo,m,x=0,y=0,z=0)=>{
  const o=new T.Mesh(geo,m);o.position.set(x,y,z);g.add(o);pieces.push(geo);return o;
 };
 const B=(m,x,y,z,w,h,d,r=.016)=>mesh(bevelBox(w,h,d,Math.min(r,w*.23,h*.23,d*.23),1),m,x,y,z);
 const C=(m,x,y,z,r,h,rot=0)=>{const o=mesh(new T.CylinderGeometry(r,r,h,16),m,x,y,z);o.rotation.z=rot;return o;};
 const fore=kind==='fore';
 for(const x of [-1,1]){
  B(mat.shell,x*(fore?.077:.105),.012,0,fore?.087:.083,.735,fore?.15:.19,.024);
  B(mat.dark,x*.111,.074,.016,.027,.56,.091,.012);
  B(mat.inset,x*.123,.053,.024,.021,.35,.059,.006);
  for(const y of [-.335,.352])C(mat.polish,x*.132,y,.044,.024,.025,Math.PI/2);
 }
 for(const y of [-.385,.396]){
  B(mat.dark,0,y,0,fore?.230:.284,.116,.216,.026);
  C(mat.plate,0,y,.10,.079,.073,Math.PI/2);
 }
 if(fore){
  C(mat.dark,0,.033,0,.079,.62);
  C(mat.polish,0,-.209,0,.055,.21);
  for(let i=0;i<6;i++)B(mat.plate,0,.095+i*.037,.114,.092,.012,.034,.004);
 }else{
  B(mat.inset,0,.08,.102,.136,.421,.060,.013);
  for(let i=0;i<7;i++)B(mat.dark,0,-.066+i*.041,.142,.109,.016,.020,.005);
  B(mat.plate,0,-.210,.116,.121,.137,.025,.010);
 }
 const batch=new Assembly();
 for(const o of [...g.children]){o.updateMatrix();batch.add(o.geometry,o.material,o.matrix,false);g.remove(o);}
 for(const raw of pieces)raw.dispose();
 batch.build(g);for(const q of batch.items)q.geometry.dispose();batch.items.length=0;
 return {node:g,pieces:batch.meshes.map(o=>o.geometry)};
}

export function createReconstructionLinks(T,chamber,mat){
 const upper=stylizedLink(T,'upper',mat),fore=stylizedLink(T,'fore',mat),v=new T.Vector3(),axis=new T.Vector3(0,1,0);
 for(const x of [upper,fore])chamber.add(x.node);
 const pose=(o,a,b)=>{
  v.subVectors(b,a);const len=v.length();if(!finite(len)||len<.0001)return;
  o.position.copy(a).lerp(b,.5);o.scale.set(1,len,1);o.quaternion.setFromUnitVectors(axis,v.normalize());
 };
 return {pieces:[...upper.pieces,...fore.pieces],update(a,b,c){pose(upper.node,a,b);pose(fore.node,b,c);}};
}

// A layered gearbox housing replaces the previous ball at an articulation.
// Shaft and fasteners are rendered as geometry, not painted into the casing.
export function makeReconstructionJoint(T,root,mat,r,{compact=false}={}){
 const group=new T.Group(),a=new Assembly();root.add(group);
 const pieces=compact?18:26;
 function disc(mat,x,y,z,rad,depth,segments=pieces){
  const g=new T.CylinderGeometry(rad,rad,depth,segments);
  a.add(g,mat,matrix([x,y,z],[0,0,Math.PI*.5]),false);g.dispose();
 }
 disc(mat.dark,0,0,0,r*.98,r*1.77);
 for(const side of [-1,1]){
  disc(mat.plate,side*r*.91,0,0,r*.89,r*.31);
  disc(mat.shell,side*r*1.077,0,0,r*.71,r*.165);
  disc(mat.inset,side*r*1.173,0,0,r*.48,r*.067);
  disc(mat.polish,side*r*1.226,0,0,r*.27,r*.045);
  for(let i=0;i<6;i++){
   const h=i*Math.PI/3+.21;
   disc(mat.polish,side*r*1.14,Math.sin(h)*r*.573,Math.cos(h)*r*.573,r*.073,r*.095,6);
  }
 }
 a.build(group);for(const q of a.items)q.geometry.dispose();a.items.length=0;
 return {node:group,pieces:a.meshes.map(o=>o.geometry)};
}
