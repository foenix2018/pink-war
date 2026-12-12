// Visual finish only: do not modify navigation, encounter placements or collisions.
const unit=n=>{const a=Math.sin(93.7+n*69.386)*47171.497;return a-Math.floor(a);};
export function approachFringeSites(pathGrade,{low=false}={}){
 const sites=[];
 for(let i=0;i<(low?170:270);i++){
  const x=-19+38*unit(i*13+1),z=23-93*unit(i*13+2),d=pathGrade(x,z);
  if(d<3.07||d>11.8)continue;
  const patch=.5+.5*Math.sin(x*.84+Math.cos(z*.27)*2.1);
  if(unit(i*13+4)>.32+.60*patch)continue;
  sites.push({x,z,r:.19+.32*unit(i*13+5),height:.105+.27*unit(i*13+7),seed:i,shade:.63+unit(i*13+8)*.37});
 }
 return sites;
}
export function attachApproachFringe(T,root,{height,pathGrade,low=false}={}){
 const positions=[],colors=[];
 const shades=[new T.Color(0x5b5f3d),new T.Color(0x9a8b61),new T.Color(0x373f28)];
 const sites=approachFringeSites(pathGrade,{low});
 for(const s of sites){
  const y=height(s.x,s.z)+.037;
  for(let j=0;j<(low?4:6);j++){
   const k=s.seed*23+j*7,t=unit(k)*Math.PI*2;
   const d=s.r*(.28+unit(k+1)*.92),x=s.x+Math.cos(t)*d,z=s.z+Math.sin(t)*d;
   const w=.026+.039*unit(k+2),h=s.height*(.43+.75*unit(k+3));
   const c=shades[(s.seed+j)%3],f=s.shade;
   positions.push(x-Math.sin(t)*w,y,z+Math.cos(t)*w,x+Math.sin(t)*w,y,z-Math.cos(t)*w,
                  x+.13*Math.cos(t),y+h,z+.13*Math.sin(t));
   colors.push(c.r*f*.57,c.g*f*.57,c.b*f*.57,c.r*f*.76,c.g*f*.76,c.b*f*.76,c.r*f,c.g*f,c.b*f);
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
 const mat=new T.MeshStandardMaterial({roughness:.96,vertexColors:true,side:T.DoubleSide});
 const mesh=new T.Mesh(geo,mat);mesh.name='Citadelle / végétation basse des bas-côtés';root.add(mesh);
 return {mesh,stats:{patches:sites.length,triangles:positions.length/9,batches:1}};
}
export function finishCitadelSilhouette(T,fort,flags){
 const palette=new Map();
 for(const group of [fort,flags])group.traverse(o=>{
  if(!o.isMesh||Array.isArray(o.material))return;
  const source=o.material;
  let m=palette.get(source);
  if(!m){
   m=source.clone();m.fog=false;
   if(m.isMeshStandardMaterial){
    m.color.lerp(new T.Color(0x69717d),.19).multiplyScalar(.69);
    m.roughness=Math.min(1,m.roughness+.09);
    m.emissive.setHex(0x303341);m.emissiveIntensity=.08;
   }else if(m.isMeshBasicMaterial){
    m.color.multiplyScalar(.77);
   }
   palette.set(source,m);
  }
  o.material=m;
 });
 return {materials:palette.size,syncMaps(){for(const [a,b] of palette)if(b.isMeshStandardMaterial){
   b.map=a.map;b.normalMap=a.normalMap;b.roughnessMap=a.roughnessMap;b.metalnessMap=a.metalnessMap;
   if(a.normalScale&&b.normalScale)b.normalScale.copy(a.normalScale).multiplyScalar(.70);
   b.needsUpdate=true;
 }}};
}


// Carve alternating lips and recesses inside the original outcrop envelope.
export function approachRockRings(x,y,z,w,h,d,seed){
 const profile=[[0,.94],[.20,1],[.31,.84],[.43,.88],[.55,.72],[.64,.76],[.81,.59],[1,.34]];
 return profile.map(([rise,spread],j)=>Array.from({length:10},(_,i)=>{
  const t=(i+seed*.083)*Math.PI/5,k=unit(seed*91+i*11);
  const a=(.77+.22*k)*spread*(.91+.09*unit(seed*97+i*23+j*5));
  const yLocal=j===0?0:Math.min(1,rise*(.86+.14*k)+.042*Math.cos(t*2+.9));
  return [x+w*(.5*Math.cos(t)*a-.075*rise),y-.72+(h+.72)*yLocal,z+d*(.5*Math.sin(t)*a+.043*rise)];
 }));
}

// Keep the scan's pores and joints, but lose the heavy stains and its warm cast.
export function finishViaductConcrete(T,material){
 const source=material.map;
 if(!source?.image||typeof document==='undefined')return;
 const canvas=document.createElement('canvas');
 canvas.width=source.image.width;canvas.height=source.image.height;
 const g=canvas.getContext('2d',{willReadFrequently:true});
 if(!g||!canvas.width||!canvas.height)return;
 g.drawImage(source.image,0,0);
 const image=g.getImageData(0,0,canvas.width,canvas.height),p=image.data;
 for(let i=0;i<p.length;i+=4){
  const l=.2126*p[i]+.7152*p[i+1]+.0722*p[i+2];
  const gray=146+(l-133)*.44;
  p[i]=gray+1;p[i+1]=gray;p[i+2]=gray-2;
 }
 g.putImageData(image,0,0);
 const map=new T.CanvasTexture(canvas);
 map.colorSpace=source.colorSpace;map.wrapS=source.wrapS;map.wrapT=source.wrapT;
 map.anisotropy=source.anisotropy;material.map=map;material.needsUpdate=true;
}
