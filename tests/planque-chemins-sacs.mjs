import {readFileSync} from 'node:fs';
import {ArenaGame} from '../dist/game-logic.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {createHideoutDoorState} from '../dist/hideout-doors.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {REFUGE_STATIONS,REFUGE_ARRIVAL,createRefugeTraversal,extendRefugeLayout} from '../dist/aegis-refuge-layout.js';
import {replaceHideoutBathroom} from '../dist/hideout-bathroom-renovation.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {planqueSolides,planqueVide} from '../dist/planque-solides.js';
const w=JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));replaceHideoutBathroom([],w);extendAegisLayout(w);extendRefugeLayout(w);normalizeDistrictPlan(w);const pieces=['centre','ouest','est','command','clinique','biblio','dortoir','refectoire','repos','rue','coursives','terrasse','cour','grotte','couloir','armes','quai','services'];w.colliders=w.colliders.filter(c=>!planqueVide(pieces,c)).concat(planqueSolides(pieces));const nav=createHideoutNavigation(w),doors=createHideoutDoorState(w),game=new ArenaGame([...w.colliders,...doors.colliders],()=>.5,createRefugeTraversal(),'lylu');game.inHideout=true;game.nextWave=Infinity;game.toSpawn=0;game.invulnerable=Infinity;
const p=game.player;
const points=[
 ['cour / escalier',2.30,29.9,4.35,29.9,-4.6],
 ['cour / poste',3.9,30.30,3.9,31.75,-4.6],
 ['bas / berge',-22.9,39.65,-22.9,40.90,-9.2],
 ['armurerie / ouest',-11.75,31.90,-9.50,31.90,-9.2],
 ['armurerie / est',-5.55,31.90,-3.85,31.90,-9.2],
 ['départ / traversée',21.6,21.32,21.6,22.80,-9.2],
 ['départ / retour',21.55,23.72,21.55,21.45,-9.2],
];
for(const [id,x,z,tx,tz,elevation] of points){
 Object.assign(p,{x,z,elevation,y:elevation,grounded:true,verticalSpeed:0});
 let peak=0;for(let i=0;i<240;i++){const dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz);if(d<.09)break;const yaw=-Math.atan2(dx,-dz);doors.update(1/60,p,{moving:true});game.step(1/60,{x:0,z:-Math.min(1,d/.28),yaw,moveYaw:yaw});peak=Math.max(peak,p.elevation-elevation);}
 const miss=Math.hypot(tx-p.x,tz-p.z),ok=miss<.09 && peak<.015;console.log(JSON.stringify({id,ok,miss:Number(miss.toFixed(3)),peak:Number(peak.toFixed(3))}));if(!ok)process.exitCode=1;
}
