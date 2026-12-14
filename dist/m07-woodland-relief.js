// Approaching the ford: several irregular spurs and two shallow swales, authored in metres.
// x, z, major radius, minor radius, orientation, amplitude
const forms=[
 [-77,53,18,8,-.52,1.30],[-89,39,19,10,.64,1.51],[-66,40,17,9,-.35,1.04],
 [-79,22,17,9,.48,1.25],[-52,28,21,10,-.62,1.27],[-50,0,17,10,-.32,.90],
 [-37,20,17,8,.35,.92],[-71,58,14,7,.55,-.39],[-64,37,15,7,-.34,-.44],
 [-46,21,14,7,-.45,-.29]
].map(([x,z,a,b,angle,h])=>({x,z,a,b,c:Math.cos(angle),s:Math.sin(angle),h}));
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const eased=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u);};
export function woodlandPatch(x,z){
 if(x<-99||x>-19||z<-13||z>74)return 0;
 let rise=0;
 for(const f of forms){
  const u=x-f.x,v=z-f.z;
  if(Math.abs(u)>f.a*1.25||Math.abs(v)>f.a*1.25)continue;
  const along=(u*f.c+v*f.s)/f.a, across=(v*f.c-u*f.s)/f.b;
  const bow=across+.24*along*along-.16*along;
  const d=along*along+bow*bow;
  if(d<1)rise+=f.h*(1-d)**2.4*(1+.21*along-.12*bow);
 }
 return clamp(rise,-.43,1.65)*eased(-99,-93,x)*eased(74,70,z);
}
export function woodlandHeightDelta(patch,{path,river,road,aqueduct}){
 return patch*eased(3.5,9.5,path)*eased(9.5,16,river)*eased(7,13,road)*eased(6,12,aqueduct);
}

// Scale and pitch vary between exposed ledges and fractured float blocks.
const stoneSites=[
 [-79,56,1.47,.76,.76,.32],[-82,49,.86,.63,.40,-.42],
 [-85,40,1.38,.83,.80,.62],[-89,39,.63,.42,.34,.82],
 [-66,41,1.74,.94,.94,-.44],[-65,42.7,.69,.49,.43,-.22],
 [-76,23,1.58,.95,.81,.56],[-70.5,14,.62,.48,.45,.72],
 [-56,28,1.47,1.03,1.00,-.33],[-53.8,29,.84,.71,.52,-.30],
 [-45,22,1.58,.99,.87,-.46],[-40,15,.71,.50,.40,-.13],
 [-48,-.5,1.41,.84,.77,.53],[-46,-1.7,.68,.46,.39,.69]
];
export function woodlandStones(trees,rocks,{height,clearance}){
 const result=[];
 for(let i=0;i<stoneSites.length;i++){
  const [x0,z0,a,b,h,yaw]=stoneSites[i],radius=Math.hypot(a,b);
  for(const [dx,dz] of [[0,0],[1,.55],[-1,-.55],[.55,-1.3],[-.65,1.45],[1.6,-.85],[-1.85,.56]]){
   const x=x0+dx,z=z0+dz;
   if(clearance(x,z)<radius+3.8)continue;
   if(trees.some(t=>Math.hypot(t.x-x,t.z-z)<radius+.45*t.s+.15))continue;
   if(rocks.some(t=>Math.hypot(t.x-x,t.z-z)<radius+.95*t.s))continue;
   if(result.some(t=>Math.hypot(t.x-x,t.z-z)<.85*(t.radius+radius)))continue;
   const y=height(x,z);
   result.push({x,y,z,a,b,h,yaw,radius,seed:707+i,solid:h>=.74});
   break;
  }
 }
 return result;
}
const sample=(seed,i)=>{const n=Math.sin(seed*67.51+i*27.703)*12719.31;return n-Math.floor(n);};
export function woodlandRockGeometry(T,stones,height){
 const positions=[],colors=[],uvs=[];
 const shale=new T.Color(0xb7b9b4), pale=new T.Color(0xc9c9c5), shadow=new T.Color(0x777a76), moss=new T.Color(0x687a4b), c=new T.Color();
 function face(a,b,d,seed){
  const nn=b.clone().sub(a).cross(d.clone().sub(a)).normalize();
  for(const p of [a,b,d]){
   positions.push(...p.toArray());
   const xx=Math.abs(nn.x),yy=Math.abs(nn.y),zz=Math.abs(nn.z);
   const v=yy>=Math.max(xx,zz)?p.z:p.y+(p.x*.22-p.z*.31);
   uvs.push((xx>Math.max(yy,zz)?p.z:p.x)*.71,v*.78);
   const n=sample(seed,1),y=height(p.x,p.z),e=clamp((p.y-y)*1.4);
   const vein=(.5+.5*Math.sin((p.y+.22*p.x-.31*p.z)*18+seed*.028))**6;
   c.copy(shale).lerp(pale,vein*.32).lerp(shadow,(1-e)*.37);
   const fleck=(Math.sin(p.x*3.1+p.z*2.7)+Math.cos(p.z*4.8-p.x*1.6))*.25+.5;
   c.lerp(moss,eased(.52,.92,fleck)*(.17+.49*Math.max(0,nn.y)));
   c.multiplyScalar(.81+.24*n);
   colors.push(c.r,c.g,c.b);
  }
 }
 for(const s of stones){
  const count=7+s.seed%3, cc=Math.cos(s.yaw),ss=Math.sin(s.yaw),rings=[];
  const point=(u,v,level,w)=>{
   const x=s.x+u*cc-v*ss,z=s.z+u*ss+v*cc,y=height(x,z);
   return new T.Vector3(x,level<0?y-.33:Math.max(s.y-.30+s.h*level+w,y+(level===.24?.03:.14)),z);
  };
  for(let k=0;k<4;k++){
   const loop=[];
   for(let j=0;j<count;j++){
    const angle=(j+(sample(s.seed,j)-.5)*.49)*Math.PI*2/count;
    const r=[.89,1,.86,.52][k]*(.79+.19*sample(s.seed,j+20)+.10*sample(s.seed,j+k*16+40));
    const split=j===s.seed%count ? [0,.03,.15,.13][k] : 0;
    const u=s.a*((r-split)*Math.cos(angle)+[0,0,.03,.13][k]),v=s.b*((r-split)*Math.sin(angle)-[0,0,.06,.12][k]);
    loop.push(point(u,v,[-1,.24,.63,.94][k],(sample(s.seed,j+25)-.5)*s.h*.3+u*.13-v*.07));
   }
   rings.push(loop);
  }
  for(let k=0;k<3;k++)for(let j=0;j<count;j++){
   const n=(j+1)%count,a=rings[k][j],b=rings[k+1][j],d=rings[k][n],e=rings[k+1][n];
   face(a,b,d,s.seed+k*19+j);face(b,e,d,s.seed+k*19+j+.7);
  }
  for(let j=1;j<count-1;j++){
   face(rings[3][0],rings[3][j+1],rings[3][j],s.seed+50+j);
   face(rings[0][0],rings[0][j],rings[0][j+1],s.seed+90+j);
  }
 }
 const g=new T.BufferGeometry();
 for(const [name,data] of [['position',positions],['color',colors]])g.setAttribute(name,new T.Float32BufferAttribute(data,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
 g.computeVertexNormals();g.computeBoundingSphere();return g;
}

export function woodlandRockFootprint(r,x,z){
 const dx=x-r.x,dz=z-r.z;
 if(dx*dx+dz*dz>(r.radius+.15)**2)return false;
 const c=Math.cos(r.yaw),s=Math.sin(r.yaw);
 return ((dx*c+dz*s)/(.88*r.a+.09))**2+((dz*c-dx*s)/(.88*r.b+.09))**2<=1;
}
export function woodlandRockMaterial(T){
 const mat=new T.MeshStandardMaterial({name:'Sous-bois · roche grise stratifiée',vertexColors:true,roughness:.93});
 const loader=new T.TextureLoader(),jobs=[];
 for(const [slot,file] of [['map','diff'],['normalMap','nor']]){
  const url=new URL('./assets/cc0-m13/rocky_terrain_'+file+'_512.jpg',import.meta.url);
  jobs.push(new Promise(resolve=>loader.load(url.href,t=>{
   let tex=t;
   if(slot==='map'){
    // Keep the CC0 cracks and mineral grain without importing the scan's orange soil cast.
    const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(t.image,0,0,256,256);
    const im=ctx.getImageData(0,0,256,256),data=im.data;
    const luminance=i=>data[i]*.2126+data[i+1]*.7152+data[i+2]*.0722;
    let mean=0;for(let i=0;i<data.length;i+=4)mean+=luminance(i);mean/=256*256;
    for(let i=0;i<data.length;i+=4){
     const old=luminance(i),v=179+(old-mean)*.89;
     for(let j=0;j<3;j++)data[i+j]=v+(data[i+j]-old)*.08;
    }
    ctx.putImageData(im,0,0);tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;t.dispose();
   }
   tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;
   mat[slot]=tex;mat.needsUpdate=true;resolve();
  },undefined,resolve)));
 }
 mat.normalScale.set(.57,.57);return {material:mat,ready:Promise.all(jobs)};
}
