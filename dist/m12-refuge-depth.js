import {mountainHorizon} from './campaign-massif-sculpt.js?v=cretes-1';
import {AREAS,BUILDINGS,walkSurfaces,buildCollisions,CORE_WALLS} from './m12-layout.js';

export const SNOW_FIELD_SKY='./assets/cc0-m12-env/refuge-nuit.webp';
export const REFUGE_OUTPOSTS=Object.freeze([
  {x:-143,z:18,y:-1,w:9.7,d:11.2,h:6.7},{x:-143,z:56,y:-1,w:9.2,d:10.1,h:7.8},
  {x:-126,z:-72,y:9,w:10.2,d:8.4,h:8.1},{x:-65,z:-102,y:15,w:8.8,d:10.2,h:7.1},
  {x:89,z:-102,y:12,w:11.8,d:8.5,h:8.4},{x:151,z:39,y:0,w:8.7,d:12.3,h:7.2},
].map(Object.freeze));

const rngFrom=n=>()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
// A near and a far ridge disappear below the reservoir. Shape is asymmetric,
// with the highest summits behind the north base rather than a decorative ring.
export function refugeRidgeGeometry(T,{low=false,vapor=false}={}){
 return mountainHorizon(T,{low,seed:1206,aspect:1.04,vapor:vapor?0x596c83:0x263346,bands:[
  {radius:277,h:104,depth:108,tone:0x273b53,north:1.41,base:-49},
  {radius:377,h:148,depth:171,tone:0x465b75,north:1.31,base:-48},
 ]});
}

export function paintRefugeDepth({box,inst,beam},{compact=false,buildingTrim=true,outpostTrim=true}={}){
 let pieces=0,shutters=0,covers=0;
 const draw=(...v)=>{pieces++;box(...v);};
 const rod=(...v)=>{pieces++;beam(...v);};
 if(buildingTrim)for(const [i,[x,z,y,w,d,h]] of BUILDINGS.entries()){
  const industrial=i>=8&&i<=10;
  for(const s of [-1,1])for(const axis of ['x','z']){
   const side=axis==='x',span=side?d:w,fixed=side?x:z,centre=side?z:x,half=(side?w:d)*.5;
   const face=(material,u,a,size,thick,off=0)=>{
    const v=fixed+s*(half+thick*.5+off),at=centre+u;
    draw(side?v:at,y+a,side?at:v,side?thick:size[0],size[1],side?size[0]:thick,material);
   };
   for(const u of (compact?[span*(i%2?.28:-.28)]:[-span*.32,span*.32])){
    const width=Math.min(span*.20,2.4);
    face('dark',u,.57,[width,.76],.065,.070);
    face('steel',u,.20,[width,.11],.083,.097);
    face('paint',u,.91,[width,.099],.089,.099);
    if(!(axis==='z'&&s>0)&&h>5){
     face('rubber',u,h-.96,[width,.62],.06,.029);
     for(const a of [-.21,0,.21])face('steel',u,h-.97+a,[width*.88,.053],.082,.071);
     shutters++;
    }
   }
   if(s>0&&axis==='z')continue;
   face(industrial?'rust':'dark',0,h-.19,[span-.22,.22],.22,.038);
  }
  const ridgeY=y+h+.57;
  draw(x-w*.26,ridgeY,z,Math.min(w*.25,1.9),.43,Math.min(d*.43,3.8),'steel');
  for(const z1 of [-d*.12,d*.12])draw(x-w*.26,ridgeY+.27,z+z1,.63,.096,.93,'dark');
  covers++;
 }
 for(const o of CORE_WALLS){
  const front=o.z> -36?-1:1;
  for(let x=-53;x<-26;x+=3.8){
   if(Math.abs(x+35)<1.9)continue;
   const z=o.z+front*(o.hz+.061);
   draw(x,2.55,z,3.51,1.01,.060,'dark');
   draw(x,2.03,z+front*.055,3.41,.11,.08,'steel');
   draw(x-1.6,2.60,z+front*.032,.105,.94,.06,'paint');
   for(const a of [-.25,.04,.32])draw(x,2.52+a,z+front*.05,3.16,.037,.07,'grate');
  }
 }
 if(outpostTrim)for(const {x,z,y,w,d,h} of REFUGE_OUTPOSTS){
  draw(x,y-.22,z,w+.8,.84,d+.8,'concrete');
  draw(x,y+h*.38,z,w,h*.76,d,'dark');
  for(const s of [-1,1]){
   inst('box','steel',x+s*w*.249,y+h*.79,z,w*.565,.21,d+.78,0,0,-s*.235);pieces++;
   for(const zz of [-d*.36,d*.36]){
    draw(x+s*w*.502,y+h*.39,z+zz,.096,h*.63,.21,'steel');
    rod([x+s*w*.47,y+.28,z+zz],[x+s*w*.49,y+h*.62,z+zz+.36],.105,'steel');
   }
  }
  rod([x-w*.54,y+h*.90,z],[x+w*.54,y+h*.90,z],.085,'paint');
  rod([x,y+h*.89,z-d*.41],[x,y+h*.89,z+d*.41],.104,'steel');
  for(const s of [-1,1])for(let i=-1;i<=1;i++){
   const u=x+i*w*.25;
   draw(u,y+h*.55,z+s*(d*.5+.039),w*.18,h*.19,.095,'rubber');
   for(const a of [-.35,-.11,.13,.37])draw(u,y+h*.55+a,z+s*(d*.5+.10),w*.154,.05,.058,'steel');
  }
  rod([x-w*.39,y+h*.62,z+d*.27],[x-w*.39,y+h+1.4,z+d*.27],.062,'rust','cyl');
 }
 const props=buildCollisions(),drains=[];
 for(const a of AREAS){
  for(const s of [-1,1]){
   const x=a.x+s*a.w*.31,z=a.z+a.d*.20,y=a.height;
   if(![-.92,.92].every(u=>walkSurfaces(x+u,z).some(f=>f.id===a.id)))continue;
   if(props.some(o=>!o.walkableSurface&&Math.abs(z-o.z)<o.hz+.28&&Math.abs(x-o.x)<o.hx+1.01&&y>=o.y-.03&&y<o.y+o.height+.14))continue;
   draw(x,y+.020,z,1.81,.009,.221,'rubber');
   for(let u=-.78;u<.79;u+=compact?.134:.096)draw(x+u,y+.027,z,.037,.008,.174,'steel');
   drains.push(a.id);
  }
 }
 return {annexes:REFUGE_OUTPOSTS.length,shutters,roofs:covers,drains:drains.length,pieces};
}
