import {m21SpiralFootprint,M21_SPIRAL_WAYPOINTS,SPIRAL,m21SpiralPoint} from '/home/user/pink-war/dist/m21-spiral.js';import {writeFileSync} from 'node:fs';
const F=m21SpiralFootprint().map(q=>q.map(p=>[p.x,p.y,p.z]));writeFileSync(process.argv[2],JSON.stringify({F,W:M21_SPIRAL_WAYPOINTS,S:SPIRAL}));console.log(F.length,M21_SPIRAL_WAYPOINTS.map(w=>[w.x,+w.y.toFixed(2),w.z].join()).join(' | '));
