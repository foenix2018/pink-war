import {frontBastionColliders} from './m19bis-front-bastions.js';
import {citadelOuterMassif,thresholdOuterMassif} from './campaign-massif-sculpt.js?v=cretes-1';
import {RECON_SAS,reconSasCollisions} from './m19bis-recon-sas-plan.js';
import {ORDRE_STATIC,ordreWalk} from './m19bis-ordre-plan.js';
import {HALL_STATIC,sentinelWalk} from './m19bis-sentinel-plan.js';
import {THRESHOLD_STATIC,thresholdGrade,thresholdWalk} from './m19bis-threshold-plan.js';
import {factoryCollisionParts,factoryWalk} from './m19bis-factory-plan.js';
import {dataCollisionParts,dataWalkSurface} from './m19bis-data-plan.js';
import {shaftGrade,liftCollisionParts,liftDeckSurface} from './m19bis-lift-plan.js';
import {tunnelGrade,tunnelCollisionParts,tunnelWalk} from './m19bis-tunnel-plan.js';
import {basinGrade,basinCollisionParts,basinWalkSurface} from './m19bis-basin-plan.js';
import {forgeGrade,forgeCollisionParts,forgeWalkSurface} from './m19bis-forge-plan.js';
import {railGrade,railCollisionParts} from './m19bis-rail-plan.js';
import {frontGrade,frontTrench,frontCollisions} from './m19bis-front-plan.js?v=recon-sol-1';
import {heightfieldHit} from './world-collision.js';
export const START=Object.freeze({x:-2,z:23.5,yaw:-.065});
export const GRID=Object.freeze({min:-368,max:256,step:2,n:313});
export const CITADEL_OFFSET=-186;
export const CITADEL=Object.freeze({x:20,z:-361,base:-6,width:172,height:114});
export const SEQUENCE=Object.freeze([
 'Découverte de la citadelle','Première ligne de défense','Checkpoint ferroviaire','Forge d’ORDRE',
 'Bassin de refroidissement','Entrailles de la citadelle','Ascension','Cathédrale numérique',
 'Naissance des machines','Dernier seuil'
]);
export const ROUTES=Object.freeze([
 Object.freeze({id:'rampe-basse',points:[[-2,23.5],[1,8],[-1,-13],[1,-28],[2,-43],[-4,-61],[1,-75],[1,-91]]}),
 Object.freeze({id:'levée-du-viaduc',points:[[-2,23.5],[-10,9],[-14,-8],[-16,-26],[-15,-44],[-11,-57],[-7,-72],[1,-91]]})
]);
export const END=Object.freeze({id:'ecluse-acces',x:RECON_SAS.x,z:RECON_SAS.z,radius:2.7});
export const PIERS=Object.freeze([[-27,8,15.2],[-25,-8,15.2],[-24,-24,14.4],[-23,-39,8.2],[-22,-51,4.2]]);
export const OUTCROPS=Object.freeze([
 [-17,26,10,7,10],[-12,21,5.5,2.4,5.8],[13,21,10,4.2,8],[21,13,9,4.3,12],
 [10,0,4,.9,6],[20,-12,8,4,11],[-25,-33,12,5,11],[22,-37,11,4,9],
 [13,-54,8,3,7],[-25,-63,12,6,12],[23,-76,11,5,10],[-14,-84,6,2.2,7]
]);
const mix=(a,b,t)=>a+(b-a)*t,clamp=x=>Math.max(0,Math.min(1,x)),sm=x=>{const t=clamp(x);return t*t*(3-2*t);};
function pathDist(x,z,points){
 let d=Infinity;for(let i=1;i<points.length;i++){
  const [ax,az]=points[i-1],[bx,bz]=points[i],dx=bx-ax,dz=bz-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz));
  d=Math.min(d,Math.hypot(ax+t*dx-x,az+t*dz-z));
 }return d;
}
export function pathGrade(x,z){return Math.min(...ROUTES.map(r=>pathDist(x,z,r.points)));}
const basin=(x,z,a,b,r)=>{const u=Math.hypot(x-a,z-b)/r;return u>=1?0:(1-u*u)**2;};
function raw(x,z){
 const along=clamp((25-z)/103),dist=pathGrade(x,z),margin=sm((dist-1.6)/8);
 const crest=7-12*sm(along)+2.3*sm((along-.66)/.34);
 const noise=(Math.sin(x*.31+Math.sin(z*.34))*Math.sin(z*.19)+.30*Math.sin(x*1.1+z*.5))*margin;
 const right=(3.1+3.8*Math.sin(z*.064)**2)*sm((x-8)/28);
 const left=(5.4+5.0*Math.sin(z*.043+.5)**2)*sm((-x-14)/27);
 const cliff=(18+10*Math.sin(x*.034+1.6)**2)*sm((Math.abs(x)-47)/50);
 const crater=(4.8*basin(x,z,23,-23,14)+3.6*basin(x,z,-31,-54,11)+2.2*basin(x,z,15,-67,8))*margin;
 return thresholdGrade(x,z,shaftGrade(x,z,tunnelGrade(x,z,basinGrade(x,z,forgeGrade(x,z,railGrade(x,z,frontGrade(x,z,crest+noise*(2.5+along)+right+left+cliff-crater+citadelOuterMassif(x,z)+thresholdOuterMassif(x,z))))))));
}
let samples;
export function groundGrid(){
 if(samples)return samples;samples=new Float32Array(GRID.n*GRID.n);
 for(let j=0;j<GRID.n;j++)for(let i=0;i<GRID.n;i++)samples[j*GRID.n+i]=raw(GRID.min+i*GRID.step,GRID.min+j*GRID.step);return samples;
}
export function height(x,z){
 if(x<GRID.min||x>GRID.max||z<GRID.min||z>GRID.max)return raw(x,z);
 const {min,step,n}=GRID,m=groundGrid(),u=(x-min)/step,v=(z-min)/step,i=Math.min(n-2,Math.floor(u)),j=Math.min(n-2,Math.floor(v)),fx=u-i,fz=v-j,k=i+j*n;
 return fx+fz<=1?m[k]+(m[k+1]-m[k])*fx+(m[k+n]-m[k])*fz:m[k+n+1]+(m[k+n]-m[k+n+1])*(1-fx)+(m[k+1]-m[k+n+1])*(1-fz);
}
export function surface(x,z){return frontTrench(x,z)?'gravel':pathGrade(x,z)<2.7?'tarmac':'gravel';}
export const COLLISIONS=Object.freeze([
 ...frontCollisions(height),
 ...frontBastionColliders(height),
 ...railCollisionParts(height),
 ...forgeCollisionParts(),
 ...basinCollisionParts(),
 ...tunnelCollisionParts(),
 ...liftCollisionParts(),
 ...dataCollisionParts(),
 ...factoryCollisionParts(),
 ...THRESHOLD_STATIC,
 ...HALL_STATIC,
 ...ORDRE_STATIC,
 ...PIERS.map(([x,z])=>({x,z,y:height(x,z)-.35,hx:.97,hz:1.55,height:8,kind:'concrete',surface:'concrete'})),
 ...OUTCROPS.map(([x,z,w,h,d])=>({x,z,y:height(x,z)-.65,hx:w*.35,hz:d*.36,height:h*.82,kind:'rock',surface:'gravel'})),
 {x:11.5,z:10.4,y:height(11.5,10.4)+.04,hx:1.55,hz:2.46,height:1.62,kind:'épave',surface:'metal'},
 ...reconSasCollisions(height)
]);
const LIMITS=Object.freeze({x1:-43,x2:401,z1:-367,z2:29,min:-352,max:46});
export function createTraversal(){
 const on=(x,z)=>x>=LIMITS.x1&&x<=LIMITS.x2&&z>=LIMITS.z1&&z<=LIMITS.z2;
 return{routes:[],lifts:[],bounds:{min:-367,max:401},height:(x,z)=>on(x,z)?height(x,z):-64,
  surfaces:(x,z)=>on(x,z)?[forgeWalkSurface(x,z)||basinWalkSurface(x,z)||tunnelWalk(x,z)||liftDeckSurface(x,z)||dataWalkSurface(x,z)||factoryWalk(x,z)||thresholdWalk(x,z)||sentinelWalk(x,z)||ordreWalk(x,z)||{id:'m19bis-slope',height:height(x,z),surface:surface(x,z)}]:[],
  traceGround:(a,b)=>heightfieldHit(a,b,height,GRID),routeForSurface:()=>null,navigation:{min:-367,max:401}};
}
export function isNearEnd(p){return Math.hypot(p.x-END.x,p.z-END.z)<END.radius;}
