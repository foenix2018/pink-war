import {merge} from './geo.js';
import {PATH,PATH_EAST,terrainHeight,riverInfo,riverX,CENTRE,COURT,POOL,CLIFF_Z} from './foret.js?v=m07-souvenirs-v1';
const rngFrom=n=>()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
const inRect=(p,b,m)=>p.x>b.x1-m&&p.x<b.x2+m&&p.z>b.z1-m&&p.z<b.z2+m;
export function pathClearance(x,z){
 let d=Infinity;
 for(const line of [PATH,PATH_EAST])for(let i=1;i<line.length;i++){
  const [a,b]=line[i-1],[c,e]=line[i],dx=c-a,dz=e-b;
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
  d=Math.min(d,Math.hypot(x-a-dx*t,z-b-dz*t));
 }
 return d;
}
export function m07ForestEdgePlan({low=false}={}){
 const positions=[],rnd=rngFrom(7105),step=low?5.7:4.3;
 for(let z=CLIFF_Z+13;z<=59;z+=step)for(const side of [-1,1]){
  const rz=z+(rnd()-.5)*3,x=riverX(rz)+side*(7.5+rnd()*4.6),p={x,z:rz};
  const r=riverInfo(x,rz),q=pathClearance(x,rz);
  if(r.d<6.45||r.d>12.85||q<4.2||inRect(p,CENTRE,3)||inRect(p,COURT,3)||Math.hypot(x-POOL.x,rz-POOL.z)<POOL.r+1.6)continue;
  const y=terrainHeight(x,rz);
  if(Math.abs(y-terrainHeight(x+1.4,rz))>.85)continue;
  positions.push({x,y,z:rz,r:.53+rnd()*.66,a:rnd()*Math.PI,kind:positions.length%3===0?'wood':'stone'});
 }
 for(let i=1;i<9;i++){
  const x=PATH[i][0]+(i%2===0?1:-1)*8.2,z=PATH[i][1]+2.5;
  if(pathClearance(x,z)<4.2||riverInfo(x,z).d<7)continue;
  positions.push({x,y:terrainHeight(x,z),z,r:.74+rnd()*.29,a:rnd()*Math.PI,kind:i%2?'wood':'stone'});
 }
 return positions;
}
export function createM07ForestDepth(T,scene,root,world,{low=false}={}){
 const stone=new T.MeshStandardMaterial({color:0x656765,roughness:.96});
 const bark=new T.MeshStandardMaterial({color:0x685040,roughness:.99});
 const fern=new T.MeshStandardMaterial({color:0x64863e,roughness:.95,side:T.DoubleSide});
 const moss=new T.MeshStandardMaterial({color:0x464f36,roughness:.91});
 const rnd=rngFrom(1701),plan=m07ForestEdgePlan({low}),bins=new Map(),add=(g,m)=>{if(!bins.has(m))bins.set(m,[]);bins.get(m).push(g);};
 const loader=new T.TextureLoader();
 for(const [m,url] of [[stone,'./assets/cc0/gravel_embedded_concrete_diff_512.jpg'],[moss,'./assets/cc0-m05-env/ligne9-concrete-moss.webp']]){
  loader.load(url,t=>{t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;m.map=t;m.needsUpdate=true;});
 }
 let sky=null;
 loader.load('./assets/cc0-m07-env/sources-autumn-clearing.webp',t=>{
  t.name='Forêt des Sources / éclaircie photographique CC0';t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.SRGBColorSpace;sky=t;
 });
 const unitUp=new T.Vector3(0,1,0);
 const limb=(m,a,b,r1,r2)=>{
  const A=new T.Vector3(...a),B=new T.Vector3(...b),V=B.clone().sub(A),C=A.clone().addScaledVector(V,.5);
  const g=new T.CylinderGeometry(r1,r2,V.length(),low?6:9).applyQuaternion(new T.Quaternion().setFromUnitVectors(unitUp,V.normalize())).translate(C.x,C.y,C.z);
  add(g,m);
 };
 for(const p of plan){
  const rr=p.r,dx=Math.cos(p.a),dz=Math.sin(p.a);
  if(p.kind==='wood'){
   const a=[p.x-dx*rr*.91,p.y+.13,p.z-dz*rr*.91],b=[p.x+dx*rr*.94,p.y+.27,p.z+dz*rr*.94];
   limb(bark,a,b,.155,.238);
   limb(bark,[p.x,p.y+.19,p.z],[p.x+dx*.42-dz*.33,p.y+.48,p.z+dz*.42+dx*.33],.042,.082);
   limb(moss,[p.x-dx*.29,p.y+.31,p.z-dz*.29],[p.x+dx*.37,p.y+.36,p.z+dz*.37],.12,.15);
  }else for(let i=0;i<4;i++){
   const x=p.x+(rnd()-.5)*1.5*rr,z=p.z+(rnd()-.5)*1.5*rr,s=.12+rnd()*.27;
   const g=new T.IcosahedronGeometry(s,0).scale(1.35,.61,.8+rnd()*.45).rotateY(rnd()*Math.PI).translate(x,terrainHeight(x,z)+s*.08,z);add(g,i%3===0?moss:stone);
  }
  for(let i=0;i<(low?2:3);i++){
   const x=p.x+(rnd()-.5)*1.8,z=p.z+(rnd()-.5)*1.8,y=terrainHeight(x,z)+.02;
   for(let j=0;j<5;j++){
    const a=p.a+j*1.17,l=.22+rnd()*.26,u=Math.cos(a)*l,v=Math.sin(a)*l;
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute([x,y,z,x+u*.44-v*.19,y+l*.43,z+v*.44+u*.19,x+u,y+l*.19,z+v,x,y,z,x+u,y+l*.19,z+v,x+u*.44+v*.19,y+l*.43,z+v*.44-u*.19],3));
    g.setAttribute('uv',new T.Float32BufferAttribute([0,0,.4,.7,1,.4,0,0,1,.4,.4,.7],2));g.computeVertexNormals();add(g,fern);
   }
  }
 }
 // Small, intermittent runoff spalls only between the existing window bays, behind the exit passage.
 let facadePatches=0;
 for(const [x1,x2,z,y0,levels] of [[34,66,-19.94,CENTRE.y,2],[68,82,-23.94,CENTRE.y,1],[68,82,-7.94,CENTRE.y,1]]){
  for(let x=x1+3.26;x<x2-.84;x+=3.2){
   if(Math.abs(x-50)<2.05||Math.abs(x-75)<2.05)continue;
   for(let j=0;j<levels;j++){
    const k=.48+rnd()*.55,y=y0+.84+j*3.4+rnd()*.28;
    const g=new T.BoxGeometry(.21+rnd()*.18,k,.041).translate(x,y,z);add(g,moss);facadePatches++;
   }
  }
 }
 let triangles=0,pieces=0;
 for(const [m,parts] of bins){
  const geo=merge(parts),o=new T.Mesh(geo,m);o.name='Sources / bords et ruissellement';o.userData.noWorldShadow=true;root.add(o);
  triangles+=geo.attributes.position.count/3;pieces+=parts.length;parts.forEach(p=>p.dispose());
 }
 return {
  update(inCave){
   if(inCave||!sky)return;
   world.skyDome.visible=false;
   if(scene.background!==sky){scene.background=sky;scene.backgroundRotation.y=.59;scene.backgroundIntensity=.78;scene.backgroundBlurriness=.023;}
  },
  stats:()=>({patches:plan.length,facadePatches,batches:bins.size,pieces,triangles,photoSky:!!sky}),
 };
}
