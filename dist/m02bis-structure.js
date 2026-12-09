import {towerBlocks} from './m02bis-tower.js?v=quai-1';

const wall=(x,z,w,d,height)=>Object.freeze({x,z,hx:w*.5,hz:d*.5,height,kind:'wall'});
// Collision faces measured on the Blender layouts, not silhouettes sampled
// from movement limits. Never treat a door, low rail, stand or empty edge as a wall.
const lift=[wall(43,88,6.12,.27,3.6),wall(43,96,6.12,.27,3.6),wall(46,92,.31,8.2,3.6),...([89.22,94.77].map(z=>wall(40,z,.41,2.44,3.6)))];
const corridor=[wall(26,94,28.30,.31,3.24),...[ [15.19,6.43],[27,10.96],[37.78,4.52] ].map(([x,w])=>wall(x,90,w,.27,3.24))];
const clinic=[wall(20,80,16,.25,3.24),...[12,28].map(x=>wall(x,85,.27,9.82,3.24))];
const radio=[wall(34,80,12,.32,3.24),...[28,40].map(x=>wall(x,85,.30,9.82,3.24))];
const market=[wall(-30,89,.42,18.3,8.44),wall(-9,98,42.33,.48,6.86),wall(-16.5,80,27,.45,6.72),wall(7.5,80,9,.45,6.72),wall(12,84.8,.36,9.6,7.23),wall(12,95.9,.36,4.2,7.23)];
// First-storey concrete only; windows and the gaps into occupied storefronts
// are intentionally excluded. Traversal is never authorized by a wall hit.
const street=[wall(13.9,18.4,.59,121.2,3.54),wall(-13.9,66,.59,21,3.54),wall(-13.9,33,.59,26,3.54),wall(-13.9,-6,.59,31,3.54),wall(-13.9,-34,.59,14,3.54)];
const transit=[wall(-10.52,-61.34,6.42,1.15,7.72),wall(5.47,-61.34,16.56,1.15,7.72),...[-7.19,-2.81].map(x=>wall(x,-64.62,.15,7.7,4.36))];
const tower=towerBlocks(true,true,true).filter(o=>o.kind==='wall'&&o.height>=2.4);
const ranges={
  lift,corridor:[...lift,...corridor,...market.filter(o=>o.x===12)],
  room:[...corridor,...clinic,...radio],market,
  street,transit:[...street,...transit],tower:[...transit,...tower]
};
export function m02bisReboundWalls(p,stage){
 if(p.y>.085)return []; // no wall-jump off the rail at the edge of the deck
 if(p.z< -68.16)return stage>=14?ranges.tower:[];
 if(p.z< -40)return stage>=12?ranges.transit:[];
 if(p.z<79.1)return stage>=9?ranges.street:[];
 if(p.x<12.2)return stage>=6?ranges.market:[];
 if(p.x>39.8)return ranges.lift;
 return p.z>=90?ranges.corridor:ranges.room;
}
