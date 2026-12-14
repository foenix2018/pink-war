import {cutJanusRect} from './m08-junctions.js';

export const JANUS_LAB_VENTS=Object.freeze([
 {x:15.49,z:-2.06,tag:'filtration ouest A'}, {x:15.49,z:2.06,tag:'filtration ouest B'},
 {x:24.51,z:-2.06,tag:'filtration est A'}, {x:24.51,z:2.06,tag:'filtration est B'},
 {x:-2.92,z:1.55,tag:'retour mural'}, {x:37.28,z:7.18,tag:'retour périphérique'}
].map(p=>Object.freeze({...p,x1:p.x-.326,x2:p.x+.326,z1:p.z-1.465,z2:p.z+1.465})));
export const JANUS_LAB_LEDS=Object.freeze([-11.85,-8.15,18.16,21.84].flatMap(z=>[-3.72,-2.14,-.56,.98].map(x=>
 Object.freeze({x,z,len:.69,w:.043})
)));

const LAB_PANEL_X=4.72,LAB_SEAM=.030;
const stable=(i,j)=>{const n=Math.sin(i*53.615+j*19.931+1.53)*19817.389;return n-Math.floor(n);};

export function janusLabPlateLayout(lab){
 const rows=[],panels=[],caps=[];
 const widths=[2.92,2.44,2.44,2.71,2.44];
 const shift=[0,.47,.16,.66,.28,.84];
 for(let row=0,z=lab.z1;z<lab.z2-.001;row++){
  const z2=Math.min(lab.z2,z+widths[row%widths.length]);
  let x=lab.x1,next=Math.min(lab.x2,x+LAB_PANEL_X*(1-shift[row%shift.length]));
  const starts=[];
  for(let col=0;x<lab.x2-.001;col++){
   // Small remainder is kept in the last whole plate, not as a sliver.
   if(lab.x2-next<.62)next=lab.x2;
   const seed=stable(row,col),key=row+':'+col;
   starts.push(x);
   panels.push({key,row,col,x1:x+LAB_SEAM/2,x2:next-LAB_SEAM/2,z1:z+LAB_SEAM/2,z2:z2-LAB_SEAM/2,
    finish:.982+seed*.035,du:seed*.63,dv:stable(col,row)*.57,reverse:(row+col)%3===1});
   x=next;
   next=Math.min(lab.x2,x+LAB_PANEL_X);
  }
  rows.push({row,z1:z,z2,starts});
  z=z2;
 }
 for(const z of [-10.0,20.0])caps.push({x1:lab.x1+.055,x2:lab.x1+.420,z1:z-2.85,z2:z+2.85});
 for(const v of JANUS_LAB_VENTS)for(const d of [-1,1]){
  const z=v.z+d*1.561;
  caps.push({x1:v.x-.435,x2:v.x+.435,z1:z-.081,z2:z+.081});
 }
 return {rows,panels,caps};
}
export function planJanusLabDeck(lab,spine){
 // A metal transition starts on the room side of the door line. There is
 // no slice of the concrete spine left over inside the chamber.
 const plan=janusLabPlateLayout(lab),cut=(r)=>JANUS_LAB_VENTS.reduce((arr,v)=>arr.flatMap(a=>cutJanusRect(a,v)),[r]);
 const bed=cut({x1:lab.x1,x2:lab.x2,z1:lab.z1,z2:lab.z2});
 const metal=plan.panels.flatMap(p=>cut(p).map(r=>({...r,key:p.key,finish:p.finish,du:p.du,dv:p.dv,reverse:p.reverse})));
 return {metal,bed,panelCount:plan.panels.length,caps:plan.caps,outside:spine.flatMap(p=>cutJanusRect(p,lab))};
}

// Cut the underlying asphalt only within this room. Keep every original
// triangle and its UVs outside the cut, including the distant sloping apron.
function clip(points,axis,v,greater){
 const out=[];
 for(let i=0;i<points.length;i++){
  const a=points[i],b=points[(i+1)%points.length];
  const okA=greater?a[axis]>=v:a[axis]<=v,okB=greater?b[axis]>=v:b[axis]<=v;
  if(okA)out.push(a);
  if(okA!==okB){const t=(v-a[axis])/(b[axis]-a[axis]);out.push(a.map((x,j)=>x+(b[j]-x)*t));}
 }
 return out;
}
export function notchJanusPaving(T,paving,lab){
 const old=paving.geometry,pos=old.attributes.position,n=old.attributes.normal,uv=old.attributes.uv,
  index=old.index, count=index?.count??pos.count,p=[],q=[],u=[];
 const vert=k=>{
  const i=index?index.getX(k):k;
  return [pos.getX(i),pos.getY(i),pos.getZ(i),n?.getX(i)??0,n?.getY(i)??1,n?.getZ(i)??0,uv.getX(i),uv.getY(i)];
 };
 const push=stats=>{
  for(let i=1;i+1<stats.length;i++)for(const g of [stats[0],stats[i],stats[i+1]]){
   p.push(g[0],g[1],g[2]);q.push(g[3],g[4],g[5]);u.push(g[6],g[7]);
  }
 };
 for(let i=0;i<count;i+=3){
  const tri=[vert(i),vert(i+1),vert(i+2)],x=tri.map(t=>t[0]),z=tri.map(t=>t[2]);
  if(Math.max(...x)<=lab.x1||Math.min(...x)>=lab.x2||Math.max(...z)<=lab.z1||Math.min(...z)>=lab.z2){push(tri);continue;}
  push(clip(tri,0,lab.x1,false));push(clip(tri,0,lab.x2,true));
  const mid=clip(clip(tri,0,lab.x1,true),0,lab.x2,false);
  push(clip(mid,2,lab.z1,false));push(clip(mid,2,lab.z2,true));
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('normal',new T.Float32BufferAttribute(q,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
 g.computeBoundingSphere();paving.geometry=g;old.dispose();
 return paving;
}

function brushedMaps(T,low){
 const w=low?128:256,h=low?128:256,normal=new Uint8Array(w*h*4),mix=new Uint8Array(w*h*4);
 const waves=[[11,1,.45],[41,0,.26],[19,3,.18],[51,5,.11],[63,1,.13]];
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const z=j/h*Math.PI*2,x=i/w*Math.PI*2;let v=0,dz=0,dx=0;
  for(const [f,g,amp] of waves){
   const t=f*z+g*x+Math.sin(g*z+(g+2)*x)*.58;
   v+=amp*Math.cos(t);
   dz-=amp*Math.sin(t)*(f/28);dx-=amp*Math.sin(t)*(g/37);
  }
  const k=4*(j*w+i);
  normal[k]=128+10*dx;normal[k+1]=128+16*dz;normal[k+2]=253;normal[k+3]=255;
  mix[k]=255;mix[k+1]=176+v*7;mix[k+2]=218;mix[k+3]=255;
 }
 const texture=(bytes,colorSpace)=>{
  const t=new T.DataTexture(bytes,w,h,T.RGBAFormat);
  t.colorSpace=colorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;
  t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=low?2:6;t.needsUpdate=true;return t;
 };
 return [texture(normal,T.NoColorSpace),texture(mix,T.NoColorSpace)];
}

export function createJanusLabMetal(T,{low=false}={}){
 const [normal,rough]=brushedMaps(T,low);
 // Muted neutral overhead reflections, tuned for the interior. No chrome
 // floor and no coloured albedo; the visible pink comes from the core.
 const w=64,h=32,data=new Uint8Array(w*h*4);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const z=(j+.5)/h,y=.5-z,a=(i+.5)/w*Math.PI*2;
  const bank=Math.exp(-(((y-.22)*7)**2))*(.09+.20*Math.abs(Math.cos(a*2))**12);
  const c=Math.min(1,.039+Math.max(0,y)*.52+bank),k=(j*w+i)*4;
  data[k]=255*c;data[k+1]=255*c;data[k+2]=255*c;data[k+3]=255;
 }
 const env=new T.DataTexture(data,w,h,T.RGBAFormat);
 env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.LinearSRGBColorSpace;
 env.minFilter=env.magFilter=T.LinearFilter;env.needsUpdate=true;
 const metal=new T.MeshStandardMaterial({name:'JANUS / inox gris microbrossé',color:0x808080,
  metalness:.77,roughness:.65,envMap:env,envMapIntensity:.85,normalMap:normal,roughnessMap:rough,
  normalScale:new T.Vector2(.18,.20)});
 metal.userData.tile=2.4;
 const lens=new T.MeshStandardMaterial({color:0x93bacb,roughness:.42,metalness:.08,
  emissive:0x90d5f3,emissiveIntensity:1.06});
 const vent=new T.MeshStandardMaterial({color:0x444444,roughness:.77,metalness:.55,envMap:env,envMapIntensity:.42});
 const frame=new T.MeshStandardMaterial({color:0x717171,roughness:.64,metalness:.74,envMap:env,envMapIntensity:.65});
 return {metal,lens,vent,frame,dispose(){for(const o of [normal,rough,env,metal,lens,vent,frame])o.dispose();}};
}

export function renderJanusLabInlays({M,alloy,piece,box,strip,floorRect,low}){
 let slats=0;
 for(const v of JANUS_LAB_VENTS){
  const {x1,x2,z1,z2,x,z}=v;
  // Actual duct and a dark back, below the traversable grating top.
  box(alloy.vent,x1+.014,x2-.014,-.092,-.088,z1+.012,z2-.012);
  for(const t of [x1+.040,x2-.039])piece(alloy.frame,t,-.075,z,.078,.081,z2-z1,.0);
  for(const t of [z1+.038,z2-.038])piece(alloy.frame,x,-.075,t,x2-x1-.156,.081,.076);
  const n=low?14:20;
  for(let i=0;i<n;i++){
   const k=z1+.074+(i+.5)*(z2-z1-.148)/n;
   piece(alloy.frame,x,-.039,k,x2-x1-.152,.045,low?.062:.051);
   slats++;
  }
  for(const sx of [-1,1])for(const sz of [-1,1]){
   const X=x+sx*.279,Z=z+sz*1.418;
   floorRect(alloy.metal,X-.020,X+.020,Z-.022,Z+.022,.009);
  }
  // Tiny paired inspection lamps are fitted to the rim, not suspended over the opening.
  for(const sz of [-1,1])piece(alloy.lens,x,.006,z+sz*1.423,.116,.006,.035);
 }
 for(const l of JANUS_LAB_LEDS){
  floorRect(alloy.frame,l.x-l.len/2-.046,l.x+l.len/2+.046,l.z-.057,l.z+.057,.009);
  floorRect(alloy.vent,l.x-l.len/2-.012,l.x+l.len/2+.012,l.z-.038,l.z+.038,.011);
  floorRect(alloy.lens,l.x-l.len/2,l.x+l.len/2,l.z-l.w/2,l.z+l.w/2,.014);
 }
 return {vents:JANUS_LAB_VENTS.length,slats,leds:JANUS_LAB_LEDS.length,alloy:'gris microbrossé'};
}

export function renderJanusLabJunctionPlates(deck,{alloy,floorRect,low}){
 for(const [i,p] of deck.caps.entries()){
  const a=i<2,midX=(p.x1+p.x2)/2,midZ=(p.z1+p.z2)/2;
  floorRect(alloy.vent,p.x1-.012,p.x2+.012,p.z1-.012,p.z2+.012,.009);
  floorRect(alloy.frame,p.x1,p.x2,p.z1,p.z2,.011);
  if(a){
   for(const x of [p.x1+.092,p.x2-.092])floorRect(alloy.metal,x-.025,x+.025,p.z1+.065,p.z2-.065,.0125);
   for(let z=p.z1+.19;z<p.z2-.15;z+=low?1.13:.76)for(const x of [p.x1+.074,p.x2-.074]){
    floorRect(alloy.vent,x-.025,x+.025,z-.027,z+.027,.014);
    floorRect(alloy.metal,x-.012,x+.012,z-.013,z+.013,.015);
   }
  }else{
   floorRect(alloy.metal,p.x1+.097,p.x2-.097,midZ-.034,midZ+.034,.0125);
   for(const x of [p.x1+.075,midX,p.x2-.075]){
    floorRect(alloy.vent,x-.027,x+.027,midZ-.025,midZ+.025,.014);
    floorRect(alloy.metal,x-.013,x+.013,midZ-.011,midZ+.011,.015);
   }
  }
 }
 return deck.caps.length;
}
