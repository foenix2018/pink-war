const TAU=Math.PI*2;
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const specs=[
 {id:'laboratoires',side:-1,center:[-19.85,-68.60],ang:.27,profile:[[16.16,4.52,4.79],[17.71,5.63,5.08],[18.14,5.86,5.21],[21.69,5.53,4.90],[22.29,5.87,5.22],[23.52,4.21,3.98]]},
 {id:'archives',side:1,center:[18.9,-70.60],ang:.10,profile:[[16.16,4.7,4.76],[17.45,5.62,5.62],[18.21,5.87,5.87],[21.03,5.69,5.69],[21.58,5.87,5.87],[24.46,5.54,5.54],[25.02,5.84,5.84],[28.17,5.40,5.40],[28.72,5.68,5.68],[29.80,4.28,4.28]]}
];
export function m10RoofVaultPlan(rooms){
 return specs.flatMap(s=>rooms.some(r=>r.id===s.id)?[{...s,room:rooms.find(r=>r.id===s.id)}]:[]);
}
export function attachM10RoofVaults(T,root,rooms,{low=false}={}){
 const plans=m10RoofVaultPlan(rooms),b=new Map(),parts=[],n=low?14:20;
 const tri=(k,...p)=>{if(!b.has(k))b.set(k,[]);b.get(k).push(...p.flat());};
 const quad=(k,a,b,c,d)=>{tri(k,a,b,c);tri(k,a,c,d);};
 let panes=0;
 for(const p of plans){
  const [x,z]=p.center;
  const ring=(j,i)=>{
   const [y,rx,rz]=p.profile[j],a=i*TAU/n+p.ang;
   return [x+rx*Math.sin(a),y,z+rz*Math.cos(a)];
  };
  for(let j=1;j<p.profile.length;j++)for(let i=0;i<n;i++){
   const a=ring(j-1,i),b=ring(j-1,i+1),c=ring(j,i+1),d=ring(j,i),win=p.side===1?[3,5,7].includes(j):j===3;
   if(!win){quad(j===1?'matte':j===p.profile.length-1?'skin':'metal',a,b,c,d);continue;}
   const at=(u,v)=>mix(mix(a,b,u),mix(d,c,u),v);
   const p0=at(.08,.14),p1=at(.92,.14),p2=at(.92,.89),p3=at(.08,.89);
   const inside=q=>mix(q,[x,q[1],z],.052);
   const a0=inside(p0),a1=inside(p1),a2=inside(p2),a3=inside(p3);
   quad('metal',a,b,at(1,.14),at(0,.14));quad('metal',at(0,.89),at(1,.89),c,d);
   quad('skin',at(0,.14),p0,p3,at(0,.89));quad('skin',p1,at(1,.14),at(1,.89),p2);
   quad('matte',p0,a0,a3,p3);quad('matte',a1,p1,p2,a2);
   quad('glass',a0,a1,a2,a3);
   if(p.side>0){
    for(let k=0;k<4;k++){
     const y=.21+k*.16;const at2=(u,v)=>mix(at(u,v),[x,at(u,v)[1],z],.087);
     quad(k===2&&i%3===0?'hot':'archive',at2(.20,y),at2(.81,y),at2(.81,y+.062),at2(.20,y+.062));
    }
   }else if(i%2===0){
    const L=mix(a0,a1,.27),R=mix(a0,a1,.74),D=mix(a3,a2,.74),C=mix(a3,a2,.27);
    quad('cool',mix(L,C,.24),mix(R,D,.24),mix(R,D,.31),mix(L,C,.31));
   }
   panes++;
  }
  const cap=p.profile.length-1,y=p.profile.at(-1)[0];
  for(let i=0;i<n;i++)tri('skin',[x,y,z],ring(cap,i),ring(cap,i+1));
 }
 const m=(color,emissive=0,emissiveIntensity=0)=>new T.MeshStandardMaterial({color,roughness:.65,metalness:.27,emissive,emissiveIntensity});
 const M={matte:m(0x2a3749),metal:m(0x798899,0x263344,.16),skin:m(0xa6aaad,0x2f3542,.15),
   archive:m(0x865863,0xc6737e,.64),hot:m(0xba638d,0xdb548d,.83),cool:m(0x639aa1,0x67bac1,.68),
   glass:new T.MeshPhysicalMaterial({color:0x9eaacc,roughness:.20,metalness:.07,transparent:true,opacity:.22,depthWrite:false,forceSinglePass:true,side:T.DoubleSide})};
 let triangles=0;
 for(const [k,p] of b){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(p.flatMap((v,i)=>i%3===0?[(p[i]+p[i+2])*.34,p[i+1]*.43]:[]),2));
  g.computeVertexNormals();g.computeBoundingSphere();const o=new T.Mesh(g,M[k]);
  o.name='N10 / volumes supérieurs de la Couronne / '+k;o.receiveShadow=true;o.userData.noWorldShadow=true;root.add(o);parts.push(o);triangles+=p.length/9;
 }
 return {stats:{vaults:plans.length,panes,triangles,batches:parts.length},dispose(){for(const o of parts){o.removeFromParent();o.geometry.dispose();}for(const m of Object.values(M))m.dispose();}};
}
