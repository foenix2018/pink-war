// Named local circuits use the normal enemy sight, combat and movement systems.
export function authoredRound(points,range){
 return Object.freeze({range,points:Object.freeze(points.map(point=>Object.freeze([...point])))});
}

export function assignAuthoredRound(enemy,route){
 const [[x,z],[nx,nz]]=route.points,heading=Math.atan2(nx-x,nz-z);
 Object.assign(enemy,{x,z,homeX:x,homeZ:z,lastKnownX:x,lastKnownZ:z,awareness:'patrol',
  alertedUntil:0,lastSeenAt:-999,patrolRoute:route,patrolIndex:1,patrolAngle:heading,yaw:heading+Math.PI});
 return enemy;
}
