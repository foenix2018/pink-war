import {shadowOverlay} from './shadow-reach-policy.js';
import {getShadowMode,shadowAppearance} from './shadow-options.js';
import {CORRIDOR_SURFACES} from './m16-corridor-finish-plan.js?v=m16-escape-1';

const clamp=(v,l=0,h=1)=>Math.min(h,Math.max(l,v));
function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296;};}
function hash(x,y){
 let h=Math.imul(x^0x1097,374761393)+Math.imul(y^0x4017,668265263)|0;
 h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;
}
const smooth=t=>t*t*(3-2*t);
function noise(x,y){
 const i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j);
 return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v;
}
export function attachCorridorFinish(T,{root,mesh,box,compact=false,renderer=null,customSurfaceIds=[]}){
 const owned=[],keep=o=>{owned.push(o);return o;},stat={surfaces:0,wallContacts:0,shadowOn:true};
 const shadowMeshes=[],baseOpacities=new Map();let mode=null;
 let detailLight,goal,activeFixture='',lastMap=-Infinity;
 function texture(w,h,paint,linear=false){
  const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);
  const a=keep(new T.CanvasTexture(c));if(!linear)a.colorSpace=T.SRGBColorSpace;a.anisotropy=compact?2:6;return a;
 }
 const bump=texture(compact?80:192,compact?80:192,(g,w,h)=>{
  const data=g.createImageData(w,h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const k=(j*w+i)*4,u=i/w*8,v=j/h*8,n=127+38*(noise(u*2,v*2)-.5)+36*(hash(i,j)-.5);
   data.data[k]=data.data[k+1]=data.data[k+2]=n;data.data[k+3]=255;
  }
  g.putImageData(data,0,0);
 },true);bump.wrapS=bump.wrapT=T.RepeatWrapping;bump.repeat.set(5,9);
 const rough=texture(88,88,(g,w,h)=>{
  const data=g.createImageData(w,h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=(j*w+i)*4;data.data[k]=data.data[k+1]=data.data[k+2]=180+40*noise(i*.091,j*.088)+26*hash(i+13,j);data.data[k+3]=255;}
  g.putImageData(data,0,0);
 },true);rough.wrapS=rough.wrapT=T.RepeatWrapping;rough.repeat.set(3.1,5.1);
 const makeShadowMaterial=map=>keep(shadowOverlay(new T.MeshBasicMaterial({map,transparent:true,opacity:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,toneMapped:false})));
 function wallShadow(s,sgn,start,reverse){
  return texture(compact?215:390,96,(g,w,h)=>{
   const data=g.createImageData(w,h),len=s.max-start;
   const piped=s.id==='medical'||s.id==='memoires'||sgn===-1;
   const conduit=s.id==='medical'?[3.09,3.28]:s.id==='memoires'?[3.23,3.46]:[3.18,3.42];
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const u=i/(w-1),along=start+(reverse?1-u:u)*len,y=(1-j/(h-1))*4.40,k=(j*w+i)*4;
    const foot=.51*Math.exp(-y/.32),cap=.39*Math.exp(-(4.40-y)/.28);
    let stanchion=0,pipe=0;
    for(const z of s.ribs){
     const x=along-z;
     // Eccentric penumbra behind the steel posts is stronger near their floor brackets.
     stanchion=Math.max(stanchion,.48*Math.exp(-((x+.10)**2)/.027)*(.68+.32*Math.exp(-y/.60)));
    }
    if(piped)for(const p of conduit)pipe=Math.max(pipe,.21*Math.exp(-((y-p)**2)/.012));
    const a=clamp(foot+cap+stanchion+pipe,0,.72);
    data.data[k]=8;data.data[k+1]=8;data.data[k+2]=12;data.data[k+3]=255*a;
   }
   g.putImageData(data,0,0);
  });
 }
 function plane(name,m,x,y,z,w,h,rx=0,ry=0){
  const o=mesh(keep(new T.PlaneGeometry(w,h)),m,x,y,z);o.rotation.set(rx,ry,0);o.receiveShadow=true;o.name=name;return o;
 }
 function floorTexture(s){
  const len=s.max-s.min;
  return texture(compact?230:400,compact?450:860,(g,w,h)=>{
   const d=random(s.seed),data=g.createImageData(w,h);
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const u=i/w*s.width,v=j/h*len,k=(j*w+i)*4,ux=u+s.seed*.317,vx=v+s.seed*.111;
    const wet=noise(ux*.70,vx*.41),cloud=noise(ux*1.14,vx*.94),mid=noise(ux*5.2,vx*3.8),grain=hash(i+311*s.seed,j+7);
    // Mineral aggregate, hydration mottling and a darker worn traffic line in the middle.
    const wear=Math.pow(Math.abs(i/w-.5)*2,1.9),base=94+18*(wet-.44)+17*(cloud-.5)+13*(mid-.5)+23*(grain-.5)+8*wear;
    data.data[k]=base*s.tint[0];data.data[k+1]=base*s.tint[1];data.data[k+2]=base*s.tint[2];data.data[k+3]=255;
   }
   g.putImageData(data,0,0);
   // Saw-cuts, aggregate chip-outs along the uneven joint and edges.
   const joints=[.142,.333,.516,.747,.894];
   for(const [k,t] of (len<7?[.53]:joints).entries()){
    const y=h*t,xs=(k%3-1)*.012*h,off=s.seed%3*3;
    g.strokeStyle='#282c31a4';g.lineWidth=Math.max(1.05,w*.0038);
    g.beginPath();g.moveTo(0,y+xs);g.bezierCurveTo(w*.37,y+off,w*.68,y-off,w,y-xs);g.stroke();
    g.strokeStyle='#c2b9a663';g.lineWidth=1;g.beginPath();g.moveTo(0,y+xs+1.6);g.bezierCurveTo(w*.37,y+off+1.6,w*.68,y-off+1.6,w,y-xs+1.6);g.stroke();
    for(let i=0;i<42;i++){
     const x=d()*w, u=x/w, v=y+(1-2*u)*xs+(d()-.5)*3.2;
     g.fillStyle=i%4?'#45484b74':'#c3b39c80';
     g.fillRect(x,v,.8+d()*2.2,.7+d()*1.5);
    }
   }
   for(let j=0;j<90;j++){
    const x=d()*w,y=d()*h,r=4+d()*48,g1=g.createRadialGradient(x,y,0,x,y,r);
    g1.addColorStop(0,j%8===0?'#523f2f50':'#25262c45');g1.addColorStop(1,'#34393e00');
    g.fillStyle=g1;g.fillRect(x-r,y-r,2*r,2*r);
   }
   for(let j=0;j<950;j++){
    const x=d()*w,y=d()*h,r=d();if(r>.61&&d()<.34)continue;
    g.fillStyle=j%4?'#3e424b5e':'#c6c1b86d';g.fillRect(x,y,.4+d()*2.2,.5+d()*1.43);
   }
  });
 }
 // Corridor lighting is deliberately separate from concrete albedo. Contacts remain readable at low graphic quality.
 function floorShadow(s){
  const len=s.max-s.min;
  return texture(128,compact?270:470,(g,w,h)=>{
   const data=g.createImageData(w,h),h0=s.lightHeight-12;
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const along=s.min+j/(h-1)*len,cross=(i/(w-1)-.5)*s.width*(s.axis==='x'?-1:1),k=(j*w+i)*4;
    const edge=s.width*.5-Math.abs(cross);
    // Gradient at physical wall footings rather than a uniform dark overlay in the walkthrough.
    const wall=along<(s.wallFrom?.[Math.sign(cross)]??s.min)?0:.56*Math.exp(-Math.max(0,edge)/.54);
    let bases=0,ribs=0;
    for(const z of s.ribs){
     const u=along-z,v=Math.max(0,Math.abs(cross)-(s.width/2-.62));
     bases=Math.max(bases,.40*Math.exp(-(u*u/.085+(v-.41)**2/.125)));
     // Beam sits above the lens but catches cross-light from adjacent lights across the aisle, not a pure black line.
     if(Math.abs(u)<1.9){const streak=.127*Math.exp(-((u+.095*cross)**2)/.065),breakup=clamp(.65+.4*noise(along*.34,cross*.44));ribs=Math.max(ribs,streak*breakup);}
    }
    const nearest=s.fixtures.reduce((a,b)=>Math.min(a,Math.abs(along-b)),20);
    const falloff=clamp((nearest-.67)/(h0*.69))*(.18+.15*Math.pow(Math.abs(cross)*2/s.width,1.34));
    const a=clamp(wall+bases+ribs+falloff,0,.72);
    data.data[k]=9;data.data[k+1]=10;data.data[k+2]=14;data.data[k+3]=Math.round(255*a);
   }
   g.putImageData(data,0,0);
  });
 }
 for(const s of CORRIDOR_SURFACES){
  const swap=s.axis==='x',len=s.max-s.min,avg=(s.min+s.max)*.5,
  x=swap?avg:s.center,z=swap?s.center:avg;
  if(!customSurfaceIds.includes(s.id)){
   const m=keep(new T.MeshStandardMaterial({color:0xffffff,map:floorTexture(s),roughness:.98,roughnessMap:rough,metalness:.007,bumpMap:compact?null:bump,bumpScale:.127}));
   // Local U follows cross direction and V follows length. Rotation preserves 1:1 authored meters.
   const g=plane('N16 | béton brut '+s.id,m,x,12.075,z,s.width,len,-Math.PI/2);
   if(swap)g.rotateZ(Math.PI/2);
  }
  // V=1 is the low end of the span in both directions.
  const sm=plane('N16 | contacts de sol '+s.id,makeShadowMaterial(floorShadow(s)),x,12.082,z,s.width,len,-Math.PI/2);
  if(swap)sm.rotateZ(Math.PI/2);
  shadowMeshes.push(sm);stat.surfaces++;
  for(const sgn of [-1,1]){
   if(s.openSide===sgn)continue;
   const start=s.wallFrom?.[sgn]??s.min,at=(start+s.max)*.5;
   const c=s.center+sgn*s.wallInner;
   const reverse=swap?sgn>0:sgn<0;
   const shade=makeShadowMaterial(wallShadow(s,sgn,start,reverse));
   const o=plane('N16 | paroi ombrée '+s.id,shade,swap?at:c,14.22,swap?c:at,s.max-start,4.40,0,swap?(sgn<0?0:Math.PI):(sgn<0?Math.PI/2:-Math.PI/2));
   shadowMeshes.push(o);stat.wallContacts++;
  }
  if(s.drain){
   const side=s.id==='medical'?-1:1,c=s.center+side*3.93;
   const t=(u,y,v,w,h,d,m)=>swap?box(u,y,v,d,h,w,m):box(v,y,u,w,h,d,m);
   t(avg,12.077,c,.165,.014,len-.34,'dark');
   for(let j=0;j<Math.ceil(len/2.5);j++){
    const u=s.min+.74+2.5*j;if(u>s.max-.48)continue;
    t(u,12.088,c,.191,.022,.47,'steel');
    for(let i=0;i<6;i++)t(u+(i-2.5)*.064,12.101,c,.119,.006,.014,'dark');
   }
  }
 }
 // The real lamp nearest the player is the only interior lamp with a dynamic shadow map.
 // Contact shading above is still available in the reduced profile, without a second shadow pass.
 function install(){
  if(detailLight||compact||!T.SpotLight)return;
  detailLight=new T.SpotLight(0xffe6d5,0,11.1,Math.PI*.395,.65,2);detailLight.name='N16 | ombre des luminaires intérieurs';
  goal=new T.Object3D();root.add(detailLight,goal);detailLight.target=goal;
  const style=shadowAppearance();detailLight.shadow.intensity=style.intensity;detailLight.shadow.autoUpdate=false;detailLight.shadow.mapSize.set(512,512);detailLight.shadow.camera.near=.23;detailLight.shadow.camera.far=11.2;
  detailLight.shadow.bias=-.00015;detailLight.shadow.normalBias=.036;detailLight.shadow.radius=style.radius;
 }
 function setShadows(enabled){
  stat.shadowOn=!!enabled;for(const m of shadowMeshes)m.visible=stat.shadowOn;
  if(detailLight&&!stat.shadowOn){detailLight.intensity=0;detailLight.castShadow=false;activeFixture='';}
 }
 function update(t,player,shadowsEnabled){
  if(typeof shadowsEnabled==='boolean'&&shadowsEnabled!==stat.shadowOn)setShadows(shadowsEnabled);
  if(mode!==getShadowMode()){
   if(detailLight)activeFixture="";
   mode=getShadowMode();
   for(const mesh of shadowMeshes){
    const mat=mesh.material;
    if(!baseOpacities.has(mat))baseOpacities.set(mat,mat.opacity);
    mat.opacity=Math.min(.72,baseOpacities.get(mat)*(mode==='realistic'?1.72:1));
   }
   if(detailLight){const style=shadowAppearance();detailLight.shadow.radius=style.radius;detailLight.shadow.intensity=style.intensity;}
  }
  if(!stat.shadowOn||compact||!player)return;
  const mapsAllowed=!renderer||renderer.shadowMap?.enabled!==false&&!renderer.frameBudget?.stats?.().shadowsSuppressed;
  if(!mapsAllowed){if(detailLight){detailLight.intensity=0;detailLight.castShadow=false;activeFixture='';}return;}
  const {x,z}=player;if(!Number.isFinite(x)||!Number.isFinite(z))return;
  const list=[];
  for(const s of CORRIDOR_SURFACES){
   const swap=s.axis==='x',along=swap?x:z,cross=swap?z:x;
   if(along<s.min-.85||along>s.max+.85||Math.abs(cross-s.center)>s.width*.5+.28)continue;
   for(const [j,l] of s.fixtures.entries())list.push({s,j,l,d:Math.abs(l-along)});
  }
  list.sort((a,b)=>a.d-b.d);const a=list[0];
  if(!a){if(detailLight){detailLight.intensity=0;detailLight.castShadow=false;}activeFixture='';return;}
  install();if(!detailLight)return;
  const key=a.s.id+'-'+a.j;
  const refresh=activeFixture!==key||t<lastMap||t-lastMap>.24;
  if(refresh){lastMap=t;detailLight.shadow.needsUpdate=true;if(renderer?.shadowMap)renderer.shadowMap.needsUpdate=true;}
  if(activeFixture===key)return;activeFixture=key;
  const {s,l,j}=a,swap=s.axis==='x',warm=s.warm(j);
  detailLight.position.set(swap?l:s.center,s.lightHeight,swap?s.center:l);
  goal.position.set(swap?l+.49:s.center+.12,12.00,swap?s.center+.12:l+.49);
  goal.updateMatrixWorld(true);
  detailLight.color.setHex(warm?0xffd3aa:0xcae8ff);
  detailLight.castShadow=true;detailLight.intensity=91;detailLight.shadow.needsUpdate=true;
 }
 return {update,setShadows,stats:()=>({...stat,dynamic:!!detailLight?.castShadow,shadowMapReady:!!detailLight?.shadow.map}),dispose(){detailLight?.shadow.dispose();detailLight?.removeFromParent();goal?.removeFromParent();for(const o of owned)o.dispose();}};
}
