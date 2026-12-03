// Fixed architectural relief for real wall faces only. Uses the JANUS world-space material batches.
const FACES=Object.freeze({
 quai:(o)=>o.look==='janus'&&o.height===6&&Math.abs(o.x)===24&&o.z>73?-Math.sign(o.x):0,
 cour:(o)=>o.look==='janus'&&o.height===8&&Math.abs(o.x)===40?-Math.sign(o.x):0,
 hangar:(o)=>o.look==='hangar'?(o.hx>o.hz?(o.z===0?1:-1):1):0,
 atelier:(o)=>o.look==='panel'&&o.height===4.8&&o.x>=44&&o.x<=92&&(o.z===0||o.z===56)?(o.z===0?1:-1):0,
 anneau:(o)=>o.look==='janus'&&o.height===10&&Math.abs(o.x)===60?-Math.sign(o.x):0,
});
const STATION_SYSTEMS=Object.freeze([
 {id:'refroidissement-ouest',x:-114,z:28,w:21,d:27,h:18,a:0},
 {id:'collecteurs-nord-est',x:79,z:-95,w:17,d:25,h:23,a:1},
 {id:'sous-station-nord',x:-51,z:-127,w:28,d:19,h:21,a:2},
 {id:'poste-fret',x:36,z:110,w:15,d:22,h:13,a:1},
].map(Object.freeze));
export {STATION_SYSTEMS};

export function m04DepthPlan(obstacles,{low=false}={}){
 const bays=[];
 for(const o of obstacles.filter(o=>o.kind==='wall'&&(o.y||0)===0)){
  const wide=o.hx>o.hz,along=wide?'x':'z',across=wide?'z':'x',long=wide?o.hx:o.hz,thin=wide?o.hz:o.hx;
  for(const [zone,select] of Object.entries(FACES)){
   const side=select(o);if(!side)continue;
   const length=2*long-1.6;
   if(length<3)continue;
   const sections=Math.max(1,Math.floor(length/(low?8.2:6.4))),step=length/sections;
   for(let j=0;j<sections;j++)bays.push({zone,wide,side,wall:o[across]+side*thin,u:o[along]-length/2+(j+.5)*step,w:step-.65,h:o.height});
  }
 }
 return {bays,systems:STATION_SYSTEMS};
}

export function createM04StationDepth(T,scene){
 let photoSky=false;
 new T.TextureLoader().load('./assets/cc0-m04-env/janus-qwantani-night.webp',tex=>{
  tex.name='JANUS / ciel nocturne Qwantani CC0';tex.mapping=T.EquirectangularReflectionMapping;tex.colorSpace=T.SRGBColorSpace;
  scene.background=tex;scene.backgroundRotation.y=.88;scene.backgroundIntensity=.78;scene.backgroundBlurriness=.012;photoSky=true;
 });
 let facts={bays:0,systems:0,pieces:0};
 return {
  build(obstacles,M,box,{low=false}={}){
   const {bays,systems}=m04DepthPlan(obstacles,{low});
   let pieces=0;
   const B=(m,x,y,z,w,h,d)=>{if(Math.min(w,h,d)<=.001)return;box(m,x-w/2,x+w/2,y-h/2,y+h/2,z-d/2,z+d/2,{skip:[]});pieces++;};
   for(const p of bays){
    const R=(m,u,y,w,h,t)=>B(m,p.wide?u:p.wall+p.side*(.021+t*.5),y,p.wide?p.wall+p.side*(.021+t*.5):u,p.wide?w:t,h,p.wide?t:w);
    if(p.zone==='atelier'){
     R(M.plate,p.u,3.54,p.w,.67,.085);
     for(const s of [-1,1])R(M.steel,p.u,3.54+s*.37,p.w+.06,.055,.12);
     R(M.dark,p.u,3.55,p.w*.56,.23,.145);
     for(let i=0;i<5;i++)R(M.steel,p.u,3.45+i*.044,p.w*.53,.018,.16);
     continue;
    }
    const start=p.zone==='anneau'?3.09:p.zone==='quai'?3.15:p.zone==='hangar'?4.1:3.14;
    const top=p.h-.35,height=top-start;
    const skin=p.zone==='hangar'?M.corrugated:M.concrete,cap=p.zone==='hangar'?M.steel:M.plate;
    // Bearing fins and a recessed field above the existing blue line. Staggered without covering any opening.
    R(skin,p.u,start+height*.48,p.w*.92,height*.82,.075);
    for(const s of [-1,1]){
     const u=p.u+s*p.w*.43;
     R(M.concrete,u,start+height*.50,.36,height,.16);
     R(cap,u,top+.018,.46,.085,.24);
     R(cap,u,start+.11,.47,.23,.22);
    }
    const v=start+height*.62;
    if(p.zone==='anneau'||p.zone==='hangar'){
     R(M.dark,p.u,v,p.w*.57,.61,.112);
     for(let i=0;i<5;i++)R(M.steel,p.u,v-.23+i*.11,p.w*.53,.055,.17);
     R(cap,p.u,v+.36,p.w*.63,.11,.21);
    }else{
     R(cap,p.u,v,p.w*.61,.13,.14);
     for(const s of [-1,1])R(M.dark,p.u+s*p.w*.25,v-.14,.13,.16,.18);
    }
   }
   for(const {x,z,w,d,h,a} of systems){
    B(M.concrete,x,3.2,z,w+1,6.4,d+1);
    B(M.corrugated,x,(h+6.4)/2,z,w,h-6.4,d);
    B(M.steel,x,h,z,w+.68,.48,d+.68);
    B(M.concrete,x+w*.14,h+2.6+a*.5,z+d*.05,w*.65,5+1*a,d*.66);
    B(M.plate,x+w*.14,h+5.23+a,z+d*.05,w*.67,.33,d*.68);
    for(const s of [-1,1]){
     B(M.steel,x+s*w*.31,h*.61,z-d*.5-.18,.54,h*.76,.37);
     B(M.steel,x-w*.5-.18,h*.61,z+s*d*.31,.37,h*.76,.54);
    }
    for(const s of [-1,1])for(let i=0;i<4;i++){
     B(M.dark,x+s*(w*.5+.11),h*.70+i*.49,z,.22,.21,d*.64);
     B(M.dark,x,h*.70+i*.49,z+s*(d*.5+.11),w*.64,.21,.22);
    }
    for(const s of [-1,1]){
     const p=x+s*w*.24;
     B(M.concrete,p,h+6.0+a,z-d*.22,1.66,12.0+2*a,1.6);
     B(M.plate,p,h+11.85+a*2,z-d*.22,1.98,.43,1.94);
     B(M.ledYellow,p,h+12.18+a*2,z-d*.22,.31,.23,.30);
    }
   }
   facts={bays:bays.length,systems:systems.length,pieces};
  },
  stats:()=>({...facts,photoSky}),
 };
}
