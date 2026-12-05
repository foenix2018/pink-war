// The three service yards already contain solid, furnished, visitable rooms.
// Derive each new external roof from its actual ceiling collider; never from
// terrain height or the centre of its terrace.
const YARDS=Object.freeze({
 'archive-service':{skin:'rust',wall:'concrete',profile:[[-1,.055],[-.81,.27],[-.53,.73],[-.12,.99],[.28,.94],[.64,.70],[.9,.24],[1,.055]]},
 'medical-service':{skin:'ceramic',wall:'steel',profile:[[-1,.055],[-.74,.39],[-.46,.83],[-.17,1.08],[.10,1.16],[.49,1.01],[.81,.49],[1,.055]]},
 'evac-service':{skin:'steel',wall:'dark',profile:[[-1,.055],[-.72,.44],[-.30,.68],[.14,.62],[.47,.82],[.80,.34],[1,.055]]}
});

export function m16ServiceRoofPlan(spaces){
 return spaces.shelters.filter(p=>YARDS[p.room]).map(site=>{
  const style=YARDS[site.room],slab=spaces.walls.find(w=>w.id===site.id+'-ceiling');
  if(!slab)throw Error('Toiture sans dalle existante : '+site.id);
  const xFace=Math.abs(site.door.x-site.x)>.01,base=slab.y+slab.h-.014;
  const span=(xFace?slab.d:slab.w)*.47,depth=(xFace?slab.w:slab.d)*.475;
  const world=(u,h,v)=>xFace?[site.x+v,h,site.z-u]:[site.x+u,h,site.z+v];
  return {site,slab,base,span,depth,world,skin:style.skin,wall:style.wall,
   section:style.profile.map(([u,h])=>[u*span,base+h])};
 });
}

export function renderM16ServiceRoofs(T,root,mats,spaces){
 const model=[];
 for(const p of m16ServiceRoofPlan(spaces)){
  const {site,span,depth,base,section}=p;
  const shape=new T.Shape([[-span,base],[span,base],...section.slice().reverse()].map(v=>new T.Vector2(...v)));
  const g=new T.ExtrudeGeometry(shape,{depth:2*depth,steps:1,bevelEnabled:false});
  g.translate(0,0,-depth);
  if(Math.abs(site.door.x-site.x)>.01)g.rotateY(Math.PI/2);
  g.translate(site.x,0,site.z);
  const a=g.attributes.uv;
  for(let i=0;i<a.count;i++)a.setXY(i,a.getX(i)/2.5,a.getY(i)/2.5);
  const o=new T.Mesh(g,[mats[p.wall],mats[p.skin]]);
  o.name='N16 / '+site.title+' / toit sur dalle';o.receiveShadow=true;o.userData.noWorldShadow=true;root.add(o);model.push(o);
 }
 return {stats:{buildings:model.length,triangles:model.reduce((n,o)=>n+o.geometry.attributes.position.count/3,0)},
  dispose(){for(const o of model){o.removeFromParent();o.geometry.dispose();}}};
}
