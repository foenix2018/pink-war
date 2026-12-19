import {veilleFlashing} from './m07-veille-flashing.js?v=1';

const clamp=x=>Math.max(0,Math.min(1,x));

export function veilTone(x,y,{width,top,seed}){
 const half=width*.5, wave=.18*Math.sin(x*1.94+seed)+.16*Math.sin(x*.71+seed*3);
 const feet=clamp(1-(y+.18-wave)/1.44);
 let runoff=0;
 for(const [anchor,reach,spread] of [[-half*.71,3.8,1.3],[half*.47,2.4,.74]]){
  const offset=x-anchor-.20*Math.sin(y*1.8+seed);
  runoff+=Math.exp(-((offset/spread)**2))*clamp(1-(top-y)/reach);
 }
 const creases=.02*Math.sin(x*2.7+y*1.9+seed);
 const wet=clamp(feet*.67+runoff*.66);
 return [.96-.25*wet+creases,.98-.20*wet+creases,1-.16*wet+creases];
}

export function paintVeilleFacade(T,g,opts){
 const a=g.attributes.position,q=g.index,p=[],uv=[],col=[],indices=[],normals=[],seen=new Map();
 function index(x,y){
  const key=x.toFixed(5)+'|'+y.toFixed(5),existing=seen.get(key);
  if(existing!==undefined)return existing;
  const i=p.length/3;seen.set(key,i);p.push(x,y,0);uv.push(x/3.2,y/2.8);normals.push(0,0,1);
  col.push(...veilTone(x,y,opts));
  return i;
 }
 const midpoint=(x,y)=>[(x[0]+y[0])*.5,(x[1]+y[1])*.5];
 for(let i=0;i<q.count;i+=3){
  const [a0,b,c]=[0,1,2].map(j=>{const k=q.getX(i+j);return [a.getX(k),a.getY(k)];});
  const m=midpoint(a0,b),n=midpoint(b,c),r=midpoint(c,a0);
  for(const tri of [[a0,m,r],[m,b,n],[r,n,c],[m,n,r]])for(const [x,y] of tri)indices.push(index(x,y));
 }
 const out=new T.BufferGeometry();
 for(const [k,v,w] of [['position',p,3],['uv',uv,2],['normal',normals,3],['color',col,3]])out.setAttribute(k,new T.Float32BufferAttribute(v,w));
 out.setIndex(indices);return out;
}

export function veilleSkirt(width,entry){
 const L=width*.5-.035;
 const runs=entry?[[-L,entry.x-entry.w*.5-.14],[entry.x+entry.w*.5+.14,L]]:[[-L,L]];
 return runs.flatMap(([l,r])=>{
  const count=Math.ceil((r-l)/3.12);
  return Array.from({length:count},(_,i)=>[l+(r-l)*i/count+.014,l+(r-l)*(i+1)/count-.014]);
 });
}

export function dressVeilleFacade(T,{width,top,isFront,angle,entry,holes,add,box,tr,material,metal,dark,low}){
 for(const [l,r] of veilleSkirt(width,entry)){
  const g=new T.BoxGeometry(r-l,.48,.066).translate((l+r)*.5,.18,.018);
  const c=[],p=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<p.count;i++){
   uv.setXY(i,p.getX(i)/2,p.getY(i)/.7);
   const v=p.getY(i)>.2?.54:.38;
   c.push(v*.91,v*.98,v);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));
  add(tr(g),material);
 }
 if(isFront)return; // curved canopy and its supports belong to the existing front entrance.
 const v=[],uv=[];
 const pp=veilleFlashing[0].map(([x,y,z])=>[x*(width-.04),top-.01+y,z+.012]);
 for(const [a,b,c,d] of veilleFlashing[1]){
  for(const i of [a,b,c,a,c,d]){
   const p=pp[i];v.push(...p);uv.push(p[0]/3,(p[1]-top+p[2])*2);
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();add(tr(g),metal);
 // Drain takes the end-bay joint, never the glazing or door. Sits close to the facade.
 const last=angle<0?-1:1, L=width*.5;
 const x=last*(L-.61);
 if(holes.some(q=>Math.abs(x-q.x)<q.w*.5+.15))return;
 const segments=low?6:9;
 const tube=(a,b,r,m)=>{
  const p=new T.Vector3(...a),s=new T.Vector3(...b),d=s.clone().sub(p);
  const t=new T.CylinderGeometry(r,r,d.length(),segments,1,true);
  t.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));
  t.translate(...p.add(s).multiplyScalar(.5).toArray());add(tr(t),m);
 };
 tube([x,top-.084,.183],[x,top-.28,.133],.058,metal);
 tube([x,top-.28,.133],[x,.52,.133],.058,metal);
 tube([x,.52,.133],[x,.27,.25],.058,metal);
 for(const y of [.68,2.35,4.14,6.03]){
  box(x,y,.070,.19,.076,.135,dark);
  tube([x,y-.025,.133],[x,y+.025,.133],.073,metal);
 }
}
