import {I2_SORT_BINS,i2SortingBin} from './i2-sorting-bins.js';
import {i2RailMouth} from './i2-tunnel-kit.js';
import {I2_PLATFORM_ANCHORS} from './i2-platform-kit.js';
import {i2ArchiveRack} from './i2-archive-kit.js';
import {I2_MOTOR_BAYS,i2MotorBay} from './i2-motor-kit.js';
import {i2ServiceFrame,i2ServiceFeed} from './i2-service-kit.js';
import {i2MaraInteriors} from './i2-mara-kit.js';
import {i2Conveyor} from './i2-conveyor-kit.js';
// Interlude II: decorative details only. The gameplay still reads the original 3 m grid.
export const I2_THEME=Object.freeze([
 {name:'QUAI 07',sky:0x233d50,fog:.023,light:0xaccfe8,ambient:1.04,sun:.94,floor:'wet',stripe:'amber'},
 {name:'TRI AUTOMATIQUE',sky:0x1d2c37,fog:.024,light:0xc2dcea,ambient:1.13,sun:.82,floor:'concrete',stripe:'amber'},
 {name:'MOTEURS / RETOURS',sky:0x151f26,fog:.031,light:0x84b5cb,ambient:.91,sun:.69,floor:'deck',stripe:'amber'},
 {name:'REGISTRES / TRANSFERTS',sky:0x2a2a27,fog:.021,light:0xe6d6b7,ambient:1.10,sun:.91,floor:'archive',stripe:'teal'},
 {name:'VOIE DES FACTEURS',sky:0x1d3039,fog:.023,light:0x92b7cc,ambient:.97,sun:.83,floor:'wet',stripe:'amber'}
]);
export const I2_MATERIALS=Object.freeze({
 wet:[0x535f64,.32,.13,'stone'],concrete:[0x72787a,.86,.02,'stone'],archive:[0x696b62,.74,.03,'stone'],deck:[0x485558,.58,.49,'tread'],
 block:[0x59686d,.84,.04,'stone'],dark:[0x27323b,.64,.40,'paint'], iron:[0x536069,.46,.70,'brush'], edge:[0x879a9b,.39,.66,'brush'],
 glass:[0x314f61,.27,.54,'paint'],glassClear:[0xa0ced7,.19,.04,'brush',.30],view:[0x9bb7b4,.31,.38,'brush'],rubber:[0x293030,.94,.04,'tread'],
 rust:[0x9d5034,.71,.24,'paint'],paint:[0x567985,.59,.30,'paint'],cream:[0xada692,.78,.02,'paint'],
 paper:[0xa98856,.91,.00,'paper'],tan:[0x8e7560,.83,.03,'paper'], book:[0x826348,.83,.04,'paper'],
 green:[0x4d6353,.78,.06,'paper'],redbook:[0x744945,.78,.06,'paper'], offwhite:[0xaaa392,.85,.04,'paper'],
 warning:[0xb58a42,.70,.08,'hazard'], line:[0xae864a,.73,.02,'paint'], pale:[0x9b9d91,.72,.01,'paint'], weather:[0x2a383e,.55,.09,'stone'],
 amber:[0xffaf63], teal:[0x63dce2], red:[0xfb5260],white:[0xcbdfeb], window:[0x758680]
});
const sideList=[[0,1],[0,-1],[1,0],[-1,0]];
export function decorateTile(put,grid,s,i,j) {
 const x=i*3,z=j*3,r=(13*j+17*i)%7,k=grid[j][i],h=s===2?3.7:8;
 const rim=!i||i===grid[j].length-1||!j||j===grid.length-1;
 const wall=k==='#';
 const b=(m,dx,y,dz,w,H,d,g)=>put(m,x+dx,y,z+dz,w,H,d,g);
 const side=(m,dx,dz,across,y,depth,width,ht,thick,g)=>{
  b(m,dx*depth+dz*across,y,dz*depth+dx*across,dx?thick:width,ht,dx?width:thick,g);
 };
 b(I2_THEME[s].floor,0,-.071,0,2.994,.14,2.994);
 if(!wall&&s!==2&&r<3){
  b(s===3?'pale':'line',-.96,.002,0,.056,.005,1.42);
  if(r===0)b('line',-.69,.003,-.62,.43,.005,.056);
 }
 if(s!==0){
  b('dark',0,h,0,2.999,.12,2.999);
  if(j%3===0){b('iron',0,h-.28,0,3,.48,.29);b('dark',0,h-.51,0,3,.10,.46);}
 }
 if(rim&&!(s===0&&i===7)){
  if(s===4&&j===0&&grid[1]?.[i]==='X'){i2ServiceFrame(b);return;}
  // Mara’s glazed booth is a visible room behind the north wall; no new walkable space.
  if(s===3&&j===0&&Math.abs(i-7)<=1){
   b('block',0,.57,0,3,1.14,3);b('block',0,5.84,0,3,4.32,3);
   b('dark',0,2.38,-1.34,3,2.49,.22);
   b('cream',0,2.67,-1.18,2.70,1.33,.16);
   b('iron',0,1.30,1.42,3,.19,.20);b('iron',0,3.54,1.42,3,.16,.20);
   for(const a of [-1.46,0,1.46])b('iron',a,2.40,1.42,.077,2.18,.19);
   for(const a of [-.73,.73])b('glassClear',a,2.40,1.45,1.365,2.10,.046);
   i2MaraInteriors(b,i-7);
   return;
  }
  b('block',0,h*.5,0,3,h,3);
  for(const [dx,dz] of sideList){
   const q=grid[j+dz]?.[i+dx];if(!q||q==='#')continue;
   side('dark',dx,dz,0,.45,1.49,2.99,.84,.045);
   side('edge',dx,dz,0,.90,1.51,2.99,.075,.045);
   side('iron',dx,dz,-1.23,h*.46,1.49,.18,h*.88,.09);
   if(s===0||s===1||s===3){
    side('dark',dx,dz,0,s===3?2.45:3.74,1.51,2.45,1.63,.105);
    side(s===0?'glass':s===3?'view':'paint',dx,dz,0,s===3?2.45:3.74,1.57,2.18,1.31,.045);
    for(const a of [-.7,0,.7])side('iron',dx,dz,a,s===3?2.45:3.74,1.61,.045,1.40,.035);
    side('edge',dx,dz,0,s===3?1.77:3.06,1.61,2.24,.060,.16);
   } else{
    side('dark',dx,dz,0,2.51,1.49,2.26,.62,.06);
    for(let n=0;n<6;n++)side('iron',dx,dz,0,2.30+n*.085,1.54,2.13,.027,.035);
   }
  }
  if(!s){
   b('dark',0,h+1.6+r*.23,0,2.99,3.8+r*.46,2.99);
   for(let n=0;n<1+r%3;n++)b(n===0?'window':'glass',0,8.52+n*.91,1.502,2.39,.26,.025);
  }
  return;
 }
 if(wall){
  const motor=s===2&&I2_MOTOR_BAYS[i+','+j];
  if(motor){i2MotorBay(b,motor);return;}
  if(s===0&&i===7&&(j===0||j===grid.length-1)){
   i2RailMouth(put,x,z,j===0?1:-1);return;
  }
  if(s===3){i2ArchiveRack(b,grid,i,j);return;}
  if(s===0&&(i===6||i===8)&&I2_PLATFORM_ANCHORS.includes(j)){
   b('block',0,1.36,0,2.94,2.72,2.93,'bevel');
   b('iron',0,2.75,0,2.90,.123,2.90,'bevel');
   b('dark',0,.27,0,2.955,.399,2.945);
   for(const v of [-1,1]){
    b('iron',v*1.41,1.48,0,.148,2.36,2.90,'bevel');
    b('warning',v*1.488,2.21,0,.02,.22,.93);
    b('paint',0,1.52,v*1.468,2.40,1.76,.045);
    b('dark',-.35,1.62,v*1.492,1.33,.79,.015);
    for(let n=0;n<6;n++)b('iron',-.35,1.31+n*.115,v*1.498,1.22,.039,.012);
    b('iron',.59,1.55,v*1.496,.07,.45,.012);
    b('warning',.83,2.06,v*1.496,.45,.152,.014);

   }
   return;
  }
  if(s===0){
   const n=1+r%2;
   for(let a=0;a<n;a++){
    const y=.77+a*1.53;b(a?'paint':r%2?'rust':'paint',0,y,0,2.91,1.48,2.91,'bevel');
    b('dark',0,y-.62,0,2.98,.12,2.98);b('edge',0,y+.61,0,2.95,.11,2.95);
    for(const q of [-1,1])if(grid[j+q]?.[i]&&grid[j+q][i]!=='#')for(let m=0;m<6;m++)b('iron',-1.19+m*.48,y,q*1.46,.07,1.22,.05);
   }
   return;
  }
  if(s===1&&r%3===0){i2Conveyor(b,r===0&&(i+j)%3===0?'scanner':'scanner-lite',r);return;}
  const postal=s===1&&I2_SORT_BINS[i+','+j];
  if(postal){i2SortingBin(b,...postal);return;}
  // Motor, reader or service cabinet; present only inside cells already solid.
  b('dark',0,1.43,0,2.92,2.86,2.91,'bevel');
  b('deck',0,.12,0,2.98,.23,2.98);
  b('iron',0,2.86,0,2.94,.115,2.96);
  for(const [dx,dz] of sideList){
   if(!grid[j+dz]?.[i+dx]||grid[j+dz][i+dx]==='#')continue;
   side('paint',dx,dz,0,1.52,1.47,2.47,2.17,.085,'bevel');
   side('dark',dx,dz,.37,1.41,1.48,1.32,1.05,.10);
   for(let n=0;n<6;n++)side('iron',dx,dz,.37,1.04+n*.13,1.55,1.22,.043,.027);
   side('warning',dx,dz,-.84,.56,1.56,.36,.15,.025);
   side(r%3===0?'teal':'edge',dx,dz,-.78,1.92,1.55,.18,.07,.038);
   side('edge',dx,dz,-.8,1.35,1.55,.085,.38,.07);
  }
  return;
 }
 if(s===4)i2ServiceFeed(b,grid,i,j);
 if(k==='T')i2Conveyor(b,'overhead');
 if(r===0&&s!==0&&k!=='T'){
  b('iron',0,h-.92,0,2.12,.19,.52);
  b(s===3?'amber':'white',0,h-1.03,0,1.84,.047,.31);
 }
 if(s===0&&i===7){
  b('weather',0,.003,0,2.44,.012,2.98);
  for(const d of [-1,1]){b('dark',d*.89,.024,0,.125,.05,2.99);b('edge',d*.89,.067,0,.059,.047,2.99);}
  for(const d of [-1.04,-.35,.35,1.04])b('dark',0,.017,d,2.40,.034,.14);
 }
 if((s===0||s===4)&&r%3===0&&k==='.')b('weather',.65,.004,-.51,1.1,.008,.78,'bevel');
}
