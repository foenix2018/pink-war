import {machinePowerLoomPlan} from './machine-power-loom-plan.js';
import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

export const SERVER_LOOM_CHAPTERS=Object.freeze([8,10,13,14,18,19,20]);
export const SERVER_LOOM_NAME='Faisceaux électriques / serveurs';
const grid=(x,z)=>({x,z});
const SPECS={
 8:[{id:'janus-archives-nord',a:grid(-82,-88),b:grid(-74,-88),roof:9},{id:'janus-archives-sud',a:grid(-66,-70),b:grid(-58,-70),roof:9}],
 10:[{id:'helix-archives',a:{fixture:'baies archives',z:-76},b:{fixture:'baies archives',z:-66},roof:4.2,compactRoom:true}],
 13:[{id:'bio-lab-archives-centre',a:'rack-1-0',b:'rack-2-0',roof:8},{id:'bio-lab-archives-ouest',a:'rack-0-0',b:'rack-0-1',roof:8}],
 14:[{id:'convergence-donnees',a:'data-prop--1--1',b:'data-prop--1-1',roof:8},{id:'convergence-transfert',a:'transfer-prop--1--1',b:'transfer-prop-1--1',roof:8}],
 18:[{id:'helix-decisions',a:'prop-2--1--1',b:'prop-2-1--1',roof:8},{id:'helix-forge-donnees',a:'prop-6--1-1',b:'prop-6-1-1',roof:8}],
 19:[{id:'ordre-stockage',a:'prop-1--1--1',b:'prop-1-1--1',roof:12},{id:'ordre-noyau',a:'prop-6--1-1',b:'prop-6-1-1',roof:12}],
 20:[{id:'veille-archives',a:'prop-1--1--1',b:'prop-1--1-1',roof:7},{id:'veille-calcul',a:'prop-4--1--1',b:'prop-4-1--1',roof:7}]
};
// Art-direction only. A high-power route stays red even when its lamp dims.
export const SERVER_LOOM_CIRCUITS=Object.freeze({
 'janus-archives-nord':['blue',.78], 'janus-archives-sud':['blue',.52],
 'helix-archives':['blue',.87],
 'bio-lab-archives-centre':['blue',1.03], 'bio-lab-archives-ouest':['blue',.57],
 'convergence-donnees':['blue',.86], 'convergence-transfert':['red',.94],
 'helix-decisions':['blue',.71], 'helix-forge-donnees':['red',1.02],
 'ordre-stockage':['blue',.58], 'ordre-noyau':['red',1.22],
 'veille-archives':['blue',.42], 'veille-calcul':['red',.91]
});
const SIGNAL_COLOR={blue:0x78baff,red:0xff4b57};
function anchor(key,layout,collisions){
 if(typeof key==='string'){
  const p=(layout.RACKS||layout.PROPS||[]).find(p=>p.id===key);
  return p?.material==='rack'?p:null;
 }
 if(key.fixture){
  const p=layout.FIXTURES.find(p=>p.kind===key.fixture);
  return p&&Math.abs(key.z-p.z)<p.hz?{id:p.kind,x:p.x,z:key.z,y:p.y,h:p.height,w:2*p.hx,d:2*p.hz}:null;
 }
 const o=collisions.find(c=>c.kind==='rack'&&c.look==='archive'&&c.x===key.x&&c.z===key.z);
 return o&&{id:o.kind,x:o.x,z:o.z,y:o.y||0,h:o.height,w:2*o.hx,d:2*o.hz};
}

export function serverLoomPlan(T,chapter,layout,collisions=layout.buildCollisions()){
 const routes=[];
 for(const spec of SPECS[chapter]||[]){
  const a=anchor(spec.a,layout,collisions),b=anchor(spec.b,layout,collisions);
  if(!a||!b||Math.abs(a.y-b.y)>.03)continue;
  const dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz),normalX=-dz/length,normalZ=dx/length;
  if(length<3||length>31)continue;
  const topFor=p=>p.y+(chapter>=18?Math.max(p.h,3.28):p.h);
  const topA=topFor(a),topB=topFor(b),roof=a.y+spec.roof;
  const shoulder=Math.min(roof-.33,Math.max(topA,topB)+Math.min(2.07,.75+length*.048));
  const drop=Math.min(length*.087,spec.compactRoom?.59:1.28,shoulder-a.y-2.91);
  if(drop<=0)continue;
  const cords=[];
  for(const [i,lane] of [-1,0,1].entries()){
   const offset=lane*(spec.compactRoom?.31:.37),radius=[.099,.137,.089][i];
   const p=(u,y,bow=0)=>new T.Vector3(a.x+dx*u+normalX*(offset+bow),y,a.z+dz*u+normalZ*(offset+bow));
   const bump=lane*.14;
   const curve=new T.CatmullRomCurve3([
    p(0,topA+.013),p(.022,Math.min(shoulder-.19,topA+.48)),p(.085,shoulder+bump*.35),
    p(.25,shoulder-drop*.39+bump,.065*lane),p(.52,shoulder-drop+bump,.19*lane),
    p(.77,shoulder-drop*.50+bump,.18*lane),p(.92,shoulder+bump*.35),
    p(.98,Math.min(shoulder-.19,topB+.48)),p(1,topB+.013)
   ]);
   const samples=curve.getPoints(96);
   const clear=samples.every((v,n)=>{
    const pad=radius*1.35;
    if(v.y-pad<a.y+2.35||v.y+pad>roof+.01)return false;
    return !collisions.some(c=>{
     if(![c.x,c.z,c.y,c.hx,c.hz,c.height].every(Number.isFinite))return false;
     const atHost=[a,b].some(r=>Math.abs(r.x-c.x)<.03&&Math.abs(r.z-c.z)<=c.hz&&Math.abs(r.y+r.h-c.y-c.height)<.03&&v.y>=r.y+r.h-.01);
     if(atHost&&(n<14||n>82||spec.compactRoom))return false;
     return Math.abs(v.x-c.x)<c.hx+pad&&Math.abs(v.z-c.z)<c.hz+pad&&v.y>c.y-pad&&v.y<c.y+c.height+pad;
    });
   });
   if(clear)cords.push({curve,radius,index:i,minY:Math.min(...samples.map(v=>v.y-radius)),maxY:Math.max(...samples.map(v=>v.y+radius))});
  }
  if(cords.length>=2){const [color,intensity]=SERVER_LOOM_CIRCUITS[spec.id];routes.push({id:spec.id,a,b,roof,cords,length,color,intensity});}
 }
 return routes;
}

export function attachServerCableLooms(T,root,chapter,layout,{compact=false,machines=false}={}){
 const routes=serverLoomPlan(T,chapter,layout);
 if(machines)routes.push(...machinePowerLoomPlan(T,chapter,layout));
 return mountServerCableRoutes(T,root,routes,{compact});
}

// Shared construction for pre-validated routes on explicitly authored supports.
export function mountServerCableRoutes(T,root,routes,{compact=false}={}){
 const group=new T.Group();
 group.name=SERVER_LOOM_NAME;root.add(group);
 const palette={
  rubber:new T.MeshStandardMaterial({color:0x151d27,roughness:.67,metalness:.18}),
  hardware:new T.MeshStandardMaterial({color:0x4c5868,roughness:.44,metalness:.77}),
  violet:new T.MeshBasicMaterial({color:0x9567e8,toneMapped:false})
 };
 const up=new T.Vector3(0,1,0);
 let triangles=0,batches=0;
 const signals=new Map();
 for(const route of routes){
  const material=new T.MeshBasicMaterial({color:SIGNAL_COLOR[route.color],toneMapped:false});
  material.name='Circuit '+route.color+' / '+route.id;
  material.color.multiplyScalar(route.intensity); signals.set(route.id,{route,material});
  const bucket=new Map(),add=(k,g)=>{if(!bucket.has(k))bucket.set(k,[]);bucket.get(k).push(g);};
  class Slice extends T.Curve {
   constructor(path,start,end){super();this.path=path;this.a=start;this.b=end;}
   getPoint(t,out=new T.Vector3()){return this.path.getPoint(this.a+(this.b-this.a)*t,out);}
  }
  function sleeve(curve,t,r,h,type,radial=compact?7:10){
   const g=new T.CylinderGeometry(r,r,h,radial,1,true),p=curve.getPoint(t),q=new T.Quaternion().setFromUnitVectors(up,curve.getTangent(t).normalize());
   g.applyQuaternion(q);g.translate(p.x,p.y,p.z);add(type,g);
  }
  if(route.kind==='machine-power')for(const p of [route.a,route.b]){
   // The powering pick-up belongs to a physical base, not an animated arm.
   if(Number.isFinite(p.base)){
    const h=p.y-p.base;
    const body=new T.BoxGeometry(.23,h,.22),cap=new T.BoxGeometry(.66,.16,.51);
    body.translate(p.x,(p.y+p.base)*.5,p.z);cap.translate(p.x,p.y-.11,p.z);
    const flange=new T.BoxGeometry(.30,.16,.28);flange.translate(p.x,p.base+.04,p.z);
    add('hardware',body);add('hardware',cap);add('hardware',flange);
    const back=new T.BoxGeometry(.061,h*.80,.064);back.translate(p.x+.108,p.base+h*.47,p.z+.105);add('rubber',back);
   }else{
    const panel=new T.BoxGeometry(.47,.31,.52);panel.translate(p.x-.13,p.y-.08,p.z-.06);add('hardware',panel);
   }
  }
  for(const {curve,radius:r,index} of route.cords){
   const radial=compact?6:9,len=curve.getLength(),segments=Math.min(compact?31:46,Math.max(14,Math.ceil(len*(compact?1.8:2.5))));
   add('rubber',new T.TubeGeometry(curve,segments,r,radial,false));
   for(const at of [.09,.39,.66,.89]){
    const middle=at+(index-1)*.025,half=Math.min(.047,(route.signalLength??1.04)*.5/len);
    add('signal',new T.TubeGeometry(new Slice(curve,middle-half,middle+half),compact?3:5,r*1.15,radial,false));
    for(const dir of [-1,1])sleeve(curve,middle+dir*(half+.014),r*1.26,.085,'hardware');
   }
   for(const t of [.003,.997]){
    const foot=curve.getPoint(t),plate=new T.BoxGeometry(r*3.2,.10,r*3.2);
    plate.translate(foot.x,foot.y-.068,foot.z);add('hardware',plate);
    sleeve(curve,t,r*1.78,.20,'hardware');
    sleeve(curve,t<.5?.036:.964,r*1.32,.102,'violet');
   }
   for(const u of [.506,.533])sleeve(curve,u+(index-1)*.008,r*1.16,.045,'signal');
   for(const t of [0.20,.52,.79]){
    sleeve(curve,t,r*1.30,.16,'hardware');
    if(!compact)for(let k=-2;k<=2;k++)sleeve(curve,t+k*.007,r*1.16,.038,'rubber');
   }
  }
  for(const [kind,parts] of bucket){
   const g=mergeGeometries(parts,false);parts.forEach(p=>p.dispose());if(!g)continue;
   g.clearGroups();g.computeBoundingSphere();
   const m=new T.Mesh(g,kind==='signal'?material:palette[kind]);m.name=route.id+' / '+kind;
   m.receiveShadow=kind==='hardware'||kind==='rubber';m.userData.noWorldShadow=true;m.userData.loomType=route.kind||'rack-link';group.add(m);
   triangles+=(g.index?.count||g.attributes.position.count)/3;batches++;
  }
 }
 return {root:group, setCircuitPower(id,on){
  const entry=signals.get(id);if(!entry)return false;
  const {route,material}=entry;
  material.color.setHex(SIGNAL_COLOR[route.color]).multiplyScalar(route.intensity*(on?1:.14));return true;
 },stats:{routes:routes.length,machineRoutes:routes.filter(r=>r.kind==='machine-power').length,cords:routes.reduce((n,r)=>n+r.cords.length,0),batches,triangles,lights:0},dispose(){
  group.removeFromParent();for(const m of group.children)m.geometry.dispose();
  for(const {material} of signals.values())material.dispose();signals.clear();
  for(const m of Object.values(palette))m.dispose();
 }};
}
