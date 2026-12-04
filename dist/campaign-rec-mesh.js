// Convert the approved prototype's vertex layout to the campaign renderer,
// keeping the artist's independent bracket, swivel and optical head groups.
export function buildCampaignRecMesh(T,scene,site,src,{name,skin=0x667182,accent=0xff479c,selected=1}={}){
 // Less than eight draw buckets, with static and two animated groups
 // separated. The artist's default AEGIS / Double configuration is kept.
 const bucket=new Map();
 const RGB=new T.Color(),body=new T.Color(skin),pink=new T.Color(accent);
 for(let i=0;i<src.length;i+=13){
  const piece=src[i+11],variant=src[i+12],kind=src[i+9],glow=src[i+10]>0;
  if((variant!==0&&variant!==selected)||piece>2)continue;
  const k=piece+':'+Number(glow);
  if(!bucket.has(k))bucket.set(k,{piece,glow,p:[],n:[],c:[]});
  const g=bucket.get(k);
  g.p.push(src[i],src[i+1]-(piece===2?1.64:0),src[i+2]-(piece===2?.04:0));g.n.push(src[i+3],src[i+4],src[i+5]);
  if(kind===1)RGB.copy(body).multiplyScalar(.60+.40*Math.hypot(src[i+6],src[i+7],src[i+8])/Math.sqrt(3));
  else if(kind===2)RGB.copy(pink);else RGB.setRGB(src[i+6],src[i+7],src[i+8],T.SRGBColorSpace);
  g.c.push(RGB.r,RGB.g,RGB.b);
 }
 const root=new T.Group();root.name=name;root.position.set(site.x,site.y,site.z);root.scale.setScalar(site.scale);
 const rotate=new T.Group(),head=new T.Group();root.add(rotate);rotate.add(head);head.position.set(0,1.64,.04);
 const bundles=[];
 for(const a of bucket.values()){
  const g=new T.BufferGeometry();
  for(const [key,array] of [['position',a.p],['normal',a.n],['color',a.c]])g.setAttribute(key,new T.Float32BufferAttribute(array,3));
  g.computeBoundingSphere();
  const mat=a.glow?new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}):new T.MeshStandardMaterial({vertexColors:true,metalness:.59,roughness:.48});
  const mesh=new T.Mesh(g,mat);mesh.userData.glow=a.glow;mesh.userData.recPiece=a.piece;
  [root,rotate,head][a.piece].add(mesh);bundles.push(mesh);
 }
 scene.add(root);
 return{root,rotate,head,bundles,dispose(){root.removeFromParent();for(const m of bundles){m.geometry.dispose();m.material.dispose();}}};
}
