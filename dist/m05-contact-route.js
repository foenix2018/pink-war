import {DOORS,ROOMS,roomAt} from './ligne9-layout.js';

export const M05_CONTACT_SECONDS=18;
const links=[
 ['rue','escalier','',0,-84],['escalier','hall','',0,-72],['hall','local','local'],
 ['hall','couloir1','service'],['couloir1','secours','secours'],['couloir1','couloir2','',2,-20],
 ['couloir2','halles','halles'],['halles','couloirE','rideau'],
 ['couloirE','quai','',84,26],['quai','tunnel','tunnel'],['tunnel','ventilation','ventilation'],
 ['tunnel','pompes','pompes'],['pompes','couloirEcluse','galerie'],
 ['couloirEcluse','sas','',-76,64],['sas','voie','ecluse'],
 ['voie','chambre','',-40,72],['chambre','orme','orme'],['orme','cabine','cabine']
];
const rooms=Object.fromEntries(ROOMS.map(r=>[r.id,r]));
const center=r=>({x:(r.x1+r.x2)/2,z:(r.z1+r.z2)/2});
const graph=Object.fromEntries(ROOMS.map(r=>[r.id,[]]));
for(const [a,b,id,x,z] of links){
 const d=DOORS.find(o=>o.id===id);
 const p=d?(d.axis==='x'?{x:d.centre,z:d.fixed}:{x:d.fixed,z:d.centre}):{x,z};
 const ca=center(rooms[a]),cb=center(rooms[b]);
 const axis=d?(d.axis==='x'?'z':'x'):(rooms[a].x2===rooms[b].x1||rooms[a].x1===rooms[b].x2?'x':'z');
 const dir=Math.sign(cb[axis]-ca[axis]);
 graph[a].push({to:b,id,p,axis,dir});graph[b].push({to:a,id,p,axis,dir:-dir});
}
const lookup=(game)=>game.obstacles.filter(o=>o.kind==='door'&&o.door).map(o=>o.door);
export function createM05ContactRoute(){
 const cache=new Map();
 let lastObstacles=null,closed=null;
 return (game,e,target)=>{
  const a=roomAt(e.x,e.z),b=roomAt(target.x,target.z);
  if(!a||!b||a===b)return null;
  // Scripted boss arenas, the refuge and airborne actors retain their authored behaviours.
  if(a==='abri'||b==='abri')return false;
  if(a==='rue'||b==='rue'||a==='escalier'||b==='escalier')return null;
  if(lastObstacles!==game.obstacles){lastObstacles=game.obstacles;closed=new Set(lookup(game));cache.clear();}
  const key=a+':'+b;
  if(!cache.has(key)){
   const pending=[[a,null]],seen=new Set([a]);let head=null;
   for(let i=0;i<pending.length;i++){
    const [sector,first]=pending[i];if(sector===b){head=first;break;}
    for(const g of graph[sector])if(!seen.has(g.to)&&!closed.has(g.id)){
     seen.add(g.to);pending.push([g.to,first||g]);
    }
   }
   cache.set(key,head);
  }
  const link=cache.get(key);
  if(!link)return false;
  const {p,axis,dir}=link,cross=axis==='x'?'z':'x';
  const lateral=Math.abs(e[cross]-p[cross]),along=(e[axis]-p[axis])*dir;
  return {...p,[axis]:p[axis]+(lateral<.53&&along> -1.65?1.22:-1.30)*dir};
 };
}
