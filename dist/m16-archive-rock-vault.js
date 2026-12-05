const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
export function m16VaultPoint(r,u,v,depth=0){
 const k=1-Math.pow(Math.abs(u),2.27), z=r.z+r.d*v*.5,x=r.x+u*r.w*.5;
 const relief=(Math.sin(u*19+v*13)*.11+Math.sin(u*37-v*13)*.061+Math.sin(u*11+v*6)*.12)*(.67+.33*k);
 return[x,r.height+4.37+k*1.25+relief-depth,z];
}
export function archiveVaultFixtures(r,fixtures){
 return fixtures.map(p=>{
  const u=clamp((p.x-r.x)/(r.w*.5),-1,1),v=clamp((p.z-r.z)/(r.d*.5),-1,1);
  const ceiling=m16VaultPoint(r,u,v)[1];
  return {...p,y:p.y-(r.height+r.h-ceiling)-.18};
 });
}
export function attachArchiveRockVault(T,r,root,mats,{compact=false}={}){
 const b=new Map(),parts=[],owned=[];
 const tri=(k,...p)=>{if(!b.has(k))b.set(k,[]);b.get(k).push(...p.flat());};
 const quad=(k,a,b,c,d)=>{tri(k,a,b,c);tri(k,a,c,d);};
 const N=compact?18:26,K=compact?14:21,P=(u,v,d=0)=>m16VaultPoint(r,u,v,d);
 for(let i=0;i<N;i++)for(let j=0;j<K;j++){
  const u=i*2/N-1,v=j*2/K-1,x=(i+1)*2/N-1,z=(j+1)*2/K-1;
  const a=P(u,v),b=P(x,v),c=P(x,z),d=P(u,z);
  if((i+j)%2===0){tri('rock',a,b,d);tri('rock',b,c,d);}
  else quad('rock',a,b,c,d);
 }
 // Closed end of the rocky skin, above the active doorway volumes.
 for(const v of [-1,1])for(let i=0;i<N;i++){
  const u=i*2/N-1,x=(i+1)*2/N-1,A=P(u,v),B=P(x,v);
  const C=[B[0],r.height+r.h,B[2]],D=[A[0],r.height+r.h,A[2]];
  if(v<0)quad('ring',A,B,C,D);else quad('ring',B,A,D,C);
 }
 // Steel arch ribs and their return lips under the irregular stone.
 for(const v of [-.78,-.31,.27,.76]){
  for(let i=0;i<N;i++){
   const u=i*2/N-1,x=(i+1)*2/N-1;
   quad('ring',P(u,v-.012,.16),P(x,v-.012,.16),P(x,v+.012,.16),P(u,v+.012,.16));
   quad('metal',P(u,v-.012,.16),P(u,v-.012,.015),P(x,v-.012,.015),P(x,v-.012,.16));
   quad('metal',P(x,v+.012,.16),P(x,v+.012,.015),P(u,v+.012,.015),P(u,v+.012,.16));
   if(i===2||i===N-3)quad('pink',P(u,v-.009,.168),P(x,v-.009,.168),P(x,v+.009,.168),P(u,v+.009,.168));
  }
 }
 const rock=mats.rock.clone();rock.color.setHex(0x9b827a);rock.roughness=.91;rock.metalness=.045;
 rock.emissive.setHex(0x492c28);rock.emissiveIntensity=.32;rock.side=T.DoubleSide;
 const ring=mats.steel.clone();ring.color.setHex(0x74808a);ring.emissive.setHex(0x323445);ring.emissiveIntensity=.32;ring.side=T.DoubleSide;
 const metal=mats.dark.clone();metal.side=T.DoubleSide;owned.push(rock,ring,metal);
 const M={rock,ring,metal,pink:mats.pink};let triangles=0;
 for(const [key,p] of b){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(p.flatMap((v,i)=>i%3===0?[p[i]*.32,(p[i+2]+p[i+1]*.35)*.35]:[]),2));
  g.computeVertexNormals();g.computeBoundingSphere();const o=new T.Mesh(g,M[key]);o.name='N16 / plafond taillé des Archives / '+key;
  o.userData.noWorldShadow=true;o.receiveShadow=true;root.add(o);parts.push(o);triangles+=p.length/9;
 }
 return {stats:{arches:4,triangles,batches:parts.length},dispose(){for(const o of parts){o.removeFromParent();o.geometry.dispose();}for(const m of owned)m.dispose();}};
}
