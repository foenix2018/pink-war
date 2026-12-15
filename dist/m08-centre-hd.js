import {janusRoofBands} from './m08-joint-roofs.js';

export const CORE_HD_CROWN=Object.freeze({
 supports:Object.freeze([[-2.15,-1.98],[-2.15,1.98],[2.15,-1.98],[2.15,1.98]]),
 bottom:14.30,top:15.94,
});
export const CORE_HD_EMITTERS=Object.freeze([6.9,33.3].flatMap(x=>
 [-12.9,10.2].map(z=>Object.freeze({x,z,y:15.028}))));

export function planCoreWallCladding(){
 // True inner faces of the north/east solid walls only. No windows and
 // no access door are in either of those runs.
 const out=[];
 for(const [axis,fixed,start,end] of [['z',-29.75,-4.55,44.38],['x',44.75,-29.6,29.42]]){
  let a=start;
  for(let i=0;a<end-.3;i++){
   let b=Math.min(end,a+[4.20,4.87,3.98,5.17][i%4]);if(end-b<.8)b=end;
   out.push({axis,fixed,a,b,shade:(i+(axis==='z'?1:0))%4===0,lamp:i%3===0});a=b;
  }
 }
 return out;
}

export function renderCoreHallHD({M,obstacles,areas,piece,quad}){
 const core=obstacles.find(o=>o.kind==='core'),area=areas.find(a=>a.id==='centre');
 const bands=janusRoofBands(area);
 let crown=0,beamRails=0,wallLamps=0;
 if(core){
  // Four collector feeds visibly join the existing Blender crown to the
  // ceiling. They are confined to the original collider footprint.
  for(const [i,[dx,dz]] of CORE_HD_CROWN.supports.entries()){
   const x=core.x+dx,z=core.z+dz,y=CORE_HD_CROWN.bottom;
   if(!bands.some(b=>z-.35>b.from&&z+.35<b.to))continue;
   piece(M.coreHDTrim,x,15.87,z,.55,.13,.55);
   piece(M.coreHDMatte,x,y,z,.29,1.57,.31);
   for(const a of [-1,1])piece(M.coreHDTrim,x+a*.116,y+.17,z,.041,1.39,.335);
   piece(M.coreHDTrim,x,y+.10,z,.40,.128,.40);
   piece(M.ledMagenta,x,y+.28,z+(dz>0?.175:-.175),.098,.81,.019);
   if(i%2===0)piece(M.coreHDTrim,x,y+.74,z,.345,.115,.40);
   crown++;
  }
  for(const z of [-2.10,2.10]){
   piece(M.coreHDMatte,core.x,14.54,core.z+z,4.56,.405,.41);
   piece(M.coreHDTrim,core.x,14.54,core.z+z,4.61,.062,.46);
  }
  // Soffit cladding stays inside the actual roof segments; the weather
  // apertures and the original ribs aren't covered or widened.
  for(const [i,b] of bands.entries()){
   for(const dx of [-8.7,8.7]){
    const x=core.x+dx,z1=b.from+.74,z2=b.to-.74,w=2.78;
    if(z2-z1<2)continue;
    for(let k=0;k<4;k++){
     const a=z1+(z2-z1)*k/4+.021,d=z1+(z2-z1)*(k+1)/4-.021;
     quad(k%2===0?M.coreHDMatte:M.coreHDRoof,[x-w/2,15.88,a],[w,0,0],[0,0,d-a]);
    }
    for(const a of [-1,1])piece(M.coreHDTrim,x+a*(w*.5+.009),15.82,(z1+z2)*.5,.073,.118,z2-z1);
    beamRails++;
   }
  }
 }
 const wallPanels=planCoreWallCladding();
 for(const p of wallPanels){
  const A=p.axis==='z',u=(p.a+p.b)*.5,w=p.b-p.a;
  const draw=(m,c,y,width,height,depth,offset)=>piece(m,A?c:p.fixed-offset,y,A?p.fixed+offset:c,A?width:depth,height,A?depth:width);
  draw(p.shade?M.coreHDMatte:M.coreHDWall,u,.16,w-.042,9.0,.068,.071);
  draw(M.coreHDTrim,u,2.06,w-.14,.057,.085,.108);
  draw(M.coreHDRoof,u,8.82,w-.15,.156,.085,.109);
  for(const a of [-1,1])draw(M.coreHDTrim,u+a*(w*.5-.077),.16,.104,9.0,.095,.113);
  if(p.lamp){
   draw(M.coreHDMatte,u,.588,.92,.162,.151,.169);
   draw(M.coreHDWarm,u,.631,.71,.023,.032,.257);
   wallLamps++;
  }
 }
 return {crownFeeds:crown,overheadTrays:beamRails,wallPanels:wallPanels.length,wallLamps};
}
