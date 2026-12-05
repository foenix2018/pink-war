import {ANNEXES} from './m13-layout.js';

// Existing service cabinets and their four legs stay in place. The roofs are
// deliberately above the route and do not claim new interior or collision.
const COVER=Object.freeze({
 security:{skin:'steel',fascia:'dark',section:[[-2.8,4.38],[-2.43,4.55],[-1.28,5.04],[.20,5.13],[1.53,4.77],[2.43,4.55],[2.8,4.38]]},
 research:{skin:'ceramic',fascia:'steel',section:[[-2.8,4.38],[-2.43,4.54],[-1.64,4.98],[-.65,5.43],[.37,5.53],[1.45,5.22],[2.43,4.54],[2.8,4.38]]},
 'stase-west':{skin:'concrete',fascia:'steel',section:[[-2.8,4.38],[-2.43,4.51],[-1.55,5.27],[.86,5.27],[2.43,4.51],[2.8,4.38]]},
 'reactor-north':{skin:'dark',fascia:'steel',section:[[-2.8,4.38],[-2.43,4.55],[-1.35,5.22],[-.41,5.41],[.62,4.86],[1.17,5.12],[2.43,4.55],[2.8,4.38]]}
});
export function m13AnnexShelterPlan(){
 return ANNEXES.flatMap(site=>{
  const c=COVER[site.id];
  return [-1,1].map(side=>({
   id:site.id,x:site.x+side*9,y:site.height,z:site.z-5,side,
   profile:c.section.map(([x,y])=>[x*side,y]).sort((a,b)=>a[0]-b[0]),
   halfDepth:2.25,thickness:.18,skin:c.skin,fascia:c.fascia,
  }));
 });
}

export function renderM13AnnexShelters(T,root,mats,beam){
 const plans=m13AnnexShelterPlan(),bins=new Map(),add=(m,points,uv)=>{
  if(!bins.has(m))bins.set(m,{p:[],uv:[],i:[]});
  const b=bins.get(m),start=b.p.length/3;
  b.p.push(...points.flat());b.uv.push(...uv.flat());
  b.i.push(start,start+1,start+2,start,start+2,start+3);
 };
 for(const {x,y,z,halfDepth:d,thickness:t,profile,skin,fascia} of plans){
  const at=(u,h,v)=>[x+u,y+h,z+v],m=2.1;
  for(let i=1;i<profile.length;i++){
   const [u,h]=profile[i-1],[v,j]=profile[i],U=u/m,V=v/m,D=d/m;
   add(skin,[at(u,h,-d),at(u,h,d),at(v,j,d),at(v,j,-d)],[[U,-D],[U,D],[V,D],[V,-D]]);
   add(fascia,[at(v,j-t,-d),at(v,j-t,d),at(u,h-t,d),at(u,h-t,-d)],[[V,-D],[V,D],[U,D],[U,-D]]);
   for(const side of [-1,1]){
    const f=d*side,p=[at(u,h-t,f),at(v,j-t,f),at(v,j,f),at(u,h,f)],uv=[[U,(h-t)/m],[V,(j-t)/m],[V,j/m],[U,h/m]];
    add(fascia,side>0?p:p.reverse(),side>0?uv:uv.reverse());
   }
  }
  for(const [side,[u,h]] of [[-1,profile[0]],[1,profile.at(-1)]]){
   const f=d*side;
   add(fascia,[at(u,h-t,f),at(u,h-t,-f),at(u,h,-f),at(u,h,f)],[[f/m,0],[-f/m,0],[-f/m,t/m],[f/m,t/m]]);
  }
  // Existing work lights are suspended from the actual underside.
  for(const u of [-1.76,1.76]){
   const i=profile.findIndex(p=>p[0]>=u),[a,b]=profile.slice(i-1,i+1);
   const v=a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0]);
   beam(at(u,4.24,1.7),at(u,v-t+.015,1.7),.052,'steel');
  }
 }
 let triangles=0;const owned=[];
 for(const [m,b] of bins){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
  g.setIndex(b.i);g.computeVertexNormals();g.computeBoundingSphere();
  const o=new T.Mesh(g,mats[m]);o.name='N13 / toitures des annexes / '+m;o.receiveShadow=true;o.userData.noWorldShadow=true;root.add(o);owned.push(o);triangles+=b.i.length/3;
 }
 return {stats:{shelters:plans.length,batches:bins.size,triangles},dispose(){for(const o of owned){o.removeFromParent();o.geometry.dispose();}}};
}
