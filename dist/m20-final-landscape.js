import {ease,ridge20,rockRib,strataNoise} from './campaign-massif-sculpt.js?v=cretes-1';
export const VEILLE_SKY='./assets/cc0-m20-env/vesper-veille-nuages.webp';

// Erosion widens into steep ravines and leaves discontinuous shale shoulders.
export function veilleErosion(x,z,crest){
 const az=Math.atan2(z,x);
 const local=strataNoise(x,z,95,3144);
 const rake=.37*Math.sin(az*2.7+.44)+(local-.5)*.49;
 const along=x*Math.cos(rake)+z*Math.sin(rake);
 const cross=z*Math.cos(rake)-x*Math.sin(rake);
 const drift=(strataNoise(along,cross,41,3028)-.5)*22;
 const channel=1-Math.abs(2*strataNoise(along+drift,cross*.44,18.5,3061)-1);
 const fissure=1-Math.abs(2*strataNoise(along-drift*.6,cross*.78,9.2,3077)-1);
 const ledges=strataNoise(along*.67+drift,cross,15,3042);
 const bench=ease(.32,.68,ledges)-.5;
 const crown=ease(78,116,crest);
 return ease(7,40,crest)*((1-.66*crown)*((11+8*local)*bench-16*channel**5-6*fissure**5)
  +4.6*(strataNoise(x,z,7.8,3019)-.5)-10.5*crown);
}

// One continuous exterior apron. It starts at the exact last physics vertex,
// runs into several unequal crags and rejoins bedrock behind the summits.
export function veilleRidges(sample,{compact=false}={}){
 const pos=[],uv=[],color=[],idx=[],N=compact?168:248;
 const start=190,end=364,rings=compact?17:24;
 for(let r=0;r<=rings;r++)for(let i=0;i<N;i++){
  const a=i/N*Math.PI*2,c=Math.cos(a),s=Math.sin(a);
  const t=r/rings,v=start+(end-start)*t,scale=v/Math.max(Math.abs(c),Math.abs(s));
  const x=c*scale,z=s*scale,e=sample(x,z);
  // Keep the low view from the dawn terrace open between neighboring peaks.
  const dawnSaddle=1-.47*ease(58,96,x)*ease(165,120,x)*ease(-200,-240,z);
  const single=ridge20(x,z), cap=ease(67,112,single);
  const average=(ridge20(x-5.3,z)+ridge20(x+5.3,z)+ridge20(x,z-5.3)+ridge20(x,z+5.3))*.25;
  const crest=single+(average-single)*cap*.64;
  const y=e-.13+(crest+veilleErosion(x,z,crest))*ease(0,.27,t)*ease(1,.73,t)*dawnSaddle;
  const tint=.51+rockRib(x,y,z,2068,12)*.36+.13*ease(-32,85,y);
  pos.push(x,y,z);uv.push((x+z*.14)/15,(z-y*.49)/18);
  color.push(tint*.94,tint,tint*1.07);
  if(r<rings){const p=r*N+i,q=r*N+(i+1)%N;idx.push(p,q,p+N,q,q+N,p+N);}
 }
 return {pos,uv,color,idx,count:4};
}
export function renderVeilleRoof(L,{box,beam,cyl},compact){
 let formwork=0,stacks=0,gutters=0,roofSupports=0,pieces=0;
 const B=(...a)=>{box(...a);pieces++;},E=(...a)=>{beam(...a);pieces++;},C=(...a)=>{cyl(...a);pieces++;};
 for(const w of L.WALLS){
  const axis=w.w>w.d,span=axis?w.w:w.d,sect=Number(w.id.split('-')[1]),sloped=sect===3||sect===7;
  const n=compact?2:3;
  for(let j=0;j<n;j++){
   const u=(j-(n-1)/2)*span/(n+1),x=w.x+(axis?u:0),z=w.z+(axis?0:u),v=w.y+w.h;
   const body=sloped?'ivory':sect===4?'bluePanel':'bunker';
   const flange=sect===3||sect===7?'pinkPanel':'steel';
   for(const side of [-1,1]){
    const p=(U,Y,N)=>[x+(axis?U:side*N),v+Y,z+(axis?side*N:U)];
    E(p(.06,-2.16,.295),p(-.21,-.19,.347),.19,body);
    E(p(.07,-1.98,.379),p(-.19,-.21,.405),.075,flange);
    B(...p(-.18,-.21,.33),axis?.52:.16,.23,axis?.16:.52,'dark');
   }
   formwork++;
  }
 }
 for(const r of L.ROOMS){
  const sec=Number(r.id.split('-')[1]),arch=sec===3||sec===7,top=r.height+r.h+.5,body=arch?'ivory':'bunker',cap=arch?'pinkPanel':'steel';
  for(const s of [-1,1]){
   const x=r.x+s*r.w*.39,z=r.z+s*r.d*.29,base=top+(sec===7?1.05:arch?.65:.34);
   B(x,base+.30,z,3.8,.52,3.28,'dark');
   B(x,base+1.24,z,3.25,1.52,2.38,body);
   for(const q of [-1,1]){
    E([x,base+2.35,z+q*1.42],[x+s*1.58,base+1.85,z+q*1.42],.17,cap);
    B(x+s*1.67,base+1.20,z+q*.53,.095,.64,.65,'dark');
    for(let i=-1;i<=1;i++)B(x+s*1.73,base+1.2+i*.18,z+q*.53,.105,.048,.55,'steel');
   }
   B(x+s*.36,base+2.03,z,2.63,.37,2.94,cap,s*.015);
   C(x-s*.62,base+2.5,z,.24,.68,'steel');C(x-s*.62,base+2.87,z,.34,.15,'dark');
   stacks++;
   const zz=r.z+s*(r.d*.5+.265),y=top+.03;
   E([r.x-r.w*.47,y+.27,zz],[r.x+r.w*.47,y,zz],.215,'steel','cyl');
   for(let j=-2;j<=2;j++)B(r.x+j*r.w*.175,y+.07,zz,.17,.27,.39,'dark');
   gutters++;
   for(const o of [-1,1]){
    const xx=r.x+o*r.w*.325;
    E([xx,top-.56,r.z+s*r.d*.26],[xx+s*.58,top-1.42,r.z+s*r.d*.43],.18,arch?'ivory':'steel');
    roofSupports++;
   }
  }
 }
 return {formwork,stacks,gutters,roofSupports,pieces};
}

export function veilleApronJoints(L){
 const out=[];
 for(const a of L.FLOORS){
  const outer=[0,5,6,8].includes(Number(a.id.split('-')[1]));
  for(const side of [-1,1])for(let i=0;i<6;i++){
   const x=a.x+side*(outer?15.6:20.04),z=a.z+(i-2.5)*5.5;
   const w=outer?.22:.16,d=outer?2.45:2.05;
   const corners=[[-1,-1],[-1,1],[1,-1],[1,1]].map(([u,v])=>{
    const xx=x+w*u*.5,zz=z+d*v*.5;
    return [xx,L.groundSample(xx,zz)+(outer?.049:.044),zz];
   });
   if(corners.every(([px,,pz])=>L.inside(px,pz)))out.push({corners,outer});
  }
 }
 return out;
}
