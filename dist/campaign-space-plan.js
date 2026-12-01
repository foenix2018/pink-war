// Layout-aware room kit. Uses real authored level geometry, guide routes, enemies and obstacles.
const distance=(p,x,z)=>Math.hypot(Math.max(0,Math.abs(x-p.x)-p.w/2),Math.max(0,Math.abs(z-p.z)-p.d/2));
const overlaps=(a,b,pad=.0)=>Math.abs(a.x-b.x)<(a.w+b.w)/2+pad&&Math.abs(a.z-b.z)<(a.d+b.d)/2+pad&&a.y<b.y+b.h&&b.y<a.y+a.h;
const piece=(id,room,x,z,y,w,d,h,kind='partition')=>({id,room,x,z,y,w,d,h,kind});
import {renderCampaignSpaces} from './campaign-space-render.js';
export function chapterSpaceCollisions(plan){
 const walls=plan.walls.map(p=>({id:p.id,kind:'chapter-'+p.kind,x:p.x,z:p.z,y:p.y,hx:p.w/2,hz:p.d/2,height:p.h,navPad:.10}));
 const parts=[];
 for(const [type,items] of [['door',plan.doors],['furniture',plan.furniture]])for(const p of items){
  let i=0;
  renderCampaignSpaces({walls:[],doors:type==='door'?[p]:[],furniture:type==='furniture'?[p]:[],rooms:[],shelters:[]},{compact:false,box(x,y,z,w,h,d,m){
   // Use actual structural component bounds; thin decorative trim is non-solid.
   if(Math.min(w,h,d)<.065)return;
   parts.push({id:p.id+'-part-'+i++,kind:'chapter-'+(p.kind||type),x,z,y:y-h/2,hx:w/2,hz:d/2,height:h,navPad:.10});
  },beam(){},sign(){},light(){},floors:[]});
 }
 return [...walls,...parts];
}
function theme(f,inside){
 const s=(f.label||f.id).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 if(/medical|stase|civils|secours/.test(s))return {type:'medical',labels:['SOINS / TRIAGE','ASSISTANCE / MATÉRIEL']};
 if(/archive|memoire|registres/.test(s))return {type:'archive',labels:['CONSERVATION','INDEX / CONSULTATION']};
 if(/donnee|reseau|relais|noyau|ancrage|transfert/.test(s))return {type:'server',labels:['DISTRIBUTION OPTIQUE','SUPERVISION / CALCUL']};
 if(/recherche|laboratoire|bio|chercheur|atelier/.test(s))return {type:'bench',labels:['ANALYSES / INSTRUMENTATION','PRÉPARATION / ÉCHANTILLONS']};
 if(/administration/.test(s))return {type:'archive',labels:['BUREAU / REGISTRES','POSTE ADMINISTRATIF']};
 if(/fret|logistique|evacu|heliport|refuge|resistance|aegis/.test(s))return {type:'control',labels:['LOGISTIQUE / TRANSMISSIONS','POSTE DE COORDINATION']};
 if(/assaut|offensive|barrage|carrefour|sentinelle|derniere ligne/.test(s))return {type:'control',labels:['POSITION DÉFENSIVE','POSTE DE COMBAT']};
 return {type:'control',labels:inside?['CONTRÔLE / MAINTENANCE','POSTE TECHNIQUE']:['CONTRÔLE / SÉCURITÉ','POSTE DE GARDE']};
}
export function planChapterSpaces({chapter,floors,rooms,base,route,interactions,encounters=[],supplies=[],exploration=[],heightAt,skip=[],sectorProfiles={}}){
 const walls=[],doors=[],furniture=[],shelters=[],spaces=[],omitted=[],coverage=[],reserved=[],points=[];
 const sample=(a,b)=>{const n=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[2]-b[2])/.6));for(let i=0;i<=n;i++)points.push(a.map((x,k)=>x+(b[k]-x)*i/n));};
 for(let i=1;i<route.length;i++)sample(route[i-1],route[i]);
 for(const e of exploration)for(let i=1;i<e.points.length;i++){const a=e.points[i-1],b=e.points[i];sample([a[0],a[2],a[1]],[b[0],b[2],b[1]]);}
 const units=[...interactions,...encounters,...supplies],occupied=base.map(p=>({x:p.x,z:p.z,y:p.y||0,w:2*p.hx,d:2*p.hz,h:p.height}));
 function safe(p,pad=.5){return ![...occupied,...reserved].some(o=>overlaps(p,o,pad))&&!points.some(([x,y,z])=>Math.abs(p.y-y)<2&&distance(p,x,z)<1.9)&&!units.some(o=>Math.abs(p.y-(o.y??heightAt(o.x,o.z,p.y+.5)))<2&&distance(p,o.x,o.z)<2.25);}
 for(const f of floors){
  if(skip.includes(f.id)){omitted.push({id:f.id,reason:'narrative / moving platform preserved'});continue;}
  const r=rooms.find(r=>r.id===f.id),inside=!!r,limit=r||f,y=f.height??r?.height??0,profile=sectorProfiles[f.id],H=inside?4.4:3.4,t=profile?.theme||theme(f,inside),wanted=profile?.wanted??(inside?2:1),items=[];
  // Place independent enclosed rooms in available wings; never displace authored machinery or block mission routes.
  const offsets=profile?.offsets||[[-1,-1],[1,1],[-1,1],[1,-1]];
  const sizes=[[7.4,6.6],[6.4,5.6],[5.6,4.8],...(profile?.compactSizes||[])];
  const positions=profile?.positions||[.86,.63,.40];
  for(const [w,d] of sizes){
   for(const [q,k] of offsets)for(const u of positions)for(const v of positions){
    if(items.length>=wanted)continue;
    const maxX=limit.w/2-w/2-1.0,maxZ=limit.d/2-d/2-1.0;if(maxX<1||maxZ<1)continue;
    const x=limit.x+q*maxX*u,z=limit.z+k*maxZ*v,id='s'+chapter+'-'+f.id+'-'+items.length,foot=piece(id,f.id,x,z,y,w,d,H+.3,'room');
    if(!safe(foot,.65)||items.some(p=>Math.hypot(p.x-x,p.z-z)<9))continue;
    // Keep the entire footprint on the actual walking surface.
    if([-1,1].some(a=>[-1,1].some(b=>Math.abs(heightAt(x+a*w/2,z+b*d/2,y+.5)-y)>.28)))continue;
    const preferred=Math.abs(x-f.x)>Math.abs(z-f.z)?'z':'x',other=preferred==='z'?'x':'z';
    const choices=[[preferred,preferred==='z'?-q:-k],[other,other==='z'?-q:-k],[preferred,preferred==='z'?q:k],[other,other==='z'?q:k]];
    let entrance=null;
    for(const [axis,side] of choices){
     const front=axis==='z'?x+side*w/2:z+side*d/2,doorX=axis==='z'?front:x,doorZ=axis==='z'?z:front;
     const approach=piece(id+'-approach',f.id,doorX+(axis==='z'?side*1.25:0),doorZ+(axis==='x'?side*1.25:0),y,axis==='z'?2.50:2.55,axis==='z'?2.55:2.50,2.1,'approach');
     if(Math.abs(approach.x-f.x)+approach.w/2>f.w/2-.25||Math.abs(approach.z-f.z)+approach.d/2>f.d/2-.25)continue;
     if([...occupied,...reserved].some(o=>overlaps(approach,o,.40)))continue;
     entrance={doorAxis:axis,side,front,doorX,doorZ,approach};break;
    }
    if(!entrance)continue;
    const {doorAxis,side,front,doorX,doorZ,approach}=entrance,span=doorAxis==='z'?d:w,gap=Math.min(2.8,span-1.0),depth=.24;
    // One entry opens toward the circulation spine. A separate door lintel has its own high collision.
    const add=(name,xx,zz,ww,dd,h=H,yy=y,kind='partition')=>walls.push(piece(id+'-'+name,f.id,xx,zz,yy,ww,dd,h,kind));
    if(doorAxis==='z'){
     add('back',x-side*w/2,z,depth,d);add('side-a',x,z-d/2,w,depth);add('side-b',x,z+d/2,w,depth);
     for(const a of [-1,1])add('front-'+a,front,z+a*(gap+span)/4,depth,(span-gap)/2);
     add('lintel',front,z,depth,gap,H-2.7,y+2.7);
    }else{
     add('back',x,z-side*d/2,w,depth);add('side-a',x-w/2,z,depth,d);add('side-b',x+w/2,z,depth,d);
     for(const a of [-1,1])add('front-'+a,x+a*(gap+span)/4,front,(span-gap)/2,depth);
     add('lintel',x,front,gap,depth,H-2.7,y+2.7);
    }
    add('ceiling',x,z,w+.14,d+.14,.20,y+H,'ceiling');
    const title=t.labels[items.length%t.labels.length];
    doors.push({id:id+'-door',room:f.id,title,x:doorX,z:doorZ,y,axis:doorAxis,gap,h:2.7,side,pocket:.65,style:'shelter'});
    const fw=Math.min(w-1.4,t.type==='medical'?1.5:t.type==='server'?1.2:1.75),fd=Math.min(d-1.4,t.type==='medical'?2.15:1.0),fh=t.type==='archive'||t.type==='server'?2.0:1.25;
    const fx=doorAxis==='z'?x-side*(w/2-fw/2-.55):x,fz=doorAxis==='x'?z-side*(d/2-fd/2-.55):z;
    furniture.push(piece(id+'-furn',f.id,fx,fz,y,fw,fd,fh,t.type));
    const a={id,room:f.id,title,x,z,y,w,d,door:{x:doorX,z:doorZ},kind:t.type};if(inside)spaces.push(a);else shelters.push(a);
    reserved.push(foot,approach);items.push(a);
   }
  }
  coverage.push({id:f.id,label:f.label,inside,count:items.length,wanted});
  if(items.length<wanted)omitted.push({id:f.id,count:items.length,wanted,reason:items.length?'partial coverage; additional authored space required':'no safe footprint; requires authored redesign'});
 }
 return {chapter,walls,doors,furniture,shelters,rooms:spaces,coverage,omitted};
}
