import * as T from './vendor/three.webgpu.min.js';
import {Assembly,matrix} from './geo.js';
import {equipmentSurfaces} from './equipment-surfaces.js';
const materials={
 metal:new T.MeshStandardMaterial({name:"Armurerie / titane",color:0xc2cbd5,metalness:.53,roughness:.36}),
 dark:new T.MeshStandardMaterial({color:0x252f40,metalness:.55,roughness:.41}),
 pulse:new T.MeshStandardMaterial({name:"Armurerie / énergie",color:0x6ab7ee,emissive:0x28a5e8,emissiveIntensity:1.04,metalness:.34,roughness:.31})
};
export function setAtelierAccent(hex){
 materials.pulse.color.setHex(hex).lerp(new T.Color(0xffffff),.25);
 materials.pulse.emissive.setHex(hex).multiplyScalar(.68);
}
// One bevel segment per panel. Flecks and badges use six-sided meshes rather
// than rounded boxes, keeping the detail pass below the old triangle budget.
function cover(points,width,bevel){
 const shape=new T.Shape();points.forEach(([z,y],i)=>i?shape.lineTo(z,y):shape.moveTo(z,y));shape.closePath();
 const depth=Math.max(.001,width-bevel*2);
 return new T.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1,curveSegments:1})
  .translate(0,0,-depth/2).rotateY(-Math.PI/2);
}
const block=(a,mat,size,p,r=0,shadow=true)=>a.add(new T.BoxGeometry(...size),mat,matrix(p,[r,0,0]),shadow);
// NOVA is a plasma prop. The cosmetic shell preserves the original
// grip, open emitter, sight and all gameplay attachment points.
let novaFinish;
export function addNovaSpectre(root){
 const group=new T.Group();group.name='NOVA / carénage Spectre';
 const a=new Assembly();
 if(!novaFinish){
  const maps=equipmentSurfaces();
  novaFinish={
   dark:new T.MeshStandardMaterial({color:0x242f3c,metalness:.46,roughness:.38,map:maps.metal,roughnessMap:maps.rough,bumpMap:maps.rough,bumpScale:.00012}),
   metal:new T.MeshStandardMaterial({color:0xc0c9d4,metalness:.53,roughness:.35,map:maps.metal,roughnessMap:maps.rough,bumpMap:maps.rough,bumpScale:.000085})
  };
 }
 const panel=(m,side,x1,x2,outline,bevel=0,shadow=true)=>{
  const geometry=cover(outline,x2-x1,bevel),uv=geometry.getAttribute('uv');
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*8,uv.getY(i)*30);
  a.add(geometry,m===materials.dark?novaFinish.dark:m===materials.metal?novaFinish.metal:m,matrix([side*(x1+x2)/2,0,0]),shadow);
 };
 for(const side of [-1,1]){
  // Floating-looking cantilevers are avoided: the rear cheek is clamped
  // around the original upper stock rail and the forearm meets the collar.
  panel(materials.dark,side,.005,.033,[[.179,.045],[.178,.026],[.144,.020],[.043,.034],[.022,.052],[.036,.068],[.138,.061]],.0015);
  panel(materials.metal,side,.031,.042,[[.159,.049],[.146,.035],[.058,.044],[.039,.061],[.122,.057]]);
  panel(materials.dark,side,.045,.080,[[.032,.063],[.010,.084],[-.228,.092],[-.281,.071],[-.395,.064],[-.432,.027],[-.402,.006],[-.068,.009],[.025,.024]],.002);
  panel(materials.metal,side,.076,.085,[[.014,.055],[-.025,.081],[-.205,.086],[-.253,.063],[-.231,.043],[-.205,.037],[-.040,.038]],.0015);
  panel(materials.dark,side,.084,.085,[[-.032,.060],[-.066,.077],[-.185,.077],[-.218,.063],[-.203,.046],[-.054,.046]],0);
  panel(materials.metal,side,.077,.084,[[-.267,.054],[-.305,.073],[-.394,.065],[-.423,.039],[-.377,.045]],.001);
  // Straight, parallel fins: both sections meet the original emitter collar.
  panel(materials.dark,side,.027,.058,[[-.407,.068],[-.426,.073],[-.645,.073],[-.652,.066],[-.652,.023],[-.643,.016],[-.428,.016],[-.407,.024]],.0015);
  panel(materials.metal,side,.056,.065,[[-.423,.059],[-.441,.062],[-.643,.062],[-.647,.052],[-.634,.049],[-.442,.049]]);
  // The upper plate is recessed visually by a darker, satin monitor bezel.
  panel(materials.dark,side,.081,.087,[[-.068,.041],[-.074,.039],[-.169,.039],[-.176,.044],[-.176,.069],[-.169,.075],[-.074,.075],[-.068,.071]]);
  // The accent is interrupted by the carrier ribs instead of coating the shell.
  panel(materials.pulse,side,.081,.085,[[-.039,.030],[-.205,.030],[-.221,.024],[-.207,.021],[-.048,.021]],0,false);
  panel(materials.pulse,side,.081,.085,[[-.239,.030],[-.284,.041],[-.391,.041],[-.411,.033],[-.394,.028],[-.275,.032],[-.247,.024]],0,false);
  panel(materials.pulse,side,.057,.063,[[-.448,.040],[-.617,.040],[-.638,.033],[-.620,.028],[-.459,.028]],0,false);
  for(let i=0;i<2;i++){
   const z=-.291-i*.042;
   panel(materials.dark,side,.083,.086,[[z,.056],[z-.005,.054],[z-.014,.045],[z-.009,.045]]);
  }
 }
 a.build(group);root.add(group);
 return group;
}
// Each shell is dimensioned by rays against the delivered game model.
// The inboard edge is sunk into its host, not floated parallel to the shell.
export function addAtelierPanel(root,carrier,spec){
 if(root.getObjectByName('Atelier / panneau usiné'))return 0;
 root.updateMatrixWorld(true);
 const targets=[];carrier.traverse(o=>{if(o.isMesh&&o.visible&&o.parent?.visible!==false&&o.material?.transparent!==true)targets.push(o);});
 const ray=new T.Raycaster(),base=new T.Vector3(),v=new T.Vector3(),dx=new T.Vector3(),group=new T.Group();
 group.name='Atelier / panneau usiné';
 const a=new Assembly();let count=0;
 const {style='compact'}=spec;
 const layouts=style==='nova'?
   [{y:.0335,z:-.203,w:.267,h:.020,pulse:true,vents:5},{y:.040,z:-.524,w:.101,h:.016,pulse:true,vents:3,tag:true},
    {y:.0325,z:-.035,w:.040,h:.014,pulse:false,vents:1,tag:true}]:
  style==='pump'?[{y:.063,z:-.477,w:.122,h:.032,pulse:false,vents:4}, {y:.050,z:-.540,w:.042,h:.015,pulse:false,vents:2,tag:true}]:
  style==='receiver'?[{y:.092,z:-.168,w:.112,h:.030,pulse:true,vents:1},{y:.103,z:.056,w:.048,h:.019,pulse:false,vents:1,tag:true}]:
  [{...spec,vents:4}];
 for(const side of [-1,1])for(const {y,z,w,h,pulse=true,vents,tag} of layouts){
  const samples=[[0,0],[-.43,-.26],[-.43,.26],[.43,-.26],[.43,.26],[0,-.43],[0,.43]];
  const spots=samples.map(([du,dv])=>{
   const yy=y+dv*h,zz=z+du*w;
   root.localToWorld(base.set(side*.24,yy,zz));root.localToWorld(v.set(0,yy,zz));
   dx.subVectors(v,base).normalize();ray.set(base,dx);
   const p=ray.intersectObjects(targets,false)[0]?.point;
   return p?side*root.worldToLocal(p.clone()).x:NaN;
  });
  const min=Math.min(...spots),outer=Math.max(...spots);
  if(!spots.every(Number.isFinite)||min<.008||outer-min>.024)continue;
  const outline=(w,h)=>[[-.5,-.22],[-.36,-.5],[.36,-.5],[.5,-.12],[.5,.20],[.34,.5],[-.37,.5],[-.5,.13]].map(([u,v])=>[z+u*w,y+v*h]);
  function plate(mat,w0,h0,from,to,bevel){
   a.add(cover(outline(w0,h0),to-from,bevel),mat,matrix([side*(to+from)/2,0,0]));
  }
  plate(materials.dark,w,h,min-.003,outer+.005,.0015);
  plate(materials.metal,w*.90,h*.68,outer+.004,outer+.008,.0008);
  // Raised ceramic perimeter, subdued vent inserts and broken light code
  // are folded into the same shared material batches on both flanks.
  const pitch=w/(vents+4);
  for(let i=0;i<vents;i++){
   const zi=z+(i-(vents-1)/2)*pitch;
   block(a,materials.dark,[.0028,h*.29,pitch*.45],[side*(outer+.0088),y+h*.04,zi],side*.31);
  }
  if(pulse)for(let i=0;i<3;i++)block(a,materials.pulse,[.0026,h*.12,w*.108],[side*(outer+.0087),y-h*.235,z+(i-1)*w*.145],0,false);
  if(tag)block(a,materials.metal,[.005,h*.25,w*.19],[side*(outer+.007),y+h*.25,z+w*.2]);
  count++;
 }
 if(count){a.build(group);root.add(group);}
 if(count&&carrier!==root)carrier.attach(group);
 return count;
}
