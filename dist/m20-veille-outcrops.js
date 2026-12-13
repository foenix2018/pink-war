// Exposed, broken shelves at the edge of Veille. No decor in the walkable grid.
// The three deposits run in different directions and are seated in the rendered
// slope, rather than balanced on isolated points or laid out as evenly spaced rocks.
const zones=[
 {x:23,z:-222,az:.40,span:51,width:9,tall:2.55,seed:375},
 {x:73,z:-206,az:-.25,span:31,width:6,tall:1.55,seed:402},
 {x:145,z:-234,az:-.66,span:51,width:10,tall:2.9,seed:620},
 {x:189,z:-271,az:.31,span:58,width:13,tall:2.1,seed:926},
 {x:-40,z:-251,az:.57,span:35,width:7,tall:1.9,seed:297},
];
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
export function planVeilleOutcrops({compact=false,edge=190}={}){
 const blocks=[];
 for(const a of zones){
  const rand=rng(a.seed),c=Math.cos(a.az),s=Math.sin(a.az);
  const K=compact?33:51;
  for(let i=0;i<K;i++){
   const shelf=i<6,loose=i>=15,j=rand(),u=((i<6?(i+.45)/6:rand())-.5)*a.span;
   const v=(rand()+rand()-1)*(loose?a.width:a.width*.53)+(loose?3.8:0);
   const x=a.x+u*c-v*s,z=a.z+u*s+v*c;
   const w=shelf?(1.20+2.7*j):loose?(.10+.58*j*j):(.48+1.24*j);
   const d=w*(.37+.49*rand()),h=a.tall*(shelf?(.40+.55*rand()):loose?(.07+.13*j):(.22+.39*j));
   const slope=a.az+(rand()-.5)*(loose?1.95:.56);
   if(Math.max(Math.abs(x),Math.abs(z))-Math.hypot(w,d)<edge+1)continue;
   blocks.push({x,z,w,d,h,slope,seed:a.seed*83+i,kind:shelf?'ledge':loose?'chips':'slab'});
  }
 }
 return blocks;
}

export function buildVeilleOutcrops(T,surface,{compact=false,edge=190}={}){
 const p=[],col=[],ix=[], palette=[0xa2a9b5,0x959ea9,0xaab0ba,0xa0968d,0xa29d95,0xb0aaa6];
 const blocks=planVeilleOutcrops({compact,edge}),tone=new T.Color(),up=new T.Color(0xc0bcb2);
 let attached=0;
 for(const b of blocks){
  const y=surface(b.x,b.z);if(!Number.isFinite(y))continue;
  const rand=rng(b.seed),c=Math.cos(b.slope),s=Math.sin(b.slope),v=p.length/3,ring=7;
  const outline=Array.from({length:ring},(_,i)=>{
   const a=(i+(rand()-.5)*.51)/ring*2*Math.PI,m=.70+rand()*.32;
   return [Math.cos(a)*b.w*m,Math.sin(a)*b.d*m,rand()];
  });
  const tint=palette[Math.floor(rand()*palette.length)],amount=.18+rand()*.47;
  for(let j=0;j<3;j++)for(const [u,w,k] of outline){
   const scale=j===0?.91:j===1?1:(.57+k*.26), shift=j===2?b.w*(k-.42)*.28:0;
   const X=(u*scale+shift),Z=w*scale+(j===2?b.d*.12:0);
   const x=b.x+X*c-Z*s,z=b.z+X*s+Z*c,under=surface(x,z);
   const local=Number.isFinite(under)?under:y;
   const level=j===0?local-Math.max(.09,b.h*.43):j===1?local+b.h*(.19+k*.30):Math.max(local+.035,y+b.h*(.62+k*.31)+u*.12);
   p.push(x,level,z);
   tone.setHex(tint).lerp(up,j===2?amount*.45:0).multiplyScalar(j===0?.57:j===1?.79+k*.19:.98+k*.13);
   col.push(tone.r,tone.g,tone.b);
  }
  for(let i=0;i<ring;i++){
   const a=v+i,k=v+(i+1)%ring;
   for(let j=0;j<2;j++){const a0=a+j*ring,k0=k+j*ring;ix.push(a0,a0+ring,k0,k0,a0+ring,k0+ring);}
  }
  for(let i=1;i<ring-1;i++)ix.push(v+2*ring,v+2*ring+i+1,v+2*ring+i);
  attached++;
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();
 g.computeBoundingSphere();
 g.userData={attached,triangles:ix.length/3};
 return g;
}

// A small XZ index makes planting the rocks on the two static landscape
// meshes cheap; only triangles under the queried point are evaluated.
export function veilleSurfaceSampler(...geometries){
 const cells=new Map(),cell=8;
 const key=(x,z)=>x+','+z;
 for(const g of geometries){
  const p=g.attributes.position.array,k=g.index.array;
  for(let i=0;i<k.length;i+=3){
   const a=k[i]*3,b=k[i+1]*3,c=k[i+2]*3, x=p[a],z=p[a+2];
   const bx=p[b]-x,bz=p[b+2]-z,cx=p[c]-x,cz=p[c+2]-z,det=bx*cz-bz*cx;
   if(Math.abs(det)<1e-8)continue;
   const at=[x,p[a+1],z,bx,bz,cx,cz,1/det,p[b+1]-p[a+1],p[c+1]-p[a+1]];
   for(let j=Math.floor((z+Math.min(0,bz,cz))/cell);j<=Math.floor((z+Math.max(0,bz,cz))/cell);j++)
    for(let i=Math.floor((x+Math.min(0,bx,cx))/cell);i<=Math.floor((x+Math.max(0,bx,cx))/cell);i++){
     const id=key(i,j),bucket=cells.get(id);
     if(bucket)bucket.push(at);else cells.set(id,[at]);
    }
  }
 }
 return (x,z)=>{
  let top=-Infinity;
  for(const [ax,y,az,bx,bz,cx,cz,r,by,cy] of cells.get(key(Math.floor(x/cell),Math.floor(z/cell)))??[]){
   const dx=x-ax,dz=z-az,u=(dx*cz-dz*cx)*r,v=(bx*dz-bz*dx)*r;
   if(u>=-1e-5&&v>=-1e-5&&u+v<=1.00001)top=Math.max(top,y+u*by+v*cy);
  }
  return Number.isFinite(top)?top:undefined;
 };
}
