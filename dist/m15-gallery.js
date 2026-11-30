import * as L from './m15-layout.js';
// Three existing corridors between buildings. No change to terrain or guide coordinates.
const THEMES={
 'archive-pods':{from:'archives',to:'pods',name:'GALERIE PINK',dest:'PHASE ENFANTS',back:'ARCHIVES PINK',color:'pink'},
 'pods-data':{from:'pods',to:'data',name:'TRANSFERT DE CONSCIENCE',dest:'CENTRE DE DONNÉES',back:'PHASE ENFANTS',color:'blue'},
 'data-destruct':{from:'data',to:'destruct',name:'GALERIE TECHNIQUE',dest:'RÉACTEUR / CONTRÔLE',back:'CENTRE DE DONNÉES',color:'warm'}
};
export function galleryPlan(){
 return L.BRIDGES.filter(b=>THEMES[b.id]).map(b=>{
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
export function renderGallery(p,{box,beam,rail,pipe,sign,light,compact=false}){
 const {a,c,y,z,side,frames,color}=p,mid=(a+c)/2;
 // Metal roof panels with raised standing seams and structural slopes.
 for(let i=0;i<frames.length-1;i++){
  const l=frames[i],r=frames[i+1],x=(l+r)/2;
  for(const q of [-1,1]){
   const zz=z+q*(side/2),angle=-q*Math.atan(.65/side);
   // Pitched panels are built by beams between actual frame nodes, not a featureless ceiling cube.
   for(let j=0;j<(compact?3:5);j++){
    const n=compact?3:5,u=(j+.5)/n;
    box(x,y+6.32-.65*u,z+q*side*u,r-l-.045,.11,side/n+.03,'steel');
   }
   beam([l,y+5.73,z+q*side],[r,y+5.73,z+q*side],.12,'dark','box');
  }
  box(x,y+6.38,z,r-l,.16,.22,'dark');
  // Physical luminaire housing and lens along a clear overhead service lane.
  box(x,y+5.73,z,.95,.16,.34,'dark');
  box(x,y+5.63,z,.73,.045,.23,color);
  if(i%2===0)light(x,y+5.47,z,color==='pink'?0xff8ac8:color==='blue'?0x85d4ff:0xffc28a,8,11);
 }
 for(const x of frames){
  for(const q of [-1,1]){
   const zz=z+q*side;
   box(x,y+.10,zz,.48,.20,.48,'concrete');
   box(x,y+2.85,zz,.22,5.5,.25,'steel');
   box(x,y+.21,zz,.35,.08,.35,'dark');
   beam([x,y+5.5,zz],[x,y+6.38,z],.20,'steel','box');
   beam([x,y+4.8,zz],[x,y+5.65,z+q*(side-.75)],.11,'dark','cyl');
  }
  beam([x,y+5.7,z-side],[x,y+5.7,z+side],.16,'dark','box');
 }
 for(const q of [-1,1]){
  rail([a+.85,y,z+q*side],[c-.85,y,z+q*side]);
  pipe([a+.3,y+4.9,z+q*(side-.18)],[c-.3,y+4.9,z+q*(side-.18)],.095);
  for(const x of frames)beam([x,y+4.8,z+q*side],[x,y+5.18,z+q*(side-.18)],.06,'steel','cyl');
 }
 for(const q of [-1,1]){
  const x=q<0?a+.15:c-.15,tx=q<0?a+.35:c-.35;
  box(tx,y+5.35,z,.12,.58,3.8,'dark');
  sign(q<0?p.dest:p.back,x,y+5.35,z,3.65,.50,'#fff',{yaw:q*Math.PI/2,faction:'ordre',sub:p.name,wear:.35});
 }
}
