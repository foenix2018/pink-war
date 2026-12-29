import {m17RuinRoofProfile} from './m17-ruin-profile-plan.js';
import {WALLS,FLOORS,STREET,groundSample} from './m17-layout.js?v=shared-navigation-v76';

// Ciel couvert de la planche du niveau 17 : Poly Haven « Overcast Soil (Pure Sky) », CC0.
export const UPRISING_SKY='./assets/cc0-m17-env/ciel-couvert-paris.webp';

export function urbanSeamPlan(){
 const stations=[];
 for(let i=1;i<STREET.length;i++){
  const a=STREET[i-1],b=STREET[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),nx=-dz/l,nz=dx/l;
  for(let u=24;u<l-21;u+=10.5){
   const x=a[0]+u*dx/l,z=a[1]+u*dz/l;
   if(FLOORS.some(f=>x>f.x1-2&&x<f.x2+2&&z>f.z1-2&&z<f.z2+2))continue;
   stations.push({x,z,nx,nz,yaw:Math.atan2(-nz,nx)});
  }
 }
 return stations;
}
export function paintUrbanDepth({box,beam,inst},{compact=false,walls=WALLS}={}){
 let count=0,bays=0;
 const draw=(...x)=>{count++;box(...x);};
 const rod=(...x)=>{count++;beam(...x);};
 for(const a of walls){
  const along=a.w>a.d,len=along?a.w:a.d,n=Math.max(2,Math.round(len/(compact?4.6:3.3))),width=len/n;
  for(let i=0;i<n;i++){
   const k=(i+.5-n/2)*width; bays++;
   for(const side of [-1,1]){
    const f=(m,u,y,w,h,t,off=0)=>{
     const at=(along?a.z:a.x)+side*((along?a.d:a.w)*.5+t/2+off),span=k+u;
     draw(along?a.x+span:at,a.y+y,along?at:a.z+span,along?w:t,h,along?t:w,m);
    };
    f('dark',0,1.10,width-.13,.14,.069);
    f('rust',0,.82,width-.16,.062,.060,.045);
    const accent=a.id.startsWith('wall-3')?'paint':a.id.startsWith('wall-4')?'dark':'steel';
    f(accent,0,a.h-1.42,width-.18,1.38,.078);
    f('steel',0,a.h-.73,width-.04,.17,.14);
    f('dark',-width*.43,a.h-1.43,.123,1.63,.068,.071);
    if(i%2===0){
     f('rubber',0,a.h-1.36,Math.min(width-.37,1.76),.76,.10,.043);
     for(const q of [-.26,-.09,.09,.26])f('grate',0,a.h-1.36+q,Math.min(width-.53,1.59),.046,.064,.121);
    }
   }
  }
 }
 const seams=urbanSeamPlan();
 for(const [i,s] of seams.entries())for(const side of [-1,1]){
  const x=s.x+side*s.nx*2.85,z=s.z+side*s.nz*2.85,y=groundSample(x,z);
  draw(x,y+.046,z,1.65,.011,.30,i%3?'rubber':'paint',s.yaw);
  if(i%2===0)for(let k=-.65;k<=.65;k+=compact?.18:.128){
   const X=x+s.nx*k,Z=z+s.nz*k;
   draw(X,groundSample(X,Z)+.052,Z,.042,.011,.186,'steel',s.yaw);
  }
  if(i%4===0){
   const X=x+side*s.nx*.62,Z=z+side*s.nz*.62;
   draw(X,groundSample(X,Z)+.049,Z,.32,.012,.51,'grate',s.yaw);
  }
 }
 let sidewalkBays=0;
 for(let i=1;i<STREET.length;i++){
  const a=STREET[i-1],b=STREET[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),nx=-dz/l,nz=dx/l,tx=dx/l,tz=dz/l;
  const yaw=Math.atan2(-tz,tx);
  for(let u=24.8;u<l-24;u+=compact?3.5:2.7)for(const side of [-1,1]){
   const x=a[0]+u*tx+nx*side*4.75,z=a[1]+u*tz+nz*side*4.75,y=groundSample(x,z);
   if(FLOORS.some(f=>x>=f.x1-1.6&&x<=f.x2+1.6&&z>=f.z1-1.6&&z<=f.z2+1.6))continue;
   if([[-1.4,0],[1.4,0],[0,-.52],[0,.52]].some(([u,v])=>Math.abs(groundSample(x+tx*u+nx*v,z+tz*u+nz*v)-y)>.055))continue;
   draw(x,y+.017,z,compact?3.32:2.52,.025,1.08,(side+i)%3?'concrete':'paint',yaw);
   const cx=x-side*nx*.62,cz=z-side*nz*.62;
   draw(cx,groundSample(cx,cz)+.028,cz,compact?3.31:2.51,.039,.117,'dark',yaw);
   sidewalkBays++;
  }
 }
 return {wallBays:bays,roadSeams:seams.length*2,sidewalkBays,pieces:count};
}

export function paintRuinedRoof({box,beam,cyl,inst,roof},{x,y,z,w,d,h,kind,front,compact=false}){
 const profile=m17RuinRoofProfile({x,y,z,w,d,h,kind,front}),{top,z0,x0,w0,d0}=profile;
 box(x0,top+.092,z0,w0+.12,.19,d0+.12,'dark');
 roof?.(profile);
 const m=kind===1?'rust':'steel';
 for(const side of [-1,1]){
  for(let u=-d0*.37;u<=d0*.37;u+=compact?3.5:2.55){
   const at=z0+u;
   box(x0+side*w0*.487,top-.40,at,.124,.74,.15,'dark');
   box(x0+side*w0*.511,top-.06,at,.143,.12,.43,m);
  }
 }
 for(const s of [-1,1]){
  const zz=z0+s*(d0*.51);
  box(x0,top-.67,zz,w0*.83,.329,.19,'dark');
  for(const u of [-.29,0,.29])box(x0+w0*u,top-.63,zz+s*.096,w0*.195,.185,.054,kind===2?'glass':'paint');
 }
 if(kind===1){
  const at=x0-w0*.18,i=profile.section.findIndex(([x])=>x>=at),[a,b]=profile.section.slice(i-1,i+1);
  const surface=a[1]+(b[1]-a[1])*(at-a[0])/(b[0]-a[0]);
  cyl(at,surface+.64,z0-front*d0*.22,.25,1.31,'rust');
  beam([at,surface+1.29,z0-front*d0*.22],[at,surface+1.68,z0-front*d0*.31],.14,'steel','cyl');
 }
}
