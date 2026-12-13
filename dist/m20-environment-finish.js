import {strataNoise} from './campaign-massif-sculpt.js?v=cretes-1';
import {hardwareDisplayAtlas,hardwareAtlasUV} from './hardware-display.js';
const unit=x=>Math.max(0,Math.min(1,x));

export function buildVeilleFloor(T,r,profile,{compact=false}={}){
 const g=new T.PlaneGeometry(r.w,r.d,compact?9:15,compact?9:15);
 const p=g.attributes.position,uv=g.attributes.uv,colors=[];
 const isExterior=r.id==='sector-0'||r.id==='sector-6'||r.id==='sector-8';
 for(let i=0;i<p.count;i++){
  const u=p.getX(i),v=p.getY(i),x=r.x+u,z=r.z-v;
  // Microaggregate stays at metre scale; the concrete pour and wear do not
  // follow the repeating UV footprint. Existing surfaces stay at the same grade.
  const a=strataNoise(x,z,isExterior?10:7.8,490),b=strataNoise(x+.42*z,z,4.1,503);
  const c=strataNoise(x,z,19.5,524),border=Math.min(r.w*.5-Math.abs(u),r.d*.5-Math.abs(v));
  const along=Math.exp(-((u*.13+(c-.5)*.51)**2));
  const dirt=unit(1.0-border*.67)*(.21+b*.31);
  const tone=.79+a*.17+b*.10+c*.12+along*.063-dirt*.10;
  colors.push(tone+.023*(c-.5),tone,tone+(.5-c)*.05);
  uv.setXY(i,u/profile.tile+(c-.5)*.32+(a-.5)*.16,v/profile.tile+(b-.5)*.29);
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));return g;
}

export function createVeilleDisplays(T,mesh){
 const atlas=hardwareDisplayAtlas(T);
 const mat=new T.MeshBasicMaterial({name:'Veille / instrumentation JANUS',map:atlas,toneMapped:false,color:atlas?0xffffff:0x68898e});
 const built=[];
 return {
  face(kind,x,y,z,w,h,yaw=0){
   const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv;
   if(atlas)for(let i=0;i<uv.count;i++)uv.setXY(i,...hardwareAtlasUV(kind,uv.getX(i),uv.getY(i)));
   const o=mesh(g,mat,x,y,z);o.rotation.y=yaw;o.name='Instrument de Veille / '+kind;
   o.userData.noWorldShadow=true;built.push(o);return o;
  },
  count:()=>built.length,
  dispose(){for(const o of built){o.removeFromParent();o.geometry.dispose();}mat.dispose();},
 };
}

// Sand-blasted gasket line between screen glass and brushed metal. Outer
// strips sit outside the active face, so never paint over the interface.
export function renderSilverBezel(box,x,y,z,w,h,{edge=.047,depth=.038}={}){
 const gap=.012,outerW=w+2*(edge+gap),outerH=h+2*(edge+gap);
 for(const d of [-1,1]){
  box(x+d*(w*.5+gap+edge*.5),y,z,edge,outerH,depth,'brushedSilver');
  box(x,y+d*(h*.5+gap+edge*.5),z,w+gap*2,edge,depth,'brushedSilver');
 }
 return {outerW,outerH};
}

// Four legacy placeholder cubes on the terrace become real maintenance
// stations. Every part remains inside the bounding box already used in play.
export function renderTerraceFieldKit(p,{box,cyl,beam,display,compact=false}){
 if(p.material!=='gate'||!p.id.startsWith('prop-8-'))return false;
 const west=p.x<105,north=p.z>-132,x=p.x,y=p.y,z=p.z,turn=north?-1:1;
 const B=(u,v,n,w,h,d,m)=>box(x+u*turn,y+v,z+n*turn,w,h,d,m);
 const C=(u,v,n,r,h,m)=>cyl(x+u*turn,y+v,z+n*turn,r,h,m);
 const coord=([u,v,n])=>[x+u*turn,y+v,z+n*turn];
 const rail=(a,b,t,m='steel')=>beam(coord(a),coord(b),t,m,'cyl');
 const screen=(kind,u,v,n,w,h)=>display.face(kind,...coord([u,v,n]),w,h,north?Math.PI:0);
 B(0,.15,0,3.37,.30,2.52,'bunker');
 for(const u of [-1.34,1.34])for(const v of [-.90,.90])C(u,.322,v,.11,.08,'steel');
 B(0,1.06,0,2.81,1.48,1.79,west?(north?'ivory':'aegis'):(north?'bluePanel':'dark'));
 B(0,1.90,-.08,2.88,.185,1.87,'dark');
 B(0,2.009,-.08,2.89,.044,1.88,'brushedSilver');
 B(0,2.111,-.54,2.98,.171,.96,'dark');
 B(0,2.219,-.54,2.99,.048,.97,'brushedSilver');
 B(0,2.224,-.065,2.95,.055,.036,'brushedSilver');
 for(const u of [-1.30,1.30]){
  B(u,1.01,.92,.19,1.33,.16,'steel');B(u,1.76,.97,.18,.12,.17,'rust');
  rail([u,1.86,.78],[u,2.14,-.11],.082);
  for(const v of [.55,1.61])B(u,v,1.015,.082,.062,.025,'steel');
 }
 if(west){
  // The larger screen is a recessed topographical station, not an illuminated sign.
  B(-.27,1.42,.952,1.85,.89,.105,'dark');
  screen(north?'console':'relay',-.27,1.42,1.011,1.69,.75);
  renderSilverBezel(B,-.27,1.42,1.016,1.69,.75,{edge:.049});
  B(-.27,.91,1.02,1.86,.071,.32,'steel');
  for(let i=0;i<9;i++)B(-1.015+i*.16,.959,1.072,.098,.019,.106,'rubber');
  B(1.01,1.34,.953,.54,.79,.092,'aegis');
  rail([1.13,1.70,.96],[1.13,1.70,1.14],.072,'rubber');
  for(let i=0;i<5;i++)B(.98,1.12-i*.105,1.011,.36,.038,.034,'steel');
  for(const u of [-.20,.32])C(u,2.45,-.58,.052,.56,'steel');
  rail([-.39,2.61,-.58],[.51,2.61,-.58],.048);
 }else{
  B(.44,1.48,.950,1.36,.70,.108,'dark');
  screen(north?'lab':'data',.44,1.48,1.012,1.23,.57);
  renderSilverBezel(B,.44,1.48,1.017,1.23,.57,{edge:.040});
  for(const u of [-1.02,-.51]){
   B(u,1.08,.966,.39,1.15,.10,'bluePanel');
   rail([u-.12,.49,1.05],[u-.12,1.61,1.05],.066,'rubber');
   for(let i=0;i<(compact?6:9);i++)B(u,.57+i*.09,1.034,.23,.043,.039,'steel');
  }
  for(const u of [.22,.46,.70])B(u,.89,.955,.111,.065,.09,u>.5?'warm':'aegis');
  rail([-.53,2.20,-.61],[-.53,2.68,-.61],.080);
  rail([-.78,2.53,-.60],[-.28,2.53,-.60],.052);
 }
 // The outlets lead to the base rather than dangling behind the equipment.
 for(const u of [-.76,.79]){
  rail([u,.35,-.73],[u,.35,-1.15],.082,'copper');
  rail([u,.35,-1.15],[u,1.13,-1.15],.082,'cable');
 }
 return true;
}

// Inspection panels work with the existing roof and ribs. Both recessed faces
// and fixtures remain above the occupied volume and away from the door lintels.
export function renderVeilleRoofServices(room,{box,compact=false}){
 const r=room,i=Number(r.id.split('-')[1]);
 const palette={1:['ivory','warm',.74],2:['steel','blue',1.18],4:['bluePanel','blue',.92],5:['bunker','warm',.81]}[i];
 if(!palette)return 0; // the PINK crown and the separation vault are bespoke
 const [panel,hue,w]=palette, y=r.height+r.h, xs=[-9.15,9.15];
 const rows=i===2?[-11.55,-4.5,4.0,11.44]:[-10.25,-3.95,6.20,11.70];
 let count=0;
 for(const [j,z] of rows.entries()){
  const x=r.x+xs[j%2],cz=r.z+z,uv=y-.30;
  box(x,uv+.12,cz,w+.26,.33,1.81,'dark');
  box(x,uv-.052,cz,w+.08,.105,1.67,panel);
  for(const s of [-1,1]){
   box(x+w*.5*s,uv-.116,cz,.035,.055,1.61,'steel');
   box(x,uv-.116,cz+.76*s,w,.055,.034,'steel');
  }
  for(let n=0;n<(compact?7:11);n++){
   const k=cz-.68+n*(compact?.22:.132);
   box(x,uv-.125,k,w*.72,.017,.041,'dark');
  }
  box(x+w*.27,uv-.137,cz-.50,.056,.013,.105,hue);
  count++;
 }
 return count;
}

// Bent leaves with a raised midrib, woody nodes and sparse dry tips. Built in
// one batch so the two little gardens are not dozens of draw calls.
export function buildVeillePlanterFoliage(T,places,{compact=false}={}){
 const positions=[],colors=[];
 const E=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),tone=new T.Color();
 function tri(a,b,c,hex,lift=1){tone.setHex(hex).multiplyScalar(lift);positions.push(...a,...b,...c);for(let i=0;i<3;i++)colors.push(tone.r,tone.g,tone.b);}
 function lea(p,yaw,u,v,du,dv,rise,w,seed,dried){
  const c=Math.cos(yaw),s=Math.sin(yaw),D=Math.hypot(du,dv)||1,hx=-dv/D*w,hz=du/D*w;
  const cv=(x,y,z)=>[p.x+x*c+z*s,p.y+y,p.z+z*c-x*s];
  const a=cv(u,.37,v),b=cv(u+du*.58-hx,.37+rise*.78,v+dv*.58-hz),e=cv(u+du*.59+hx,.37+rise*.73,v+dv*.59+hz);
  const mid=cv(u+du*.57,.39+rise*.77,v+dv*.57),tip=cv(u+du,.37+rise,v+dv);
  const warm=seed%5===0,green=dried?0x9b8859:warm?0x64865b:seed%3===0?0x4a6b47:0x738a56;
  tri(a,b,mid,green,.88);tri(b,tip,mid,green,1.11);tri(a,mid,e,green,.78);tri(mid,tip,e,green,.96);
  tri(E(a,b,.06),mid,E(mid,e,.075),dried?0xc1ac77:0x8eaa6a,1);
 }
 for(const r of places){
  const p=r.models.find(m=>m.name==='bac');if(!p)continue;
  const K=compact?62:93;
  for(let i=0;i<K;i++){
   const u=1.09*Math.sin(i*37.31+.3),v=.19*Math.sin(i*52.71),a=i*2.381+dMath(i);
   const tall=.085+.29*((.5+.5*Math.sin(i*7.213))**.81);
   const spread=.066+.049*(.5+.5*Math.cos(i*13.7));
   lea(p,r.yaw,u,v,spread*Math.cos(a),spread*.63*Math.sin(a),tall,.014+.013*(i%4)/3,i,i%10===0);
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g;
}
const dMath=i=>.39*Math.sin(i*12.23);

// Matte wall washers bolted to real enclosing wall faces. They illuminate the
// furnishings at working height; the overhead lamps don't have to brighten the
// entire room, and the light source isn't left floating above the path.
export function renderVeilleInteriorWash(rooms,walls,{box,light}){
 const tones={1:['warm',0xffc28c],2:['blue',0x9bdcff],3:['pink',0xe8a4c4],4:['blue',0x9fcddd],5:['warm',0xffcf9c],7:['pink',0xecacc8]};
 let count=0;
 for(const r of rooms){
  const i=+r.id.split('-')[1],[material,color]=tones[i]??[];
  if(!material)continue;
  const list=walls.filter(w=>w.id.startsWith('wall-'+i+'-')&&w.w<w.d);
  for(const w of list){
   const face=Math.sign(r.x-w.x)||1,z=w.z+(w.z>r.z?-1.60:1.55),y=w.y+2.84,x=w.x+face*w.w*.5;
   box(x+face*.070,y,z,.155,.31,1.30,'dark');
   box(x+face*.136,y-.085,z,.12,.038,1.07,material);
   box(x+face*.143,y+.106,z,.21,.067,1.23,'steel');
   for(const u of [-.61,.61])box(x+face*.086,y,z+u,.156,.23,.074,'steel');
   light(x+face*.59,y-.25,z,color,i===5?16:21,10.5);
   count++;
  }
 }
 return count;
}
