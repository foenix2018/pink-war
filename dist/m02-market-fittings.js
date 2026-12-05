import {Assembly,limb,matrix} from './geo.js';
import {basinPlane,profileStrips} from './m01-greenhouse-basin.js';

// The Épars have reused municipal furniture for a communal kitchen and a
// reading table. Static art is batched, with the original gameplay proxies.
export function createMarketFitting(T,kind,{w,d,h,low,M}){
 const root=new T.Group();root.name='N02 / '+(kind==='kitchen'?'Cuisine commune des Épars':'Table d’étude des Épars');
 const batch=new Assembly();
 const put=(g,m,at=null)=>{batch.add(g,m,at,!low);g.dispose();};
 const box=(m,x,y,z,w0,h0,d0,yaw=0)=>put(new T.BoxGeometry(w0,h0,d0),m,matrix([x,y,z],[0,yaw,0]));
 const rod=(m,a,b,r=.016,n=8)=>put(limb(a,b,r,r,n),m);
 const cylinder=(m,x,y,z,r,h0,n=12)=>put(new T.CylinderGeometry(r,r,h0,n),m,matrix([x,y,z]));
 function perimeter(w,d,c,x=0,z=0){
  return [[-w/2+c+x,-d/2+z],[w/2-c+x,-d/2+z],[w/2+x,-d/2+c+z],[w/2+x,d/2-c+z],
    [w/2-c+x,d/2+z],[-w/2+c+x,d/2+z],[-w/2+x,d/2-c+z],[-w/2+x,-d/2+c+z]];
 }
 function stepped(m,rings,x=0,z=0){
  const rs=rings.map(([y,w,d,c])=>[y,perimeter(w,d,c)]);
  const at=matrix([x,0,z]),[last,top]=rs.at(-1);
  put(profileStrips(T,rs,.9),m,at);put(basinPlane(T,top,last),m,at);
 }
 function pot(x,z,r,height,m){
  const y=h+.022;
  const outer=[[r*.74,0],[r*.89,.027],[r*.95,height*.76],[r,height*.86],[r,height*.93],[r*.87,height],[0,height*1.04]];
  const geometry=new T.LatheGeometry(outer.map(p=>new T.Vector2(...p)),low?10:16,0,Math.PI*2);
  put(geometry,m,matrix([x,y,z]));
  for(const s of [-1,1]){
   const X=x+s*r*.82;
   rod(M.dark,[X,y+height*.73,z-.065],[X+s*.075,y+height*.73,z-.065],.015);
   rod(M.dark,[X,y+height*.73,z+.065],[X+s*.075,y+height*.73,z+.065],.015);
   rod(M.dark,[X+s*.075,y+height*.73,z-.065],[X+s*.075,y+height*.73,z+.065],.016);
  }
  cylinder(M.dark,x,y+height*1.04+.020,z,.048,.045,10);
 }
 if(kind==='kitchen'){
  stepped(M.dark,[[0,w-.28,d-.22,.14],[.085,w-.28,d-.22,.14],[.158,w-.16,d-.114,.115],[h-.14,w-.16,d-.114,.115]]);
  stepped(M.plate,[[h-.15,w-.19,d-.12,.15],[h-.100,w,d,.19],[h-.042,w,d,.19],[h,w-.11,d-.11,.14]]);
  for(let i=0;i<4;i++){
   const x=w*((i+.5)/4-.5),cab=w*.25-.16;
   stepped(i===1?M.dark:M.filterPaint,[[.18,cab-.08,.09,.028],[.23,cab,.10,.03],[h-.30,cab,.10,.03],[h-.18,cab-.08,.08,.028]],x,-d/2+.080);
   box(M.dark,x,h-.273,-d/2+.011,cab*.75,.032,.030);
   for(const s of [-1,1])rod(M.steel,[x+s*.18,h-.346,-d/2+.032],[x+s*.18,h-.346,-d/2-.002],.016);
   rod(M.steel,[x-.18,h-.346,-d/2-.002],[x+.18,h-.346,-d/2-.002],.018);
  }
  for(const x of [-w*.32,-w*.06,w*.17])cylinder(M.dark,x,h+.013,.055,.32,.034,low?10:16);
  pot(-w*.32,.055,.24,.29,M.steel);pot(-w*.06,.055,.205,.21,M.filterPaint);pot(w*.17,.055,.235,.14,M.steel);
  // Wash tray and a low gooseneck tap physically rest at the spare end.
  const sink=w*.36;
  stepped(M.dark,[[h-.003,.78,.62,.12],[h+.018,.80,.62,.12]],sink,.025);
  for(const z of [-.265,.315])box(M.steel,sink,h+.038,z,.72,.034,.036);
  for(const x of [sink-.376,sink+.376])box(M.steel,x,h+.038,.025,.037,.034,.57);
  const pts=[[sink,h+.025,.268],[sink,h+.29,.268],[sink,h+.385,.172],[sink,h+.356,.04],[sink,h+.298,.025]];
  put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),low?8:12,.027,6,false),M.steel);
  cylinder(M.steel,sink,h+.031,.268,.062,.060,10);
 }else{
  // Closed book cubbies define the old footprint, but the table has a stepped
  // wooden top, end braces, drawer fronts and personal reading objects.
  stepped(M.woodDark,[[.009,w-.23,d-.29,.14],[.09,w-.23,d-.29,.14],[.15,w-.127,d-.175,.14],[h-.17,w-.127,d-.175,.14]]);
  stepped(M.wood,[[h-.19,w-.11,d-.14,.13],[h-.103,w,d,.16],[h-.057,w,d,.16],[h,w-.10,d-.10,.14]]);
  for(const z of [-d*.29,0,d*.29]){
   stepped(M.wood,[[.14,.087,.58,.021],[.205,.101,.65,.025],[h-.23,.101,.65,.025],[h-.174,.087,.58,.021]],w/2-.066,z);
   box(M.dark,w/2-.012,h*.52,z,.021,.036,.34);
   rod(M.steel,[w/2-.003,h*.67,z-.112],[w/2-.003,h*.67,z+.112],.014);
  }
  for(const z of [-d*.435,d*.435]){
   rod(M.steel,[-w*.36,.14,z],[w*.32,h-.13,z],.029);
   box(M.dark,0,.117,z,w*.82,.075,.075);
  }
  for(const [x,z,r] of [[-.27,-d*.29,.16],[.27,-d*.26,-.22],[.26,d*.23,.13]]){
   box(M.woodDark,x,h+.019,z,.36,.038,.29,r);
   box(M.paper,x,h+.04,z,.307,.014,.249,r);
   box(M.wood,x,h+.051,z,.32,.010,.259,r);
  }
  // An open ledger and pencil establish the function without adding signage.
  for(const s of [-1,1])box(M.paper,s*.13,h+.015,.26,.245,.023,.32,0);
  rod(M.woodDark,[0,h+.031,.094],[0,h+.032,.42],.010);
  for(let i=0;i<5;i++){
   for(const s of [-1,1])box(M.woodDark,s*.125,h+.027,.129+i*.051,.171,.002,.006);
  }
  rod(M.steel,[.12,h+.035,.17],[.24,h+.037,.33],.008,6);
 }
 batch.build(root);for(const item of batch.items)item.geometry.dispose();batch.items.length=0;
 return root;
}
