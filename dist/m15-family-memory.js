import {Assembly,matrix} from './geo.js';
export const MEMORY_TEXTURE='./assets/m15-memoire/archives-heritiers.webp';
export const FAMILY_CONSOLE=Object.freeze({id:'m15-family-console',kind:'console des souvenirs',x:-27.08,y:26,z:-110.95,hx:1.28,hz:.43,height:1.24,navPad:.07});
const mix=(x,a,b)=>Math.max(a,Math.min(x,b));
function ease(a,b,t){const u=mix((t-a)/(b-a),0,1);return u*u*(3-2*u);}
export function familyPhase(t,seen){return seen?'trace':t<0?'attente':t<15.2?'parents':t<28?'signatures':'reconnaissance';}
export const FAMILY_PRINT=Object.freeze({
 width:.73,height:.466,tilt:-.145,zOffset:-.14,depth:.083
});
export function familyDrawingGeometry(T){
 const p=[],uv=[],faces=[],cols=5,rows=4,w=.61,h=.43;
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const u=i/cols,v=j/rows,x=(u-.5)*w,y=(v-.5)*h;
  const height=Math.abs(u-.52)*.010+Math.abs(v-.54)*.008+(u**3)*((1-v)**3)*.039;
  p.push(x,y,height);uv.push(u,v);
  if(i&&j){const k=j*(cols+1)+i,a=k-cols-2;faces.push(a,a+1,k,a,k,k-1);}
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(faces);g.computeVertexNormals();return g;
}
export const PANE_REVEALS=Object.freeze([0,13.3,14.4]);
export function createFamilyMemory(T,{root,light,compact}){
 const stage=new T.Group();stage.name='N15 / archives familiales de la Phase Enfants';root.add(stage);
 const a=new Assembly(),geo=[],mats=[],textures=[],unit=new T.BoxGeometry(1,1,1);
 geo.push(unit);
 const std=(c,r=.63,m=.35)=>{const a=new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});mats.push(a);return a;};
 const steel=std(0x5c6e73),graphite=std(0x233640,.48,.54),sand=std(0x80716a,.57,.12),bronze=std(0xad7550,.51,.46),oak=std(0x745144,.75,.027),loden=std(0x657040,.85,.025),pink=std(0x8c4c85,.76,.01),moss=std(0x43583a,.91,0),fabric=std(0x9a6f58,.93,0);
 const box=(m,x,y,z,w,h,d,r=0)=>a.add(unit,m,matrix([x,y,z],[0,0,r],[w,h,d]),false);
 const rod=(m,A,B,r)=>a.limb(m,A,B,r,r,false);
 const ball=(m,p,r)=>a.add(new T.SphereGeometry(1,compact?9:14,8),m,matrix(p,[0,0,0],r),false);
 const displays=[];
 function monitor(name,x,y,z,w,h,kind){
  box(graphite,x,y,z-.13,w+.40,h+.37,.37);
  box(steel,x,y,z+.082,w+.21,h+.20,.13);
  box(graphite,x,y,z+.156,w+.06,h+.07,.04);
  for(const s of [-1,1]){
   const xx=x+w*.39*s;
   box(bronze,xx,y-h*.52,z+.145,.30,.15,.13);
   if(kind!=='static'){
    rod(steel,[xx,y+h*.54,z-.12],[xx,Math.min(y+h*.54+1.55,41.0),z-.45],.048);
    rod(graphite,[xx,y+h*.51,z-.22],[xx+.19*s,Math.min(y+h*.54+1.5,41.0),z-.62],.026);
   }
  }
  const geo0=new T.PlaneGeometry(w,h);geo.push(geo0);
  const c0=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false,transparent:kind!=='static',opacity:kind==='static'?1:0,depthWrite:kind==='static'});
  mats.push(c0);
  const screen=new T.Mesh(geo0,c0);screen.position.set(x,y,z+.183);screen.name=name;screen.visible=false;stage.add(screen);
  displays.push({screen,mat:c0,kind});
  return screen;
 }
 // Left/right memories are staggered and mechanically held off the central
 // passage. The middle archive is a physical display above that route.
 monitor('Ailleurs / enregistrement des parents',-25,35.65,-120.63,8.84,5.55,'parent');
 monitor('Empreinte de Gabrielle',-36,34.9,-120.50,8.6,5.40,'rose');
 monitor('Empreinte de Carla',-13.95,34.9,-120.50,8.6,5.40,'bleu');
 const {x,y,z}=FAMILY_CONSOLE;
 // Domestic timber fronts show through the old laboratory cabinet frame.
 box(graphite,x,y+.595,z,2.50,.785,.790);
 box(oak,x,y+1.05,z,2.56,.14,.86);
 for(const q of [-1,1]){
  for(const s of [-1,1]){
   const hx=x+q*1.10,hz=z+s*.292;
   box(bronze,hx,y+.143,hz,.224,.254,.165);
   box(graphite,hx,y+.024,hz,.259,.048,.193);
  }
  box(oak,x+q*.624,y+.609,z+.408,1.165,.651,.044);
  box(steel,x+q*.624,y+.864,z+.435,.285,.035,.01);
  const a0=x+q*.624-.111,a1=x+q*.624+.111,yy=y+.754;
  rod(bronze,[a0,yy,z+.425],[a0,yy,z+.443],.017);
  rod(bronze,[a1,yy,z+.425],[a1,yy,z+.443],.017);
  rod(bronze,[a0,yy,z+.445],[a1,yy,z+.445],.015);
 }
 for(const v of [.368,.531,.677]){
  // Not printed: the faint shallow boards follow the recovered timber.
  for(const q of [-1,1])box(sand,x+q*.624,y+v,z+.431,1.084,.008,.003);
 }
 // The same photo atlas slot is printed in a supported frame, not
 // displayed in another electronic monitor. It is an unchanged family asset.
 const photo=new T.Group();
 photo.name='Cadre familial / bois, ferrures et photographie imprimée';
 photo.position.set(x+.505,y+1.430,z+FAMILY_PRINT.zOffset);
 photo.rotation.x=FAMILY_PRINT.tilt;stage.add(photo);
 const rails=new Assembly(),print=FAMILY_PRINT;
 function photoPart(material,at,size){
  rails.add(unit,material,matrix(at,[0,0,0],size),false);
 }
 photoPart(oak,[0,0,-.041],[.887,.622,.073]);
 photoPart(graphite,[0,0,-.005],[.753,.476,.016]);
 for(const s of [-1,1]){
  photoPart(oak,[s*.416,0,.002],[.091,.617,print.depth]);
  photoPart(oak,[0,s*.269,.002],[.768,.079,print.depth]);
  photoPart(bronze,[s*.373,0,.041],[.016,.479,.022]);
  for(const u of [-1,1]){
   photoPart(bronze,[s*.408,u*.275,.044],[.082,.071,.036]);
   photoPart(steel,[s*.411,u*.276,.064],[.019,.018,.012]);
  }
 }
 for(const row of rails.build(photo))geo.push(row.geometry);
 for(const item of rails.items)if(item.geometry!==unit)item.geometry.dispose();
 const printGeo=new T.PlaneGeometry(print.width,print.height);geo.push(printGeo);
 const printMat=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false});mats.push(printMat);
 const picture=new T.Mesh(printGeo,printMat);picture.name='Photographie familiale';
 picture.position.z=.036;picture.visible=false;photo.add(picture);
 displays.push({screen:picture,mat:printMat,kind:'static'});
 const glaze=new T.MeshStandardMaterial({color:0xe8c2ac,metalness:.15,roughness:.27,opacity:.08,transparent:true,depthWrite:false,forceSinglePass:true});
 mats.push(glaze);
 const glass=new T.Mesh(printGeo,glaze);glass.name='Verre du cadre des souvenirs';glass.position.z=.038;photo.add(glass);
 for(const side of [-1,1]){
  const hx=x+.505+side*.327;
  rod(bronze,[hx,y+1.47,z-.245],[hx,y+1.123,z-.379],.027);
  box(oak,hx,y+1.128,z-.333,.148,.025,.166);
 }
 // Closed notebook and two short drawing pencils, in the clear strip behind
 // the protective table lip, adjacent to the worn paper.
 const nx=x-.28,nz=z-.225;
 box(oak,nx,y+1.143,nz,.43,.048,.3,.04);
 box(sand,nx,y+1.17,nz+.012,.394,.021,.285,.04);
 box(bronze,nx-.078,y+1.184,nz+.068,.033,.011,.133,.05);
 for(const j of [0,1]){
  const u=x-.68+j*.116,v=z-.189+j*.039,at=y+1.146;
  rod(j===0?pink:loden,[u,at,v],[u+.17,at,v+.081],.012);
  rod(sand,[u+.17,at,v+.081],[u+.192,at,v+.092],.009);
 }
 // A small cloth mascot and four colour highlights belong to the family, not the equipment.
 const tx=x-.73,tz=z+.16;
 for(const q of [-1,1]){
  ball(fabric,[tx+q*.122,y+1.48,tz],[.078,.081,.05]);
  ball(fabric,[tx+q*.12,y+1.18,tz+.029],[.098,.072,.097]);
  ball(fabric,[tx+q*.146,y+1.30,tz+.01],[.069,.093,.069]);
 }
 ball(fabric,[tx,y+1.298,tz],[.12,.154,.105]);
 ball(fabric,[tx,y+1.462,tz],[.119,.10,.092]);
 ball(sand,[tx,y+1.433,tz+.071],[.067,.056,.04]);
 for(const q of [-1,1])ball(graphite,[tx+q*.044,y+1.474,tz+.080],[.014,.016,.012]);
 const paper=familyDrawingGeometry(T);geo.push(paper);
 const paint=document.createElement('canvas');paint.width=256;paint.height=176;
 const ctx=paint.getContext('2d');ctx.fillStyle='#ddcaaa';ctx.fillRect(0,0,256,176);
 ctx.lineWidth=4;ctx.lineCap='round';
 for(const [i,c] of ['#5b373e','#32476d','#a45475','#386482'].entries()){
  const x=52+i*48,y=i>1?84:66;ctx.strokeStyle=c;
  ctx.beginPath();ctx.arc(x,y-15,i>1?10:12,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();ctx.moveTo(x,y-1);ctx.lineTo(x,y+24);ctx.moveTo(x-14,y+11);ctx.lineTo(x+15,y+9);ctx.moveTo(x,y+24);ctx.lineTo(x-11,y+45);ctx.moveTo(x,y+24);ctx.lineTo(x+9,y+44);ctx.stroke();
 }
 const art=new T.CanvasTexture(paint);textures.push(art);art.colorSpace=T.SRGBColorSpace;
 const paperM=new T.MeshStandardMaterial({map:art,roughness:.92});mats.push(paperM);
 const drawing=new T.Mesh(paper,paperM);drawing.position.set(x-.12,y+1.126,z+.206);drawing.rotation.set(-Math.PI/2,0,.14);drawing.name='Portrait dessiné des quatre enfants';stage.add(drawing);
 // Interior ribs sit below the existing roof. Living growth remains in the overgrown far edges, not across the path.
 for(const side of [-1,1]){
  const bx=-25+side*22.2;
  for(let i=0;i<5;i++){
   const zz=-120.50+i*3.89;
   rod(graphite,[bx,33.8,zz],[bx-side*5.0,39.58,zz],.12);
   rod(steel,[bx-side*5.0,39.58,zz],[-25,40.31,zz],.085);
   box(bronze,bx-side*2.85,37.28,zz,.42,.18,.48);
   const v1=33.33+(i%2)*.22;
   for(let j=0;j<4;j++){
    const u=j/3,px=bx+Math.sin(i*3.8+j*.9)*.39; 
    rod(moss,[px,v1-u*2.68,zz],[px+.29*Math.sin(j),v1-(u+.28)*2.68,zz+.14],.025);
    for(const dir of [-1,1])ball((i+j)%5===0?pink:loden,[px+dir*.25,v1-u*2.68,zz+.13],[.28,.092,.13]);
   }
  }
 }
 a.build(stage);for(const q of a.items)q.geometry.dispose();geo.push(...a.meshes.map(o=>o.geometry));
 const sideLights=[light(-36,32.8,-116.2,0xff89bd,0,16),light(-13.95,32.8,-116.2,0x77caff,0,16)];
 let loaded=false,disposed=false,at=-1,lastActive=false,seen=false;
 // Existing physical steel scan is shared with the memory-frame hardware only.
 // Domestic wood, printed photo, child silhouettes and all reveal timing stay.
 function applyEquipmentSurface(surface){
  if(disposed||!surface?.map)return false;
  for(const [mat,color,normal,rough] of [[steel,0x9fb3bb,.35,.72],[graphite,0x71899a,.30,.68],[bronze,0xc6a085,.27,.68]]){
   mat.map=surface.map;mat.normalMap=surface.normalMap||null;mat.roughnessMap=surface.roughnessMap||null;
   mat.color.setHex(color);mat.normalScale.set(normal,normal);mat.roughness=rough;mat.needsUpdate=true;
  }
  return true;
 }

 const ready=new T.TextureLoader().loadAsync(new URL(MEMORY_TEXTURE,import.meta.url).href).then(src=>{
  if(disposed){src.dispose();return;}
  textures.push(src);src.colorSpace=T.SRGBColorSpace;
  for(const {screen,mat,kind} of displays){
   const t=src.clone();textures.push(t);t.colorSpace=T.SRGBColorSpace;
   t.repeat.set(.494,.494);
   t.offset.set(kind==='parent'||kind==='bleu'?.503:.003,kind==='parent'||kind==='static'?.503:.003);
   t.needsUpdate=true;mat.map=t;mat.needsUpdate=true;screen.visible=kind==='static';
  }
  loaded=true;
 }).catch(()=>{});
 function update(dt,active,done,timeline=null){
  seen=!!done;
  if(active&&!lastActive)at=0;
  if(active&&at>=0)at=Number.isFinite(timeline)?timeline:at+Math.max(0,dt);
  if(!active&&!done)at=-1;
  lastActive=active;
  for(const [i,{screen,mat,kind}] of displays.entries()){
   if(kind==='static')continue;
   const alpha=kind==='parent'
    ?active?ease(.25,1.8,at)*(1-ease(12.9,16.9,at))*.94:0
    :active?ease(PANE_REVEALS[i],PANE_REVEALS[i]+3,at)*.87:seen?.43:0;
   screen.visible=loaded&&alpha>.009;mat.opacity=alpha;
   if(kind==='rose'||kind==='bleu')mat.color.setHex(kind==='rose'?0xffc7de:0xbacfff);
   if(i>0)sideLights[i-1].intensity=alpha*(compact?17:24);
  }
 }
 return{ready,update,applyEquipmentSurface,stats:()=>({loaded,phase:familyPhase(at,seen),visible:displays.filter(d=>d.screen.visible).map(d=>d.kind),batches:a.meshes.length}),dispose(){
  disposed=true;stage.removeFromParent();for(const t of textures)t.dispose();for(const m of mats)m.dispose();for(const g of geo)g.dispose();
 }};
}
