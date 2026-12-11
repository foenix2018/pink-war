export const RECON_SAS=Object.freeze({
 x:1,z:-91,jambOffset:4.08,halfOpening:3.18,halfDepth:1.04,
 clearHeight:4.18,consoleX:3.70,consoleHalfX:.36,consoleHalfZ:.43,
});
export function reconSasCollisions(height){
 const p=RECON_SAS,y=height(p.x,p.z);
 return [
  ...[-1,1].map(side=>{
   const x=p.x+side*p.jambOffset,base=height(x,p.z)-.26;
   return {id:'recon-jamb-'+side,x,z:p.z,y:base,hx:p.jambOffset-p.halfOpening,hz:p.halfDepth,height:y+4.96-base,kind:'concrete',surface:'concrete'};
  }),
  {id:'recon-console',x:p.consoleX,z:p.z,y:height(p.consoleX,p.z),hx:p.consoleHalfX,hz:p.consoleHalfZ,height:1.36,kind:'console',surface:'metal'}
 ];
}
