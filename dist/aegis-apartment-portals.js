import {APARTMENT_WINGS} from './hideout-district-layout.js?v=access-v2';

// Planque wallpaper: the rooms read as arched concrete openings, not as
// rectangular doors stuck onto a wall. Keep the actual leaf travel and wall
// colliders intact; the arch occupies only the solid piers and lintel.
const styles={
 'suite-ghju':{extra:.30,span:.50,crown:3.34,rise:.22,material:'stone'},
 'suite-lylu':{extra:.30,span:.50,crown:3.34,rise:.22,material:'charcoal'},
 armurerie:{extra:.29,span:.55,crown:3.34,rise:.22,material:'charcoal'},
 tenues:{extra:.37,span:.59,crown:3.40,rise:.21,material:'stone'},
 atelier:{extra:.43,span:.64,crown:3.45,rise:.27,material:'charcoal'},
 gym:{extra:.49,span:.79,crown:3.47,rise:.31,material:'stone'}
};
export function apartmentPortalsPlan(entries=APARTMENT_WINGS){
 return entries.filter(d=>styles[d.id]).map(d=>{
  const p=styles[d.id],half=d.width/2,outer=half+p.extra,side=Math.sign(d.x);
  const a=outer-p.span*.59,b=outer-p.span*.28;
  // Paired rings share the exact sequence through jambs and arch.
  const jambLevels=[.03,.61,.82,2.12,2.60];
  const contour=[...jambLevels.map(y=>[-outer,y]),[-b,2.86],[-a,p.crown-p.rise*.38],
   [-outer*.39,p.crown-.027],[0,p.crown],[outer*.41,p.crown-.033],
   [a,p.crown-p.rise*.39],[b,2.886],...jambLevels.slice().reverse().map(y=>[outer,y])];
  const innerHalf=half+.034;
  const opening=[...jambLevels.map(y=>[-innerHalf,y]),[-innerHalf,2.668],[-innerHalf*.86,2.696],
   [-innerHalf*.39,2.728],[0,2.747],[innerHalf*.41,2.726],[innerHalf*.86,2.696],
   [innerHalf,2.667],...jambLevels.slice().reverse().map(y=>[innerHalf,y])];
  const map=(u,y,v)=>[d.x-side*v,y,d.z+side*u];
  return {d,side,half,outer,contour,opening,map,material:p.material,
    plaque:{x:d.x-side*.371,y:3.013,z:d.z,yaw:-side*Math.PI/2,w:Math.min(d.width-.37,1.66),h:.244}};
 });
}
export function attachApartmentPortals(T,root,materials,entries){
 const plan=apartmentPortalsPlan(entries),buffers=new Map(),parts=[],owned=[];
 const material={
  charcoal:new T.MeshStandardMaterial({color:0x535c60,roughness:.72,metalness:.27,emissive:0x344351,emissiveIntensity:.13}),
  stone:new T.MeshStandardMaterial({color:0x686767,roughness:.81,metalness:.04,emissive:0x554036,emissiveIntensity:.19}),
  edge:materials.get('Métal brossé'),
  gasket:new T.MeshStandardMaterial({color:0x171719,roughness:.84,metalness:.09}),
  lamp:new T.MeshStandardMaterial({color:0xecab72,roughness:.55,emissive:0xe79556,emissiveIntensity:.57})
 };
 owned.push(material.charcoal,material.stone,material.gasket,material.lamp);
 const quad=(key,a,b,c,d)=>{
  if(!buffers.has(key))buffers.set(key,[]);
  buffers.get(key).push(...a,...b,...c,...a,...c,...d);
 };
 for(const p of plan){
  // One jamb houses the existing console and leads. Forge a recess
  // behind the entire box and both cable runs rather than burying them.
  const at=([u,y],z)=>{
   const panelSide=u*p.side>p.half-.10;
   const lower=Math.min(1,Math.max(0,(y-.61)/.21)),upper=Math.min(1,Math.max(0,(3.18-y)/.32));
   return p.map(u,y,z-Math.max(0,z-.171)*Number(panelSide)*lower*upper);
  };
  for(let i=1;i<p.contour.length;i++){
   const j=i-1, a=at(p.contour[j],.189),b=at(p.contour[i],.189);
   const innerA=at(p.opening[j],.274),innerB=at(p.opening[i],.274);
   const bevel=(j,t)=>[p.contour[j][0]+(p.opening[j][0]-p.contour[j][0])*t,p.contour[j][1]+(p.opening[j][1]-p.contour[j][1])*t];
   const lipA=at(bevel(j,.82),.344),lipB=at(bevel(i,.82),.344);
   quad('gasket',at(p.contour[j],.125),at(p.contour[i],.125),b,a);
   quad(p.material,lipA,lipB,b,a);
   quad('edge',innerA,innerB,lipB,lipA);
   quad('gasket',at(p.opening[j],.117),at(p.opening[i],.117),innerB,innerA);
  }
  // Existing direction plaques now sit on a physical bearing above the real lintel.
  const W=p.plaque.w*.52;
  quad('gasket',p.map(-W,2.862,.356),p.map(W,2.862,.356),p.map(W,3.151,.356),p.map(-W,3.151,.356));
  for(const s of [-1,1]){
   const x=s*(p.half+.11),h=1.98;if(x*p.side>0)continue;
   quad('lamp',p.map(x-.014,h,.285),p.map(x+.014,h,.285),p.map(x+.014,h+.21,.285),p.map(x-.014,h+.21,.285));
  }
 }
 for(const [key,p] of buffers){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(p.flatMap((v,i)=>i%3===0?[p[i+2]*.75,p[i+1]*.70]:[]),2));
  g.computeVertexNormals();g.computeBoundingSphere();const o=new T.Mesh(g,material[key]);
  o.name='Planque / arcs de l’appartement / '+key;o.userData.noWorldShadow=true;o.receiveShadow=true;root.add(o);parts.push(o);
 }
 return {plan,stats:{doors:plan.length,triangles:[...buffers.values()].reduce((s,p)=>s+p.length/9,0),batches:parts.length},dispose(){for(const o of parts){o.removeFromParent();o.geometry.dispose();}for(const m of owned)m.dispose();}};
}
