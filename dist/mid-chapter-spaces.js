import {planChapterSpaces,chapterSpaceCollisions} from './campaign-space-plan.js';
import {renderCampaignSpaces} from './campaign-space-render.js';
export function planMidChapter({chapter,areas,base,interactions,encounters,supplies=[],stages,doors=[],heightAt,specs,reserved=[],routes=[]}){
 const all={walls:[],doors:[],furniture:[],rooms:[],shelters:[],coverage:[],omitted:[]};
 const units=[...interactions,...supplies,...stages.map(s=>s.checkpoint),...Object.values(encounters).flatMap(e=>Array.isArray(e)?e:[...(e.units||[]),...(e.portal?[e.portal]:[])]),...doors.map(d=>({x:d.axis==='x'?d.centre:d.fixed,z:d.axis==='x'?d.fixed:d.centre,y:d.y||0}))].filter(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z));
 const blocked=[...base,...reserved].map(p=>{const c=Math.abs(Math.cos(p.yaw||0)),s=Math.abs(Math.sin(p.yaw||0));return {...p,hx:c*p.hx+s*p.hz,hz:s*p.hx+c*p.hz};});
 for(const [id,type,label,profile={}] of specs){
  const area=areas.find(a=>a.id===id);if(!area)throw Error('Missing authored area '+id);
  const x=(area.x1+area.x2)/2,z=(area.z1+area.z2)/2,y=area.height??area.floor??0,w=area.x2-area.x1,d=area.z2-area.z1;
  const f={id,x,z,w,d,height:y,label};
  const u=units.filter(p=>Math.abs(p.x-x)<w/2+3&&Math.abs(p.z-z)<d/2+3&&Math.abs((p.y??y)-y)<2);
  const route=[[x-w/2,y,z],[x+w/2,y,z],[x,y,z],[x,y,z-d/2],[x,y,z+d/2]];for(const p of routes)if(Math.abs(p[0]-x)<w/2+6&&Math.abs(p[2]-z)<d/2+6&&Math.abs(p[1]-y)<2)u.push({x:p[0],y:p[1],z:p[2]});
  const plan=planChapterSpaces({chapter,floors:[f],rooms:[],base:blocked,route,interactions:u.map(p=>({...p,y:p.y??y})),heightAt,sectorProfiles:{[id]:{wanted:1,theme:{type,labels:[label]},compactSizes:[[5.2,4.4],[4.4,5.2],[4.2,4],[4,3.8]],positions:[.95,.82,.65,.48,.30,.15],...profile}}});
  for(const key of Object.keys(all))all[key].push(...plan[key]);
  blocked.push(...chapterSpaceCollisions(plan));
 }
 return all;
}
export {chapterSpaceCollisions};
export function renderMidChapter(T,root,plan,{low=false,materials={}}={}){
 const group=new T.Group();group.name='Authored functional service rooms';root.add(group);
 const make=(color,metalness=.35)=>new T.MeshStandardMaterial({color,metalness,roughness:.72});
 const emissive=color=>new T.MeshBasicMaterial({color,toneMapped:false});
 const M={concrete:materials.concrete||make(0x656b6c,.05),steel:materials.steel||make(0x858d94,.75),dark:materials.dark||make(0x252b30),paint:materials.panel||materials.plate||make(0x56666b),yellowPaint:materials.yellow||make(0xc7a13c),white:materials.white||make(0xd0d5d6),rubber:materials.black||make(0x222326,.05),fabric:make(0x6a8583,.02),glass:materials.glass||make(0x7cbbce),blue:materials.ledBlue||emissive(0x64b9f4),warm:materials.ledWhite||emissive(0xffe6bb),green:emissive(0x55dc91)};
 const batches=new Map(),geom=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,8),matrix=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(),up=new T.Vector3(0,1,0);
 const push=(g,m)=>{const key=(g===geom?'b:':'c:')+m;if(!batches.has(key))batches.set(key,{g,m:M[m]||M.steel,items:[]});batches.get(key).items.push(matrix.clone());};
 const box=(x,y,z,w,h,d,m)=>{v.set(x,y,z);q.identity();s.set(w,h,d);matrix.compose(v,q,s);push(geom,m);};
 const beam=(a,b,r,m)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),dir=B.clone().sub(A);v.copy(A).add(B).multiplyScalar(.5);q.setFromUnitVectors(up,dir.clone().normalize());s.set(r,dir.length(),r);matrix.compose(v,q,s);push(cyl,m);};
 const sign=(text,x,y,z,w,h,color,{yaw=0,sub='SERVICE'}={})=>{
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=160;const c=canvas.getContext('2d');c.fillStyle='#18252e';c.fillRect(0,0,768,160);c.strokeStyle='#7c939c';c.lineWidth=7;c.strokeRect(4,4,760,152);c.fillStyle='#e3eced';c.font='bold 34px sans-serif';c.textAlign='center';c.fillText(text,384,70,720);c.font='21px sans-serif';c.fillStyle='#a5d6da';c.fillText(sub,384,117,720);
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;const plate=new T.Group();plate.position.set(x,y,z);plate.rotation.y=yaw;group.add(plate);const back=new T.Mesh(new T.BoxGeometry(w+.08,h+.06,.055),M.steel);plate.add(back);const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tex,roughness:.8,metalness:.1}));face.position.z=.031;plate.add(face);
 };
 renderCampaignSpaces(plan,{box,beam,sign,light(){},compact:false,floors:plan.shelters.map(p=>({id:p.room,height:p.y}))});
 for(const {g,m,items} of batches.values()){const mesh=new T.InstancedMesh(g,m,items.length);items.forEach((v,i)=>mesh.setMatrixAt(i,v));mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.receiveShadow=!low;group.add(mesh);}
 return {rooms:plan.shelters.length,instances:[...batches.values()].reduce((s,b)=>s+b.items.length,0)};
}
