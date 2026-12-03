// A hand-shaped cherry in the original courtyard collision footprint.
export function createCourTree(T,{low,bark,steel,pink,stone,soil,skyStone}){
 const root=new T.Group();root.name='AEGIS / Cerisier et versants';
 const own=[],geo=[],tex=[],buckets=new Map();
 let seed=29705;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const v=a=>new T.Vector3(...a);
 function geom(m){if(!buckets.has(m))buckets.set(m,{p:[],uv:[],i:[]});return buckets.get(m);}
 function add(g,p,u,w){const k=g.p.length/3;g.p.push(...p);g.uv.push(u,w);return k;}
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
 for(let i=0;i<24;i++){
  const x=12+rnd()*104,y=12+rnd()*104,s=3+rnd()*5;
  for(let j=0;j<5;j++){
   const a=j*6.283/5;ctx.fillStyle=i%4===0?'#d8649c':i%3===0?'#ffcedc':'#f898b8';
   ctx.beginPath();ctx.ellipse(x+Math.cos(a)*s*.73,y+Math.sin(a)*s*.73,s*.72,s*.41,a,0,Math.PI*2);ctx.fill();
  }
  ctx.fillStyle='#ffdfb4';ctx.beginPath();ctx.arc(x,y,s*.25,0,Math.PI*2);ctx.fill();
 }
 const atlas=new T.CanvasTexture(canvas);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;tex.push(atlas);
 const flower=new T.MeshStandardMaterial({map:atlas,alphaTest:.5,side:T.DoubleSide,roughness:.88,emissive:0x9e395c,emissiveIntensity:.30});own.push(flower);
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
   for(let k=0;k<(low?8:12);k++){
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
  panel(stone,pt(j,0,radius-.16),pt(i,0,radius-.16),pt(i,.49,radius),pt(j,.49,radius));
  panel(steel,pt(j,.49,radius),pt(i,.49,radius),pt(i,.55,radius-.055),pt(j,.55,radius-.055));
  panel(soil,pt(j,.55,radius-.055),pt(i,.55,radius-.055),pt(i,.55,.014),pt(j,.55,.014));
  if(i%2===0)panel(pink,pt(j,.445,radius-.002),pt(i,.445,radius-.002),pt(i,.47,radius-.002),pt(j,.47,radius-.002));
 }
 // Continuous geological faces, always beyond the playable deck edge.
 for(const side of [-1,1]){
  const ridge=(j,k)=>[side*(30.1+k*1.41+.55*Math.sin(j*.83+k*.6)), -10.2+k*3.6+Math.sin(j*.82+k*.75)*1.47, -38+j*2.97+k*.14+(k%2)*.36];
  for(let j=0;j<23;j++)for(let k=0;k<6;k++){
   const a=ridge(j,k),b=ridge(j+1,k),c=ridge(j+1,k+1),d=ridge(j,k+1);
   if(side<0)panel(skyStone,b,a,d,c);else panel(skyStone,a,b,c,d);
  }
 }
 // Distinct silhouettes on the far lip of the gorge, below the skyline.
 const distant=[0x554653,0x423e4c,0x4e4656].map(color=>{
  const m=new T.MeshStandardMaterial({color,roughness:.93});own.push(m);return m;
 });
 for(let i=0;i<12;i++){
  const cx=-34+i*6.05,cz=36.8+(i%3)*7.5,h=2.2+rnd()*5.2,w=2.7+rnd()*2.2,d=2.3+rnd()*3;
  const a=[cx-w/2,-8,cz-d/2],b=[cx+w/2,-8,cz-d/2],c=[cx+w/2,-8,cz+d/2],e=[cx-w/2,-8,cz+d/2];
  const high=(p,j)=>[p[0]+(cx-p[0])*(.12+(i%4)*.06),p[1]+h+(j>1?.49:0),p[2]+(cz-p[2])*.19];
  const A=high(a,0),B=high(b,1),C=high(c,2),E=high(e,3),m=distant[i%3];
  panel(m,b,a,A,B);panel(m,c,b,B,C);panel(m,e,c,C,E);panel(m,a,e,E,A);panel(m,A,E,C,B);
  for(let j=0;j<Math.floor(h/.82)-1;j++){
   const q=(j+1)*.82/h,y=-8+(j+1)*.82,xa=a[0]+(A[0]-a[0])*q,xb=b[0]+(B[0]-b[0])*q,z=a[2]+(A[2]-a[2])*q-.03;
   for(let k=0;k<4;k++){
    const x=xa+.16+(xb-xa)*k/4;
    panel(distant[(i+1)%3],[x+.26,y,z],[x,y,z],[x,y+.20,z],[x+.26,y+.20,z]);
   }
  }
 }
 let triangles=0;
 for(const [m,g] of buckets){
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(g.p,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(g.uv,2));geometry.setIndex(g.i);geometry.computeVertexNormals();geo.push(geometry);triangles+=g.i.length/3;
  const mesh=new T.Mesh(geometry,m);mesh.receiveShadow=!low;root.add(mesh);
 }
 return {root,triangles,batches:buckets.size,dispose(){root.removeFromParent();geo.forEach(g=>g.dispose());own.forEach(m=>m.dispose());tex.forEach(t=>t.dispose());}};
}
