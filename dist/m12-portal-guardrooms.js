const outline=[[-.84,-1],[.71,-1],[1,-.60],[1,.54],[.71,1],[-.65,1],[-1,.61],[-1,-.62]];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const left=[[0,1.30,1.30,0,0],[.44,1.30,1.30,0,0],[3.85,1.18,1.18,-.087,-.03],[6.68,1.19,1.16,-.16,-.09],[7.34,1.81,1.74,-.23,-.04],
 [7.60,1.99,1.91,-.31,-.02],[9.56,2.38,2.14,-.38,.05],[9.96,2.55,2.24,-.39,.06],[10.78,1.91,1.63,-.31,.04]];
const right=[[0,1.30,1.30,0,0],[.42,1.30,1.30,0,0],[3.75,1.18,1.17,.08,-.03],[6.12,1.17,1.14,.11,-.04],[7.18,1.80,1.48,.21,.08],
 [7.61,1.90,1.65,.24,.11],[9.22,2.16,1.97,.30,.15],[9.64,2.29,2.10,.33,.15],[10.42,1.72,1.74,.19,.09]];
export function m12GuardroomPlans(towers){
 return towers.slice(0,2).map(([x,z,y,h],i)=>{
  const sections=(i===0?left:right).map(([H,W,D,u,v])=>outline.map(([a,b])=>[x+a*W+u,y+H,z+b*D+v]));
  return {x,z,y,h,sections};
 });
}
export function attachM12PortalGuardrooms(T,root,towers,mats){
 const plans=m12GuardroomPlans(towers),layers=new Map(),models=[];
 const tri=(k,...p)=>{if(!layers.has(k))layers.set(k,[]);layers.get(k).push(...p.flat());};
 const quad=(k,a,b,c,d)=>{tri(k,a,b,c);tri(k,a,c,d);};
 let panes=0;
 for(const {x,z,sections:S} of plans){
  for(let n=1;n<S.length;n++)for(let i=0;i<8;i++){
   const j=(i+1)%8,a=S[n-1][i],b=S[n-1][j],c=S[n][j],d=S[n][i];
   if(n!==6||i===0||i===1||i===7){quad(n===1||n===4?'steel':n>=5?'steel':'concrete',a,d,c,b);continue;}
   const q=(u,v)=>mix(mix(a,b,u),mix(d,c,u),v);
   const diag=Math.hypot(a[0]-b[0],a[2]-b[2]),cols=diag>2.05?3:1;
   const at=(u,v,offset=0)=>{const a=q(u,v);return mix(a,[x,a[1],z],offset);};
   for(let k=0;k<cols;k++){
    const L=k/cols,U=(k+1)/cols,l=L+.08/cols,r=U-.08/cols;
    const vl=at(l,.15),vr=at(r,.15),tr=at(r,.90),tl=at(l,.90);
    const a=at(l,.15,.095),b=at(r,.15,.095),c=at(r,.90,.095),d=at(l,.90,.095);
    quad('steel',at(L,0),at(L,.15),at(U,.15),at(U,0));
    quad('steel',at(L,.90),at(L,1),at(U,1),at(U,.90));
    quad('steel',at(L,.15),at(L,.90),tl,vl);quad('steel',vr,tr,at(U,.90),at(U,.15));
    quad('steel',vl,a,d,tl);quad('steel',vr,tr,c,b);quad('dark',vl,vr,b,a);
    quad('window',a,d,c,b);
    quad('light',at(l,.34,.20),at(l,.40,.20),at(r,.40,.20),at(r,.34,.20));
    panes++;
   }
  }
  const cap=S.at(-1),center=[x,cap[0][1]+.02,z];for(let i=0;i<8;i++)tri('steel',center,cap[(i+1)%8],cap[i]);
 }
 const window=new T.MeshPhysicalMaterial({color:0xbba18d,roughness:.27,metalness:.1,transparent:true,opacity:.35,depthWrite:false,forceSinglePass:true,side:T.DoubleSide});
 const light=new T.MeshStandardMaterial({color:0x9f7156,emissive:0xffa05d,emissiveIntensity:.63,roughness:.66});
 let triangles=0;
 for(const [k,a] of layers){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(a.flatMap((v,i)=>i%3===0?[(a[i]+a[i+2])*.39,a[i+1]*.43]:[]),2));
  g.computeVertexNormals();g.computeBoundingSphere();const o=new T.Mesh(g,k==='window'?window:k==='light'?light:mats[k]);
  o.name='N12 / guérites du portail AEGIS / '+k;o.receiveShadow=true;o.userData.noWorldShadow=true;root.add(o);models.push(o);triangles+=a.length/9;
 }
 return {guardrooms:plans.length,panes,triangles,batches:models.length,roofCaps:plans.map(p=>[p.x,p.sections.at(-1)[0][1],p.z])};
}
