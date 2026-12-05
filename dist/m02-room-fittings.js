import {compactFixedVertices} from './fixed-vertex-packing.js';
import {Assembly,bevelBox,limb,matrix} from './geo.js';
import {M02_DORMITORIES,civilLocalToWorld} from './rigid-civil-buildings.js';

export const N02_FITTING_HOSTS=Object.freeze({
 marche:{kind:'kitchen',x:6,z:95.6,y:1},dispensaire:{kind:'desk',x:24.8,z:82,y:.82},
 tour:{kind:'security-desk',x:0,z:-91.4,y:.97},coffre:{kind:'terminal',x:-18.6,z:-84,y:.72},
 quai:{kind:'crates',x:20,z:-84.4,y:1.55},
});
export function m02FittingFor(o){return Object.entries(N02_FITTING_HOSTS).find(([,v])=>v.kind===o.kind&&v.x===o.x&&v.z===o.z)?.[0]??null;}
export function m02RoomsFixtures(T,parent,M,{low=false}={}){
 function room(id,origin,place){
   const a=new Assembly(),g=new T.Group();g.name='N02 / petits objets / '+id;parent.add(g);
   const v=(p)=>origin(p);
   const drawer=(geo,m,p=[0,0,0],r=[0,0,0])=>{a.add(geo,m,matrix(v(p),r),false);geo.dispose();};
   const b=(m,p,w,h,d,r=.015,rot=[0,0,0])=>drawer(bevelBox(w,h,d,Math.min(r,h*.32,d*.24),1),m,p,rot);
   const tube=(m,p,q,r,r2=r,n=8)=>{const j=limb(v(p),v(q),r,r2,n);a.add(j,m,null,false);j.dispose();};
   const loop=(m,p,r,s,rot=[0,0,0],arc)=>drawer(new T.TorusGeometry(r,s,5,low?10:16,arc),m,p,rot);
   const book=(x,z,W,D)=>{
    b(M.woodDark,[x,.020,z],W,.04,D,.012);
    b(M.paper,[x,.045,z],W-.031,.017,D-.028,.005);
    for(let i=0;i<5;i++)b(i?M.dark:M.rust,[x,.054,z-D*.3+i*D*.14],W*.69-i*.009,.002,.003,.001);
   };
   const edgedTin=(x,z)=>{tube(M.steel,[x,.014,z],[x,.068,z],.082,.079,10);tube(M.dark,[x,.069,z],[x,.076,z],.065,.065,10);};
   place({b,tube,loop,drawer,book,edgedTin,M});
   const meshes=a.build(g);for(const mesh of meshes)compactFixedVertices(T,mesh.geometry);return meshes.length;
 }
 function onHost(name){
  const {x,y,z}=N02_FITTING_HOSTS[name];const at=([u,h,v])=>[x+u,y+h,z+v];
  switch(name){
   case 'marche':return room(name,at,({b,tube,loop,edgedTin})=>{
    // Enamel bowls nest visibly above a folded wash towel.
    b(M.sheet,[2.19,.018,.525],.57,.036,.34,.021);
    for(const [x,r] of [[2.10,.128],[2.12,.101]]){
     tube(M.plate,[x,.054,.525],[x,.119,.525],r*.58,r,12);loop(M.filterPaint,[x,.120,.525],r,.012,[-Math.PI/2,0,0]);
    }
    edgedTin(-2.31,.44);
    tube(M.wood,[-2.40,.029,-.19],[-2.23,.031,-.28],.022,.018,8);
    tube(M.plate,[-2.23,.031,-.28],[-2.14,.033,-.31],.034,.046,8);
   });
   case 'dispensaire':return room(name,at,({b,tube,book})=>{
    b(M.steel,[.13,.027,-.06],.38,.054,.27,.013);
    for(const z of [-.178,.058])b(M.white,[.13,.057,z],.36,.030,.037,.005);
    for(const [X,Z,r,h] of [[.06,-.10,.049,.12],[.19,-.02,.034,.084]]){
      tube(M.white,[X,.047,Z],[X,.047+h,Z],r,r*.73,10);tube(M.filterPaint,[X,.048+h,Z],[X,.073+h,Z],r*.56,r*.56,10);
    }
    book(-.35,.11,.32,.222);
    tube(M.steel,[.25,.025,.166],[.42,.025,.193],.008,.007,7);
   });
   case 'tour':return room(name,at,({b,tube,book})=>{
    // Physical visitor document tray at the empty outside corner.
    const x=-2.37,z=.32; b(M.helixBlack,[x,.02,z],.57,.039,.41,.010);
    for(const s of [-1,1])b(M.steel,[x+s*.262,.076,z],.033,.095,.379,.007);
    b(M.steel,[x,.067,z-.187],.51,.075,.026,.008);book(x,z,.44,.30);
    tube(M.helixRed,[-2.59,.094,.36],[-2.42,.094,.39],.009,.008,8);
    const y=2.19; b(M.plate,[y,.067,.21],.41,.133,.30,.015);
    b(M.dark,[y,.141,.205],.30,.021,.235,.006);
    for(const X of [y-.08,y,y+.08])b(M.helix,[X,.155,.138],.032,.006,.035,.002);
   });
   case 'coffre':return room(name,at,({b,tube})=>{
    // Bracket and cartridges sit on the side of the solid copy console.
    b(M.dark,[.53,.031,.48],.119,.061,.46,.010);
    for(let i=0;i<3;i++){
     b(M.plate,[.54,.098,.335+i*.129],.105,.139,.082,.008);
     b(M.helixWhite,[.591,.105,.335+i*.129],.010,.061,.05,.002);
     tube(M.dark,[.575,.169,.320+i*.129],[.575,.185,.350+i*.129],.006,.006,6);
    }
    for(const z of [.29,.68])b(M.steel,[.502,-.049,z],.065,.133,.03,.004);
   });
   case 'quai':return room(name,at,({b,tube,loop})=>{
    // Glove and red logistics straps placed on crate, within fixed cover.
    b(M.woodDark,[.26,.029,.08],.60,.060,.39,.010);
    const x=.23; b(M.cloth||M.sheet,[x,.076,.02],.22,.056,.24,.017);
    for(let i=0;i<4;i++)tube(M.cloth||M.sheet,[x-.09+i*.049,.072,.10],[x-.083+i*.048,.080,.20+(i%2)*.027],.022,.016,8);
    for(const [q,z] of [[-.27,.24],[-.48,-.05]])loop(M.helixRed,[q,.046,z],.082,.019,[-Math.PI/2,0,0]);
    b(M.steel,[.01,.07,-.066],.132,.047,.107,.013);
   });
  }
 }
 function wallFittings(){
  const cfg=[
   ['couloir',([x,y,z])=>[20.5+x,1.43+y,93.838-z],M.filterPaint],
   ['monte-charge',([x,y,z])=>[45.835-z,1.36+y,89.37+x],M.plate],
  ];
  return Object.fromEntries(cfg.map(([name,at,finish])=>[name,room(name,at,({b,tube,drawer})=>{
   const lift=name==='monte-charge';
   // Pressed enclosure with an open, recessed handhold; mounted flush above
   // walking space, never inserted into the lift doorway or camera corridor.
   const plate=lift?[[-.21,-.19],[.21,-.19],[.21,.17],[.15,.225],[-.16,.22],[-.21,.16]]:
    [[-.21,-.19],[.21,-.19],[.21,.17],[.15,.225],[-.16,.22],[-.21,.16]];
   const s=new T.Shape(plate.map(p=>new T.Vector2(...p)));
   const geo=new T.ExtrudeGeometry(s,{depth:.052,bevelEnabled:false,steps:1});
   drawer(geo,finish,[0,0,.053],[0,lift?-Math.PI/2:Math.PI,0]);
   b(M.dark,[0,.034,.118],lift?.035:.254,.22,lift?.254:.035,.011);
   for(const [y,m] of [[-.015,M.plate],[.065,M.white],[.145,M.amber]])b(m,[0,y,.144],lift?.013:.16,.023,lift?.16:.013,.003);
   for(const sx of [-1,1])tube(M.steel,[sx*.123,-.097,.143],[sx*.123,-.098,.177],.009);
   tube(M.steel,[-.123,-.098,.176],[.123,-.098,.176],.012);
   for(const dx of [-.15,.15])tube(M.dark,[dx,.12,.021],[dx,.27,.028],.014);
  })]));
 }
 function dormitories(){
  const styles=[M.fabric,M.wood,M.filterPaint];
  return Object.fromEntries(M02_DORMITORIES.map((s,i)=>[s.id,room(s.id,([x,y,z])=>civilLocalToWorld(s,-(s.w/2-.71)+x,.795+y,-s.d*.18+z),({b,tube,loop})=>{
   // Preserve the authoring footprint while removing the box-as-bed visual.
   // Post legs, corner lugs, transverse slats, cushion and mattress have true clearances.
   for(const x of [-.295,.295])for(const z of [-.68,.68]){
    tube(M.steel,[x,-.75,z],[x,-.136,z],.024,.019,8);
    b(M.dark,[x,-.755,z],.064,.06,.073,.014);
   }
   for(const x of [-.322,.322]){
    tube(M.steel,[x,-.197,-.74],[x,-.197,.74],.025,.025,8);
    for(const z of [-.68,.68])b(M.dark,[x,-.182,z],.075,.074,.073,.014);
   }
   for(const z of [-.66,-.34,0,.34,.66])tube(M.wood,[-.294,-.201,z],[.294,-.201,z],.018,.017,7);
   b(i===1?M.fabric:M.sheet,[0,-.077,0],.702,.149,1.491,.035);
   b(M.sheet,[0,.037,-.516],.546,.074,.342,.032,[0,.08,0]);
   for(const z of [-.716,.716])b(M.fabric,[0,-.073,z],.640,.043,.010,.003);
   const z=.41;
   // Separate life traces at the foot of the cot: tailored folding, a
   // carry pouch, or a sewn satchel. The three interiors do not copy props.
   if(i===0){
    b(styles[i],[0,.037,z],.62,.074,.30,.023);
    for(const q of [-1,1])tube(M.wood,[-.29,.061,z+q*.087],[.29,.061,z+q*.087],.019,.017,9);
   }else if(i===1){
    b(M.dark,[.10,.063,z],.33,.126,.26,.034);
    b(M.wood,[.10,.132,z-.06],.28,.027,.145,.012);
    for(const x of [-.015,.214])tube(M.steel,[x,.13,z-.10],[x,.13,z+.09],.011);
   }else{
    b(M.filterPaint,[-.10,.073,z],.34,.146,.26,.030);
    b(M.dark,[-.10,.151,z+.06],.28,.021,.111,.008);
    loop(M.plate,[-.10,.151,z-.069],.081,.011,[0,0,0],Math.PI);
   }
  })]));
 }
 return {onHost,wallFittings,dormitories};
}
