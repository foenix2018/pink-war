// Service runs are authored against the same physical rack footprint as the
// collision plan. Side runs and roof trays never become extra obstacles.
export const SERVICE_RACK_COUNT=3;
export const dataRackFamily=(index)=>index%2?'optique':'calcul';
export const rackServicePath=({x,z,h,side},y,lane=0)=>{
 const feed=z+side*(.70+lane*.28),back=z+side*2.15;
 return [
  [x-.62+lane*.26,y+h-.23,feed],
  [x-.61+lane*.26,y+h+.42,feed],
  [x-.49+lane*.22,y+h+.71,z+side*1.52],
  [x-.43+lane*.22,y+h+.78,back],
  [x-.40+lane*.22,y+12.52,back],
 ];
};
export function buildDataRackServices(rows,y,{box,rod,ring,low=false}){
 for(const [i,p] of rows.entries()){
  const {x,z,w,d,h,side}=p,fac=z-side*d*.51;
  const compact=low&&i%7>=SERVICE_RACK_COUNT;
  const front=(off)=>fac-side*off, kind=dataRackFamily(i);
  box('coal',[x,y+.22,z],[w-.30,.41,d-.16],0,.062);
  box('dark',[x,y+h*.51,z],[w-.17,h-.34,d-.19],0,.14);
  box('thresholdSteel',[x,y+h-.31,z],[w,.47,d-.02],0,.10);
  box('thresholdSteel',[x,y+.45,z],[w-.12,.33,d-.07],0,.055);
  const bayW=(w-.45)/2;
  for(const s of [-1,1]){
   const xx=x+s*bayW*.50;
   box('dark',[xx,y+h*.51,front(.035)],[bayW-.11,h-1.11,.16],0,.095);
   for(const a of [-1,1]){
    box('thresholdSteel',[xx+a*(bayW-.09)/2,y+h*.50,front(.139)],[.083,h-1.07,.113],0,0);
    for(const f of [.15,.50,.84])rod('iron',[xx+a*(bayW-.09)/2,y+h*f,front(.16)],[xx+a*(bayW-.09)/2,y+h*f,front(.23)],.029);
   }
   const modules=compact?8:10;
   for(let j=0;j<modules;j++){
    const yy=y+.89+j*(h-1.71)/modules;
    box(j%4===0?'thresholdSteel':'coal',[xx,yy,front(.19)],[bayW-.28,.48,.115],0,0);
    // Short, broken indicators: warm red for processing, amber for fiber.
    if((j+2*i)%5!==0){
     const key=kind==='calcul'?'statusRed':'statusGold';
     box(key,[xx,yy-.215,front(.255)],[bayW*(kind==='calcul'?.68:.39),.030,.015],0,0);
    }
    if(kind==='calcul'){
     for(const a of [-1,1]){
      const fanX=xx+a*.32;
      if(!compact||j%2===0){
       ring('thresholdSteel',.122,.023,fanX,yy,front(.274),[0,0,0]);
       rod('iron',[fanX-.058,yy-.058,front(.284)],[fanX+.061,yy+.065,front(.284)],.018);
      }else box('dark',[fanX,yy,front(.274)],[.24,.16,.047],0,0);
      if(j%2===0)box('blue',[fanX+.143,yy+.092,front(.274)],[.034,.036,.034],0,0);
     }
    }else{
     for(let q=0;q<5;q++){
      const tx=xx+(q-2)*.201;
      box('thresholdSteel',[tx,yy+.06,front(.256)],[.116,.116,.044],0,0);
      if((j+q)%3!==2)box(q%2?'blue':'fiber',[tx,yy+.059,front(.287)],[.067,.052,.054],0,0);
     }
     if(j%3===0)for(let q=0;q<2;q++){
      const x0=xx-.33+q*.22,x1=xx+.20+q*.16,zz=front(.29+q*.051);
      rod('fiber',[x0,yy+.05,zz],[x0+.055,yy-.21,zz],.022);
      rod('fiber',[x0+.055,yy-.21,zz],[x1-.059,yy-.24,zz],.022);
      rod('fiber',[x1-.059,yy-.24,zz],[x1,yy+.052,zz],.022);
     }
    }
   }
   box('thresholdSteel',[xx,y+1.31,front(.289)],[.075,.65,.062],0,0);
  }
  // Twin coolant loops are deliberately behind the chassis, not in the cold aisle.
  for(let k=0;k<2;k++){
   const pipeX=x+.61+k*.25,deckZ=z+side*1.56;
   rod('iron',[pipeX,y+.22,deckZ],[pipeX,y+h-.24,deckZ],.09);
   for(const f of [.18,.47,.77])
    rod('thresholdSteel',[pipeX,y+h*f,deckZ],[pipeX,y+h*f,z+side*1.35],.14);
   rod('iron',[pipeX,y+.23+k*.24,deckZ],[pipeX,y+.23+k*.24,z+side*(1.93+k*.34)],.079);
  }
  for(const k of [0,1]){
   const path=rackServicePath(p,y,k);
   for(let j=1;j<path.length;j++)rod(k?'fiber':'iron',path[j-1],path[j],k?.045:.073);
  }
 }
 for(const s of [-1,1]){
  const bank=rows.filter(p=>p.side===s),zz=bank[0].z+s*2.15;
  const x0=bank[0].x-2.20,x1=bank.at(-1).x+2.10;
  box('iron',[(x0+x1)/2,y+12.44,zz],[x1-x0,.18,.67],0,.052);
  for(const p of bank){
   box('dark',[p.x-.42,y+12.56,zz],[.27,.28,.76],0,.043);
   rod('thresholdSteel',[p.x-.42,y+12.60,zz],[p.x-.42,y+12.61,p.z+s*3.71],.087);
   box('thresholdSteel',[p.x-.42,y+12.62,p.z+s*3.66],[.28,.34,.19],0,.047);
  }
  for(const k of [0,1]){
   const zPipe=bank[0].z+s*(1.93+k*.34),yPipe=y+.23+k*.24;
   rod('iron',[x0,yPipe,zPipe],[x1,yPipe,zPipe],.099);
   rod('iron',[x0,yPipe,zPipe],[x0,yPipe,bank[0].z+s*3.67],.099);
   box('thresholdSteel',[x0,yPipe,bank[0].z+s*3.64],[.38,.35,.17],0,.039);
  }
 }
}
