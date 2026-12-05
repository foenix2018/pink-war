const forms={
 research:{shape:[[-1,.04],[-.81,.38],[-.57,.70],[-.22,.95],[.18,1.01],[.54,.84],[.80,.54],[1,.04]],colors:[0x4e6057,0x8d9c86]},
 control:{shape:[[-1,.04],[-.73,.41],[-.48,1.02],[-.29,1.08],[.48,1.08],[.78,.36],[1,.04]],colors:[0x263444,0x5b7f88]},
 extraction:{shape:[[-1,.04],[-.54,1.16],[-.35,.46],[.35,.98],[.61,.71],[1,.04]],colors:[0x515954,0x92968a]}
};
export function m09ServiceRoofline(plan){
 return plan.shelters.flatMap(o=>{
  const f=forms[o.room],ceiling=plan.walls.find(w=>w.id===o.id+'-ceiling'&&w.kind==='ceiling');
  if(!f||!ceiling)return [];
  const y=ceiling.y+ceiling.h-.015;
  const x1=ceiling.x-ceiling.w*.48,x2=ceiling.x+ceiling.w*.48,z1=ceiling.z-ceiling.d*.475,z2=ceiling.z+ceiling.d*.475;
  return [{id:o.id,room:o.room,y,x1,x2,z1,z2,cx:ceiling.x,top:f.shape.map(([u,h])=>[ceiling.x+u*ceiling.w*.48,y+h]),colors:f.colors}];
 });
}

export function attachM09ServiceRoofline(T,root,plan){
 const roofs=m09ServiceRoofline(plan),owned=[],surfaces=[];let triangles=0;
 const add=(g,m,name)=>{const o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;o.userData.noWorldShadow=true;root.add(o);owned.push(o);triangles+=g.attributes.position.count/3;};
 for(const r of roofs){
  const {y,x1,x2,z1,z2,top,colors}=r;
  const [end,skin]=colors.map((color,i)=>new T.MeshStandardMaterial({color,roughness:i ? .62 : .90,metalness:i ? .55 : .09}));
  surfaces.push(end,skin);
  const polygon=[[x1,y],[x2,y],...top.toReversed()];
  const section=new T.Shape(polygon.map(p=>new T.Vector2(...p)));
  const g=new T.ExtrudeGeometry(section,{depth:z2-z1,steps:1,bevelEnabled:false});
  g.translate(0,0,z1);
  add(g,[end,skin],'N09 / toiture de service / '+r.room);
 }
 return {stats:{roofs:roofs.length,triangles},dispose(){for(const o of owned){o.removeFromParent();o.geometry.dispose();}for(const m of surfaces)m.dispose();}};
}
