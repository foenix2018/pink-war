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
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const ctx=canvas.getContext('2d');
 for(let i=0;i<39;i++){
  const x=12+rnd()*104,y=12+rnd()*104,s=3+rnd()*5.8;
  for(let j=0;j<5;j++){
   const a=j*6.283/5;ctx.fillStyle=i%4===0?'#e66ca8':i%3===0?'#ffdbeb':'#fba3c4';
   ctx.beginPath();ctx.ellipse(x+Math.cos(a)*s*.73,y+Math.sin(a)*s*.73,s*.72,s*.41,a,0,Math.PI*2);ctx.fill();
  }
  ctx.fillStyle='#ffdfb4';ctx.beginPath();ctx.arc(x,y,s*.25,0,Math.PI*2);ctx.fill();
 }
 const atlas=new T.CanvasTexture(canvas);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;tex.push(atlas);
 const flower=new T.MeshStandardMaterial({map:atlas,alphaTest:.5,side:T.DoubleSide,roughness:.88,emissive:0x9e395c,emissiveIntensity:.39});own.push(flower);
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
   for(let k=0;k<(low?10:15);k++){
    const p=[b[0]+(rnd()-.5)*1.17,b[1]+(rnd()-.5)*.88,b[2]+(rnd()-.5)*1.13],r=.24+rnd()*.23,t=rnd()*6.283;
    const h=[Math.cos(t)*r,.10*(rnd()-.5),Math.sin(t)*r],q=[-.21*h[2],r*(.58+rnd()*.46),.21*h[0]];
    const pt=(s,l)=>p.map((x,j)=>x+s*h[j]+l*q[j]);
    panel(flower,pt(-1,-1),pt(1,-1),pt(1,1),pt(-1,1));
   }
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
 let triangles=0;
 for(const [m,g] of buckets){
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(g.p,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(g.uv,2));geometry.setIndex(g.i);geometry.computeVertexNormals();geo.push(geometry);triangles+=g.i.length/3;
  const mesh=new T.Mesh(geometry,m);mesh.receiveShadow=!low;root.add(mesh);
 }
 return {root,triangles,batches:buckets.size,dispose(){root.removeFromParent();geo.forEach(g=>g.dispose());own.forEach(m=>m.dispose());tex.forEach(t=>t.dispose());}};
}
