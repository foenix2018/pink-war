const f=a=>Object.freeze(a.map(Object.freeze));
export const ESCAPE_X=105,ESCAPE_Y=12;
export const ESCAPE_WALL=4.83,ESCAPE_SPRING=2.26,ESCAPE_RISE=3.63;
export const ESCAPE_LIMITS=Object.freeze({mouth:-39.86,join:-.64,end:42.81,branchStart:-32.43,branchEnd:-25.08});
export const ESCAPE_VIEWS=f([
 ['Cour → entrée de secours',[104.2,13.89,-49.4],[105.12,14.83,-23.0]],
 ['Raccord couvert / seuil du tunnel',[103.65,13.78,-17.30],[105.25,14.55,9.12]],
 ['Tunnel / relais AEGIS',[105.52,13.83,37.14],[103.87,14.57,16.33]],
 ['Dérivation vers la crête',[103.3,13.71,-30.88],[114.30,14.36,-27.34]],
]);
export const ESCAPE_RIBS=Object.freeze([-39.10,-35.31,-31.68,-25.01,-20.71,-15.73,-10.07,-5.01,-.74,4.52,10.06,15.86,21.52,27.18,32.87,38.50,42.34]);
export const ESCAPE_LAMPS=Object.freeze([-37.40,-34.06,-29.17,-24.29,-19.75,-14.72,-9.41,-4.40,.09,5.17,10.76,16.50,22.17,27.78,33.50,39.12]);
const wall=(id,side,a,b)=>({id,x:ESCAPE_X+side*(ESCAPE_WALL+.205),z:(a+b)*.5,y:ESCAPE_Y,w:.41,d:b-a,h:ESCAPE_SPRING+.25,kind:'wall'});
export const ESCAPE_WALL_PARTS=f([
 wall('ouest',-1,-38.60,42.80),
 wall('est-seuil',1,-38.60,ESCAPE_LIMITS.branchStart),
 wall('est-tunnel',1,ESCAPE_LIMITS.branchEnd,42.80),
 {id:'branche-linteau',x:110.06,z:-28.75,y:15.84,w:1.04,d:7.55,h:.75,kind:'lintel'},
 {id:'branche-ouest-jambe',x:110.25,z:-32.46,y:12,w:1.13,d:.44,h:4.51,kind:'pier'},
 {id:'branche-est-jambe',x:110.25,z:-25.03,y:12,w:1.13,d:.46,h:4.51,kind:'pier'},
 ...[-1,1].map(s=>({id:'soutien-parvis-'+s,x:ESCAPE_X+s*6.10,z:-39.63,y:12,w:1.55,d:3.17,h:2.41,kind:'pier'})),
 ...[-1,1].map(s=>({id:'grand-seuil-'+s,x:ESCAPE_X+s*5.36,z:-39.12,y:12,w:.94,d:1.44,h:4.16,kind:'pier'})),
]);
export const ESCAPE_BOXES=f([
 {id:'ecoulement',x:109.12,z:21.7,y:12,w:.50,d:1.16,h:1.68,kind:'service'},
 {id:'ventilation',x:100.58,z:13.33,y:12,w:.61,d:2.52,h:1.86,kind:'service'},
 {id:'reserve',x:100.58,z:34.65,y:12,w:.58,d:1.44,h:1.60,kind:'service'},
]);
export function roofY(x){return ESCAPE_Y+ESCAPE_SPRING+ESCAPE_RISE*Math.sqrt(Math.max(0,1-Math.pow((x-ESCAPE_X)/ESCAPE_WALL,2)));}
export function escapeTunnelColliders(){
 const floor=[...ESCAPE_WALL_PARTS,...ESCAPE_BOXES].map(p=>({id:'m16-escape-'+p.id,kind:'tunnel-'+p.kind,x:p.x,z:p.z,y:p.y,hx:p.w*.5,hz:p.d*.5,height:p.h,navPad:.08}));
 for(let i=0,n=12;i<n;i++){
  const w=2*ESCAPE_WALL/n,x=ESCAPE_X-ESCAPE_WALL+(i+.5)*w;
  const y=Math.min(roofY(x-w*.5),roofY(x+w*.5));
  // The headroom immediately above the side exit stays clear to match the real opening.
  const ranges=(i===n-1)?[[-39.5,ESCAPE_LIMITS.branchStart],[ESCAPE_LIMITS.branchEnd,42.81]]:[[-39.5,42.81]];
  for(const [j,[a,b]] of ranges.entries())floor.push({id:'m16-escape-voute-'+i+'-'+j,kind:'tunnel-roof',x,z:(a+b)*.5,y,hx:w*.5,hz:(b-a)*.5,height:.51,navPad:.02,walkableSurface:true,surface:'concrete'});
 }
 return floor;
}
export function escapeGrateAt(x,z){return Math.abs(x-108.70)<.235&&z>=-24.65&&z<=41.6;}
export function escapeFloorAt(x,z){return Math.abs(x-ESCAPE_X)<4.83&&z>=-40.42&&z<=43.0;}
export function escapePlanningReservations(){return [{x:105,z:20.9,y:12,hx:4.05,hz:19.2,height:2.18}];}
