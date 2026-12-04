// Convert the approved prototype's vertex layout to the campaign renderer,
// keeping the artist's independent bracket, swivel and optical head groups.
export function buildCampaignRecMesh(T,scene,site,src,{name,skin=0x667182,accent=0xff479c,selected=1,spinPivot=[0,0,0],headPivot=[0,1.64,.04],independentHead=false}={}){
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
  const pivot=piece===2?headPivot:piece===1?spinPivot:[0,0,0];
  g.p.push(src[i]-pivot[0],src[i+1]-pivot[1],src[i+2]-pivot[2]);g.n.push(src[i+3],src[i+4],src[i+5]);
  if(kind===1)RGB.copy(body).multiplyScalar(.60+.40*Math.hypot(src[i+6],src[i+7],src[i+8])/Math.sqrt(3));
  else if(kind===2)RGB.copy(pink);else RGB.setRGB(src[i+6],src[i+7],src[i+8],T.SRGBColorSpace);
  g.c.push(RGB.r,RGB.g,RGB.b);
 }
 const root=new T.Group();root.name=name;root.position.set(site.x,site.y,site.z);root.scale.setScalar(site.scale);
 const rotate=new T.Group(),head=new T.Group();root.add(rotate);(independentHead?root:rotate).add(head);rotate.position.set(...spinPivot);head.position.set(...headPivot);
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
