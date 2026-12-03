// Service steel on the dam crest. The upper span is not part of the walking route.
export const DAM_CREST_GANTRIES=Object.freeze([
 {x:4.9,code:'G-01',purpose:'RELAIS TRONÇON OUEST'},
 {x:24.6,code:'G-02',purpose:'ISOLATION DU RÉSEAU'},
 {x:43.1,code:'G-03',purpose:'VANNES ET DÉVERSOIRS'},
 {x:69.5,code:'G-04',purpose:'PASSAGE D’ENTRETIEN'},
 {x:96.6,code:'G-05',purpose:'SORTIE · AEGIS'}
].map(Object.freeze));
export const DAM_GANTRY_EDGE=Object.freeze({height:25,left:-49.1,right:-37.2,beam:30.3});
export function m11GantryCollisions(){
 const {height,left,right,beam}=DAM_GANTRY_EDGE;
 return DAM_CREST_GANTRIES.flatMap(({x,code})=>[
  ...[left,right].map(z=>({kind:'dam-gantry-foot',id:code+'-'+z,x,z,y:height,hx:.64,hz:.66,height:beam-height+.20,navPad:.14,surface:'metal'})),
  {kind:'dam-gantry-span',id:code+'-span',x,z:(left+right)/2,y:beam-.47,hx:.59,hz:(right-left)/2,height:1.30,surface:'metal'}
 ]);
}
export function buildM11DamGantries(kit,{low=false}={}){
 const {box,rod,cylinder,trimSign,sector}=kit;
 const {height:y,left,right,beam}=DAM_GANTRY_EDGE,z=(left+right)*.5,span=right-left;
 for(const [i,{x,code,purpose}] of DAM_CREST_GANTRIES.entries()){
  sector('Barrage / portique de maintenance '+code);
  for(const [j,z0] of [left,right].entries()){
   const s=j===0?1:-1;
   box([x,y+.14,z0],[1.24,.28,1.26],'concrete');
   box([x,y+.305,z0],[1.12,.08,1.14],'steel');
   for(const dx of [-.40,.40])for(const dz of [-.45,.45]){
    cylinder([x+dx,y+.374,z0+dz],.066,.105,'edge');
    cylinder([x+dx,y+.431,z0+dz],.041,.039,'steel');
   }
   for(const dx of [-.335,.335]){
    box([x+dx,y+2.81,z0],[.19,4.76,.43],'steel');
    box([x+dx,y+2.80,z0+s*.233],[.261,4.74,.060],'edge');
    box([x+dx,y+2.8,z0+s*.276],[.123,4.65,.042],'dark');
   }
   for(let m=0;m<5;m++){
    const a=y+.50+m*.93,b=a+.93;
    rod([x+(m%2?-.31:.31),a,z0+s*.159],[x+(m%2?.31:-.31),b,z0+s*.159],.047,'steel');
    box([x,a,z0],[.85,.074,.54],'edge');
   }
   box([x,y+1.285,z0+s*.287],[.738,.815,.107],'dark');
   box([x,y+1.285,z0+s*.35],[.655,.714,.043],'paint');
   for(const dx of [-.225,.225])box([x+dx,y+1.285,z0+s*.396],[.038,.53,.031],'steel');
   box([x,y+1.49,z0+s*.395],[.25,.040,.034],i===2?'pink':'warm');
   rod([x-.20,y+1.01,z0+s*.382],[x+.20,y+1.01,z0+s*.382],.027,'edge');
  }
  // Twin flanged truss with a visible cable tray, bolts and diagonal struts.
  for(const side of [-1,1]){
   const xx=x+side*.405;
   for(const yy of [beam-.19,beam+.58]){
    box([xx,yy,z],[.185,.14,span+.11],'steel');
    box([xx+side*.097,yy,z],[.034,.215,span+.17],'edge');
   }
   const bays=low?7:9;
   for(let j=0;j<=bays;j++){
    const a=left+span*j/bays;
    rod([xx,beam-.24,a],[xx,beam+.73,a],.057,'steel');
    if(j<bays){
     const b=left+span*(j+1)/bays;
     rod([xx,beam+(j%2?.55:-.18),a],[xx,beam+(j%2?-.18:.55),b],.045,'edge');
    }
   }
   rod([xx,beam-.34,left],[xx,beam-.34,right],.047,'dark');
  }
  box([x,beam-.17,z],[.73,.107,span-.075],'steel');
  for(const n of [-1,1]){
   box([x,beam-.37,z+n*1.72],[.48,.13,.61],'dark');
   box([x,beam-.444,z+n*1.72],[.41,.03,.53],i===2?'pink':'warm');
   box([x,beam-.235,z+n*1.72],[.36,.10,.46],'edge');
  }
  box([x,beam+.75,z],[.195,.31,1.58],'steel');
  for(const side of [-1,1]){
   const yLabel=beam+.30;
   box([x+side*.506,yLabel,z],[.16,.52,2.13],'steel');
   for(const dz of [-.865,.865])
    box([x+side*.46,yLabel,z+dz],[.25,.42,.16],'edge');
   trimSign(code,purpose,[x+side*.625,yLabel,z],side*Math.PI/2,1.81,.34,i===4?'aegis':'ordre');
  }
 }
 return {portiques:DAM_CREST_GANTRIES.length,clearance:beam-.47-y};
}
