import * as L from './m15-layout.js';
// Three existing corridors between buildings. No change to terrain or guide coordinates.
const THEMES={
 'archive-pods':{from:'archives',to:'pods',name:'GALERIE PINK',dest:'PHASE ENFANTS',back:'ARCHIVES PINK',color:'pink'},
 'pods-data':{from:'pods',to:'data',name:'TRANSFERT DE CONSCIENCE',dest:'CENTRE DE DONNÉES',back:'PHASE ENFANTS',color:'blue'},
 'data-destruct':{from:'data',to:'destruct',name:'GALERIE TECHNIQUE',dest:'RÉACTEUR / CONTRÔLE',back:'CENTRE DE DONNÉES',color:'warm'}
};
let cachedPlan=null;
export function galleryPlan(){
 if(cachedPlan)return cachedPlan;
 return cachedPlan=L.BRIDGES.filter(b=>THEMES[b.id]).map(b=>{
  const theme=THEMES[b.id],from=L.ROOMS.find(r=>r.id===theme.from),to=L.ROOMS.find(r=>r.id===theme.to);
  const a=Math.max(b.x1+.8,from.x+from.w/2+.7),c=Math.min(b.x2-.8,to.x-to.w/2-.7);
  const count=Math.max(2,Math.ceil((c-a)/5.5)),frames=Array.from({length:count+1},(_,i)=>a+(c-a)*i/count);
  return {...theme,id:b.id,a,c,z:b.z,y:b.height,side:b.d/2-.7,frames};
 });
}
export function galleryCollisions(){
 const out=[];
 for(const p of galleryPlan())for(const q of [-1,1]){
  const z=p.z+q*p.side,lo=p.a+.85,hi=p.c-.85;
  // Continuous guardrail on a corridor edge, leaving both entries open.
  out.push({kind:'gallery-rail',x:(lo+hi)/2,z,y:p.y,hx:(hi-lo)/2,hz:.14,height:1.2,navPad:.08});
  for(const x of p.frames)out.push({kind:'gallery-post',x,z,y:p.y,hx:.25,hz:.25,height:5.7,navPad:.08});
 }
 return out;
}
export function galleryShelter(x,z){return galleryPlan().some(p=>x>=p.a&&x<=p.c&&Math.abs(z-p.z)<p.side);}
const ROOF_SECTIONS=Object.freeze({
 'archive-pods':{metal:'steel',points:[[-1,5.78],[-.74,6.34],[-.42,6.77],[-.11,7.02],[.19,7.15],[.53,6.79],[.79,6.36],[1,5.78]]},
 'pods-data':{metal:'ceramic',points:[[-1,5.78],[-.71,6.19],[-.40,6.47],[-.18,6.82],[.14,6.68],[.38,6.25],[.64,6.48],[1,5.78]]},
 'data-destruct':{metal:'dark',points:[[-1,5.78],[-.79,6.15],[-.29,6.52],[.04,6.70],[.53,6.31],[1,5.78]]}
});
export function galleryRoofProfile(p){
 const {metal,points}=ROOF_SECTIONS[p.id];
 const profile=points.map(([u,h])=>[p.z+u*p.side,p.y+h]);
 const height=z=>{
  if(z<=profile[0][0])return profile[0][1];
  if(z>=profile.at(-1)[0])return profile.at(-1)[1];
  const i=profile.findIndex(x=>x[0]>=z),[a,b]=profile.slice(i-1,i+1);
  return a[1]+(b[1]-a[1])*(z-a[0])/(b[0]-a[0]);
 };
 return{profile,metal,height};
}
export function renderGallery(p,{box,beam,rail,pipe,sign,light,roofPanel,compact=false}){
 const {a,c,y,z,side,frames,color}=p,mid=(a+c)/2;
 const {profile,metal,height}=galleryRoofProfile(p);
 // One sheet per crease over the full length, not two overlapping boxes per bay.
 for(let i=1;i<profile.length;i++){
  const [u,h]=profile[i-1],[v,j]=profile[i],angle=Math.atan2(h-j,v-u);
  roofPanel(mid,(h+j)/2,(u+v)/2,c-a,.13,Math.hypot(v-u,j-h)+.016,metal,angle);
  if(i<profile.length-1)beam([a,j+.055,v],[c,j+.055,v],.055,i%2?'steel':'dark','box');
  for(const x of (compact?[a,c]:frames)){
   beam([x,h-.092,u],[x,j-.092,v],.072,'steel','box');
  }
 }
 for(const q of [-1,1])beam([a,y+5.73,z+q*side],[c,y+5.73,z+q*side],.12,'dark','box');
 for(let i=0;i<frames.length-1;i++){
  const l=frames[i],r=frames[i+1],x=(l+r)/2;
  // Physical luminaire housing and lens along a clear overhead service lane.
  box(x,y+5.73,z,.95,.16,.34,'dark');
  for(const u of [-.32,.32])beam([x+u,y+5.78,z],[x+u,height(z)-.055,z],.05,'steel','box');
  box(x,y+5.63,z,.73,.045,.23,color);
  if(i%2===0)light(x,y+5.47,z,color==='pink'?0xff8ac8:color==='blue'?0x85d4ff:0xffc28a,8,11);
 }
 for(const x of frames){
  for(const q of [-1,1]){
   const zz=z+q*side;
   box(x,y+.10,zz,.48,.20,.48,'concrete');
   box(x,y+2.85,zz,.22,5.5,.25,'steel');
   box(x,y+.21,zz,.35,.08,.35,'dark');
   beam([x,y+5.5,zz],[x,height(z)-.072,z],.20,'steel','box');
   beam([x,y+4.8,zz],[x,height(z+q*(side-.75))-.098,z+q*(side-.75)],.11,'dark','cyl');
  }
  beam([x,y+5.7,z-side],[x,y+5.7,z+side],.16,'dark','box');
 }
 for(const q of [-1,1]){
  rail([a+.85,y,z+q*side],[c-.85,y,z+q*side]);
  pipe([a+.3,y+4.9,z+q*(side-.18)],[c-.3,y+4.9,z+q*(side-.18)],.095);
  for(const x of frames)beam([x,y+4.8,z+q*side],[x,y+5.18,z+q*(side-.18)],.06,'steel','cyl');
 }
 // A real overhead ventilation unit at the same position as its localized sound.
 box(mid,y+4.90,z,1.35,.42,.90,'dark');box(mid,y+4.67,z,1.18,.065,.75,'steel');
 for(let j=0;j<7;j++)box(mid-.47+j*.156,y+4.62,z,.055,.035,.61,'dark');
 for(const q of [-1,1])pipe([mid,y+4.9,z+q*.44],[mid,y+4.9,z+q*(side-.18)],.095);
 for(const q of [-1,1]){
  const x=q<0?a+.15:c-.15,tx=q<0?a+.35:c-.35;
  box(tx,y+5.35,z,.12,.58,3.8,'dark');
  sign(q<0?p.dest:p.back,x,y+5.35,z,3.65,.50,'#fff',{yaw:q*Math.PI/2,faction:'ordre',sub:p.name,wear:.35});
 }
 return {id:p.id,facets:profile.length-1};
}
