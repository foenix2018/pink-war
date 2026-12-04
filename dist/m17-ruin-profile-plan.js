// Three industrial silhouettes on the actual surviving spine of the distant
// ruin. World-space bounds are kept off the roads and playable roofs.
const FORMS=Object.freeze([
 {skin:'steel',section:[[-1,.05],[-.77,.33],[-.40,1.00],[.12,.85],[.46,.49],[1,.05]]},
 {skin:'rust',section:[[-1,.05],[-.75,.97],[-.26,.44],[-.07,1.28],[.38,.67],[.72,.46],[1,.05]]},
 {skin:'dark',section:[[-1,.05],[-.68,.64],[-.36,.71],[-.18,.54],[.06,1.03],[.45,.91],[.69,.55],[1,.05]]}
]);
export function m17RuinRoofProfile({x,y,z,w,d,h,kind=0,front=1}){
 const form=FORMS[kind%3],top=y+h*.75,z0=z-d*.08,x0=x-w*.27,w0=w*.41,d0=d*.69;
 const section=form.section.map(([u,f])=>[x0+u*w0*.515,top+.19+f*Math.min(3.90,w0*.58)]);
 const z1=z0-d0*.514,z2=z0+d0*.514;
 return {kind,top,z0,x0,w0,d0,z1,z2,front,skin:form.skin,section};
}

export function createM17RuinRoofBatch(T,root,mats){
 const store=new Map(),owned=[],counts=[0,0,0];
 function quad(m,poly){
  if(!store.has(m))store.set(m,{p:[],uv:[],i:[]});
  const b=store.get(m),s=b.p.length/3,roof=m!=='concrete';
  for(const [x,y,z] of poly){b.p.push(x,y,z);b.uv.push(x/2.5,(roof?z:y)/2.5);}
  b.i.push(s,s+1,s+2,s,s+2,s+3);
 }
 function add({top,section,z1,z2,skin,kind}){
  const base=top+.13;
  for(let i=1;i<section.length;i++){
   const [u,h]=section[i-1],[x,y]=section[i];
   quad(skin,[[u,h,z1],[u,h,z2],[x,y,z2],[x,y,z1]]);
   quad('concrete',[[u,base,z2],[x,base,z2],[x,y,z2],[u,h,z2]]);
   quad('concrete',[[x,base,z1],[u,base,z1],[u,h,z1],[x,y,z1]]);
  }
  for(const [side,[x,y]] of [[-1,section[0]],[1,section.at(-1)]]){
   const f=side>0?z2:z1,g=side>0?z1:z2;
   quad('concrete',[[x,base,f],[x,base,g],[x,y,g],[x,y,f]]);
  }
  counts[kind%3]++;
 }
 function build(){
  let triangles=0;
  for(const [m,b] of store){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
   g.setIndex(b.i);g.computeVertexNormals();g.computeBoundingSphere();
   const o=new T.Mesh(g,mats[m]);o.name='N17 / skyline Vesper / '+m;o.userData.noWorldShadow=true;root.add(o);owned.push(o);
   triangles+=b.i.length/3;
  }
  return {count:counts.reduce((a,b)=>a+b,0),families:counts.slice(),triangles,batches:store.size};
 }
 return {add,build,dispose(){for(const o of owned){o.removeFromParent();o.geometry.dispose();}}};
}
