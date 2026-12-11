import {OBSERVATION_WALL,observationWindow} from './m15-observation-window.js';

export const WALL_PROFILES=Object.freeze({
 lab:{finish:'sanitary',upper:'wallEnamel',lower:'wallBlueGrey',rail:'steel',module:2.24,base:1.04},
 archives:{finish:'archive',upper:'wallFibre',lower:'wallLaminate',rail:'wallTrim',module:2.40,base:.99},
 pods:{finish:'clinical',upper:'wallClinical',lower:'wallBlueGrey',rail:'paint',module:2.70,base:1.11},
 data:{finish:'data',upper:'wallPanelGraphite',lower:'wallBlueGrey',rail:'steel',module:1.86,base:.98},
 destruct:{finish:'workshop',upper:'wallCement',lower:'wallWorkshop',rail:'wallTrim',module:1.98,base:1.17},
});
const DETAIL={
 'lab-suite-0':{rail:'steel'},'lab-suite-1':{upper:'wallClinical',rail:'paint'},
 'lab-suite-2':{module:2.7},'lab-suite-3':{lower:'wallPanelGraphite'},
 'archives-suite-0':{base:1.11},'archives-suite-1':{upper:'wallCement',rail:'steel'},
 'archives-suite-2':{lower:'wallLaminate',rail:'wallTrim'},'archives-suite-3':{lower:'wallBlueGrey'},
 'data-suite-1':{module:1.58},'data-suite-2':{upper:'wallCement'},
 'data-suite-3':{upper:'wallBlueGrey',lower:'wallPanelGraphite'},
 'destruct-suite-0':{lower:'wallBlueGrey'},'destruct-suite-2':{rail:'yellowPaint'},
};
function overlap(a,b,l,r){return [Math.max(a,l),Math.min(b,r)];}
export function roomWallPlan(rooms,structure,partitions){
 const faces=[];
 for(const room of rooms){
  const profile={...WALL_PROFILES[room.room],...DETAIL[room.id]};
  if(!profile.finish)continue;
  for(const p of [...structure,...partitions]){
   if((p.room??p.id.split('-')[0])!==room.room||p.kind==='ceiling'||p.material&&p.material!=='wall')continue;
   const alongX=p.w>p.d,a=alongX?'x':'z',b=alongX?'z':'x',extent=alongX?p.w:p.d,th=alongX?p.d:p.w;
   const len=alongX?room.w:room.d,span=alongX?room.d:room.w,off=room[b]-p[b];
   // A room face must coincide with the edge of its through-plan, on its inward side.
   if(Math.abs(Math.abs(off)-span/2)>.39)continue;
   const direction=Math.sign(off);
   if(!direction||th>.68)continue;
   const [l,h]=overlap(room[a]-len/2+.065,room[a]+len/2-.065,p[a]-extent/2+.025,p[a]+extent/2-.025);
   const v0=Math.max(room.y+.044,p.y+.043),v1=Math.min(room.y+3.46,p.y+p.h-.063);
   if(h-l<.27||v1-v0<.19)continue;
   const v=p[b]+direction*(th/2+.012);
   const push=(lo,hi,y0,y1)=>{
    if(hi-lo<.25||y1-y0<.16)return;
    faces.push({room:room.id,wall:p.id,profile,alongX,direction,lo,hi,v,y0,y1,seam:room.y+profile.base});
   };
   if(p.id===OBSERVATION_WALL&&alongX){
    const g=observationWindow(p),a0=g.x-g.w/2-.075,a1=g.x+g.w/2+.075;
    push(l,Math.min(h,a0),v0,v1);
    push(Math.max(l,a1),h,v0,v1);
    push(Math.max(l,a0),Math.min(h,a1),v0,Math.min(v1,g.bottom-.13));
    push(Math.max(l,a0),Math.min(h,a1),Math.max(v0,g.top+.083),v1);
   }else push(l,h,v0,v1);
  }
 }
 return faces;
}
export function renderM15RoomWalls(faces,{box,compact=false}){
 const measured={};
 for(const f of faces){
  const {lo,hi,v,y0,y1,seam,alongX,direction,profile}=f;
  measured[f.room]=(measured[f.room]||0)+1;
  const B=(u,y,w,h,d,m,off=0)=>box(alongX?u:v+direction*off,y,alongX?v+direction*off:u,alongX?w:d,h,alongX?d:w,m);
  const mid=(lo+hi)/2,width=hi-lo,lower=Math.min(y1,seam);
  // No extra collider; these thin linings sit against the existing structure.
  if(lower-y0>.08)B(mid,(y0+lower)/2,width,lower-y0,.022,profile.lower);
  const upper=Math.max(y0,seam);
  if(y1-upper>.11){
   const count=Math.max(1,Math.ceil(width/(profile.module*(compact?1.26:1))));
   for(let j=0;j<count;j++){
    const step=width/count;
    B(lo+step*(j+.5),(y1+upper)/2,step-.020,y1-upper,.021,profile.upper);
   }
  }
  if(seam>y0+.07&&seam<y1-.09)B(mid,seam,width,.048,.048,profile.rail,.018);
 }
 return measured;
}
