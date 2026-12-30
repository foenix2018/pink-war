// Two authored sewer sluices, independent from campaign progress. The metadata
// comes from the Blender manifest; the surveillance objective is the only key.
const NAMES=['Door_Sewer_In','Door_Sewer_Out'];
const LABELS={'Door_Sewer_In':'Ouvrir le sas des égouts','Door_Sewer_Out':'Ouvrir le sas technique'};
const finite=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&Number.isFinite(p.elevation??p.y);
const feet=p=>p.elevation??p.y;
const near=(p,b,distance)=>finite(p)&&Math.abs(p.x-b.x)<=b.hx+.35&&Math.abs(p.z-b.z)<=distance&&Math.abs(feet(p)-b.y)<=1.32;
const inSweep=(p,b)=>finite(p)&&Math.abs(p.x-b.x)<=b.hx+Math.max(.55,p.radius||0)&&Math.abs(p.z-b.z)<=b.hz+Math.max(.55,p.radius||0)+.32&&feet(p)<b.y+b.height+b.slide[1]+.14&&feet(p)+(p.crouched?.95:p.bodyHeight||1.8)>b.y-.12;
const passable=d=>d.target&&d.f===1;
const permitted=(authorized,d)=>typeof authorized==='function'?!!authorized(d.b.name):!!authorized;
export function createPrisonSecurityDoors(manifest){
 const specs=manifest.securitySewerDoors||[],authored=manifest.doors.filter(b=>NAMES.includes(b.name));
 // An older complete asset pair remains compatible, but a mixed/incomplete
 // manifest is an error rather than a silent permanent lock.
 if(authored.length||specs.length){
  if(authored.length!==2||specs.length!==2||new Set(authored.map(d=>d.name)).size!==2||new Set(specs.map(d=>d.name)).size!==2)throw Error('Sas Blender incomplets');
 }
 const doors=new Map(authored.map(b=>{
  const meta=specs.find(s=>s.name===b.name);
  if(!meta||meta.authorize!=='surveillance'||meta.proximityOpen!==true||meta.holdOpenUntilClear!==true||
    !Number.isFinite(meta.maxApproachDistance)||meta.maxApproachDistance<=0||
    meta.x!==b.x||meta.z!==b.z||meta.y!==b.y||meta.h!==b.height||meta.clearWidth!==2*b.hx||
    b.slide?.length!==3||b.slide[0]!==0||b.slide[2]!==0||b.slide[1]<b.height||b.slide.some((v,i)=>v!==meta.slide?.[i]))throw Error('Sas Blender incohérent : '+b.name);
  return [b.name,{b,meta,f:0,target:false,hold:0}];
 }));
 function candidate(player,authorized){
  if(!authorized)return null;
  let best=null,dist=Infinity;
  for(const d of doors.values()){
   if(!permitted(authorized,d)||passable(d)||!near(player,d.b,d.meta.maxApproachDistance))continue;
   const z=Math.abs(player.z-d.b.z);if(z<dist){best=d;dist=z;}
  }
  return best;
 }
 return {
  has:name=>doors.has(name),
  reset(){for(const d of doors.values()){d.f=0;d.target=false;d.hold=0;}},
  openNames:()=>[...doors.values()].filter(passable).map(d=>d.b.name),
  fraction:name=>doors.get(name)?.f??0,
  prompt(player,authorized){const d=candidate(player,authorized);return d?LABELS[d.b.name]:null;},
  request(player,authorized){
   const d=candidate(player,authorized);if(!d)return false;
   d.hold=Math.max(d.hold,1.8);d.target=true;return true;
  },
  step(dt,{player,actors=[],authorized=false}={}){
   dt=Math.max(0,Math.min(1,Number(dt)||0));let collisionChanged=false,presented=null;
   const occupants=()=>presented??=(typeof actors==='function'?actors():actors);
   for(const d of doors.values()){
    const was=passable(d),allowed=permitted(authorized,d);
    // Opening on approach is restricted to the player's correct floor. Other
    // actors may only hold a moving/open door; they cannot unlock a locked one.
    if(allowed&&near(player,d.b,Math.min(1.75,d.meta.maxApproachDistance)))d.hold=Math.max(d.hold,1.15);
    else d.hold=Math.max(0,d.hold-dt);
    const occupied=d.f>0&&(inSweep(player,d.b)||occupants().some(a=>inSweep(a,d.b)));
    d.target=(allowed&&d.hold>0)||occupied;
    d.f=d.target?Math.min(1,d.f+dt/.65):Math.max(0,d.f-dt/.65);
    if(was!==passable(d))collisionChanged=true;
   }
   return collisionChanged;
  },
  snapshot:()=>[...doors.values()].map(d=>({name:d.b.name,fraction:d.f,target:d.target,passable:passable(d)}))
 };
}
