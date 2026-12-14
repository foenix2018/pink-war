// Surface coordinates from the authored church, never a repeated sampler.
const WALL_Z=[-19,-13.7,-8.2,8.2,13.7,19];
const clamp=(v)=>Math.max(0,Math.min(1,v));
export const CHURCH_ATLAS_NAMES=new Set(['Pierre patinée nef','Pierre humide nef','Pierre claire nef','Ardoise nef','Ardoise nef sombre','Verrière travaillée refuge']);
export function churchStoneChart(name,x,y,z,nx,ny,nz){
 if(name.startsWith('Ardoise'))return 5;
 if(Math.abs(z)>21.25&&Math.abs(nz)>.58)return z<0?2:3;
 if(Math.abs(x)>9.31&&Math.abs(nx)>.69&&y<17.15)return x<0?0:1;
 if(y>7.22&&y<16.95&&Math.abs(x)<10.52&&Math.abs(z)<22.16&&Math.abs(nz)<.87&&name!=='Pierre humide nef')return 4;
 return name==='Pierre humide nef'?7:6;
}
export function churchStoneUV(tile,x,y,z,nx,nz){
 let u,v;
 switch(tile){
  case 0:case 1: u=(z+24)/48;v=y/19;break;
  case 2:case 3: u=(x+12)/24;v=y/19;break;
  case 4: u=(z+24)/48;v=(x+11.5)/23;break;
  case 5: u=(x+11)/22;v=(z+23)/46;break;
  default:{
   // Separate finely dressed ashlar on surrounds, jambs and free-standing columns.
   // Their existing profiles supply the true carved edges; no stamped joints.
   const k=Math.round(z/5.5);
   const p=Math.abs(nx)>Math.abs(nz)?z:x;
   u=.50+(p-(Math.abs(nx)>Math.abs(nz)?k*5.5:Math.sign(x)*5.8))/(tile===7?14:10)+k*.027;
   v=y/19;break;
  }
 }
 const border=10/640, span=1-2*border;
 return [(tile%4+border+span*clamp(u))/4,(Math.floor(tile/4)+border+span*(1-clamp(v)))/2];
}
export function churchWindowIndex(x,z){
 const i=WALL_Z.reduce((a,b,j)=>Math.abs(z-b)<Math.abs(z-WALL_Z[a])?j:a,0);
 return i+(x>0?6:0);
}
export function churchWindowUV(slot,u,v){
 return [(slot%4+.026+.948*clamp(u))/4,(Math.floor(slot/4)+.026+.948*clamp(v))/3];
}
export function churchUVGeometry(T,g,name){
 const out=g.index?g.toNonIndexed():g;
 const p=out.getAttribute('position'),n=out.getAttribute('normal'),old=out.getAttribute('uv');
 const a=new Float32Array(p.count*2),isGlass=name==='Verrière travaillée refuge';
 for(let i=0;i<p.count;i+=3){
  let x=0,y=0,z=0,nx=0,ny=0,nz=0;
  for(let k=i;k<i+3;k++){x+=p.getX(k)+70;y+=p.getY(k);z+=p.getZ(k)+35;
   nx+=n?.getX(k)??0;ny+=n?.getY(k)??1;nz+=n?.getZ(k)??0;}
  x/=3;y/=3;z/=3;nx/=3;ny/=3;nz/=3;
  const tile=isGlass?churchWindowIndex(x,z):churchStoneChart(name,x,y,z,nx,ny,nz);
  for(let k=i;k<i+3;k++)a.set(isGlass?churchWindowUV(tile,old.getX(k),old.getY(k)):
    churchStoneUV(tile,p.getX(k)+70,p.getY(k),p.getZ(k)+35,nx,nz),k*2);
 }
 out.setAttribute('uv',new T.BufferAttribute(a,2));
 if(out!==g)g.dispose();
 return out;
}
