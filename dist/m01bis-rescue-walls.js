// A small shared decal atlas covers the wet base courses, avoiding emissive dirt.
export function makeRescueWallWear(T,root){
 const b=document.createElement('canvas');b.width=512;b.height=192;
 const g=b.getContext('2d');let seed=941;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const wash=g.createLinearGradient(0,77,0,192);
 wash.addColorStop(0,'rgba(20,25,26,0)');wash.addColorStop(.75,'rgba(16,23,26,.36)');wash.addColorStop(1,'rgba(9,17,19,.61)');
 g.fillStyle=wash;g.fillRect(0,76,512,116);
 for(let i=0;i<145;i++){
   const x=rand()*512,y=2+rand()*177,h=5+rand()*54,w=1+rand()*4.6;
   const dirt=g.createLinearGradient(0,y,0,y+h);
   const c=i%4?'20,26,26':'94,80,62';
   dirt.addColorStop(0,'rgba('+c+',0)');dirt.addColorStop(.23,'rgba('+c+','+(.06+rand()*.32)+')');
   dirt.addColorStop(1,'rgba('+c+',0)');g.fillStyle=dirt;g.fillRect(x,y,w,h);
 }
 for(let i=0;i<52;i++){
   const x=rand()*512,y=125+rand()*67,r=4+rand()*12;
   const blot=g.createRadialGradient(x,y,.4,x,y,r);blot.addColorStop(0,'rgba(34,40,32,.31)');blot.addColorStop(1,'rgba(34,40,32,0)');
   g.fillStyle=blot;g.fillRect(x-r,y-r,2*r,2*r);
 }
 const t=new T.CanvasTexture(b);t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;
 const m=new T.MeshBasicMaterial({map:t,transparent:true,opacity:.87,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 const planes=[
   [19,-48.864,8.48,1],[37.1,-48.864,7.99,1],[46.1,-48.864,8.48,1],[55.2,-48.864,8.24,1],
   [20,-34.69,10.58,-1],[31.4,-34.735,10.70,-1],[43,-34.735,10.90,-1],
   [54.6,-34.735,11.31,-1],
 ];
 // Batch all wall patches into one mesh; padding stays clear of door interactions.
 const verts=[],uv=[],faces=[];
 for(const [x,z,w,side] of planes){
   const i=verts.length/3,dx=w*.5;
   verts.push(x-dx,.067,z,x+dx,.067,z,x+dx,4.52,z,x-dx,4.52,z);
   uv.push(0,0,1,0,1,1,0,1);
   faces.push(...(side>0?[i,i+1,i+2,i,i+2,i+3]:[i+2,i+1,i,i+3,i+2,i]));
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(faces);
 const mesh=new T.Mesh(geo,m);mesh.name='Quartier 04 / coulures et humidité';root.add(mesh);
 return mesh;
}
