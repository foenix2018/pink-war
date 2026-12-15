// Plan in world metres. The spine is an actual replacement of the floor,
// not a second plane placed on the old room materials.
const area=(x1,x2,z1,z2)=>({x1,x2,z1,z2});
const good=r=>r.x2-r.x1>.001&&r.z2-r.z1>.001;
export const overlapsJanus=(a,b)=>a.x1<b.x2-.0001&&a.x2>b.x1+.0001&&a.z1<b.z2-.0001&&a.z2>b.z1+.0001;
export function cutJanusRect(a,b){
 if(!overlapsJanus(a,b))return [a];
 const x1=Math.max(a.x1,b.x1),x2=Math.min(a.x2,b.x2),z1=Math.max(a.z1,b.z1),z2=Math.min(a.z2,b.z2);
 return [
  area(a.x1,x1,a.z1,a.z2),area(x2,a.x2,a.z1,a.z2),
  area(x1,x2,a.z1,z1),area(x1,x2,z2,a.z2)
 ].filter(good);
}
const minus=(p,cuts)=>cuts.reduce((parts,cut)=>parts.flatMap(a=>cutJanusRect(a,cut)),[p]);
const touch=(p,t)=>p.x1+.015<t[0]&&p.x2-.015>t[0]&&p.z1+.015<t[1]&&p.z2-.015>t[1];
export const JANUS_OPEN_LINKS=Object.freeze([
 {id:'cour-quai',axis:'z',fixed:-5,centre:83,width:12,y:0,depth:[12.3,12]},
 {id:'couloir-securite',axis:'z',fixed:-45,centre:-10,width:20,y:0,depth:[8,8]},
 {id:'galerie-supervision',axis:'z',fixed:35,centre:-48,width:13.6,y:0,depth:[8,8]}
].map(Object.freeze));
export const JANUS_ROUTE_RUNS=Object.freeze([
 area(-4.69,1.02,59.7,85.91),      // rain-side dock walkway, outside the workshop envelope
 area(-1.48,14.48,59.31,61.76),   // docks-to-badge walk; stops short of the kiosk body
 area(-69.8,-5.17,-12.66,-7.34), // security corridor and its open end
 area(-74.0,-66.1,-40.2,-34.30), // archive-door approach
 area(-36.0,41.30,-50.8,-45.20), // continuous gallery at the tower foot
 area(76.02,82.48,-72.84,-53.05),// level-grade spur on the dry side of the antenna ramp
 area(80.42,89.79,-54.74,-50.58),// service route heads round the ramp foot
 area(85.29,90.71,-54.00,-.98)   // formerly the unmarked strip between roof precinct and lift
].map(Object.freeze));
const widths={portique:5.86,sas:5.84,securite:5.82,archives:5.84,galerie:5.82,toit:5.82,ascenseur:3.88,
 'cour-quai':7.6,'couloir-securite':5.4,'galerie-supervision':5.58};
const depths={portique:[7.0,7.4],sas:[7.5,7.15],securite:[6.5,7],archives:[5.7,5.5],galerie:[6.7,6],toit:[6.7,7.8],ascenseur:[7.2,.23]};
export function janusThresholds(doors){
 return [...doors,...JANUS_OPEN_LINKS].map(d=>{
  const [a,b]=d.depth??depths[d.id],half=widths[d.id]/2,c=d.centre,f=d.fixed;
  return {...d,w:2*half,area:d.axis==='x'?area(c-half,c+half,f-a,f+b):area(f-a,f+b,c-half,c+half)};
 });
}
export function partitionJanusDeck(areas,doors){
 const threshold=janusThresholds(doors),spine=[];
 for(const a of [...threshold.map(d=>d.area),...JANUS_ROUTE_RUNS])spine.push(...minus(a,spine));
 // Preserve declaration priority only where rooms actually overlap.
 const sealed=[],rooms={};
 for(const a of areas){
  rooms[a.id]=minus(area(a.x1,a.x2,a.z1,a.z2),[...spine,...sealed]);
  sealed.push(area(a.x1,a.x2,a.z1,a.z2));
 }
 return {spine,rooms,threshold};
}
export function janusRouteSurfaceAt(part,x,z){
 if(part.spine.some(p=>touch(p,[x,z])))return 'spine';
 return Object.entries(part.rooms).find(([,arr])=>arr.some(p=>touch(p,[x,z])))?.[0]??null;
}
export function renderJanusThresholds({doors,FLOORS,M,piece,floorRect,low,customLiftLanding=false}){
 const all=janusThresholds(doors);
 for(const d of all){
  if(d.id==='ascenseur'&&customLiftLanding)continue;
  const c=d.centre,f=d.fixed,w=d.w;
  const X=d.axis==='x',p=(m,u,y,v,wide,h,deep)=>piece(m,X?c+u:f+v,y,X?f+v:c+u,X?wide:deep,h,X?deep:wide);
  const F=(m,u0,u1,v0,v1,y)=>X?floorRect(m,c+u0,c+u1,f+v0,f+v1,y):floorRect(m,f+v0,f+v1,c+u0,c+u1,y);
  // Drain and movement joint sit clear of the rolling/slide track.
  const exit=d.id==='ascenseur', wet=['cour-quai','portique','toit','ascenseur'].includes(d.id);
  if(wet){
   const t=exit?-.72:d.id==='cour-quai'?-1.35:.98;
   F(M.joinSeal,-w/2+.102,w/2-.102,t-.181,t+.181,.012);
   for(let u=-w/2+.18;u<w/2-.18;u+=low?.163:.105)
    F(M.joinSteel,u,u+.043,t-.142,t+.142,.014);
   for(const v of [t-.17,t+.163])F(M.joinSteel,-w/2+.11,w/2-.11,v,v+.009,.016);
  }
  // Protected sill and its anchor plates. No raised rail crosses the clear floor.
  const sill=exit?-.19:-.372;
  F(M.joinSeal,-w/2+.052,w/2-.052,sill-.022,sill+.022,.011);
  F(M.joinSteel,-w/2+.065,w/2-.065,sill+.026,sill+.066,.013);
  for(const s of [-1,1]){
   const u=s*(w/2-.135);
   if(!exit)for(const v of [-1.80,1.42]){
    F(M.routeCool,u-.031,u+.031,v-.69,v+.69,.0135);
    F(M.joinSteel,u-.080,u+.080,v-.039,v+.039,.0145);
   }
   for(const v of [sill-.109,sill+.123]){
    F(M.joinSteel,u-.046,u+.046,v-.034,v+.034,.015);
   }
   // Only existing enclosed jambs get their protective feet, outside the opening.
   if(!d.depth&&!exit){
    const outside=s*(d.width/2+.22);
    for(const n of [-1,1]){
     p(M.agedSteel,outside,.021,n*.339,.37,.11,.182);
     p(M.steel,outside,.128,n*.359,.290,.28,.112);
    }
   }
  }
 }
 const ramps=FLOORS.filter(f=>f.ramp);
 for(const f of ramps){
  const x=(f.x1+f.x2)/2,w=f.x2-f.x1;
  for(const [z,y] of [[f.start-.17,f.from+.016],[f.z2+.17,.016]]){
   floorRect(M.joinSeal,x-w/2+.06,x+w/2-.06,z-.146,z+.146,y);
   floorRect(M.joinSteel,x-w/2+.09,x+w/2-.09,z+.076,z+.130,y+.004);
   for(let i=1;i<(low?5:9);i++){
    const u=x-w/2+(i/(low?5:9))*w;
    floorRect(M.steel,u-.025,u+.025,z-.069,z-.010,y+.005);
   }
  }
 }
 return {thresholds:all.length,ramps:ramps.length,runs:JANUS_ROUTE_RUNS.length};
}

export const JANUS_CANOPY=Object.freeze({
 floor:{x:88,z:-29.62,hx:3.64,hz:8.38,y:3.97,height:.24},
 gallery:{x:36.12,z:-48.03,hx:3.24,hz:3.00,y:8.70,height:.18},
 posts:Object.freeze([84.84,91.16].flatMap(x=>[-37.19,-30.00,-22.22].map(z=>Object.freeze({x,z}))))
});
export function janusLinkColliders(){
 return [
  ...JANUS_CANOPY.posts.map(p=>({...p,kind:'janus-link-post',surface:'metal',hx:.166,hz:.166,y:0,height:3.97,navPad:.3})),
  ...['floor','gallery'].map(k=>({...JANUS_CANOPY[k],kind:'janus-link-roof',surface:'metal',navPad:.22}))
 ];
}
export function renderJanusCanopies(M,piece,box){
 const c=JANUS_CANOPY.floor,g=JANUS_CANOPY.gallery;
 const top=(c,m)=>box(m,c.x-c.hx,c.x+c.hx,c.y,c.y+c.height,c.z-c.hz,c.z+c.hz,{skip:[]});
 top(c,M.agedSteel);top(g,M.agedSteel);
 for(const p of JANUS_CANOPY.posts){
  piece(M.joinStone,p.x,0,p.z,.47,.105,.47);
  piece(M.agedSteel,p.x,.105,p.z,.26,c.y-.103,.265);
  for(const [x,z] of [[-.164,-.164],[+.164,-.164],[-.164,+.164],[+.164,+.164]])
   piece(M.steel,p.x+x,.104,p.z+z,.042,.054,.042);
  piece(M.steel,p.x,c.y-.22,p.z,.41,.26,.40);
 }
 for(const x of [84.84,91.16]){
  piece(M.graphite,x,c.y-.115,c.z,.26,.19,2*c.hz);
  piece(M.steel,x,c.y+c.height-.038,c.z,.135,.11,2*c.hz);
 }
 for(const z of [-37.19,-30,-22.22]){
  piece(M.agedSteel,c.x,c.y-.10,z,7.15,.105,.26);
  piece(M.steel,c.x,c.y-.161,z,6.42,.065,.30);
  piece(M.ledWhite,c.x,c.y-.187,z,1.12,.032,.17);
 }
 // Gallery ceiling extends at its own elevation. Two spreader rods are
 // attached to the solid higher ceiling of SUPERVISION (band -50…-40).
 for(const z of [-49.56,-46.58]){
  piece(M.steel,38.54,g.y+g.height,z,.155,14-g.y-g.height,.148);
  piece(M.agedSteel,38.54,13.935,z,.43,.075,.49);
  piece(M.graphite,36.17,g.y-.11,z,6.34,.16,.23);
  piece(M.ledWhite,36.14,g.y-.14,z,1.44,.038,.15);
 }
 return 2;
}

// A roof stops falling drops below its elevation. The original two-metre
// slots remain open to both the weather and the night sky.
const rainCanopies=[JANUS_CANOPY.floor,JANUS_CANOPY.gallery];
export function janusRainShelterAt(roofAreas,x,z){
 let top=-Infinity;
 for(const p of rainCanopies){
  if(Math.abs(x-p.x)<p.hx&&Math.abs(z-p.z)<p.hz)top=Math.max(top,p.y+p.height);
 }
 for(const a of roofAreas){
  if(x<=a.x1||x>=a.x2||z<=a.z1||z>=a.z2)continue;
  if((z-a.z1)%12<10)top=Math.max(top,a.roof+.08);
 }
 return top;
}
