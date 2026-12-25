// Courtyard domain: scene coordinates only. Nothing here creates a campaign enemy.
import {solidCollider,footprintContains} from './world-collision.js';
export const FLOOR=-4.6;
const flight=FLOOR+1.65,step=.5;
export const ZOZ_DOCK=Object.freeze({x:-3.5,y:FLOOR,z:36,yaw:Math.PI,top:.072});
export const ZOZ_STATION=Object.freeze({id:'charge-zoz',name:'Borne de charge · ZOZ-0',action:'Consulter ZOZ-0',room:'cour',x:-4.13,z:34.95,y:FLOOR,elevation:FLOOR,radius:.78});
export const nearZozDock=p=>!!p&&Math.abs((p.elevation??p.y??0)-FLOOR)<.48&&Math.hypot(p.x-ZOZ_STATION.x,p.z-ZOZ_STATION.z)<ZOZ_STATION.radius;
export function installZozDock(layout){
 if(layout.stations.some(s=>s.id===ZOZ_STATION.id))return;
 layout.stations.push({...ZOZ_STATION});
 // Side pedestal only; the charging plate itself is an unobstructed low step.
 layout.colliders.push({id:'zoz-dock-console',kind:'refuge-furniture',x:-4.13,z:36,y:FLOOR,hx:.20,hz:.37,height:1.10});
}
const landmarks=[[ZOZ_DOCK.x,ZOZ_DOCK.z],[0,35],[-5.5,32.5],[-5.5,29],[-2,25],[2,25],[4,29.5],[6.5,32.5],[6.5,35]];
export const inCourt=p=>p&&p.x>=-9&&p.x<=10.5&&p.z>=24&&p.z<=36.8&&Math.abs((p.elevation??99)-FLOOR)<1.8;
const d=(a,x,z)=>Math.hypot(a.x-x,a.z-z);
const legalEnemy=e=>inCourt(e)&&e.hp>0&&!e.dead&&!e.arrivalPending&&!e.dummy&&!e.friendly&&!e.civilian&&e.hostile!==false&&!['ally','friendly','neutral','player','resident'].includes(e.team);
export function createZozPatrol(layout,residents=[]){
 const solids=layout.colliders.filter(b=>solidCollider(b)&&(b.y||0)<=flight+.53&&(b.y||0)+b.height>=flight-.37&&Math.abs(b.x)<15+b.hx+b.hz&&Math.abs(b.z-30)<15+b.hx+b.hz);
 const fixedFree=(x,z)=>x>=-7&&x<=9&&z>=24.5&&z<=36&&Math.hypot(x,z-29.7)>=3.85&&!(x>4.22&&x<8.8&&z<29.65)&&!(x< -6.55&&z<35.3)&&!residents.some(r=>d(r,x,z)<1.10)&&!solids.some(b=>footprintContains(b,x,z,.47));
 const key=(x,z)=>x+','+z,nodes=new Map();for(let x=-7;x<=9;x+=step)for(let z=24.5;z<=36;z+=step)if(fixedFree(x,z))nodes.set(key(x,z),{x,z,links:[]});
 const near=(x,z,items=nodes.values())=>{let best=null,dist=Infinity;for(const p of items){const dd=d(p,x,z);if(dd<dist){best=p;dist=dd;}}return best;};
 for(const n of nodes.values())for(const [dx,dz] of [[step,0],[-step,0],[0,step],[0,-step],[step,step],[-step,-step],[step,-step],[-step,step]]){const next=nodes.get(key(n.x+dx,n.z+dz));if(next&&fixedFree(n.x+dx*.5,n.z+dz*.5)&&fixedFree(n.x+dx*.25,n.z+dz*.25)&&fixedFree(n.x+dx*.75,n.z+dz*.75))n.links.push(next);}
 const home=near(...landmarks[0]);if(!home)throw Error('Cour centrale sans passage pour ZOZ-0');
 let reach=new Set([home]),queue=[home];for(let i=0;i<queue.length;i++)for(const p of queue[i].links)if(!reach.has(p)){reach.add(p);queue.push(p);}
 const anchors=landmarks.map(a=>near(...a,reach));
 const state={x:home.x,y:flight,z:home.z,yaw:Math.PI,index:0,walked:0,rounds:0};
 let index=1,way=[],hold=.35,elapsed=0,repath=0;
 function route(goal,player){const start=near(state.x,state.z,reach),parent=new Map([[start,null]]),q=[start];for(let i=0;i<q.length;i++){const n=q[i];if(n===goal){let back=[];for(let p=n;p&&p!==start;p=parent.get(p))back.unshift(p);return back;}for(const p of n.links){if(parent.has(p)||player&&inCourt(player)&&d(player,p.x,p.z)<1.02)continue;parent.set(p,n);q.push(p);}}return [];}
 function update(dt,player,idle=false){elapsed+=dt;state.y=flight+.045*Math.sin(elapsed*1.76);if(idle)return;
 if((hold-=dt)>0)return;if((repath-=dt)>0)return;
 if(!way.length){way=route(anchors[index],player);if(!way.length){index=(index+1)%anchors.length;repath=.45;return;}}
 const p=way[0],dist=d(state,p.x,p.z),v=Math.min(dist,1.08*dt),x=dist?state.x+(p.x-state.x)*v/dist:state.x,z=dist?state.z+(p.z-state.z)*v/dist:state.z;
 if(!fixedFree(x,z)||(inCourt(player)&&d(player,x,z)<.87)){way=[];repath=.4;return;}
 if(dist>.001){state.yaw=Math.atan2(p.x-state.x,p.z-state.z);state.walked+=v;}state.x=x;state.z=z;
 if(dist<=v+.001){way.shift();if(!way.length){state.index=index;if(!index)state.rounds++;index=(index+1)%anchors.length;hold=1.6;}}}
 return{state,update,fixedFree,anchors};
}
function laneBlocked(a,b,p,pad){const dx=b.x-a.x,dz=b.z-a.z,t=Math.min(1,Math.max(0,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(a.x+t*dx-p.x,a.z+t*dz-p.z)<pad;}
export function selectCourtEncounter(game,start,residents=[],practice=null){
 const visible=e=>{const end={x:e.x,y:e.elevation+(e.aimHeight||1),z:e.z};return !game.blockedByShot(start,end)&&!laneBlocked(start,end,{x:0,z:29.7},2)&&!(inCourt(game.player)&&laneBlocked(start,end,game.player,.40))&&!residents.some(p=>laneBlocked(start,end,p,.4));};
 for(const e of game.enemies)if(legalEnemy(e)&&visible(e))return {entity:e,practice:false};
 return practice&&visible(practice)?{entity:practice,practice:true}:null;
}
