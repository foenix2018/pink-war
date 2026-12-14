const fs=require('node:fs');const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const origin=new URL(process.env.M17_BAKE_ORIGIN||'http://127.0.0.1:8254');
if(!['127.0.0.1','localhost','[::1]'].includes(origin.hostname))throw Error('Use a local server for the Blender scene');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 const p=await b.newPage({viewport:{width:1100,height:620}});p.on('pageerror',console.error);p.on('console',m=>{if(m.type()!=='log'||m.text().startsWith('BAKE'))console.log(m.type(),m.text());});
 await p.route('**/__m17-sun-proof.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));
 await p.goto(new URL('/__m17-sun-proof.html',origin).href);
 const plan=await p.evaluate(async()=>{
  const T=await import('./vendor/three.webgpu.min.js'),{attachM17Zones}=await import('./m17-zones.js?v=soleil-17-1');
  const {M17_SUN}=await import('./m17-daylight.js?v=1');
  const scene=new T.Scene(),zones=attachM17Zones(T,scene,{floorY:12,compact:false,low:false,details:false});
  await zones.whenReady(-70,-35,{all:true});
  console.log('BAKE loaded',JSON.stringify(zones.stats().loaded));
  scene.updateMatrixWorld(true);const blockers=[];
  const pass=/Verre|Verrière|Vitre|Enseignes|Filigrane|Flaque|Lierre|Jour_poussi/;
  for(const g of zones.root.children)if(/^Zone /.test(g.name))for(const m of g.children){
   if(!m.geometry||pass.test(m.material.name)||m.material.transparent||m.material.alphaTest>.02)continue;
   m.geometry.computeBoundingBox();const box=m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld);
   blockers.push({m,box});
  }
  const up=new T.Vector3(...M17_SUN).normalize(),down=up.clone().negate(),ray=new T.Raycaster(),dummy=new T.Vector3();
  function hit(v,dir,far,near=.018){
   ray.set(v,dir);ray.far=far;ray.near=near;
   let first=null;
   for(const {m,box} of blockers){
    const point=ray.ray.intersectBox(box,dummy);if(!point||(!box.containsPoint(v)&&point.distanceTo(v)>ray.far))continue;
    const h=ray.intersectObject(m,false)[0];if(h&&(!first||h.distance<first.distance)){first=h;ray.far=h.distance;}
   }
   return first;
  }
  function panel(x,y,z,w,h,axis){
   const points=[[-w,-h],[w,-h],[w,h],[-w,h]].map(([u,v])=>axis==='roof'?[x+u,y,z+v]:axis==='x'?[x,y+v,z+u]:[x+u,y+v,z]);
   const src=points.map(a=>new T.Vector3(...a));const ends=[],names=[];
   const mid=src.reduce((a,b)=>a.add(b),new T.Vector3()).multiplyScalar(.25);
   if(hit(mid,up,60))return null;
   // Validate all four edges as well as the centre; every receiver is the first opaque surface.
   const middle=hit(mid,down,21,.11);if(!middle||middle.distance<1.65)return null;
   for(let j=0;j<4;j++){
    const a=src[j],b=src[(j+1)%4];if(hit(a,up,60)||hit(a.clone().lerp(b,.5),up,60))return null;
    const h=hit(a,down,22,.11);if(!h||h.distance<1.65||Math.abs(h.distance-middle.distance)>1.65)return null;
    const normal=h.face.normal.clone().transformDirection(h.object.matrixWorld);
    if(normal.dot(down)>0)normal.negate();
    if(normal.dot(up)<.14)return null;
    const inset=normal.multiplyScalar(.012);
    ends.push(h.point.clone().add(inset).toArray());names.push(h.object.material.name);
   }
   if(!names.every(n=>n===middle.object.material.name))return null;
   const centroid=[0,1,2].map(i=>ends.reduce((s,p)=>s+p[i],0)/4);
   const name=middle.object.material.name,thing=centroid[1]>12.16&&!/pierre|ardoise|sol|mur|sable|Pavés|Quai|Ballast/i.test(name);
   const rnd=arr=>arr.map(x=>+x.toFixed(5));
   return {panes:[{source:points.map(rnd),footprint:ends.map(rnd)}],p:rnd(centroid),zone:0,receiver:name,thing};
  }
  const candidates=[];
  function add(zone,opening,x,y,z,w,h,axis='roof'){const p=panel(x,y,z,w*(axis==='roof'?1.66:1.13),h*(axis==='roof'?1.54:1.13),axis)||panel(x,y,z,w,h,axis);if(p)candidates.push({...p,zone,opening});}
  // Rupture attestée de la voûte, puis parties basses des véritables vitraux et portail.
  for(let x=-72.8;x<=-67.6;x+=.64)for(let z=-49.95;z<=-47.4;z+=.64)add(4,'voûte ouverte',x,27.80,z,.29,.31);
  for(const uz of [-19,-13.7,-8.2,8.2,13.7,19])for(const offset of [-.89,-.39,.36,.91])
    for(const y of [15.15,16,16.45,17.35,17.80,18.05])add(4,'vitraux de la nef',-59.54,y,-35-uz+offset,.115,.22,'x');
  for(const x of [-73,-71.7,-70.2,-68.8,-67.5])for(const y of [15.1,16.8,18])add(4,'portail de la nef',x,y,-13.10,.47,.35,'z');
  // Trois pans à verrière ajourée du relais, jamais les panneaux pleins.
  for(const i of [2,3,5]){
   const a=-22.35+i*4.97;
   for(const u of [a+.39,a+1.35,a+1.82,a+3.3,a+3.8,a+4.43])
    for(const s of [2.4,3.8,4.52,5.69,6.70,7.37])
     add(5,'charpente du relais',10+u,22.17-(s-1.89)*.075,-35+s,.24,.25);
  }
  // Panneau ouvert côté cour du Relais : viser les vrais meubles/caissons sous la galerie.
  for(const x of [3.8,4.2,5.1,5.55,5.95,6.3,18.75,19.1,19.55,20.,20.35,20.7,21.15,21.6,22.0])
   for(const y of [16.4,16.75,17.1,17.45,17.8,18.15,18.5,18.85,19.2,19.55,19.92])
    add(5,'baie ouverte sur la cour',x,y,-26.985,.15,.15,'z');
  // Verrière métallique de la gare : les tôles et meneaux sont rejetés par les rayons.
  for(const x of [-7,-6.2,-5.5,-4.8,-4.1,-3.3,-2.5,-1.7,-1.1])
   for(const z of [-131.5,-127.8,-123.2,-119.5,-116.1,-112.5,-107.8,-104,-99.5])
    add(6,'verrière du fret',x,26.35,z,.29,.34);
  const out=[];
  for(const [zone,opening,max] of [[4,'voûte ouverte',3],[4,'vitraux de la nef',5],[4,'portail de la nef',2],[5,'charpente du relais',4],[5,'baie ouverte sur la cour',4],[6,'verrière du fret',5]]){
   const items=candidates.filter(p=>p.zone===zone&&p.opening===opening);
   console.log('BAKE',opening,items.length,JSON.stringify(items.filter(p=>p.thing).map(p=>[p.p,p.receiver])));
   const selected=[];
   const area=o=>{const [a,b,c]=o.panes[0].source;return Math.hypot(...a.map((v,i)=>v-b[i]))*Math.hypot(...b.map((v,i)=>v-c[i]));};
   for(const item of [...items.filter(p=>p.thing).slice(0,4),...items.sort((a,b)=>area(b)-area(a))]){
    const dist=(q)=>Math.hypot(q.p[0]-item.p[0],q.p[2]-item.p[2]);
    const partner=selected.find(q=>dist(q)<1.35&&q.receiver===item.receiver&&Math.abs(q.p[1]-item.p[1])<.20);
    if(partner){if(partner.panes.length<3&&!partner.panes.some(p=>JSON.stringify(p.source)===JSON.stringify(item.panes[0].source)))partner.panes.push(item.panes[0]);continue;}
    if(selected.length<max&&selected.every(q=>dist(q)>1.3)&&out.every(q=>dist(q)>1.2))selected.push({...item});
   }
   out.push(...selected);
  }
  zones.dispose();return out;
 });
 fs.writeFileSync(process.argv[2]||'/tmp/m17-day-plan.json',JSON.stringify(plan));console.log('RESULT',plan.length,plan.map(p=>[p.zone,p.opening,p.receiver,p.p]));
 await b.close();
})().catch(err=>{console.error(err);process.exit(1)});
