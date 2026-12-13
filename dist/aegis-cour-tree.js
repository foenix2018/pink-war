// A hand-shaped cherry in the original courtyard collision footprint.
export function createCourTree(T,{low,bark,steel,pink,stone,soil,hasBlenderPlanter=false}){
 const root=new T.Group();root.name='AEGIS / Cerisier de la cour';
 const own=[],geo=[],tex=[],buckets=new Map();
 let seed=29705;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const v=a=>new T.Vector3(...a);
 function geom(m){if(!buckets.has(m))buckets.set(m,{p:[],uv:[],i:[],living:m===bark||m===flower});return buckets.get(m);}
 function add(g,p,u,w){const k=g.p.length/3;g.p.push(...(g.living?[p[0]*1.124,.55+(p[1]-.55)*1.155,p[2]*1.124]:p));g.uv.push(u,w);return k;}
 function panel(m,a,b,c,d){const g=geom(m),k=add(g,a,0,0);add(g,b,1,0);add(g,c,1,1);add(g,d,0,1);g.i.push(k,k+1,k+2,k,k+2,k+3);}
 function tube(m,points,radii,sides){
  const g=geom(m),start=g.p.length/3;
  points.forEach((p,i)=>{
   const t=v(points[Math.min(i+1,points.length-1)]).sub(v(points[Math.max(0,i-1)])).normalize(),u=new T.Vector3(0,0,1).cross(t).normalize(),w=t.clone().cross(u);
   for(let j=0;j<=sides;j++){
    const a=2*Math.PI*j/sides,r=radii[i]*(1+.12*Math.sin(a*3+i*.8)+.06*Math.cos(a*5));
    add(g,v(p).addScaledVector(u,r*Math.cos(a)).addScaledVector(w,r*Math.sin(a)).toArray(),j/sides,i*.45);
   }
  });
  for(let i=0;i<points.length-1;i++)for(let j=0;j<sides;j++){
   const k=start+i*(sides+1)+j,l=k+sides+1;g.i.push(k,k+1,l,l,k+1,l+1);
  }
 }
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
 const ctx=canvas.getContext('2d');
 for(let i=0;i<116;i++){
  const angle=rnd()*6.283,dist=Math.sqrt(rnd())*110;
  const x=128+Math.cos(angle)*dist,y=128+Math.sin(angle)*dist*.93,s=5+rnd()*10;
  for(let j=0;j<5;j++){
   const a=j*6.283/5;ctx.fillStyle=i%4===0?'#b72c58':i%3===0?'#fff1dd':'#fa80ab';
   ctx.beginPath();ctx.ellipse(x+Math.cos(a)*s*.73,y+Math.sin(a)*s*.73,s*.72,s*.41,a,0,Math.PI*2);ctx.fill();
  }
  ctx.fillStyle='#ffdfb4';ctx.beginPath();ctx.arc(x,y,s*.25,0,Math.PI*2);ctx.fill();
 }
 const atlas=new T.CanvasTexture(canvas);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;tex.push(atlas);
 const flower=new T.MeshStandardMaterial({map:atlas,color:0xe4c3dd,alphaTest:.39,side:T.DoubleSide,roughness:.88,emissive:0x9e395c,emissiveIntensity:.38});own.push(flower);
 const cord=low?8:11;
 tube(bark,[[0,.54,0],[.09,.92,.05],[.02,1.49,.18],[-.29,2.1,.23],[-.43,2.68,.37],[-.22,3.29,.49],[.01,3.83,.38]],[.44,.37,.31,.25,.19,.12,.028],cord);
 for(let i=0;i<7;i++){
  const a=i*6.283/7,dx=Math.cos(a),dz=Math.sin(a);
  tube(bark,[[dx*.21,.92,dz*.21],[dx*.53,.65,dz*.53],[dx*.96,.58,dz*.96],[dx*1.72,.555,dz*1.72]],[.16,.135,.078,.012],6);
 }
 for(let i=0;i<11;i++){
  const a=i*2.399,dx=Math.cos(a),dz=Math.sin(a),s=.94+rnd()*.51;
  const A=[-.25,1.85+i*.13,.24],B=[dx*s*.86,2.54+(i%4)*.21,dz*s*.81],C=[dx*s*1.67,3.21+(i%3)*.51,dz*s*1.58];
  tube(bark,[A,B,C],[.16-i*.005,.093,.025],cord-2);
  for(let j=0;j<3;j++){
   const a2=a+(j-1)*.52,b=[C[0]+Math.cos(a2)*(.51+rnd()*.52),C[1]+rnd()*.59,C[2]+Math.sin(a2)*(.55+rnd()*.57)];
   tube(bark,[B,C,b],[.052,.039,.008],5);
   for(let k=0;k<(low?12:19);k++){
    const p=[b[0]+(rnd()-.5)*1.17,b[1]+(rnd()-.5)*.88,b[2]+(rnd()-.5)*1.13],r=.32+rnd()*.27,t=rnd()*6.283;
    const h=[Math.cos(t)*r,.10*(rnd()-.5),Math.sin(t)*r],q=[-.21*h[2],r*(.58+rnd()*.46),.21*h[0]];
    const pt=(s,l)=>p.map((x,j)=>x+s*h[j]+l*q[j]);
    panel(flower,pt(-1,-1),pt(1,-1),pt(1,1),pt(-1,1));
   }
  }
 }
 // A second, taller leader closes the gap above the fork.
 for(let i=0;i<8;i++){
  const a=i*2.4,x=Math.cos(a),z=Math.sin(a),h=5.24-i*.18;
  tube(bark,[[-.23,2.7,.3],[.08,3.54,.35],[x*.65,h-.42,z*.65],[x*1.52,h,z*1.52]],[.115,.09,.04,.008],6);
  for(let n=0;n<(low?14:23);n++){
   const t=rnd()*6.283,r=.26+rnd()*.2,u=rnd()*1.55;
   const p=[u*x+rnd()-.5,h+rnd()-.5,u*z+rnd()-.5],v=Math.sin(t)*r,w=Math.cos(t)*r;
   const f=(i,j)=>[p[0]+v*i+w*j*.4,p[1]+r*j*.71,p[2]+w*i-v*j*.4];
   panel(flower,f(-1,-1),f(1,-1),f(1,1),f(-1,1));
  }
 }
 // Curved understory leaves grow from the soil inside the bronze lip.
 const leaf=new T.MeshStandardMaterial({color:0x415b28,roughness:.72,side:T.DoubleSide});
 own.push(leaf);
 for(let i=0;i<(low?60:92);i++){
  const a=i*2.4,d=1+rnd()*.94,x=Math.cos(a)*d,z=Math.sin(a)*d;
  for(let j=0;j<6;j++){
   const b=j*1.05+a,u=Math.cos(b),v=Math.sin(b),h=.14+rnd()*.41;
   const f=(l,r,y)=>[x+u*l-v*r,.553+y*h,z+v*l+u*r];
   panel(leaf,f(0,-.008,0),f(0,.008,0),f(.12,.046,1),f(.12,-.046,1));
   panel(leaf,f(.12,-.046,1),f(.12,.046,1),f(.36,.002,.68),f(.36,-.002,.68));
  }
 }
 const radius=2.57,n=8;
 const pt=(i,y,r)=>[Math.cos((i+.5)*6.28318530718/n)*r,y,Math.sin((i+.5)*6.28318530718/n)*r];
 for(let i=0;i<n;i++){
  const j=i+1;
  if(!hasBlenderPlanter)panel(stone,pt(j,0,radius-.16),pt(i,0,radius-.16),pt(i,.49,radius),pt(j,.49,radius));
  if(!hasBlenderPlanter)panel(steel,pt(j,.49,radius),pt(i,.49,radius),pt(i,.55,radius-.055),pt(j,.55,radius-.055));
  panel(soil,pt(j,.55,radius-.055),pt(i,.55,radius-.055),pt(i,.55,.014),pt(j,.55,.014));
  if(!hasBlenderPlanter&&i%2===0)panel(pink,pt(j,.445,radius-.002),pt(i,.445,radius-.002),pt(i,.47,radius-.002),pt(j,.47,radius-.002));
 }
 let triangles=0,crown;
 for(const [m,g] of buckets){
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(g.p,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(g.uv,2));geometry.setIndex(g.i);geometry.computeVertexNormals();geo.push(geometry);triangles+=g.i.length/3;
  if(m===flower){
   const delta=new Float32Array(g.p.length);
   for(let i=0;i<delta.length;i+=3){
    const weight=Math.max(0,g.p[i+1]-2.9)*.026;
    delta[i]=weight*Math.sin(g.p[i+2]*1.3);delta[i+1]=weight*.4;delta[i+2]=weight*Math.cos(g.p[i]);
   }
   geometry.morphTargetsRelative=true;
   geometry.morphAttributes.position=[new T.BufferAttribute(delta,3)];
  }
  const mesh=new T.Mesh(geometry,m);if(m===flower)crown=mesh;
  mesh.receiveShadow=!low;mesh.castShadow=!low&&(m===flower||m===bark);root.add(mesh);
 }
 return {root,triangles,batches:buckets.size,update(t){
  crown.morphTargetInfluences[0]=.63*Math.sin(t*1.32)+.37*Math.sin(t*2.21);
 },dispose(){root.removeFromParent();geo.forEach(g=>g.dispose());own.forEach(m=>m.dispose());tex.forEach(t=>t.dispose());}};
}
