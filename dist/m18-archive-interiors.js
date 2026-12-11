import { Assembly, bevelBox, limb, matrix } from './geo.js';
export const archiveFurniture=p=>/^s18-sector-2-[01]-furn$/.test(p.id);

// The poses share the actual annex-plan coordinates and face each real door.
function storage(p){return p.id.endsWith('-0-furn');}
const staticParts=p=>storage(p)?[
 [0,1.005,0,.465,.995,.849], // full-depth steel store module
]:[
 [0,.912,-.039,.475,.059,.488],[-.294,.41,-.315,.153,.345,.166],
 [0,.64,-.677,.435,.61,.163],[.24,1.21,-.243,.186,.142,.054],
 [0,.459,.638,.209,.054,.186],[0,.695,.805,.197,.193,.040],
];
export function fitArchiveFurniture(collision,plans){
 const map=new Map(plans.filter(archiveFurniture).map(p=>[p.id,p]));
 const used=new Set();
 return collision.flatMap(c=>{
  const id=c.id?.replace(/-part-\d+$/,''),p=map.get(id);
  if(!p)return [c];
  if(used.has(id))return [];
  used.add(id);
  const a=Math.sin(p.face),b=Math.cos(p.face);
  const parts=staticParts(p).map(([x,y,z,hx,hy,hz])=>({
   x:p.x+x*b+z*a,y:p.y+y,z:p.z-x*a+z*b,axes:[[b,0,-a],[0,1,0],[a,0,b]],halves:[hx,hy,hz],surface:'metal'
  }));
  const ymax=Math.max(...parts.map(q=>q.y+q.halves[1]));
  return parts.map((q,i)=>({
   id:i?id+'-part-'+i:c.id,kind:c.kind,x:q.x,z:q.z,y:q.y-q.halves[1],
   hx:Math.abs(b)*q.halves[0]+Math.abs(a)*q.halves[2],
   hz:Math.abs(a)*q.halves[0]+Math.abs(b)*q.halves[2],height:q.halves[1]*2,navPad:.09,
   ...(i?{ballistic:false}:{shotParts:parts,shotBounds:{x:p.x,z:p.z,y:p.y,hx:p.w*.5,hz:p.d*.5,height:ymax-p.y}})
  }));
 });
}

export function renderArchiveFurniture(T,root,plans,mats,{compact=false,light}={}){
 const group=new T.Group();group.name='M18 / mobilier des Archives d’autorité';root.add(group);
 const batches=new Assembly(),disposables=[];
 const mat=(color,r,m=.10)=>new T.MeshStandardMaterial({color,roughness:r,metalness:m});
 const own={graphite:mat(0x333b43,.72,.24),enamel:mat(0x677477,.61,.15),steelSatin:mat(0x767d82,.55,.39),
   cardboard:mat(0xa6a090,.91,.01),cardGrey:mat(0x8c9295,.87,.02),sheet:mat(0xd0cec0,.93,.01),
   upholstery:mat(0x404c53,.96,.01),worktop:mat(0x716757,.72,.04)};
 function add(k,g,transform){batches.add(g,own[k]??mats[k],transform,!compact);g.dispose();}
 for(const p of plans.filter(archiveFurniture)){
  const sx=Math.sin(p.face),cs=Math.cos(p.face);
  const vec=([x,y,z])=>[p.x+x*cs+z*sx,p.y+y,p.z-x*sx+z*cs];
  const box=(k,x,y,z,w,h,d,r=.016,tilt=0)=>add(k,r?bevelBox(w,h,d,Math.min(r,Math.min(w,h,d)/3),1):new T.BoxGeometry(w,h,d),matrix(vec([x,y,z]),[tilt,p.face,0]));
  const bar=(k,a,b,r)=>add(k,limb(vec(a),vec(b),r,r,compact?6:9));
  // A rear rail and mineral service panels anchor each assembly to the
  // existing partition. They sit behind the stand, out of the doorway.
  for(const d of [-1,1]){
   const xx=d*1.12;
   box(storage(p)?'cardGrey':'enamel',xx,1.51,-1.280,1.45,2.77,.061,.033);
   box('steelSatin',xx,2.81,-1.232,1.36,.096,.073,.018);
   for(const a of [-1,1])box('graphite',xx+a*.58,2.65,-1.215,.065,.132,.068,.010);
  }
  box('steelSatin',0,2.99,-1.212,3.76,.115,.145,.036);
  box('graphite',0,.149,-1.279,3.72,.274,.084,.022);
  if(storage(p)){
   // Vertical frame with true shelves and labeled conservation boxes.
   box('graphite',0,.094,0,.93,.188,1.69,.035);
   box('enamel',0,1.90,0,.928,.177,1.69,.044);
   box('graphite',0,1.00,-.784,.851,1.67,.065,.037);
   for(const s of [-1,1]){
    box('enamel',s*.426,1.015,0,.078,1.682,1.60,.026);
    box('steelSatin',s*.423,1.028,.813,.086,1.66,.08,.019);
    for(let i=0;i<5;i++)box('graphite',s*.424,.32+i*.302,.856,.045,.052,.016,.005);
   }
   for(let j=0;j<5;j++){
    const y=.251+j*.318;
    box('steelSatin',0,y,0,.826,.047,1.54,.013);
    for(let i=0;i<3;i++){
     if((i+j*3)%7===3)continue;
     const x=(i-1)*.258,zz=.38-(i+j)%3*.047;
     box((i+j)%3?'cardboard':'cardGrey',x,y+.129,zz,.234,.206,.69,.012);
     box('sheet',x+.028,y+.143,zz+.349,.131,.078,.016,.004);
     box('graphite',x-.064,y+.143,zz+.355,.043,.023,.013,.004);
     for(const a of [-1,1])box('graphite',x+.039,y+.143+a*.016,zz+.359,.078,.005,.006,0);
    }
   }
   box('graphite',0,4.282,.86,.27,.230,.93,.035);
   box('steelSatin',0,4.16,.86,.36,.19,1.17,.029);
   box('warm',0,4.046,.86,.22,.044,.98,.014);
   const pt=vec([0,3.91,.86]);light(...pt,0xffedd6,31,8);
  }else{
   // A seated index station, a reader and a separate rear file sorter.
   box('worktop',0,.912,-.039,.95,.118,.976,.027);
   box('graphite',-.294,.41,-.315,.306,.69,.332,.033);
   for(const y of [.269,.455,.625]){
    box('enamel',-.294,y,-.138,.254,.128,.053,.008);
    box('steelSatin',-.294,y+.023,-.105,.132,.026,.032,.006);
   }
   for(const d of [-1,1])bar('steelSatin',[.381,.045,d*.358],[.383,.85,d*.358],.031);
   box('graphite',0,.64,-.677,.87,1.22,.326,.032);
   for(let j=0;j<3;j++){
    const y=.38+j*.235;
    box('steelSatin',0,y,-.473,.76,.048,.12,.021);
    for(let i=0;i<4;i++)box(i%2?'enamel':'cardGrey',(i-1.5)*.177,y+.098,-.475,.141,.15,.152,.014);
   }
   box('steelSatin',.235,1.012,-.24,.249,.082,.211,.024);
   box('graphite',.235,1.211,-.248,.379,.297,.102,.040,-.18);
   box('steelSatin',.242,.992,.172,.34,.047,.147,.009);
   for(let i=0;i<7;i++)box('enamel',.117+i*.042,1.019,.174,.028,.017,.089,.005);
   box('graphite',-.198,1.055,.046,.289,.147,.323,.023);
   box('sheet',-.187,1.145,.048,.208,.024,.232,.006);
   for(let j=0;j<4;j++)box('graphite',-.186,1.159,.006+j*.034,.134,.005,.006,0);
   box('upholstery',0,.459,.638,.418,.108,.372,.059);
   box('upholstery',0,.691,.805,.394,.387,.081,.041);
   bar('steelSatin',[0,.065,.631],[0,.434,.631],.032);
   for(let j=0;j<5;j++){
    const f=j*Math.PI*.4,xx=Math.cos(f)*.177,zz=.631+Math.sin(f)*.177;
    bar('graphite',[0,.078,.631],[xx,.078,zz],.025);
    box('graphite',xx,.045,zz,.051,.056,.055,.013);
   }
   if(globalThis.document){
    const c=document.createElement('canvas');c.width=256;c.height=192;
    const ctx=c.getContext('2d');
    ctx.fillStyle='#122b36';ctx.fillRect(0,0,256,192);
    ctx.font='600 19px monospace';ctx.fillStyle='#97cbcf';ctx.fillText('INDEX / ARCHIVES',14,30);
    ctx.fillStyle='#38545e';ctx.fillRect(14,48,228,2);
    ctx.font='bold 17px sans-serif';ctx.fillStyle='#ddd0ad';ctx.fillText('Copie de travail',14,85);
    for(const [j,w] of [155,171,122,144].entries()){ctx.fillStyle=j%2?'#456470':'#63828c';ctx.fillRect(15,107+j*15,w,3);}
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
    const m=new T.Mesh(new T.PlaneGeometry(.305,.228),new T.MeshBasicMaterial({map:tex,toneMapped:false}));
    m.rotation.set(-.18,p.face,0,'YXZ');m.position.set(...vec([.235,1.210,-.191]));group.add(m);disposables.push(m,tex);
   }
   box('graphite',-.385,1.004,-.33,.145,.076,.155,.026);
   for(const [a,b] of [
    [[-.384,1.04,-.33],[-.385,1.446,-.33]],
    [[-.385,1.446,-.33],[-.369,1.606,-.186]],
    [[-.369,1.606,-.186],[-.291,1.66,-.067]],
   ])bar('steelSatin',a,b,.024);
   box('graphite',-.265,1.653,-.035,.188,.071,.172,.037);
   box('blue',-.265,1.612,-.036,.143,.025,.119,.012);
   const pt=vec([-.265,1.58,-.032]);light(...pt,0xdbeeff,12,6);
   box('graphite',0,4.282,.91,.32,.231,1.11,.041);
   box('steelSatin',0,4.16,.91,.432,.19,1.35,.034);
   box('blue',0,4.046,.91,.23,.041,1.18,.013);
   const wash=vec([0,3.91,.91]);light(...wash,0xe7f1f3,43,9);
  }
 }
 batches.build(group);for(const q of batches.items)q.geometry.dispose();batches.items.length=0;
 return {stats:{rooms:plans.filter(archiveFurniture).length,boxTypes:2,batches:batches.meshes.length,
  triangles:batches.meshes.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0)},dispose(){
  group.removeFromParent();for(const m of batches.meshes)m.geometry.dispose();
  for(const m of Object.values(own))m.dispose();
  for(const a of disposables){if(a.isMesh){a.geometry.dispose();a.material.dispose();}else a.dispose();}
 }};
}
