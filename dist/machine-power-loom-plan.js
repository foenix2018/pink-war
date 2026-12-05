// Fixed in-game sockets. Mobile adversaries are never tethered: stationary
// production posts deliver their power at the line. All points are level units.
const post=(host, x,y,z, base)=>({host,x,y,z,base});
const socket=(host,x,y,z)=>({host,x,y,z});
const ROUTES={
 6:[
  {id:'fonderie-brutes-amont',a:post('robot-arm',60.83,4.35,-4,.22),b:post('robot-arm',60.83,4.35,12,.22),floor:0,roof:10,intensity:1.04},
  {id:'fonderie-brutes-aval',a:post('robot-arm',75.17,4.55,18,.22),b:post('robot-arm',75.17,4.55,34,.22),floor:0,roof:10,intensity:1.14},
  {id:'fonderie-brutes-sortie',a:post('robot-arm',60.83,4.50,28,.22),b:post('robot-arm',60.83,4.50,44,.22),floor:0,roof:10,intensity:1.13}
 ],
 8:[
  {id:'janus-alimentation-coeur-est',a:post('cabinet',31.7608,4.02,2.384,2.37),b:post('core',23.91,4.33,1.52,1.17),floor:0,roof:15.5,intensity:1.14},
  {id:'janus-alimentation-coeur-ouest',a:post('cabinet',8.2392,4.13,-2.384,2.37),b:post('core',16.09,4.46,-1.52,1.17),floor:0,roof:15.5,intensity:1.21}
 ],
 19:[
  {id:'ordre-alimentation-projection',a:post('rack',121,16.53,.65,15.25),b:socket('projecteur ORDRE',120.17,20.31,5.85),floor:12,roof:23.8,intensity:1.28,side:-1.00}
 ],
 20:[
  {id:'veille-reprise-alimentation',a:post('generator',97,16.81,56,14.48),b:post('generator',116,16.81,40,14.48),floor:12,roof:18.8,intensity:.86},
  {id:'veille-alimentation-convergence',a:post('generator',115.62,16.34,40.31,14.48),b:post('convergence',116.2,16.45,36.16,13.50),floor:12,roof:18.8,intensity:1.07}
 ]
};
export const POWER_LOOM_CHAPTERS=Object.freeze(Object.keys(ROUTES).map(Number));

function matchesHost(p,box){
 if(p.host!==box.kind&&!(p.host==='convergence'&&box.kind==='feature'))return false;
 return Math.abs(p.x-box.x)<=box.hx+.07&&Math.abs(p.z-box.z)<=box.hz+.07;
}
function hostExists(p,layout,boxes){
 if(p.host==='convergence'){
  const core=layout.MACHINES?.find(m=>m.id==='feature');
  return !!core&&Math.abs(p.x-(core.x+1.2))<.03&&Math.abs(p.z-(core.z+2.16))<.03&&Math.abs(p.y-(core.y+4.45))<.03;
 }
 return boxes.some(c=>matchesHost(p,c));
}

export function machinePowerLoomPlan(T,chapter,layout,boxes=layout.buildCollisions()){
 const routes=[];
 for(const spec of ROUTES[chapter]||[]){
  const {a,b,floor,roof,intensity,id,side=0}=spec;
  if(!hostExists(a,layout,boxes)||!hostExists(b,layout,boxes))continue;
  const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),nx=-dz/len,nz=dx/len;
  const cords=[];
  for(const [index,lane] of [-1,0,1].entries()){
   const radius=[.086,.126,.089][index],fan=lane*.21;
   const at=(u,dy,offset)=>new T.Vector3(a.x+dx*u+nx*offset,a.y+(b.y-a.y)*u+dy,a.z+dz*u+nz*offset);
   const offset=side+lane*.43;
   const sag=Math.min(1.42,len*.074);
   const curve=new T.CatmullRomCurve3([
    at(0,.01,fan),at(.055,.10,fan),at(.17,-sag*.18,offset*.75),at(.49,-sag+lane*.17,offset),
    at(.79,-sag*.35,offset*.83),at(.94,.11,fan),at(1,.01,fan)
   ]);
   const samples=curve.getPoints(144),pad=radius*1.35;
   const safe=samples.every((v,i)=>{
    if(v.y-pad<floor+2.35||v.y+pad>roof)return false;
    return !boxes.some(c=>{
     if(![c.x,c.z,c.y,c.hx,c.hz,c.height].every(Number.isFinite))return false;
     if((i<=21&&matchesHost(a,c))||(i>=109&&matchesHost(b,c)))return false;
     return Math.abs(v.x-c.x)<c.hx+pad&&Math.abs(v.z-c.z)<c.hz+pad&&v.y>c.y-pad&&v.y<c.y+c.height+pad;
    });
   });
   if(safe)cords.push({curve,radius,index,minY:Math.min(...samples.map(v=>v.y-radius)),maxY:Math.max(...samples.map(v=>v.y+radius))});
  }
  if(cords.length>=2)routes.push({id,a,b,floor,roof,cords,length:len,color:'red',intensity,kind:'machine-power'});
 }
 return routes;
}
