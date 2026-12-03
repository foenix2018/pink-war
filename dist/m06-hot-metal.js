// Geometry used by the foundry scene in both renderers. All dimensions below
// describe authored game art, not a functional furnace. Collision stays in layout.
const TAU=Math.PI*2;
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
export const M06_TAP=Object.freeze({
  y:.51, headY:3.58, headZ:4.66, footZ:6.50, halfWidth:.82, mouthHalf:1.55,
});
export const M06_FURNACE_RINGS=Object.freeze([
  [.62,4.30,4.16],[1.20,4.63,4.48],[2.28,4.89,4.68],[2.53,4.92,4.69],
  [4.78,4.97,4.77],[5.41,4.87,4.70],[5.66,4.80,4.56],
  [6.26,4.72,4.46],[7.38,4.10,3.98],[8.46,3.50,3.45],
  [9.58,3.50,3.45],[9.96,2.77,2.59],[10.52,2.76,2.58]
].map(Object.freeze));
export const M06_DUCT_X=Object.freeze([-1,1]);
function accumulator(T,add){
  const layers=new Map();
  function layer(m){
    if(!layers.has(m))layers.set(m,{positions:[],uv:[],indices:[]});
    return layers.get(m);
  }
  function face(m,pp,tex=null){
    const l=layer(m),b=l.positions.length/3,scale=m.userData.tile||2.2;
    l.positions.push(...pp.flat());
    if(!tex){const a=Math.hypot(...sub(pp[1],pp[0]))/scale,b=Math.hypot(...sub(pp[3],pp[0]))/scale;tex=[[0,0],[a,0],[a,b],[0,b]];}
    l.uv.push(...tex.flat());l.indices.push(b,b+1,b+2,b,b+2,b+3);
  }
  function geometry(m,g){
    const l=layer(m),start=l.positions.length/3;
    l.positions.push(...g.getAttribute('position').array);
    l.uv.push(...g.getAttribute('uv').array);
    for(const i of g.index.array)l.indices.push(start+i);
    g.dispose();
  }
  return {face,geometry,flush(){
    for(const [m,l] of layers){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(l.positions,3));
      g.setAttribute('uv',new T.Float32BufferAttribute(l.uv,2));
      g.setIndex(l.indices);g.computeVertexNormals();g.computeBoundingSphere();
      const mesh=new T.Mesh(g,m);mesh.name='M06 / serrurerie du haut-fourneau';mesh.receiveShadow=true;add(mesh);
    }
    return layers.size;
  }};
}
export function buildM06CastingShell(T,o,{M,add,box,piece,brace,low}){
  const x=o.x,z=o.z,steps=low?32:48,dt=TAU/steps;
  const {face,geometry,flush}=accumulator(T,add);
  const local=(u,y,v)=>[x+u,y,z+v];
  const point=([y,rx,rz],a)=>local(rx*Math.sin(a),y,rz*Math.cos(a));
  const ring=(m,a,b,skip=false)=>{
    for(let i=0;i<steps;i++){
      const lo=i*dt,hi=(i+1)*dt,mid=(lo+hi)*.5;
      if(skip&&Math.min(mid,TAU-mid)<.33)continue;
      face(m,[point(a,lo),point(a,hi),point(b,hi),point(b,lo)],[[lo*a[1]/2,a[0]/2],[hi*a[1]/2,a[0]/2],[hi*b[1]/2,b[0]/2],[lo*b[1]/2,b[0]/2]]);
    }
  };
  const bands=M06_FURNACE_RINGS;
  const mats=[M.refractory,M.oxidised,M.plate,M.oxidised,M.oxidised,M.plate,M.oxidised,M.oxidised,M.steel,M.oxidised,M.plate,M.dark];
  for(let i=0;i<bands.length-1;i++)ring(mats[i],bands[i],bands[i+1],i===3);
  for(const [y,rx,rz] of [[.66,4.34,4.20],[1.30,4.73,4.56],[2.28,5.02,4.82],[4.83,5.10,4.86],[5.55,5.01,4.83],[6.26,4.91,4.62],[8.50,3.64,3.59],[9.66,3.61,3.55],[10.46,2.90,2.73]]){
    ring(M.plate,[y-.075,rx-.11,rz-.11],[y,rx,rz]);ring(M.steel,[y,rx,rz],[y+.095,rx,rz]);ring(M.oxidised,[y+.095,rx,rz],[y+.155,rx-.11,rz-.11]);
  }
  // Existing plaque hangs on an actual shield above the mouth. The rest of the
  // cutout opens into a dark, thick refractory lining, not a graphic on the shell.
  const sides=[-1,1];
  for(const s of sides){
    const L=local(s*1.50,2.54,4.51),R=local(s*1.50,4.77,4.60);
    const B=local(s*1.10,2.76,3.37),C=local(s*1.10,4.32,3.37);
    face(M.refractory,s>0?[L,B,C,R]:[B,L,R,C]);
    face(M.oxidised,s>0?[local(1.43,2.51,4.52),local(1.78,2.51,4.42),local(1.78,4.88,4.41),local(1.43,4.88,4.63)]:[local(-1.78,2.51,4.42),local(-1.43,2.51,4.52),local(-1.43,4.88,4.63),local(-1.78,4.88,4.41)]);
  }
  face(M.refractory,[local(-1.5,2.54,4.51),local(1.5,2.54,4.51),local(1.10,2.76,3.37),local(-1.10,2.76,3.37)]);
  face(M.refractory,[local(1.5,4.77,4.60),local(-1.5,4.77,4.60),local(-1.10,4.32,3.37),local(1.10,4.32,3.37)]);
  box(M.soot,x-1.11,x+1.11,2.78,4.32,z+3.33,z+3.415);
  // Worn segmented inspection ring. Inner edge dovetails into the existing
  // upper cone. Feet and deck never enter the real walking surface.
  const ga=.16,gb=TAU-.16,n=26;
  for(let i=0;i<n;i++){
    const a=ga+(gb-ga)*i/n,b=ga+(gb-ga)*(i+1)/n;
    const po=k=>point([7.22,5.48,4.92],k),pi=k=>point([7.22,4.05,3.80],k),pu=k=>point([7.02,5.48,4.92],k);
    face(M.grid,[pi(a),po(a),po(b),pi(b)]);
    face(M.dark,[pi(b).map((v,j)=>j===1?v-.18:v),pu(b),pu(a),pi(a).map((v,j)=>j===1?v-.18:v)]);
    face(M.oxidised,[pu(a),pu(b),po(b),po(a)]);
    for(const y of [7.73,8.35])brace(M.yellow,point([y,5.45,4.89],a),point([y,5.45,4.89],b),.052);
    if(i%2===0){brace(M.plate,po(a),point([8.41,5.45,4.89],a),.08);brace(M.oxidised,point([5.9,4.65,4.42],a),pu(a),.18);}
  }
  // Two swept vent returns, flanged in the furnace shoulder and continuing
  // into the roof. Elbows are proper continuous pipe surfaces, not spheres.
  for(const s of M06_DUCT_X){
    const curve=new T.CatmullRomCurve3([
      local(s*2.15,8.93,-1.7),local(s*3.1,10.48,-1.7),local(s*4.74,11.02,-1.9),
      local(s*5.00,11.82,-2.62),local(s*5.00,13.07,-5),local(s*5.00,15.10,-5)
    ].map(p=>new T.Vector3(...p)));
    geometry(M.steel,new T.TubeGeometry(curve,low?24:40,.55,low?10:14,false));
    for(const t of [.18,.37,.60,.82,.96]){
      const p=curve.getPointAt(t),n=curve.getTangentAt(t);
      const g=new T.CylinderGeometry(.655,.655,.14,low?12:18,1,true);
      g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),n));g.translate(p.x,p.y,p.z);geometry(M.oxidised,g);
    }
    brace(M.plate,local(s*4.95,12.23,-3.33),local(s*4.95,14.95,1.3),.2);
  }
  // Bolt strips, floor-mounted shoes and existing character-colour accents.
  for(let i=0;i<16;i++){
    const a=i*TAU/16;if(Math.min(a,TAU-a)<.39)continue;
    const p=point([0,4.76,4.57],a);
    piece(M.concrete,p[0],0,p[2],.70,.47,.68,a);
    for(const y of [.85,2.14,4.72,5.49]){
      const p=point([y,4.93,4.65],a);
      piece(M.steel,p[0],y,p[2],.16,.135,.15,a);
    }
    if(i%4===0){const p=point([3.11,4.90,4.68],a);piece(M.dark,p[0],2.96,p[2],.36,1.85,.30,a);piece(M.ledMagenta,p[0]+Math.sin(a)*.16,3.14,p[2]+Math.cos(a)*.16,.13,1.38,.13,a);}
  }
  return {rings:bands.length,catwalkPanels:n,ventReturns:2,batches:flush()};
}
export function m06HotMetalVertex(t,u){
  const w=M06_TAP.halfWidth*(1+.28*t);
  // The flow narrows at the lip, then splays toward the receiving channel.
  return [u*w*(.83+.24*t),M06_TAP.headY-(M06_TAP.headY-M06_TAP.y)*t*t,M06_TAP.headZ+(M06_TAP.footZ-M06_TAP.headZ)*(.70*t+.30*t*t)];
}
