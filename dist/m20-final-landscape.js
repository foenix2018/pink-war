export const VEILLE_SKY='./assets/cc0-m20-env/vesper-veille-nuages.webp';

// Distant Vesper folds outside the walked terrain. Three separate rock strata,
// not a billboard: the terrace and outer road see a different amount of each slope.
const FOLDS=[
 {axis:'x',at:-207,start:-190,step:29,crest:[18,24,16,27,42,30,51,43,32,28,40,25,17,26,12,10]},
 {axis:'z',at:-212,start:-208,step:31,crest:[16,14,24,37,48,31,43,40,57,38,33,24,17,10]},
 {axis:'x',at:201,start:-195,step:27,crest:[16,22,39,44,31,32,23,37,48,44,35,48,32,29,17,10]},
 {axis:'z',at:218,start:-212,step:30,crest:[21,31,34,21,29,48,46,24,27,39,26,22,17,13]},
];
export function veilleRidges(sample){
 const pos=[],uv=[],color=[],idx=[];
 for(const ridge of FOLDS){
  const n=(ridge.crest.length-1)*3+1,start=pos.length/3,sign=Math.sign(ridge.at);
  const control=i=>ridge.crest[Math.min(ridge.crest.length-1,Math.max(0,i))];
  const crest=k=>{
   const i=Math.floor(k),t=k-i,a=control(i-1),b=control(i),c=control(i+1),d=control(i+2);
   return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*b-3*c+d-a)));
  };
  for(const [row,height,depth] of [[0,0,0],[1,.25,17],[2,.62,34],[3,1,51],[4,.54,75],[5,0,91]]){
   for(let i=0;i<n;i++){
    const k=i/3;
    const u=ridge.start+ridge.step*k+(row?Math.sin(k*1.61+row*.43)*9:0);
    const v=ridge.at+sign*(depth+Math.sin(k*1.85+row*.7)*4+Math.cos(k*.74+row*.42)*3);
    const [x,z]=ridge.axis==='x'?[v,u]:[u,v];
    const y=sample(x,z)+((crest(k)*1.72+(Math.sin(k*4.5+row*.61)+Math.cos(k*6.37))*2.2)*height)-.3;
    pos.push(x,y,z);uv.push(x/19+y/94,z/19+y/83);
    const t=.43+.075*row+.07*Math.sin(k*1.93+row*.87);
    color.push(t*.92,t,t*1.12);
   }
  }
  for(let r=0;r<5;r++)for(let i=0;i<n-1;i++){
   const a=start+r*n+i,b=a+n;
   if((ridge.axis==='x'&&sign>0)||(ridge.axis==='z'&&sign<0))idx.push(a,a+1,b,a+1,b+1,b);
   else idx.push(a,b,a+1,a+1,b,b+1);
  }
 }
 return {pos,uv,color,idx,count:FOLDS.length};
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
