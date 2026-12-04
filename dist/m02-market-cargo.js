import {loft,matrix} from './geo.js';

// Procedural rolled sheet steel. Collared lid and base, two rolled ribs,
// a shallow dished top and mechanically independent fill caps.
export function addMarketDrum(T,batch,M,{x,z,low}){
 const n=low?10:16,at=matrix([x,0,z]);
 const put=(g,m,a=at)=>{batch.add(g,m,a,!low);g.dispose();};
 const lathe=(points,material)=>put(new T.LatheGeometry(points.map(v=>new T.Vector2(...v)),n),material);
 lathe([[0,0],[.253,0],[.278,.021],[.277,.06],[.262,.073],
  [.262,.25],[.282,.274],[.282,.294],[.262,.317],[.262,.582],
  [.283,.605],[.283,.63],[.262,.652],[.262,.838],[.281,.859],
  [.281,.90],[.268,.919],[.251,.917],[.249,.879],[0,.872]],M.barrel);
 lathe([[.269,.857],[.287,.863],[.287,.899],[.274,.917],[.252,.915]],M.rust);
 for(const [a,b,r] of [[-.079,.078,.050],[.105,-.069,.027]]){
   put(new T.CylinderGeometry(r*.93,r,.021,8),M.steel,matrix([x+a,.886,z+b]));
   put(new T.BoxGeometry(r*.8,.012,.019),M.rust,matrix([x+a,.901,z+b]));
 }
}

// Compression between the lower and upper sack is handled in the profile,
// not by separating two identical spheres. Neck and seam stay textile-sized.
export function addMarketSack(T,batch,M,{x,z,y,yaw,upper,low}){
 const n=low?8:12,s=upper?.87:1,at=matrix([x,y,z],[0,yaw,0],[s,s*1.24,s]);
 const put=(g,m,a=at)=>{batch.add(g,m,a,!low);g.dispose();};
 const geo=loft([[0,.157,.111],[.022,.244,.157],[.081,.271,.171],[.168,.252,.161],
  [.227,.193,.129,.012],[.269,.077,.050,.029],[.284,.041,.032,.032]],n);
 put(geo,M.sack);
 const local=(p,rot=[0,0,0])=>at.clone().multiply(matrix(p,rot));
 put(new T.CylinderGeometry(.053,.047,.025,8),M.crateDark,local([0,.270,.033]));
 put(new T.TorusGeometry(.045,.009,5,8),M.crate,local([0,.260,.034],[Math.PI/2,0,0]));
}

// Stacked salvage crates: the bottom runners and top shoulder are aligned so
// that the next crate bears on the lid, not on the straps or the handles.
export function addMarketCrate(T,batch,M,{x,z,y,yaw,dark,low}){
 const at=matrix([x,y,z],[0,yaw,0],[.85,1,.85]),shell=dark?M.crateDark:M.crate,detail=dark?M.crate:M.crateDark;
 const box=(m,p,w,h,d)=>{const g=new T.BoxGeometry(w,h,d);
  batch.add(g,m,at.clone().multiply(matrix(p)),!low);g.dispose();
 };
 box(shell,[0,.233,0],.564,.354,.562);
 box(shell,[0,.406,0],.612,.108,.610);
 for(const px of [-.222,.222]){
   box(detail,[px,.029,0],.115,.058,.574);
   for(const pz of [-.283,.283])box(detail,[px,.229,pz],.084,.352,.041);
 }
 for(const s of [-1,1]){
  const pz=s*.288;
  for(const yy of [.145,.247,.347])box(detail,[0,yy,pz],.349,.010,.023);
  box(M.steel,[0,.323,pz+s*.012],.143,.063,.016);
  box(detail,[0,.325,pz+s*.033],.091,.028,.025);
  box(detail,[s*.287,.224,0],.028,.034,.539);
 }
}
