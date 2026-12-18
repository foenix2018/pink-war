export const ARCHIVE_THRESHOLD_271=Object.freeze({x1:-20,x2:-15,z1:8.5,z2:15.5});
export function m13ThresholdGeometry271(T,y) {
 const {x1,x2,z1,z2}=ARCHIVE_THRESHOLD_271;
 const h=y+.0075;
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute([x1,h,z1,x1,h,z2,x2,h,z2,x2,h,z1],3));
 geo.setAttribute('uv',new T.Float32BufferAttribute([0,1,0,0,1,0,1,1],2));
 geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();
 return geo;
}
export function attachM13Threshold271(T,root,y,M,compact){
 const g=m13ThresholdGeometry271(T,y),m=new T.MeshStandardMaterial({color:0xb5bfc7,metalness:.18,roughness:.80,normalMap:M.concrete.normalMap,normalScale:new T.Vector2(.29,.29)});
 if(m.normalMap){m.normalMap=m.normalMap.clone();m.normalMap.repeat.set(3.0,4.2);m.normalMap.needsUpdate=true;}
 m.map=M.wornFloor.map;
 let disposed=false,painted=false,photo=null;
 const o=new T.Mesh(g,m);o.name='N13 / seuil antidérapant Archives PINK';o.receiveShadow=true;o.userData.noWorldShadow=true;root.add(o);
 const ready=new T.TextureLoader().loadAsync(new URL('./assets/m13/refit271/seuil'+(compact?'-compact':'')+'.webp',import.meta.url).href).then(t=>{
  if(disposed){t.dispose();return false;}
  photo=t;t.colorSpace=T.SRGBColorSpace;t.anisotropy=compact?2:4;m.map=t;m.color.setHex(0xc5c9cc);
  m.emissiveMap=t;m.emissive.setHex(0xb4bdc7);m.emissiveIntensity=.08;
  m.needsUpdate=true;painted=true;return true;
 }).catch(()=>false);
 return {ready,stats:()=>({painted,triangles:2,drawCalls:1}),dispose(){disposed=true;o.removeFromParent();g.dispose();photo?.dispose();m.normalMap?.dispose();m.dispose();}};
}
