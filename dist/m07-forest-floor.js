// Floor dressing only; no colliders, extra terrain surfaces or runtime textures.
const tau=2*Math.PI;
const rand=n=>{let x=Math.imul(n^0x72a186,0x45d9f3b);x=Math.imul(x^x>>>16,0x45d9f3b);return ((x^x>>>16)>>>0)/4294967296;};
export function planM07ForestFloor({bounds=98,terrain,path,river,water,allowed,cover,low=false,trees=[],crowns=[]}){
 const tiles=[],chunk=16;
 for(let a=-bounds;a<bounds;a+=chunk)for(let b=-bounds;b<bounds;b+=chunk){
  const plants=[],seed=Math.round(a+100)*521+Math.round(b+100)*853;
  const count=low?128:172;
  for(let i=0;i<count;i++){
   const k=seed+i*17,x=a+chunk*rand(k),z=b+chunk*rand(k+1);
   if(x>bounds||z>bounds)continue;
   const d=path(x,z),g=river(x,z).d,wet=g<8.4;
   if(d<2.22||(!wet&&d>(low?15:23))||(wet&&d>21))continue;
   const density=cover(x,z),y=terrain(x,z),r=.22+rand(k+7)*.40;
   // Patchy at each scale, with naturally bare areas under fallen leaves.
   if((!wet&&density<.34)||rand(k+3)>(wet?.62:.17+density*.77)||!Number.isFinite(y)
     ||(wet&&y<=water(x,z)+.13)||!allowed(x,z,r))continue;
   if(Math.abs(y-terrain(x+.30,z))>.18||Math.abs(y-terrain(x,z+.30))>.18)continue;
   if(trees.some(t=>Math.abs(t.x-x)<.45&&Math.abs(t.z-z)<.45))continue;
   if(crowns.some(t=>Math.hypot(t.x-x,t.z-z)<t.footprint*.57))continue;
   const kind=wet&&rand(k+9)>.42?'carex':rand(k+8)<.27?'feuilles':'couvre-sol';
   plants.push({x,y:y-.022,z,kind,scale:r*2.15,yaw:tau*rand(k+4),tone:.69+.37*rand(k+5)});
  }
  if(plants.length)tiles.push({x:a+chunk/2,z:b+chunk/2,plants});
 }
 return tiles;
}
function makeLeaves(T,kind){
 const pos=[],rgb=[],idx=[],c=new T.Color(),blade=kind==='carex',litter=kind==='feuilles',N=blade?8:litter?6:8;
 for(let j=0;j<N;j++){
  const h=j+N*19,a=j*2.4+.5*rand(h+4),u=Math.cos(a),v=Math.sin(a);
  const reach=litter?.28+.35*rand(h):blade?.17+.17*rand(h):.13+.21*rand(h);
  const height=litter?.042+.022*rand(h+1):blade?.35+.32*rand(h+1):.16+.18*rand(h+1);
  const width=litter?.049+.034*rand(h+2):blade?.016+.009*rand(h+2):.072+.035*rand(h+2);
  const offset=litter?.45*reach:.012,n=pos.length/3, base=litter?.044:.025;
  pos.push(u*offset,base,v*offset,u*reach*.52-v*width,height*.70,u*width+v*reach*.52,u*reach*.48,height*.74,v*reach*.48,
    u*reach*.52+v*width,height*.67,-u*width+v*reach*.52,u*reach,height*(litter?.92:.86),v*reach);
  idx.push(n,n+1,n+2,n,n+2,n+3,n+1,n+4,n+2,n+2,n+4,n+3);
  c.setHex((litter?[0x594434,0x69604a,0x806344]:blade?[0x536746,0x6b794f,0x788258]:[0x4d7041,0x6b854f,0x547840])[j%3]);
  for(const light of [.58,.91,1.08,.75,.91])rgb.push(c.r*light,c.g*light,c.b*light);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
export function attachM07ForestFloor(T,root,plan,{low=false}={}){
 const group=new T.Group();group.name='Sous-bois · carex, couvre-sol et feuilles mortes';root.add(group);
 const batches=[],shapes=new Map(),obj=new T.Object3D(),col=new T.Color();
 const mat=new T.MeshStandardMaterial({name:'Sous-bois · relief fin',vertexColors:true,roughness:.96,side:T.DoubleSide});
 let plants=0,triangles=0;
 for(const tile of plan)for(const kind of new Set(tile.plants.map(p=>p.kind))){
  const items=tile.plants.filter(p=>p.kind===kind);
  if(!shapes.has(kind))shapes.set(kind,makeLeaves(T,kind));
  const g=shapes.get(kind),mesh=new T.InstancedMesh(g,mat,items.length);
  mesh.name='Sous-bois · '+kind;mesh.receiveShadow=true;mesh.castShadow=false;
  items.forEach((p,i)=>{
   obj.position.set(p.x,p.y,p.z);obj.rotation.set(0,p.yaw,0);
   obj.scale.set(p.scale,p.scale,p.scale);obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);
   col.setScalar(p.tone);mesh.setColorAt(i,col);
  });
  mesh.computeBoundingSphere();group.add(mesh);batches.push(mesh);plants+=items.length;triangles+=items.length*g.index.count/3;
 }
 let lx=Infinity,lz=Infinity;
 return {group,stats:()=>({plants,triangles,visibleBatches:batches.filter(b=>b.visible).length}),
  update(camera){if(!camera?.position)return;
   const {x,z}=camera.position;
   if(Math.hypot(x-lx,z-lz)<1.9)return;lx=x;lz=z;
   for(const mesh of batches){const {center,radius}=mesh.boundingSphere;
    mesh.visible=Math.hypot(x-center.x,z-center.z)<(low?22:34)+Math.min(radius*.62,6)+(mesh.visible?3:0);
   }
  }};
}
