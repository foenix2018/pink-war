// The JANUS rule for authored technical rooms: a neutral finish on actual
// staggered metal panels, recessed joints and local hardware. No changes
// are made to collision or to the geometry outside the supplied footprint.
import {createJanusLabMetal} from './m08-laboratory-floor.js?v=plaques-2';
import {cutJanusRect,overlapsJanus} from './m08-junctions.js';

export const TECHNICAL_ROOM_SELECTION=Object.freeze({
  '01':['technique','serveur','technical','maintenance'],
  '02':['poste-radio','coffre-technique'],
  '03':['atelier'],
  '04':['atelier','relais-est','maintenance'],
  '05':['local','ventilation','chambre','orme'],
  '06':['coeur','cabine'],
  '07':['relay','medical-server'],
  '08':['centre','archives','securite','supervision'],
  '09':['control'],
  '10':['laboratoires','archives','bastion-annexe'],
  '11':['helix','controle','barrage'],
  '12':['generateurs','noyau','relais'],
  '13':['bio','research','archives','stase','stase-west','verite','noyau','reactor-north'],
  '14':['lab','data','locks','transfer','core','pink'],
  '15':['lab','archives','pods','data','destruct','nyx-lab','laboratoire-bleu'],
  '16':['archives','medical','memory','maintenance','security'],
  '17':['sector-4'],
  '18':['janus','archives','bunker','analyse','preparation','separation','ancrages'],
  '19':['sector-1','sector-2','sector-3','sector-4','sector-6','sector-7'],
  '20':['sector-1','sector-2','sector-3','sector-5','sector-7','reconstruction'],
  nox:['hall'],
  planque:['atelier','aegis-command']
});
export const isTechnicalRoom=(chapter,id)=>TECHNICAL_ROOM_SELECTION[chapter]?.includes(id)??false;
export function technicalBounds(o){
 const x1=o.x1??o.xLeft??(o.x-o.w/2),x2=o.x2??o.xRight??(o.x+o.w/2),
  z1=o.z1??o.zBack??(o.z-o.d/2),z2=o.z2??o.zFront??(o.z+o.d/2);
 if(![x1,x2,z1,z2].every(Number.isFinite)||x2-x1<.65||z2-z1<.65)throw new Error('Sol technique : emprise manquante '+o.id);
 return {x1,x2,z1,z2};
}
const rand=(i,j)=>{const a=Math.sin(i*37.81+j*19.17+.54)*40376.1;return a-Math.floor(a);};
const rect=(x1,x2,z1,z2)=>({x1,x2,z1,z2});
const sub=(r,cut)=>cutJanusRect(r,cut).filter(q=>q.x2-q.x1>.008&&q.z2-q.z1>.008);
const clip=(r,b)=>rect(Math.max(r.x1,b.x1),Math.min(r.x2,b.x2),Math.max(r.z1,b.z1),Math.min(r.z2,b.z2));
const valid=r=>r.x2-r.x1>.001&&r.z2-r.z1>.001;
export function planTechnicalFloor(room,{approach=null,details=true,exclusions=[],nominal=1}={}){
 const b=technicalBounds(room),w=b.x2-b.x1,d=b.z2-b.z1,joint=.026,vents=[],covers=[],leds=[],plates=[];
 const origin=(room.id||'tech').split('').reduce((s,c)=>s+c.charCodeAt(0),0);
 if(details&&w>2.65&&d>3.7){
  // Fins are located clear of the main walking axis, inside measured walls.
  const length=Math.min(2.42,d*.28),width=Math.min(.59,w*.125),zs=[b.z1+d*.33,b.z1+d*.67];
  for(const [i,z] of zs.entries()){
   const x=i===0?b.x1+Math.min(.91,w*.19):b.x2-Math.min(.91,w*.19);
   const v=rect(x-width/2,x+width/2,z-length/2,z+length/2);
   if(exclusions.some(e=>overlapsJanus(e,v)))continue;
   vents.push(v);
   for(const q of [-1,1]){
    const a=z+q*(length/2+.065);
    covers.push(rect(x-width/2-.078,x+width/2+.078,a-.060,a+.060));
   }
  }
  if(approach){
   const axis=approach?.axis??'x',along=axis==='x',side=approach?.side??1;
   const centre=approach?.centre??(along?(b.x1+b.x2)*.5:(b.z1+b.z2)*.5);
   const inside=side===1?(along?b.z2:b.x2):(along?b.z1:b.x1);
   const fixed=inside-side*.215,half=Math.min(1.59,(along?w:d)*.35,(approach?.width??4)/2-.04);
   const P=(u0,u1,v0,v1)=>along?rect(centre+u0,centre+u1,fixed+v0,fixed+v1):rect(fixed+v0,fixed+v1,centre+u0,centre+u1);
   const shutter=P(-half,half,-.149,.149);
   const sh=clip(shutter,b);if(valid(sh))covers.push(sh);
   for(const sign of [-1,1])for(const offset of [.56,1.39]){
    const lane=sign*Math.max(.47,half-.23),v=-side*offset;
    const lens=clip(P(lane-.021,lane+.021,v-.238,v+.238),b);
    if(valid(lens)&&!vents.some(t=>overlapsJanus(t,lens)))leds.push(lens);
   }
  }
 }
 const cutters=[...vents,...exclusions];
 const delta=[2.5,2.88,2.5,2.26,2.74],offsets=[.11,.57,.23,.70,.38,.84];
 const maxW=Math.max(1.6,Math.min(4.44*nominal,w*.61));
 for(let row=0,z=b.z1;z<b.z2-.010;row++){
  let z2=Math.min(b.z2,z+delta[(row+origin)%delta.length]*nominal);if(b.z2-z2<.56)z2=b.z2;
  for(let col=0,x=b.x1,next=Math.min(b.x2,x+maxW*(1-offsets[(row+origin)%offsets.length]));x<b.x2-.01;col++){
   if(b.x2-next<.55)next=b.x2;
   let r=rect(x+joint/2,next-joint/2,z+joint/2,z2-joint/2);
   const j=rand(row+origin,col),shade=.984+j*.034;
   for(const q of cutters.reduce((a,c)=>a.flatMap(v=>sub(v,c)),[r])){
    if(valid(q))plates.push({...q,shade,du:j*.58,dv:rand(col,row+origin)*.81,dir:(col+row)%3===1?-1:1});
   }
   x=next;next=Math.min(b.x2,x+maxW);
  }
  z=z2;
 }
 const bed=cutters.reduce((a,c)=>a.flatMap(v=>sub(v,c)),[b]);
 return {bounds:b,plates,bed,vents,covers,leds};
}

export function createTechnicalFloorKit(T,root,{low=false,accent=null}={}){
 const alloy=createJanusLabMetal(T,{low});
 if(accent!==null)alloy.lens.emissive.setHex(accent);
 alloy.metal.envMapIntensity*=.83;
 const added=[],facts={rooms:[],panels:0,vents:0,leds:0,draws:0};
 let stopped=false;
 function add(id,room,{y=room.height??room.y??0,approach=null,details=true,exclusions=[],nominal=1,clamp=null}={}){
  if(stopped)return null;
  const plan=planTechnicalFloor({...room,id},{approach,details,exclusions,nominal}),
    buckets=new Map(),geometry=[];
  const limits=clamp?(Array.isArray(clamp)?clamp:[clamp]):null;
  const P=(m,r,y,wear=1,du=0,dv=0,sign=1)=>{
   for(const part of limits?limits.map(b=>clip(r,b)):[r]){
   if(!valid(part))continue;
   if(!buckets.has(m))buckets.set(m,{p:[],uv:[],colors:[],i:[]});
   const t=buckets.get(m),k=t.p.length/3,h=2.40;
   for(const [x,z] of [[part.x1,part.z1],[part.x1,part.z2],[part.x2,part.z2],[part.x2,part.z1]]){
    t.p.push(x,y,z);t.uv.push(sign*x/h+du,-sign*z/h+dv);t.colors.push(wear,wear,wear);
   }
   t.i.push(k,k+1,k+2,k,k+2,k+3);
   }
  };
  plan.bed.forEach(q=>P(alloy.vent,q,y-.011));
  const top=(q)=>P(alloy.metal,q,y,q.shade,q.du,q.dv,q.dir);plan.plates.forEach(top);
  for(const v of plan.vents){
   const n=low?11:17,W=v.x2-v.x1,D=v.z2-v.z1;
   // Lower pocket and actual slat faces. Neither cover nor slat rises above the plane.
   P(alloy.vent,v,y-.011);
   for(const x of [v.x1,v.x2-.064])P(alloy.frame,rect(x,x+.064,v.z1,v.z2),y+.001);
   for(const z of [v.z1,v.z2-.056])P(alloy.frame,rect(v.x1+.062,v.x2-.062,z,z+.056),y+.001);
   for(let i=0;i<n;i++){
    const z=v.z1+.065+(i+.5)*(D-.13)/n;
    P(alloy.frame,rect(v.x1+W*.096,v.x2-W*.096,z-.023,z+.023),y);
   }
  }
  for(const p of plan.covers){
   P(alloy.frame,p,y+.003);
   for(const x of [p.x1+.045,p.x2-.045])for(const z of [p.z1+.045,p.z2-.045])
    P(alloy.vent,rect(x-.016,x+.016,z-.016,z+.016),y+.006);
  }
  for(const p of plan.leds){
   P(alloy.vent,rect(p.x1-.021,p.x2+.021,p.z1-.021,p.z2+.021),y+.003);
   P(alloy.lens,p,y+.007);
  }
  const g=new T.Group();g.name='Calepinage technique / '+id;root.add(g);
  for(const [m,t] of buckets){
   const b=new T.BufferGeometry();
   b.setAttribute('position',new T.Float32BufferAttribute(t.p,3));b.setAttribute('uv',new T.Float32BufferAttribute(t.uv,2));
   b.setAttribute('color',new T.Float32BufferAttribute(t.colors,3));
   b.setIndex(t.i);b.computeVertexNormals();b.computeBoundingSphere();geometry.push(b);
   m.vertexColors=m===alloy.metal;
   const o=new T.Mesh(b,m);o.receiveShadow=true;o.userData.noWorldShadow=true;g.add(o);facts.draws++;
  }
  const res={group:g,geometry};added.push(res);
  if(!facts.rooms.includes(id))facts.rooms.push(id);
  facts.panels+=plan.plates.length;facts.vents+=plan.vents.length;facts.leds+=plan.leds.length;
  return res;
 }
 return {add,stats:()=>({...facts,rooms:[...facts.rooms]}),dispose(){
  if(stopped)return;stopped=true;for(const {group,geometry} of added){group.removeFromParent();geometry.forEach(g=>g.dispose());}
  alloy.dispose();added.length=0;
 }};
}
