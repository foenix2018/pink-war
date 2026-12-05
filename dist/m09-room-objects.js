import {roomCraft} from './m09-room-craft.js';
const gray=0x9ca3a0,gray2=0x525e5f,dark=0x3e4544,pink=0x874760,teal=0x638d87,light=0xa8d8ba,tan=0x9c8660,yellow=0xc7a246;
export function attachGardenRoomObjects(T,root,plan,solids){
 const kit=roomCraft(T,root,'M09 · entretien des Jardins',{span:28});
 function irrigation(name,o,{sample=false}={}){
  const p=kit.mk(name,[o.x,o.y,o.z]);
  const x=o.hx*.77,z=o.hz*.74,h=o.height;
  p.shell([0,h-.19,z],[x*1.35,.245,.31],dark);
  for(const u of [-x*.49,0,x*.49]){
   p.cyl([u,h-.046,z],[.096,.125,.11],gray);
   p.loop([u,h+.025,z],[.093,.018],teal,{rx:Math.PI/2});
   p.box([u,h+.043,z],[.16,.031,.048],gray);
  }
  p.box([0,h-.167,z+.167],[.23,.063,.029],yellow);
  if(sample){
   p.shell([x*.49,h-.088,z-.48],[.54,.20,.41],pink);
   for(const u of [-.16,0,.16])p.cyl([x*.49+u,h+.077,z-.48],[.045,.049,.15],tan);
  }
 }
 for(const s of solids.filter(o=>o.kind==='culture hydroponique'))irrigation(s.y===14?'Serres PINK · fertigation':'Pavillon · fertigation',s,{sample:true});
 const planter=solids.filter(o=>o.kind==='jardinière');
 const roseGarden=planter.filter(o=>o.y===32).sort((a,b)=>Math.hypot(a.x-92,a.z-4)-Math.hypot(b.x-92,b.z-4))[0];
 if(roseGarden)irrigation('Jardin fleuri',roseGarden,{sample:true});
 const core=kit.mk('JANUS · prises de sève',[-8,44,-112.8]);
 core.shell([0,.66,0],[1.22,.36,.33],gray2);
 for(const u of [-.42,0,.42]){
  core.cyl([u,.91,.03],[.107,.145,.22],gray);
  core.loop([u,1.05,.03],[.097,.022],pink,{rx:Math.PI/2});
  core.box([u,1.05,.03],[.19,.038,.049],teal);
 }
 core.box([0,.66,.173],[.71,.095,.026],yellow);
 for(const s of solids.filter(o=>o.kind==='bac intérieur'||o.kind==='bac de culture'))if(s.x<0)irrigation('Verrière des retrouvailles',s);
 for(const [name,x,y,z,yaw] of [['Sas · boîtier de service',-109.12,10,115.9,Math.PI/2],['Palier suspendu · regard',-113.8,18,8.35,0],['Pont central · regard',-10.6,26,24.5,0]]){
  const p=kit.mk(name,[x,y,z],yaw);
  if(name.startsWith('Sas')){
   p.shell([0,1.22,0],[.51,.64,.18],gray2);p.box([0,1.34,.097],[.33,.16,.026],teal);
   p.shell([0,1.04,.103],[.32,.08,.096],dark);
   for(const u of [-.095,.095])p.cyl([u,1.023,.158],[.041,.041,.035],gray,{rx:Math.PI/2});
  }else if(name.startsWith('Palier')){
   p.shell([0,.021,0],[.97,.036,.66],gray2);p.box([0,.042,0],[.79,.018,.49],dark);
   for(const u of [-.32,-.16,0,.16,.32])p.box([u,.053,0],[.051,.015,.42],gray);
  }else{
   p.shell([0,.027,0],[.62,.047,1.20],gray2);p.shell([0,.055,0],[.49,.037,1.05],dark);
   for(const w of [-.365,-.183,0,.183,.365])p.box([0,.084,w],[.36,.018,.034],teal);
   for(const u of [-.215,.215])p.cyl([u,.078,.494],[.03,.03,.018],gray);
  }
 }
 for(const f of plan.furniture){
  const p=kit.mk('Annexe / '+f.room,[f.x,f.y,f.z]);
  if(f.kind==='server'){
   for(const u of [-.54,.54])p.shell([u,1,0],[.10,1.96,.91],gray);
   p.shell([0,.15,0],[1.07,.27,.87],dark);p.shell([0,1.88,0],[1.08,.23,.87],dark);
   for(const y of [.42,.71,1,1.29,1.59]){
    p.shell([0,y,0],[1.04,.18,.81],gray2);p.box([-.14,y,.43],[.38,.096,.037],dark);
    p.box([.34,y,.444],[.069,.026,.015],light,{on:true});
    for(const u of [-.30,-.20,-.10,.0])p.box([u,y,.46],[.036,.044,.027],teal);
   }
  } else {
   for(const u of [-.727,.727])for(const w of [-.386,.386])p.box([u,.456,w],[.076,.91,.066],gray2);
   p.shell([0,.903,0],[1.75,.058,.99],gray);
   if(f.kind==='bench'){
    p.cyl([-.37,1.06,-.21],[.145,.162,.26],dark);p.cyl([-.37,1.19,-.21],[.13,.14,.045],teal);
    p.shell([.33,.97,.15],[.65,.079,.40],teal);
    for(const u of [.11,.24,.37,.50])p.cyl([u,1.08,.15],[.041,.046,.16],tan);
    p.box([.18,.952,-.25],[.47,.038,.29],0xd0c49c);
   } else {
    p.shell([0,1.064,-.09],[1.22,.22,.62],gray2);
    p.box([0,1.184,-.098],[.91,.024,.29],teal);
    p.box([-.15,1.102,.241],[.51,.016,.081],light);
    p.shell([.67,.994,.12],[.19,.137,.24],tan);
   }
  }
 }
 return kit.finish();
}
