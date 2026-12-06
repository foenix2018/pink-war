import { Assembly, bevelBox, limb, matrix, profile } from './geo.js';
import { metricUvs } from './m19bis-front-materials.js';
import { createEnemyFactory } from './enemies.js';
import { HALL_ACTORS, HALL_COVERS, HALL_FLOORS, SENTINEL_HALL as P } from './m19bis-sentinel-plan.js';

export function buildSentinelHall(T,root,M,surfaces,{low=false}={}) {
 const {y,z}=P;
 const hall=new T.Group(),shell=new T.Group(),gate=new T.Group();
 hall.name='19 bis / Hall des sentinelles';shell.name='Hall / toiture et voûtes hautes';hall.visible=false;root.add(hall);hall.add(shell,gate);
 const lamp=(c)=>new T.MeshBasicMaterial({color:c,toneMapped:false});
 const mats={
  concrete:surfaces.thresholdConcrete,deck:surfaces.thresholdDeck,steel:surfaces.plate,coal:surfaces.burnt,
  iron:M.iron,dark:M.dark,
  brass:new T.MeshStandardMaterial({color:0x9b6242,roughness:.72,metalness:.31}),
  rubber:new T.MeshStandardMaterial({color:0x252731,roughness:.92}),
  zinc:new T.MeshStandardMaterial({color:0x727d87,roughness:.58,metalness:.46}),
  glass:new T.MeshPhysicalMaterial({color:0x25445c,roughness:.29,metalness:.20,clearcoat:.65,emissive:0x143348,emissiveIntensity:.37}),
  soda:lamp(0xffbf86),cold:lamp(0xa6d7f0),red:lamp(0xef3d59),white:lamp(0xffead9),blue:lamp(0x5eceff),rose:M.rose
 };
 const met={concrete:5.24,deck:3.85,steel:3.0,coal:3.28};
 const base=new Assembly(),top=new Assembly(),door=new Assembly();let a=base;
 const add=(g,key,m=null)=>{
  if(met[key]){const u=metricUvs(g,m,met[key]);a.add(u,mats[key],null,false);u.dispose();}
  else a.add(g,mats[key],m,false);
  g.dispose();
 };
 const box=(key,x,h,zz,w,th,d,r=.075,rot=[0,0,0])=>add(bevelBox(w,th,d,Math.min(r,Math.min(w,th,d)/3),1),key,matrix([x,h,zz],rot));
 const bar=(key,start,end,r,r1=r,n=low?6:9)=>add(limb(start,end,r,r1,n),key);
 const panel=(key,x,points,width)=>add(profile(points,width,.045),key,matrix([x,y,z]));
 const r=(i)=>{const v=Math.sin(i*17.013+2.17)*43758.5453;return v-Math.floor(v);};
 // Shared floor support and visible grouted slabs at the exact walking height.
 for(const p of HALL_FLOORS)box('coal',p.x,y-.30,p.z,p.hx*2,.60,p.hz*2,.125);
 for(let i=0;i<11;i++)for(let j=0;j<7;j++){
  const w=4.03,d=4.49,x=302.73+(i+.5)*w,zz=z+(j-3)*d;
  box((i+j)%5?'deck':'concrete',x,y-.012,zz,w-.038,.044,d-.047,.008);
  if(j===2||j===4){
   box('iron',x,y+.012,zz+(j===2?-.67:.67),w-.06,.032,.106,.007);
   if(i%3===0)box('brass',x,y+.026,zz+(j===2?-.67:.67),.39,.022,.092,.008);
  }
 }
 for(const s of [-1,1]){
  const side=z+s*15.90;
  box('concrete',298.0,y+4.22,z+s*4.74,11.86,8.48,.61,.12);
  box('concrete',303.25,y+9.28,z+s*10.31,1.14,18.55,11.14,.21);
  box('concrete',345.64,y+10.2,z+s*10.04,1.65,20.4,11.76,.17);
  box('coal',350.8,y+3.99,z+s*4.15,8.64,8.0,.78,.17);
  for(let i=0;i<8;i++){
   const h=i%3===0?19.9:19.1, x=305.46+i*5.53;
   box('concrete',x,y+h*.51,side,5.48,h,1.05,.16);
   box('coal',x,y+3.65,side-s*.64,5.34,6.1,.36,.13);
   // Service wall is built in bays: recessed grille, return lip, duct and clamps.
   for(let j=0;j<(low?6:10);j++)
    box('iron',x+(j-(low?2.5:4.5))*(low?.60:.37),y+3.6,side-s*.88,.17,3.8,.26,.055);
   box('steel',x,y+5.73,side-s*.83,4.07,.20,.30,.055);
   box('steel',x,y+1.49,side-s*.83,4.07,.20,.30,.055);
   box('dark',x,y+8.8,side-s*.93,5.49,.72,.92,.19);
   bar('steel',[x-2.69,y+7.86,side-s*1.04],[x+2.74,y+7.86,side-s*1.04],.175,.175,8);
   bar('brass',[x-2.72,y+7.55,side-s*1.04],[x+2.72,y+7.55,side-s*1.04],.045,.045,6);
   for(const j of [-1,1]){
    box('iron',x+j*1.94,y+7.73,side-s*1.11,.22,.71,.83,.089);
    box('steel',x+j*2.7,y+6.90,side-s*.73,.66,13.55,.65,.14);
   }
   if(i%2===0){
    box('dark',x,y+9.1,side-s*1.72,2.4,.74,2.74,.19);
    box('iron',x,y+8.65,side-s*2.1,1.67,.37,1.33,.16);
    box(i>3?'cold':'soda',x,y+8.444,side-s*2.1,1.39,.052,.59,.02);
    bar('steel',[x-1.08,y+9.16,side-s*2.44],[x-1.08,y+12.63,side-s*.75],.09);
   }
  }
  // The arched ribs spring from actual abutments and the segments read as a load path.
  for(const x of [304.02,311.67,319.61,327.67,335.64,343.55]){
    panel('coal',x,[[s*14.64,.1],[s*13.72,.1],[s*13.72,7.1],[s*10.66,13.0],[s*11.72,13.85],[s*15.0,8.2]],1.37);
    panel('steel',x-.76,[[s*14.03,.22],[s*13.87,.22],[s*13.87,7.22],[s*10.52,13.35],[s*10.78,13.65],[s*14.17,7.70]],.23);
  }
  bar('steel',[294.6,y+5.05,z+s*3.86],[303.4,y+5.05,z+s*3.86],.26,.26,9);
  bar('iron',[347.20,y+4.07,z+s*3.61],[354.40,y+4.07,z+s*3.61],.27,.27,9);
 }
 for(const [i,p] of HALL_COVERS.entries()){
   const zz=z+p.dz,h=p.high;
   box('coal',p.x,y+h*.47,zz,p.hx*1.95,h*.93,p.hz*1.96,.14);
   const d=zz-z,w=p.hz;
   panel('steel',p.x,[[d-w,h*.46],[d-w*.94,h*.76],[d-w*.62,h],[d+w*.58,h],[d+w*.94,h*.79],[d+w,h*.48]],p.hx*1.97);
   box('zinc',p.x,y+h*.61,zz,p.hx*2.00,.16,p.hz*1.99,.052);
   box('iron',p.x-.98*p.hx,y+h*.44,zz,.17,.81,p.hz*.97,.075);
   for(const q of [-1,1])bar('zinc',[p.x-p.hx-.082,y+.27,zz+q*.58*p.hz],[p.x-p.hx-.082,y+h*.49,zz+q*.41*p.hz],.052,.080,6);

   box('concrete',p.x,y+.12,zz,p.hx*2.06,.24,p.hz*2.04,.064);
   for(const s of [-1,1]){
    box('iron',p.x+s*p.hx*.93,y+h*.46,zz,.16,h*.79,p.hz*1.58,.05);
    for(const n of [-1,1]){
     box('steel',p.x+s*p.hx*.96,y+h*.73,zz+n*p.hz*.72,.24,.71,.20,.035);
     if(!low)bar('iron',[p.x+s*p.hx*.96,y+h*.52,zz+n*p.hz*.42],[p.x+s*p.hx*.96,y+.22,zz+n*p.hz*.74],.075);
    }
   }
   box(i%2?'soda':'cold',p.x-.97*p.hx,y+h*.90,zz,.061,.092,.32,.022);
 }
 for(const spec of [{...P.console,lamp:'soda'},{...P.landing,lamp:'cold'}]){
  box('dark',spec.x,y+.16,spec.z,.84,.32,.92,.10);
  bar('steel',[spec.x+.23,y+.28,spec.z],[spec.x+.02,y+1.17,spec.z],.18,.15);
  box('coal',spec.x-.08,y+1.18,spec.z,.67,.47,.86,.12,[0,0,-.17]);
  box('iron',spec.x-.423,y+1.23,spec.z,.09,.307,.69,.049,[0,0,-.17]);
  box(spec.lamp,spec.x-.478,y+1.24,spec.z,.047,.165,.49,.031,[0,0,-.17]);
  bar('iron',[spec.x+.24,y+.19,spec.z],[spec.x+.49,y+.11,spec.z+.79],.054);
 }
 // Observation bay to one flank, distribution stack to the other.
 // The conduits can be followed from the insulated cabinet to the emplacements.
 const bx=345.37;
 for(const s of [-1,1]){
   const zz=z+s*10.0;
   box('coal',bx-.34,y+10.06,zz,1.32,7.91,8.48,.29);
   box('steel',bx-1.10,y+10.10,zz,.54,6.70,7.61,.21);
   for(let i=0;i<5;i++){
    const q=zz+(i-2)*1.38;
    box('iron',bx-1.46,y+10.44,q,.30,4.76,1.30,.095);
    box(s<0?'glass':'coal',bx-1.638,y+10.43,q,.067,4.11,1.07,.043);
    if(s<0)box('cold',bx-1.685,y+8.67,q,.025,.073,.77,.012);
    else for(let j=0;j<(low?3:6);j++)box(j%3?'iron':'zinc',bx-1.69,y+8.83+j*.57,q,.19,.16,.89,.031);
   }
   box('zinc',bx-1.51,y+7.82,zz,1.34,.42,8.26,.105);
   box('coal',bx-1.05,y+14.23,zz,2.77,.82,8.51,.18);
   for(const q of [-1,1])bar('iron',[bx-2.24,y+7.76,zz+q*3.2],[bx-.48,y+5.25,zz+q*3.2],.18,.13);
 }
 const routeA=[[344.5,y+5.98,z+10.31],[342.6,y+.68,z+10.31],[342.6,y+.075,z+6.85],[323.6,y+.075,z+6.85],[323.6,y+.075,z+2.67]];
 const routeB=[[344.5,y+5.98,z-10.72],[341.1,y+.69,z-10.72],[340.9,y+.075,z-8.67],[324.0,y+.075,z-8.67],[324.0,y+.075,z-1.20]];
 for(const route of [routeA,routeB])for(let i=1;i<route.length;i++){
   const a=route[i-1],b=route[i];
   bar('rubber',a,b,.081,.081,8);bar('brass',a.map((v,k)=>v+(k===2?.18:0)),b.map((v,k)=>v+(k===2?.18:0)),.033,.033,6);
   const p=a.map((v,k)=>(v+b[k])*.50);
   if(p[1]<y+.25)box('iron',p[0],p[1]+.044,p[2],.19,.079,.40,.024);
 }
 for(const s of [-1,1])for(let i=0;i<5;i++){
   const x0=308.15+8.2*i,q=z+s*11.35;
   box('dark',x0,y+.015,q,1.71,.036,.55,.013);
   for(let j=0;j<7;j++)box('zinc',x0+(j-3)*.214,y+.035,q,.066,.029,.42,.008);
 }
 // Recessed overhead aperture continues to the real gate behind the terminal.
 box('coal',345.75,y+13.34,z,1.79,13.40,8.64,.32);
 for(const s of [-1,1]){
  box('iron',345.45,y+3.32,z+s*4.13,2.26,6.64,.57,.17);
  box('soda',344.26,y+3.74,z+s*4.19,.08,4.30,.079,.019);
 }
 // The next room is a separate milestone. A closed bulkhead is visible
 // beyond this vestibule, not an invisible edge or the sacrifice set.
 box('steel',354.43,y+3.59,z,.36,7.20,8.56,.14);
 box('coal',354.18,y+3.22,z,.23,5.5,6.9,.13);
 for(let i=0;i<9;i++)box('iron',354.03,y+.59+i*.68,z,.18,.13,6.72,.031);
 box('soda',353.90,y+4.15,z,.052,.107,1.89,.016);
 a=top;
 box('coal',298.4,y+7.4,z,11.65,.72,9.78,.18);
 box('coal',350.85,y+7.8,z,8.45,.59,8.95,.18);
 box('concrete',324.88,y+19.2,z,44.30,1.10,32.06,.21);
 for(const x of [304.02,311.67,319.61,327.67,335.64,343.55]){
  panel('coal',x,[[-11.70,13.85],[-7.4,17.90],[-4.8,18.65],[4.8,18.65],[7.4,17.90],[11.70,13.85],[10.61,12.83],[6.88,16.59],[4.59,17.39],[-4.59,17.39],[-6.88,16.59],[-10.61,12.83]],1.37);
  box('iron',x,y+17.7,z,.78,1.31,8.75,.22);
  box('dark',x,y+16.9,z,2.42,.51,5.8,.14);
  for(const s of [-1,1])box('cold',x,y+16.59,z+s*1.21,1.28,.071,1.65,.022);
 }
 a=door;
 for(let j=0;j<9;j++)box(j%3===1?'iron':'steel',P.door,.379+j*.73,z,1.12,.728,8.37,.10);
 for(const s of [-1,1])box('coal',P.door-.59,3.35,z+s*2.37,.27,6.35,.67,.125);
 box('soda',P.door-.75,3.34,z,.07,.092,2.28,.020);
 for(const [assemblage,group] of [[base,hall],[top,shell],[door,gate]]){
  assemblage.build(group);for(const item of assemblage.items)item.geometry.dispose();assemblage.items.length=0;
 }
 const warm=new T.PointLight(0xffbc82,570,23,2),cool=new T.PointLight(0x8bc5ef,795,25,2);
 warm.position.set(312.7,y+7.83,z-4.1);cool.position.set(335.7,y+9.3,z+2.2);hall.add(warm,cool);
 const props=createEnemyFactory({monster:mats.coal,monsterFace:mats.iron,cyan:mats.blue,rose:mats.rose,violet:mats.blue,pale:mats.white},{detail:low?'low':'medium'});
 let models=null;
 // Costlier rigs are constructed only when this sector is first seen.
 function spawnModels(){
  models=HALL_ACTORS.map(s=>{const m=props.create(s.form==='se04',true,s.form);m.visible=false;hall.add(m);return m;});
 }
 return {update(t,state,{near,cutaway=false,gameTime=t}={}){
  hall.visible=near;if(!near)return;
  shell.visible=!cutaway;gate.position.y=y+state.height;
  if(!models&&state.actors.some(q=>q.body||state.active&&!state.done))spawnModels();
  models?.forEach((m,i)=>{
   const e=state.actors[i].body;m.visible=!!e;if(!e)return;
   m.position.set(e.x,e.elevation,e.z);m.rotation.set(0,e.yaw||0,0);m.userData.animate(gameTime,e.phase,true,e,gameTime);
  });
 },stats:()=>({batches:base.meshes.length+top.meshes.length+door.meshes.length,coverUnits:HALL_COVERS.length,closedRoof:true,physicalGate:true})};
}
